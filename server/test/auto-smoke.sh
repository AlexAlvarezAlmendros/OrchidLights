#!/bin/bash
#
# The autopilot, decided in the daemon and read from the wire.
#
#   server/test/auto-smoke.sh [path-to-orchidlightsd]
#
# No browser and no music: the engine's own metronome is the beat and the
# energy is set by hand, so every bar line falls where the test can count it.
# What is checked is what an operator would see go wrong -- two looks at once,
# a dark rig, a look that changes in the middle of nothing, a panic button
# undone two bars later -- and what a designer would lose: a rule that does
# not survive a save, or one inherited by a function that never had it.
#
# The microphone is switched off for the daemon under test. A test that
# listens to the room it runs in passes or fails on whether somebody spoke.

set -euo pipefail

DAEMON=${1:-orchidlightsd}
PORT=${PORT:-9962}

export QT_QPA_PLATFORM=offscreen
export ORCHID_NO_AUDIO_INPUT=1
export ORCHID_AUTO_SEED=7

fail() {
    echo "FAIL: $*" >&2
    exit 1
}

if curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/" 2>/dev/null; then
    fail "something is already listening on port $PORT; set PORT= to another one"
fi

WORK=$(mktemp -d)
read -r -a EXTRA <<< "${ORCHID_TEST_ARGS:-}"

"$DAEMON" --port "$PORT" --no-output --projects "$WORK" \
    "${EXTRA[@]+"${EXTRA[@]}"}" > "$WORK/daemon.log" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -rf "$WORK"' EXIT

for _ in $(seq 1 100); do
    curl -sf --max-time 1 "http://127.0.0.1:$PORT/api/v1/status" > /dev/null 2>&1 && break
    kill -0 $PID 2>/dev/null || { cat "$WORK/daemon.log" >&2; fail "the daemon exited early"; }
    sleep 0.2
done

python3 - "http://127.0.0.1:$PORT/api/v1" "$WORK" <<'PY' || { tail -20 "$WORK/daemon.log" >&2; exit 1; }
import json
import pathlib
import sys
import time
import urllib.error
import urllib.request

BASE, WORK = sys.argv[1], pathlib.Path(sys.argv[2])

# 300 BPM in four-four: a beat every 200 ms and a bar every 800.
BPM = 300
BAR = 4 * 60.0 / BPM


def call(method, path, body=None, expect=None):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(BASE + path, data=data, method=method)
    if data is not None:
        request.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            status, raw = response.status, response.read()
    except urllib.error.HTTPError as error:
        status, raw = error.code, error.read()
    if expect is not None and status != expect:
        sys.exit(f"FAIL: {method} {path} answered {status}, wanted {expect}: {raw[:200]!r}")
    if expect is None and status >= 400:
        sys.exit(f"FAIL: {method} {path} answered {status}: {raw[:200]!r}")
    return json.loads(raw) if raw else {}


def fail(message):
    sys.exit(f"FAIL: {message}")


def functions():
    return {f["id"]: f for f in call("GET", "/functions")}


def up(ids):
    """Which of these are up: running, or laid over the rig."""
    now = functions()
    return sorted(i for i in ids if now[i]["running"] or now[i].get("flashing"))


def settled(ids):
    """What is up, read twice a tick apart when it is not exactly one.

    A change is a start and a stop that land on the same engine tick, and a
    read that falls between asking and the tick sees both or neither. That is
    not two looks at once; it is twenty milliseconds.
    """
    for _ in range(4):
        now = up(ids)
        if len(now) == 1:
            return now
        time.sleep(0.06)
    return up(ids)


def state():
    return call("GET", "/auto")


def layer(name):
    return state()["state"]["layers"][name]


def wait_for(what, check, bars=6):
    deadline = time.time() + bars * BAR
    while time.time() < deadline:
        value = check()
        if value:
            return value
        time.sleep(0.05)
    fail(f"{what} (waited {bars} bars)")


# ---------------------------------------------------------------------------
# A small show: one lamp for the looks, one for the colours
# ---------------------------------------------------------------------------

call("POST", "/fixtures", {"manufacturer": "Generic", "model": "Generic RGBW", "mode": "RGBW",
                           "universe": 1, "address": 1, "quantity": 2})


