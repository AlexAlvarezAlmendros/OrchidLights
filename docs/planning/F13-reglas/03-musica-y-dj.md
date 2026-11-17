# Guía: música, tempo y DJ (área MUS y DJ)

Fuentes: `IA-OrchidLights/4-Musica-tempo-y-DJ/` y sus subcarpetas `Patentes-luz-a-partir-de-musica/`,
`Investigacion-luz-y-musica/` y `Mesas-y-software-DJ/`. Las páginas citadas son las de la página del
PDF (índice 1), no las impresas. Pinnacle US12696367 es un PDF escaneado: se ha leído como imagen
(págs. 1, 16-17, 19-21, 23-24).

Vocabulario del piloto que se usa abajo: capas `look`, `color`, `position`, `accent`, `tempo`;
`energy` low/mid/high; `enter` bar/phrase/section/drop/break; `hold {min,max}` en compases;
`weight` 1-10; `speed` ×0,25-×4; ajustes `barsPerPhrase` y `manualHold`.

---

## 1. Reglas

### A. Rejilla: beat, compás y frase

### R-MUS-01 · Todo cambio cae en la rejilla del beat
- **Regla:** la unidad mínima de un cambio de luz es el beat. Un cambio que se pide entre dos beats
  (del piloto o de una pulsación) se aplica en el siguiente beat; si llega justo después de un beat,
  se puede aplicar en ese mismo. Desplazar un cambio fuera de la rejilla es una opción explícita, no
  el comportamiento por defecto.
- **Por qué:** un cambio que empieza y acaba en el beat se lee como musical; uno que cae entre beats
  se lee como un error.
- **Aplica a:** Piloto | Consola | Chaser
- **Contexto:** todos
- **Configurable:** cuantización de las pulsaciones = off | beat | compás (por defecto, beat);
  desplazamiento ±N beats (por defecto, 0).
- **En OrchidLights:** el piloto ya entra en líneas de compás o de frase. Falta cuantizar al beat el
  arranque de los botones de la consola (toggle/flash/override) y el `start` de los chasers en Beats.
- **Fuente:** "AlphaTheta - Patent US10708998", p. 1 (resumen: la unidad mínima del punto de cambio
  la define la posición del beat) y p. 15; "Pioneer DJ - Patent US10512139", p. 10 (la información
  se «succiona» a la referencia de beat más cercana); "Lightkey - Presets and Sequences (cap 9)",
  p. 14 (la cuantización espera al siguiente beat); "Pinnacle 20 - Patent US12696367", p. 24
  (arrancar y parar las acciones en el beat mejora la musicalidad).
- **Solidez:** alta.

### R-MUS-02 · Los chasers de 4 pasos arrancan en el 1 del compás (quantum)
- **Regla:** un chaser en Beats de 4 pasos solo puede arrancar en los beats 0, 4, 8…; el quantum se
  multiplica por el multiplicador del chaser (×4 con quantum 2 arranca cada 8 beats). Todos los
  chasers y efectos con el mismo multiplicador comparten rejilla, así que avanzan juntos aunque se
  arranquen en momentos distintos. Desactiva la cuantización solo cuando importe más no dejar un hueco
  entre cues que caer en el 1.
- **Por qué:** dos efectos en fases distintas parecen descoordinados aunque vayan al mismo tempo.
- **Aplica a:** Chaser | EFX | RGBMatrix | Consola
- **Contexto:** electronica-club, dj-movil, concierto-pop
- **Configurable:** quantum 1/2/4/8 beats (por defecto, 4 en 4/4); desfase 0-3 beats (para corregir
  rejillas que llegan desplazadas desde el software del DJ).
- **En OrchidLights:** el motor (QLC+) no tiene una fase global. Mejor aproximación: el piloto arranca
  los looks en el compás, y la consola debería cuantizar el arranque de las funciones en Beats al
  siguiente compás.
- **Fuente:** "Lightkey - Presets and Sequences (cap 9)", p. 14; "Lightkey - Beat Control (cap 12)", p. 2.
- **Solidez:** media.

### R-MUS-03 · Las secciones empiezan en el downbeat de un periodo de 4 u 8 compases
- **Regla:** en música de baile en 4/4, cada elemento estructural son 2, 4… repeticiones de una frase
  de 2, 4… compases. Cada bloque de 4 compases es un posible inicio de sección, y los cambios
  estructurales caen siempre en el primer beat del primer compás del bloque. Mide las frases en
  8 compases en electrónica; en pop y rock, 4 u 8.
- **Por qué:** los DJ y los productores colocan ahí los cambios; un look que cambia a mitad de bloque
  pelea con la música.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil; concierto-pop con matices
- **Configurable:** `barsPerPhrase` 4 | 8 | 16 (por defecto, 8).
- **En OrchidLights:** `barsPerPhrase: 8` y `enter: phrase` para los looks; el ancla se recoloca con
  el drop y con `downbeat`.
- **Fuente:** "arXiv - Zehren et al - Automatic Detection of Cue Points for DJ Mixing (2020)",
  pp. 2-3 (regla 2: el punto de cambio siempre cae en el downbeat al inicio de un periodo);
  "ISMIR 2014 - Yadati et al - Detecting Drops in Electronic Dance Music", pp. 2-3 (los drops caen en
  fronteras de segmento; segmento medio de 16,5 s); "AlphaTheta - rekordbox 7 Phrase Edit Operation
  Guide", p. 3.
- **Solidez:** alta.

### B. Estructura del tema → luz

### R-MUS-04 · Diseña un look por tipo de sección y reutilízalo en todos los temas
- **Regla:** prepara la biblioteca por tipo de sección (Intro, Verse, Up/subida, Chorus, Bridge,
  Down/breakdown, Outro) y por nivel de energía, no por canción. A cualquier tema que tenga ese tipo de
  sección se le aplica el mismo look; si un tipo no existe en la biblioteca, se usa el más parecido.
  rekordbox lo organiza como una matriz: mood (3) × banco (8) × frase (7) → escena, con excepciones por
  tema.
- **Por qué:** programar cada canción no escala en una sesión de DJ; programar por sección sí.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** la matriz sección × energía (× banco, ver R-MUS-25), con excepción por tema.
- **En OrchidLights:** **hueco:** una regla no conoce tipos de sección, solo energía y eventos.
  Aproximación actual: Intro/Outro → `energy: [low]`, `enter: phrase`; Verse → `[mid]`;
  Chorus → `[high]`, `enter: section`; Down → `enter: break`; Bridge → `[mid]` con `weight` bajo;
  Up (subida) no tiene equivalente.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 9, 21-22 y 51;
  "Pioneer DJ - Patent US10390410", pp. 11-13 (se diseña la luz sobre el tema más completo y se
  asigna a las secciones del mismo tipo de otros temas del mismo género); "Pioneer DJ - Patent
  US10512139", p. 9.
- **Solidez:** alta.

### R-MUS-05 · En la subida, el brillo sube con el riser
- **Regla:** cuando el bajo (<500 Hz) se mantiene estable y la energía por encima de 500 Hz crece
  compás a compás (barrido o ruido que sube), sube el brillo de forma progresiva durante toda la
  subida, empezando en el punto donde se detecta. En directo: rampas de inicio a fin para el estrobo
  y el color, o un botón «build» con estrobo creciente sincronizado al BPM.
- **Por qué:** crea la «sensación de exaltación» que hace esperar la siguiente sección.
- **Aplica a:** Piloto | Chaser | Consola
- **Contexto:** electronica-club, concierto-pop; energía media → alta
- **Configurable:** la rampa dura lo que la subida (detectada o marcada a mano); intensidad inicial y
  final (las fuentes no dan números); curva lineal o exponencial.
- **En OrchidLights:** **hueco:** no existe ni el evento ni el estado «subida». Mejor aproximación:
  una función «Build 8 compases» (chaser o Show con rampa de dímer y estrobo cada vez más rápido) que
  el operador lanza a mano o que un futuro `enter: build` dispare 8-16 compases antes del drop
  (la duración es inferida).
- **Fuente:** "Pioneer DJ - Patent US10492276", pp. 25-27; "AlphaTheta - rekordbox 7 LIGHTING Mode
  Operation Guide", pp. 37 y 40 (transición de color y cantidad de estrobo de inicio a fin);
  "ADJ - myDMX GO User Manual", p. 29 (WOW!: subida de estrobos sincronizada con el BPM).
- **Solidez:** alta.

### R-MUS-06 · Si el redoble se acelera, la luz parpadea a semicorcheas
- **Regla:** cuando los golpes por compás pasan de 4 (negras) a 8 (corcheas) y luego a 16
  (semicorcheas), haz que la luz parpadee con cada golpe. El cambio de efecto empieza justo cuando el
  bombo pasa de corcheas a semicorcheas. Es la luz del pre-estribillo: anuncia que llega el
  estribillo.
- **Por qué:** subdividir el pulso en la luz acompaña la aceleración del redoble.
- **Aplica a:** Chaser | Piloto
- **Contexto:** electronica-club, concierto-pop
- **Configurable:** cómo se divide el parpadeo (1/2 → 1/4 beat) y qué grupo de focos parpadea.
- **En OrchidLights:** **hueco:** no hay detección. Aproximación: un chaser de flashes en Beats que
  sube `speed` 1 → 2 → 4 en bloques de 2-4 compases antes del drop, disparado a mano o desde un Show.
- **Fuente:** "Pioneer DJ - Patent US10492276", pp. 24 y 26-27.
- **Solidez:** media.

### R-MUS-07 · En el fill del último compás, baja el brillo y golpea en el 1
- **Regla:** el fill son los últimos 4 beats (1 compás) antes del cambio, cuando el bombo calla o
  redoblan la caja y los toms. Baja el brillo de forma gradual desde el inicio del fill y entra el look
  nuevo en el siguiente 1.
- **Por qué:** el bache hace que se espere el final de la sección y le da más peso a la entrada
  siguiente.
- **Aplica a:** Piloto | Chaser
- **Contexto:** electronica-club, concierto-pop, dj-movil
- **Configurable:** duración del fill 1-4 beats (por defecto, 4); profundidad del bache (la fuente no
  da número).
