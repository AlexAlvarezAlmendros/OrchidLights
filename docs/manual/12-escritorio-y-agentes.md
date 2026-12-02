# 12 · Escritorio y agentes

[← Ajustes y atajos](11-ajustes-y-atajos.md) · [Índice](README.md) · [Problemas y glosario →](13-problemas-y-glosario.md)

Este capítulo explica tres formas de usar el programa además del navegador: la
aplicación de escritorio, los comandos de terminal y los agentes de inteligencia
artificial. La mayoría de usuarios solo necesita la primera parte.

## La aplicación de escritorio

La aplicación de escritorio es OrchidLights instalado como un programa normal,
con su propia ventana. Sirve para usarlo sin abrir un navegador ni una
terminal.

Muestra lo mismo que el navegador, y añade estas funciones:

| Función | Para qué sirve |
|---|---|
| **Abrir y guardar en cualquier carpeta** | *Abrir…* y *Guardar como…* usan las ventanas habituales del sistema para elegir archivos. También hay una lista de *Recientes*. |
| **Abrir un proyecto con doble clic** | Los archivos `.qxw` se abren con OrchidLights. |
| **Icono en la bandeja del sistema** | Permite parar todo o activar el blackout aunque la ventana esté cerrada. |
| **Varias ventanas** | Puedes tener la consola en un monitor y la planta en otro. |
| **Pantalla completa** | Con `Ctrl+F11`. |
| **Modo kiosko** | Arranca el programa limitado para que no se pueda cambiar nada. Ver el [capítulo 10](10-dispositivos-y-acceso.md#modo-kiosko). |

Si cierras la aplicación con cambios sin guardar, pregunta qué hacer: *Guardar
y salir*, *Salir sin guardar* o *Cancelar*.

### Usarlo como servicio

Un servicio es un programa que funciona en segundo plano, sin ventana. Sirve
para que OrchidLights siga funcionando aunque cierres la sesión o apagues la
pantalla, por ejemplo en un equipo fijo de una sala.

```bash
systemctl --user enable --now orchidlights
sudo loginctl enable-linger $USER
```

La primera orden lo arranca y lo deja activado. La segunda hace que siga
funcionando sin que nadie haya iniciado sesión. Después se entra con el
navegador en `http://127.0.0.1:9998`.

## Comandos de terminal: `orchidctl`

`orchidctl` es un programa para manejar OrchidLights escribiendo órdenes en una
terminal. Sirve para automatizar tareas y para personas que prefieren el
teclado.

| Orden | Qué hace |
|---|---|
| `orchidctl status` | Muestra qué proyecto está abierto y qué funciones están en marcha. |
| `orchidctl run "Azul noche"` | Enciende la función con ese nombre. |
| `orchidctl stop` | Para todas las funciones. Con un nombre, para solo esa. |
| `orchidctl blackout on` | Activa el blackout. Con `off`, lo desactiva. |
| `orchidctl dmx 1` | Muestra los valores que están saliendo por el universo 1. |
| `orchidctl library martin` | Busca focos en la lista de modelos. |
| `orchidctl save` | Guarda el proyecto. |
| `orchidctl undo` | Deshace el último cambio. Con `redo`, lo rehace. |
| `orchidctl auto on` | Enciende el piloto automático. Con `off`, lo apaga. |
| `orchidctl pair "Móvil de Ana"` | Empareja un dispositivo. |
| `orchidctl devices` | Muestra los dispositivos emparejados. |
| `orchidctl revoke "Móvil de Ana"` | Quita el acceso a un dispositivo. |

Si usas el AppImage, las mismas órdenes se escriben así:
`OrchidLights_amd64.AppImage --ctl status`.

## El proyecto como archivo de texto

El programa puede convertir un proyecto en un archivo de texto fácil de leer, y
también crear o cambiar un proyecto a partir de un archivo así. Sirve para
tener una copia de seguridad legible, para comparar dos versiones de un show y
para preparar un show con un editor de texto.

Las tres órdenes:

| Orden | Qué hace |
|---|---|
| `orchidctl export -o show.yaml` | Guarda el proyecto abierto en el archivo `show.yaml`. |
| `orchidctl diff show.yaml` | Muestra qué cambiaría si aplicaras ese archivo. No cambia nada. |
| `orchidctl apply show.yaml --save` | Cambia el proyecto para que quede como dice el archivo, y lo guarda. |

Así es el archivo por dentro:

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
```

Cómo se comporta al aplicarlo:

| Regla | Qué significa |
|---|---|
| **Todo se identifica por su nombre** | Los focos, las funciones y los canales se escriben con su nombre, no con un número. |
| **Se comprueba antes de aplicar** | Si el archivo tiene un error (por ejemplo, un foco que no existe), no se aplica nada. |
| **Solo se cambia lo que es distinto** | Si lo aplicas dos veces, la segunda no cambia nada. |
| **No borra lo que no menciona** | Si el archivo solo habla de las escenas, los focos no se tocan. |

Este archivo es además la mejor copia de seguridad, porque incluye el orden de
la consola y las reglas del piloto automático, que QLC+ no guarda.

## Agentes de inteligencia artificial

Un agente es un programa de inteligencia artificial, como Claude Code, que
puede manejar otros programas. OrchidLights se puede conectar a un agente para
que este monte y maneje un show completo.

Con el paquete `.deb` instalado, se conecta así:

```bash
claude mcp add orchidlights -- orchidlights-mcp
```

Las instrucciones para el agente están en [`AGENTS.md`](../../AGENTS.md).

Es parecido al [Asistente](09-asistente.md), con una diferencia: el Asistente
está dentro del programa y se usa desde su pantalla; un agente es un programa
aparte que se usa desde una terminal.

## Compatibilidad con QLC+

OrchidLights usa el mismo formato de archivo que QLC+ (`.qxw`). Un proyecto
hecho en QLC+ se abre en OrchidLights, y uno hecho en OrchidLights se abre en
QLC+.

Hay tres cosas de OrchidLights que QLC+ no conoce. Si abres un proyecto en QLC+
y lo guardas allí, pasa esto:

| Función de OrchidLights | Qué pasa al guardar en QLC+ |
|---|---|
| El orden de los controles de la consola (modo Ordenar) | Se pierde el orden. Los controles se conservan. |
| Las reglas del piloto automático | Se pierden las reglas. Las funciones se conservan. |
| Los botones de tipo *Override* | Funcionan como botones normales. |

[← Ajustes y atajos](11-ajustes-y-atajos.md) · [Índice](README.md) · [Problemas y glosario →](13-problemas-y-glosario.md)
