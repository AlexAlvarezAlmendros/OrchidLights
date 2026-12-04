# OrchidLights — Roadmap

> Fecha: 2026-08-12. Base: `mcallegari/qlcplus` @ `18cf9da99` (master, 2026-08-10).
> Repo: https://github.com/AlexAlvarezAlmendros/OrchidLights

---

## 1. Decisiones tomadas

| Decisión | Elección |
|---|---|
| Superficie de UI | **Nueva UI web responsive** sobre el engine C++ (sustituye a `webaccess/`) |
| Relación con upstream | **Fork duro** — producto propio, sin compromiso de sincronización |
| Dolores de UX a resolver | Virtual Console en directo · Patch y fixtures · Editores de escena/chaser/EFX · Show Manager y preview |

---

## 2. Punto de partida verificado

**Lo que hereda el fork (se conserva intacto):**

| Módulo | Tamaño | Rol |
|---|---|---|
| `engine/` | 51.587 líneas, 147 archivos | `Doc`, `Fixture`, `Function`, `Universe`, `MasterTimer`. Solo depende de QtGui vía `QColor`/`QImage`/`QPainter` — **sin QtWidgets, headless viable** |
| `plugins/` | ~2,9 MB | ArtNet, E1.31/sACN, DMX USB, OSC, MIDI, HID, OS2L |
| `resources/` | 37 MB, **1.735 perfiles `.qxf`** | La librería de fixtures es el activo más valioso del proyecto |

**Lo que se congela y luego se elimina:**

- `ui/` — Qt Widgets, QLC+ v4.14.5 (7,5 MB)
- `qmlui/` — QML/Qt Quick, QLC+ v5.3.0-GIT (~60k líneas QML + ~60k C++)
- `webaccess/` — se sustituye por el nuevo módulo `server/`

**El API web que existe hoy (`webaccess/`, 8.954 líneas C++) y su límite real:**

Protocolo de texto por WebSocket, `QLC+API|comando|args`, con servidor HTTP propio (`qhttpserver` embebido, con `http_parser.c` incluido en el árbol) y HTML/JS generados como *string literals* dentro de cabeceras C++ (`commonjscss.h`).

Lo que **sí** cubre:
- Lectura: `isProjectLoaded`, `getFunctionsList/Type/Status`, `getWidgetsList/Type/Function/Status`, `getChannelsValues`, y `/vc.json` (layout de Virtual Console ya serializado en JSON)
- Escritura: `setFunctionStatus`, `sdResetChannel/Universe`, canales de Simple Desk, y comandos de widget (slider, botón, cuelist `PLAY/STOP/PREV/NEXT/STEP`, páginas de frame, RGB matrix)

Lo que **no** cubre — y que coincide punto por punto con los cuatro dolores señalados:
- ❌ CRUD de fixtures / patch (nada)
- ❌ Edición de escenas, chasers, EFX, matrices (solo arrancar/parar funciones ya creadas)
- ❌ Show Manager (nada)
- ❌ Preview 2D/3D (nada)
- ❌ Edición del layout de Virtual Console (solo control en runtime de un VC construido en el escritorio)

> **Conclusión que define el proyecto:** el `webaccess` actual es un *mando a distancia* de un show construido en la app de escritorio. Convertirlo en una aplicación completa **no es un trabajo de frontend**: exige escribir una capa de API C++ nueva y sustancial sobre `engine/`. El frontend bonito es la mitad visible del trabajo, no el trabajo.

**Toolchain (Ubuntu 24.04.4, verificado):**

| Pieza | Estado |
|---|---|
| Qt 5.15.13 runtime | instalado |
| `qt6-base-dev` 6.4.2 | disponible, **no instalado** |
| `qt6-httpserver-dev` 6.4.2 | disponible ← `QHttpServer` oficial desde 6.4 |
| `qt6-websockets-dev` 6.4.2 | disponible |
| qmake (cualquier versión) | **ausente** — hay que instalar toolchain de desarrollo |
| CMake 3.28.3 / Ninja 1.11.1 | instalados |
| Node 22.22.2 / pnpm 9.15.9 | instalados |

El build de upstream ya es CMake con soporte Qt5 **o** Qt6 (`find_package(QT NAMES Qt5 Qt6)`), así que el salto a Qt6 no parte de cero.

---

## 3. Arquitectura objetivo

```
<fork>/
  engine/          intacto — modelo y motor de tiempo real
  plugins/         intacto — salidas DMX
  resources/       intacto — librería de 1.735 fixtures
  server/          NUEVO — daemon headless + API
    main.cpp             QGuiApplication offscreen, sin ventana
    apiserver.*          QHttpServer (REST) + QWebSocketServer (realtime)
    protocol/            mensajes JSON tipados y versionados
    controllers/
      project.*          load/save/new, autosave, listado
      fixtures.*         patch CRUD, grupos, búsqueda en la librería
      functions.*        CRUD de escena/chaser/EFX/matrix/show + run/stop
      vc.*               layout de Virtual Console + runtime
      universes.*        patch de entrada/salida, stream DMX, simple desk
      preview.*          posiciones 2D y estado de color/dimmer
    auth.*               sesiones y roles (operador vs. diseñador)
  web/             NUEVO — SPA React 19 + Vite + TS
  ui/  qmlui/      congelados, eliminados en F1
```

**Por qué el API va en C++ y en proceso, no en Node:** el engine es un sistema de tiempo real — `MasterTimer` escribe DMX cada 1/50 s sobre un grafo de objetos C++ vivos. Un backend Node necesitaría igualmente un puente IPC contra ese proceso, duplicando trabajo y añadiendo latencia justo donde no se puede. El servidor va dentro del mismo proceso que el engine, que es además el patrón que `webaccess` ya usa.

**Protocolo:**
- **REST/JSON** para CRUD y todo lo que no sea tiempo real.
- **WebSocket** para estado de funciones, comandos de directo (latencia baja) y stream de valores DMX en **frames binarios**, con delta encoding, throttle configurable y suscripción por universo — no 512 canales × N universos × 50 Hz en JSON.

**Stack del frontend:** React 19 · Vite · TypeScript estricto · Biome · Vitest · pnpm. TanStack Query para REST, store ligero (Zustand) para el estado de tiempo real.

**Diseño responsive — tres modos de uso reales, no tres anchos de pantalla:**

| Ancho | Modo | Contenido |
|---|---|---|
| ≤ 640 px | **Operador** | Virtual Console a pantalla completa, botones grandes, sin edición posible |
| 641–1024 px | **Táctil** | Operador + patch + editores simples. Objetivos táctiles ≥ 44 px |
| ≥ 1025 px | **Diseño** | Todo: show manager, editores completos, preview |

Tema oscuro por defecto (se trabaja a oscuras) más un modo **blackout-safe** de rojo/ámbar a brillo mínimo, para no cegarse en cabina durante un pase.

---

## 4. Fases

### F0 — Fundación del fork ✅

- [x] Repo propio con la historia completa de upstream preservada; `upstream` se mantiene como remote para cherry-picks puntuales.
- [x] Rebranding en `variables.cmake`: `APPNAME`, `INSTALLROOT`, `DATADIR`, `USERDATADIR` (`~/.orchidlights`), `PLUGINDIR`. **El formato `.qxw` no se toca** — hay shows reales en producción que deben abrir en ambas aplicaciones.
- [x] `NOTICE` + README declarando la relación con QLC+ (obligación de Apache-2.0 §4: conservar avisos de copyright y declarar los cambios; y §6: no usar el nombre ni el logo de QLC+ como marca del derivado).
- [x] CMake: opción `-Dserver=ON` que poda `ui/`, `qmlui/`, `fixtureeditor/` y `webaccess/` del build.
- [x] Esqueleto de `server/`: `orchidlightsd` carga un `.qxw` sin interfaz y lista fixtures, universos y funciones.
- [x] CI: build Linux con Qt 6 + smoke test que instala y carga un proyecto real.
- [x] **Verificado en CI**: `orchidlightsd` compila, arranca sin interfaz, carga la librería (143 fabricantes) y abre `resources/samples/Sample.qxw` leyendo sus 13 fixtures, 114 funciones y 4 universos. Las rutas renombradas (`~/.orchidlights`, `/usr/share/orchidlights`) están activas.
- [x] Compilado en la máquina local: Qt 6.4.2 sobre Ubuntu 24.04, 659 targets, 3 min 30 s.
- [x] **Resolución de la librería de fixtures** (`server/src/fixturelibrary.*`), adelantada desde F1 porque sin ella nada de lo anterior sirve: búsqueda del directorio de sistema con `--fixtures` → `$ORCHID_FIXTURE_DIR` → ruta instalada → árbol de fuentes; lectura de perfiles de usuario **tanto de `~/.orchidlights` como de `~/.qlcplus`**; y aviso explícito con salida 2 cuando no hay librería.
- [x] **`17Julio.qxw` abre con sus 22 fixtures**, las direcciones DMX exactas del patch del P62, las 20 funciones, y **cero definiciones sin resolver**.
- [x] **Icono propio** (`resources/icons/svg/orchidlights.svg`, SVG instalado en `hicolor/scalable`), entrada `.desktop`, metadatos AppStream y **unidad systemd de usuario**. Validados con `desktop-file-validate`, `appstreamcli validate` y `systemd-analyze verify`.
- [x] **Limpieza de marca en la instalación.** El build de servidor instalaba los `.desktop` de QLC+ —que lanzan `qlcplus` y `qlcplus-fixtureeditor`, binarios que este build no produce—, más sus pixmaps, MIME, páginas de manual, 12 `metainfo` de plugins y las traducciones `.qm` de la UI de escritorio. Todo eso eran **lanzadores rotos y peso muerto**; ahora no se instala nada de ello.
- [x] **AppImage autocontenido** (46 MB) con la librería de 1.735 fixtures dentro. `create-appimage.sh` falla explícitamente si la librería no acaba en el bundle.
- [x] Dependencias centralizadas en `install-deps.sh`, que usan el README y los dos jobs de CI — no pueden desincronizarse.
- [x] CI: job de AppImage que construye, prueba el bundle con `HOME` limpio y lo publica como artefacto.

**Dependencias que el árbol de upstream no documenta** y sin las cuales no configura ni compila: `qt6-serialport-dev` (plugin dmxusb) y `libudev-dev` (hotplugmonitor).

**Lección aprendida.** El primer arranque contra `17Julio.qxw` cargó los 22 fixtures y pareció correcto: direcciones bien, canales bien. Pero la librería estaba vacía y las 22 definiciones habían fallado, así que todos eran dimmers genéricos sin nombres de canal ni capacidades. El motor sólo lo dejaba caer en `qDebug`, mezclado con cientos de líneas de ruido. De ahí que el daemon ahora **falle con código 2** ante cualquier definición sin resolver: en este dominio, un error silencioso significa mandar valores al canal equivocado de una luz real.

### F1 — Daemon headless + API core ✅

**Motor en marcha** — hecho:

- [x] **Resolución de rutas unificada** en `server/src/installpaths.*`: fixtures, plugins de E/S, scripts RGB, plantillas de modificadores y perfiles de entrada. Todos sufrían el mismo fallo — `QLCFile::systemDirectory()` devuelve en Linux la ruta *tal cual*, relativa al directorio de trabajo del proceso. Ahora cada búsqueda termina en candidatos **anclados al ejecutable** y cada candidato se confirma con un marcador antes de aceptarse.
- [x] **`EngineHost`** (`server/src/enginehost.*`): cachés, plugins, universos y `MasterTimer`, en el orden que el motor exige, en un solo sitio legible.
- [x] **13 plugins de salida cargando** (ArtNet, DMX USB, E1.31, OSC, MIDI, HID, uDMX, Peperoni, SPI, OS2L, ENTTEC Wing, DMX4Linux, Loopback) — tanto instalado como **desde dentro del AppImage**, que es el caso que la ruta compilada no puede resolver porque apunta a la máquina que construyó el bundle.
- [x] Perfiles de entrada: se leen los del sistema, los nuestros y **los heredados de `~/.qlcplus/inputprofiles`**.
- [x] Bandera `--no-output` para arrancar el motor sin tocar la red, y `--check` para cargar, reportar y salir.

> **Bug corregido en el motor** (`engine/src/mastertimer-unix.cpp`). `MasterTimerPrivate::run()` levantaba su propia bandera `m_run` **dentro del hilo nuevo**, tras una guarda `if (m_run == true) return;`. Un `stop()` que llegase antes de que el hilo alcanzara su bucle ponía la bandera a `false`, el hilo pasaba la guarda, **se la volvía a poner a `true` él mismo** y giraba para siempre mientras `stop()` esperaba en un `wait()` que no volvía nunca. Es una ventana que se abre de par en par en cuanto algo carga un proyecto justo después de arrancar el motor — es decir, un daemon. La bandera se levanta ahora en el hilo que llama, y los arranques dobles los rechaza `isRunning()`. La variante Win32 no estaba afectada: su `start()` ya era síncrono.

**API HTTP** — hecho:

- [x] `QHttpServer` sobre Qt 6.4, JSON versionado en `/api/v1`, en el proceso del motor.
- [x] Endpoints de lectura: `status`, `fixtures`, `functions`, `universes`.
- [x] Control: `functions/{id}/start`, `functions/{id}/stop`, `blackout` (POST/DELETE).
- [x] Los comandos responden **202 Accepted sin estado**. El motor los encola y la transición cae en el siguiente tick (20 ms); devolver la función serializada daría el estado *anterior* al comando, y un `POST /start` contestando `running:false` se lee como un fallo.
- [x] Direcciones y universos **1-based** en el API, convertidos en un único sitio (`jsonview.cpp`).
- [x] `server/test/api-smoke.sh`: arranca el daemon, conduce el motor por HTTP y comprueba el binding a loopback. Corre igual en local que en CI.
- [x] Escucha **solo en loopback** por defecto. `--listen-all` es deliberado porque todavía no hay autenticación.

- [x] **Autenticación por token** (`server/src/apiauth.*`): 32 bytes del CSPRNG del sistema, generados en el primer arranque, guardados con permisos `600`, comparados en tiempo constante. `--listen-all` la activa sola; `--require-auth` la exige también en loopback. Cubierta por el smoke test, lecturas **y** comandos.