- **En OrchidLights:** **hueco:** no hay evento `fill`. Aproximación: aplicar un bache de dímer en el
  último compás de cada frase antes de un cambio de `section` (inferido).
- **Fuente:** "Pioneer DJ - Patent US10492276", pp. 25-27; "AlphaTheta - rekordbox 7 Phrase Edit
  Operation Guide", p. 4 (el «Fill in» se detecta al final de Intro, Up y Chorus, hasta 4 beats).
- **Solidez:** media.

### R-MUS-08 · En el drop cambia todo a la vez en el 1, sin fundido de entrada
- **Regla:** el drop es el primer beat de la sección de alta energía después de la subida: vuelve el
  bajo completo. En ese beat cambian juntos el look, el color y la posición, con entrada instantánea
  (fadeIn 0) y a plena intensidad. Se puede añadir un golpe de cegadora o de estrobo de 1 compás.
- **Por qué:** es el momento de liberación al que el público responde bailando; un fundido le quita la
  fuerza.
- **Aplica a:** Piloto | Scene | Chaser
- **Contexto:** electronica-club, dj-movil; energía alta
- **Configurable:** qué capas cambian en el drop (por defecto, todas); acento sí/no.
- **En OrchidLights:** `auto: {role: look, energy: [high], enter: drop}` con escenas sin fadeIn;
  regla `color` con `enter: drop`; acento cegadora/estrobo `enter: drop`, `hold {min:1, max:1}`.
  El drop ya recoloca la cuenta de compases.
- **Fuente:** "ISMIR 2014 - Yadati et al", p. 1; "arXiv - Zehren et al", pp. 2-3; "Pinnacle 20 -
  Patent US12696367", p. 16 (FIG. 21: la subida del dímer dura 1/64-1/8 de nota); "AlphaTheta -
  Patent US10708998", p. 16 (al saltar a un cue, intensidad máxima hasta el siguiente beat).
- **Solidez:** alta.

### R-MUS-09 · En el breakdown, baja, alarga y aquieta
- **Regla:** en el breakdown (frase Down) baja la intensidad, alarga los fundidos, ralentiza o para
  el movimiento y quita el estrobo. Se puede congelar los chasers (BREAK). La oscuridad es válida: el
  sonido llena el vacío. Sin bombo el detector de beat falla, así que en esta sección la luz no debe
  depender del pulso detectado.
- **Por qué:** el contraste con el drop solo funciona si el breakdown baja de verdad.
- **Aplica a:** Piloto | EFX | Chaser
- **Contexto:** electronica-club, dj-movil; energía baja
- **Configurable:** congelar o ralentizar (`speed` 0,5) los chasers; nivel mínimo de fondo
  (ver R-DJ-08).
- **En OrchidLights:** `auto: {role: look, energy: [low], enter: break, speed: 0.5}`; posiciones
  estáticas; ningún acento con `enter: break`. **Hueco:** no existe pausar todos los chasers.
- **Fuente:** "AlphaTheta - rekordbox 7 Phrase Edit Operation Guide", p. 3; "Elation - EmulationPro
  DJ and Club Lighting Software User Manual v1.4.28", p. 43 (BREAK pausa todos los chases);
  "EAI - Bonde Hansen Triantafyllidis - Intelligent Lighting Design for Music Concerts (Aalborg
  2018)", p. 5 (tabla 2); "TU Delft - Glowing strings and dancing puppets", p. 23; "arXiv - Zehren et
  al", p. 2 (en los breakdowns el detector de beat no encuentra pulso).
- **Solidez:** media.

### R-MUS-10 · Cuánto dura un look
- **Regla:** un look dura como mínimo una frase (8 compases) y rara vez más de unos 32 compases
  (~60 s a 128 BPM). Color y posición pueden cambiar cada 2-4 compases dentro de la frase; un acento
  dura de 1 beat a 1 compás.
- **Por qué:** cambiar de look más rápido que la frase marea; mantenerlo más de un minuto aburre.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** `hold` por rol. Valores por defecto propuestos (inferidos): look {8, 32},
  color {2, 16}, position {4, 16}, accent {1, 1}.
- **En OrchidLights:** son los `hold.min` y `hold.max` por rol.
- **Fuente:** "ADJ - myDMX GO User Manual", p. 34 (el modo Auto pasa de preset cada 60 s);
  "Pangolin - Lasershow Designer QuickShow User Manual", p. 46 (el Virtual LJ espera un número de
  beats configurable antes de lanzar otra cue); "AlphaTheta - rekordbox 7 LIGHTING Mode Operation
  Guide", p. 24 (las escenas se crean con un número de compases); "ISMIR 2014 - Yadati et al", p. 3
  (segmento medio de 16,5 s).
- **Solidez:** baja (cifras inferidas combinando fuentes).

### C. Tempo, chasers y envolventes

### R-MUS-11 · En los chasers, un paso por beat; la energía cambia la división, no los milisegundos
- **Regla:** el chaser va en Beats y, por defecto, cada paso dura 1 beat. Para variar la velocidad se
  cambia la división (pasos de 4, 2, 1, 1/2 o 1/4 de beat), nunca los milisegundos. Correspondencia
  propuesta: energía baja, 2-4 beats por paso; media, 1; alta, 1/2.
- **Por qué:** así el chaser sigue a la música aunque cambie el tempo, y la energía se nota en la
  densidad de pasos.
- **Aplica a:** Chaser | RGBMatrix | Piloto
- **Contexto:** todos (salvo teatro)
- **Configurable:** división base por chaser; correspondencia energía → división (inferida).
- **En OrchidLights:** chaser con `tempo: Beats` y `hold` = 1 beat; la regla del piloto usa
  `speed: 0.5 | 1 | 2` según la energía.
- **Fuente:** "Pangolin - Lasershow Designer QuickShow User Manual", p. 64 (las secuencias suelen ir
  a un paso por beat; es el valor por defecto); "ADJ - myDMX GO User Manual", p. 35 (1 = un cambio
  por beat, 4 = uno cada 4, 1/2 = dos por beat); "Lightkey - Beat Control (cap 12)", p. 2;
  "Lightkey - Presets and Sequences (cap 9)", p. 13; "Daslight - Daslight 5 Manual ES", p. 67;
  "ChamSys - MagicQ Audio", p. 2 (divisor de 2 a 16).
- **Solidez:** alta (la correspondencia con la energía, media).

### R-MUS-12 · Qué canales funden y cuáles saltan
- **Regla:** en un fundido entre pasos o entre looks, funden el pan/tilt, el dímer y la mezcla
  RGB/CMY. Las ruedas de color y de gobo saltan, y lo hacen a mitad del fundido. En un chaser rítmico,
  el color y el dímer saltan aunque el movimiento funda.
- **Por qué:** una rueda que «funde» enseña los colores intermedios y un medio gobo; el movimiento
  que salta da latigazos.
- **Aplica a:** Scene | Chaser | Rig/patch
- **Contexto:** todos
- **Configurable:** fundir todos los canales o solo pan/tilt (por defecto, solo pan/tilt y mezcla de
  color).
- **En OrchidLights:** no dar fadeIn a los canales de rueda. Si el motor no permite fundir solo
  algunos canales de una escena, separa las ruedas en otra escena sin fundido y únelas en una
  Collection (aproximación).
- **Fuente:** "ENTTEC - DMXIS User Manual", p. 25; "ADJ - DMX Operator 384 Controller User Manual
  (2024)", p. 17 (fundido «ONLY» pan/tilt o «ALL»); "Pangolin - Lasershow Designer QuickShow User
  Manual", p. 65 (canales con cambio escalonado o suave); "Chauvet DJ - ShowXpress User Manual", p. 1
  (modo fade/snap por canal en cada paso).
- **Solidez:** alta.

### R-MUS-13 · En los flashes al ritmo, ataque corto y caída larga
- **Regla:** en los flashes y pulsos al beat, el ataque es casi instantáneo y la caída dura entre 8 y
  12 veces más. Tabla de referencia (Pinnacle, efecto «Waves», en fracciones de nota): en la velocidad
  más lenta, subida 1/8 y bajada 3/2; en la intermedia, subida 1/16 y bajada 1/2; en la más rápida,
  subida 1/64 y bajada 1/8. En beats: la más rápida sube en 1/16 de beat y baja en 1/2 beat.
- **Por qué:** el ojo lee el golpe en el ataque; la caída larga evita el parpadeo seco y cansa menos.
- **Aplica a:** Chaser | RGBMatrix | Scene
- **Contexto:** electronica-club, dj-movil, concierto-pop
- **Configurable:** ataque y caída en fracciones de beat (por defecto, ataque 0, caída 1/2 beat).
- **En OrchidLights:** paso de flash con fadeIn 0, hold mínimo y fadeOut ≈ 1/2 beat, en Beats. A
  128 BPM: fadeIn 0-30 ms y fadeOut ~230 ms (cálculo propio).
- **Fuente:** "Pinnacle 20 - Patent US12696367", p. 16 (FIG. 21) y p. 24; "MADRIX - Sound2Light y
  Music2Light Effects", p. 16 (Frequency Flash: entrada 3000, salida 120, en unidades de BPM);
  "ENTTEC - EMU Live Performance Lighting Software User Manual", p. 34 (ataque/release);
  "Limbic Media - MaestroDMX", pp. 52-53 (Attack y Decay).
- **Solidez:** alta.

### R-MUS-14 · Tiempo de bloqueo entre disparos
- **Regla:** después de un disparo provocado por el audio, ignora los golpes siguientes durante un
  tiempo de bloqueo medido en duración musical: de 1/16 de nota en la velocidad más rápida a 1 nota en
  la más lenta. Con poca energía, deja más espacio entre disparos; con mucha, menos.
- **Por qué:** sin bloqueo, cada transitorio del bajo dispara y la luz tiembla.
- **Aplica a:** Piloto | Consola | Chaser
- **Contexto:** electronica-club, dj-movil
- **Configurable:** bloqueo en fracciones de nota, ligado a la energía; divisor de beats 1-16.
- **En OrchidLights:** en los disparadores por audio de la consola y en los acentos del piloto, fija
  un intervalo mínimo entre disparos.
