#!/bin/bash
#
# The staged daemon, on its own, before the shell wraps it: does the sidecar
# carry everything a desk needs? Used on Windows (MSYS2 bash) and macOS, where
# the layout is QLC+'s own and every path is resolved from the executable.
#
#   desktop/test/sidecar-smoke.sh <path to the staged daemon>
#
# Same expectations as the Linux install smoke in build.yml, from the same
# Sample.qxw: an engine that loads the project but drops fixtures, functions,
# output plugins or the audio decoder is a desk that looks right and is not.
# Written for bash 3.2, the one macOS still ships.

set -eu

DAEMON=$1
REPO=$(cd "$(dirname "$0")/../.." && pwd)
SAMPLE="$REPO/resources/samples/Sample.qxw"
PORT=${ORCHID_SMOKE_PORT:-9961}
export QT_QPA_PLATFORM=offscreen

fail() {
    echo "::error::$1"
    exit 1
}

"$DAEMON" --version

out=$("$DAEMON" --check "$SAMPLE") || { echo "$out"; fail "--check failed"; }
echo "$out"

check() {
    echo "$out" | tr -d '\r' | grep -qE "$1" || fail "$2"
}
check '^Fixture library: [1-9][0-9]{2,} manufacturers$' "the fixture library did not load"
check '^Universes: 4$'                                  "wrong universe count"
check '^Fixtures: 13$'                                  "wrong fixture count -- the loader is dropping fixtures"
check '^Functions: 114$'                                "wrong function count -- the loader is dropping functions"
check '^Output plugins: [1-9][0-9]* from '              "no output plugins were loaded"
check '^  ArtNet$'                                      "the ArtNet plugin is missing"
check '^  E1\.31$'                                      "the E1.31 (sACN) plugin is missing"
check '^  DMX USB$'                                     "the DMX USB plugin is missing"
check '^  MIDI$'                                        "the MIDI plugin is missing"
check '^Audio: [1-9][0-9]* formats'                     "no audio decoder was found"

# And serving: the API, the interface and its own script, from the sidecar.
"$DAEMON" --port "$PORT" --no-output "$SAMPLE" > daemon-smoke.log 2>&1 &
daemon=$!
trap 'kill $daemon 2>/dev/null || true' EXIT

status=""
for _ in $(seq 1 150); do
    status=$(curl -sf --max-time 1 "http://127.0.0.1:$PORT/api/v1/status" || true)
    [ -n "$status" ] && break
    sleep 0.2
done
[ -n "$status" ] || { cat daemon-smoke.log; fail "the API never answered"; }
echo "$status" | head -c 400; echo
echo "$status" | grep -q '"manufacturers"' || fail "status does not report the library"

page=$(curl -sf --max-time 5 "http://127.0.0.1:$PORT/")
echo "$page" | grep -q '<div id="root">' || fail "the daemon did not serve the web interface"
asset=$(echo "$page" | grep -oE 'assets/[^"]+\.js' | head -1)
[ -n "$asset" ] || fail "no script in the served page"
curl -sf --max-time 5 "http://127.0.0.1:$PORT/$asset" > /dev/null \
    || fail "the interface's own script 404s"

curl -sf --max-time 5 "http://127.0.0.1:$PORT/api/v1/openapi.json" | grep -q '"openapi"' \
    || fail "the API contract is not served"

echo "sidecar smoke: ok"