**Feed en vivo (WebSocket)** — hecho:

- [x] `/ws` en el **mismo puerto** que el API: `QAbstractHttpServer` entrega los sockets que piden upgrade, así que el navegador necesita un solo origen y un solo puerto abierto.
- [x] Estado en JSON (`hello`, `authenticated`, `functions`, `subscribed`, `error`) y **DMX en frames binarios**: 2 bytes de universo 1-based little endian + valores de canal.
- [x] Suscripción por universo, y frames **agrupados y emitidos a 25 Hz** en vez de a los 50 del motor — el ritmo de red se desacopla del show y un cliente lento no puede frenar la mesa. Medido: 75 frames en 3 s con un chaser corriendo.
- [x] Token en el **primer mensaje**, no en la URL: un navegador no puede poner cabeceras `Authorization` en un WebSocket, y un token en la query acaba en logs de proxy e historial.
- [x] `server/test/ws-smoke.sh` + `ws-client.mjs` (WebSocket nativo de Node 22, sin dependencias): feed abierto, token incorrecto y token correcto.

> **Trampa de Qt que costó encontrar.** `qabstracthttpserver.cpp:88` condiciona el upgrade a `handleRequest(...) && isSignalConnected(...)`. Sin una ruta para `/ws`, `handleRequest` devuelve `false` y Qt rechaza la conexión con *"WebSocket received but no slots connected"* — un mensaje que culpa a la señal, que estaba perfectamente conectada. Y al añadir una ruta normal, el handler **escribe su respuesta** antes de que Qt entregue el socket, así que el cliente lee el HTTP y abandona. La salida es la forma de `route()` con `QHttpServerResponder&&` y retorno `void`: ahí `responseImpl()` no llama a `sendResponse()`, y un handler que no escribe nada deja el socket limpio para el handshake.

**Proyectos** — hecho:

- [x] Endpoints `GET /project`, `GET /projects`, `POST /project/load/{nombre}`, `POST /project/save[/{nombre}]`.
- [x] Toman **nombre de archivo, nunca ruta**, y solo dentro del directorio de `--projects`. Aceptar rutas sería regalar una primitiva de escritura arbitraria a quien tenga el token.
- [x] **Guardado que preserva verbatim** Virtual Console, Simple Desk y cualquier sección futura que no modelemos, con `QSaveFile` para no dejar un archivo de show a medio escribir.
- [x] `server/test/roundtrip-smoke.sh` en CI, comparando los subárboles canonicalizados antes y después.
- [x] Decodificadores de audio cargados y reportados en `/status` como `audioFormats`.

> **Dos bugs que este test cazó y que habrían destruido shows en silencio.**
> El primero: al reemitir las secciones con `writeCurrentToken()`, Qt las reescribía ligadas explícitamente al namespace por defecto (`<ns0:VirtualConsole xmlns:ns0="...">`), inflando el archivo un 20 %. Se copian los tokens a mano con nombres locales.
> El segundo, más grave: con el procesamiento de namespaces activado, **`xmlns` no aparece en `attributes()`** — Qt lo consume en `namespaceDeclarations()`. Al leer solo los atributos se perdía la declaración, todos los hijos salían del namespace por defecto, y las secciones "preservadas" volvían distintas de como entraron **mientras el archivo seguía abriendo perfectamente**. `Sample.qxw` no lo detectaba porque no declara `xmlns`; `17Julio.qxw` sí.

**Pendiente:**
- [x] **Audio: suena, y se mide.** Lo que decía esta línea —«cargan pero no suenan»— era verdad del AppImage y mentira de cualquier máquina con servidor de sonido, y la interfaz lo repetía como un hecho. Ahora se le pregunta al daemon y se enseña lo que conteste.
  - **`--no-output` se llevaba el audio por delante.** Los decodificadores solo se cargaban si se habían cargado los plugins de salida, así que la bandera que dice «no toques la red DMX» dejaba además al daemon sin poder abrir un archivo de sonido — y **todas** las pruebas de este repositorio corren con ella.
  - **Elección de salida por función** (`<Source Device="…">`, que ya existía en el motor y nadie exponía), validada contra los dispositivos reales de la máquina: `getOutputDeviceInfo` cae al dispositivo por defecto ante cualquier nombre que no reconoce, así que una salida mal escrita —o nombrada en la máquina donde se montó el show y ausente en esta— suena por el altavoz equivocado sin decir nada.
  - **Panel de audio en Patch**, que es lo que por fin hace alcanzable el selector de entrada: existía en la API desde F6 y no lo ofrecía ninguna pantalla.
  - La prueba **graba lo que sale**. Se crea un sink de prueba, se le manda un tono generado de amplitud conocida, y se leen las muestras: pico 20000 a volumen 1 y 5000 al 25 %. Es la misma idea que leer DMX del cable, para el único tipo de función cuya salida no es DMX. Donde no hay servidor de sonido —cualquier runner de CI— se comprueba la otra mitad: que el daemon dice que no puede sonar, y cuál de las dos cosas le falta.
- [x] Round-trip de `.qxw`: cargar y guardar no altera las secciones que el motor no gestiona (Virtual Console, Simple Desk). `roundtrip-smoke.sh` y `xmltree-roundtrip.sh` en CI, contra los seis proyectos de la máquina.
- [x] **Entrada del menú.** El `.desktop` ya no abre una terminal: `orchidlightsd --open` levanta el motor y abre la interfaz en el navegador. Encolado tras el bucle de eventos, porque abrirlo antes de que `listen()` acepte enseña un error de conexión en un daemon que arrancó perfectamente.
- [x] **Criterio de éxito cumplido: el show del P62 se dispara desde `curl`/`wscat` con luz real, sin GUI.** Verificado por Art-Net: 512 bytes, 76 canales activos con el espaciado de 8 canales de los Theatre Spots.

### F2 — Shell web + Virtual Console en directo *(dolor #1)* ✅

**Hecho:**

- [x] SPA React 19 + Vite + TS estricto + Biome + Vitest, servida por el daemon desde su mismo origen y puerto.
- [x] `server/src/virtualconsole.*`: el VC se parsea del **mismo XML que ya preservamos**, en solo lectura, y se expone en `GET /api/v1/vc` con geometría, colores y referencias a función.
- [x] **Reflow responsive real.** La geometría se lee como intención, no como coordenadas. Contra la consola del P62 (31 widgets) recupera las bandas del diseñador y las presenta a 2 columnas en móvil y 8 en escritorio.
- [x] Comandos por **WebSocket, no REST** — presupuesto de 50 ms de tap a DMX; el estado vuelve por el mismo canal, sin polling.
- [x] Dos temas oscuros, incluido **blackout-safe** (rojo/ámbar a baja luminancia), recordado entre recargas.
- [x] Objetivos táctiles ≥ 44 px. Widgets sin control propio en gris punteado y etiquetados.
- [x] CI: lint, typecheck, tests y build de la web antes de CMake; y comprobación de que **el AppImage lleva la interfaz dentro** — sin eso el único artefacto que alguien se descarga arrancaba sin UI.

> **La regla que costó un test.** Las filas se agrupan por **alineación del borde superior, no por solapamiento**. El solapamiento es la opción obvia y colapsa el layout: un fader de 400 px cruza todas las bandas de botones que tiene al lado y se las traga a una sola fila. El test lo afirma explícitamente porque es el bug que alguien reintroducirá.

- [x] **Faders funcionando.** `server/src/levelsource.cpp` se registra como `DMXSource` en el `MasterTimer`, que es la única vía sancionada para escribir en un universo fuera de una Function: `writeDMX()` corre en el hilo del timer con los universos ya reclamados. Mover un fader desde HTTP o WebSocket **no toca un universo**: aparca el valor bajo mutex y el siguiente tick (≤20 ms) lo aplica.
- [x] Verificado contra el rig real: el fader *Washes* del P62 escribe 200 en los canales DMX **158, 184, 210, 236** — el canal 6 (dimmer) de los cuatro Hero Wash 300FC en 153/179/205/231, y en ningún otro sitio.
- [x] Faders horizontales en móvil (más fáciles con una mano) y verticales en escritorio, como en una mesa. Valores sembrados desde el proyecto, y sincronizados entre clientes por WebSocket.
- [x] Un slider sale operable solo cuando hay algo detrás: canales para uno de nivel, una función para uno de playback, algo que escalar para un submaster. Mostrarlo operativo si no lo hay sería una mentira que el operador descubre cuando la luz no se mueve.

**Pendiente:**

- [x] **Speed dial funcionando.** Verificado sobre el rig: mover el dial de 430 ms a 3000 y a 500 cambia la duración de los tres chases y los dos EFX de movimiento del P62. Las velocidades (`fadeIn`/`fadeOut`/`duration`) se exponen ahora en `/api/v1/functions`, para que el efecto sea **observable** y no solo confirmado por un acuse.
  Los flags del XML son índices en la tabla de multiplicadores de QLC+, donde `0 = None` significa "no toques esa velocidad" — por eso un dial que parece controlar un fade a menudo solo controla la duración.
- [x] Cue lists y XY pads (ver F6).
- [x] Sliders de playback (ver F6).
- [x] Sliders de submaster (ver F6).

> **Con esto, la consola del P62 no tiene ningún widget muerto**: 20 botones, 5 faders, el speed dial y las etiquetas, todos operativos desde el navegador.
- [x] **Editor de orden sobre rejilla**, guardado en `<OrchidLightsLayout>`, una sección propia del `.qxw`. Verificado contra **QLC+ 5.2.1**: avisa `Unknown Workspace tag` y carga el proyecto con normalidad. Asimetría documentada: QLC+ no conserva secciones desconocidas, así que guardar desde QLC+ pierde el orden (y solo el orden).
- [x] `web/src/arrange.ts` con 11 tests: un layout **nunca pierde un widget** ni oculta uno que no menciona — un botón añadido en QLC+ después de guardar el orden sigue apareciendo, porque esconderlo sería el peor fallo posible.
- [x] En modo ordenar **ningún widget dispara su función**: mover un botón no debe además pulsarlo. Eventos de puntero, no arrastre HTML5, que no existe en táctil.
- [x] **Arrastrar de verdad, y decir dónde va a caer antes de que caiga.** Ordenar era tocar y volver a tocar: no había nada siguiendo al dedo ni nada diciendo dónde iba a quedarse. Ahora un fantasma sigue al puntero y un cursor marca el hueco exacto entre qué dos widgets caería; se suelta y cae ahí. El gesto por toques sigue estando —es la manera precisa en un móvil, y la única sin puntero— y lo decide un umbral de 8 px, así que un toque que tiembla sigue siendo un toque. Escape lo devuelve todo.
  - **La planta**: la lámpara se quedaba quieta hasta soltarla y entonces saltaba. Ahora va con el dedo, lleva su posición en metros escrita encima mientras se mueve, y aparece una retícula solo mientras se coloca.
  - **La timeline**: el solape lo rechazaba el daemon *después* de soltar, y la barra volvía de un salto. Ahora la barra se pone roja y dice con qué choca mientras aún se puede mover, la barra de destino se marca, y soltar ahí no manda nada. El daemon sigue siendo quien decide; lo que ha cambiado es cuándo se entera uno.
  - **Modo editar**: una línea dice qué hace un toque ahora que ya no dispara el widget, tocar el fondo cierra el panel, Escape también, y en móvil el panel se trae a la vista — pulsar algo y que no pase nada visible es la forma más rápida de enseñarle a alguien que una interfaz está rota.
  - La aritmética del arrastre vive en `web/src/drag.ts`, aparte de los componentes y con 16 tests: un punto de inserción desviado en uno coloca la cue donde no era y parece culpa del operador.
- [x] **Presupuesto de latencia medido**, no declarado. `server/test/latency.mjs`, 40 muestras sobre el rig del P62: mediana **40 ms** con el flush por defecto de 25 Hz, **20 ms** a 50 Hz, y **20 ms** también a 100 Hz. El suelo de 20 ms es el tick del motor y no baja de ahí.
  La medición corrigió el marco: lo que se cronometraba no era *tap a DMX* sino *tap a que el navegador se entera*. **La luz se mueve en ~20 ms**; los 20 ms extra del ajuste por defecto solo retrasan el eco visual, que la interfaz ya adelanta de forma optimista. Subir `--stream-rate` gasta ancho de banda sin acelerar ningún foco.
- [x] **Modo operador y PWA instalable.** En modo operador queda la consola y nada más: los controles de edición y el conmutador de vistas **no están en el DOM**, no ocultos con una clase — un control que solo es invisible sigue ahí para una pulsación despistada. El modo es pegajoso, porque el móvil del que hablamos está pegado con cinta a un truss y lo reabre quien no lo puso ahí. Se sale manteniendo pulsado un segundo: un toque es lo que hace una manga, un segundo de presión deliberada no. **Es una defensa contra accidentes, no un candado**, y así se dice — decir lo contrario sería una afirmación que este código no puede sostener.
  - El service worker **no cachea nada de `/api` ni de `/ws`**. Esto es una mesa de luces: el daemon *es* la mesa, así que hacer que la app «funcione sin conexión» sería mentir justo donde importa que te crean. Lo que sí hace: la app se instala en la pantalla de inicio y abre sin barra de navegador, y el shell carga al instante en vez de por el wifi del local. El shell va *network-first*, así que una actualización del daemon se coge en la siguiente carga — una consola con el bundle de la semana pasada contra la API de esta semana falla de maneras que nadie sabe reproducir.
  - El icono lo copia el build desde el que ya usan el lanzador y el AppImage. Dos copias de un icono son dos iconos: el que se redibuja y el que deja de parecerse en silencio.

### Reencuadre (2026-08-13)

Hasta aquí el plan se ordenaba por los dolores de un rig concreto. **Eso era un
sesgo**: un proyecto real sirve como banco de pruebas, no como especificación.
Priorizar por "esto aquel proyecto no lo usa" deja fuera justo lo que otro
proyecto necesitará.

El objetivo es **paridad funcional con QLC+ desde el navegador**: controlar,
crear, editar y eliminar cualquier cosa, en cualquier proyecto. La medida de
avance es la cobertura de la superficie de QLC+, no la de un show.