- **Fuente:** "Pinnacle 20 - Patent US12696367", p. 16 (FIG. 21: bloqueo del detector de 1/16 a 1);
  "Stairville Thomann - DMX-Master 3-FX", p. 37 (el regulador fija el intervalo entre dos golpes de
  bajo, no la sensibilidad); "ChamSys - MagicQ Audio", p. 2 (divisor de 2 a 16).
- **Solidez:** alta.

### R-MUS-15 · Mide las duraciones en compases y notas, no en segundos
- **Regla:** fija la velocidad de los EFX, las matrices RGB y los chasers en duraciones musicales
  (por ejemplo, 1 ciclo cada 1, 2 o 4 compases) para que escalen con el tempo. En shows con repertorio
  fijo, guarda un BPM por canción.
- **Por qué:** con el tempo en segundos, el efecto se desincroniza en cuanto cambia el tema.
- **Aplica a:** EFX | RGBMatrix | Chaser
- **Contexto:** todos (en teatro, solo los efectos rítmicos)
- **Configurable:** ciclo por defecto de un EFX = 2 compases (8 beats) (inferido); BPM por canción.
- **En OrchidLights:** `tempo: Beats` en EFX, RGBMatrix y Chaser; la capa `tempo` sigue al BPM.
- **Fuente:** "Pinnacle 20 - Patent US12696367", p. 24 (los comportamientos se definen casi enteros en
  duraciones de nota); "ENTTEC - EMU Live Performance Lighting Software User Manual", p. 31 (el periodo
  del oscilador se da en compases); "ENTTEC - DMXIS User Manual", p. 26 (tempo por banco o canción);
  "Daslight - Daslight 5 Manual ES", pp. 49-50 (línea de tiempo en compases; escena «adaptada al
  tempo»).
- **Solidez:** alta.

### R-MUS-16 · Ten siempre a mano ×2 y ÷2
- **Regla:** pon en la consola un botón ×2 y otro ÷2 para el tempo global y para la velocidad de cada
  efecto. El tempo detectado puede salir a la mitad o al doble, y el tempo de la música puede
  doblarse o partirse a mitad de tema.
- **Por qué:** corregir un tempo con el tap tarda varios compases; ×2 o ÷2 lo corrige en un beat.
- **Aplica a:** Consola | Piloto
- **Contexto:** todos los musicales
- **Configurable:** no.
- **En OrchidLights:** botones ×2/÷2 junto al speed dial del tempo; el multiplicador `speed` ya
  existe por regla.
- **Fuente:** "Obsidian - ONYX Beat Editor y tiempos globales", pp. 1-2; "Lightkey - Beat Control
  (cap 12)", p. 4; "Daslight - Daslight 5 Manual ES", p. 67; "Pinnacle 20 - Patent US12696367",
  p. 23 (la estimación puede salir a la mitad o al doble); "Pangolin - Lasershow Designer QuickShow",
  p. 47 (los «double beats» engañan a los algoritmos).
- **Solidez:** alta.

### R-MUS-17 · Tap, ajuste de fase y downbeat son tres controles distintos
- **Regla:** el tap fija el tempo (4 golpes como mínimo, promediados). Separado del tap, pon un
  control que realinea el siguiente beat sin tocar el tempo y otro que marca el downbeat («el uno es
  aquí»). Para tempos que se aceleran poco a poco, un fader fino de tempo.
- **Por qué:** la deriva de fase es más común que el error de tempo, y volver a hacer tap para
  corregirla rompe el tempo.
- **Aplica a:** Consola
- **Contexto:** todos los musicales
- **Configurable:** número de golpes promediados (por defecto, 4) y tiempo de reinicio.
- **En OrchidLights:** el SpeedDial ya promedia 4 intervalos y reinicia tras 3 s, y `downbeat` existe.
  Falta el ajuste de fase y el fader fino.
- **Fuente:** "Lightkey - Beat Control (cap 12)", pp. 1-4; "Pangolin - Lasershow Designer
  QuickShow", pp. 38 (BACKSPACE resincroniza) y 47 (con 10 golpes mantiene el beat minutos);
  "Obsidian - ONYX Beat Editor", p. 2 (fader de beat).
- **Solidez:** alta.

### R-MUS-18 · El reloj del DJ manda sobre el micrófono
- **Regla:** si existe, usa como fuente de tempo la rejilla del software o de los reproductores del DJ
  (Ableton Link, MIDI Clock, OS2L, Pro DJ Link). El análisis de audio en vivo es el último recurso y
  funciona mejor con un pulso fuerte y constante.
- **Por qué:** el software del DJ conoce la rejilla de antemano; un micrófono se confunde con los
  dobles golpes y los breakdowns.
- **Aplica a:** Piloto | Rig/patch
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** prioridad de fuentes; deck que manda (master, o fijo 1-4).
- **En OrchidLights:** **hueco:** hoy las fuentes son el metrónomo y el audio. Añadir Link, MIDI
  Clock y OS2L.
- **Fuente:** "Lightkey - Beat Control (cap 12)", p. 5; "ADJ - myDMX GO User Manual", p. 36;
  "Pangolin - Lasershow Designer QuickShow", p. 47; "Daslight - Daslight 5 Manual ES", p. 66;
  "Avolites - Titan Linking PioneerDJ System", pp. 4-5; "SoundSwitch - User Guide", p. 4.
- **Solidez:** alta.

### R-MUS-19 · Compensa el retardo entre luz y sonido
- **Regla:** permite adelantar o retrasar la luz respecto al audio entre −500 y +500 ms. El retardo
  entre detectar un golpe y actuar no debería pasar de 50 ms; la entrada de audio, unos 25 ms
  (1024 muestras) o menos. En directo, no mandes Art-Net por WiFi.
- **Por qué:** la latencia del PA, del interfaz y de las lámparas hace que la luz llegue tarde aunque
  la rejilla sea correcta.
- **Aplica a:** Piloto | Rig/patch
- **Contexto:** todos los musicales
- **Configurable:** desplazamiento −500…+500 ms (por defecto, 0).
- **En OrchidLights:** **hueco** si no existe: ajuste global de desplazamiento de la luz en el reloj
  musical.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 60 y 62; "Pinnacle 20 -
  Patent US12696367", p. 19; "ENTTEC - DMXIS User Manual", p. 29; "ENTTEC - EMU Live Performance
  Lighting Software User Manual", p. 14.
- **Solidez:** alta.

### D. Energía, color y movimiento

### R-MUS-20 · La energía mide la excitación de la música, no su volumen
- **Regla:** clasifica la música en baja, media o alta según el tempo, el ritmo, la presencia de
  bombo y la densidad sonora, nunca por el volumen. Calibra con el pasaje más intenso de la noche para
  que llegue casi al tope. La música en directo necesita más ganancia que la música producida.
- **Por qué:** el volumen lo cambia el técnico; la excitación es lo que el público percibe.
- **Aplica a:** Piloto
- **Contexto:** todos los musicales
- **Configurable:** ganancia de actividad: 0 para DJ o música grabada (por defecto) y más alta para
  bandas en directo.
- **En OrchidLights:** la energía ya se mide contra lo más fuerte de los últimos minutos; añadir una
  ganancia de actividad por contexto.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", p. 9 (el mood combina tempo,
  ritmo, bombo y densidad sonora); "Limbic Media - MaestroDMX", p. 17.
- **Solidez:** alta.

### R-MUS-21 · Banda del bombo y sensibilidad por género
- **Regla:** detecta el bombo en graves (centro de 96-125 Hz; banda sub 30-100 Hz, filtro paso bajo
  como mucho a unos 230 Hz). Ajusta la sensibilidad por género: electrónica 0-50, rock y metal con
  batería real 50-75, directo 50-100 (escala 0-100 de MaestroDMX). Es mejor un falso positivo que
  perder bombos.
- **Por qué:** el bombo marca el pulso de casi toda la música de baile.
- **Aplica a:** Piloto | Consola
- **Contexto:** electronica-club, concierto-rock, dj-movil
- **Configurable:** banda (Hz), umbral (Frequency Flash: 80 %, ancho 22 %) y sensibilidad por
  género.
- **En OrchidLights:** parámetros del detector del reloj musical y de los disparadores por audio.
- **Fuente:** "Limbic Media - MaestroDMX", p. 16; "MADRIX - Sound2Light y Music2Light Effects", p. 16;
  "UDistrital Vinculos - Control de sistemas de iluminacion DMX basado en senales audibles", p. 2
  (paso banda de 125 Hz, Q = 2); "Swarthmore - Petre - Synaesthesia", p. 54 (paso bajo a 228 Hz);
  "ENTTEC - EMU", p. 19 (bandas Sub 30-100, Low 100-800, Mid 800-8000, Hi 8000-20000 Hz);
  "ChamSys - MagicQ Audio", p. 1 (7 bandas: 63 Hz…16 kHz).
- **Solidez:** alta.

### R-MUS-22 · Qué cambia con la energía: intensidad, velocidad, suavidad y saturación
- **Regla:** con energía baja: intensidad baja, pocos cambios, fundidos suaves, movimiento lento y
  colores poco saturados y oscuros. Con energía alta: intensidad alta, cambios frecuentes y algo
  bruscos, cortes secos, movimiento rápido y colores saturados. Con energía media, valores intermedios
  y regulares. El brillo sigue a la intensidad de la música.
- **Por qué:** es la correspondencia que siguen tanto los estudios de emoción como los productos
  autónomos.
- **Aplica a:** Piloto | Chaser | EFX | Paleta
- **Contexto:** todos los musicales
- **Configurable:** curvas energía → (dímer, speed, fade, saturación). Valores por defecto
  propuestos (inferidos): low = `speed: 0.5`, fades ≥ 1 beat, dímer 40-70 %; mid = `speed: 1`;
  high = `speed: 2`, cortes secos, dímer 100 %.
- **En OrchidLights:** asigna `speed` en cada regla según su `energy` y crea variantes low/mid/high de
  cada look.