def scene(name, fixture, channel, value=200):
    created = call("POST", "/functions", {"type": "Scene", "name": name}, expect=201)
    call("POST", f"/functions/{created['id']}/values",
         {"fixture": fixture, "channel": channel, "value": value})
    return created["id"]


CALM_A = scene("Calma A", 0, 0)
CALM_B = scene("Calma B", 0, 1)
FULL = scene("Lleno", 0, 2)
RED = scene("Rojo", 1, 0)
BLUE = scene("Azul", 1, 2)
STROBE = scene("Golpe", 1, 3)
PLAIN = scene("Sin marcar", 0, 3)
LOOKS = [CALM_A, CALM_B, FULL]
COLOURS = [RED, BLUE]

call("PUT", "/beat", {"source": "internal", "bpm": BPM})

# ---------------------------------------------------------------------------
# The rules: what is refused, what is defaulted, what comes back
# ---------------------------------------------------------------------------

call("PUT", "/auto/rules/9999", {"role": "look"}, expect=404)
call("PUT", f"/auto/rules/{CALM_A}", {"role": "lok"}, expect=400)
call("PUT", f"/auto/rules/{CALM_A}", {"role": "look", "energy": ["loud"]}, expect=400)
call("PUT", f"/auto/rules/{CALM_A}", {"role": "look", "hold": {"min": 8, "max": 4}}, expect=400)
call("PUT", f"/auto/rules/{CALM_A}", {"role": "look", "speed": 3}, expect=400)
assert state()["rules"] == [], "a refused rule left something behind"

short = call("PUT", f"/auto/rules/{CALM_A}", {"role": "look"})
assert short == {"function": CALM_A, "role": "look", "energy": ["low", "mid", "high"],
                 "enter": "phrase", "hold": {"min": 8, "max": 32}, "weight": 1, "speed": 1}, short

accent = call("PUT", f"/auto/rules/{STROBE}", {"role": "accent"})
assert accent["enter"] == "drop" and accent["hold"] == {"min": 1, "max": 0}, accent

for look in (CALM_A, CALM_B):
    call("PUT", f"/auto/rules/{look}",
         {"role": "look", "energy": ["low", "mid"], "enter": "bar", "hold": {"min": 2, "max": 4}})
call("PUT", f"/auto/rules/{FULL}",
     {"role": "look", "energy": ["high"], "enter": "bar", "hold": {"min": 2, "max": 0}})
for colour in COLOURS:
    call("PUT", f"/auto/rules/{colour}", {"role": "color", "enter": "bar", "hold": {"min": 2, "max": 4}})

call("PUT", "/auto/settings", {"beatsPerBar": 0}, expect=400)
call("PUT", "/auto/settings", {"layers": {"lights": {"enabled": True}}}, expect=400)
call("PUT", "/auto/settings", {"layers": {"tempo": {"order": "random"}}}, expect=400)
call("PUT", "/auto/settings", {"silence": {"function": 9999}}, expect=400)

settings = call("PUT", "/auto/settings",
                {"barsPerPhrase": 4, "manualHold": 4,
                 "layers": {"look": {"order": "sequence"}, "accent": {"enabled": True}}})
# One field named, one field changed: the rest is what it was.
assert settings["barsPerPhrase"] == 4 and settings["beatsPerBar"] == 4, settings
assert settings["layers"]["look"] == {"enabled": True, "order": "sequence"}, settings
assert settings["layers"]["color"] == {"enabled": True, "order": "sequence"}, settings

# What GET gives back is what PUT takes: a round trip changes nothing.
before = state()
call("PUT", "/auto/settings", before["settings"])
for rule in before["rules"]:
    body = {k: v for k, v in rule.items() if k != "function"}
    assert call("PUT", f"/auto/rules/{rule['function']}", body) == rule
assert state()["settings"] == before["settings"] and state()["rules"] == before["rules"]
print("rules: refused when wrong, defaulted when short, and a round trip is a no-op")

# The suggestions are a reading of what a scene writes, and write nothing.
suggested = {s["function"]: s["role"] for s in call("GET", "/auto/suggest")["suggestions"]}
assert suggested == {PLAIN: "color"}, suggested
assert len(state()["rules"]) == 6

