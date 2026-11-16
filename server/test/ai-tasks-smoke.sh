#!/bin/bash
#
# Las tareas de un toque del asistente, de punta a punta: «Botonera con IA»,
# «Escribir con IA» y «Proponer con IA» pulsados en Chrome, el SDK de Anthropic
# de verdad, el proxy del daemon -- y un proveedor falso que hace de modelo con
# un guion, para no gastar un token ni depender de la red.
#
#   server/test/ai-tasks-smoke.sh [path-to-orchidlightsd]
#
# Las piezas tienen sus pruebas por separado (vitest para el motor de tareas,
# las comprobaciones y la hoja). Esta prueba lo que solo se ve juntas:
#
#  - que lo que «el modelo» entrega acaba en la mesa por las mismas rutas que
#    el botón de siempre: widgets en la consola, reglas en el piloto, el
#    programa en el script;
#  - que una entrega mala no se escribe: el guion entrega mal una vez a
#    propósito -- una función sin botón, un systemcommand en el script -- y la
#    mesa se la devuelve;
#  - que cada tarea es UNA entrada de deshacer;
#  - y que al modelo no se le da con qué escribir ni encender: solo mira.

set -euo pipefail

DAEMON=${1:-orchidlightsd}
PORT=${PORT:-9986}
FAKE=${FAKE_PORT:-9987}
BASE="http://127.0.0.1:$PORT/api/v1"
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
CHROME=${CHROME:-google-chrome}

export QT_QPA_PLATFORM=offscreen
# Una prueba que escucha la sala donde corre pasa o falla según quién hable.
export ORCHID_NO_AUDIO_INPUT=1

fail() {
    echo "FAIL: $*" >&2
    exit 1
}

pass() {
    echo "ok   $*"
}

if ! command -v "$CHROME" > /dev/null 2>&1; then
    echo "No $CHROME on this machine; skipping the assistant tasks smoke test."
    exit 0
fi

for port in "$PORT" "$FAKE"; do
    if curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$port/" 2>/dev/null; then
        fail "algo escucha ya en el puerto $port"
    fi
done

WORK=$(mktemp -d)
LOG="$WORK/provider.log"
touch "$LOG"
export HOME="$WORK/home"
mkdir -p "$HOME"

# Un proyecto con consola, ocho escenas y una colección. Una copia: la prueba
# no guarda, pero el daemon tampoco tiene por qué poder tocar el original.
cp "$ROOT/server/test/data/vc-frames.qxw" "$WORK/show.qxw"

python3 "$ROOT/server/test/ai-fake-provider.py" "$FAKE" "$LOG" &
FAKE_PID=$!
"$DAEMON" --port "$PORT" --no-output --projects "$WORK" "$WORK/show.qxw" > "$WORK/daemon.log" 2>&1 &
DAEMON_PID=$!
trap 'kill $FAKE_PID $DAEMON_PID 2>/dev/null || true; [ -n "${KEEP:-}" ] && cp -r "$WORK" "$KEEP"; rm -rf "$WORK"' EXIT

for _ in $(seq 1 100); do
    curl -sf --max-time 1 "$BASE/status" > /dev/null 2>&1 && break
    kill -0 $DAEMON_PID 2>/dev/null || { cat "$WORK/daemon.log" >&2; fail "el daemon salió antes de escuchar"; }
    sleep 0.2
done

curl -sf --max-time 5 "http://127.0.0.1:$PORT/" | grep -q '<div id="root"' \
    || fail "el daemon no sirve la interfaz; corre pnpm build en web/"

MASTER=$(cat "$HOME/.orchidlights/api-token")
KEY="sk-ant-tasks-smoke-clave-1234"
curl -sf -X PUT "$BASE/ai/settings" -H "Authorization: Bearer $MASTER" -H 'Content-Type: application/json' \
    -d "{\"provider\": \"anthropic\", \"providers\": {\"anthropic\": {\"baseUrl\": \"http://127.0.0.1:$FAKE\", \"key\": \"$KEY\", \"model\": \"claude-opus-5-5\"}}}" \
    > /dev/null || fail "no se pudo configurar el asistente"