- **Fuente:** "EAI - Bonde Hansen Triantafyllidis (Aalborg 2018)", p. 5 (tabla 2: la alegría es
  intensidad alta, rápida, algo brusca, croma alto; la tristeza, baja, lenta, suave, croma bajo y
  valor bajo); "Limbic Media - MaestroDMX", pp. 51-52 (Excitement: más rápido, más destellos y cambios
  bruscos frente a más lento, suave y «chill»; la energía modula la excitación y la velocidad de las
  cabezas); "arXiv - AuraLuxMuse", p. 14 (tabla S10: Static…Rapid); "Lumikit - Lumikit SHOW 2026",
  p. 17 (páginas Stop/Slow/Fast); "MIT - Wilson - LightShow", p. 20.
- **Solidez:** alta (cualitativa; las cifras son inferidas).

### R-MUS-23 · El tono del color no codifica la emoción; la saturación y el brillo, algo
- **Regla:** no asocies un tono fijo a cada emoción (rojo = ira, azul = tristeza). Con la energía o el
  carácter, varía la saturación y el brillo; el tono es una elección de estilo (banco, marca, DJ).
- **Por qué:** los estudios no encuentran una relación firme entre tono y emoción; los técnicos usan
  verde en groove metal «de ira», y el mismo verde se lee triste con música triste y alegre con música
  alegre.
- **Aplica a:** Paleta | Piloto
- **Contexto:** todos
- **Configurable:** no (es un criterio de diseño).
- **En OrchidLights:** las paletas `color` del piloto se agrupan por estilo, no por emoción; la
  energía cambia el brillo y la saturación.
- **Fuente:** "EAI - Bonde Hansen Triantafyllidis (Aalborg 2018)", p. 6; "arXiv - Zhao et al -
  Automatic Stage Lighting Control Rule-Driven or Generative (2025)", pp. 1, 3 y 9 (la emoción es la
  única métrica en la que el diseño humano no gana).
- **Solidez:** alta.

### R-MUS-24 · En directo y con humo, colores puros
- **Regla:** las paletas de concierto y de club usan colores puros (saturación 100 %); el blanco y
  los pastel son la excepción.
- **Por qué:** el humo, la dispersión y los reflejos lavan el color; el color puro sigue viéndose vivo.
- **Aplica a:** Paleta | Scene
- **Contexto:** concierto-rock, concierto-pop, electronica-club. En boda o corporativo, con menos
  rigidez.
- **Configurable:** saturación mínima de las paletas del piloto (por defecto, 100 %).
- **En OrchidLights:** en escenas de color RGB, evita mezclar el blanco con el color salvo en las
  paletas «pastel».
- **Fuente:** "arXiv - Zhao et al (2025)", p. 4; "arXiv - Stage Light is Sequence2 Multi-Light Control
  via Imitation Learning 2026", p. 2 (en la práctica se usan sobre todo colores puros).
- **Solidez:** media.

### R-MUS-25 · Familias de color (bancos) por tema o por set, con modo AUTO
- **Regla:** además del humor (alto, medio, bajo), elige una familia de color por tema o por set
  (COOL, NATURAL, HOT, SUBTLE, WARM, VIVID, CLUB 1, CLUB 2). El piloto se mueve dentro de la familia
  según la música; si la familia es un único color, se queda fijo. AUTO BANK la elige solo; el
  operador puede fijarla.
- **Por qué:** da coherencia de estilo a cada tema y variedad entre temas sin perder el control.
- **Aplica a:** Paleta | Piloto | Consola
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** lista de bancos (las fuentes usan 8); banco por tema o AUTO; hasta 6 colores por
  efecto, con el orden de selección como orden de salida.
- **En OrchidLights:** **hueco:** no existe la dimensión banco. Aproximación: etiquetar las paletas
  `color` (en el nombre o en un futuro `auto.bank`) y que el operador active una familia entera con un
  marco solo.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 9, 17-18, 51 y 57;
  "Limbic Media - MaestroDMX", pp. 13 y 53 (paletas agrupadas: el patrón salta entre paletas según la
  música); "ADJ - myDMX GO User Manual", pp. 24-25.
- **Solidez:** alta.

### R-MUS-26 · Plantilla de paletas: quieta, lenta y rápida
- **Regla:** para el directo, organiza las paletas en páginas por energía. Quieta: un color por
  escena. Lenta: pares de colores con movimiento lento (RY, RG, RB, GB, GC, BM, BC). Rápida: pares o
  tríos con flash (RYG, RMB, BCG, BYM, CMY, RWY, BWC, AGR). Alternativas: variantes con blanco y con
  estrobo.
- **Por qué:** con una plantilla ya organizada por energía, el operador o el piloto saben dónde buscar.
- **Aplica a:** Paleta | Chaser | RGBMatrix | Consola
- **Contexto:** dj-movil, electronica-club, boda
- **Configurable:** colores de cada página; nombres con la convención de letras (R G B C M Y W A).
- **En OrchidLights:** genera las escenas y chasers de color con esa convención y asígnales
  `energy: [low]`, `[mid]` y `[high]`.
- **Fuente:** "Lumikit - Lumikit SHOW 2026 DMX Software User Manual", pp. 16-17.
- **Solidez:** media.

### R-MUS-27 · Cada función hace una sola cosa
- **Regla:** separa en funciones distintas el color, el movimiento, la intensidad o los flashes y los
  especiales (gobo, prisma, estrobo). En directo se combinan capa a capa: un preset guarda la
  combinación, no la fusiona.
- **Por qué:** lo que es modular se puede mezclar en vivo y reutilizar.
- **Aplica a:** Scene | Chaser | EFX | Consola | Piloto
- **Contexto:** todos
- **Configurable:** no.
- **En OrchidLights:** coincide con las capas del piloto: escenas «solo color» (`role: color`),
  «solo pan/tilt» (`role: position`), looks sin color cuando haya paleta encima.
- **Fuente:** "ADJ - myDMX GO User Manual", pp. 23-34; "AlphaTheta - rekordbox 7 LIGHTING Mode
  Operation Guide", pp. 17-18; "Lightkey - Presets and Sequences (cap 9)", p. 1; "Daslight - Daslight 5
  Manual ES", p. 69; "Pangolin - Lasershow Designer QuickShow", p. 69 (hasta 4 capas de FX sobre las
  cues).
- **Solidez:** alta.

### R-MUS-28 · Movimiento: ola, abanico y velocidad que sigue a la energía
- **Regla:** reparte la fase entre focos para hacer una ola. Variantes: la mitad de los focos a 180°
  (dos grupos opuestos), la ola inversa o ángulos aleatorios para un efecto «salvaje». Ajusta el
  abanico entre −100 y +100 % sobre un centro que se puede mover en vivo, y deja que la velocidad del
  movimiento suba con la energía. Patrones de referencia: circle, eight, line, diamond, square, leaf,
  lissajous, en bucle, ping-pong o una sola vez.
- **Por qué:** con un solo patrón se consiguen variaciones de energía sin programar otro.
- **Aplica a:** EFX | Piloto
- **Contexto:** todos los que usan cabezas móviles
- **Configurable:** fase entre focos (por defecto, 360/n en serie), abanico −100…100 %, rango del
  movimiento (por defecto, 100 % dentro de los límites del foco), velocidad de las cabezas (por
  defecto, 50 %, modulada por la energía), ángulo inicial en pasos de 45°.
- **En OrchidLights:** EFX con propagación serial y desfase 360/n (ola); asimétrica (dos grupos
  opuestos); velocidad en Beats; regla `role: look`, `speed: 0.5 | 1 | 2` según la energía.
- **Fuente:** "ADJ - myDMX GO User Manual", pp. 27-28; "Stairville Thomann - DMX-Master 3-FX",
  pp. 31-33 («Create Wave»: ola, unidad sí unidad no a 180°, ola inversa; «Randomize»; pasos de 45°);
  "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 41-43; "Limbic Media - MaestroDMX",
  pp. 51-52 (Mover Range 100 %, Mover Speed 50 % modulada por la energía).
- **Solidez:** alta.

### R-MUS-29 · Las posiciones llevan el nombre de su destino
- **Regla:** guarda las posiciones con el nombre del sitio al que apuntan (cabina del DJ, pista,
  público, escenario, bola de espejos, tarta) y haz que los looks las usen por referencia. Al cambiar
  de sala se reapunta una vez y se actualizan todos los looks. Prevé también un «pan/tilt manual» que
  pisa el movimiento automático.
- **Por qué:** un DJ móvil cambia de sala cada noche y no puede reprogramar cada show.
- **Aplica a:** Scene | Piloto | Consola
- **Contexto:** dj-movil, boda, corporativo
- **Configurable:** lista de destinos.
- **En OrchidLights:** escenas `role: position` con nombre de destino y looks construidos como
  Collection {posición + efecto}.
- **Fuente:** "SoundSwitch - User Guide", pp. 22-23 (Position Cues como «DJ Booth»);
  "Limbic Media - MaestroDMX", p. 12 (paleta para apuntar a la tarta de boda); "Lumikit - Lumikit SHOW
  2026", p. 17 (posiciones fijas F1/F2: bola, DJ, escenario); "AlphaTheta - rekordbox 7 LIGHTING Mode
  Operation Guide", p. 66 (anular pan/tilt durante el automático).
- **Solidez:** alta.

### E. Acentos y seguridad

### R-MUS-30 · Como mucho 3 destellos por segundo, salvo que se pida otra cosa
- **Regla:** por defecto, ningún estrobo ni flash pasa de 3 destellos por segundo. Un flash por beat
  entre 50 y 150 BPM (0,83-2,5 Hz) cumple el límite; las subdivisiones (1/2 o 1/4 de beat) por encima
  de 90 BPM ya no. Superar el límite requiere desactivarlo de forma explícita.
- **Por qué:** es la recomendación de la Epilepsy Foundation para personas fotosensibles, y el estrobo
  sostenido cansa a cualquiera.
- **Aplica a:** Piloto | Chaser | RGBMatrix | Consola
- **Contexto:** todos; obligatorio en boda y corporativo.
- **Configurable:** máximo de destellos por segundo (por defecto, 3); desactivarlo solo en la
  configuración del show.
