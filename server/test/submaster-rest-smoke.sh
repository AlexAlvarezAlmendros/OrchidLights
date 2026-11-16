#!/bin/bash
#
# A submaster that nobody has touched stands at full.
#
#   server/test/submaster-rest-smoke.sh [path-to-orchidlightsd]
#
# A submaster scales every button in its frame, so its resting value is not a
# detail: at zero the console goes black with nothing on it to say why. That is
# what a fader switched to Submaster used to do -- it kept the zero of the
# level fader it had been -- and what it did again on every load, because the
# value was never written to the project.
#
# Checked here, against a real daemon and a console it scaffolds itself:
#
#   - a console born in the daemon has an id on its main frame;
#   - a fader switched to Submaster reads 255 and leaves the look lit;
#   - it still scales when moved;
#   - the project carries the value, in the element QLC+ reads it from;
#   - a project written before this (a submaster with no <Level>) loads lit;
#   - switched back to Level, it rests at zero and drives nothing.

set -euo pipefail

DAEMON=${1:-orchidlightsd}
PORT=${PORT:-9967}
BASE="http://127.0.0.1:$PORT/api/v1"

export QT_QPA_PLATFORM=offscreen
export ORCHID_NO_AUDIO_INPUT=1

fail() {
    echo "FAIL: $*" >&2
    exit 1
}

pass() {
    echo "ok   $*"
}

if curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/" 2>/dev/null; then
    fail "something is already listening on port $PORT; set PORT= to another one"
fi

WORK=$(mktemp -d)
export HOME="$WORK/home"
mkdir -p "$HOME" "$WORK/projects"

"$DAEMON" --port "$PORT" --no-output --projects "$WORK/projects" > "$WORK/daemon.log" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -rf "$WORK"' EXIT

for _ in $(seq 1 100); do
    curl -sf --max-time 1 "$BASE/status" > /dev/null 2>&1 && break
    kill -0 $PID 2>/dev/null || { cat "$WORK/daemon.log" >&2; fail "the daemon exited early"; }
    sleep 0.2
done

TOKEN=$(cat "$HOME/.orchidlights/api-token")

# One JSON field out of a response: `field '<python expression over d>'`.
field() {
    python3 -c "import sys, json; d = json.load(sys.stdin); print($1)"
}

send() {
    local method=$1 path=$2 body=${3:-}
    if [ -n "$body" ]; then
        curl -sf -X "$method" "$BASE$path" -H 'Content-Type: application/json' \
            -H "Authorization: Bearer $TOKEN" -d "$body"
    else
        curl -sf -X "$method" "$BASE$path" -H "Authorization: Bearer $TOKEN"
    fi
}

# The highest value on the wire, after the grand master. The engine applies
# what it was told on its next tick, so give it a few.
lit() {
    sleep 0.3
    curl -sf "$BASE/universes/1/dmx" | field 'max([a["value"] for a in d["active"]] or [0])'
}

# ---- a dimmer, a scene that lights it and a button for the scene -------------

send POST /fixtures '{"manufacturer": "Generic", "model": "Generic", "mode": "4 Channel", "universe": 1, "address": 1}' > /dev/null
FIXTURE=$(curl -sf "$BASE/fixtures" | field 'd[0]["id"]')
SCENE=$(send POST /functions '{"type": "Scene", "name": "Sala"}' | field 'd["id"]')
send POST "/functions/$SCENE/values" "{\"fixture\": $FIXTURE, \"channel\": 0, \"value\": 255}" > /dev/null

BUTTON=$(send POST /vc/widgets '{"type": "Button"}' | field 'd["id"]')
send PATCH "/vc/widgets/$BUTTON" "{\"caption\": \"Sala\", \"functionId\": $SCENE}" > /dev/null

MAIN=$(curl -sf "$BASE/vc" | field 'd["children"][0].get("id")')
[ "$MAIN" != "None" ] || fail "the console the daemon scaffolds has no id on its main frame"
pass "a console born in the daemon has an id on its main frame ($MAIN)"

send POST "/vc/widgets/$BUTTON/press" '{}' > /dev/null
[ "$(lit)" = "255" ] || fail "the button alone does not light the dimmer"

# ---- the fader that used to black it out ------------------------------------

SLIDER=$(send POST /vc/widgets "{\"type\": \"Slider\", \"parent\": $MAIN}" | field 'd["id"]')
send PATCH "/vc/widgets/$SLIDER" '{"caption": "Sub", "sliderMode": "submaster"}' > /dev/null

stored() {
    curl -sf "$BASE/vc" | field "[c for c in d['children'][0]['children'] if c.get('id') == $SLIDER][0]['value']"
}

[ "$(stored)" = "255" ] || fail "a fader switched to Submaster reads $(stored), not 255"
[ "$(lit)" = "255" ] || fail "a fader switched to Submaster blacked out its frame"
pass "a fader switched to Submaster stands at full and leaves the look lit"

send PUT "/vc/widgets/$SLIDER/level" '{"value": 128}' > /dev/null
HALF=$(lit)
[ "$HALF" -ge 120 ] && [ "$HALF" -le 136 ] || fail "at half, the submaster gives $HALF instead of about 128"
send PUT "/vc/widgets/$SLIDER/level" '{"value": 255}' > /dev/null
pass "and it still scales: half gives $HALF"

# ---- what the project carries ----------------------------------------------

send POST /project/save/sub.qxw > /dev/null
grep -q '<Level LowLimit="0" HighLimit="255" Value="255"' "$WORK/projects/sub.qxw" \
    || fail "the saved project does not carry the submaster's value where QLC+ reads it"
pass "the project carries the value, limits included"

send POST /project/load/sub.qxw > /dev/null
[ "$(stored)" = "255" ] || fail "after a load the submaster reads $(stored)"
send POST "/vc/widgets/$BUTTON/press" '{}' > /dev/null
[ "$(lit)" = "255" ] || fail "after a load the look opens black"
pass "and a load opens lit"

# ---- a project from before: a submaster with no <Level> at all ---------------

grep -v '<Level LowLimit="0" HighLimit="255" Value="255"' "$WORK/projects/sub.qxw" > "$WORK/projects/old.qxw"
grep -q 'Submaster' "$WORK/projects/old.qxw" || fail "the old-shaped project lost its submaster"
send POST /project/load/old.qxw > /dev/null
[ "$(stored)" = "255" ] || fail "a submaster with no stored value reads $(stored), not 255"
send POST "/vc/widgets/$BUTTON/press" '{}' > /dev/null
[ "$(lit)" = "255" ] || fail "a project saved before this fix still opens black"
pass "a submaster with no stored value stands at full too"

# ---- and back: a level fader does not inherit the submaster's 255 ------------

send POST /stop > /dev/null
send PATCH "/vc/widgets/$SLIDER" \
    "{\"sliderMode\": \"level\", \"levelChannels\": [{\"fixture\": $FIXTURE, \"channel\": 1}]}" > /dev/null
[ "$(stored)" = "0" ] || fail "switched back to Level the fader stores $(stored), not 0"
[ "$(lit)" = "0" ] || fail "switched back to Level the fader drove its channel to $(lit)"
pass "switched back to Level, it rests at zero and drives nothing"

echo "submaster at rest: all good"