# El script que el modelo va a escribir, vacío; y una regla ya puesta, para que
# la tarea del piloto tenga una que respetar.
SCRIPT=$(curl -sf -X POST "$BASE/functions" -H 'Content-Type: application/json' \
    -d '{"type": "Script", "name": "Guion IA"}' | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])') \
    || fail "no se pudo crear el script"
curl -sf -X PUT "$BASE/auto/rules/0" -H 'Content-Type: application/json' \
    -d '{"role": "look", "energy": ["low"]}' > /dev/null || fail "no se pudo poner la regla de partida"

WIDGETS_BEFORE=$(curl -sf "$BASE/vc" | python3 -c '
import json, sys
def count(node): return 1 + sum(count(c) for c in node.get("children", []))
print(count(json.load(sys.stdin)))')

SEEN=$(node "$ROOT/server/test/ai-tasks-client.mjs" "http://127.0.0.1:$PORT" "$WORK/tareas.png") || {
    echo "$SEEN" >&2
    fail "alguna tarea no terminó como debía"
}
echo "$SEEN"

python3 - "$SEEN" <<'PY' || exit 1
import json, sys
seen = json.loads(sys.argv[1])
assert seen["errors"] == [], f"errores en la consola del navegador: {seen['errors']}"

board = seen["botonera"]
assert board["pasos"][0] == "Ha mirado la función 0", board["pasos"]
assert board["pasos"][1].startswith("Entrega devuelta: faltan por colocar: «Humo»"), board["pasos"]
assert board["pasos"][2] == "Entrega recibida", board["pasos"]
assert board["resultado"].startswith("Botonera «SHOW»: 4 botones en 2 grupos (COLOR, GOLPES)"), board["resultado"]

script = seen["script"]
assert script["pasos"][0] == "Ha mirado «Par»", script["pasos"]
assert script["pasos"][1].startswith("Entrega devuelta: línea 1: no existe la orden «fadeout»"), script["pasos"]
assert "(y 1 más)" in script["pasos"][1], script["pasos"]
assert script["pasos"][2] == "Entrega recibida", script["pasos"]
assert script["resultado"].startswith("Programa escrito: 3 líneas."), script["resultado"]
assert script["editor"].startswith("startfunction:0 // la primera\nwait:1000\nsetfixture:"), script["editor"]

rules = seen["reglas"]
assert rules["pasos"] == ["Entrega recibida"], rules["pasos"]
assert rules["resultado"].startswith(
    "7 reglas: 6 looks, 1 color. Sin regla: «Rojo con humo» (no es del show)."), rules["resultado"]
PY
pass "las tres hojas pintan cada paso y el final, con la entrega mala devuelta, sin errores en la consola"

# Lo que «el modelo» entregó está en la mesa.
python3 - "$BASE" "$SCRIPT" "$WIDGETS_BEFORE" <<'PY' || exit 1
import json, sys, urllib.request
base, script, before = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])

def call(method, path):
    request = urllib.request.Request(base + path, method=method)
    with urllib.request.urlopen(request) as response:
        return json.loads(response.read() or b"{}")

def walk(node):
    yield node
    for child in node.get("children", []):
        yield from walk(child)

def board(vc):
    return next((n for n in walk(vc) if n.get("caption") == "SHOW"), None)

vc = call("GET", "/vc")
show = board(vc)
assert show is not None, "la botonera no está en la consola"
groups = {g["caption"]: g for g in show["children"]}
assert sorted(groups) == ["COLOR", "GOLPES"], sorted(groups)
assert groups["COLOR"]["type"] == "soloframe" and groups["GOLPES"]["type"] == "frame", \
    [(g["caption"], g["type"]) for g in show["children"]]