- **En OrchidLights:** el piloto limita el ritmo de los acentos y de los chasers de flash; un linter
  avisa si un chaser en Beats con `speed` ×2 o ×4 supera los 3 Hz al BPM previsto.
- **Fuente:** "Pinnacle 20 - Patent US12696367", pp. 19-20; "arXiv - Zhao et al (2025)", p. 11.
- **Solidez:** alta.

### R-MUS-31 · Modo sonido clásico para rigs pequeños
- **Regla:** ofrece el modo que traen las mesas DJ. Un banco de 8 escenas (o un chaser) avanza un paso
  con cada golpe de bajo, con un intervalo mínimo entre golpes. Si se pone la velocidad a 0, el efecto
  queda quieto hasta el siguiente pico. También un modo automático por tiempo (velocidad + fundido) y
  un tap que avanza a mano.
- **Por qué:** con dos PAR y una cabeza, para un DJ móvil esto ya «funciona», y es lo que espera.
- **Aplica a:** Chaser | Consola
- **Contexto:** dj-movil, boda
- **Configurable:** intervalo mínimo entre golpes, fundido (0-30 s), velocidad automática (hasta
  5 min por paso), banda de disparo (graves, medios, agudos).
- **En OrchidLights:** disparadores por audio de la consola que avanzan un chaser; modo de
  respaldo cuando el piloto está desarmado.
- **Fuente:** "ADJ - DMX Operator 384", pp. 13 y 16; "Chauvet DJ - Obey 70", p. 15;
  "Stairville Thomann - DMX-Master 3-FX", pp. 36-37; "Daslight - Daslight 5 Manual ES", p. 68 (Pulse);
  "ADJ - myDMX GO User Manual", p. 36 (Pulse); "ChamSys - MagicQ Audio", p. 2; "Lumikit - Lumikit SHOW
  2026", pp. 22-23 (picos de graves, medios y agudos).
- **Solidez:** alta.

### F. Variedad y criterio

### R-MUS-32 · Las reglas fijas «género o emoción → patrón» quedan formulaicas
- **Regla:** no hagas que el piloto se limite a asignar un patrón por clase. Que alterne entre varias
  opciones de cada clase con pesos, que no repita el último look, que cambie en la línea de frase y que
  funda o corte según la energía.
- **Por qué:** en las evaluaciones, los métodos por reglas fijas son los peores, sobre todo en ritmo y
  en suavidad, y apenas mejoran a lo aleatorio.
- **Aplica a:** Piloto
- **Contexto:** todos los musicales
- **Configurable:** mínimo de opciones por rol y energía (propuesta inferida: 3); penalización por
  repetición.
- **En OrchidLights:** usa `weight` para variar; que el piloto evite repetir la misma función en dos
  entradas seguidas.
- **Fuente:** "arXiv - Zhao et al (2025)", p. 9 (sobre 7: humano 4,51, reglas 2,67; las reglas sacan
  2,54 en ritmo y 2,56 en suavidad); "arXiv - AuraLuxMuse Aesthetic Stage Lighting Design with Music and
  Expert Guidance 2026", p. 8 (EGSS: reglas 2,81, aleatorio 2,71, recuperación por similitud 3,27).
- **Solidez:** media.

### R-MUS-33 · La densidad de cambios sigue al ritmo, sin saturar
- **Regla:** cuántos cambios hay por frase depende del tempo y la densidad rítmica: pocos con música
  lenta y muchos con música rápida, sin llegar a abrumar al público. Por defecto, mejor pocos efectos a
  la vez: una capa de movimiento, una de color y, de vez en cuando, un acento.
- **Por qué:** los diseñadores calculan la frecuencia de cambios para apoyar la música; el público de
  club pide inmersión y sencillez.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** máximo de cambios por frase y energía. Propuesta inferida: low 1 cada 2 frases;
  mid 1 por frase; high hasta 1 de color por compás.
- **En OrchidLights:** el `hold` por rol y un límite global de cambios por frase.
- **Fuente:** "arXiv - AuraLuxMuse 2026", p. 5 (frecuencia de cambios para apoyar la narrativa sin
  abrumar) y p. 14 (el ritmo se correlaciona con la proporción de movimiento, 0,70, y la entropía de
  atributos, 0,69); "TU Delft - Glowing strings and dancing puppets", p. 22 (el público pide luz
  mínima, sincronía e inmersión).
- **Solidez:** media (las cifras son inferidas).

### R-MUS-34 · Al empezar un tema, luz básica hasta tener el tempo; no decidas por género en directo
- **Regla:** en los primeros segundos de un tema, mientras no haya tempo fiable, usa acciones básicas
  (flash simple o el look anterior). No cambies de estilo por el género detectado: clasificar el género
  necesita unos 15 s de audio y llega con unos 22 s de retraso. Detectar el tempo lleva menos de 1 s
  en un buen sistema y hasta 5-30 s en uno malo.
- **Por qué:** una decisión que llega 20 s tarde ya no acompaña al tema.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil
- **Configurable:** «look de espera» mientras no hay tempo; estilo por set elegido por el operador.
- **En OrchidLights:** si el reloj no tiene beat, el piloto mantiene el look actual y la capa `tempo`
  no se mueve.
- **Fuente:** "Pinnacle 20 - Patent US12696367", p. 24; "Comillas ICAI - Sanchez - Music Detecting
  Light System", p. 10; "Swarthmore - Petre - Synaesthesia", p. 47.
- **Solidez:** media.

### R-MUS-35 · Misma correspondencia dentro de una sección; contraste entre secciones
- **Regla:** dentro de una sección, mantén la misma relación sonido → luz (por ejemplo, el bombo
  siempre en el mismo grupo). Cambia la relación, o alterna entre luz sincronizada y no sincronizada,
  solo al pasar de sección.
- **Por qué:** una correspondencia consistente se percibe como natural; si varía sin motivo, parece
  aleatoria. El contraste entre secciones mantiene la atención.
- **Aplica a:** Piloto | RGBMatrix | Chaser
- **Contexto:** electronica-club
- **Configurable:** no.
- **En OrchidLights:** el piloto solo cambia el look, que define la correspondencia, en las líneas de
  `section` y `phrase`.
- **Fuente:** "TU Delft - Glowing strings and dancing puppets", pp. 23-24 y 78-81 (inmersión 8,3 con
  luz reactiva y consistente frente a 6,2 sin reactividad, d = 1,05; la variante inconsistente pareció
  aleatoria).
- **Solidez:** media.

### R-MUS-36 · Un canal «actividad» lleva la excitación como un fader continuo
- **Regla:** permite que algunos canales (zoom, velocidad de un efecto, nivel de humo) sigan de forma
  continua el nivel de excitación de la música, escalado a un rango.
- **Por qué:** da respuesta fina sin cambiar de look.
- **Aplica a:** Piloto | Rig/patch
- **Contexto:** electronica-club, dj-movil
- **Configurable:** canal, rango mínimo y máximo, suavizado.
- **En OrchidLights:** **hueco:** la energía es discreta (low/mid/high). Aproximación: `speed` por
  regla.
- **Fuente:** "Limbic Media - MaestroDMX", p. 25 (el atributo ACTIVITY escala el nivel a 0-255; ZOOM
  oscila a un ritmo proporcional a la excitación).
- **Solidez:** media.

### G. DJ y operación

### R-DJ-01 · Guion por canción para los momentos clave; piloto para el resto
- **Regla:** programa a mano (en una línea de tiempo) los temas que lo merecen (primer baile, entrada,
  canción insignia) y deja el resto al automático. Cuando el sistema no sabe en qué parte del tema
  está, usa una escena por defecto.
- **Por qué:** un guion solo es mejor que el automático cuando hay tiempo para hacerlo, y ese tiempo no
  existe para cada tema.
- **Aplica a:** Piloto | Consola
- **Contexto:** boda, dj-movil, concierto-pop
- **Configurable:** lista de temas con guion; escena por defecto.
- **En OrchidLights:** un Show por tema clave, lanzado a mano o por cue, con el piloto armado para el
  resto.
- **Fuente:** "SoundSwitch - User Guide", pp. 3-4 y 29 (los autoloops son el respaldo; guiones por
  tema; autoscript); "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", p. 70 (escena por
  defecto sin información de frase); "ENTTEC - DMXIS User Manual", p. 24 (un banco por canción);
  "Erasmus Rotterdam - Translating Sound and Light technicians in live electronic music events",
  p. 41 (cues sobre la forma de onda).
- **Solidez:** alta.

### R-DJ-02 · El operador manda, y AUTO devuelve el control al piloto
- **Regla:** cualquier toque a mano en una capa (mood, banco, color, estrobo) se la quita al
  automático; el botón AUTO de esa capa se la devuelve al instante. El operador puede tocar a la vez
  que el automático trabaja.
- **Por qué:** el operador sabe cosas que la música no dice (el brindis, la tarta), pero no debe tener
  que desarmar todo para meterlas.
- **Aplica a:** Consola | Piloto
- **Contexto:** todos los musicales
- **Configurable:** `manualHold` en compases (por defecto, 16) o «hasta pulsar AUTO».
- **En OrchidLights:** `manualHold: 16` ya existe; falta un botón AUTO por capa que la devuelva sin
  esperar.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 17-18 y 70;
  "Pangolin - Lasershow Designer QuickShow", p. 48 («como dos laseristas a la vez»);
  "Limbic Media - MaestroDMX", p. 48; "Stairville Thomann - DMX-Master 3-FX", p. 38 (ajuste manual
  sobre el automático hasta Release).
- **Solidez:** alta.

### R-DJ-03 · Pads de mood, color y estrobo encima del piloto
- **Regla:** pon en la consola tres familias de pads, cada una con su AUTO. Mood: HIGH, MID, LOW.
  Color: R, G, B, M, Y, C, W y un color de usuario. Estrobo: FAST, MIDDLE, SLOW, OFF. Añade BLACK OUT y
  un master de brillo.
- **Por qué:** es la superficie que se pone en la controladora de un DJ: pocas decisiones, todas
  grandes.
