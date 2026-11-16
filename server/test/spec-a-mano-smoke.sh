#!/bin/bash
#
# Un documento escrito a mano, sobre una mesa vacía.
#
# spec-smoke.sh prueba el documento que saca el exportador, que es el que
# escribe una máquina: tipos en minúscula, el árbol de la consola entero, las
# rejillas con todas sus celdas. Una persona lo escribe de otra forma, y cada
# una de esas formas fallaba sin dar error:
#
#   - sobre un proyecto nacido en el daemon, que no tiene Virtual Console, la
#     sección `console` se saltaba entera y el plan salía vacío;
#   - «Button» no casaba con el «button» que devuelve el daemon, así que cada
#     aplicación creaba los widgets otra vez;
#   - la lista suelta de widgets se leía contra la raíz y no contra el marco
#     principal, con el mismo resultado;
#   - un grupo descrito solo por sus celdas nacía vacío, porque las celdas se
#     validaban y no se mandaban nunca;
#   - un EFX que solo decía ancho y alto se reescribía en cada pasada.
#
# Lo que se comprueba es lo que promete AGENTS.md: se aplica, y aplicarlo otra
# vez no hace nada.
#
#   server/test/spec-a-mano-smoke.sh [path-to-orchidlightsd]

set -euo pipefail

DAEMON=${1:-orchidlightsd}
PORT=${PORT:-9937}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
DOC="$ROOT/server/test/data/a-mano.yaml"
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

[ -f "$ROOT/mcp/dist/cli.js" ] \
    || fail "el paquete no está construido: cd mcp && pnpm install && pnpm build"

if curl -s -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/" 2>/dev/null; then
    fail "algo escucha ya en el puerto $PORT; pon PORT= a otro"
fi

WORK=$(mktemp -d)
export HOME="$WORK/home"
mkdir -p "$HOME"

# Sin proyecto: una mesa vacía, que es justo el caso que no tiene consola.
"$DAEMON" --port "$PORT" --no-output --projects "$WORK" > "$WORK/daemon.log" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true; rm -rf "$WORK"' EXIT

for _ in $(seq 1 150); do
    curl -sf --max-time 1 "$BASE/status" > /dev/null 2>&1 && break
    kill -0 $PID 2>/dev/null || { cat "$WORK/daemon.log" >&2; fail "el daemon salió antes de tiempo"; }
    sleep 0.2
done

export ORCHID_URL="http://127.0.0.1:$PORT"
ctl() {
    node "$ROOT/mcp/dist/cli.js" "$@"
}

# Un valor de una respuesta JSON: `campo '<expresión de python sobre d>'`.
campo() {
    python3 -c "import sys, json; d = json.load(sys.stdin); print($1)"
}

curl -s -o /dev/null -w '%{http_code}' "$BASE/vc" | grep -q 404 \
    || fail "la mesa vacía ya tiene consola: este test no está probando lo que dice"

# Los hijos de un marco que este lote crea se resuelven en la pasada siguiente,
# y el plan lo dice. Dos pasadas montan el documento entero.
ctl apply "$DOC" > "$WORK/first.log" 2>&1 || { cat "$WORK/first.log" >&2; fail "la primera aplicación falló"; }
ctl apply "$DOC" > "$WORK/second.log" 2>&1 || { cat "$WORK/second.log" >&2; fail "la segunda aplicación falló"; }

LEFT=$(ctl diff "$DOC" --json | campo 'len(d["actions"])')
[ "$LEFT" = "0" ] || {
    ctl diff "$DOC" >&2
    fail "después de aplicarlo, el plan todavía propone $LEFT acciones"
}
pass "aplicado, y aplicarlo otra vez no hace nada"

# ---- la consola existe, y una vez ------------------------------------------

VC=$(curl -sf "$BASE/vc")
MAIN='d["children"][0]'

[ "$(echo "$VC" | campo "[c['type'] + ':' + (c.get('caption') or '') for c in $MAIN['children']]")" \
    = "['label:LOOKS', 'soloframe:Looks', 'slider:Sub']" ] \
    || fail "la consola no es la del documento: $(echo "$VC" | campo "[c['type'] + ':' + (c.get('caption') or '') for c in $MAIN['children']]")"
pass "la consola del documento está, sin un widget de más"

[ "$(echo "$VC" | campo "[(c['type'], c['caption'], c['action']) for c in $MAIN['children'][1]['children']]")" \
    = "[('button', 'Todo', 'Flash')]" ] \
    || fail "el botón no está dentro de su marco solo, o no es un flash"
pass "y el botón está dentro de su marco, con su acción"

# ---- las rejillas son las escritas -----------------------------------------

GROUPS_=$(curl -sf "$BASE/fixture-groups")
NAMES=$(curl -sf "$BASE/fixtures" | campo '{f["id"]: f["name"] for f in d}')

grid() {
    echo "$GROUPS_" | python3 -c "
import sys, json
names = $NAMES
group = [g for g in json.load(sys.stdin) if g['name'] == '$1'][0]
cells = sorted(group['cells'], key=lambda c: (c['y'], c['x']))
print(group['size']['width'], 'x', group['size']['height'], [names[c['fixture']] for c in cells])"
}

[ "$(grid Cruzados)" = "2 x 2 ['Par 4', 'Par 3', 'Par 2', 'Par 1']" ] \
    || fail "el grupo descrito por celdas es: $(grid Cruzados)"
pass "un grupo descrito solo por sus celdas nace con ellas, en su orden"

[ "$(grid 'En fila')" = "4 x 1 ['Par 1', 'Par 2', 'Par 3', 'Par 4']" ] \
    || fail "el grupo de fixtures y tamaño es: $(grid 'En fila')"
pass "y uno de fixtures y tamaño se reparte fila a fila"

echo "documento a mano: todo bien"
