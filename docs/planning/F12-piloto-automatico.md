# F12 — Piloto automático: la mesa que escucha

> Fecha: 2026-11-13. Estado: **ejecutado en código (P0–P6)**, en la rama
> `piloto-automatico`; queda la prueba con música por la entrada de línea y lo
> que se lista en §8. Rama de partida: `asistente-montaje` @ `6826a0f7e`.
> Lo medido, lo que cambió por el camino y lo pendiente, en §8.
> Alcance: `server/`, `web/`, `mcp/` y `docs/api/`. **No se tocan** `engine/`,
> `plugins/` ni el formato `.qxw` que entiende QLC+.

---

## 0. En una frase

Un modo que se arma con un botón y, mientras suena música, va cambiando looks,
colores, posiciones y tempo en las fronteras musicales —compás, frase, subida,
bajón—, eligiendo entre las funciones que el diseñador marcó para cada momento.
Cada función lleva una **regla** que dice *cuándo* puede entrar y *con qué
norma*; el piloto no inventa nada que no esté en el show.

Tres principios, y de ellos cuelga el resto:

1. **El piloto pulsa botones, no escribe DMX.** Todo lo que hace pasa por
   `WidgetActions`, igual que un dedo o un pad MIDI. Así hereda los marcos
   solo, la capa `override` de las paletas, el feedback de los LED y el
   grand master sin reimplementar nada.
2. **El operador siempre gana.** Una pulsación manual en una capa se la quita
   al piloto durante unos compases. STOP ALL lo desarma.
3. **Vive en el daemon.** Como `ClockScheduler`: un automático que solo
   funciona con un navegador abierto no es un automático.

---

## 1. Lo que ya hay y se aprovecha

Comprobado en el código, no supuesto:

| Pieza | Dónde | Qué da |
|---|---|---|
| Detector de beat y BPM | `engine/audio/src/beattracker.*`, señal `AudioCapture::beatDetected(int bpm)` | Beat emitido desde una rejilla **predicha** (no reacciona a cada golpe), BPM 50–240, ~1,3 % de un núcleo |
| Generador de beat por audio | `InputOutputMap::Audio` (`engine/src/inputoutputmap.cpp:1055`) | El motor ya sabe mover el `MasterTimer` con el beat del audio; se guarda en el `.qxw` como `BeatType="Audio"`, que QLC+ entiende |
| Espectro y volumen | `AudioCapture::dataProcessed(bands, size, maxMagnitude, power)` | La materia prima para medir la energía; `AudioTriggers` ya lo consume |
| Elegir entrada de audio | `AudioTriggers::availableInputs / selectInput` | La lista de entradas y el aviso de «no hay micrófono» |
| Tempo por beats | `Function::Beats` | Un chaser en Beats avanza con el beat del motor sin que nadie lo empuje |
| Speed dials | `EngineHost::setSpeedDial(widgetId, ms)` | Poner el tempo de los chasers en Time desde el daemon |
| Arrancar con reglas de consola | `WidgetActions::startFunction / overrideFunction / flashFunction` | Marcos solo, paletas encima del chaser, flash |
| Sección propia en el `.qxw` | `<OrchidLightsLayout>` (`server/src/consolelayout.*`) | El precedente: QLC+ 5.2.1 la ignora y abre bien |
| Beat por WebSocket | `LiveFeed::onBeat`, `BpmDock` en `web/src/maestro.tsx` | El LED del tempo ya late con el motor |

Lo que **falta**: `/api/v1/beat` solo admite `internal` y `none`
(`apiserver.cpp:4319`); no hay noción de compás, frase ni energía; las
funciones no tienen dónde guardar una regla; y no hay nada que decida.

---

## 2. El modelo: capas, momentos y reglas

### 2.1 Capas

El piloto lleva cuatro capas independientes, cada una con una sola cosa
activa, más el tempo. Es lo que ya dibuja una consola bien montada (marco solo
de looks, marco de paletas dentro, marco de posiciones, speed dial):

| Capa | Qué funciones | Cómo las arranca |
|---|---|---|
| `look` | Escena, Chaser, Collection, EFX, RGBMatrix | `startFunction` (respeta el marco solo) |
| `color` | Escena con solo canales de color | `overrideFunction` (encima del look, LTP forzado) |
| `position` | Escena con solo pan/tilt | `startFunction` |
| `accent` | Estrobo, blinder | `flashFunction` durante un compás, en un *drop* |
| `tempo` | — no es una función | BPM global y speed dials |

