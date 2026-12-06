---
title: "Manejar la mesa desde Claude Code u OpenCode"
description: "Tendrás OrchidLights conectado a tu agente de IA y sabrás exportar, revisar y aplicar un proyecto como archivo de texto con orchidctl."
order: 9
duration: "20 min"
level: "Avanzado"
manual: ["12-escritorio-y-agentes", "01-primeros-pasos", "13-problemas-y-glosario"]
cover: "img/03-resumen-rig.png"
seoTitle: "Controlar luces DMX desde Claude Code u OpenCode con MCP"
---

Un agente es un programa de inteligencia artificial que trabaja en una terminal y puede manejar otros programas, como Claude Code u OpenCode. Este tutorial sirve para conectar OrchidLights a uno de ellos, de forma que puedas escribirle, por ejemplo, «añade cuatro focos PAR LED en el universo 1 y crea una escena azul», y él lo haga en la mesa. También explica `orchidctl`, un programa para hacer lo mismo tú, escribiendo órdenes en la terminal.

Se parece al [Asistente](/tutoriales/asistente/), con una diferencia: el Asistente está dentro de OrchidLights y se usa desde su pantalla; un agente es un programa aparte que se usa desde una terminal.

## Qué necesitas

- OrchidLights instalado: en Windows o macOS, con su instalador; en Linux, con el paquete `.deb` o con el AppImage. Están en [Descargas](/descargas/), y la instalación se explica en [Instalar OrchidLights](/tutoriales/instalar/).
- Node 18 o más nuevo. Node es el programa que ejecuta el servidor MCP y `orchidctl`, y no viene dentro de OrchidLights. En Linux, el paquete `.deb` lo recomienda, así que una instalación normal con `apt` suele traerlo; en Windows y macOS se descarga de [nodejs.org](https://nodejs.org).
- Claude Code u OpenCode instalado.
- OrchidLights en marcha: la aplicación de escritorio abierta, o el motor arrancado desde una terminal.
- Saber usar una terminal.

## Paso 1: practica sin encender focos

El **motor** es la parte de OrchidLights que calcula las luces y envía la señal DMX (el sistema estándar con el que se controlan los aparatos de iluminación) a los focos. La señal sale por **universos**: cada universo es una línea DMX con 512 canales, y cada **canal** es un valor de 0 a 255 que controla una cosa de un foco, como su rojo o su intensidad. Mientras el motor tiene una salida activa, cualquier canal que escriba el agente llega a los focos conectados, aunque nadie esté mirando la sala.

> **Mientras experimentas, usa la opción `--no-output`.** Con ella el motor funciona igual, pero no envía señal a los aparatos. Es una opción del motor arrancado desde una terminal; la aplicación de escritorio no la tiene.

El motor solo se descarga como `OrchidLights-daemon-x86_64.AppImage` en la página [Descargas](/descargas/). Arráncalo así:

```bash
chmod +x OrchidLights-daemon-x86_64.AppImage
./OrchidLights-daemon-x86_64.AppImage --no-output mi-show.qxw
```

Si compilaste OrchidLights desde el código fuente, la orden equivalente es `orchidlightsd --no-output mi-show.qxw`. El paquete `.deb` no instala `orchidlightsd`: trae el motor dentro de la aplicación de escritorio.

Si la aplicación de escritorio está abierta, ciérrala antes: mientras está abierta, el agente y `orchidctl` hablan con ella. Si prefieres trabajar con la aplicación, deja sin salida los universos con los que pruebas: en *Montaje › Patch*, pestaña **Universos**, el campo **Salida** en «ninguna».

## Paso 2: registra el servidor MCP

**MCP** es el sistema con el que un agente se conecta a otro programa y usa sus herramientas. OrchidLights trae un **servidor MCP**, el programa `orchidlights-mcp`, que le da al agente unas veinte herramientas: ver el estado de la mesa, buscar focos en la librería (la lista de modelos de focos que conoce el programa), aplicar cambios, encender funciones, leer el DMX, guardar, deshacer, etc. Una **función** es una acción que el programa hace con los focos, por ejemplo una escena con unos colores fijos.

Se registra una sola vez. Elige el caso que te corresponde.

### Claude Code, con el paquete `.deb`

```bash
claude mcp add orchidlights -- orchidlights-mcp
```

### Claude Code, con el AppImage

El AppImage no deja ningún programa en el PATH (la lista de carpetas donde la terminal busca los programas). Por eso es el propio AppImage el que hace de servidor MCP, con la opción `--mcp`:

```bash
claude mcp add orchidlights -- /ruta/a/OrchidLights_amd64.AppImage --mcp
```

Cambia `/ruta/a/OrchidLights_amd64.AppImage` por la ruta y el nombre de tu archivo; el nombre suele llevar el número de versión. Esa ruta es lo que queda registrado: si mueves el archivo, vuelve a registrarlo.

### Claude Code, en Windows

En Windows tampoco queda ningún programa en el PATH, así que es la propia aplicación la que hace de servidor MCP, con la opción `--mcp`. En PowerShell:

```powershell
claude mcp add orchidlights -- "$env:LOCALAPPDATA\OrchidLights\orchidlights-desktop.exe" --mcp
```

### Claude Code, en macOS

Igual que en Windows, con la aplicación que está dentro de *Aplicaciones*:

```bash
claude mcp add orchidlights -- /Applications/OrchidLights.app/Contents/MacOS/orchidlights-desktop --mcp
```

### OpenCode

Añade esto a tu archivo `opencode.json`:

```json
{ "mcp": { "orchidlights": { "type": "local", "command": ["orchidlights-mcp"] } } }
```

Con el AppImage, la orden es la ruta del archivo seguida de `--mcp`: `"command": ["/ruta/a/OrchidLights_amd64.AppImage", "--mcp"]`.

### Por qué no se escribe ningún puerto

Un **puerto** es un número que, junto con la dirección del equipo, indica dónde recibe conexiones un programa. La aplicación de escritorio pide el puerto 9998, pero si está ocupado usa otro libre. Un registro con el puerto escrito funcionaría hasta el día en que la aplicación acabara en otro, y ese día hablaría con otra mesa.

Por eso la aplicación deja escrito dónde ha arrancado, en el archivo `~/.orchidlights/desktop-url`, y lo borra al cerrarse. El servidor MCP y `orchidctl` leen ese archivo; si no existe, usan `http://127.0.0.1:9998`, que es donde escucha el motor arrancado desde una terminal. Tampoco hace falta escribir ninguna contraseña: en el mismo equipo, los dos leen solos la llave de la mesa (`~/.orchidlights/api-token`).

## Paso 3: pide algo al agente

1. Abre Claude Code u OpenCode.
2. Pídele primero que lea la guía para agentes. El servidor MCP la ofrece como `orchid://guide`; es el mismo texto que [AGENTS.md](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/AGENTS.md).
3. Escribe lo que quieres. Por ejemplo: «Lee orchid://guide. Después añade cuatro PAR LED en el universo 1 desde la dirección 1, crea una escena azul, enciéndela y comprueba con el DMX que llega la luz. No guardes todavía.»
4. Mira el resultado en la ventana de OrchidLights: los focos nuevos están en *Montaje › Patch* y la escena en *Montaje › Funciones*.

![La lista de focos en Montaje › Patch, con el nombre, el universo, la dirección y el modo de cada uno](img/03-fixtures.png)

Tres cosas que conviene saber:

- **Nada se guarda solo.** Lo que hace el agente vive en memoria hasta que se guarda. Pídele que guarde, o guarda tú con **Guardar** o con `orchidctl save`.
- **Se puede deshacer.** Si el agente aplica muchos cambios de una vez, un solo deshacer los anula todos: `Ctrl+Z` en la ventana o `orchidctl undo`.
- **Deshacer no apaga las luces.** Encender una función no es un cambio del proyecto. Para pararla, usa **STOP** o `orchidctl stop`.

## Paso 4: maneja la mesa con `orchidctl`

`orchidctl` es un programa para manejar OrchidLights escribiendo órdenes en la terminal. Sirve para automatizar tareas y para quien prefiere el teclado. Con el paquete `.deb` se escribe `orchidctl`; con el AppImage, el archivo seguido de `--ctl`:

```bash
orchidctl status
/ruta/a/OrchidLights_amd64.AppImage --ctl status
```

En Windows, `orchidctl` está dentro de la instalación, en la carpeta `sidecar`. En PowerShell:

```powershell
& "$env:LOCALAPPDATA\OrchidLights\sidecar\orchidctl.cmd" status
```

En macOS es la aplicación seguida de `--ctl`. En la Terminal:

```bash
/Applications/OrchidLights.app/Contents/MacOS/orchidlights-desktop --ctl status
```

En los ejemplos que siguen se escribe `orchidctl`: cámbialo por lo que corresponda a tu sistema.

Las órdenes básicas:

| Orden | Qué hace |
|---|---|
| `orchidctl status` | Muestra qué proyecto está abierto y qué funciones están en marcha. |
| `orchidctl run "Azul noche"` | Enciende la función con ese nombre. |
| `orchidctl stop` | Para todas las funciones. Con un nombre, para solo esa. |
| `orchidctl blackout on` | Apaga todos los focos al instante. Con `off`, vuelve la salida. |
| `orchidctl dmx 1` | Muestra los valores que están saliendo por el universo 1. |
| `orchidctl library martin` | Busca focos en la lista de modelos. |
| `orchidctl save` | Guarda el proyecto. |
| `orchidctl undo` | Deshace el último cambio. Con `redo`, lo rehace. |
| `orchidctl auto on` | Enciende el [piloto automático](/tutoriales/piloto/). Con `off`, lo apaga. |

`orchidctl` sin nada más muestra la lista completa de órdenes.

## Paso 5: trabaja con el proyecto como archivo de texto

OrchidLights puede convertir el proyecto en un archivo de texto en formato **YAML** (un formato de texto ordenado con sangrías, fácil de leer y de editar), y también cambiar el proyecto a partir de un archivo así. Sirve para tener una copia legible, para comparar dos versiones de un show y para preparar o corregir un show con un editor de texto o con el agente.

1. Guarda el proyecto abierto en el archivo `show.yaml`:

   ```bash
   orchidctl export -o show.yaml
   ```

   El archivo incluye los universos, los focos, las funciones y las reglas del piloto automático. Para incluir también la consola (los botones y los controles deslizantes con los que se maneja el show), añade `--console`.

2. Abre `show.yaml` con un editor de texto y cambia lo que quieras. Así es por dentro:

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

3. Mira qué cambiaría, sin cambiar nada:

   ```bash
   orchidctl diff show.yaml
   ```

   Cada línea empieza por `+` (se crea), `~` (se cambia) o `-` (se borra). Al final dice el total, por ejemplo `haría: +1 ~0 -0`.

4. Aplica el archivo y guarda el proyecto:

   ```bash
   orchidctl apply show.yaml --save
   ```

   Sin `--save`, los cambios quedan en memoria hasta que escribas `orchidctl save`.

5. Si no te gusta el resultado, `orchidctl undo` deshace toda la aplicación de una vez.

Cómo se comporta el archivo al aplicarlo:

| Regla | Qué significa |
|---|---|
| **Todo se identifica por su nombre** | Los focos, las funciones y los canales se escriben con su nombre (`channel: Blue`), no con un número. Los universos y las direcciones empiezan en 1. |
| **Se comprueba antes de aplicar** | Si el archivo tiene un error, por ejemplo un foco que no existe, no se aplica nada y se muestran todos los problemas a la vez. |
| **Solo se cambia lo que es distinto** | Si lo aplicas dos veces, la segunda no cambia nada. |
| **No borra lo que no menciona** | Si el archivo solo habla de las escenas, los focos no se tocan. |

> **`--prune` hace lo contrario de la última regla:** `orchidctl apply show.yaml --prune` borra del proyecto todo lo que el archivo no menciona. Úsalo solo con un archivo completo, y revisa antes lo que borraría con `orchidctl diff show.yaml --prune`.

El archivo es además una buena copia de seguridad, porque guarda las reglas del piloto automático, que QLC+ pierde si guardas el proyecto desde QLC+. Hay un ejemplo completo en [ejemplo-show.yaml](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/docs/api/ejemplo-show.yaml): cuatro focos PAR colocados en el escenario, un regulador, dos escenas y un chaser.

## Paso 6: comprueba que llega la luz

Que una orden no dé error no significa que los focos reciban señal. Compruébalo así:

```bash
orchidctl run "Azul noche"
orchidctl dmx 1
orchidctl stop
```

`orchidctl dmx 1` muestra una línea por cada canal del universo 1 que tiene valor: el número del canal, el valor (de 0 a 255) y a qué foco y canal pertenece, por ejemplo `Par 1 · Blue`. Son los valores después del Grand Master (el control que regula la intensidad de todos los focos a la vez), es decir, lo que reciben los focos.

Si dice `universo 1: a oscuras` con una función encendida, algo falla en el camino de la señal. Revísalo con la lista de [Problemas y glosario](13-problemas-y-glosario.md).

## Si algo no funciona

- **Aparece «hace falta Node 18 o más nuevo y no lo encuentro».** Causa: Node no está instalado, o es una versión antigua. Solución: en Linux, instálalo con `sudo apt install nodejs`; en Windows y macOS, desde [nodejs.org](https://nodejs.org). Si lo tienes en una carpeta poco habitual, indícala así: `ORCHID_NODE=/ruta/a/node orchidctl status`.
- **La terminal dice que no encuentra `orchidctl` ni `orchidlights-mcp`.** Causa: usas el AppImage, Windows o macOS, donde no queda nada en el PATH. Solución: usa las órdenes de los pasos 2 y 4 para tu sistema.
- **`orchidctl` o el agente no consiguen conectar con la mesa.** Causa: OrchidLights no está en marcha. Solución: abre la aplicación de escritorio o arranca el motor desde una terminal, y prueba con `orchidctl status`.
- **`orchidctl apply` rechaza el archivo y no cambia nada.** Causa: el archivo tiene algún error, por ejemplo un foco o un modo que no existen. Solución: corrige los problemas de la lista y vuelve a probar con `orchidctl diff`.
- **Quitaste algo del archivo, pero sigue en el proyecto.** Causa: aplicar no borra lo que el archivo no menciona. Solución: bórralo en la ventana, o aplica con `--prune` después de revisar el `diff`.
- **Los cambios del agente han desaparecido al cerrar.** Causa: nadie guardó el proyecto. Solución: usa `orchidctl save`, aplica con `--save` o pide al agente que guarde.
- **El archivo exportado no tiene la consola.** Causa: `export` no la incluye si no se pide. Solución: `orchidctl export --console -o show.yaml`.
- **El agente no puede editar la consola de un proyecto de QLC+ 4.** Causa: esos proyectos no tienen identificadores en sus controles. Solución: en *Directo › Consola*, entra en **Editar** y pulsa **Asignar identificadores** una vez. No cambia nada más.

## Siguiente paso

- [AGENTS.md](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/integracion/AGENTS.md): la guía completa para agentes, con las reglas que conviene conocer antes de montar un show entero.
- El capítulo [Escritorio y agentes](12-escritorio-y-agentes.md) del manual.