**La superficie real, sacada del código:**

| Superficie | Elementos | Estado hoy |
|---|---|---|
| Widgets de Virtual Console | 12: `button` `slider` `label` `frame` `soloframe` `cuelist` `speeddial` `xypad` `clock` `audiotriggers` `animation` `page` | 5 en solo lectura |
| Tipos de función | 10: `Scene` `Chaser` `EFX` `Collection` `Script` `RGBMatrix` `Show` `Sequence` `Audio` `Video` | listar, arrancar/parar, velocidades |
| Fixtures | alta, baja, sustitución, grupos, grupos de canales, modos, direcciones, modificadores de canal | solo lectura |
| Universos y E/S | alta, baja, nombre, passthrough, monitor, patch de entrada y salida, perfiles | solo lectura |

**Lo que falta no es una lista de features, es una capa**: hoy no existe
escritura sobre el documento. Todo lo anterior lee `Doc` y ejecuta funciones;
nada lo modifica. Esa capa es el trabajo de fondo y la comparten las cuatro
superficies.

---

### F3 — La capa de escritura ✅

Sin esto no hay CRUD de nada, así que va primero y va completa.

- [x] Mutaciones sobre `Doc` desde el hilo correcto (`EngineHost::withFixturesLocked`, y
      `stopAndWait` antes de tocar la lista de fixtures de un EFX).
- [x] Estado `modified` propagado, y `POST /project/save` como único punto de
      persistencia. Ninguna edición escribe en disco por sorpresa.
- [x] Validación en el borde, con el motivo dentro: un patch que se solapa, un modo que
      no existe, un canal más allá del último del fixture, una escena donde una cue list
      necesita un chaser.
- [x] **Difusión por WebSocket de cada cambio.** `Doc::modified` se dispara en toda mutación sin excepción, así que es la garantía: pase lo que pase, al cliente se le dice que vuelva a mirar. Las señales concretas de `Doc` y `EngineHost::consoleChanged` solo lo afinan, para que un navegador con la consola abierta no relea la librería de fixtures porque alguien renombró un universo. Coalescido en el mismo flush que el DMX: una edición que toca diez cosas es una cosa que contar.
- [x] **Deshacer y rehacer, acotado a la consola** — y el nombre lo dice. La consola es XML preservado: deshacer una edición es devolver una cadena a su sitio, lo que no cuesta nada ni molesta a nadie. Deshacer un cambio sobre `Doc` sería reconstruir el documento — parar el timer, tirar toda función en marcha y todo nivel retenido — y un control capaz de dejar el rig a oscuras no es un botón de deshacer, se llame como se llame. Así que un widget borrado vuelve, y un fixture borrado se vuelve a parchear a mano. La asimetría es deliberada y conviene saberla. Pila de 50, ramas nuevas descartan lo que había delante, y `409` con el motivo cuando no queda nada.

### F4 — Fixtures y universos ✅

- [x] Fixtures: alta, baja, edición de dirección, universo y nombre — API y **pantalla de patch en el navegador**.
- [x] Buscador de la librería por fabricante → modelo → modo, que son los tres pasos que da un operador.
- [x] **Mapa de 512 canales** por universo, con cada fixture de un color: un solape se ve antes de convertirse en una luz que no responde. La alta ya lo rechaza (`Channel 1 of universe 1 is already used by "Par 1"`).
- [x] Universos: alta, baja, nombre, passthrough, y **patch de salida** con los plugins y líneas que el daemon tiene cargados. Un universo sin salida sale marcado, porque no llega a nada y el proyecto se ve igual de sano.
- [x] `GET /api/v1/universes` informa ahora también del patch de entrada y del passthrough: un universo en passthrough ignora la mesa, y el operador no tenía otra forma de enterarse.
- [x] **Grupos de fixtures en la interfaz**, con su orden: para una matriz de barras de píxel ese orden no es decoración, es lo que decide por dónde corre el efecto, así que añadir un fixture concatena en vez de recolocar el grupo entero.
- [x] **Grupos de canales**, con su fader donde se construyen. No es un grupo de fixtures: junta canales sueltos (el dímer de una, el estrobo de otra, el ventilador de la máquina de humo) bajo un único fader, y vive en el documento, no en la consola — así que ningún submáster lo escala y su id no tiene nada que ver con el de un widget. El motor acepta cualquier número de canal y lo escribe en la dirección del fixture más el desplazamiento, así que un canal más allá del último aterriza sobre el fixture de al lado: se rechaza en el borde. Y lo que un grupo suelta —un canal quitado, el grupo entero borrado— se baja a cero, porque un canal que no es de intensidad se queda exactamente donde estaba y el único mando que podía bajarlo es el que acaba de desaparecer.
- [x] **Modificadores de canal**, con la curva dibujada. Es la tabla de 256 valores por la que pasa un canal al salir: «Invert» da la vuelta a un fader, «Always Full» clava un canal abierto, «Exponential Deep» dobla un dímer para una lámpara que no funde en línea recta. Se dibuja además de nombrarse, porque «Exponential Medium» y «Exponential Deep» son igual de plausibles y solo la forma dice cuál es la que necesita la lámpara. No se aplica con `Doc::updateFixtureChannelCapabilities` —que es lo que llama el escritorio— porque de camino reaplica el valor por defecto de **todos** los canales: poner una curva en uno tiraría el resto de la fixture a sus defaults, que en un rig sosteniendo un look es una lámpara que se apaga sin motivo visible.

### F5 — Funciones: los diez tipos ✅

- [x] **Capa genérica**: crear los **diez tipos**, renombrar, velocidades, orden de ejecución y dirección, y borrar. Verificado creando uno de cada, guardando y recargando.
- [x] **Orden de construcción corregido** por el mapeo: se registra primero y se nombra después (como la UI v4). Nombrar antes emite `nameChanged` con un id todavía inválido, a un `Doc` que aún no está conectado, y sin marcar el documento como modificado.
- [x] **Borrar comprueba referencias** con `Doc::getUsage()` y nombra a quién la usa — `Doc::deleteFunction` no lo hace y dejaría pasos de chaser apuntando a nada. `force=true` para saltárselo.
- [x] **Borrar para la función y espera** (`stopAndWait`): liberar una función en marcha es liberar un objeto que el `MasterTimer` sigue recorriendo.
- [x] Cuerpos: **Scene** (valores por fixture y canal, con validación de canal que el motor no hace), **Chaser** (pasos con tiempos, sin auto-referencia), **Collection** (miembros, sin auto-referencia).

- [x] Cuerpos de **RGBMatrix** (grupo, algoritmo de entre 43, hasta 5 colores), **Script** (programa, validado por el parser del motor), **Audio** (archivo verificado contra los decodificadores cargados, volumen) y **Video** (archivo local o URL).

- [x] Cuerpos de **EFX** (algoritmo de entre 7, geometría con rangos validados, fixtures participantes) y **Sequence** (escena vinculada).

- [x] **Gestor de funciones en el navegador.** Lista agrupada por tipo, crear los diez, renombrar, tiempos, arrancar/parar y borrar. El borrado enseña a quién le hace falta la función antes de forzarlo, en vez de dejar pasos de chaser apuntando a nada.
- [x] Edición de cuerpo para las tres formas que son listas de cosas: valores de una **escena** (por fixture y canal, con nombre), pasos de un **chaser**, miembros de una **colección**. Los demás tipos lo dicen en vez de enseñar un editor vacío que se leería como "esta función no tiene nada".

- [x] **Lectura y edición de los cinco cuerpos que faltaban** — EFX (patrón, geometría y cabezas con nombre), RGBMatrix (algoritmo, grupo y tantos colores como acepte el algoritmo), Script, Audio y Vídeo. Las claves de lectura son las mismas que acepta el `PUT`, para que un cliente lea un cuerpo, cambie un campo y lo mande de vuelta sin traducir.

**Pendiente:** cuerpo de `Show` — el timeline multipista, que es F7, y el único que sigue diciendo honestamente que no es legible.

> **Peligro que el mapeo destapó y que ahora se respeta**: `EFX::m_fixtures` es una `QList` sin mutex que `EFX::write()` recorre **en el hilo del `MasterTimer` cada 20 ms**. Reconstruirla en caliente libera objetos que ese hilo está usando. Cambiar los fixtures de un EFX **lo para y espera** antes de tocar la lista, igual que hacen los dos editores de escritorio. Lo mismo para rebindear la escena de un Sequence, cuyos pasos solo significan algo contra ella.

> **Trampa del motor**, encontrada al probar: `RGBAlgorithm::algorithm()` **no puede** informar de un nombre inválido. Para cualquier cosa que no sea uno de sus cuatro algoritmos internos cae en `RGBScriptsCache::script()`, que devuelve un `RGBScript` **vacío pero no nulo** (`rgbscriptscache.cpp:42-55`). Una errata se aceptaba, la matriz corría y no emitía nada, sin error en ninguna parte. Ahora el nombre se valida contra la lista **antes** de pedir la instancia.

> **Nota de compatibilidad**: nuestro motor viene de `master`, más nuevo que QLC+ 5.2.1. Un proyecto guardado aquí puede llevar campos que esa versión no conoce (p. ej. `DimmerControl` en un EFX); los avisa y los ignora, igual que ignora nuestra sección de layout.

### F6 — Virtual Console: los doce widgets ✅

**Decisión de diseño, tomada tras mapear los 11 widgets campo a campo.**

El modelo actual cubre **124 de 489 campos persistidos (25 %)**. Regenerar `<VirtualConsole>` desde él no sería una pérdida marginal: **borraría la mayor parte de la sección** — cada `<Input>` y `<Key>` (todo el mapeo MIDI/OSC/teclado del show), el `<Action>` de cada botón (un botón "BLACKOUT" pasaría a ser un toggle), las fuentes, el `<Properties>` con el Grand Master y su binding, las páginas de los frames multipágina…

Así que **se parchea el árbol preservado en sitio, nunca se regenera**: el fragmento capturado sigue siendo la fuente de verdad; se parsea a un árbol mutable que guarda nombres, atributos *en orden*, texto e hijos verbatim; las mutaciones son parches dirigidos; y se reserializa. Lo no modelado sobrevive porque **nunca se destruye** — son nodos copiados, no valores rederivados. Es la misma disciplina de `<OrchidLightsLayout>`, aplicada hacia dentro.

**Hecho:**

- [x] **Control de cue lists** (play/stop/next/previous/ir a paso) — una cue list es un chaser más transporte, así que se controla sin escribir XML. El transporte sobre una parada la arranca primero, como hace una mesa real.
- [x] **Cinco fallos del lector corregidos**, todos con efecto hoy:
  - `Matrix` faltaba en la lista de etiquetas —que además contenía `Animation` y `ButtonMatrix`, **que no existen en ningún árbol**—, así que un widget Matrix era invisible.
  - El fader de *playback* nombra su función como texto dentro de `<Playback>`, no como atributo: nunca reportaba ninguna.
  - El reloj guarda `@Type` y `@Hours/@Minutes/@Seconds` **en el propio elemento** y jamás escribe `<Time>`; leer de ahí daba siempre cero.
  - `@Page` se ignoraba, así que un frame multipágina se dibujaba con **todas las páginas superpuestas**.
  - El `ID` ausente se tomaba como 0, que es un id real de otro widget.
- [x] `server/test/data/vc-widgets.qxw`, un proyecto que contiene justo las formas que los shows reales aquí no tienen, para que estos cinco no vuelvan.
- [x] **`server/src/xmltree.*`**: el árbol verbatim, y `WorkspaceLoader` guardando **a través de él** para que cada guardado lo ejercite. Los seis proyectos de la máquina devuelven su Virtual Console carácter a carácter.
- [x] **`server/src/vcpatch.*`**: alta, baja y edición de widgets como parches dirigidos. Caption, geometría y página; y lo que el widget *hace*: función de un botón con su acción, modo y canales de un fader, chaser de una cue list, tipo y cuenta atrás de un reloj.
- [x] `POST` / `PATCH` / `DELETE /api/v1/vc/widgets`. Crear y editar recorren **el mismo camino**, así que no se puede crear un widget en un estado que una edición habría rechazado.
- [x] Verificado sobre el show real (203 nodos, 33 widgets, con su mapeo MIDI y sus fuentes): pedir dos cambios cambia **exactamente esos dos atributos**, y un alta seguida de una baja deja el fichero idéntico.

> **La trampa que costó el diseño de la búsqueda.** Dentro del Virtual Console, `ID` no es un atributo privado del widget: un XY pad escribe `<Fixture ID="3" Head="0">` y un botón `<Function ID="1">`. Buscar "el elemento que lleva ID=3" encuentra el equivocado, y **borrar quitaría un fixture de un XY pad en vez del widget pedido**. La búsqueda desciende solo por etiquetas de widget. `server/test/data/vc-references.qxw` hace colisionar a propósito el widget 3 con el fixture 3 para que no vuelva.

> **Referencias colgantes cerradas.** Borrar un fixture ahora lo borra también del console (`<Channel Fixture>` de los faders, `<Fixture ID>` de los XY pads). QLC+ tolera la referencia muerta, pero `Doc` reparte el id libre más bajo: el siguiente fixture heredaba el id **y los faders que apuntaban al anterior**.

> Y validación que el motor no hace: una función que no existe, un canal más allá del último del fixture, una escena donde una cue list necesita un chaser. Todo eso carga en QLC+ sin una palabra y produce un control que se ve bien y no hace nada.

