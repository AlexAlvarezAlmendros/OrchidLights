# F13 — Guías de estilo: criterio configurable para montar y diseñar

> Fecha: 2026-11-17. Estado: **plan, sin código**. Rama de partida:
> `piloto-automatico` @ `bc6405476`.
> Alcance: `mcp/` (documento, guías, generadores y revisor), `web/` (asistente,
> editor de la guía y revisión), `server/` (guardar la guía) y `docs/`. **No se
> tocan** `engine/`, `plugins/` ni lo que QLC+ entiende del `.qxw`; los huecos
> del motor van en §7 como decisión abierta.
> Las reglas, con su fuente y su página, están en [`F13-reglas/`](F13-reglas/).

---

## 0. En una frase

Una **guía de estilo** es un documento que dice cómo monta y cómo diseña
OrchidLights para un tipo de trabajo —una boda, un club, un concierto de rock,
un DJ en una sala—: qué grupos, posiciones, colores y consola prepara, y con
qué medidas hace las escenas, los EFX, los chasers y las matrices. La leen el
asistente y el piloto, la aplican generadores escritos en código, la comprueba
un revisor, y cada proyecto elige una y la ajusta.

Hoy el asistente no recibe ningún criterio de diseño. `web/src/instrucciones.ts`
explica el formato y las reglas que no dan error, y de los EFX y las matrices
dice literalmente «usa `ver` sobre una que ya haya para copiar su forma». Lo
que monta funciona, pero no tiene gusto: un círculo con todas las cabezas en
fase, chasers en milisegundos que no siguen la música, colores al 255 sin
compensar el brillo.

Cuatro principios, y de ellos cuelga el resto:

1. **El gusto que se puede medir lo pone el código, no el prompt.** Repartir un
   efecto en 360/n grados, un chaser en Beats, un estrobo por debajo de tres
   destellos por segundo, una paleta sin canal de dimmer: eso lo calculan
   generadores y lo comprueba un revisor. El modelo decide la intención —qué
   look, para qué momento, con qué carácter— y el código pone los números. Es
   la misma idea de F10: la calidad del modelo no sostiene la seguridad, y
   tampoco el gusto.
2. **Lo que es cuestión de gusto no se fija.** Cada regla tiene un valor por
   defecto y un mando. Las guías se heredan: base, estilo y proyecto.
3. **Cada regla dice de dónde sale.** Las reglas de [`F13-reglas/`](F13-reglas/)
   citan documento y página. Una guía se puede discutir porque se explica.
4. **Estructura y variedad, no recetas.** Dos estudios lo midieron: un diseño
   de reglas fijas «género → patrón» puntúa 2,67 sobre 7 frente al 4,51 de una
   persona (Zhao et al., 2025), y en otro las reglas puntúan como el azar
   (AuraLuxMuse, 2026). La guía da el esqueleto y los límites; la variedad sale
   de los generadores y la intención del modelo y de quien diseña.

---

## 1. Qué hay en lo encontrado y para qué sirve

La biblioteca de consulta (`~/Documentos/Biblioteca-Iluminacion`, 809 PDF) y
su selección para este trabajo (`IA-OrchidLights`, 277 PDF) se leyeron por
bloques. De cada bloque salieron reglas concretas con su fuente. El resultado:

| Bloque | Documentos | Reglas | Utilidad | Qué da | Dónde se usa |
|---|---:|---:|---|---|---|
| Cabezas móviles y efectos | 31 | 52 | **Alta** | Cómo se reparte un efecto entre focos (fase, alas, bloques, cada k, aleatorio repetible), curvas de abanico, juego de posiciones, velocidades frente al tempo, qué hace cada tipo de foco | Generadores de EFX, de posiciones y de grupos; revisor de movimiento |
| Diseño de la mesa | 40 | 78 | **Alta** | Grupos con varias versiones de orden, paletas por familia y con su color, intensidad aparte del contenido, masters de tamaño y velocidad, golpes de emergencia, lo esencial nunca cambia de página | Generador de consola; revisor de consola |
| Música, tempo y DJ | 49 | 51 | **Alta** | Un look por tipo de sección, la subida, el drop, el breakdown, chasers en beats, ×2 y ÷2, bancos de color, el reloj del DJ, límites de estrobo; seis patentes de luz a partir de música | Piloto; generador de chasers; plantilla de consola DJ |
| Giras (99 reportajes) | 103 | 112 | **Alta** para el gusto del show | Revelar el rig por capas, guardar el golpe grande, un grupo protagonista y otro de acento por canción, no repetir looks, un color dominante por canción, colores vetados, key de cada músico; siete presets por género | Guías por estilo; asistente |
| Tesis en español | 15 | 62 | **Alta** | Una canción programada sección a sección, rigs de referencia por contexto (plaza, festival, electrónica en recinto singular, acústico), color y emoción medidos en un concierto | Plantillas de rig; esqueleto de cues; tabla de color |
| Color, cámara y fundamentos | 39 | 60 | **Media-alta** | Brillo percibido por color, blancos con el emisor W, pieles, mireds, deriva térmica; flicker en cámara; ángulos y key/contra/relleno | Generador de paletas; revisor de color y de cámara |
| El motor | código | — | **Imprescindible** | Qué se puede expresar de verdad, con `ruta:línea` ([`00-motor.md`](F13-reglas/00-motor.md)) | §6: lo que el documento tiene que poder decir antes |

