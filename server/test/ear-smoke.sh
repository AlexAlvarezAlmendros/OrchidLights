#!/bin/bash
#
# What the desk hears in a track whose answers are known.
#
#   server/test/ear-smoke.sh [path-to-orchid-earbench]
#
# The beat tracker and the energy meter are tuned on real music, and real
# music cannot live in a repository. So this makes sixty seconds of the
# simplest track there is -- a kick on every beat at 128 BPM with a hat over
# it, held back for an intro; a twelve-second breakdown with the low end gone;
# and the kick back at full -- and checks the things the autopilot hangs from:
# the tempo, that the intro reads as the middle, the breakdown as low and the
# drop as high, and that the moment the low end goes and the moment it returns
# are both noticed, when they happen.
#
# It runs through the engine's own capture, with the sound card swapped for a
# pipe: the same window, the same bands and the same tracker the daemon uses.

set -euo pipefail

BENCH=${1:-orchid-earbench}

export QT_QPA_PLATFORM=offscreen

python3 - "$BENCH" <<'PY'
import json
import math
import random
import struct
import subprocess
import sys

BENCH = sys.argv[1]
RATE = 44100
BPM = 128
BEAT = 60.0 / BPM

# Where the low end goes away and where it comes back, on bar lines.
BAR = 4 * BEAT
BREAK_AT = 13 * BAR          # 24.4 s
DROP_AT = 19 * BAR           # 35.6 s
END = 32 * BAR               # 60 s

random.seed(128)
samples = bytearray()
total = int(END * RATE)
for n in range(total):
    t = n / RATE
    in_beat = t % BEAT
    full = t < BREAK_AT or t >= DROP_AT

    # The intro is the same groove held back; the drop is all of it.
    gain = 1.0 if t >= DROP_AT else 0.55

    value = 0.0
    if full:
        # A kick: 55 Hz, gone in a tenth of a second.
        value += gain * 0.75 * math.sin(2 * math.pi * 55 * in_beat) * math.exp(-in_beat / 0.09)
        # A hat on the off-beat.
        off = (t + BEAT / 2) % BEAT
        value += gain * 0.12 * (random.random() * 2 - 1) * math.exp(-off / 0.02)
        # And something in the middle, so it is a track and not a metronome.
        value += gain * 0.10 * math.sin(2 * math.pi * 330 * t)
    else:
        # The breakdown: a pad and nothing under it.
        value += 0.16 * math.sin(2 * math.pi * 330 * t) + 0.08 * math.sin(2 * math.pi * 495 * t)

    samples += struct.pack("<h", int(max(-1.0, min(1.0, value)) * 32000))

out = subprocess.run([BENCH, "--series"], input=bytes(samples), capture_output=True, check=True)
lines = [json.loads(line) for line in out.stdout.decode().splitlines() if line.startswith("{")]
series = {row["t"]: row for row in lines if "t" in row}
result = lines[-1]


def fail(message):
    sys.exit(f"FAIL: {message}\n{json.dumps(result)}")


# The tempo, and soon: the tracker is the engine's, but everything here is
# counted on its beats.
if abs(result.get("bpm", 0) - BPM) > 2:
    fail(f"the tempo came out {result.get('bpm')}, not {BPM}")
if result.get("firstBeatAt", 99) > 10:
    fail(f"the first beat took {result.get('firstBeatAt')} s")
print(f"tempo: {result['bpm']} BPM, first beat at {result['firstBeatAt']} s")

# Three sections, three levels, once each has had a few seconds to be
# recognised as what it is. The intro is the middle and not high: whatever
# opens a set is assumed to have something louder coming, and here it does.
LOW, MID, HIGH = 0, 1, 2
for wanted, seconds, what in (
    (MID, (10, 16, 22), "the intro"),
    (LOW, (30, 33), "the breakdown"),
    (HIGH, (44, 50, 56), "the drop"),
):
    for second in seconds:
        if series[second]["level"] != wanted:
            fail(f"second {second} is {what} and read level {series[second]['level']}")
print("energy: the intro reads as the middle, the breakdown low and the drop high")

# The low end going is noticed once it has been gone a moment, and not before
# it went.
breaks = result["breaks"]
if len(breaks) != 1 or not BREAK_AT < breaks[0] < BREAK_AT + 4:
    fail(f"the breakdown at {BREAK_AT:.1f} s was reported as {breaks}")

# And its return is noticed within a beat or two of the kick landing: this is
# the moment a room jumps, and a light change two bars later has missed it.
drops = result["drops"]
if len(drops) != 1 or not DROP_AT <= drops[0] < DROP_AT + 2 * BEAT:
    fail(f"the drop at {DROP_AT:.1f} s was reported as {drops}")
print(f"events: break at {breaks[0]} s (the low end went at {BREAK_AT:.1f}), "
      f"drop at {drops[0]} s (it came back at {DROP_AT:.1f})")

print("Ear smoke test passed.")
PY