Cada capa se activa y desactiva por separado. «Automático solo en el color,
los looks los llevo yo» es el uso más probable el primer día.

### 2.2 El momento musical

Un componente nuevo, el **reloj musical**, convierte el audio en cinco cosas:

- **Beat y BPM** — del detector del motor.
- **Compás y frase** — contando beats: 4 por compás y 8 compases por frase,
  configurables. *El detector no sabe dónde cae el «uno»*: el compás es una
  cuenta desde un ancla, y el ancla se recoloca en cada *drop* y con un botón
  de «uno aquí».
- **Energía**, de 0 a 1, y su **nivel**: `low`, `mid`, `high`. Sale del
  volumen y del peso de los graves, normalizados contra los últimos ~30 s
  (para que funcione igual con la mesa de sonido a −20 dB que a 0), con
  histéresis y un mínimo de dos compases en cada nivel.
- **Eventos**: `drop` (la energía salta tras un hueco y vuelven los graves),
  `break` (los graves desaparecen más de un compás) y `silence` (nada durante
  N segundos).
- **Confianza**: lo regulares que vienen los beats. Por debajo de un umbral el
  piloto no cambia de tempo y sigue con el último bueno.

Tiene dos fuentes intercambiables: **audio** y **metrónomo interno con energía
manual** (un fader). La segunda es la que hace el piloto usable sin micrófono
y **comprobable en CI de forma determinista**.

### 2.3 La regla de cada función

```yaml
functions:
  - name: Persecución roja
    type: Chaser
    auto:
      role: look            # look | color | position | accent
      energy: [mid, high]   # CUÁNDO: niveles en los que puede sonar (omitido = todos)
      enter: phrase         # NORMA: frontera en la que puede entrar
                            #   bar | phrase | section | drop | break
      hold: {min: 8, max: 32}   # compases que se queda, mínimo y máximo
      weight: 2             # peso en el sorteo frente a las demás candidatas
      speed: 1              # multiplicador de tempo mientras suena: 0.5 | 1 | 2
```

- `section` es «cuando cambia el nivel de energía».
- Una función sin bloque `auto` no existe para el piloto. Es la regla de
  siempre: lo que no se menciona no se toca.
- `role` se **propone solo** mirando los canales (solo color → `color`, solo
  pan/tilt → `position`, lo demás → `look`), pero se guarda explícito: una
  escena de color que el diseñador quiere como look es decisión suya.

Y los ajustes globales del proyecto:

```yaml
autopilot:
  source: audio            # audio | internal
  beatsPerBar: 4
  barsPerPhrase: 8
  manualHold: 16           # compases que se respeta una pulsación del operador
  layers:
    look:     {enabled: true,  order: random}     # random | sequence
    color:    {enabled: true,  order: sequence}
    position: {enabled: true,  order: random}
    accent:   {enabled: false}
    tempo:    {enabled: true}
  silence: {after: 8, function: Ambiente}   # segundos sin música → qué dejar
```

### 2.4 Cómo decide

En cada frontera (beat → compás → frase, o evento), por cada capa activa y no
retenida por el operador:

1. ¿Toca cambiar? Sí, si lo que suena ya no encaja en el nivel de energía, si
   cumplió su `hold.max`, o si cumplió su `hold.min` y esta frontera es la de
   alguna candidata.
2. Candidatas: reglas de esa capa cuyo `energy` incluye el nivel actual y cuyo
   `enter` es esta frontera, menos la que suena.
3. Elige por `weight` (sorteo sin repetir la anterior) o en secuencia.
4. Dispara por `WidgetActions`. Si no hay candidata, no hace nada: quedarse
   como está es siempre una respuesta válida.

El **tempo**: con la fuente en audio, las funciones en Beats siguen solas. A
los speed dials se les escribe `60000 / BPM × speed`, solo en frontera de
compás, y solo si el BPM cambió más de un 2 % y lleva dos análisis estable —
un tempo que tiembla es peor que uno ligeramente atrasado.

---

## 3. Dónde se guarda