color = groups["COLOR"]["children"]
assert [b["functionId"] for b in color] == [0, 1, 2], [b.get("functionId") for b in color]
assert all(b["type"] == "button" and b["background"].lower() == "#1e3a8a" for b in color), color
assert all(b["action"].lower() == "override" for b in color), [b["action"] for b in color]
hit = groups["GOLPES"]["children"]
assert [(b["functionId"], b["action"].lower()) for b in hit] == [(3, "flash")], hit
print("ok   la botonera está en la consola: un marco solo de paletas en override y un golpe en flash")

program = call("GET", f"/functions/{script}/body")["data"]
assert program.split("\n")[:2] == ["startfunction:0 // la primera", "wait:1000"], program
assert "systemcommand" not in program and "fadeout" not in program, program
print("ok   el programa corregido está en el script; el systemcommand no llegó a la mesa")

rules = {r["function"]: r for r in call("GET", "/auto")["rules"]}
assert sorted(rules) == [0, 1, 2, 3, 4, 5, 6, 7], sorted(rules)
assert rules[0]["role"] == "look" and rules[0]["energy"] == ["low"], f"la regla que ya había cambió: {rules[0]}"
assert rules[1]["role"] == "color" and rules[1]["enter"] == "bar", rules[1]
assert all(rules[i]["role"] == "look" and rules[i]["energy"] == ["high"] and rules[i]["enter"] == "drop"
           and rules[i]["hold"] == {"min": 4, "max": 16} for i in range(2, 8)), rules
print("ok   las siete reglas están en el piloto, la que había sigue como estaba y la colección quedó fuera")

# Cada tarea es UNA entrada de deshacer, en el orden inverso al que se hicieron.
call("POST", "/undo")
left = sorted(r["function"] for r in call("GET", "/auto")["rules"])
assert left == [0], f"un deshacer no se llevó las siete reglas de la IA: quedan {left}"
assert board(call("GET", "/vc")) is not None, "el deshacer de las reglas se llevó también la botonera"

call("POST", "/undo")
assert call("GET", f"/functions/{script}/body").get("data", "") == "", "un deshacer no vació el script"

call("POST", "/undo")
vc = call("GET", "/vc")
assert board(vc) is None, "un deshacer no se llevó la botonera entera"
after = sum(1 for _ in walk(vc))
assert after == before, f"quedan widgets de la botonera tras deshacer: {after} donde había {before}"
print("ok   tres deshacer, uno por tarea, dejan la mesa como estaba")
PY

# Lo que salió hacia el proveedor, tras el proxy.
python3 - "$LOG" "$KEY" <<'PY' || exit 1
import json, sys
requests = [json.loads(line) for line in open(sys.argv[1]) if '"tools"' in line]
# Tres vueltas la botonera, tres el script, una las reglas: una tarea que tiene
# su entrega no vuelve a llamar al modelo para oírle decir que ha terminado.
assert len(requests) == 7, f"{len(requests)} peticiones; el guion son siete"
looking = {"ver_funcion", "ver_fixture"}
for seen in requests:
    headers, body = seen["headers"], seen["body"]
    assert headers.get("x-api-key") == sys.argv[2], "la clave guardada no llegó"
    assert "authorization" not in headers, "la llave de la mesa salió hacia el proveedor"
    assert body["model"] == "claude-opus-5-5", body["model"]
    assert body["output_config"] == {"effort": "medium"}, body["output_config"]
    assert body["system"][0]["cache_control"] == {"type": "ephemeral"}, body["system"]
    names = [t["name"] for t in body["tools"]]
    delivery = [n for n in names if n.startswith("entregar_")]
    assert len(delivery) == 1, names
    assert set(names) - set(delivery) <= looking, f"a una tarea se le dio algo más que mirar: {names}"
PY
pass "al proveedor llegan la clave guardada, el modelo fijado y esfuerzo medio; y de herramientas, solo mirar y entregar"

echo
echo "PASS: las tareas de un toque escriben en la mesa lo que el modelo entrega bien, y nada de lo que entrega mal."