- **Aplica a:** Consola | Paleta
- **Contexto:** dj-movil, electronica-club, boda
- **Configurable:** colores de los pads; tres velocidades de estrobo.
- **En OrchidLights:** los pads de mood son `orchidctl auto energy high|mid|low|auto`; los de color,
  botones `override` con paletas en un marco solo; el estrobo, acentos o botones flash.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 17-18, 63-64 y 70.
- **Solidez:** alta.

### R-DJ-04 · La luz sigue al crossfader
- **Regla:** al mezclar dos temas, la luz pasa de la del tema A a la del B en la misma proporción que
  el volumen del crossfader. Alternativas: cambio de golpe al pasar el 50 % o el 90 % del recorrido, o
  usar solo el upfader como intensidad.
- **Por qué:** la luz del tema que sale no debe quedarse puesta cuando ya suena el siguiente.
- **Aplica a:** Piloto | Rig/patch
- **Contexto:** electronica-club, dj-movil
- **Configurable:** fundir | cambiar al 50 % | cambiar al 90 % | upfader como intensidad.
- **En OrchidLights:** **hueco:** no hay entrada del mezclador del DJ. Podría llegar por MIDI desde la
  controladora del DJ.
- **Fuente:** "AlphaTheta - Patent US10708998", pp. 16-17; "SoundSwitch - User Guide", p. 28.
- **Solidez:** alta.

### R-DJ-05 · Acciones del DJ como disparadores
- **Regla:** acciones del DJ que la luz puede seguir:
  - subir el EQ de graves tira hacia el azul y bajarlo, hacia el rojo;
  - bajar el volumen oscurece, y la luz se recupera al soltar;
  - un loop o roll produce flashes al intervalo del roll durante unos beats;
  - saltar a un cue da intensidad máxima hasta el siguiente beat;
  - un scratch mueve el haz a izquierda y derecha con el plato.
- **Por qué:** la luz responde a lo que hace el DJ, no solo a la grabación.
- **Aplica a:** Piloto | Consola
- **Contexto:** electronica-club
- **Configurable:** la tabla acción → efecto.
- **En OrchidLights:** **hueco:** se necesitaría la entrada MIDI de la controladora y una tabla de
  «acciones del DJ».
- **Fuente:** "AlphaTheta - Patent US10708998", pp. 16-17; "AlphaTheta - Patent US10923151", p. 14.
- **Solidez:** media (son ejemplos de patente, sin evaluación).

### R-DJ-06 · La luz sigue al deck que suena
- **Regla:** la información de tempo y de frase la da el deck que está sonando (el master); se puede
  fijar a un deck concreto. Con la pista vacía, no se reproduce el macro del tema.
- **Por qué:** un deck preparado en cue no debe mover la luz.
- **Aplica a:** Piloto
- **Contexto:** electronica-club, dj-movil
- **Configurable:** AUTO, master o deck 1-4; usar o ignorar los decks 3-4.
- **En OrchidLights:** **hueco:** depende de R-MUS-18 (fuente del DJ).
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 19, 60, 63 y 69;
  "Avolites - Titan Linking PioneerDJ System", pp. 4-5.
- **Solidez:** media.

### R-DJ-07 · En el silencio, luz de ambiente, no apagón
- **Regla:** cuando dejan de sonar todos los temas, entra un modo de ambiente con su propio tempo,
  lento. El apagón en silencio es una opción desactivada por defecto. Antes de empezar, un bucle
  automático de presets entretiene al público.
- **Por qué:** una pista a oscuras entre temas parece una avería; el apagón es un recurso dramático y
  hay que elegirlo.
- **Aplica a:** Piloto
- **Contexto:** dj-movil, boda, corporativo, electronica-club
- **Configurable:** ambiente o apagón (por defecto, ambiente); tempo del ambiente; bucle previo al show
  (cambio cada 60 s, ver R-MUS-10).
- **En OrchidLights:** el ajuste «qué dejar en silencio» del piloto apunta a un look `[low]` lento.
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 60 y 65;
  "Limbic Media - MaestroDMX", p. 52 (Blackout On Silence, por defecto OFF); "ENTTEC - DMXIS User
  Manual", p. 26 (autorun para entretener antes del show); "ADJ - myDMX GO User Manual", p. 34.
- **Solidez:** alta.

### R-DJ-08 · Apagones musicales solo por grupos, y siempre con un fondo mínimo
- **Regla:** el automático puede apagar un grupo de focos por motivos musicales, pero solo si hay
  otros grupos encendidos. Mantén un nivel de fondo para que la pista nunca quede totalmente a negro:
  un fondo más alto da menos destellos, uno más bajo da más contraste.
- **Por qué:** el contraste da dinámica; el negro total en un baile social parece un fallo.
- **Aplica a:** Piloto
- **Contexto:** boda, corporativo, dj-movil. En club se tolera más oscuridad.
- **Configurable:** fondo (por defecto, 50 %); apagones musicales por grupo (por defecto, desactivados
  con un solo grupo).
- **En OrchidLights:** los looks `[low]` conservan un nivel base en los PAR; nunca dejar sin luz a
  todos los grupos a la vez salvo en un apagón explícito.
- **Fuente:** "Limbic Media - MaestroDMX", pp. 51-52; "TU Delft - Glowing strings and dancing
  puppets", p. 23.
- **Solidez:** media.

### R-DJ-09 · La luz frontal y la fija, fuera del automático
- **Regla:** bloquea la luz frontal o de servicio (la que ilumina personas, atril o mesa presidencial)
  a un valor fijo para todo el show. Ni los programas ni el master de nivel la tocan, y el master de
  nivel tampoco toca el pan, el tilt ni el zoom.
- **Por qué:** el automático no debe dejar a oscuras al que habla ni mover la luz que ilumina a las
  personas.
- **Aplica a:** Rig/patch | Consola | Piloto
- **Contexto:** boda, corporativo, concierto-pop
- **Configurable:** lista de canales o grupos bloqueados.
- **En OrchidLights:** las fijaciones frontales no aparecen en ninguna función con regla `auto` y van
  en su propio fader.
- **Fuente:** "ENTTEC - EMU Live Performance Lighting Software User Manual", p. 32 (Lock; el master
  Level no afecta a pan, tilt ni zoom); "ENTTEC - DMXIS User Manual", p. 22.
- **Solidez:** media.

### R-DJ-10 · Rigs por tamaño, y looks que sobreviven a un cambio de rig
- **Regla:** define el rig por paquetes (pequeño, mediano, grande; o un paquete de referencia de
  16 focos: PAR, barras, cabezas, estrobo, spot para la bola). Escribe los looks contra categorías de
  foco para que un show funcione en otra sala aunque cambien los focos. Las escenas «simples» están
  pensadas para 2 focos por categoría.
- **Por qué:** el DJ móvil vende paquetes y cambia de sala; reprogramar cada vez no es viable.
- **Aplica a:** Rig/patch | Piloto
- **Contexto:** dj-movil, boda
- **Configurable:** paquetes de rig.
- **En OrchidLights:** plantillas de proyecto S/M/L con grupos estables; las reglas se escriben sobre
  funciones que usan grupos y no focos sueltos.
- **Fuente:** "SoundSwitch - User Guide", p. 16 (hasta siete venues; S/M/L para DJ móvil);
  "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", pp. 8-9 y 14.
- **Solidez:** alta.

### R-DJ-11 · Tres familias de foco, cada una con su papel
- **Regla:** usa como mínimo tres tipos de foco con papeles distintos: barridos rápidos (cabezas o
  scanners), lavado de fondo (PAR) y flashes para los momentos de máxima intensidad (estrobos).
- **Por qué:** cada familia traduce una parte distinta de la música; con una sola, todo suena igual.
- **Aplica a:** Rig/patch | Piloto
- **Contexto:** electronica-club, dj-movil
- **Configurable:** no.
- **En OrchidLights:** reparte los roles: los PAR en `look` y `color`, las cabezas en `look` y
  `position`, los estrobos solo en `accent`.
- **Fuente:** "Erasmus Rotterdam - Translating Sound and Light", p. 41; "AlphaTheta - rekordbox 7
  LIGHTING Mode Operation Guide", p. 8.
- **Solidez:** media.

### R-DJ-12 · Busking como un DJ: meter y sacar capas, mirando a la pista
- **Regla:** en directo, se trabaja como un DJ: se meten y se sacan elementos según el BPM y la
  energía de la sala. El operador mira a la pista y no al DJ. En eventos de día, tonos más claros.
- **Por qué:** la luz responde también al público, no solo a la música.
- **Aplica a:** Consola
- **Contexto:** electronica-club, dj-movil, boda
- **Configurable:** no.
- **En OrchidLights:** la consola de directo se organiza por capas (ver ideas), no por escenas
  completas.
- **Fuente:** "Erasmus Rotterdam - Translating Sound and Light", p. 43; "TU Delft - Glowing strings
  and dancing puppets", p. 23 (el directo con DJ es un diálogo).
- **Solidez:** media.

### R-DJ-13 · Pacta con el DJ los colores y las prohibiciones
- **Regla:** antes del bolo, pregunta al DJ o artista por sus colores de marca y por lo que no quiere
  (por ejemplo, cegadoras hacia la cabina). Respétalo, pero manteniendo tu criterio: un punto medio.
- **Por qué:** es habitual que el DJ pida no cegarle o mantener sus colores.
- **Aplica a:** Paleta | Piloto
- **Contexto:** electronica-club, concierto-pop, corporativo
- **Configurable:** colores preferidos (con más `weight`) y familias prohibidas (cegadora, estrobo).
- **En OrchidLights:** ajustes del show: pesos de las paletas de marca y desactivar acentos concretos.
- **Fuente:** "Erasmus Rotterdam - Translating Sound and Light", p. 44.
- **Solidez:** media.

### R-DJ-14 · Humo y efectos especiales: botón, temporizador y blackout
- **Regla:** el humo, la bola de espejos y las llamas no los mueve el piloto. Van con botón flash
  (momentáneo) o enclavable, el humo con temporizador (intervalo + duración), y con la opción de
  apagarse al pulsar BLACK OUT.