En una sección propia, `<OrchidLightsAuto>`, hermana de `<OrchidLightsLayout>`
y con su mismo mecanismo de secciones preservadas. Las reglas van por id de
función, que es como referencia todo el `.qxw`.

Por qué no en `<Function>`: lo escribe el motor, y un atributo nuevo ahí es
tocar el formato. QLC+ avisa de la sección desconocida y abre el show.

Tres cosas que esto obliga a hacer bien:

- **Borrar una función borra su regla.** `Doc` reparte el id libre más bajo,
  así que la siguiente función heredaría la regla de la borrada — la misma
  trampa que ya mordió con los fixtures y los faders. Engancha en
  `DocWriter::deleteFunction` (`docwriter.cpp:2367`).
- **Las reglas entran en el anillo de undo.** Hoy los scopes son Function,
  Fixture, Group, Palette, Console, Monitor y Channels; hace falta que deshacer
  un borrado devuelva también la regla.
- **Guardar desde QLC+ pierde las reglas**, igual que pierde el orden de la
  consola. No se pierde nada del show. El YAML de `orchidctl export` las
  lleva, así que es también la copia.

**El estado «armado» no se guarda.** Un daemon que al cargar un proyecto
empieza a mover luces solo es el mismo problema que uno que abre el micrófono
sin que nadie se lo pida.

---

## 4. API

Todo documentado en `docs/api/openapi.yaml` y regenerado; `openapi-smoke.sh`
lo compara campo a campo.

| Ruta | Qué | Tipo |
|---|---|---|
| `GET /api/v1/auto` | Ajustes + estado: armado, capas, fuente, BPM, beat/compás/frase, energía y nivel, qué suena en cada capa y cuántos compases le quedan, y por qué no hay audio si no lo hay | lectura |
| `PUT /api/v1/auto/settings` | Los ajustes globales, con la misma forma que devuelve el `GET` | **edición** (UndoGuard) |
| `PUT /api/v1/auto/state` | `{armed, layers: {color: false}, energy}` — armar, apagar capas, forzar la energía a mano | **operar**, no edita |
| `POST /api/v1/auto/next` | `{layer?}` — cambia ya, en el siguiente compás | operar |
| `POST /api/v1/auto/downbeat` | «el uno es ahora» | operar |
| `POST /api/v1/auto/suggest` | Propone `role` para las funciones sin regla. No escribe nada | lectura |
| `GET /functions`, `GET /functions/{id}` | Añaden `auto` cuando la función tiene regla | lectura |
| `PATCH /functions/{id}` | Acepta `auto`; `null` la quita. Simétrico con el `GET` | edición |
| `PUT /api/v1/beat` | Acepta `source: "audio"` | como hoy |

WebSocket: un mensaje `auto` al cambiar el estado y una vez por compás (no por
beat: el beat ya viaja en el suyo).

Autorización, repetida en cada handler: `state`, `next` y `downbeat` son
palancas de un show ya montado y entran en el rol **operar**; `settings` y las
reglas son construir.

---

## 5. Fases

Cada una se puede publicar sola y va en su PR.

### P0 — Medir antes de construir

- [x] Medir el detector con música de verdad: BPM detectado contra el real, y
      cuánto tarda en engancharse. Hecho con 35 temas pasados por la captura
      del motor desde un fichero (`orchid-earbench`), no por la entrada de
      línea: ver §8.1.
- [x] Comprobar tres dudas que el código no resuelve leyéndolo:
  - si `MasterTimer::beat` se emite con la fuente externa (de eso cuelgan
    `LiveFeed::onBeat` y el LED);
  - si la captura compartida aguanta que `AudioTriggers::selectInput` la
    cierre con el generador de beat conectado a ella;
  - qué hace el daemon al cargar un `.qxw` con `BeatType="Audio"` en una
    máquina sin entrada.
- [x] Poder ajustar los umbrales de energía sin poner música cada vez:
      `orchid-earbench` pasa un tema en dos segundos y sus umbrales se mueven
      con variables de entorno.

**Hecho cuando:** hay una tabla con los diez temas y una decisión sobre si el
detector vale tal cual. Si no engancha en menos de ~10 s o falla la octava en
más de dos temas, el plan sigue igual pero con «tap» como fuente principal.

### P1 — El oído

- [x] `server/src/musicclock.{h,cpp}`: beat, compás, frase, energía, nivel,
      eventos y confianza, con las dos fuentes.