**Lo que no sirve para esto**, aunque esté en la biblioteca: los manuales
básicos de DMX, DALI y redes, las normas eléctricas y de rigging, los manuales
de cada foco salvo para saber qué hacen sus canales, y la historia del teatro.
Siguen siendo útiles para montar; no dan gusto.

**Lo que falta en las fuentes:** bodas y eventos corporativos (casi todo está
en blogs, no en PDF), así que sus reglas son inferencias de los fundamentos y
de cámara, marcadas con solidez baja; y guías de busking de las marcas (MA,
ChamSys, Avolites, Hog y Obsidian solo las tienen en ayuda web o vídeo).

**Solidez del conjunto:** 415 reglas. 229 tienen solidez alta (varias fuentes
coinciden, o lo dice el fabricante o una norma), 176 media (una fuente experta)
y 10 baja (inferidas, y lo dicen). Un matiz: cinco de los reportajes de giras
(cuatro Super Bowl y Eurovision 2009) son del mismo diseñador, así que su
acuerdo no cuenta como confirmación independiente.

---

## 2. Lo que dicen las fuentes y cambia el resultado

Las quince ideas que más mueven lo que se construye. Cada una remite a sus
reglas.

1. **Un efecto parece profesional por cómo se reparte.** Fase uniforme de
   360/n por defecto en movimiento y color, 0 en golpes de intensidad; alas en
   espejo desde el centro; bloques de vecinos con la misma fase; repetir el
   ciclo cada k focos; aleatorio, pero repetible. *R-EFX-04 a 10, R-MESA-02 y
   03.*
2. **Las posiciones son paletas con el nombre de su destino**, calculadas desde
   el plano: público, cruce, abanico, vertical, cenital, cantante, DJ, pista,
   cúpula, cortina. Primero el tilt y luego el pan, sin «flips». *R-MOV-01 a 04,
   R-MUS-29, R-TES-47.*
3. **El movimiento es lento respecto al tempo; el color y la intensidad, no.**
   Unos 20 BPM para un efecto de posición, relativo encima de una posición y de
   tamaño moderado, recortado en los focos de los bordes. *R-EFX-01, 02 y 15.*
4. **Todo se cuenta en beats y compases.** Chasers en Beats, un paso por beat;
   la energía cambia la división (½, 1, 2), no los milisegundos; ×2 y ÷2
   siempre a mano; los cambios caen en el downbeat de un periodo de 4 u 8
   compases. *R-MUS-01 a 03, 11, 15 y 16.*
5. **La estructura de la canción manda.** Un look por tipo de sección,
   reutilizado en las secciones repetidas; si una sección se repite, se repiten
   las posiciones y cambia solo el color; el último estribillo es el más
   luminoso. *R-MUS-04, R-TES-11 a 17, R-GIRA-10.*
6. **La subida, el drop y el breakdown tienen su gramática.** En la subida el
   brillo sube con el riser y el redoble acelera el parpadeo; antes del golpe se
   vacía la escena; en el drop cambia todo a la vez en el uno, sin fundido; en el
   breakdown baja, se alarga y se aquieta. *R-MUS-05 a 09, R-TES-13.*
7. **El show tiene un arco.** El rig se revela por capas y no se enseña entero
   en las primeras canciones; el golpe más grande se guarda para el final; hay
   focos y efectos reservados para una sola canción; lo ya usado se deja
   enfriar. Es lo que más diseñadores repiten, más de diez. *R-GIRA-01 a 07,
   R-GIRB-01 a 09, R-TES-24.*
8. **Cada canción es una idea:** un grupo protagonista y otro de acento, una
   geometría de haces por look, un color dominante más blanco, y dos canciones
   seguidas nunca con la misma paleta. *R-GIRA-04, 14 y 18, R-GIRB-11 a 16,
   R-TES-28.*
9. **Las personas primero.** El key del protagonista es una capa aparte y
   protegida, fuera del piloto y del blackout, lateral o a ¾, con una
   temperatura fija y fiel, y sube cuanto más brillante es el fondo; contraluz
   siempre; caras nunca en verde saturado; tintes delante y saturados detrás y
   de lado. *R-GIRA-25 a 28, R-GIRB-20 a 23, R-DJ-09, R-COL-01 y 11, R-TES-34 y
   52.*
10. **El tono del color no codifica la emoción de forma fiable; el brillo, la
    saturación y la velocidad sí.** Con humo y en directo, colores puros.
    *R-MUS-23 y 24, R-TES-29 a 32.*
11. **Lo que se ve no es lo que se mide.** Un color saturado parece más
    brillante de lo que mide; el azul profundo rinde más de lo que mide y el
    rojo profundo menos; los blancos de un RGBW salen con el emisor blanco, no
    con RGB al 255. *R-COL-05 a 09 y 24.*
12. **El estrobo, con medida:** como mucho tres destellos por segundo salvo que
    se pida, solo en los picos, a tempo desde la mesa y no desde el canal del
    foco; el «falso estrobo» dinamiza sin cansar. *R-MUS-30, R-EFX-32 y 33,
    R-TES-50, R-GIRA-15.*
13. **La mesa se monta antes que los looks:** un grupo por sistema con sus
    versiones de orden; paletas por familia con su color en el botón; un fader
    de intensidad por sistema, aparte del contenido; masters de tamaño y
    velocidad por familia; golpes de emergencia; lo esencial no cambia de
    página; la paleta va encima de lo que corre. *R-MESA-01 a 27.*