# ---------------------------------------------------------------------------
# Unarmed, nothing moves
# ---------------------------------------------------------------------------

time.sleep(3 * BAR)
assert up(LOOKS + COLOURS + [STROBE]) == [], "the autopilot acted without being armed"
assert state()["state"]["armed"] is False
call("POST", "/auto/next", {}, expect=409)

# ---------------------------------------------------------------------------
# Armed: one look, always one, and it reaches the wire
# ---------------------------------------------------------------------------

armed = call("PUT", "/auto/state", {"armed": True})
assert armed["state"]["armed"] is True
# No microphone on this daemon: the clock says so instead of pretending.
assert armed["clock"]["hearing"] is False and armed["clock"]["level"] == "mid", armed["clock"]

wait_for("no look came up after arming", lambda: settled(LOOKS))

seen = []
for _ in range(int(14 * BAR / 0.1)):
    now = settled(LOOKS)
    if len(now) != 1:
        fail(f"the look layer held {now}: it must be exactly one")
    if now[0] == FULL:
        fail("the look marked for high energy played at mid")
    if not seen or seen[-1] != now[0]:
        seen.append(now[0])
    time.sleep(0.1)

# In sequence, two bars each: A B A B..., never the same twice running.
assert len(seen) >= 4, f"fourteen bars and only {seen}"
assert all(a != b for a, b in zip(seen, seen[1:])), seen
assert set(seen) == {CALM_A, CALM_B}, seen

dmx = call("GET", "/universes/1/dmx")
lit = {entry["channel"] for entry in dmx["active"]}
assert lit & {1, 2}, f"a look is up and its channel is dark: {dmx['active']}"
print(f"armed: one look at a time, in order {seen[:6]}, and its channel is lit")

# The colours, on their own layer: laid over the rig, one at a time.
colours = wait_for("no colour was laid", lambda: settled(COLOURS))
assert len(colours) == 1, colours
first_colour = colours[0]
wait_for("the colour never changed",
         lambda: settled(COLOURS) not in ([first_colour], []) and len(settled(COLOURS)) == 1)
assert functions()[RED]["running"] is False, "a colour is laid, not run"
print("colours: an overlay of their own, one at a time")

# ---------------------------------------------------------------------------
# The energy changes what may play, on the next bar line
# ---------------------------------------------------------------------------

call("PUT", "/auto/state", {"energy": "loud"}, expect=400)
raised = call("PUT", "/auto/state", {"energy": "high"})
assert raised["clock"]["manualLevel"] == "high"
wait_for("the look for high energy never came", lambda: settled(LOOKS) == [FULL], bars=4)
# No limit on its hold and nothing else marked for high: it stays.
time.sleep(5 * BAR)
assert settled(LOOKS) == [FULL], "it left with nothing else to go to"

call("PUT", "/auto/state", {"energy": "low"})
wait_for("it stayed on the high look after the energy fell",
         lambda: settled(LOOKS) in ([CALM_A], [CALM_B]), bars=4)
call("PUT", "/auto/state", {"energy": None})
assert "manualLevel" not in state()["clock"]
print("energy: high brings the high look in, low takes it out")

# ---------------------------------------------------------------------------
# The operator wins
# ---------------------------------------------------------------------------

call("POST", f"/functions/{FULL}/start", expect=202)
held = layer("look")
assert held["held"] > 0, f"a manual start did not hold the layer: {held}"
assert layer("color")["held"] == 0, "and it held a layer nobody touched"

# For as long as it is held the autopilot leaves it alone, even though the
# look does not fit the energy and its hold ran out long ago.
time.sleep(2.5 * BAR)
assert FULL in up(LOOKS), "the autopilot took the look back while it was held"

# And then it takes the layer back, and the hand-started look goes.
wait_for("the layer was never given back", lambda: layer("look")["held"] == 0, bars=6)
wait_for("the autopilot did not resume", lambda: settled(LOOKS) in ([CALM_A], [CALM_B]), bars=4)
print("operator: a press holds its layer, only its layer, and only for a while")

# "Next" moves on without waiting for the hold.
current = settled(LOOKS)
call("POST", "/auto/next", {"layer": "looks"}, expect=400)
call("POST", "/auto/next", {"layer": "look"}, expect=202)
wait_for("next did not move the look on", lambda: settled(LOOKS) not in (current, []), bars=2)