- [x] `PUT /beat` con `source: "audio"`; `GET /auto` solo con la parte de
      estado musical; mensaje `auto` en el WebSocket.
- [x] La entrada de audio se abre al pedirla y se cierra al soltarla, con la
      misma razón visible que ya dan los disparadores de audio.
- [x] `server/test/auto-smoke.sh`: con el metrónomo interno a 120 y la energía
      a mano, el compás y la frase caen donde deben, contados desde fuera.
- [x] Test del medidor de energía: `server/test/ear-smoke.sh`, sobre un tema
      sintetizado en vez de espectros grabados (música de verdad no cabe en un
      repositorio).

**Hecho cuando:** el dock del tempo enseña el BPM de la música y la cuenta de
compás, y no se ha movido una sola luz.

### P2 — Las reglas

- [x] `server/src/autorules.{h,cpp}`: leer, escribir y validar
      `<OrchidLightsAuto>`.
- [x] `auto` en `GET`/`PATCH` de funciones; `PUT /auto/settings`.
- [x] Limpieza al borrar, undo, y `roundtrip-smoke.sh` con un proyecto que
      lleve la sección.
- [x] `POST /auto/suggest`.
- [x] En `mcp/src/spec/`: `auto` en `FunctionSpec`, `autopilot` en `ShowSpec`,
      exportar, validar, aplicar y `diff`. Aplicar dos veces no hace nada la
      segunda; `spec-smoke.sh` lo comprueba.

**Hecho cuando:** un show exportado, borrado y aplicado de nuevo vuelve con
sus reglas, y QLC+ 5.2.1 abre el `.qxw` sin perder nada suyo.

### P3 — El piloto

- [x] `server/src/autopilot.{h,cpp}`: las capas `look`, `color` y `position`
      y la decisión de §2.4, con un generador de azar con semilla para que los
      tests sean repetibles.
- [x] `PUT /auto/state`, `POST /auto/next`, `POST /auto/downbeat`.
- [x] **El operador gana**: `WidgetActions` avisa de cada pulsación que no
      viene del piloto y la capa queda retenida `manualHold` compases.
- [x] STOP ALL desarma. Con blackout el piloto sigue decidiendo por debajo,
      para que al quitarlo la sala esté donde toca.
- [x] Silencio: pasado `silence.after`, deja la función indicada y espera.
- [x] `auto-smoke.sh`: armado con metrónomo interno, tras N compases corre un
      look de los marcados y solo uno; subir la energía a `high` lo cambia en
      la frontera de frase y no antes; una pulsación manual lo retiene; STOP
      ALL lo desarma; el DMX se comprueba en `/universes/1/dmx`.

**Hecho cuando:** el show de ejemplo corre solo diez minutos con el metrónomo
interno sin quedarse nunca a oscuras ni con dos looks a la vez.

### P4 — Tempo y acentos

- [x] Capa `tempo`: speed dials al BPM detectado, con el filtro de §2.4 y el
      `speed` de la regla que suena.
- [x] Capa `accent`: flash de un compás en el *drop*.
- [x] Ancla del compás al *drop*.

**Hecho cuando:** con música de verdad, los cambios caen en el uno más veces
de las que no. Esto se mide a ojo y con las grabaciones de P0; no hay test que
lo demuestre, y se dice.

### P5 — La interfaz

- [x] **AUTO** en la barra del show, junto al tempo: un botón que se enciende
      armado. Al abrirlo, una hoja con las capas, la fuente, el medidor de
      energía, qué suena en cada capa y cuánto le queda, «Siguiente» y «Uno
      aquí». Con las reglas de F11: legible en el tema de pase y a 44 px.
- [x] En el editor de cada función, una sección «Automático» con la regla.
- [x] Una **tabla del piloto** en Funciones: filas las funciones, columnas
      `low / mid / high`, se marca tocando. Montar las reglas de cuarenta
      funciones una a una no lo hace nadie.
- [x] «Proponer»: aplica las sugerencias de rol de una vez, como un solo undo.
- [x] El rol operador ve y usa AUTO; no ve las reglas.
- [ ] `ui-smoke.sh`: armar, ver correr un look, pulsar un botón a mano y ver
      la capa retenida.

### P6 — Agentes y documentación

