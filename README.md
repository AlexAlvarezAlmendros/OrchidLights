<p align="center">
  <img src="resources/icons/svg/orchidlights.svg" width="112" height="112" alt="">
</p>

<h1 align="center">OrchidLights</h1>

<p align="center">
  <strong>Control de iluminación DMX desde el navegador — y desde el escritorio.</strong><br/>
  Motor C++ headless, interfaz web responsive, carcasa nativa Tauri. Fork de QLC+.
</p>

---

## Qué es

OrchidLights toma el motor de iluminación de [QLC+](https://github.com/mcallegari/qlcplus)
— maduro, probado en producción, con soporte para Art-Net, sACN/E1.31, DMX USB,
OSC, MIDI y HID, y una librería de más de 1.700 perfiles de fixtures — y le pone
delante una interfaz completamente nueva: una aplicación web que funciona igual
de bien en el portátil de la cabina, en la tablet del escenario y en el móvil
que llevas en el bolsillo durante el pase.

No es un mando a distancia de una aplicación de escritorio. **Es la aplicación.**

> **¿Cómo se usa?** El [manual de uso](docs/manual/README.md) la recorre
> funcionalidad por funcionalidad, con una captura de cada pantalla y un show de
> demostración para seguirlo.

## Estado

**Versión 0.2.0** — descargas en
[Releases](https://github.com/AlexAlvarezAlmendros/OrchidLights/releases).

**Paridad funcional 1:1 con QLC+ 5 completada** (fases F1–F22 del plan de
escritorio, cada una fusionada con su smoke test en CI). El daemon controla
luces de verdad, la web es una consola completa y la carcasa de escritorio
existe. Desde la 0.1.0, la mesa se deja montar por un agente, trae un asistente
dentro y tiene una interfaz rediseñada. Lo que queda fuera está dicho en los PRs
que lo recortan.

| Bloque | Contenido | Estado |
|---|---|---|
| A | Apagado limpio, auth, carcasa Tauri, ciclo de proyecto, deb + AppImage | ✅ |
| B | Grand Master, STOP ALL, Simple Desk con keypad, monitor DMX, dump a escena, entrada externa con feedback | ✅ |
| C | Editores 1:1 (chaser/EFX/matrix/script/audio/show), palettes con fanning, Virtual Console completa (multipágina, crossfade, XY pad), fixtures a escala de rig (remap, panel RGB, import), 2D avanzada | ✅ |
| D | Undo global por instantáneas, kiosk + máscara de acceso, i18n es/en, ajustes | ✅ |
| E | Vídeo con superficies (`/#/surface`) y escenario 3D con picking | ✅ |
| F | **0.2.0** · Agentes: contrato OpenAPI, el proyecto como documento (`export`, `diff`, `apply`), servidor MCP y `orchidctl` dentro del paquete | ✅ |
| G | **0.2.0** · Puertas de red a la vista, una llave por dispositivo con rol y revocable, kiosko enjaulado por el daemon, undo por lotes | ✅ |
| H | **0.2.0** · Escenario 3D editable (colocar, colgar y girar, con gizmo y `G`/`R`) y luz aditiva que nace, muere y aterriza en el suelo | ✅ |
| I | **0.2.0** · El asistente: monta el show desde una conversación, con fotos y planos, y la clave del proveedor se queda en la mesa | 🟡 Montaje hecho; conversaciones entre dispositivos y modo evento, en camino |
| J | **0.2.0** · Rediseño: barra lateral y cinco pestañas, hojas en vez de diálogos del sistema, deshacer en vez de preguntar, cuatro temas | ✅ |
| K | Piloto automático: cambia looks, colores, posiciones y tempo con la música, eligiendo entre las funciones que el diseñador marcó | 🟡 Hecho y con sus pruebas; falta una noche con música por la entrada de línea |

## La interfaz

Abre `http://127.0.0.1:9998` y el daemon sirve su propia interfaz, en el mismo
origen y el mismo puerto que el API.

Si el proyecto trae un Virtual Console, se renderiza. Y no escalando el lienzo:
QLC+ coloca cada widget en una posición absoluta sobre el lienzo en que se
diseñó el show — 1920×1080 normalmente — y reducir eso a un móvil de 390 px da
botones de 30 px que nadie acierta a oscuras. La geometría se lee como
**intención**: lo que el diseñador puso en paralelo es una fila, las filas
mantienen su orden, y cada una refluye al ancho real de la pantalla.

Las filas se agrupan por **alineación del borde superior, no por solapamiento**.
Un fader de 400 px cruza todas las bandas de botones que tiene al lado, así que
bajo una regla de solapamiento se los traga a todos y el layout colapsa.

Una cosa importante por sitio, y siempre en el mismo. La barra del show tiene
tres grupos fijos —qué show es, qué deja hacer esta pantalla, y el directo—, y
el último nunca se mueve: la mano que busca BLACKOUT a oscuras busca un sitio, no
una etiqueta. En el portátil hay una barra lateral con *Directo* y *Montaje* que
se pliega a iconos; en el móvil, cinco pestañas y la tira de directo encima.
Las preguntas se hacen en hojas dibujadas por la propia mesa, nunca con los
diálogos del sistema, y lo que se puede deshacer no se pregunta: borrar una
función o un universo avisa con un «Deshacer» a mano. En una pantalla táctil los
faders son **relativos**: el valor sigue lo que se mueve el dedo desde donde
estaba, y un toque a mitad de recorrido ya no manda la sala al máximo.

Cuatro temas, uno por cada luz de sala, en *Ajustes > Apariencia*:

- **Claro**, para montar el show en una oficina o de día. El suelo de la planta
  y el 3D siguen a oscuras, porque una lámpara blanca encendida no se ve sobre
  blanco.
- **Gris**, para la media luz, con la luz de trabajo encendida.
- **Oscuro**, para la función. Es el que sale por defecto.
- **Pase**, solo con el primario rojo, para usar durante un pase: la visión
  nocturna tarda veinte minutos en recuperarse y una pantalla blanca entre cajas
  le cuesta el escenario al operador. Anula los colores del show, que se
  eligieron para focos y no para una pantalla que se mira a oscuras, y trae un
  atenuador propio por debajo del mínimo de la pantalla. `Ctrl+Alt+P` entra y
  sale, y al salir vuelve al tema que había.

El contraste de cada texto sobre cada fondo se mide en un test, en los cuatro
temas, y la mesa respeta las preferencias del sistema: menos movimiento, menos
transparencia, más contraste y colores forzados.

Todo control mide **44 px como mínimo**, porque esto se usa sin mirar. Los
once tipos de widget de QLC+ se dibujan y actúan: botones con flash y
prioridades, sliders de cuatro modos, XY pads con presets y límites por
cabeza, cue lists con fader lateral de crossfade, marcos multipágina que se
pasan desde un ala MIDI, relojes con agenda semanal que suena aunque no haya
navegador abierto. Deshacer global (`Ctrl+Z`) sobre cualquier edición, kiosk
con máscara de acceso para el móvil que se presta, y el cromo en español o
inglés.

### El piloto automático

**AUTO**, en la barra del show. Armado, la mesa cambia sola de look, de color,
de posición y de tempo en las líneas de la música —el compás, la frase, la
subida, el bajón—, y lo hace desde el daemon: con el navegador cerrado sigue.

No inventa nada. Elige entre las funciones a las que les diste una **regla** —
en qué capa van, con qué energía de la música pueden sonar y en qué línea
entran—, y lo que no tiene regla no lo toca. Las reglas se ponen en el editor
de cada función o todas a la vez en *Funciones → Piloto*, donde «Proponer»
marca las que faltan mirando lo que escribe cada escena, en un solo undo.

- **El operador gana.** Pulsa un look a mano y esa capa es tuya unos compases;
  `STOP ALL` lo desarma. Cada capa se apaga por separado: «los colores en
  automático, los looks los llevo yo» es un toque.
- **Escucha la entrada de audio**, con el detector de beat del motor, o cuenta
  el metrónomo. La energía se mide contra lo más fuerte de los últimos minutos,
  no como volumen, así que no depende de cómo esté la ganancia; sin micrófono
  se fija a mano.
- **Lo que no sabe, lo dice.** El detector encuentra el pulso, no dónde empieza
  el compás: «Uno aquí» se lo dice, y un *drop* lo recoloca solo. Medido con 35
  temas, el BPM coincide con el de Mixxx en los cinco que lo tienen analizado,
  pero el detector se salta beats en 34 de ellos y en uno de cada tres calla
  cinco segundos o más, así que el daemon sostiene el pulso al último tempo.
- **Armado no se guarda.** Un proyecto que al cargar empezase a mover luces
  solo sería el mismo error que uno que abriese el micrófono sin preguntar.

```bash
cd web && pnpm install && pnpm build   # el daemon la sirve si existe
cd web && pnpm dev                     # desarrollo, con proxy al daemon
```

## La aplicación de escritorio

La carcasa Tauri lanza el daemon como sidecar y le pone delante la misma web
que ve un móvil de la red: **la ventana es un cliente más**, no una interfaz
aparte. Lo que aporta es lo que un navegador no puede: diálogos nativos de
abrir/guardar, asociación de `.qxw`, bandeja con pánico y blackout que hablan
directo con el daemon, ventanas por contexto (la mesa en un monitor, la
planta en otro, una superficie de vídeo a pantalla completa en el proyector) y
los flags `--kiosk` / `--operate`, que cierran la máscara de acceso **en el
daemon** para que los móviles de la misma mesa obedezcan la misma jaula. La
ventana de `--kiosk` entra además con una llave de operador propia, emparejada
la primera vez y reutilizada después (`~/.orchidlights/kiosk-key`): la jaula
del propio equipo la guarda también el daemon, no solo la interfaz y el PIN.

Dentro del paquete viaja todo lo que la mesa necesita —el daemon, sus plugins,
la librería de fixtures, la interfaz— y también **el servidor MCP y `orchidctl`**,
un fichero de un megabyte cada uno, para que instalar la app deje lista la mesa
y el agente que la maneja.

```bash
cd desktop/src-tauri && cargo tauri dev    # desarrollo
# CI empaqueta deb + AppImage en cada push a main
```

## Arquitectura

```
engine/     motor de tiempo real heredado de QLC+ (intacto)
plugins/    salidas DMX heredadas de QLC+ (intacto)
resources/  librería de fixtures heredada de QLC+ (intacto)
server/     NUEVO — daemon headless: QHttpServer (REST) + QWebSocketServer
web/        NUEVO — SPA React 19 + Vite + TypeScript (three.js para la 3D)
desktop/    NUEVO — carcasa Tauri: sidecar del daemon, diálogos nativos, kiosk
ui/ qmlui/  interfaces de escritorio heredadas, congeladas y a eliminar
```

El API vive **en el mismo proceso que el motor**. El `MasterTimer` de QLC+
escribe DMX cada 1/50 s sobre un grafo de objetos C++ vivos; un backend en otro
proceso necesitaría un puente IPC contra él, añadiendo latencia justo donde no
se puede permitir.

La comunicación se reparte: **REST/JSON** para todo lo que es CRUD y no urge, y
**WebSocket** para el estado en vivo, los comandos de directo y el stream de
valores DMX, este último en frames binarios con delta encoding y suscripción por
universo — no 512 canales por N universos a 50 Hz en JSON.

## Compilar

Requiere **Qt 6.4 o superior** (`QHttpServer` es módulo oficial desde 6.4).

```bash
# Dependencias (Ubuntu / Debian)
./install-deps.sh

# Configurar y compilar solo el motor + los plugins + el daemon
cmake -S . -B build -G Ninja -Dserver=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build

# Arrancar sin instalar nada
cmake --build build --target run
```

Para generar un AppImage autocontenido (unos 46 MB, con la librería de fixtures
dentro):

```bash
./install-deps.sh --appimage
./create-appimage.sh
```

La opción `-Dserver=ON` excluye del build las dos interfaces de escritorio
heredadas y el `webaccess` antiguo. Sin ella, el árbol sigue compilando QLC+ tal
cual venía de upstream, lo que resulta útil para comparar comportamientos. Esa
compilación se usa desde el árbol (`cmake --build build --target run`): el
empaquetado de QLC+ (`debian/`, los `create-*.sh`, los instaladores de Windows
y macOS) se ha retirado, porque OrchidLights hace sus propios paquetes.

## La librería de fixtures

El daemon busca la librería del sistema en este orden: la opción `--fixtures`,
la variable `ORCHID_FIXTURE_DIR`, la ruta instalada, y por último el árbol de
fuentes relativo al binario — de modo que ejecutar desde `build/` funciona sin
instalar nada.

Los perfiles de usuario se leen **tanto de `~/.orchidlights/fixtures` como de
`~/.qlcplus/fixtures`**. Se leen los dos, no uno como respaldo del otro: la
propia QLC+ crea su directorio en el primer arranque, así que un respaldo
condicionado a que falte no llegaría a dispararse nunca. Los perfiles `.qxf`
propios suelen ser la única definición del hardware que hay realmente en el rig,
y perderlos convierte cada fixture parcheado en un dimmer genérico.

Si no aparece ninguna librería, el daemon **avisa y sale con código 2** en lugar
de cargar el proyecto en silencio con las definiciones vacías.

## El API

```bash
orchidlightsd ~/shows/tonight.qxw          # escucha en 127.0.0.1:9998
orchidlightsd --check tonight.qxw          # carga, informa y sale
orchidlightsd --no-output tonight.qxw      # motor en marcha, nada sale a la red
```

**El contrato completo está escrito**: 160 operaciones en OpenAPI 3.1, en
[`docs/api/openapi.yaml`](docs/api/openapi.yaml) y servidas por el propio daemon
en `GET /api/v1/openapi.json`, para que un cliente lo lea de la mesa que tiene
delante y no de un repositorio que puede ir por otra versión.
`GET /api/v1` contesta, sin token, qué es esta mesa y dónde está todo lo demás.

Que siga siendo verdad no es cuestión de disciplina: `openapi-smoke.sh` compara
la spec con la tabla de rutas real **en los dos sentidos** —una ruta nueva sin
documentar rompe el build, y una documentada que ya no existe, también— y además
comprueba **campo a campo** que los nombres de cada cuerpo son los que el handler
lee. Escribiendo la spec eso cazó tres mentiras (`universe` donde iba `fixture`,
`backgroundColor` donde iba `background`, un `scene` inventado), y ninguna de las
tres daba error en ninguna parte: un cuerpo con un campo mal nombrado se parsea,
no encuentra la clave, y sigue.

Para manejar la mesa desde un agente —OpenCode, Claude Code, un script—, el
camino dorado y las trampas están en [`AGENTS.md`](AGENTS.md).

| | |
|---|---|
| `GET /api/v1/status` | versión, librería, plugins cargados, recuentos, funciones en marcha |
| `GET /api/v1/fixtures` | patch completo; `resolved:false` marca los que cayeron a dimmer genérico |
| `GET /api/v1/functions` | escenas, chasers, EFX… con su estado `running` |
| `GET /api/v1/universes` | universos y su patch de salida; `patched:false` no llega a ningún sitio |
| `POST /api/v1/functions/{id}/start` | encola el arranque |
| `POST /api/v1/functions/{id}/stop` | encola la parada |
| `POST /api/v1/blackout` | para todo y activa blackout |
| `DELETE /api/v1/blackout` | lo desactiva |
| `GET /api/v1/universes/{n}/dmx` | lo que sale ahora mismo por el universo, con los canales activos nombrados |
| `GET /api/v1/project` | proyecto cargado y si tiene cambios sin guardar |
| `GET /api/v1/projects` | proyectos disponibles en el directorio permitido |
| `POST /api/v1/project/load/{nombre}` | carga otro proyecto |
| `POST /api/v1/project/save` | guarda sobre el archivo actual |
| `POST /api/v1/project/save/{nombre}` | guarda con otro nombre |

Los endpoints de proyecto toman un **nombre de archivo, nunca una ruta**, y solo
dentro del directorio de `--projects` (por defecto, el del proyecto que abriste).
Aceptar rutas sería entregarle a quien tenga el token una primitiva de escritura
arbitraria de archivos, y eso no es un intercambio que deba hacer una mesa de
luces.

**Guardar preserva lo que el motor no modela.** Virtual Console y Simple Desk
viven fuera de `Doc` en QLC+ y este daemon todavía no tiene modelo para ellos:
se conservan **verbatim**, incluidas las declaraciones de namespace del archivo.
Si un guardado los perdiera, el archivo seguiría abriendo y los fixtures
seguirían ahí — y el operador se enteraría de que su Virtual Console ha
desaparecido la noche que importa. Hay un test dedicado a esto.

Los comandos de función responden **202 Accepted**, no 200, y no devuelven
estado. El motor los encola y la transición ocurre en el siguiente tick, 20 ms
después: serializar la función en ese momento devolvería el estado *anterior* al
comando — un `POST /start` contestando `running: false`, que se lee como un
fallo. El resultado se observa con `GET /api/v1/functions`.

Las direcciones DMX y los universos van **1-based** en el API, como están
impresos en los focos y como se teclean en una mesa. El motor cuenta desde 0
internamente; la conversión ocurre en un solo sitio, `server/src/jsonview.cpp`.

### El feed en vivo (WebSocket)

Mismo puerto, en `/ws`. Estado en JSON, DMX en binario.

```js
const s = new WebSocket('ws://mesa.local:9998/ws')
s.binaryType = 'arraybuffer'

s.onmessage = (e) => {
  if (e.data instanceof ArrayBuffer) {
    const f = new Uint8Array(e.data)
    const universo = f[0] | (f[1] << 8)   // 1-based, little endian
    const canales = f.subarray(2)          // valores DMX
    return
  }
  const msg = JSON.parse(e.data)   // hello · authenticated · functions · subscribed · error
}

// Si hello.authRequired, esto va primero y nada más se acepta antes:
s.send(JSON.stringify({ type: 'auth', token }))

s.send(JSON.stringify({ type: 'subscribe', universes: [1] }))
s.send(JSON.stringify({ type: 'function', id: 3, action: 'start' }))
// start · stop · pause · resume · flash · unflash · override · release
```

El dial de tempo tiene sus propios mandos externos: `{type: 'speeddial', id,
value}` pone un tiempo en milisegundos, y desde un ala MIDI el tap y los pads
de multiplicar, dividir y reset entran por el encaminador de entrada como
cualquier otro control.

Las acciones sobre una función son las de un botón: `start`/`stop` con la
semántica de los marcos solo, `flash`/`unflash` la capa momentánea (con
`override` y `forceLTP` como banderas), y `override`/`release` esa misma capa
**enganchada**: la escena se queda pisando lo que corre —canales sustituidos,
no mezclados— hasta que se suelta. Un override enganchado sale como `flashing`
en el mensaje `functions`, no como `running`.

**Por qué binario:** 512 canales por universo como array JSON de números pesa
unas diez veces lo mismo para la misma información.

**Por qué el token va en el primer mensaje** y no en la URL: un navegador no
puede poner cabeceras `Authorization` en un WebSocket, y un token en la query
acaba en los logs del proxy y en el historial del navegador.

Los frames se **agrupan por universo y se envían a 25 Hz**, no a los 50 del
motor: el ritmo de la red se desacopla del ritmo del show, y un cliente lento no
puede frenar la mesa. El motor además solo emite cuando los valores cambian, así
que una escena estática no gasta ancho de banda.

### Ordenar la consola

El botón **Ordenar** convierte cada widget en un asa: se toca uno, se toca dónde
va, y se guarda. En modo ordenar **ningún widget dispara su función** — mover un
botón no debe además pulsarlo, que en una mesa de luces no es un matiz pequeño.
Se usa `pointerup` y no arrastre HTML5, porque ese no existe en táctil.

La disposición **no se escribe en el `<VirtualConsole>` de QLC+**. Va en una
sección propia del `.qxw`:

```xml
<OrchidLightsLayout Version="1">
 <Page ID="0">
  <Row><Widget ID="1002"/><Widget ID="1004"/></Row>
 </Page>
</OrchidLightsLayout>
```

Comprobado contra QLC+ 5.2.1: avisa `Unknown Workspace tag: "OrchidLightsLayout"`
y carga el proyecto con normalidad.

Hay una asimetría que conviene saber: **QLC+ no conserva las secciones que no
entiende**, así que si guardas el proyecto *desde QLC+*, esta se pierde y la
consola vuelve a ordenarse por su geometría. No se pierde nada más que el orden.

Un layout guardado nunca oculta un widget que no menciona: lo que no conozca
aparece igualmente, en su sitio geométrico. Un botón añadido en QLC+ después de
guardar el orden seguiría siendo visible — esconderlo sería el peor fallo
posible, porque el operador ni siquiera sabría qué le falta.

## Agentes

Un agente de Claude Code o de OpenCode puede montar un proyecto entero —patch,
salida DMX, entrada MIDI, el rig colocado en el escenario 3D, escenas, chasers y
la consola— y también manejarlo en directo. `AGENTS.md` es lo que lee antes de
tocar nada: las reglas que no se ven, el camino dorado y cómo comprobar el
trabajo.

**Si instalaste el `.deb` de escritorio, ya lo tienes**: el servidor MCP y
`orchidctl` viajan dentro del paquete y quedan en el PATH.

```bash
claude mcp add orchidlights -- orchidlights-mcp
```

Sin puerto, y no es un descuido: la carcasa pide el 9998 y coge cualquier puerto
libre si ese está ocupado, así que un registro con el puerto escrito funcionaría
hasta el día que no —y ese día hablaría con la mesa de otro—. La carcasa deja
dicho dónde acabó y las dos herramientas lo leen: se registra una vez y vale
para siempre.

Desde el repositorio, sin instalar nada:

```bash
cd mcp && pnpm install && pnpm build
claude mcp add orchidlights -- node "$PWD/dist/mcp.js"
```

**Node no viaja en el paquete.** El servidor entero cabe en un fichero de 1 MB;
el runtime son 119 MB y doblaría el peso del bundle por algo que muchos no van a
usar. El `.deb` recomienda `nodejs`, así que un `apt install` normal lo trae, y
si falta, el lanzador lo dice en una frase en vez de fallar de forma críptica.

**Veinte herramientas, no ciento sesenta.** Una operación por cosa
que se puede hacer es lo correcto para un API y lo peor posible para un agente:
con ciento sesenta herramientas delante, el contexto se gasta en elegir.
Aquí hay una por *tarea*, más `orchid_request` para las demás, con
el índice de rutas como recurso para encontrarlas.

**Y un CLI**, porque un agente vive en una shell y ya sabe usarla:

```bash
orchidctl export -o show.yaml     # el proyecto, como documento
orchidctl diff show.yaml          # qué haría, sin hacerlo
orchidctl apply show.yaml --save
orchidctl dmx 1                   # ¿ha llegado la luz?
```

Con el AppImage nada queda en el PATH, así que responde él por los dos:
`OrchidLights_amd64.AppImage --mcp` es el servidor MCP (lo que se registra en
el agente) y `OrchidLights_amd64.AppImage --ctl status` es `orchidctl status`.

### El proyecto como un archivo de texto

Montar un show llamada a llamada son doscientas peticiones en orden, y un fallo
a mitad deja el proyecto en un estado que no es ni el viejo ni el nuevo. El
documento declarativo lo convierte en una operación:

```yaml
orchidlights: 1
universes:
  - name: Universe 1
    output: {plugin: ArtNet, line: eth0}
    input:  {plugin: MIDI, line: BCF2000, profile: Behringer BCF2000}
fixtures:
  - name: Cabeza L
    manufacturer: Martin
    model: MAC Aura
    mode: Standard
    universe: 1
    address: 1
    stage: {x: 2000, y: 500, z: 4000, rotation: 180, invertTilt: true}
functions:
  - name: Azul frontal
    type: Scene
    values:
      - {fixture: Cabeza L, channel: Dimmer, value: 255}
```

**Se direcciona por nombre, nunca por id**, canales incluidos: los ids los
reparte el motor, así que un documento que hablara de ellos solo se podría
aplicar sobre el proyecto del que salió. `channel: Dimmer` además sobrevive a un
cambio de modo, que es donde `channel: 6` deja de significar lo que decía. (Si
el perfil tiene dos canales llamados igual, el exportador escribe el número:
ahí el nombre mentiría.)

**Se valida entero antes de tocar nada** —nombres repetidos, referencias a lo
que no existe, plugins que esta máquina no tiene, modos que ese perfil no
tiene—, **aplicarlo dos veces no hace nada la segunda**, y **lo que no menciona
no se borra**: un documento parcial es lo normal, y leer el silencio como «borra
el resto» es perder un show por omisión.

`export → apply → export` es **punto fijo**, comprobado en CI sobre el
`Sample.qxw` que distribuye QLC+: 13 fixtures, 114 funciones, **96 escenas valor
a valor y 13 chasers paso a paso**. Sin eso, exportar y volver a aplicar sería
una forma elaborada de corromper un show.

Escribir un cliente que usara el API en serio destapó, de paso, tres huecos que
desde la web no se veían porque la web ya sabía sortearlos: no se podía parchear
un dímer genérico —la fixture más común que existe—, el `PUT` de un EFX no
aceptaba la geometría que devolvía su propio `GET`, y la consola no se podía
operar sin sostener un WebSocket.

## El asistente

Quien ilumina una boda no tiene una terminal con Claude Code: tiene la mesa, un
móvil, cuatro fotos de la sala y un plano en PDF. La pantalla **Asistente** mete
el agente dentro de la mesa: le cuentas qué hay, con fotos y planos, y monta el
proyecto delante de ti —patch, escenario, escenas, chasers y consola—, enseñando
cada paso según ocurre: «Aplicar · Ha aplicado +1 fixture, +1 función», con lo
que mandó a un toque. Luego le pides cambios. `Ctrl+K` lo abre desde cualquier
pantalla.

**La clave se queda en la mesa.** El daemon la guarda en
`~/.orchidlights/ai.json` (permisos `600`) y hace de proxy hacia el proveedor:
quita la cabecera de autenticación que traiga el cliente y pone la suya, solo en
las rutas que el SDK de cada proveedor llama de verdad. Un móvil emparejado usa
el asistente sin verla nunca. La respuesta llega en streaming, y si el navegador
corta, el daemon corta al proveedor: un turno abandonado deja de gastar en el
acto.

Habla con **Anthropic** y con cualquier servidor **compatible con OpenAI**,
también uno local como Ollama o LM Studio, que no necesita clave. Proveedor,
clave, modelo y un tope de peticiones al día por dispositivo se configuran en
*Ajustes*, y solo con la llave maestra.

Por dentro usa el mismo motor del documento que `orchidctl`, el que la CI
comprueba como punto fijo, y no una copia. Tiene nueve herramientas —mirar el
proyecto, la librería, el mapa de un universo, las entradas y salidas, proponer,
aplicar, probar y leer el DMX—, valida cada entrada antes de ejecutarla, y
**cada aplicación es una sola entrada de deshacer**. No guarda: guardar sigue
siendo cosa tuya.

`server/test/ai-ui-smoke.sh` lo prueba en Chrome de punta a punta, en CI y sin
gastar un token, con un proveedor falso que hace de modelo. Lo que falta está en
el ROADMAP (F10.3 a F10.5): las conversaciones compartidas entre dispositivos,
el modo evento —lo seguro se aplica solo y lo demás espera un OK— y la vista
previa en ciego en el 3D.

## Latencia

El compromiso de F2 es **≤ 50 ms de *tap* a DMX**. Medido con
`server/test/latency.mjs` contra el rig del P62, cronometrando desde que sale el
comando hasta que el valor aparece en un frame del universo:

| `--stream-rate` | intervalo de flush | mediana |
|---|---|---|
| 25 Hz (por defecto) | 40 ms | 40,0 ms |
| 50 Hz | 20 ms | 20,0 ms |
| 100 Hz | 10 ms | 20,0 ms |

A 100 Hz el flush baja a 10 ms y la latencia no baja de 20: ese suelo es **el
tick del motor** (50 Hz), y es el límite real.

O sea que **la luz se mueve en unos 20 ms**. Los 20 ms extra del ajuste por
defecto no retrasan la luz, solo el eco visual que devuelve el feed — y como la
interfaz es optimista y mueve el control al instante, no se perciben. Subir el
`--stream-rate` gasta ancho de banda sin acelerar un solo foco.

```bash
node server/test/latency.mjs ws://127.0.0.1:9998/ws <sliderId> 40
```

## Autenticación

El daemon escucha **solo en loopback** por defecto y ahí no pide nada: el
sistema operativo ya es la frontera.

`--listen-all` lo abre a toda la red y **activa el token** automáticamente. Una
mesa alcanzable desde la red de una sala es una mesa que cualquiera en esa red
puede dejar a oscuras en mitad del pase.

```bash
orchidlightsd --listen-all tonight.qxw
# Authentication: required
#   token file: ~/.orchidlights/api-token

curl -H "Authorization: Bearer $(cat ~/.orchidlights/api-token)" \
     http://mesa.local:9998/api/v1/status
```

El token son 32 bytes del CSPRNG del sistema, se genera en el primer arranque y
se guarda con permisos `600`. Rotarlo es borrar el archivo. La comparación es en
tiempo constante, para que nadie lo deduzca byte a byte midiendo cuánto tarda el
rechazo. `--require-auth` lo exige también en loopback, para máquinas con
usuarios locales en los que no se confía.

### Una llave por dispositivo

Ese token es la **llave maestra**: abre todo, el disco y el apagado incluidos,
y no sale del equipo de la mesa. Cada móvil recibe una llave propia al
emparejarlo desde *Ajustes > Dispositivos* (o con `orchidctl pair`), con un rol:

| Rol | Puede | No puede |
|---|---|---|
| **Operar** | Consola, mesa simple, blackout, grand master, parar todo, mesa en vivo — bajo la máscara de kiosko | Crear ni editar nada, cargar ni guardar proyectos, deshacer |
| **Diseñar** | Toda la mesa, saltándose la máscara | Disco, apagado, máscara y dispositivos |

La llave se enseña una vez, dentro del QR; el daemon guarda su SHA-256 en
`~/.orchidlights/devices.json` (permisos `600`). Revocar un dispositivo invalida
su llave en la siguiente petición y **cierra ya** su WebSocket abierto. Las
URLs de las puertas de red ya no llevan llave: antes llevaban la maestra, y
escanear el QR hacía dueño de la mesa a cualquiera.

## Ejecutar como servicio

Una mesa de luces tiene que sobrevivir a que el operador cierre el portátil, así
que el daemon se instala con su unidad de systemd de usuario:

```bash
systemctl --user enable --now orchidlights

# Para que siga vivo sin sesión iniciada:
sudo loginctl enable-linger $USER
```

La entrada del menú de aplicaciones existe pero abre una terminal: hoy el daemon
no tiene interfaz que mostrar. Pasará a abrir el navegador cuando llegue F2.

## Compatibilidad de proyectos

**El formato de archivo `.qxw` no se toca.** Un show creado en QLC+ abre en
OrchidLights y viceversa. Esto no es negociable: hay shows en producción de por
medio.

Lo que OrchidLights añade y QLC+ no conoce —el orden de la consola y las reglas
del piloto automático— va en secciones propias del archivo. QLC+ avisa de que
no las entiende y abre el show igual; **si guarda, no las conserva**. No se
pierde nada del show, y el documento de `orchidctl export` lleva las dos cosas.

## Licencia y origen

Apache License 2.0, heredada de QLC+. Consulta [`NOTICE`](NOTICE) para la
atribución completa y la declaración de cambios.

Los paquetes llevan además las bibliotecas sobre las que corre la mesa: Qt,
ICU, FFTW y, en el AppImage de escritorio, GTK y WebKit. Dos de ellas son GPL
(Qt HTTP Server y FFTW), así que los programas empaquetados se distribuyen, en
conjunto, bajo la GPL-3, con su código en este repositorio; el código de
OrchidLights sigue bajo la Apache 2.0. Cada paquete trae `COPYING`, `NOTICE` y
`THIRD-PARTY-NOTICES.txt`, con la licencia, el copyright y el código fuente de
cada biblioteca. Los escribe `platforms/linux/avisos-terceros.mjs` al
empaquetar, a partir de lo que el paquete lleva de verdad.

OrchidLights **no está afiliado ni respaldado por el proyecto QLC+**. Si
encuentras un fallo aquí, repórtalo aquí — no en el repositorio de upstream.

Todo el mérito del motor, los plugins y la librería de fixtures es de Massimo
Callegari, Heikki Junnila y los colaboradores de QLC+.