14. **Guion para lo clave, piloto para el resto.** Con click o pistas, timecode;
    con banda en directo, mixto; sin click, busking. Los momentos que importan
    van con su función; lo demás, al piloto o a una biblioteca de looks en la
    que **cada look funciona venga de donde venga**. El operador manda y un
    botón le devuelve la capa. *R-DJ-01 a 03, R-TES-58, R-GIRA-36, R-GIRB-49 a
    52.*
15. **Con cámara, menos nivel y blancos iguales.** Los eventos se graban: nivel
    contenido, blancos igualados entre modelos, cuidado con el PWM y los
    estrobos. *R-GIRA-43, R-COL-12 y 13, y las reglas `CAM`.*

---

## 3. Por qué guías y no afinar el modelo

Afinar (*fine-tuning*) es reentrenar un modelo con ejemplos para cambiar cómo
responde. Aquí no es la herramienta, por cuatro razones:

- **El asistente no tiene un solo modelo.** Habla con Anthropic, con los
  compatibles con OpenAI y con modelos locales (Ollama, LM Studio). Afinar ata
  el gusto a un modelo concreto y a un proveedor; cuando ese modelo se retira,
  el gusto se va con él.
- **No hay datos para afinar.** Haría falta un conjunto grande de proyectos
  bien hechos y revisados; lo que hay son reglas.
- **El gusto tiene que cambiar por proyecto y sin reentrenar.** Una boda y un
  club piden cosas opuestas, y quien diseña tiene que poder mover un mando.
- **Lo medible no debe depender del modelo** (§0, principio 1).

Lo que sí se hace, de más barato a más caro:

1. **La guía en el contexto**, en un bloque propio que el proveedor cachea y
   que solo cambia al cambiar de guía (§5.1).
2. **Ejemplos** de documentos bien hechos: un look con su reparto, un chaser a
   tempo, una consola de busking.
3. **Generadores** que ponen los números (§5.2).
4. **Un revisor** que avisa de lo que se aparta de la guía (§5.3).
5. **Medir** con un conjunto fijo de pedidos (§8, fase G7).

Si algún día se quiere afinar un modelo local, el material sale de aquí: las
propuestas aceptadas y descartadas que guardará F10.3 son pares de preferencia.

---

## 4. El modelo: qué es una guía

Una guía es un documento YAML con las mismas convenciones que el documento del
proyecto: claves en inglés, nombres por nombre y nunca por id, y parcial (lo
que no dice lo hereda).

```yaml
style: 1
name: Club / electrónica
extends: base                 # base → estilo → proyecto
context: electronica-club     # concierto-rock | concierto-pop | urbano |
                              # electronica-club | dj-fiesta | boda |
                              # corporativo | acustico | teatro

rig:
  groupOrders: [left-right, center-out, odd-even, mirror, random]
  numbering: hundreds-by-type          # R-TES-01

positions:
  set: [audience, cross, fan45, up, center, stage, dj, floor]
  darkMove: {low: true, mid: true, high: false}   # R-MOV-10

color:
  bank: club                    # familia por defecto (R-MUS-25)
  faces: {maxSaturation: 0.3, banned: [green]}    # R-COL-11
  dominantPerLook: true         # R-GIRA-18
  compensateBrightness: true    # R-COL-06 a 08
  whitesFromWhiteEmitter: true  # R-COL-05
  banned: []                    # colores vetados del proyecto (R-GIRA-21)

effects:
  spread: {position: 360, color: 360, intensity: 0}   # R-EFX-04
  maxSize: {low: 25, mid: 40, high: 70}               # % del rango
  positionCycleBars: {low: 4, mid: 2, high: 1}        # R-EFX-01
  relativeOnPosition: true                            # R-EFX-02

chasers:
  tempo: beats                                 # R-MUS-11
  stepsPerBeat: {low: 0.25, mid: 0.5, high: 1}
  colorChange: {low: fade, mid: fade, high: cut}   # R-EFX-18

strobe:
  maxFlashesPerSecond: 3      # R-MUS-30
  energy: [high]
  fakeStrobe: true            # R-TES-50

transitions:
  betweenLooks: {low: 4, mid: 1, high: 0}      # beats
  drop: cut                                     # R-MUS-08

autopilot:                    # se vuelca en `autopilot` y en las reglas
  hold: {look: {min: 8, max: 32}, color: {min: 4, max: 16}}
  maxChangesPerPhrase: 2      # R-MUS-33
  minimumBackground: 0.1      # R-DJ-08

console:
  template: busking-dj        # §5.2

camera: {enabled: false}

checks:                       # severidad de cada comprobación del revisor
  R-EFX-04: warning
  R-COL-11: error
  R-MUS-30: error
```

**Dónde vive:**

| Qué | Dónde | Por qué |
|---|---|---|
| Guías que vienen con la app | `mcp/src/styles/*.yaml` | Viajan con el MCP, el CLI y la web, que ya importa `@orchid/mcp`. El mismo código las lee en el navegador y en la shell |
| Guías propias | `~/.orchidlights/styles/*.yaml`, por `GET`/`PUT /api/v1/styles` | Como `devices.json`: del usuario y no del proyecto |
| La guía del proyecto | Sección propia del `.qxw`, `<OrchidLightsStyle>`: el nombre de la guía y lo que cambia | El precedente es `<OrchidLightsAuto>` (`server/src/autorules.h:33`). QLC+ la ignora y abre bien |
| En el documento | Sección `style:` en `ShowSpec` | Exportar, aplicar y `diff`, como `autopilot:` |