- [x] Herramienta MCP `orchid_auto` (estado, armar, capas, siguiente) y
      `orchidctl auto`.
- [x] `AGENTS.md`: una sección del piloto y la regla que no se ve —**armar no
      es una edición, las reglas sí**—; `docs/api/ejemplo-show.yaml` con
      reglas; README y ROADMAP.
- [x] Las instrucciones del asistente (F10) aprenden a marcar reglas: «pon los
      looks tranquilos para cuando baje la música».

---

## 6. Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| 1 | **El detector no sabe dónde está el «uno»**, así que un cambio «en la frase» puede caer a mitad de frase | Ancla en el *drop*, botón «Uno aquí», y `hold.min` para que un cambio a destiempo no encadene otro |
| 2 | **La energía se mide por volumen**, no por estructura musical: una balada fuerte es `high` | Normalización contra los últimos 30 s, histéresis, y el fader de energía manual que manda sobre la medida |
| 3 | **Sin entrada de audio** en la máquina del daemon (lo normal en un servidor) | Fuente interna + tap + energía a mano; el estado dice por qué no hay audio |
| 4 | **El piloto pelea con el operador** | Retención por capa tras cada pulsación manual, capas apagables, STOP ALL desarma |
| 5 | **Reglas huérfanas** por ids reutilizados | Limpieza en el borrado y test que borra y crea sobre el mismo id |
| 6 | **QLC+ borra la sección al guardar** | Documentado; el YAML es la copia. No afecta al show |
| 7 | **Cambios demasiado frecuentes** que cansan | `hold.min` por regla y un mínimo global de compases entre cambios de una misma capa |
| 8 | **El azar hace los tests frágiles** | Semilla fija en test y orden `sequence` disponible |

---

## 7. Decisiones abiertas

Cada una lleva la opción con la que el plan cuenta si nadie dice otra cosa.

1. **De dónde viene la música.** *Plan:* entrada de línea o micrófono de la
   máquina del daemon, que ya está soportada. MIDI clock y Ableton Link darían
   compás exacto con un DJ, pero son otra fase.
2. **Qué es un «color».** *Plan:* una escena de solo color lanzada como
   `override`, que es como ya funcionan las paletas de la consola. Las
   `QLCPalette` del motor quedan para después: hoy solo se aplican dentro de
   una escena.
3. **¿Se guarda «armado» con el proyecto?** *Plan:* no (§3).
4. **¿Hace falta botón en la consola?** *Plan:* no en esta fase; AUTO vive en
   la barra del show. Un widget de consola obligaría a inventar un tipo que
   QLC+ no conoce.
5. **Nombre.** *Plan:* «Piloto automático» en la interfaz, `auto` en la API.

---

## 8. Lo hecho, lo que cambió por el camino y lo pendiente

Ejecutado el 2026-11-13, de un tirón, en la rama `piloto-automatico`.

### 8.1 Lo que se midió en P0

Con `orchid-earbench` (`server/tools/earbench.cpp`): la captura del motor —su
ventana, sus bandas, su detector— con la tarjeta de sonido cambiada por la
entrada estándar, así que lo que imprime es lo que habría visto el daemon con
ese tema en su entrada. **35 temas, 126 minutos** (27 de house y 8 de hard
dance), más deprisa de lo que suenan. No son «diez temas por la entrada de
línea», que era lo planeado: es el mismo código con más música y sin sala.

| Qué | Medida | Qué se hizo con ello |
|---|---|---|
| BPM contra Mixxx | Coincide en los **5 de 5** que Mixxx tenía analizados (uno, 133 por 132) | El detector vale tal cual |
| Tiempo hasta el primer beat | Mediana **4,4 s**; el peor, 8,3 | El reloj gira al último tempo mientras tanto |
| Beats saltados | En **34 de 35** temas, mediana de 19 por tema | **Volante**: ver §8.2 |
| Silencios del detector | ≥ 5 s en 12 temas, ≥ 10 s en 5; el peor, **32,8 s** | Lo mismo |
| Estabilidad del BPM | Mediana 92 % de beats a ±2 de la mediana; **8 temas por debajo del 80 %** y 3 por debajo del 60 % (saltos al doble o a la mitad) | La capa de tempo solo sigue un tempo «asentado»: 3 de cada 4 de los últimos 16 beats de acuerdo |
| Rango dinámico | Una sección llena queda a < 4 dB del techo; un groove que no es el drop, de 4 a 10; un breakdown, a 12 o más (en graves, a menudo 20) | Los umbrales de `energymeter.h` |
| Reparto de niveles | **12 % bajo, 15 % medio, 73 % alto**; mediana de 12 cambios de nivel por tema (3,9 por minuto) antes de confirmar por compases, y 26 el que más | El reloj confirma un nivel dos compases y lo sostiene otros dos |
| *Drops* y bajones | Mediana de 3 y 3 por tema; 9 y 7 el que más | — |