- **Por qué:** son recursos con consecuencias físicas (detectores de humo, seguridad) y hay que
  dosificarlos.
- **Aplica a:** Consola | Rig/patch
- **Contexto:** todos
- **Configurable:** valores de encendido y apagado, intervalo y duración del humo, «seguir al
  blackout».
- **En OrchidLights:** botones flash en la fila de efectos; el humo con un chaser de dos pasos
  (encendido durante N s, apagado durante M s).
- **Fuente:** "AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide", p. 66; "Limbic Media -
  MaestroDMX", pp. 41-43; "Lumikit - Lumikit SHOW 2026", p. 18 (humo solo mientras se pulsa);
  "ADJ - myDMX GO User Manual", p. 29.
- **Solidez:** alta.

### R-DJ-15 · Un submaster por tipo de foco, con Flash y Solo
- **Regla:** cada tipo de foco tiene su submaster de intensidad, un Flash (a blanco o a tope mientras
  se pulsa) y un Solo (apaga el resto). Decide por grupo qué responde al estrobo y a la cegadora
  globales. Prevé un «último preset mientras se pisa» para disparar cegadora o estrobo en varios
  puntos de un tema.
- **Por qué:** el operador necesita sacar o meter una familia entera de un gesto.
- **Aplica a:** Consola
- **Contexto:** dj-movil, electronica-club, boda, concierto-pop
- **Configurable:** grupos, y si responden o no a los acentos globales.
- **En OrchidLights:** sliders de nivel por grupo + botón flash + botón solo en la consola de directo.
- **Fuente:** "ADJ - myDMX GO User Manual", p. 32; "Daslight - Daslight 5 Manual ES", p. 69;
  "Limbic Media - MaestroDMX", pp. 45-46; "ENTTEC - DMXIS User Manual", p. 28.
- **Solidez:** media.

---

## 2. Valoración de las fuentes

| Documento | Utilidad | Qué da o por qué no sirve |
|---|---|---|
| AlphaTheta - rekordbox 7 LIGHTING Mode Operation Guide | alta | Modelo completo: matriz mood × banco × frase → escena, pads AUTO, ambiente, retardo ±500 ms, deck en antena |
| AlphaTheta - rekordbox 7 Phrase Edit Operation Guide | media | Tipos de frase y el «Fill in» (últimos 4 beats de Intro, Up y Chorus); edición manual de la estructura |
| Pioneer DJ - Patent US10492276 (subida / fraccionamiento de notas) | alta | La mejor fuente sobre el build-up: riser → brillo que sube; redoble 4 → 8 → 16 → parpadeo; fill → bajada de brillo |
| Pioneer DJ - Patent US10512139 (rejilla de beat) | media | Ajuste de los cambios al beat; detección del compás con bombo en 1-3 y caja en 2-4; presets de «imagen» |
| Pioneer DJ - Patent US10390410 (tema por estructura) | media | Diseñar por tipo de sección en el tema más completo y reutilizar por género; subinformación (tono, dinámica, 4/8/16 beats) |
| AlphaTheta - Patent US10708998 (posición de beat) | alta | Acciones del DJ → efectos (EQ, volumen, loop, cue, crossfader); unidad mínima = beat |
| AlphaTheta - Patent US10923151 (operaciones DJ) | baja | Familia de la anterior; añade scratch → haz y la línea de tiempo de luz sigue al cabezal |
| Pinnacle 20 - Patent US12696367 | alta | Cifras: ≤50 ms, ≤3 destellos/s, ataque y caída en fracciones de nota, bloqueo, ambigüedad mitad/doble |
| SoundSwitch - User Guide | alta | Autoloops como respaldo frente a guiones por tema; posiciones con nombre; venues S/M/L; modos del crossfader |
| SoundSwitch - Fixture Manager Manual | nula | Editor de perfiles de foco (visto el índice) |
| Limbic Media - MaestroDMX | alta | Producto autónomo: sensibilidad del bombo por género, actividad ≠ volumen, fondo, apagones por grupo, paletas agrupadas, triggers |
| MADRIX - Sound2Light y Music2Light | baja | Catálogo de efectos de píxel; útil solo por los valores por defecto del Frequency Flash (96 Hz, 80 %, 22 %) |
| Lightkey - Beat Control (cap 12) | alta | Fuente de beat global, tap de 4 golpes, ×2/÷2, alinear beat y downbeat, preferencia por el reloj del DJ |
| Lightkey - Presets and Sequences (cap 9) | alta | Cuantización, quantum, desfase, multiplicador como rejilla compartida; presets modulares |
| Obsidian - ONYX Beat Editor | media | ÷2/×2 ante cambios de tempo, fader de beat, rates globales acumulativos |
| ChamSys - MagicQ Audio | media | 7 bandas, modos de audio (nivel, bump con divisor 2-16, BPM, salto por nivel), respuestas decay/pulse |
| Avolites - Titan Linking PioneerDJ System | baja | BPM desde el deck master de Pro DJ Link; triggers por banda con nivel automático |
| UDistrital - Control DMX basado en señales audibles | baja | Pasa banda de 125 Hz para el ritmo; prototipo con Arduino |
| UNAM - Las discotheques móviles (tesina) | nula | Historia cultural del sonidero; sin reglas de luz (visto el índice) |
| Elation - DMX 101 | nula | Fundamentos de DMX |
| Chauvet - DMX Primer | nula | Fundamentos de DMX |
| Erasmus Rotterdam - Translating Sound and Light (MA) | media | Etnografía de técnicos: busking «como DJ», tres familias de foco, mirar a la pista, peticiones del DJ |
| TU Delft - Glowing strings (MSc) | media | Datos: la luz reactiva mejora la inmersión (8,3 frente a 6,2); correspondencia consistente; el público pide luz mínima y sincronía |
| arXiv - AuraLuxMuse (2026) | media | Ejes de estilo (color, brillo en lux, zona, ritmo), rúbrica de evaluación, densidad de cambios; reglas ≈ aleatorio |
| arXiv - Zhao et al (2025) | media | Evaluación: las reglas fijas puntúan 2,67/7 frente a 4,51 del humano; el tono no codifica emoción; saturación al 100 % |
| arXiv - Stage Light is Sequence2 (2026) | baja | Confirma el uso de colores puros; varias luces por imitación |
| EAI - Bonde Hansen Triantafyllidis (Aalborg 2018) | media | Tabla de señales de luz por emoción; la sincronía al beat no transmite tristeza; el croma y el valor pesan más que el tono |
| ISMIR 2014 - Yadati et al | media | Definición de drop (subida → reentrada del bajo), en fronteras de segmento |
| arXiv - Zehren et al (2020) | alta | Reglas de estructura en EDM: frases de 2^n compases, cambios en el downbeat de cada periodo de 4 compases |
| MIT - Wilson - LightShow (MEng 2023) | baja | Vocabulario de eventos (fundido, constante, flash, estrobo); el nivel de abstracción tipo «flash verde en cada bombo del estribillo» |
| MIT Media Lab - Randall (2002) | baja | Sobre todo hardware; idea: usar la actividad del público como entrada |
| Swarthmore - Petre (2007) | baja | Estrobo inteligente: auto, golpes y patrón tecleado; canal «seguidor» para énfasis; tiempo hasta estimar el tempo |
| Comillas ICAI - Sanchez (TFG 2020) | baja | Clasificar el género tarda ~22 s; nueva canción detectada por silencio |
| UAM - Morales (TFG 2019) | baja | Analizadores con pesos configurables (alegría, tristeza, ira) para luz de videojuego |
| Pangolin - QuickShow | media | Virtual LJ (cues cada N beats, en orden o al azar), tocar junto al automático, canales escalonados o suaves, crítica del beat por audio |
| ENTTEC - EMU | media | Bandas de audio, oscilador en compases, Lock de la luz frontal, attack/release |
| ENTTEC - DMXIS | media | Fundido inteligente (las ruedas saltan a mitad), banco con tempo por canción, autorun, «último preset mientras se pisa» |
| Daslight 5 (ES) | media | Modos de conducción BPM y Pulse, división de beat, diales en vivo (velocidad 0-7, fase, tamaño), mezclador por grupo |
| ADJ - myDMX GO | alta | Modelo de capas en vivo casi idéntico al del piloto: color, movimiento, flash, especiales, submasters, presets; sincronía BPM, Pulse y Link |
| ADJ - myDMX 3.0 | no revisado | No leído por presupuesto |
| ADJ - DMX Operator 384 | media | Modos manual, auto y audio; fundido «solo pan/tilt» frente a «todo» |
| Chauvet DJ - Obey 70 | baja | Confirma el modo música (banco de 8 escenas al ritmo) y el modo auto |
| Chauvet DJ - ShowXpress User Manual | baja | Transición fade/snap por canal en cada paso |
| Chauvet DJ - ShowXpress DMX-AN Guide | no revisado | No leído por presupuesto |
| Thomann - Master DMX I y MK II (ES) | no revisado | No leído por presupuesto |
| Stairville - DMX-Master 3-FX (ES) | media | Generador de movimiento (ola, 180°, aleatorio, pasos de 45°), modo música con intervalo entre golpes, auto-beat |
| Showtec - Creator 1024 (ES) | baja | Controlador de paletas y formas sin modo musical (visto el índice) |
| Elation - EmulationPro | baja | BREAK pausa todos los chasers; tempo para chases |
| Lumikit SHOW 2026 | media | Plantillas de 64 escenas (Stop/Slow/Fast/Alt, códigos de color), funciones extra, ACAP, OS2L BEAT/BUTTON en los temas |

---

## 3. Ideas para la app

1. **Matriz de mapeo del piloto (sección × energía × banco → función)**, editable como la «Macro
   Mapping» de rekordbox, con excepción por tema. (rekordbox LIGHTING pp. 21-22 y 51; US10390410
   pp. 12-13)
2. **Dimensión «banco» de color** (COOL/NATURAL/HOT/SUBTLE/WARM/VIVID/CLUB) por tema o set, con
   AUTO BANK. (rekordbox LIGHTING pp. 9, 17-18 y 57; MaestroDMX p. 53)