El daemon **guarda** la guía; **no la interpreta**. La resuelve el código de
TypeScript (`mcp/src/styles/`), que es donde viven el documento, los
generadores y el revisor. El piloto, que es C++, recibe lo suyo ya traducido a
`autopilot:` y a las reglas de cada función.

**Estilos de serie**, sacados de los presets por género de las giras
(R-GIRA-44 a 50), de las plantillas de las tesis (R-TES-06 a 10) y de las
reglas de DJ:

| Estilo | De dónde sale |
|---|---|
| `base` | Lo que vale siempre: reparto, beats, caras, estrobo, consola |
| `rock` | R-GIRA-44: estadio, contraluz heroica, blancos, golpes de grupo |
| `metal-teatral` | R-GIRA-45 |
| `pop` | R-GIRA-47: coreografía, key fiel, transiciones encadenadas |
| `urbano` | R-GIRA-48: hip-hop, R&B y reguetón |
| `electronica-club` | R-GIRA-49, R-TES-08, R-MUS: oscuridad, picos fríos, drop |
| `dj-fiesta` | R-DJ: pads de mood y banco, fondo mínimo, nada de cegadoras sin pedirlo |
| `boda` | Fundamentos y cámara (solidez baja): las fases de la noche, primer baile y discursos para la sala y para la cámara (R-BAS-21 y 22), pieles cálidas, sin estrobo |
| `corporativo` | Fundamentos y cámara (solidez baja): ponente con key fijo, cambios lentos |
| `acustico` | R-GIRA-50, R-TES-10: luz fija y cálida, el artista lo más brillante |
| `teatro` | Lo complementario: áreas, ángulos, cues |

---

## 5. Quién usa la guía

### 5.1 El asistente

- **Un segundo bloque cacheado.** Las instrucciones fijas de
  `web/src/instrucciones.ts` siguen idénticas byte a byte. La guía activa va en
  un bloque aparte, resumida a lo que pesa en las decisiones, que solo cambia
  al cambiar de guía. Así la caché del prefijo no se rompe en cada turno.
- **Instrucciones de criterio general**, estables y cortas, añadidas a las
  fijas: piensa por intención (qué momento, qué carácter), deja los números a
  `generar`, revisa antes de aplicar.
- **Tres herramientas nuevas:**
  - `ver_guia`: la guía activa entera, o una sección.
  - `generar`: pide al código un trozo de documento: posiciones, paletas, un
    EFX repartido, un chaser a tempo, una matriz por capas, una consola, el
    esqueleto de una canción. Devuelve un documento parcial que pasa por
    `proponer` y `aplicar` como cualquier otro. **No hay un camino de escritura
    nuevo.**
  - `revisar`: lo que se aparta de la guía en el proyecto o en una propuesta.
- **Al empezar un montaje, la guía se elige** (o se pregunta): «¿es una boda,
  un club, un concierto?». Cambiarla después es una edición más.

### 5.2 Los generadores

Código determinista en `mcp/src/styles/` que lee la guía y el proyecto (focos,
modos, posiciones en el plano, orientación) y devuelve un documento parcial.
Cada uno remite a sus reglas:

| Generador | Qué hace | Reglas |
|---|---|---|
| Grupos | Un grupo por sistema y sus versiones de orden: izquierda-derecha, centro-fuera, impares y pares, espejo, aleatorio con semilla, por truss; rejilla para las matrices | R-MESA-01 a 04, R-MOV-08, R-EFX-28 |
| Posiciones | Pan y tilt de cada foco para cada destino del juego (público, cruce, abanico, vertical, cenital, cantante…), desde su sitio en el plano y su `invertTilt`, sin «flips» | R-MOV-01 a 04, R-TES-47 |
| Abanico | Reparte un valor entre focos con una curva (línea, espejo, alas, flecha, al centro) | R-MOV-05 y 06, R-MESA-03 |
| Paletas de color | El banco de la guía para cada foco: blancos con el emisor W, brillo compensado por color, saturación según sea cara o efecto | R-COL-*, R-MUS-25, R-MESA-08 y 09 |
| EFX | Forma, tamaño por energía, ciclo en compases y **reparto por cabeza** (uniforme, ola, cada k, bloques, alas, aleatorio) escrito como desfase explícito | R-EFX-01 a 17 |
| Chasers | En Beats, con pasos por beat según la energía, corte o fundido según el canal | R-MUS-11 y 12, R-EFX-18 a 21 |
| Matrices | Capas fondo, figura y máscara con la paleta del banco | R-EFX-28 a 30 |
| Consola | Plantillas `busking-banda`, `busking-dj`, `cancion` y `solo-disparar`: marcos por capa con su color, solo frames de looks y paletas dentro, faders de intensidad por sistema, masters de velocidad y tamaño, golpes de emergencia, tap con ×2 y ÷2 | R-MESA-*, R-DJ-03 y 15, R-TES-56 |
| Esqueleto de canción | A partir de las secciones (intro, estrofa, pre, estribillo, puente, final): un look por tipo de sección, el vacío antes del golpe, el último estribillo más luminoso, como cue list o como reglas del piloto | R-TES-11 a 20, R-MUS-04, R-GIRA-41 |