- [x] **Editor en el navegador**: modo *Editar* con paleta para añadir, panel por widget y borrado. El panel ofrece **solo lo que ese widget tiene** — una etiqueta tiene nombre y nada más; un botón, función y acción; un fader, modo y canales — porque ofrecer todo para todo deja al operador ajustar cosas que no hacen nada.
- [x] **Canales por nombre, no por número.** "Dimmer" es el canal 6 en un modo y el 8 en otro, y nadie debería recordarlo a oscuras. `GET /api/v1/fixtures/{id}` los nombra; la lista sigue sin hacerlo, porque un rig de 30 cabezas son mil nombres que nadie pidió.
- [x] **Identificadores para proyectos de QLC+ 4.** Aquella versión no escribía `ID` en ningún widget —la consola que QLC+ distribuye hoy no tiene ni uno— y toda edición direcciona por id: esos proyectos no son *parcialmente* editables, no lo son en absoluto. La interfaz lo dice y ofrece asignarlos; sobre el `Sample.qxw` son 140 widgets y **el único cambio en 1.581 nodos son esos 140 atributos**.
- [x] **`server/test/ui-smoke.sh`**: la interfaz construida, en un Chrome de verdad, contra un motor de verdad. Añade un widget pulsando, lo renombra, lo apunta a una función y lo borra; después comprueba que el fichero volvió exactamente a donde estaba. Un error del daemon tiene que **llegar al operador**, y eso también se comprueba.

> **Trampa de React que el test destapó**: `onBlur` escucha `focusout`, no `blur`. Y el efecto que rellenaba el campo del nombre estaba indexado por el objeto widget, que se reconstruye tras **cada** edición — así que borraba lo que estabas escribiendo, incluso por una edición del propio panel. Indexado por id.

- [x] **Cue lists en el navegador.** Los pasos, el que está en marcha resaltado, transporte de play/stop/anterior/siguiente, y salto directo a un cue — que es lo que hace un operador cuando el show se salta un número. El cue actual viene por el feed en vivo, así que dos móviles corriendo el mismo show ven el mismo cue.
- [x] **`GET /api/v1/functions/{id}/body`**: pasos de un chaser, valores de una escena, miembros de una collection, con nombres. La escritura ya existía; sin la lectura un cliente cambia un cuerpo que no puede ver, y eso no es editar, es adivinar.
- [x] **XY pads funcionando.** `LevelSource` aprende a apuntar cabezas: la posición es una fracción del tramo de recorrido que el proyecto le permite a cada cabeza, escalada al espacio de 16 bits que comparten el canal grueso y el fino. Límites, ejes invertidos y canales finos, todo del proyecto — un foco colgado boca abajo se apunta invirtiendo un eje, e ignorarlo lo manda al techo.
- [x] `server/test/xypad-smoke.sh` **lee el universo de vuelta**. Todo lo demás de un pad puede funcionar sin que se mueva una luz: la posición se aparca bajo mutex, se replica a los otros clientes y se reporta bien, llegue o no a un canal. Con tres MAC500 (dos gruesos, uno con finos) comprueba el origen, la esquina, el eje invertido, el tilt limitado a la mitad superior, y que un tercio del recorrido da 85 grueso **y 85 fino** — en 8 bits el fino saldría cero y la cabeza daría 512 pasos en vez de 65.536.
- [x] `GET /vc` cuenta las cabezas **que de verdad se pueden apuntar**, consultando a `Doc`: un pad puede nombrar un fixture sin pan ni tilt, y entonces es un control que se ve bien y no mueve nada.
- [x] **Marcos anidados, paginados y solo.** Un marco se dibujaba como una caja gris vacía, que en una consola construida a base de marcos significa que casi todo el show es invisible: el `Sample.qxw` de QLC+ tiene 125 widgets y **cuatro** salían en pantalla. Ahora se dibujan con lo que llevan dentro, refluido por la misma regla que la página.
- [x] **Paginación por marco**, que es como lo guarda QLC+ — por marco, no por consola, y cada hijo nombra su página en `@Page`. Ignorarlo dibuja todas las páginas superpuestas, que parece una página con el doble de botones.
- [x] **Semántica de solo**, en el daemon y no en la interfaz: un marco solo que solo lo fuera en un navegador es peor que uno que no lo sea. Arrancar rojo tira azul; una función fuera del marco no es hermana de nadie y sobrevive.
- [x] **Sliders de playback.** No escriben canales: a cero paran su función, por encima la arrancan y le mantienen la intensidad en la fracción del fader. Corre en el hilo del timer como el resto, porque arrancar una función y sobrescribirle un atributo son dos cosas que el motor espera en su propio reloj. El override se devuelve al parar — mantenerlo es como un fader acaba ajustando el atributo de una función que ya no corre.
- [x] **Sliders de submaster, enteros.** Escalan los faders de nivel, los playbacks, los botones y las cue lists de su marco y de todo lo que cuelga de él; anidados, multiplican. No son fuente DMX: escalan a través de `GenericFader::adjustIntensity`, que el motor aplica **solo a canales del grupo Intensity** — así que una rueda de color o un pan/tilt no se tocan, igual que en QLC+. Multiplicar el valor en el target habría atenuado una rueda de color hasta convertirla en otro color.
- [x] Una función arrancada **con el submaster ya bajo** sube escalada, no a tope. Los botones y las cue lists no se disparan desde aquí, así que no hay mensaje donde colgar una bandera: se comprueban cada tick, que con un puñado de ellos sale más barato que rastrearlo.
- [x] **Divergencia consciente con QLC+**, documentada en el código: con dos submasters en el mismo marco, QLC+ depende del orden y **oscurece el rig un poco más en cada reemisión**. Aquí es un producto sobre la cadena, idempotente y sin orden. Un submaster nunca se escala a sí mismo ni a sus hermanos.
- [x] Honestidad: un submaster que no encierra nada escalable sale **no operable** y dice cuántos widgets escala. Uno solo en un marco de etiquetas y XY pads sería justo el control que no hace nada.
- [x] **Widget de RGB Matrix.** Es un fader sobre la matriz —a cero la para, por encima le monta la intensidad, igual que un playback— más su banco de presets: un preset de color deja un color guardado en uno de los cinco huecos del algoritmo, uno de animación cambia el algoritmo **llevándose las propiedades de script con las que se guardó** (aplicado sin ellas es otra animación).
- [x] Los knobs, las imágenes y los textos se enseñan pero **no se ofrecen**: son continuos o necesitan un fichero. La primera versión del predicado los daba por aplicables porque `"Color1Knob"` también empieza por `"Color"` — lo cazó el test de interfaz contando cuántos salían habilitados.
- [x] **Audio triggers.** El motor abre el micro, hace la FFT y reparte las bandas; cada barra sujeta unos canales DMX a su nivel, arranca una función al pasar un umbral y la para al bajar de otro, o mueve otro widget. **Verificado de punta a punta**: con un micrófono con señal, el ruido de la sala movió los canales 1 y 2 (picos de 175 y 70) mientras el 3, que no tiene barra, no se tocó.
- [x] **Dos umbrales, no uno.** Un único punto de cruce hace que la función parpadee alrededor de él, que en una lámpara es un estrobo que nadie pidió.
- [x] **El micrófono no se abre hasta que alguien lo enciende**, y se suelta cuando se apaga el último. Es un dispositivo que el operador puede estar usando para otra cosa.
- [x] **Elección de entrada**, `GET`/`PUT /api/v1/audio`. Es la diferencia entre un widget que no funciona y uno que escucha el conector equivocado: en esta máquina la entrada por defecto de Qt es un jack de auriculares sin nada enchufado, y desde la consola las dos cosas se ven idénticas. La captura ya leía la clave de `QSettings`; solo faltaba poder escribirla.
- [x] Una barra que sujeta canales se registra en `LevelSource` como cualquier otro fader, así que sale en el hilo del timer, tiene su propio fader y la escalan los submasters que la envuelven, sin que esta clase sepa que existen.
- [x] **Apariencia y control externo por widget.** Los colores ya se leían y se pintaban; lo que faltaba era poder cambiarlos, y eso es lo que convierte «lo veo» en «lo edito». Lo cosmético en una mesa no es decoración: una botonera de colores donde todo es gris es una botonera que nadie puede usar a oscuras, y el operador eligió esos colores por algo.
  - La tipografía viaja como la guarda el fichero — `QFont::toString()`, dieciséis campos — y solo se editan la familia y el cuerpo, así que los catorce que nadie toca sobreviven al viaje. Mandar la familia a secas sería una fuente sin tamaño, sin peso y sin estilo: algo que no eligió nadie.
  - `null` devuelve un color o una fuente al **Default** de la mesa, que no es lo mismo que elegir un gris que se le parezca: QLC+ escribe «Default» y cada tema lo pinta a su manera.
  - **El control externo se aprende pulsándolo.** Nadie sabe que su fader es el canal 47 del universo de entrada 1, y un formulario que pide dos números es un formulario que nadie rellena. El daemon reenvía cada entrada que ve, en su propio mensaje y sin coalescer, porque un control que ya ha cambiado cuando llega el mensaje es el control equivocado.
  - **Desasignar borra el elemento, no lo vacía.** Un `<Input>` sin atributos lo lee QLC+ como universo 0, canal 0: una asignación a algo real, y a lo que no es.

> **Dos bugs que el mapeo del submaster destapó, arreglados antes de tocarlo.** Un `Universe` guarda su propia referencia a cada fader que reparte, así que soltar la nuestra **no lo desregistra**: cada edición de la consola dejaba uno huérfano asegurando su último valor, y como los faders mezclan HTP, el slider ya no podía bajar el canal nunca más. Editar un caption a mitad de show dejaba un foco arriba hasta recargar el proyecto. Y `forgetSliders` borraba los valores, así que arreglar lo primero habría hecho que cada edición apagara el rig. Ahora los faders se devuelven en el hilo del timer y los valores sobreviven, reafirmándose en el siguiente tick.

- [x] **Botones `Override`: la paleta que recolorea un chaser en marcha** (2026-09-05). El color es HTP, así que un botón de color encima de un look rojo daba magenta, y la única salida era matar el look. La acción nueva deja una escena **encima** de lo que corre a través de la capa de flash del motor —prioridad de override y LTP forzado— y la engancha hasta la siguiente pulsación: el chaser sigue con su ritmo y su movimiento y solo el color es el de la paleta. En un marco solo un override es una capa sobre el estado, no un estado: suelta a las otras paletas, respeta a los toggles, y un toggle que arranca lo suelta a él. Stop All también. Solo escenas; sobre lo demás es un toggle. QLC+ lo lee como `Toggle`, y anidando las paletas en su propio marco solo el fichero degrada sin matar el look.
  - El feed en vivo no se enteraba de los flashes: la lista del timer no cambia cuando una escena se pone encima, así que un botón enganchado desde un móvil no se encendía en el otro. Ahora escucha la señal `flashing` de cada función, existente o por llegar.
  - `server/test/frames-smoke.sh` lee el universo: cian encima de rojo sale cian —HTP habría dado blanco—, un look nuevo suelta la paleta, y Stop All también.

- [x] **El dial de tempo se deja tocar desde fuera** (2026-09-05). Un dial lleva **cuatro** mandos externos en un solo widget —tap, multiplicar, dividir y volver al tempo de partida—, cada uno con su `<Input ID>`. El lector los metía en el hueco de una sola asignación, así que **el último del fichero se comía a los otros tres**, y el router además no encaminaba nada de tipo `speeddial`: en un show que va a tap tempo, el pad de tap estaba encendido y no hacía nada. Ahora se parsean como lista (`VcWidget::speedInputs`), se encaminan, y `EngineHost::speedDialControl` les da semántica: el tap promedia los últimos cuatro intervalos y descarta las pausas de más de tres segundos, multiplicar y dividir parten del valor que alguien puso de verdad, y el reset vuelve al `<Time>` del fichero. `GET /vc` los reporta con nombre.
  - **Y un botón de mantener pulsado sobre algo que no es una escena.** `Function::flash` solo está implementado en `Scene`: sobre un chaser levantaba la bandera, emitía la señal y no encendía nada, así que el botón se reportaba encendido sobre un rig que no había cambiado. Ahora cae a arrancar y parar, que es lo que un operador entiende por sujetar —y lo que hace posible un pad de estrobo que va al tempo, porque un estrobo al tempo es un chaser y no una escena.
  - `server/test/tempo-smoke.sh` cierra el universo 2 en bucle con el plugin Loopback y comprueba el número que acaba teniendo el chaser: dividir lo baja a la mitad, multiplicar lo sube, el reset vuelve al de partida, dos taps lo dejan en su intervalo y un tap suelto tras una pausa larga no promedia la pausa.
  - **El `ID` de un `<Input>` es cosa del dial.** QLC+ 5 escribe `ID="0"` también en la única asignación de un botón o un fader, y la primera versión del lector mandaba cualquier `<Input>` con `ID` a la lista del dial: en `14agostohostalets.qxw` eran 102 botones y 16 faders que se quedaban sin MIDI. Lo cazó la revisión antes del commit; ahora solo un dial reparte por `ID`, y `tempo-smoke.sh` lleva al lado un botón con `ID="0"` que tiene que reportar su asignación y responder a ella.
  - **La regla de solo sigue a los miembros de una Collection.** Un look que es {posición, chaser} arranca su escena de posición, y si esa escena tiene botón en el marco solo de posiciones, la posición anterior cae como si se hubiera pulsado. Sin esto la vieja seguía corriendo debajo —perdida por LTP, invisible— con el pad encendido y a una pulsación de apagarse en vez de encenderse. Probado con «Rojo con humo».

### F7 — Show manager y previsualización 2D ✅

- [x] **Timeline multipista**, con las barras arrastrables y el cabezal de reproducción en vivo. El cuerpo de un Show era lo único que este daemon no sabía leer en absoluto: contestaba una nota diciéndolo. Ahora se leen las pistas, lo que hay colocado en cada una y cuándo, y se edita desde el navegador — añadir y quitar pistas, colocar funciones, moverlas, estirarlas, bloquearlas.
  - **Solapes rechazados en la misma pista**, nombrando con qué choca: dos cosas a la vez en una pista suenan las dos y lo que hace el rig es lo que escribiera la última, que no es algo que se pueda leer de una timeline que las dibuja apiladas. En pistas distintas sí, que es para lo que están las pistas.
  - **Un script o una colección no pueden ir en una timeline**: no tienen duración, así que no hay barra que dibujar ni final en el que pararlos. Ni un show dentro de sí mismo, que es un bucle por el que el runner se mete.
  - **`Show::write` no incrementaba `elapsed`** — el único tipo de función del motor que no lo hacía, siendo que el runner recibe `elapsed()` al construirse. Sin eso nada fuera del runner podía decir por dónde iba un pase, y el cabezal habría tenido que ser un cronómetro local: uno que deriva y que sigue corriendo cuando el show ya ha terminado. Arreglado en el motor.
  - La posición viaja en su propio mensaje de WebSocket, no como campo de la lista de funciones: `elapsed` cambia cada tick y ensuciar la lista por él empujaría todas las funciones del proyecto por todos los sockets al ritmo del flush.