El medidor de energía se rehízo dos veces, las dos midiendo:

1. La primera fórmula —volumen por presencia de graves, con 10 dB de rango—
   daba, en los temas duros, más de cien cambios de nivel por tema: su rango
   dinámico es mayor y casi todo caía en «bajo». Pasó a ser **el menor de
   volumen y graves contra sus techos, con 15 dB de rango**. Los agudos se
   probaron como tercera medida y no distinguen nada: en un breakdown con pads
   siguen arriba.
2. La segunda la destapó `ear-smoke.sh`, con un tema sintético: un bombo a
   negras y nada debajo leía **«bajo» el minuto entero**. El medidor promediaba
   en decibelios, y los cuatro décimos de silencio entre bombo y bombo —cien dB
   abajo— ganaban al bombo. En la música de verdad lo tapaba un bajo que nunca
   calla del todo. Ahora se promedian magnitudes y se pasa a decibelios
   después; con ello los cambios de nivel por tema en los temas duros bajaron
   de unos 60 a unos 15, y el reparto pasó de 24/16/60 a 12/15/73, que es lo
   que es esta música: casi siempre llena.

Y una decisión que no sale de medir: los techos arrancan **4,5 dB por encima**
de los primeros seis segundos. Lo que abre un set se da por hecho que tiene
algo más fuerte detrás, así que lee «medio» hasta que eso llega o pasa medio
minuto sin que llegue. Llamar «alto» a toda intro era peor.

Las tres dudas, resueltas leyendo el código y con un daemon de verdad:

1. **`MasterTimer::beat` no se emite con fuente externa.** El LED del tempo se
   habría quedado quieto con el audio. El feed escucha ahora al reloj musical,
   que cuenta el beat de `InputOutputMap`, el de cualquier fuente.
2. **La captura compartida no aguantaba.** `AudioTriggers` destruía la captura
   de `Doc` al apagar su último widget, y el generador de beat del motor guarda
   un puntero crudo a ella. Además un frame no va dirigido a nadie: quien pidió
   16 bandas recibía también las 4 del generador. De ahí `AudioInput` (§8.2).
3. **Un `.qxw` con `BeatType="Audio"` en una máquina sin entrada** deja el
   pulso externo y sin beats. El reloj dice que no oye y por qué; y
   `PUT /beat {"source": "audio"}` se rechaza con 400 en esa máquina en vez de
   aceptarse.

### 8.2 Lo que no estaba en el plan y hubo que hacer

- **`AudioInput` (`server/src/audioinput.*`)**: el micrófono se abre y se
  cierra en un solo sitio, contando quién lo quiere —disparadores, reloj y
  generador del motor—; los frames se copian en el hilo de la captura y se
  reparten por valor; y se suelta antes de que `Doc` olvide la captura al
  cargar otro proyecto. Los disparadores de audio pasan por él.
- **El volante.** Con la fuente en audio, si pasa beat y medio sin beat y no
  hay silencio, el reloj lo pone al último tempo por la misma entrada del motor
  que usa un beat detectado. Un beat real lo recoloca.
- **`ORCHID_NO_AUDIO_INPUT=1`**: el daemon se comporta como una máquina sin
  entrada. Es como corren las pruebas — una que escucha la sala donde se
  ejecuta pasa o falla según quién hablase.
- **Al armar actúa en el primer beat**, no en el primer compás: dos segundos
  mirando el rig tras pulsar AUTO se leen como un botón que no hizo nada.
- **Las reglas viajan en el undo con su función**, no en un scope propio: la
  instantánea de una función lleva su regla detrás, así que deshacer un borrado
  devuelve las dos cosas con un solo undo, y deshacer solo una regla no para la
  función.