La variedad sale de aquí: aleatorio con semilla, rotar lo que se usa y dejar
enfriar lo ya usado (R-GIRA-06). Un generador nunca devuelve siempre lo mismo
para el mismo pedido salvo que la semilla se fije.

### 5.3 El revisor

Comprueba un proyecto, o una propuesta antes de aplicarla, contra la guía.
Devuelve una lista con severidad (aviso o error), la regla y su fuente. **Avisa,
no impone**: solo es error lo que toca la seguridad (estrobo, haces a los ojos)
o lo que la guía marca así. Las primeras comprobaciones, todas medibles sin
mirar la sala:

| Comprobación | Reglas |
|---|---|
| EFX de más de cuatro cabezas con todas en fase | R-EFX-04 |
| Chaser rítmico en Time en vez de Beats | R-MUS-11 |
| Chaser con tiempos por paso que el motor no va a respetar (`durationMode: common`, duración 0) | §6, punto 1 |
| Estrobo o chaser por encima del límite de destellos al BPM previsto | R-MUS-30, R-EFX-32 |
| Paleta de color con canales de dimmer, pan o tilt | AGENTS.md, R-MUS-27 |
| Canales de servicio (reset, lámpara) dentro de una función | R-MOV-15 |
| Blanco hecho con RGB al 255 en un foco con emisor W | R-COL-05 |
| Verde o azul saturado en un grupo marcado como caras | R-COL-11, R-TES-34 |
| Velocidad angular pedida mayor que la del foco al BPM máximo | R-MOV-12 |
| Cambio de posición con el dimmer encendido en un golpe | R-MOV-10, R-TES-23 |
| Beams sin máquina de humo en el rig | R-TES-51 |
| Consola sin tap, sin blackout o con lo esencial en otra página | R-MESA-17, 27 y 30 |
| Looks que solo se distinguen por el color | R-TES-37 |
| Funciones del piloto sin variantes por energía | R-MUS-22 |
| La luz de las caras (key) dentro de una regla del piloto o de un look de efecto | R-GIRB-20, R-DJ-09 |
| Un look que deja canales sin fijar y depende de lo que corría antes | R-GIRB-52, R-BAS-15 |

Corre en el asistente (`revisar`), en la interfaz (un panel «Revisión» en
Funciones y en la consola) y en CI sobre `docs/api/ejemplo-show.yaml`.

### 5.4 El piloto

La guía da los valores por defecto de las reglas por rol y por energía, y los
límites del show: estrobo, cambios por frase y fondo mínimo. Lo que el modelo
de F12 todavía no puede expresar va en la fase G6, después de la prueba con
música de verdad que F12 tiene pendiente:

- **tipo de sección** (intro, estrofa, estribillo, puente, final), subida y
  fill, como los distingue el modo LIGHTING de rekordbox;
- **banco de color** por tema o por set;
- **intensidad como capa**, que siga a la energía;
- **fases del show**: abrir con parte del rig y revelar el resto, reservar el
  golpe grande y limitar cuántas veces se repite una función (R-GIRA-01 a 07,
  R-GIRB-01 a 03). Hoy el piloto sortea entre todo lo que tiene regla desde el
  primer compás.

### 5.5 La interfaz

- **Al crear o abrir un proyecto**, un selector de guía.
- **Un editor de la guía**: cada mando con su valor, si es heredado o cambiado,
  y «restablecer». Sin YAML a la vista.
- **El panel de revisión**, con un toque para ir a lo señalado.

---

## 6. Lo que el documento tiene que poder decir antes

El asistente solo escribe por el documento (`web/src/herramientas.ts:9-11`),
así que lo que el documento no escribe no existe para él. El mapa del motor
([`00-motor.md`](F13-reglas/00-motor.md), §7) encontró 32 huecos. Estos son
los que bloquean el gusto y se arreglan en `mcp/` y `server/`, sin tocar el
motor:

1. ~~**Los chasers no respetan sus tiempos por paso.**~~ **Arreglado
   (2026-11-17).** Un chaser con dos pasos de 2 s aplicado desde el documento
   quedaba en `durationMode: common` con `duration: 0` (`engine/src/chaser.cpp:49-51`)
   y al arrancarlo alternaba los pasos en menos de un segundo. Le pasaba al
   ejemplo de `web/src/instrucciones.ts` y al de `docs/api/ejemplo-show.yaml`.
   Ahora `apply` pone `perstep` en lo que fijan los pasos cuando el documento
   no dice el modo ni el tiempo común (`impliedSpeedModes` en
   `mcp/src/spec/apply.ts`), y aplica la `duration` y la `note` de cada paso.
   Lo comprueban cinco tests en `mcp/test/spec.test.ts` y tres en
   `server/test/spec-client.mjs`, uno de ellos con la mesa corriendo. Por REST
   el modo sigue siendo cosa de quien llama, como en QLC+; `AGENTS.md` lo
   avisa.