- [x] **Planta del rig con color y dimmer en vivo**, sobre la imagen de fondo del proyecto. Se arrastra para colocar las fixtures, y se guarda en el `<Monitor>` de QLC+ para que la planta abra igual en el escritorio.
  - **El color se calcula en el navegador**, no lo manda el daemon. La interfaz ya recibe todos los frames DMX; en cuanto sabe que el rojo de la fixture 4 es el canal 0 y su dímer el 6, pinta la planta entera en cada frame sin preguntar nada. Un viaje de ida y vuelta por frame convierte la planta en un pase de diapositivas, y una planta que va con retraso es peor que ninguna, porque se la cree uno.
  - **Una fixture sin colocar no se dibuja en el origen**: se queda en una bandeja esperando sitio. Una planta que apila calladamente todas las lámparas sin colocar en una esquina parece una planta y no lo es.
  - **Apagada se dibuja como contorno, no como negro**: una lámpara a cero y una lámpara cuyo universo no está llegando se ven idénticas si las dos se pintan negras, y solo una de las dos es un problema.
  - **La altura se rechaza** en vez de aceptarse y perderse: este build del motor solo escribe X e Y al fichero (la tercera coordenada está tras `QMLUI` en `monitorproperties.cpp:959`), y una lámpara que se mueve al reabrir el proyecto es peor que una que nunca se pudo subir.
  - Los frames solo se piden mientras la planta está abierta, y se tiran al salir: llegan al ritmo del flush y meterlos por el estado de React re-renderiza todo lo que haya montado.
- [x] **La planta como sitio donde trabajar, no solo donde mirar.** Se tocan lámparas para elegirlas —un toque elige, otro la suelta, sin modificador porque en un móvil no hay ninguno que mantener— y el panel de abajo es lo que se les puede hacer: intensidad y color.
  - Para eso hizo falta algo que el daemon no tenía: **una mesa en vivo**, valores absolutos clavados en canales sueltos (`PUT /api/v1/live`). Un fader de nivel no sirve —sostiene todos sus canales a UN valor, que está bien para un grupo de intensidad y mal para rojo 255, verde 40, azul 0.
  - El mapa de color→canales vive **en el mismo sitio que el de canales→color**, en `plan.tsx`: los roles son un contrato, y una segunda copia del mapeo en el servidor sería una segunda cosa que se desincroniza. El blanco y el ámbar bajan a cero con él, porque un rojo sobre una barra con el blanco arriba es rosa.
  - **No es una edición**: no toca el documento y no sobrevive a una recarga, y el panel lo dice. Soltar baja los canales a cero en vez de dejarlos enganchados.
  - Lo que no mezcla color, o no tiene dímer, se dice con el número — «2 de 4 no mezclan color»— en vez de ofrecer un control que no hace nada.

### Plan de escritorio (F1–F22) ✅

Después de F7 el trabajo siguió un plan propio, de paridad 1:1 con QLC+ 5 y una
aplicación de escritorio, en ramas `desktop-f1` … `desktop-f22` y PRs #38–#72.
Cada fase se fusionó con su smoke test en CI; el detalle está en cada PR y el
resumen en el README:

| Bloque | Contenido |
|---|---|
| A | Apagado limpio, auth, carcasa Tauri, ciclo de proyecto, deb + AppImage |
| B | Grand Master, STOP ALL, Simple Desk con keypad, monitor DMX, dump a escena, entrada externa con feedback |
| C | Editores 1:1 (chaser/EFX/matrix/script/audio/show), palettes con fanning, consola completa (multipágina, crossfade, XY pad), fixtures a escala de rig, 2D avanzada |
| D | Undo global por instantáneas, kiosko + máscara de acceso, i18n es/en, ajustes |
| E | Vídeo con superficies (`/#/surface`) y escenario 3D con picking |

### F8 — Extras

