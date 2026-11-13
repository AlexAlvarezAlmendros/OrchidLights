# 12 · Escritorio y agentes

[← Ajustes y atajos](11-ajustes-y-atajos.md) · [Índice](README.md) · [Problemas y glosario →](13-problemas-y-glosario.md)

## La aplicación de escritorio

La aplicación arranca el motor y le pone delante **la misma mesa** que ve un
móvil de la red. Lo que añade es lo que un navegador no puede hacer:

| | |
|---|---|
| **Abrir y guardar con los diálogos del sistema** | *Abrir…* y *Guardar como…* recorren todo el disco, y hay *Recientes*. |
| **Doble clic en un `.qxw`** | Los shows se abren con OrchidLights. |
| **Bandeja del sistema** | Con **pánico** y **blackout** que hablan directamente con el motor, aunque la ventana esté cerrada. |
| **Varias ventanas** | La consola en un monitor, la planta en otro, y una superficie de vídeo a pantalla completa en el proyector. |
| **Kiosko** | `--kiosk` y `--operate` arrancan la mesa ya enjaulada. → [capítulo 10](10-dispositivos-y-acceso.md#kiosko) |
| **Pantalla completa** | `Ctrl+F11`. |

Al cerrar con cambios sin guardar, pregunta: *Guardar y salir*, *Salir sin
guardar* o *Cancelar*.

Dentro del paquete viaja todo lo que la mesa necesita: el motor, los plugins de
salida, la librería de fixtures, la interfaz, y también `orchidctl` y el
servidor MCP para agentes.

### Como servicio, sin ventana

Para una mesa que tiene que sobrevivir a que alguien cierre el portátil:

```bash
systemctl --user enable --now orchidlights
sudo loginctl enable-linger $USER     # que siga viva sin sesión iniciada
```

Se entra con el navegador en `http://127.0.0.1:9998`.

## `orchidctl`: la mesa desde una terminal

| Orden | Hace |
|---|---|
| `orchidctl status` | Qué mesa es y qué está corriendo |
| `orchidctl run "Azul noche"` | Arranca una función por su nombre |
| `orchidctl stop` | Para todo (o una, con su nombre) |
| `orchidctl blackout on` · `off` | A oscuras, y de vuelta |
| `orchidctl dmx 1` | Lo que sale ahora mismo por el universo 1, canal a canal |
| `orchidctl library martin` | Buscar en la librería de fixtures |
| `orchidctl save` | Guardar el proyecto |
| `orchidctl undo` · `redo` | Deshacer y rehacer |
| `orchidctl auto on` · `off` | Armar y desarmar el piloto |
| `orchidctl auto energy high` | Fijar la energía (`auto` se la devuelve a la medida) |
| `orchidctl auto next look` | Que cambie en el siguiente compás |
| `orchidctl pair "Truss izquierdo"` | Emparejar un móvil (`--role design` para diseño) |
| `orchidctl devices` · `revoke <nombre>` | Ver y revocar dispositivos |

Con el AppImage, que no deja nada en el PATH, es
`OrchidLights_amd64.AppImage --ctl status`.

## El proyecto como un archivo de texto

Un show entero cabe en un documento que se puede leer, comparar y guardar en un
repositorio:

```bash
orchidctl export -o show.yaml      # el proyecto, como documento
orchidctl diff show.yaml           # qué cambiaría, sin cambiar nada
orchidctl apply show.yaml --save   # llevar la mesa a lo que dice
```

```yaml
orchidlights: 1
stage: {width: 10, height: 5, depth: 6, units: meters}
universes:
  - name: Escenario
fixtures:
  - name: Par 1
    manufacturer: Stairville
    model: LED PAR56
    mode: Mode 1
    universe: 1
    address: 1
functions:
  - name: Azul noche
    type: Scene
    values:
      - {fixture: Par 1, channel: Blue, value: 255}
    auto: {role: look, energy: [low, mid]}
```

Cuatro reglas que lo hacen seguro:

| | |
|---|---|
| **Todo va por nombre** | Los focos, las funciones y los canales (`channel: Blue`), nunca por número. |
| **Se valida entero antes de tocar nada** | Un foco que no existe o un plugin que esta máquina no tiene rechazan el documento completo. |
| **Aplicarlo dos veces no hace nada la segunda** | Solo se escribe la diferencia. |
| **Lo que no menciona no se borra** | Un documento parcial es lo normal. `--prune` pide lo contrario. |

Es también la mejor **copia de seguridad**: lleva el orden de la consola y las
reglas del piloto, que QLC+ no conserva.

## Agentes (MCP)

Un agente como Claude Code u OpenCode puede montar un proyecto entero y
manejarlo en directo. Con el `.deb` instalado:

```bash
claude mcp add orchidlights -- orchidlights-mcp
```

Lo que el agente necesita saber —las reglas que no se ven, el camino para montar
un show de cero y cómo comprobar su trabajo— está en
[`AGENTS.md`](../../AGENTS.md). El contrato completo del API, en
[`docs/api/openapi.yaml`](../api/openapi.yaml).

## Compatibilidad con QLC+

**El formato `.qxw` no se toca.** Un show creado en QLC+ abre en OrchidLights, y
al revés.

| Lo que añade OrchidLights | Si abres y guardas el show en QLC+ |
|---|---|
| El orden de la consola (*Ordenar*) | Se pierde; los controles siguen todos |
| Las reglas del piloto automático | Se pierden; las funciones siguen todas |
| El modo *override* de un botón | QLC+ lo trata como un *toggle* normal |

QLC+ avisa de que hay secciones que no conoce y abre el show con normalidad.

[← Ajustes y atajos](11-ajustes-y-atajos.md) · [Índice](README.md) · [Problemas y glosario →](13-problemas-y-glosario.md)