2. **EFX:** ~~el desfase, el sentido y el modo (Position, Dimmer, RGB) de cada
   cabeza, el índice de cabeza en focos de varias y `propagation` por sí
   solo~~ **arreglado (2026-11-17)**:
   - El PUT del cuerpo acepta `heads`, la misma forma que devuelve el GET: la
     lista entera y ordenada, con foco, cabeza, desfase, sentido y modo.
   - El daemon lo valida entero antes de tocar nada. Rechaza una cabeza que el
     foco no tiene, una repetida (el motor la reordenaría, y el orden es la
     propagación) y un modo que esa cabeza no puede hacer, que antes se
     aceptaba sin avisar y daba una cabeza que no dibuja nada.
   - Los `offsets` se aplican después de rehacer la lista, no antes.
   - El documento escribe `heads`, compara la geometría solo en las claves que
     dice, y aplica `propagation` aunque no cambie nada más.
   - Lo comprueban seis tests en `mcp/test/spec.test.ts` y tres en
     `spec-smoke.sh`. Uno mira el DMX: dos escáneres desfasados 180° van en
     espejo. Los 5 EFX del Sample vuelven con sus 13 cabezas al revés, que
     antes se perdían.

   El modo relativo y `DimmerControl` se arreglaron después (2026-11-18): el
   GET los devuelve, el PUT acepta los dos y el documento los aplica.
3. ~~**Matrices:** la rejilla (`cells`), `controlMode`, `blendMode` y las
   propiedades del script se exportan y no se aplican~~ **arreglado
   (2026-11-18)**, junto con cuatro fallos que salieron por el camino:
   - El documento aplica la mezcla, el modo de control y las propiedades de una
     matriz. Compara los colores hueco a hueco y sin mayúsculas: antes, un
     documento con menos colores de los que acepta el script se veía distinto
     en cada pasada.
   - El daemon valida las propiedades contra las que declara el script. Antes
     se aceptaba cualquier nombre o valor, como `orientation: Diagonal`, que
     se guardaba y no hacía nada.
   - El documento aplica las celdas de un grupo, y las valida: dentro de la
     rejilla, sin celdas ni cabezas repetidas, y de acuerdo con `fixtures`.
   - **Al crear un grupo, el daemon ponía un foco por columna**, y el motor
     tendía sus cabezas desde ahí: con barras de varias cabezas, la segunda
     barra empezaba encima de la primera y se perdían cabezas. Ahora cada
     cabeza tiene su celda, al crear y al añadir miembros.
   - **Un `size` sin `cells` se aceptaba y no hacía nada.** Ahora coloca los
     miembros en esa rejilla, una celda por cabeza, o dice que no caben.
   - **`blendMode`, `controlMode` y la `propagation` de los EFX rechazaban las
     minúsculas**, aunque el mensaje decía lo contrario: la conversión del
     motor distingue mayúsculas. Ahora se buscan sin distinguirlas.
   - Lo comprueban siete tests en `mcp/test/spec.test.ts` y siete en
     `spec-smoke.sh`. La ida y vuelta lleva ahora un grupo 2×2 desordenado y
     una matriz con valores que no son los de fábrica, porque el Sample no
     tiene ninguno y la comparación pasaba en vacío.

   Queda vaciar un color de la matriz: una cadena vacía lo deja como estaba.
4. ~~**Speed dials:** un dial creado desde el documento no mueve nada~~
   **arreglado (2026-11-18)**:
   - El PATCH del widget acepta, con la forma que devuelve el GET,
     `speedTargets` (las funciones y su multiplicador de entrada, salida y
     duración), `speedMs`, `speedMin`, `speedMax` y `speedInputs` (tap, ×2, ÷2
     y reset). Los escribe en el formato de QLC+ 5, y los valida antes de
     escribir.
   - El documento los exporta con las funciones por nombre, los valida y los
     aplica.
   - Comprobado con la mesa corriendo: un dial creado desde el documento y
     movido a 250 ms por WebSocket deja el chaser que mueve en 250 ms.
     `tempo-smoke`, `vc-edit-smoke`, `vcparity-smoke` y `roundtrip-smoke`
     siguen pasando.
   - El dial mueve la duración común: un chaser que tiene que seguir el tap va
     con los pasos sin tiempos. `AGENTS.md` lo dice.

   Lo que se encontró por el camino con la consola va en el punto 6.
5. ~~**Sliders de ajuste** (tamaño de un EFX, velocidad de una matriz): solo
   por REST~~ **arreglado (2026-11-18)**: el documento lleva `adjust` con la
   función por nombre, y compara la acción de un botón y el modo de un slider
   sin mirar mayúsculas (el GET los devuelve unas veces como se escribieron y
   otras en minúsculas, y un documento con «Toggle» o «adjust» se veía
   distinto en cada pasada).
6. ~~**Consola en un proyecto nuevo:** sin consola previa, la sección
   `console` no hace nada y no avisa~~ **arreglado (2026-11-18)**, con un fallo
   peor que salió al probarlo:
   - **Cada aplicación de una consola escrita a mano creaba otro marco, sin
     hijos.** Una consola de QLC+ tiene un único marco principal que lo
     contiene todo. El documento comparaba sus marcos de primer nivel
     («LOOKS», «COLORES») con la raíz, no los encontraba, los creaba dentro del
     marco principal y a la pasada siguiente volvía a empezar. Es la forma del
     ejemplo de las instrucciones del asistente, que además repite el apply
     hasta cuatro veces mientras un marco espera a sus hijos: cuatro «LOOKS»
     vacíos. Ahora, si el primer nivel del documento no es el de la raíz, es el
     del marco principal. La forma exportada sigue valiendo igual.
   - En un proyecto sin consola (los que nacen en el daemon), el documento crea
     los widgets en vez de darse por visto, y el daemon les monta la consola.
   - En un proyecto de QLC+ 4, sin ids de widget, la primera pasada los asigna
     y el resto va en la siguiente (regla 6 de `AGENTS.md`).
   - Cuatro tests en `mcp/test/spec.test.ts` y tres en `spec-smoke.sh`, con las
     pasadas como las hace el asistente.