- [x] PWA instalable — hecha en F2 junto al modo operador.
- [x] **3D** — escenario con haces que son el DMX, clic en el suelo que apunta
      las móviles, colocar, colgar y girar, y picking por cuerpos (#62, #69–#72).
- [x] **Un modelo por tipo de foco** (2026-11-10). Las seis mallas `.dae`
      grises dejan paso a catorce modelos generados en código
      (`web/src/fixtures3d.ts`): cabeza móvil spot y wash, escáner, PAR LED,
      PAR clásico, estrobo, barra de haces y de píxeles, láser, flower, humo,
      hazer, ventilador y un genérico.
  - Cada tipo se construye una vez y lo comparten todos los focos iguales;
    las piezas que se mueven juntas van fundidas en una geometría, así que una
    cabeza móvil son cuatro draw calls y ningún modelo pasa de 5.000
    triángulos. Un solo atlas de texturas para los cuerpos y una cara de lente
    por tipo, que se enciende con el color en vivo. No se descarga nada.
  - Base, yugo y cabeza se articulan de verdad, y con eso **el pan gira el
    haz**: antes el haz solo se inclinaba, fuese cual fuese el pan.
  - El haz es un volumen que nace en la lente y queda tapado por los cuerpos;
    el láser abre un abanico y las máquinas no tiran haz.
  - Un foco a menos de 15 cm del suelo y sin inclinar se apoya en su base y
    tira hacia arriba. El tamaño sale del bloque físico de la definición.
  - Reflejos con mapa de entorno solo en calidad Alta.
  - La ruta `/api/v1/meshes` sigue en el daemon; la web ya no la usa.
- [x] **Una llave por dispositivo, con rol** (2026-10-17). Había token,
      máscara de kiosko por áreas (#60) y conexiones vivas con su botón de
      expulsar (#66) — y un hueco debajo: en una mesa abierta a la red todo
      cliente llevaba **el único token**, y ese token se saltaba la máscara.
      La jaula del kiosko la guardaba solo la interfaz, y el QR de la pantalla
      Remoto repartía la llave maestra a quien lo escanease.
  - El token de siempre pasa a ser la **llave maestra** y no sale del equipo.
    Cada móvil se empareja desde *Remoto* o con `orchidctl pair` y recibe una
    llave propia con un rol: **operar** (consola, mesa simple, blackout, grand
    master, parar, mesa en vivo, bajo la máscara *en el daemon*) o **diseñar**
    (toda la mesa, saltándose la máscara, salvo disco, apagado, máscara y
    dispositivos). Solo la maestra empareja, cambia y revoca.
  - La llave se enseña una vez, en el QR; `devices.json` guarda su SHA-256 con
    permisos `600`. Revocar invalida la llave en la siguiente petición y
    **cierra ya** su WebSocket; cambiar el rol también, para que vuelva a
    entrar con el nuevo. Los ids no se reutilizan.
  - Las puertas de red de `/remote` ya no llevan llave.
  - Y de paso, dos rutas mal clasificadas: pulsar un widget y mover su fader
    por REST caían en *editar la consola*; son *controlarla*, como ya decía el
    WebSocket. La interfaz esconde «Editar» y «Ordenar» cuando la máscara los
    cierra, en vez de ofrecer botones que el daemon va a rechazar.
  - `devices-smoke.sh`, con un `HOME` temporal: emparejar, el fichero sin
    llaves, lo que puede y no puede cada rol con y sin kiosko, cambiar el rol,
    revocar con el socket abierto, reiniciar el daemon, y `orchidctl`.
  - **Y el kiosko de la carcasa también** (2026-10-17). Su ventana entraba
    con la maestra, así que en el propio equipo de la mesa la jaula la
    guardaban la interfaz y el PIN. Con `--kiosk` la carcasa empareja un
    dispositivo de operador, «Kiosko de este equipo», guarda su llave en
    `~/.orchidlights/kiosk-key` (`600`) y la reutiliza: una fila en la lista,
    no una por arranque. Si alguien la revoca, el siguiente arranque empareja
    otra y quita la fila vieja. La carcasa —bandeja, pánico, salir del kiosko—
    sigue con la maestra. Si emparejar falla, el kiosko entra con la maestra y
    lo dice, porque una mesa que no abre su consola por un problema de llaves
    es peor que una jaula de interfaz. `kiosk-smoke.sh` lo comprueba desde
    fuera: la conexión de la ventana es ese dispositivo y no construye nada.
- [x] **El kiosko se cierra desde la barra** (2026-12-02). Solo se entraba
      arrancando con `--kiosk`. Ahora el modo operador ofrece **Kiosko**, que
      pide el PIN de salida al entrar: quien cierra la puerta es quien debe
      poder abrirla. Un paso más dentro cada vez —la mesa ofrece el modo
      operador, el operador ofrece el kiosko, el kiosko solo su salida— y al
      salir se vuelve al modo operador.
  - En la carcasa, `enter_kiosk` hace lo mismo que `--kiosk` al arrancar:
    pantalla completa, la ventana con la llave de operador y la máscara del
    daemon en *kiosk*. La puerta deja de ser la del arranque y pasa a ser un
    estado que se abre y se cierra; al salir, la máscara vuelve a lo que se
    arrancó (*operate* con `--operate`, abierta si no).
  - En un navegador la guarda la propia página: la marca en la dirección,
    para que una tableta que se reinicia vuelva como kiosko; el PIN en el
    dispositivo; y la pantalla completa donde la hay. Es una barrera contra
    una mano curiosa, no un cerrojo, y el manual lo dice. Un kiosko que llegó
    solo por la dirección no tiene PIN en ese dispositivo y no se abre desde
    la página.
  - **Y un fallo que venía de #60**: la carcasa solo daba permiso a la página
    para cuatro de sus comandos, y Tauri rechaza sin decir nada los demás. En
    la aplicación de escritorio **Salir del kiosko** no salía nunca —contestaba
    que el PIN no abría— y Ctrl+F11 no hacía nada. Los tres que llama la
    página tienen ahora su permiso, y `build.rs` dice que todo comando nuevo
    de la página lo necesita.

---

### F9 — Agentes: el proyecto como archivo de texto

> El daemon ya expone 134 operaciones sobre 100 rutas, y entre ellas está todo
> lo que hace falta para montar un show entero: patch de fixtures, `/io` con
> MIDI y DMX, `/plan` con posición y rotación en la 3D, cuerpos de función
> editables, palettes, `/vc/widgets`. **La capacidad está; lo que falta es que
> se pueda encontrar, aplicar de una vez y comprobar.**
>
> Un agente hoy, contra este daemon, se encuentra cuatro paredes:
>
> 1. **No sabe que existe.** Sin OpenAPI y sin `AGENTS.md`, averiguar la API es
>    leer 215 KB de `apiserver.cpp`.
> 2. **Montar un show son ~200 llamadas en orden**, y un fallo a mitad deja el
>    proyecto en un estado que no es ni el viejo ni el nuevo.
> 3. **No puede direccionar nada.** Los `id` los asigna `Doc` —el hueco libre
>    más bajo—, así que un agente no puede escribirlos, solo descubrirlos
>    después de crear. Un archivo declarativo tiene que ir por nombre.
> 4. **No puede verificar.** Configura el rig y no tiene forma de mirar el
>    universo de vuelta para saber si la luz se encendió.

- [x] **El contrato legible.** OpenAPI 3.1 en `docs/api/openapi.yaml`, servido en
      `GET /api/v1/openapi.json`, más un documento de descubrimiento en
      `GET /api/v1` que diga versión, capacidades y si hace falta token.
  - **Y un test antideriva en CI**, que es lo único que separa una spec de una
    mentira futura: extrae la tabla de rutas de `apiserver.cpp` y la compara con
    la spec en los dos sentidos. Una ruta nueva sin documentar rompe el build;
    una documentada que ya no existe, también. Una spec que miente es peor que
    no tener ninguna, porque el agente se la cree.
  - `AGENTS.md` en la raíz — la convención que leen OpenCode, Claude Code y
    Cursor: cómo levantar el daemon headless, dónde está el token, y el camino
    dorado para construir un show.

> **Dónde acabó viviendo, y por qué no en el daemon.** El plan decía
> `GET /api/v1/spec` y `POST /api/v1/spec/apply` en C++. El aplicador iba a ser,
> en cualquier caso, una composición de llamadas a `DocWriter`, cada una con su
> propia entrada en el anillo de undo — así que ponerlo dentro del proceso no
> compraba ni atomicidad ni un undo único, que eran las dos razones para
> ponerlo ahí. Vive en `mcp/`, en TypeScript, sobre el REST que ya estaba
> completo, y desde ahí lo usan las tres superficies: el MCP, el CLI y quien
> importe el paquete. Lo que sí se paga: un cliente que no sea Node no tiene el
> documento; tiene las 139 operaciones.

- [x] **El spec: exportar.** El `.qxw` cargado como un documento declarativo
      versionado: universos con su patch de entrada y salida, fixtures con
      dirección y sitio en el escenario, grupos, funciones de los diez tipos y la
      consola entera.
  - **Todo direccionado por nombre**, no por id. Es la única forma de que un
    archivo escrito a mano se pueda aplicar dos veces.

- [x] **El spec: aplicar.** Calcula el diff contra el proyecto cargado y lo
      aplica, sección por sección, con las llamadas del REST que ya existían.
  - **`dryRun` devuelve el plan sin tocar nada.** Un agente que no puede ensayar
    es un agente que aprende rompiendo.
  - **Idempotente**: aplicar dos veces el mismo archivo no hace nada la segunda.
  - **Se valida entero antes de tocar nada**, y se dicen todos los problemas de
    golpe: nombres repetidos, referencias a lo que no existe, plugins que esta
    máquina no tiene, perfiles que no están en la librería, modos que ese perfil
    no tiene. Aplicar la mitad de un show deja un proyecto del que nadie sabe
    qué mitad está mirando.
  - **No borra lo que el archivo no menciona** salvo que se pida `prune`. Un
    spec parcial es lo normal; interpretarlo como «borra el resto» es perder un
    show por omisión.
  - `export → apply → export` es **punto fijo**, comprobado en CI sobre el
    `Sample.qxw` de QLC+: 13 fixtures, 114 funciones, 96 escenas valor a valor y
    13 chasers paso a paso. Sin eso, exportar y volver a aplicar es una forma
    elaborada de corromper un proyecto.

- [x] **Un documento aplicado se deshace de una vez** (2026-10-17). El plan
      pedía una sola entrada para el lote entero, y no la había: cada llamada
      dejaba la suya, y aplicar el `Sample.qxw` —355 acciones— se comía el
      anillo de 200 y su propio principio. Ahora `UndoRing` sabe de lotes:
      `POST /undo/batch` abre uno, todo lo que se edite dentro se sella al
      cerrarlo como **una** entrada de cualquier mezcla de ámbitos, que se
      deshace en orden inverso y se rehace en orden. Si una pieza se niega a
      volver, las que ya se movieron vuelven a su sitio: el lote queda entero
      a un lado o al otro, nunca a medias.
  - El aplicador del MCP abre el lote, y lo cierra también si falla a mitad:
    lo aplicado hasta ahí es un undo, no cien.
  - **Un lote abandonado no secuestra la mesa.** Los lotes no se anidan —abrir
    uno sella el anterior—, un undo con uno abierto lo sella antes de
    deshacerlo, y uno que pasa 30 s sin ediciones se sella solo, para que el
    trabajo de otro no acabe dentro del lote de un cliente que murió.
  - `spec-smoke.sh` aplica el Sample sobre una mesa vacía: una entrada con
    284 ediciones dentro, un undo la deja vacía y un redo lo devuelve escena a
    escena.
  - **Y un fallo que salió al hacerlo: el anillo sobrevivía a cargar otro
    proyecto.** Un undo tras abrir un show deshacía, sobre él, una edición del
    anterior —su XML metido por el id que coincidiera—. Ahora se vacía con
    cada proyecto cargado o nuevo; `undo-smoke.sh` lo comprueba.

- [x] **El servidor MCP.** Paquete `mcp/` en TypeScript con el SDK oficial,
      hablando REST con el daemon. Stdio para Claude Code y OpenCode, y
      `.mcp.json` en el checkout para que Claude Code lo encuentre solo.
  - **19 herramientas con forma de tarea, no 139 envoltorios de endpoint.** Un
    agente al que le das 139 herramientas gasta el contexto en elegir. Las que
    importan: describir el proyecto, exportar y aplicar el documento, buscar en
    la librería de 1.735 perfiles, disparar y parar funciones, pulsar la
    consola, **leer el universo de vuelta** —el bucle de verificación—, y
    guardar. Más `orchid_request`, que es la salida de emergencia para las otras
    120: el índice de rutas viaja como recurso, así que se encuentran y se
    llaman sin que nadie las envuelva antes.

- [x] **El CLI.** `orchidctl`, porque un agente de Claude Code o de OpenCode vive
      en una shell y ya sabe usarla: `orchidctl export -o show.yaml`,
      `orchidctl diff show.yaml`, `orchidctl dmx 1`, `orchidctl run "Azul"`.

- [x] **Y tres huecos del daemon que solo salieron al usarlo desde fuera**: no
      se podía parchear un dímer genérico, el `PUT` de un EFX no aceptaba la
      geometría que devolvía su `GET`, y la consola no se podía operar sin un
      WebSocket. Los tres arreglados; los tres invisibles desde la web, que ya
      sabía sortearlos.

- [x] **Sidecar en la carcasa Tauri.** El servidor MCP y `orchidctl` viajan
      dentro del paquete —un fichero de un megabyte cada uno, empaquetados con
      esbuild— y el `.deb` los deja en el PATH.
  - **El registro no lleva puerto.** La carcasa pide el 9998 y coge cualquier
    puerto libre si ese está ocupado, así que `ORCHID_URL=…:9998` en la
    configuración de un agente funcionaría hasta el día que no, y ese día
    hablaría con la mesa de otro. La carcasa publica dónde acabó en
    `~/.orchidlights/desktop-url` y se lo lleva al cerrar —un fichero que nombra
    un puerto muerto convierte «no está arrancada» en «está arrancada y rota»—,
    y las dos herramientas lo leen. `claude mcp add orchidlights --
    orchidlights-mcp`, una vez, para siempre.
  - **Node no viaja.** El servidor cabe en 1 MB y el runtime pesa 119: doblar el
    bundle por una función que muchos no usarán es un mal cambio. El `.deb`
    recomienda `nodejs` —que `apt install` trae por defecto— y el lanzador, si
    no lo encuentra, lo dice en una frase con qué instalar. Vale con Node 18,
    que es el que trae Ubuntu 24.04: pedir 20 habría dejado fuera a quien lo
    instaló de la forma más normal que hay.
  - `shell-smoke.sh` comprueba que la carcasa publica la URL, que un lanzador
    sin puerto por ninguna parte llega a esa mesa, y que al cerrar no deja el
    fichero mintiendo. El smoke del `.deb` comprueba que los comandos quedan en
    el PATH, con su bit de ejecución, y que hablan con la mesa correcta.

- [x] **Lo mismo para el AppImage** (2026-10-17). Un AppImage no deja nada en
      el PATH, pero su propia ruta no se mueve: `OrchidLights.AppImage --mcp`
      es el servidor MCP y `--ctl` es `orchidctl`. La carcasa cede el proceso
      al mismo lanzador que instala el `.deb` **antes** de arrancar Tauri, así
      que ni abre una segunda ventana ni se la traga la instancia que ya está
      abierta.
  - **El `LD_LIBRARY_PATH` del AppRun se queda en el AppImage.** El AppRun lo
    apunta a las librerías del bundle para el GTK de la carcasa; el lanzador
    corre el Node del sistema, y un binario del sistema cargando librerías
    ajenas falla de formas ilegibles. Se quitan solo las entradas del bundle.
  - El smoke del AppImage en CI pide `--ctl status` sin puerto y comprueba que
    habla con la mesa que acaba de arrancar, y manda un `initialize` a `--mcp`.

> **Decidido: acceso total, sin rails.** Un agente puede todo lo que puede la
> web, el rig en directo incluido. La frontera es el token, no una jaula aparte:
> quien da el token da la mesa. Lo que sí hay es undo — cada lote es una entrada
> — y `dryRun`, que es la diferencia entre ensayar y aprender rompiendo.

---

### F10 — Asistente: montar y retocar el show hablando

> F9 convirtió el proyecto en un documento que un agente de fuera —Claude Code,
> OpenCode— puede leer, ensayar y aplicar. Pero quien ilumina una boda no tiene
> una terminal con Claude Code: tiene la mesa, un móvil, cuatro fotos de la sala
> y un plano en PDF. F10 mete el agente **dentro** de la mesa: le das las fotos,
> el plano y qué es cada foco, y monta el proyecto delante de ti; luego le pides
> cambios.
>
> Y el momento que más importa es el propio evento. «Calienta los washes de la
> pista» a las 23:40 no puede significar abrir el portátil, y menos aún un
> pestañeo en la sala. Pedir un cambio en directo tiene que ser seguro **por
> construcción**, no por lo bien que se porte el modelo.

**Decidido (2026-11-03):**

- **La clave vive en el daemon** y el daemon hace de proxy hacia el proveedor.
  Nunca vuelve a un cliente: un móvil emparejado usa el asistente sin verla.
- **En directo, lo seguro se aplica solo y lo demás espera.** Lo que no afecta
  a nada que esté corriendo entra en la mesa sin preguntar; lo que toca algo en
  marcha, el patch, la consola existente o borra, espera un OK con vista previa
  en ciego.
- **Pide cualquiera con rol; aplica diseño o maestra.** Un móvil de operador
  puede pedir cambios y ver la propuesta, pero no aplica nada —ni lo seguro—:
  su petición espera a un dispositivo de diseño o a la maestra. Configurar la
  clave, el modelo y el tope de gasto, solo la maestra.

#### Dónde vive cada pieza, y por qué

**El bucle del agente corre en la web.** No en el daemon y no en un proceso
Node aparte:

- El motor del documento —exportar, diff, validar entero, aplicar como un
  undo— ya está escrito en TypeScript en `mcp/src/spec`, probado como punto
  fijo contra el Sample de QLC+, y solo usa `fetch`: corre en el navegador tal
  cual. Reescribirlo en C++ sería el bug clásico de las dos copias.
- Un proceso Node pediría Node en tiempo de ejecución, que a propósito no viaja
  en el paquete (F9). El asistente funcionaría en el `.deb` con `nodejs` y no
  en un AppImage pelado ni en una Raspberry sin él.
- **Lo que se paga:** el bucle vive en la pestaña. Cerrarla para el turno en
  curso. Se acepta porque cada aplicación es atómica —se valida entero y es una
  sola entrada de undo—, así que lo que se pierde es el turno, nunca medio show;
  y la conversación vive en el daemon (F10.3), así que reabrir continúa.

**El daemon guarda la clave y hace de proxy**, sin entender de modelos:

- `~/.orchidlights/ai.json`, permisos `600`, como `api-token` y `devices.json`.
  `GET /api/v1/ai/settings` dice qué proveedor y qué modelo, y de la clave solo
  `configured` y sus cuatro últimos caracteres.
- `POST /api/v1/ai/proxy/{proveedor}/…` reenvía el cuerpo al proveedor, **quita
  la cabecera de autenticación que traiga el cliente y pone la suya**. Con una
  **lista de rutas permitidas** —`/v1/messages` en Anthropic,
  `/chat/completions` en los compatibles con OpenAI—: un proxy que reenviase
  cualquier ruta con la clave del dueño sería un relé abierto a su cuenta,
  ficheros y administración incluidos.
- **Respuesta en streaming**, comprobado (2026-11-03). Un turno largo sin
  streaming roza los timeouts, así que se probó antes de planear nada encima,
  con un proxy mínimo en Qt 6.4 entre `curl` y un proveedor falso que suelta un
  evento cada 400 ms:
  - El manejador recibe el `QHttpServerResponder` por valor, lo **mueve** a un
    objeto que vive lo que la `QNetworkReply`, y escribe a mano la línea de
    estado, las cabeceras y cada trozo con `Transfer-Encoding: chunked`. Los
    eventos llegan al cliente cada 400 ms, no al final.
  - **Si el navegador corta, se corta el proveedor**: un turno abandonado deja
    de gastar tokens en el acto. El responder escribe en un socket que Qt borra
    al desconectar; con un `QPointer` a él no se escribe en uno muerto, y su
    `disconnected` aborta la petición de salida. El proxy sigue sirviendo
    después. (La prueba sacó el socket por `sender()`, con un puntero a miembro
    porque `QHttpServer` es `final`; al escribirlo de verdad resultó que
    `QHttpServerResponder::socket()` ya es público en 6.4, y el truco sobró.)
  - Contra `api.anthropic.com` de verdad, sin clave válida: el TLS funciona y el
    401 llega al cliente tal cual, con su JSON, que es lo que el SDK necesita
    para dar un error con tipo.
  - Atado a Qt 6.4: una versión que cambie el responder lo rompe, y por eso
    `ai-smoke.sh` comprueba el troceado y el corte, no solo la respuesta.
- **TLS en el paquete.** Es la primera petición saliente del daemon, y Qt la
  hace con el plugin `tls/libqopensslbackend.so`. Si no viaja en el sidecar,
  el asistente funciona en el árbol de fuentes y falla en el `.deb` con «TLS
  not available»: `collect-sidecar.sh` lo copia y **lo comprueba**, como ya
  hace con el decodificador de audio.

**Dos adaptadores de proveedor, en TypeScript:**

- **Anthropic** (Messages API), con el SDK oficial `@anthropic-ai/sdk`
  apuntado al proxy con `baseURL`. Modelo por defecto: **Claude Opus 5.5**
  (`claude-opus-5-5`), con `effort` explícito —su valor por defecto es
  `medium`— y elegible otro en Ajustes.
- **Compatible con OpenAI** (Chat Completions), con el SDK oficial `openai`
  y el mismo truco. Cubre ChatGPT, Gemini por su endpoint compatible,
  OpenRouter y modelos locales con **Ollama o LM Studio**, que es la única
  forma de tener asistente en una sala sin internet.
- La calidad del modelo no sostiene la seguridad: validar, clasificar el riesgo
  y decidir qué se aplica solo lo hace **nuestro código**, no el prompt. Un
  modelo local flojo da peores propuestas, no un directo roto.
- Los SDKs y el asistente entero van en un **chunk aparte**, como el 3D: quien
  no lo abre no los descarga.

#### Lo que ve el modelo

El proyecto de la boda exportado ocupa **210 KB, unos 60–70k tokens**, y el
99 % son valores de escena. Mandarlo entero en cada turno es caro y lento, así
que el modelo ve:

- **Instrucciones fijas** —las reglas de `AGENTS.md` que muerden (nombres y no
  ids, canales desde 0 y direcciones desde 1, plugins literales, HTP y las
  paletas `override`, marcos solo anidados), el formato del documento y las
  reglas de cada modo— y **la lista de herramientas, siempre en el mismo
  orden**. Son el prefijo que se cachea: un byte distinto ahí lo invalida todo.
- **Un índice del proyecto**: fixtures con modo, dirección y sitio, grupos,
  funciones por nombre, tipo, carpeta y si corren, el árbol de la consola con
  textos y colores, y el escenario. Unos pocos miles de tokens, y el detalle de
  algo concreto se pide con una herramienta.
- **El estado que cambia** —entrar en modo evento, qué está corriendo— como
  mensajes de sistema a mitad de conversación, que en los modelos de Anthropic
  que los admiten no rompen la caché; en los demás, como nota en el turno del
  usuario.
- **Conversación de solo añadir.** Editar un turno anterior invalida el
  razonamiento guardado de los modelos actuales; para eventos largos, la
  compactación del proveedor o recortar resultados de herramientas viejos, no
  reescribir la historia.

#### Las herramientas

Pocas y con forma de tarea, como las 19 del MCP, de las que se reutilizan las
descripciones donde coinciden:

| Herramienta | Qué hace | En evento |
|---|---|---|
| `ver_proyecto` | El índice | ✓ |
| `ver` | Una fixture, función, grupo o widget entero, en forma de documento | ✓ |
| `buscar_en_libreria` · `modos` | Fabricante, modelo y modo **exactos**, con sus canales | ✓ |
| `mapa_universo` | Direcciones libres y ocupadas | ✓ |
| `proponer` | Un documento parcial → validación entera, plan y clase de riesgo de cada cambio. **Nunca escribe** | ✓ |
| `aplicar` | Aplica lo propuesto como un lote de undo | Solo lo que el código clasifica como seguro |
| `probar` | Arranca una función unos segundos y lee el DMX de vuelta | ✗ |
| `leer_dmx` | El universo después del grand master | ✓ |

En modo evento el agente **no tiene** herramientas de directo: ni arrancar ni
parar, ni blackout, ni `/live`, ni abrir, guardar o deshacer. Y nunca guarda
por su cuenta, en ningún modo: guardar es del humano (regla 2 de `AGENTS.md`).

#### Lo que le das

- **Fotos y planos** desde la cámara del móvil o desde archivo, reducidas en el
  navegador antes de salir —una foto de 12 MP no tiene que cruzar el wifi de la
  sala como 6 MB de base64—.
- **Planos en PDF:** Anthropic los lee tal cual; para los compatibles con
  OpenAI se rasteriza la página. Esto segundo, después.
- **La escala la pregunta, no la supone.** El escenario va en metros y las
  posiciones en milímetros: si el plano no trae escala, el agente pide una
  medida conocida («¿cuánto mide la pista de ancho?») antes de colocar nada.
  Igual con la dirección DMX y el modo de cada foco: si no se ven, se preguntan.
- Las imágenes se guardan con la conversación en el daemon, para seguir desde
  otro dispositivo sin volver a subirlas, y **fuera del `.qxw`**, que no se toca.

#### Modo evento: qué es «seguro»

Lo decide el código a partir del plan de `proponer`, del conjunto de funciones
corriendo y de su **cierre por dependencias**: un chaser en marcha arrastra las
escenas de sus pasos, una colección a sus miembros, un show a sus pistas.

| Cambio | Clase | En evento |
|---|---|---|
| Función nueva, grupo nuevo, widget nuevo **al final** de su marco, posición en el escenario | nuevo | Se aplica solo |
| Editar una función que ni corre ni usa nada de lo que corre | quieto | Se aplica solo |
| Fixture nueva en direcciones libres y fuera de grupos en uso | nuevo | Se aplica solo |
| Editar algo que corre o que usa lo que corre | en marcha | Espera tu OK |
| Cambiar un widget que ya existe: texto, color, función, entrada MIDI, tecla, sitio | consola | Espera: es la mesa que el operador tiene bajo los dedos |
| Dirección, modo o universo de una fixture; entrada o salida de un universo | patch | Espera |
| Borrar | borra | Espera siempre; `prune` no existe en evento |

- Lo seguro entra como **una** entrada de undo y lo anuncia un aviso con su
  botón de deshacer: «Asistente: 3 escenas y 3 botones en COLOR · Deshacer».
- Los widgets nuevos van al final de su marco, y la cuadrícula fluye en orden
  del documento: **ningún botón que ya estaba cambia de sitio**.
- Lo que espera queda como **propuesta**: la lista de cambios en palabras, con
  su clase, y la vista previa en ciego (F10.5).
- **Al aplicar se vuelve a calcular el plan.** Entre proponer y aplicar pueden
  pasar diez minutos, un undo y una edición a mano; si el plan nuevo no es el
  que se aprobó, se vuelve a enseñar en vez de aplicar otra cosa.

#### Permisos

| | Maestra | Diseño | Operar |
|---|---|---|---|
| Configurar proveedor, modelo, clave y tope | ✓ | ✗ | ✗ |
| Abrir el asistente y pedir | ✓ | ✓ | ✓ |
| Modo montaje: aplica según avanza y prueba con luz | ✓ | ✓ | ✗ |
| En evento: lo seguro se aplica solo | ✓ | ✓ | ✗ — todo queda como propuesta |
| Aplicar o descartar propuestas | ✓ | ✓ | ✗ |

Y una casilla más en la **máscara del kiosko**, *Asistente*, para un kiosko
que no debe ni pedir.

#### Fases

- [x] **F10.1 — La clave y el proxy** (2026-11-03).
  - `AiGateway` en el daemon y cinco operaciones (150 en total):
    `GET/PUT /ai/settings`, `POST /ai/check` y un proxy por dialecto,
    `POST /ai/proxy/anthropic/v1/messages` y
    `POST /ai/proxy/openai/chat/completions`. **Las rutas son la lista**: son
    exactamente las que llama cada SDK con su `baseURL` apuntado al proxy, y
    cualquier otra —ficheros, lotes, administración— da 404. Sin `UndoGuard`:
    no editan el documento.
  - El proxy quita la autenticación del cliente —la llave de la mesa no sale
    hacia el proveedor— y solo deja pasar `accept`, `anthropic-version` y
    `anthropic-beta`; pone la clave guardada y **fija el modelo** al de
    Ajustes, para que un móvil de operador no elija el caro en la cuenta del
    dueño. Los errores propios —sin clave, tope, proveedor inalcanzable— salen
    con la forma de error de cada proveedor, para que su SDK los entienda.
  - **Probar no gasta un token**: pide la lista de modelos con la clave
    guardada, y esa lista rellena el selector de modelo.
  - **Tope por dispositivo emparejado y día** (300 por defecto; la mesa misma
    no tiene), con un 403 y no un 429, porque un SDK reintenta un 429 solo y
    este no se levanta hasta mañana. El gasto del día se lee del `usage` del
    propio proveedor, caché incluida; vive en memoria.
  - `ai.json` con permisos `600` **antes** de escribir la clave. Uno roto se
    dice en el log y la mesa arranca igual.
  - El plugin TLS va en el sidecar por la misma regla de CMake que el
    AppImage, y `collect-sidecar.sh` comprueba que llegó. Probado con el
    daemon del sidecar contra `api.anthropic.com`.
  - `ai-smoke.sh`, en CI, contra un proveedor falso: la clave llega y no
    vuelve, la llave de la mesa y el modelo del cliente no pasan, el stream
    llega troceado, un cliente que corta corta al proveedor, fuera de la lista
    no hay nada, un operador pregunta pero no configura, el tope corta, un
    proveedor caído es un 502 en sus palabras, los ajustes sobreviven a un
    reinicio y un `ai.json` roto no tumba la mesa.
  - En Ajustes, solo con la maestra: proveedor, clave —el campo siempre vacío,
    con sus cuatro últimos caracteres de pista—, modelo, dirección del
    servicio, tope, **Probar** y el gasto de hoy. Cualquier otro rol ve una
    línea con cómo está montado.
- [ ] **F10.2 — El asistente en modo montaje.** Hecho todo menos la medida
      con un modelo de verdad (2026-11-03).
  - [x] **La vista *Asistente***: conversación, fotos y planos, y cada paso del
    asistente como una línea —«Aplicar · Ha aplicado +1 fixture, +1 función»—
    con lo que mandó a un toque, mientras ocurre. Botón de parar. Carga en
    diferido: los dos SDKs (190 KB comprimidos) solo bajan al abrirla. La
    conversación vive en el módulo, así que cambiar de pantalla a mitad de
    turno no la corta; entre recargas y dispositivos es F10.3.
  - [x] **El motor del documento, compartido y no copiado**: un alias de Vite
    `@orchid/mcp` a `mcp/src`. El aplicador que corre en el navegador es el
    mismo que la CI comprueba como punto fijo.
  - [x] **Los dos dialectos** con los SDKs oficiales apuntados al proxy. Cada uno
    guarda el historial en el formato de su proveedor y solo añade: los
    bloques de razonamiento de Anthropic vuelven intactos, y cambiar de
    proveedor empieza conversación. Con Anthropic: instrucciones y
    herramientas cacheadas, caché de la conversación, streaming de las
    entradas, razonamiento adaptativo con resumen, esfuerzo alto y
    `fallbacks: "default"` —todo solo en los modelos que lo aceptan—.
  - [x] **Nueve herramientas**: `ver_proyecto` —un índice de unos 3.000
    tokens donde el documento de la boda son 60.000—, `ver`, `libreria`,
    `mapa_universo`, `entradas_y_salidas`, `proponer`, `aplicar`, `probar` y
    `leer_dmx`. Cada entrada se valida antes de ejecutarse. `aplicar` vuelve a
    aplicar mientras un marco nuevo espera a sus hijos —el motor no puede
    colgar nada de un id que aún no ha repartido— y para a las cuatro
    pasadas. **Cada aplicación es su propio lote de undo**, no cada turno: un
    lote que pasa 30 s sin ediciones se sella solo, y un modelo que piensa
    más que eso entre dos escrituras dejaría el resto fuera de cualquier lote.
  - [x] **El bucle no ejecuta nada de un turno cortado por longitud ni de uno
    rechazado**, y contesta siempre cada llamada, también las canceladas: un
    historial con una herramienta sin respuesta es una conversación que el
    proveedor ya no acepta.
  - [x] Tests con dobles de los SDKs y de la mesa: 57 nuevos, entre el bucle,
    los dialectos, las herramientas, el índice, los adjuntos y la pantalla.
    Uno encontró un fallo de verdad: un documento rechazado volvía como
    éxito.
  - [x] **`ai-ui-smoke.sh`, de punta a punta y en CI**: la pantalla en Chrome,
    el SDK de Anthropic de verdad leyendo el stream troceado del proxy, y un
    proveedor falso que hace de modelo con un guion SSE —mira el proyecto,
    aplica un documento, termina—. Comprueba que la fixture y la escena están
    en la mesa, que la consola del navegador está limpia, y que al proveedor
    le llegan la clave guardada, el modelo fijado, la caché, los `fallbacks` y
    un historial que solo crece. Sin gastar un token.
  - [ ] **Un conjunto fijo de pedidos para medirlo** —«cuatro PAR LED RGBW en el
    truss frontal», el plano de la boda con sus siete focos— y el documento
    resultante comparado con lo esperado. Sin eso, cambiar el prompt o el modelo
    es probar a ciegas. Es lo único que gasta tokens de verdad, así que espera
    a una clave y a un sí.
- [ ] **F10.3 — Conversaciones y propuestas en el daemon.**
  - Hilos de solo añadir en `~/.orchidlights/assistant/<proyecto>/`, con sus
    imágenes; empezar en el portátil y seguir desde el móvil.
  - Cola de propuestas: quien pide la crea, diseño o maestra la aplica o la
    descarta, y el WebSocket avisa a los dispositivos de diseño de que hay una
    esperando. Es lo que hace que un operador pueda pedir.
- [ ] **F10.4 — Modo evento.**
  - El interruptor, y lo que cambia: herramientas de directo fuera, `aplicar`
    solo con lo seguro.
  - La clasificación de la tabla, con el cierre por dependencias, y sus tests:
    cada fila con su caso, y el caso feo de un chaser en marcha cuyo paso 3 es
    la escena que se pide cambiar.
  - Aviso con deshacer para lo que entra solo; propuesta para lo que espera;
    replanificar al aplicar.
  - Después, si hace falta: **«aplicar cuando pare»** para lo que solo espera
    porque está en marcha.
- [ ] **F10.5 — Vista previa en ciego en el 3D.**
  - `Stage3D` ya pinta a partir de un `Record<number, Uint8Array>`: se le da el
    universo calculado desde el borrador en vez del que llega por el WebSocket.
    Escenas exactas, chasers paso a paso; EFX, matrices RGB y shows no se
    previsualizan, y la vista lo dice en vez de enseñar algo falso.
  - Marcada **CIEGO** de forma que nadie la confunda con la sala.
- [ ] **F10.6 — La IA donde ya está el trabajo.** Hecho todo menos la medida
      con un modelo de verdad (2026-11-16).
  - [x] **Tres funciones que ya existían ganan un segundo botón**, que solo se
    pinta si el asistente está configurado: **«Botonera con IA»** en la
    selección de Funciones, **«Proponer con IA»** en la tabla del piloto y
    **«Escribir con IA»** en el editor de scripts. El botón de siempre sigue
    donde estaba y hace lo mismo; una mesa sin asistente no ve nada nuevo.
  - [x] **El modelo decide y la mesa escribe.** Una tarea le da al modelo los
    datos —cada función con una línea de lo que escribe: «8 fixtures: Blue
    255, Dimmer 255»—, le deja mirar con herramientas de solo lectura
    (`ver_funcion`, `ver_fixture`) y recoge **una** respuesta por una
    herramienta de entrega. Esa respuesta la comprueba el código, y una que no
    pasa vuelve al modelo como error para que la corrija; a la tercera, la
    tarea falla diciendo por qué. Lo que se escribe sale por las mismas rutas
    REST que el botón manual, en **un lote de undo**. Nada de lo que dice el
    modelo se ejecuta tal cual: uno flojo da una botonera peor, no una consola
    rota. El motor de tareas se niega a arrancar si entre lo que se le da para
    mirar hay una herramienta que escribe o enciende.
  - [x] **La botonera**: el modelo pone a cada botón texto, color y acción, y
    reparte las funciones en grupos, que son marcos o marcos solo. Se comprueba
    que cada función elegida está en exactamente un botón y que los colores lo
    son; un `override` sobre algo que no es una escena se escribe como el
    `toggle` que el motor haría de él.
  - [x] **Las reglas del piloto**: donde el botón de siempre saca la capa de los
    canales, el modelo da además la energía, la línea de entrada y los
    compases, con las reglas que el proyecto ya tiene como criterio y lo que
    diría el detector como pista. Puede dejar una función **sin regla, con el
    motivo** —la luz de sala no es del show—, y la hoja lo dice. Se comprueba
    lo que el daemon rechazaría, antes de pedírselo, y que `color` solo cae
    sobre una escena.
  - [x] **El script**: el programa se escribe a partir de una frase, con las
    funciones y las fixtures del proyecto por id. La comprobación del motor
    (`/script/check`) mira la forma de cada línea y deja pasar
    `startfunction:999` y una orden que no existe, así que el significado se
    comprueba aquí: órdenes que el motor tiene, ids que existen, canales que
    la fixture tiene, saltos a etiquetas que están. **`systemcommand` se
    rechaza siempre**: ejecuta programas en el equipo de la mesa, y eso no lo
    decide la respuesta de un modelo.
  - [x] **Esfuerzo medio y ni una llamada de más**: una tarea es una respuesta
    con los datos ya en la mesa y alguien esperando el botón que pulsó. El
    turno termina en cuanto la entrega vale, sin volver al modelo para oírle
    decir que ha acabado. Va por el mismo proxy, así que el modelo fijado, la
    clave y el tope por dispositivo son los del asistente.
  - [x] La hoja es una para las tres: una frase opcional con lo que se quiere
    —obligatoria en el script—, cada paso del modelo según ocurre, **Parar**, y
    al final lo que quedó hecho. Mientras trabaja no se cierra con un toque
    fuera: se para con Parar. Los SDKs siguen en su trozo aparte, y las tareas
    son otro de 10 KB comprimidos que solo baja al pedir la primera.
  - [x] Tests: 75 nuevos con dobles, entre el motor de tareas, las tres
    comprobaciones, lo que se escribe, la hoja y los tres botones. Y
    **`ai-tasks-smoke.sh`, de punta a punta y en CI**: los tres botones
    pulsados en Chrome, el SDK de verdad por el proxy y un proveedor falso que
    entrega mal una vez a propósito —una función sin botón, un
    `systemcommand`—. Comprueba que lo corregido está en la mesa y lo malo no,
    que tres deshacer la dejan como estaba, y que al proveedor solo le llegan
    herramientas de mirar y de entregar.
  - [ ] **Medirlo con un modelo de verdad**, como F10.2: el mismo show pasado
    por las tres tareas con Opus y con un modelo local, y las botoneras y
    reglas resultantes miradas por quien ilumina. Los tres textos de
    instrucciones salen de pensarlos, no de medirlos. Gasta tokens, así que
    espera a una clave y a un sí.
  - Lo que queda fuera, dicho aquí: «Crear faders», «Renombrar numerando» y las
    palettes siguen sin su versión con IA. El motor es el mismo para todas —una
    tarea nueva son sus instrucciones, su comprobación y lo que escribe—, así
    que se añaden cuando se vea cuáles se echan de menos.

#### Lo que no hace, dicho aquí

- **No crea perfiles de fixture.** Si un foco no está entre los 1.735 de la
  librería, lo dice y propone un genérico (dímer, RGB, RGBW) con los canales que
  le digas.
- **No ve la sala en directo.** Ve las fotos que le das, no una cámara.
- **No edita el cuerpo de un Show**, por la misma razón que el documento no lo
  lleva.
- **No guarda.** Ni en montaje.

### F11 — Rediseño: una mesa que se entiende a oscuras

> El plan entero, con lo medido, las fuentes y el estado, en
> [`F11-rediseno.md`](F11-rediseno.md). Lo de «estilo Apple» que se buscaba no
> es el cristal ni las esquinas: una cosa importante por sitio y siempre en el
> mismo, lo raro detrás, un sistema en vez de decisiones sueltas, respuesta en
> menos de una décima, y deshacer antes que preguntar.

- [x] **R1–R7 en código** (2026-11-09): tokens con contraste comprobado por
  test, Inter en local, iconos dibujados, hojas modales en vez de
  `confirm`/`prompt`, barra lateral y cinco pestañas, barra del show en tres
  grupos, tarjetas que se encienden con su color, fader relativo en táctil,
  vista dividida en Funciones, pase de solo rojo con atenuador.
- [x] **Temas Claro y Gris** (2026-11-10), junto a Oscuro y Pase, nombrados por
  la luz de la sala. El suelo de la planta sigue a oscuras en Claro y salir
  del pase vuelve al tema de antes.
- [ ] **La prueba con cinco técnicos**, antes y después, con las cinco tareas
  cronometradas del plan.
- [ ] Menú propio para los `<select>`, y medir el cristal en una tablet barata.

### F12 — Piloto automático: la mesa que escucha

> El plan entero, con lo medido, lo que cambió por el camino y lo pendiente, en
> [`F12-piloto-automatico.md`](F12-piloto-automatico.md).

Un modo que se arma con AUTO y, mientras suena música, cambia looks, colores,
posiciones y tempo en las líneas de la música, eligiendo entre las funciones a
las que el diseñador dio una regla: en qué capa van, con qué energía pueden
sonar y en qué línea entran. Vive en el daemon y pulsa botones, no escribe DMX.

- [x] **P0–P6 en código** (2026-11-13): el reloj musical (beat, compás, frase,
  energía, *drop* y bajón), las reglas en una sección propia del `.qxw`, el
  piloto con sus cinco capas, 8 operaciones de API, el documento YAML con
  `auto:` y `autopilot:`, `orchidctl auto`, la herramienta `orchid_auto`, y en
  la interfaz AUTO, la regla en el editor de cada función y la tabla del
  piloto.
  - Medido con 35 temas: el detector del motor acierta el BPM, pero se salta
    beats en 34 de ellos y en uno de cada tres calla cinco segundos o más. De
    ahí el **volante**, que sostiene el pulso al último tempo, y que la capa de
    tempo solo siga un tempo asentado.
  - `AudioInput`: el micrófono lo abre y lo cierra un solo sitio. Antes lo
    cerraban los disparadores de audio por su cuenta, debajo de quien más lo
    estuviera usando.
  - El operador gana: una pulsación le quita la capa al piloto unos compases, y
    STOP ALL lo desarma. Armado no se guarda.
- [ ] **Una noche con música por la entrada de línea**: la cadena entera con
  audio entrando no se ha visto todavía, solo sus piezas.
- [ ] `ui-smoke.sh` del piloto, el panel en el móvil y en el tema de pase, las
  cadenas en inglés.

### F13 — Guías de estilo: criterio configurable para montar y diseñar

> El plan entero, con la valoración de las fuentes, en
> [`F13-guias-de-estilo.md`](F13-guias-de-estilo.md); las reglas, con su fuente
> y su página, en [`F13-reglas/`](F13-reglas/).

Una guía de estilo dice cómo monta y diseña OrchidLights para un tipo de
trabajo —boda, club, concierto, DJ—: qué grupos, posiciones, colores y consola
prepara, y con qué medidas hace escenas, EFX, chasers y matrices. La leen el
asistente y el piloto, la aplican generadores en código y la comprueba un
revisor. No es afinar el modelo: el gusto que se puede medir lo pone el código.

- [x] **G0 — Leer y valorar** (2026-11-17): 277 fuentes leídas, sus reglas con
  fuente y solidez, y el mapa de lo que el motor y el documento pueden expresar.
- [x] **G1 — El documento dice lo que hace falta** (2026-11-18).
  - [x] **Los chasers respetan los tiempos de sus pasos** (2026-11-17). Un
    chaser aplicado desde el documento quedaba en duración común 0 y saltaba
    de paso sin parar; ahora queda en «por paso» cuando sus pasos llevan
    tiempos y el documento no dice el modo. Comprobado con la mesa corriendo
    en `spec-smoke.sh`.
  - [x] **Cada cabeza de un EFX con su desfase, su sentido y su modo**
    (2026-11-17). El documento solo escribía los ids de los focos, y cada uno
    entraba con su cabeza 0, sin desfase y en su modo por defecto: ocho cabezas
    en bloque en vez de una ola. El PUT acepta ahora `heads` con la forma del
    GET. Comprobado en el DMX: dos escáneres desfasados 180° van en espejo.
  - [x] **Las matrices con su mezcla, su modo y sus propiedades, y los grupos
    con su rejilla** (2026-11-18). Por el camino: crear un grupo de barras
    solapaba sus cabezas, un tamaño sin celdas no hacía nada, y la mezcla, el
    modo de control y la propagación rechazaban las minúsculas aunque el
    mensaje decía que no.
  - [x] **Los speed dials con sus funciones, su tiempo, sus límites y sus
    mandos** (2026-11-18). Un dial creado por la API o el documento no movía
    nada, porque nada podía decirle qué mover. Comprobado moviéndolo por
    WebSocket: la duración del chaser sigue al dial.
  - [x] **La consola, en un proyecto nuevo o de QLC+ 4, y sin duplicarse**
    (2026-11-18). Cada aplicación de una consola escrita a mano —la forma del
    ejemplo de las instrucciones del asistente— creaba otro marco sin hijos,
    porque el documento buscaba sus marcos en la raíz y el daemon los ponía en
    el marco principal. Y un proyecto sin consola no recibía ninguna.
  - [x] **Los sliders de ajuste, el pulso y el modo relativo del EFX**
    (2026-11-18), y la acción de un botón y el modo de un slider comparados
    sin mirar mayúsculas.
- [x] **G2 — La guía como dato** (2026-11-18). 48 mandos, cada uno con su
  rango y las reglas de las que sale; doce estilos de serie, de `base` a
  `boda`; herencia y validación en `mcp/src/styles/`; guardada en el `.qxw`
  sin que el daemon la interprete, con undo; `style:` en el documento,
  `/api/v1/style` y `orchidctl style`. Aplazada la librería de guías propias.
- [ ] G3 generadores · G4 revisor · G5 el asistente con criterio · G6 el piloto
  con guía · G7 medir.

### F14 — Financiación: las vías para que OrchidLights se pague

> El plan entero, con lo que solo puede hacer el autor y la imagen para la
> Raspberry Pi, en [`F14-financiacion.md`](F14-financiacion.md).

Siete vías de ingreso sin cerrar nada de la mesa: patrocinio en GitHub,
donación con tarjeta, imagen para Raspberry Pi a 30 €, consultoría y
formación, encargos de funciones, partners en hardware y patrocinio de
empresas. Lo que se cobra es la comodidad y el tiempo, no el software.

- [x] **Los documentos** (2026-12-04). `SPONSORS.md` con cada vía, su precio y
  lo que se recibe; `SUPPORT.md` y las plantillas de incidencias reescritos
  para OrchidLights —seguían mandando al foro de QLC+—; y el botón de
  patrocinio, que enviaba el dinero a Massimo Callegari y ahora lista a los
  dos.
- [x] **La página `/apoya/` de la web** (2026-12-04), en la rama `apoya-web`.
- [x] **GitHub Sponsors y la donación por Stripe** (2026-12-04): el perfil
  publicado y el enlace de donación en `SPONSORS.md`, `FUNDING.yml` y la web.
  Al perfil le faltan los niveles y su descripción.
- [x] **El titular en el aviso legal y los pagos en la privacidad**
  (2026-12-04), en la rama `apoya-web`.
- [ ] **El gestor.** Sin él F14 no se fusiona en `main`.
- [ ] **Las condiciones de venta**, antes de vender la imagen o la consultoría.
- [ ] **La imagen para Raspberry Pi**: arm64 en CI, la imagen, emparejar sin
  pantalla, entrega automática tras el pago y un bolo de prueba.
- [ ] Reservas y cobro de la consultoría · equipos probados y primeros
  partners · dossier para empresas.

## 5. Riesgos


| # | Riesgo | Mitigación |
|---|---|---|
| 1 | **Superficie de API enorme.** El engine expone ~50k líneas de modelo; exponerlo entero es interminable | No exponer todo. Cortar por casos de uso reales y empezar por el rig del P62 |
| 2 | **Divergencia con upstream.** Fork duro = no llegan perfiles ni fixes nuevos | Mantener `upstream` como remote y cherry-pickear solo `resources/fixtures/` y `plugins/`, que están poco acoplados a nuestro código |
| 3 | **Compatibilidad de proyectos.** Hay shows en producción | No tocar el formato `.qxw`. Test de round-trip en CI con proyectos reales |
| 4 | **Tiempo real en el navegador.** 512 canales × N universos × 50 Hz | Frames binarios, delta encoding, throttle configurable, suscripción por universo |
| 5 | **Fiabilidad en directo.** Un navegador no es una mesa de luces | El daemon sigue emitiendo aunque el navegador muera. La unidad systemd lo reinicia (`Restart=on-failure`); la carcasa de escritorio, a propósito, **no**: vigila el proceso y dice que el motor se cayó, porque un reinicio callado a mitad de show convierte una catástrofe en un misterio. Blackout y Stop All por MIDI/OSC, independientes de la capa web |
| 6 | **El asistente inventa.** Una dirección DMX, un modelo de foco que suena bien, la escala de un plano | El documento se valida entero antes de tocar nada (F9); la librería da nombres exactos; las instrucciones piden preguntar en vez de suponer; y en evento lo que no es seguro espera a un humano |
| 7 | **Gasto sin control.** Una clave compartida con todos los móviles de operador | Tope por dispositivo y día en el daemon, gasto visible en Ajustes, modelo elegible |
| 8 | **Sin internet en la sala.** | El asistente se degrada y la mesa no: nada del directo pasa por el proveedor. Y admite modelos locales (Ollama, LM Studio) |
| 9 | **La clave se escapa.** | No sale del daemon; el proxy solo reenvía las rutas de la lista; ni los logs ni las respuestas llevan cabeceras de autenticación |

---

## 6. Decidido

- **Nombre**: OrchidLights. Binario del daemon: `orchidlightsd`.
- **Repo**: standalone y público, con la historia completa de upstream importada — issues y estrellas propias, sin banner de *forked from*, y la historia de git preservada cubre de sobra la atribución que pide Apache-2.0.

## 7. Siguiente paso

Revisado el 2026-12-02. Con F12, F13 hasta G2, el manual y el kiosko desde la
barra en `main`, lo siguiente en código es **F13 G3, los generadores**: lo que
convierte una guía de estilo en posiciones, grupos, colores y consola.

Lo que más falta ya no es código, y solo lo puede hacer alguien en una sala:

- **Una noche con música por la entrada de línea** (F12): el piloto entero
  con audio de verdad, no sus piezas medidas por separado.
- **La prueba con cinco técnicos** (F11), con las cinco tareas cronometradas.
- **La medida del asistente con una clave de verdad** (F10.2), con un conjunto
  fijo de pedidos.