# A layer switched off for tonight is the operator's; the project is untouched.
off = call("PUT", "/auto/state", {"layers": {"color": False}})
assert off["state"]["layers"]["color"]["enabled"] is False
assert state()["settings"]["layers"]["color"]["enabled"] is True
frozen = up(COLOURS)
time.sleep(4 * BAR)
assert up(COLOURS) == frozen, "a layer switched off kept changing"
call("PUT", "/auto/state", {"layers": {"colour": True}}, expect=400)
call("PUT", "/auto/state", {"layers": {"color": True}})

# ---------------------------------------------------------------------------
# The panic button disarms
# ---------------------------------------------------------------------------

call("POST", "/stop", {}, expect=202)
assert state()["state"]["armed"] is False, "STOP ALL left the autopilot armed"
time.sleep(4 * BAR)
assert up(LOOKS + COLOURS + [STROBE]) == [], "something came back after the panic button"
print("panic: STOP ALL disarms, and nothing comes back")

# ---------------------------------------------------------------------------
# Rules are edits: undo, save, and a function's rule dies with it
# ---------------------------------------------------------------------------

call("PUT", f"/auto/rules/{PLAIN}", {"role": "color"})
assert call("POST", "/undo")["undone"] == "setAutoRule"
assert PLAIN not in {r["function"] for r in state()["rules"]}
call("POST", "/redo")
assert PLAIN in {r["function"] for r in state()["rules"]}
call("DELETE", f"/auto/rules/{PLAIN}")
call("DELETE", f"/auto/rules/{PLAIN}", expect=404)

call("PUT", "/auto/settings", {"manualHold": 32})
assert call("POST", "/undo")["undone"] == "setAutoSettings"
assert state()["settings"]["manualHold"] == 4

# A rule goes with its function, and undo brings both back.
call("DELETE", f"/functions/{BLUE}?force=true")
assert BLUE not in {r["function"] for r in state()["rules"]}, "the rule outlived its function"
assert call("POST", "/undo")["undone"] == "deleteFunction"
rules = {r["function"]: r for r in state()["rules"]}
assert rules.get(BLUE, {}).get("role") == "color", "the rule did not come back with its function"
print("edits: rules undo and redo, and a rule goes and comes back with its function")

call("PUT", "/auto/state", {"armed": True})
expected = state()
call("POST", "/project/save/auto.qxw")
saved = (WORK / "auto.qxw").read_text()
assert "<OrchidLightsAuto" in saved and saved.count("<Rule ") == 6, "the rules are not in the file"
assert "Armed" not in saved, "armed was written to the project"

# Changed in memory first, so that what comes back can only have come from
# the file.
call("PUT", "/auto/settings", {"barsPerPhrase": 16})
call("DELETE", f"/auto/rules/{CALM_A}")
call("POST", "/project/load/auto.qxw")
loaded = state()
assert loaded["rules"] == expected["rules"], "the rules did not survive a save and a load"
assert loaded["settings"] == expected["settings"], "the settings did not survive a save and a load"
# Loading a show must not start moving lights on its own.
assert loaded["state"]["armed"] is False, "a project loaded armed"

# And saving it again writes the same file: nothing is added on each pass.
call("POST", "/project/save/auto.qxw")
assert (WORK / "auto.qxw").read_text() == saved, "a save after a load changed the file"
print("project: rules and settings survive a save and a load; armed does not")

# A freshly loaded Doc hands out the lowest free id, so a function made after
# a deletion and a reload takes the dead one's number. It must not take its
# rule with it.
call("DELETE", f"/functions/{BLUE}?force=true")
call("POST", "/project/save/auto.qxw")
call("POST", "/project/load/auto.qxw")
reborn = call("POST", "/functions", {"type": "Scene", "name": "Otra"}, expect=201)["id"]
assert reborn == BLUE, f"expected the freed id {BLUE} to be reused, got {reborn}"
assert reborn not in {r["function"] for r in state()["rules"]}, "a new function inherited a rule"
print("ids: a function that takes a dead one's id does not take its rule")

print("Autopilot smoke test passed.")
PY