7. ~~**El pulso** (fuente y BPM) no está en el documento~~ **arreglado
   (2026-11-18)**: sección `beat: {source, bpm}`, que se exporta cuando hay
   pulso, se valida con el resto y solo escribe lo que difiere.

Y uno que no es un hueco del documento pero tuerce el reparto: el motor
desfasa `Serial` y `Asymmetric` en 1/(n+1) y no en 1/n
(`engine/src/efxfixture.cpp:385`). Los generadores escriben el desfase de cada
cabeza explícito y no dependen de él.

---

## 7. Decisiones abiertas

Cada una lleva la opción con la que el plan cuenta si nadie dice otra cosa.

1. **¿Se toca el motor?** Hay cosas que solo se arreglan en `engine/`: un EFX
   que siga los beats y arranque en el uno, el desfase por foco dentro de un
   chaser, efectos sobre gobo, prisma y zoom, el fundido de salida de un EFX.
   *Plan:* no en F13. Los generadores las sustituyen: la duración del EFX sale
   del BPM por un speed dial, el desfase en un chaser se hace con escenas por
   foco o con una matriz, y los efectos de rueda son chasers de escenas.
2. **¿Dónde se interpreta la guía?** *Plan:* en TypeScript (`mcp/src/styles/`);
   el daemon la guarda sin entenderla.
3. **¿Qué estilos vienen de serie?** *Plan:* los once de §4.
4. **Color y emoción.** *Plan:* una tabla editable con un preset occidental,
   que mueve brillo, saturación y velocidad, y **no el tono** (R-MUS-23,
   R-TES-29).
5. **¿Se amplía el piloto con secciones y subidas?** *Plan:* sí, en G6, después
   de la noche con música por la entrada de línea que F12 tiene pendiente.
6. **Nombre.** *Plan:* «Guía de estilo» en la interfaz, `style` en el documento
   y en la API.

---

## 8. Fases

Cada una se puede publicar sola y va en su PR.

### G0 — Leer y valorar (hecho en este plan)

- [x] Leer las 277 fuentes de `IA-OrchidLights` y sacar las reglas con su
      fuente: [`F13-reglas/`](F13-reglas/).
- [x] El mapa de lo que el motor, la API y el documento pueden expresar.
- [x] Comprobar en un daemon el fallo de los chasers (§6, punto 1).

### G1 — El documento dice lo que hace falta

- [x] **Los chasers respetan los tiempos de sus pasos** (2026-11-17, §6
      punto 1). Los ejemplos de `instrucciones.ts` y de `ejemplo-show.yaml` no
      hace falta tocarlos: con el arreglo funcionan tal y como están, y las
      instrucciones del asistente siguen idénticas byte a byte (es el prefijo
      que se cachea).
- [x] **Cada cabeza de un EFX con su desfase, su sentido y su modo**
      (2026-11-17, §6 punto 2). Falta en ese punto el modo relativo y
      `DimmerControl`.
- [x] **Las matrices con su mezcla, su modo y sus propiedades, y los grupos
      con su rejilla** (2026-11-18, §6 punto 3).
- [x] **Los speed dials con sus funciones, su tiempo, sus límites y sus
      mandos** (2026-11-18, §6 punto 4).
- [x] **La consola en un proyecto nuevo o de QLC+ 4, y sin duplicarse**
      (2026-11-18, §6 punto 6).
- [x] **Los sliders de ajuste, el pulso y el modo relativo y el control de
      dimmer del EFX** (2026-11-18, §6 puntos 2, 5 y 7).

**Hecho cuando:** un chaser, un EFX repartido, una matriz por capas y un
speed dial escritos en un documento corren en la mesa como dice el documento,
comprobado por DMX en la CI.

**Hecho (2026-11-18).** `spec-smoke.sh` lo comprueba con la mesa corriendo:
- el chaser, por el paso que suena;
- el EFX, por el DMX: dos cabezas en espejo;
- el speed dial, por la duración que deja en el chaser.

La matriz y la rejilla se comprueban leyendo la mesa y por la ida y vuelta,
no por el DMX. Por el camino salieron y se arreglaron una decena de fallos
más que no daban error, descritos en cada punto de §6.

### G2 — La guía como dato

- [x] **El catálogo de mandos** (2026-11-18), `mcp/src/styles/knobs.ts`: 48
      mandos en 12 secciones, cada uno con su tipo, su rango, su valor de
      partida y las reglas de las que sale. Un test comprueba que todas esas
      reglas existen en `F13-reglas/`. La validación (todo de golpe, con pista
      para un mando mal escrito) y la herencia base → estilo → proyecto están
      en `resolve.ts`, que también dice de dónde sale cada valor.
- [x] **Doce estilos de serie**: los once de §4 más `country`, que las giras
      traían como preset propio (R-GIRA-46). Van en `builtin.ts` y no en YAML:
      la web los importa en el navegador igual que la shell, y un cargador de
      YAML no viaja a los dos sitios. Tienen la misma forma que la guía de un
      proyecto.