- **Las reglas son un modelo, no texto preservado.** El undo de la consola
  cambia las secciones preservadas en bloque, y unas reglas guardadas entre
  ellas volverían atrás al deshacer un widget.

### 8.3 Lo que cambió respecto al plan

| El plan decía | Se hizo | Por qué |
|---|---|---|
| `auto` en `GET`/`PATCH` de funciones | `PUT` y `DELETE /api/v1/auto/rules/{id}`, y todo en `GET /api/v1/auto` | La lista de funciones se emite por WebSocket a cada cambio de estado; llevar las reglas en ella era pagarlas en cada beat. En el documento YAML sí van en la función, que es donde se leen |
| `POST /auto/suggest` | `GET` | No escribe nada |
| `autopilot.source: audio \| internal` | El pulso es `PUT /api/v1/beat`, que ya existía | Es del proyecto y se guarda en el formato de QLC+ (`BeatType="Audio"`); dos sitios para lo mismo era uno de más |
| Los ids se reutilizan al borrar | Solo **tras recargar** el proyecto | `Doc` reparte ids crecientes dentro de una sesión. La trampa de la regla huérfana es real igualmente —un guardado y una carga bastan—, y la prueba la reproduce así |
| Blackout: «el piloto sigue decidiendo» | Sigue, sin código para ello | No hacía falta ninguno |
| `ui-smoke.sh` del piloto | No hecho | Ver §8.4 |

### 8.4 Lo pendiente

- [ ] **Una noche con música por la entrada de línea.** El detector y el
  medidor están medidos con grabaciones; el daemon, con el micrófono del
  portátil en una sala en silencio (la captura abre, cierra y sobrevive a
  cargar otro proyecto, y en silencio no inventa beats). Lo que **no** se ha
  visto es la cadena entera con música entrando: el volante cogiendo y
  soltando el pulso, el nivel cambiando en línea de compás y el *drop*
  recolocando el uno. Es P4 «a ojo», y sigue siendo a ojo.
- [ ] **Si el drop cae en el uno, con música de verdad.** En el tema sintético
  el *drop* se nota 0,1 s después del golpe, antes del beat siguiente, que por
  eso el reloj cuenta como el segundo del compás. Contra temas con el uno
  marcado a mano no se ha medido.
- [ ] `ui-smoke.sh`: armar, ver correr un look y pulsar a mano en un Chrome de
  verdad. La interfaz se comprobó a mano en Chrome contra un daemon, y tiene
  24 tests de componente; la prueba automática de punta a punta no está.
- [ ] El panel del piloto en un móvil, y en el tema de pase.
- [ ] Inglés para las cadenas del piloto (`web/src/i18n.ts`).
- [ ] MIDI clock y Ableton Link como fuente (decisión 1).
- [ ] Las `QLCPalette` del motor como colores (decisión 2).

### 8.5 Las pruebas

| Prueba | Qué cubre |
|---|---|
| `server/test/auto-smoke.sh` | El piloto entero contra un daemon: reglas rechazadas y por defecto, ida y vuelta de `GET`/`PUT`, sin armar no se mueve nada, un look y solo uno, la energía cambia lo que suena, el operador gana su capa y solo la suya, `next`, capas apagadas, STOP ALL desarma, undo y redo, guardar y cargar, y la regla huérfana |
| `server/test/spec-smoke.sh` | Las reglas y los ajustes de un proyecto exportado llegan enteros a una mesa vacía, por nombre, y vuelven con un solo undo y un solo redo |
| `server/test/ear-smoke.sh` | El detector y el medidor sobre sesenta segundos sintetizados, con respuesta conocida: 128 BPM, la intro lee «medio», el breakdown «bajo» y el drop «alto», y el bajón y el drop se notan cuando ocurren |
| `server/test/openapi-smoke.sh` | Las 8 operaciones nuevas, campo a campo y tipo a tipo |
| `mcp/test/spec.test.ts` | 9 casos: reglas cortas, exportación sin valores por defecto, idempotencia, `auto: null`, `--prune`, rechazo entero y un daemon sin piloto |
| `web/src/piloto.test.tsx` | 22 casos: el dock, la regla en el editor y la tabla |
| El resto de `server/test/*-smoke.sh` | Sin regresiones: las 41 que corre la CI pasan |