3. **Detectores de subida, redoble y fill**: graves estables + agudos que suben → `build`; golpes por
   compás 4 → 8 → 16 → `roll`; bombo que calla en los últimos 4 beats → `fill`. Con una capa de rampa
   (intensidad y estrobo de inicio a fin). (US10492276 pp. 24-27; rekordbox LIGHTING p. 40)
4. **Fuentes de tempo del DJ**: Ableton Link, MIDI Clock, OS2L (BEAT para el tempo y BUTTON con
   comandos guardados en los cues de cada tema en VirtualDJ) y Pro DJ Link (frases de rekordbox).
   (Lightkey cap 12 p. 5; Lumikit pp. 107-108; rekordbox LIGHTING p. 69; Avolites pp. 4-5)
5. **Ajuste de retardo de la luz** de −500 a +500 ms. (rekordbox LIGHTING pp. 60 y 62)
6. **Cuantización y rejilla de fase compartida** para todas las funciones en Beats (quantum, desfase,
   «arrancar en el 1»). (Lightkey cap 9 p. 14)
7. **Entrada MIDI de la controladora del DJ** con una tabla de acciones → efectos: crossfader (fundir
   o cambiar al 50 % / 90 %), EQ de graves, volumen, loop/roll, salto a cue, scratch.
   (US10708998 pp. 16-17; US10923151 p. 14; SoundSwitch UG p. 28)
8. **Plantilla de consola «DJ busking»**:
   - pads de mood H/M/L + AUTO;
   - pads de banco;
   - pads de color R G B M Y C W U + AUTO;
   - estrobo FAST/MID/SLOW/OFF + AUTO;
   - fila flash: BLACK OUT, cegadora, estrobo, humo, FREEZE, BUILD;
   - submasters por tipo de foco con Flash y Solo;
   - posiciones con nombre: DJ, pista, público, tarta;
   - tap, ×2, ÷2, sync de fase y downbeat.

   (rekordbox LIGHTING pp. 17-18; myDMX GO pp. 23-36; MaestroDMX pp. 41-43)
9. **Plantillas de proyecto por tamaño de rig (S/M/L)** y una plantilla de 64 escenas en páginas
   Stop/Slow/Fast/Alt con la convención de letras de color, más 12 funciones extra.
   (SoundSwitch UG p. 16; rekordbox LIGHTING p. 8; Lumikit pp. 16-18)
10. **«Personalidades» del piloto** (Party, Dance, Energetic, Chill, Ambient, Still) que fijan de golpe
    la excitación, el fondo, el rango y la velocidad del movimiento y la densidad de cambios.
    (MaestroDMX pp. 50-52)
11. **Linter de show**:
    - estrobo o chaser por encima de 3 Hz al BPM previsto;
    - ruedas de color o gobo con fundido;
    - chasers rítmicos en Time en vez de Beats;
    - funciones que mezclan color y posición con un rol de una sola capa;
    - looks sin variantes por energía;
    - focos frontales dentro de reglas del piloto.

    (Pinnacle p. 19; DMXIS p. 25; R-MUS-27; EMU p. 32)
12. **Envolventes predefinidas para los pasos de flash** (ataque y caída en fracciones de nota según la
    velocidad, tabla de Pinnacle). (Pinnacle p. 16)
13. **Canal «actividad»**: la excitación continua llevada a un canal (zoom, nivel de humo, velocidad).
    (MaestroDMX p. 25)
14. **Bucle previo al show y modo ambiente con tempo propio**. (DMXIS p. 26; myDMX GO p. 34;
    rekordbox LIGHTING p. 65)
15. **Temporizador de humo** (intervalo y duración) y opción «seguir al blackout» para los efectos
    especiales. (MaestroDMX p. 43; rekordbox LIGHTING p. 66)
16. **Acciones de pedal** (un clic, doble clic, mantener; «último preset mientras se pisa» para la
    cegadora). (DMXIS p. 28; EMU p. 18)
17. **Rúbrica de autoevaluación para el asistente** con los ejes de los expertos de AuraLuxMuse:
    armonía de color, control del brillo, reparto por zonas, tempo rítmico y narrativa; y los del
    público: alineación rítmica, adecuación al tema y consistencia visual. (AuraLuxMuse pp. 11 y 13)
18. **Mando de brillo con niveles con nombre** (Dark/Dim/Moderate/Bright/Intense, con su equivalencia
    en lux) y de zona (Peripheral…Dominant) en la regla o en el look. (AuraLuxMuse pp. 13-14)
19. **Paleta extraída de la portada del disco** o de la imagen del artista como banco de color.
    (MIT Wilson, índice 6.4.4: «Matching Album Art Colors»)
20. **Actividad del público como entrada** (sensores o cámara) para modular la energía.
    (MIT Media Lab Randall pp. 1-3)

### Huecos del modelo actual del piloto (lo que no puede expresar todavía)

- **Tipo de sección** (Intro/Verse/Up/Chorus/Bridge/Down/Outro): solo hay energía y los eventos
  phrase/section/drop/break. → R-MUS-04.
- **Subida (build) como evento o estado con rampa**, **redoble** y **fill**: no hay `enter: build`,
  `roll` ni `fill`, ni una capa que haga rampas de intensidad o de estrobo a lo largo de N compases.
  → R-MUS-05, R-MUS-06 y R-MUS-07.
- **Banco o familia de color** por tema o set con AUTO. → R-MUS-25.
- **Intensidad como capa**: no hay una capa de dímer o master que el piloto module con la energía, la
  subida o el fill.
- **Transición por regla**: no se puede decir «esta entrada corta» o «esta funde N beats», ni
  separar canales que funden de canales que saltan. → R-MUS-08 y R-MUS-12.
- **Cuantización y fase de las pulsaciones manuales** y arranque en el 1 de los chasers. → R-MUS-01 y
  R-MUS-02.
- **Pausar o congelar los chasers en el break** (BREAK/FREEZE). → R-MUS-09.
- **Respuesta continua a la excitación** (la energía tiene 3 niveles). → R-MUS-36.
- **Disparo por audio con bloqueo** para acentos reactivos (el piloto es de reloj). → R-MUS-14 y
  R-MUS-31.
- **Límite de seguridad del estrobo** como ajuste del show. → R-MUS-30.
- **Densidad máxima de cambios por frase** y antirrepetición explícita. → R-MUS-32 y R-MUS-33.
- **Entrada del DJ** (Link, MIDI Clock, OS2L, Pro DJ Link, crossfader, EQ, deck en antena) y
  **retardo de la luz**. → R-MUS-18, R-MUS-19, R-DJ-04, R-DJ-05 y R-DJ-06.
- **AUTO por capa** para devolverla al instante sin esperar a `manualHold`. → R-DJ-02.

---

## 4. Contradicciones y gusto

- **Sincronía exacta o ambigüedad.** Unos expertos quieren la luz clavada al audio y otros solo
  coincidir en los clímax, alternando partes sincronizadas y libres (TU Delft pp. 23-24). Los
  participantes prefirieron la correspondencia consistente (pp. 80-81). → Mando: «sincronía» de
  estricta a libre, y alternancia por sección.
- **Beat por audio o tap.** Pangolin no confía en la detección por audio y prefiere el tap (p. 47).
  MaestroDMX y Pinnacle construyen todo sobre ella (MaestroDMX p. 16; Pinnacle p. 21). Lightkey y
  myDMX GO dicen que el reloj del DJ es lo más fiable. → Prioridad de fuentes configurable.
- **Luz por emoción o por beat.** En Aalborg, la luz por emoción transmite mejor la tristeza y empata
  en alegría (p. 7). Zhao y McDonald encuentran poca relación entre tono y emoción, y la emoción es la
  métrica más floja del humano (Zhao p. 9). → Usa la emoción para la intensidad, la velocidad y la
  suavidad, no para el tono.
- **Oscuridad o fondo.** MaestroDMX pone un fondo del 50 % y desactiva por defecto el apagón en
  silencio y los apagones musicales (pp. 51-52). En club, los expertos usan la oscuridad porque el
  sonido llena (TU Delft p. 23). → Fondo mínimo según el contexto: alto en boda o corporativo, bajo en
  club.
- **Estrobo.** Hay quien busca la euforia con estrobos y mucho humo (TU Delft p. 24) frente al límite
  de 3 destellos/s (Pinnacle p. 19). Algunos DJ piden no usar cegadoras (Erasmus p. 44). → Límite de
  seguridad por show, con cegadora y estrobo activables por separado.
- **Crossfader: fundir o cambiar.** La patente funde en proporción al volumen (US10708998 p. 17);
  SoundSwitch ofrece además cambiar al 50 % o al 90 % (p. 28). → Elección por estilo de mezcla.
- **Plantilla genérica o guion por tema.** Lumikit y los autoloops dan plantillas; Greg ata cues a la
  forma de onda de cada tema (Erasmus p. 41); SoundSwitch combina las dos cosas. → Guion para los
  temas clave y piloto para el resto (R-DJ-01).
- **Complejidad.** Los expertos de AuraLuxMuse prefieren más complejidad en concierto y
  entretenimiento, y el público prefiere el diseño manual (p. 7). Los clubbers piden luz mínima
  (TU Delft p. 22) y un rig mínimo puede funcionar mejor (Erasmus pp. 42 y 44). → Densidad de cambios
  y concurrencia como mandos, no como valores fijos.
- **Paletas: puras o con matices.** Con humo y en directo, colores puros (Zhao p. 4; SeqLight p. 2);
  los bancos SUBTLE, NATURAL y WARM de rekordbox y los colores de marca del DJ los matizan. → La
  saturación mínima va en el banco.
- **Modo sonido o reloj musical.** Las mesas baratas avanzan con cada golpe de bajo (Stairville p. 37;
  Obey 70 p. 15); el piloto decide en líneas de compás y de frase. Los dos son útiles: el primero para
  rigs mínimos o como respaldo, el segundo para el show.
- **Duración del look.** Las fuentes van de una frase a 60 s (myDMX GO p. 34) o a lo que marque el
  operador (Pangolin p. 46); ninguna da una regla firme. → `hold` por rol, editable.