- [x] **Dónde se guarda**: `<OrchidLightsStyle>` en el `.qxw` (el daemon la
      guarda sin entenderla y la deshace en su propio ámbito de undo);
      `GET`/`PUT /api/v1/style`, en la spec; `style:` en el documento; y
      `orchidctl style` para verla resuelta, elegirla y explicar un mando.
- [ ] **Aplazado: la librería de guías propias** (`~/.orchidlights/styles/`).
      Escribir en el disco del usuario pide la llave maestra, como `/devices`,
      y no hace falta para lo que sigue: una guía propia cabe entera en la
      sección `style` del proyecto. Se hace cuando el editor de G5 la pida.

**Hecho cuando:** un proyecto guarda su guía con cambios, se exporta, se borra,
se aplica de nuevo y vuelve igual; y QLC+ lo abre sin perder nada suyo.

**Hecho (2026-11-18).** `roundtrip-smoke.sh` pone una guía, la deshace y la
rehace, guarda, comprueba que la sección está en el fichero y que vuelve al
abrirlo, y que el resto del fichero sigue byte a byte. `spec-smoke.sh` la
exporta, la aplica sobre una mesa vacía, la deshace con el documento entero y
la rehace. QLC+ la abre como abre `<OrchidLightsAuto>`: no se ha probado con
QLC+ 5.2.1 en esta máquina.

### G3 — Los generadores

- [ ] Los nueve de §5.2, cada uno con tests de punto fijo: el mismo rig, la
      misma guía y la misma semilla dan el mismo documento.
- [ ] `orchidctl style generate <qué>` para usarlos desde la shell.

**Hecho cuando:** sobre el rig de la boda y sobre un rig de club de prueba, los
generadores montan grupos, posiciones, paletas, tres EFX, dos chasers y una
consola de busking que corren en la mesa.

### G4 — El revisor

- [ ] Las dieciséis comprobaciones de §5.3, cada una con su test.
- [ ] `orchidctl style check`, el panel en la interfaz y la CI sobre el
      ejemplo.

### G5 — El asistente con criterio

- [ ] El bloque de guía cacheado, las instrucciones de criterio general y las
      herramientas `ver_guia`, `generar` y `revisar`.
- [ ] Ejemplos de documentos bien hechos.
- [ ] Elegir la guía al empezar un montaje.

### G6 — El piloto con guía

- [ ] Valores por defecto de las reglas y límites del show desde la guía.
- [ ] Tras medir con música de verdad: tipo de sección, subida y fill, banco de
      color, intensidad como capa y fases del show (§5.4, y los huecos que
      lista [`03-musica-y-dj.md`](F13-reglas/03-musica-y-dj.md), §3).

### G7 — Medir

- [ ] El conjunto fijo de pedidos que F10.2 tiene pendiente, ampliado con
      pedidos de diseño: «looks para un set de techno con 8 beams y 4 barras»,
      «la boda con sus siete focos», «una consola para hacer busking a una
      banda».
- [ ] Dos medidas: el revisor (objetiva: cuántos avisos y errores) y una
      valoración a ciegas con la rúbrica de AuraLuxMuse (armonía de color,
      control del brillo, reparto por zonas, tempo, narrativa).
- [ ] Comparar sin guía, con guía en el contexto y con guía más generadores.

**Hecho cuando:** hay una tabla con las tres columnas y se ve qué aporta cada
pieza. Gasta tokens de verdad, así que espera a una clave y a un sí, como
F10.2.

---

## 9. Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| 1 | **Las reglas vuelven el show formulaico** (Zhao, AuraLuxMuse) | La guía da estructura y límites; la variedad sale de la semilla, la rotación y la intención del modelo; el revisor avisa y no impone |
| 2 | **La guía rompe la caché del prefijo** | Bloque propio que solo cambia al cambiar de guía; las instrucciones fijas no se tocan |
| 3 | **La guía contradice a quien diseña** | Todo mando se puede cambiar por proyecto; los avisos no bloquean, salvo seguridad |
| 4 | **Reglas de poca solidez** (bodas, corporativo) | Marcadas como tales en la guía; se revisan tras los primeros eventos reales |
| 5 | **El motor no hace lo que la regla pide** | Los generadores escriben valores explícitos y sustitutos (§7.1); los huecos quedan documentados |
| 6 | **Demasiado contexto** | `ver_guia` devuelve solo la sección que hace falta; el bloque cacheado es un resumen |
| 7 | **QLC+ borra la sección propia al guardar** | Como en F12: documentado, y el YAML es la copia |
| 8 | **Los generadores dependen del plano** | Sin posiciones en el plano, los generadores de posiciones lo dicen y piden el sitio de cada foco en vez de inventarlo |

---

## 10. Las reglas

En [`F13-reglas/`](F13-reglas/), un fichero por bloque, con la valoración de
sus fuentes, las ideas para la app que sugieren y lo que es cuestión de gusto.
Cada regla lleva qué dice, por qué, a qué se aplica, en qué contexto, qué mando
tendría, cómo se traduce en OrchidLights, la fuente con su página y su solidez.
Los PDF no están en el repositorio: están en la biblioteca local
(`~/Documentos/Biblioteca-Iluminacion`), y su `INDICE.md` dice de qué URL salió
cada uno.
