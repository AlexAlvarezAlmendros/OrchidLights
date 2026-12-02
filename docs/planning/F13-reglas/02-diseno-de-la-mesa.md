# Guía MESA · Diseño y preparación de la consola para directo

Fuentes: carpeta `IA-OrchidLights/3-Diseno-y-configuracion-de-la-mesa/` (incluida `Controladores-MIDI/`).
Foco: cómo preparan los profesionales una mesa para un show musical improvisado (busking), para que
OrchidLights genere sola una consola virtual buena.

Notas de lectura:
- Las páginas citadas son la **numeración impresa** del manual (cabecera o pie: «MagicQ User Manual 184 / 519»,
  «Lightkey User Guide 205», «grandMA3 … Page 1640 of 2337», «Page 12 of 24»). Donde el texto no trae número
  impreso se cita el capítulo o se indica «pág. PDF aprox.».
- Los identificadores R-MESA-NN no siguen el orden de lectura: están agrupados por tema.
- «Consola» = consola virtual de OrchidLights (frames, frames solo, páginas, botones toggle/flash/override,
  sliders, speed dials, cue lists, XY pads, MIDI).

---

## 1. Reglas

### 1.1 Lo que se prepara antes de tocar la consola: grupos

### R-MESA-01 · Un grupo por sistema, antes que nada
- **Regla:** al crear el proyecto, genera un grupo por **sistema** = tipo de foco × posición en el rig (p. ej.
  «Spots truss», «Wash truss», «Spots suelo», «Laterales», «Frontal», «Ciclorama arriba», «Ciclorama abajo»,
  «Píxeles») y un grupo «Todos los móviles». Los paletas, listas, efectos y masters de intensidad se construyen
  **por sistema**, nunca sobre el rig entero mezclado.
- **Por qué:** todo el trabajo de busking del taller de ETC se hace sistema a sistema (lavados, spots, laterales,
  ciclorama) y la página de consola se organiza por sistemas.
- **Aplica a:** Rig/patch, Consola
- **Contexto:** todos
- **Configurable:** criterio de agrupación (tipo+posición por defecto; alternativas: solo tipo, solo posición).
- **En OrchidLights:** `fixtureGroups` con nombre «<Tipo> <Posición>», rejilla `size` tomada del plano 3D
  (x de izquierda a derecha); un grupo extra «Todos los móviles». El asistente nombra todo lo que cuelga de un
  grupo con el nombre del grupo como prefijo.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 5, 7-8, 11-13; "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 15, 23; "Avolites - Titan Level 1 Training Guide V8.pdf", p. 6, 8 (grupo automático por tipo
  y grupos por truss «front, mid, back»); "LightShark - Manual de usuario v1.4 ES.pdf", p. 49 (autogrupo por
  modelo); "On Stage Lighting - ChamSys MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág. PDF aprox. 5-7
  (nombrar por función o posición, borrar grupos de un solo foco salvo especiales); "Obsidian - ONYX Fixtures and
  Groups (manual v4.10).pdf", p. 295 (grupos por lado y por músico).
- **Solidez:** alta

### R-MESA-02 · Variantes de orden de cada grupo: lados, espejo, aleatorio, filas y columnas
- **Regla:** para cada sistema en línea crea además las variantes de **orden de selección** que usan los
  efectos: izquierda→derecha, derecha→izquierda («Side Spot >» y «Side Spot <»), espejo del centro hacia fuera
  («Mirror Out»), de fuera hacia dentro («Mirror In») y aleatorio («Random»). Para paneles de píxeles, grupos de
  **filas, columnas y diagonales**.
- **Por qué:** el abanico de posiciones y los efectos se reparten en el orden en que están seleccionados los
  focos; sin estas variantes no hay ondas en espejo ni barridos de un lado.
- **Aplica a:** Rig/patch, EFX, RGBMatrix
- **Contexto:** todos
- **Configurable:** qué variantes crear (por defecto: L→R, R→L, espejo fuera, espejo dentro; aleatorio solo
  para LED/píxel).
- **En OrchidLights:** el orden de la lista de fixtures de un EFX es el orden de propagación (serial/asimétrico):
  el generador de EFX ordena según la variante; para RGBMatrix, la rejilla del grupo. Las variantes se pueden
  guardar como grupos («Spots truss ⟷»).
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 7 (Cells Mirror Out), p. 12 (Side Spot > / <),
  p. 15 (Offset Mirror out / Mirror in), p. 18 (Cyc Pixels Random Group), p. 19 (Cyc Pixels Mirror Out);
  "ETC - Eos Family Magic Sheets Workbook.pdf", p. 15-16 (filas, columnas, diagonales del muro de píxeles);
  "Avolites - Titan Level 1 Training Guide V8.pdf", p. 8-10 (pares/impares, copias del grupo «All» con orden
  especial «from the outside edges of the truss inwards», renombradas «so you know it has a special order»);
  "Obsidian - ONYX Fixtures and Groups (manual v4.10).pdf", p. 284-286, 292 (Every X, Divide, Mirror; el mismo
  grupo 1-24 o 24-1 da abanicos opuestos); "ChamSys - MagicQ Palettes (manual v1.9.2).pdf", p. 93 (abanico normal,
  invertido, hacia el centro, desde el centro, aleatorio); "MA Lighting - grandMA3 Groups (cap 1.27 manual
  v2.5).pdf", p. 1408 («The order and grid information are essential… when creating Phasers»); "ETC High End - Hog
  5 Groups and Palettes (caps 7-8).pdf", p. 212.
- **Solidez:** alta

### R-MESA-03 · Curvas de abanico y «partes»
- **Regla:** cuando generes posiciones en abanico ofrece cuatro curvas: **lineal**, **flecha** (el centro hacia
  un lado y los extremos hacia el otro), **tirar del centro** (extremos quietos) y **tirar de los extremos**
  (centro quieto); y tres modos de grupo: todo en una línea, abanico dentro de cada subgrupo, o cada subgrupo
  como si fuera un foco. «Partes = N» repite el abanico N veces a lo largo de la selección.
- **Por qué:** son las opciones de abanico que una mesa profesional da para que un «fan» no sea siempre la misma
  V lineal.
- **Aplica a:** Scene, Paleta
- **Contexto:** todos
- **Configurable:** curva (lineal por defecto), modo de grupo, partes (1 por defecto, 1-8).
- **En OrchidLights:** función del generador de escenas de posición: `fan(grupo, ancho°, curva, partes)` que
  escribe pan/tilt por foco. Aproximación: no existe en el motor; es lógica del asistente.
- **Fuente:** "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Controlling Fixtures» (Complex fan).
- **Solidez:** media

### R-MESA-04 · El orden de los grupos imita el rig real
- **Regla:** coloca los focos en la rejilla del grupo tal y como cuelgan (izquierda a derecha vistos desde el
  público, y por filas de truss), y recorta la rejilla a los focos usados.
- **Por qué:** un efecto «de izquierda a derecha» solo se ve así si la rejilla coincide con el escenario.
- **Aplica a:** RGBMatrix, Rig/patch
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** construir la rejilla de cada `fixtureGroup` a partir de `stage.x/z` del plano; avisar si
  dos focos caen en la misma celda o si el orden de la rejilla contradice el plano.
- **Fuente:** "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Pixelmaps» (Group Layouts: «get the
  layout as close as possible to the real fixtures»); "ETC - Eos Family Magic Sheets Workbook.pdf", p. 23, 29-30;
  "LightShark - Manual de usuario v1.4 ES.pdf", p. 68 (respetar las posiciones reales; arriba-izquierda = X0,Y0;
  los huecos cuentan; sin rejilla el efecto es lineal), p. 75 (24 direcciones en rejilla frente a 4 en línea);
  "On Stage Lighting - ChamSys MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág. PDF aprox. 24 (numerar
  los focos con orden lógico «FROM THE START»).
- **Solidez:** alta

### R-MESA-05 · Focos «especiales» fuera de los efectos globales
- **Regla:** el foco fijo a un objetivo (cabina del DJ, novios, atril) va en un grupo «Especiales» y **no** entra
  en los grupos sobre los que corren efectos de movimiento globales.
- **Por qué:** en Avolites se graba un «Block Shape» precisamente para que un foco apuntado a la cabina del DJ no
  empiece a moverse al disparar otro efecto.
- **Aplica a:** Rig/patch, EFX
- **Contexto:** dj-movil, boda, corporativo
- **Configurable:** lista de focos especiales (vacía por defecto).
- **En OrchidLights:** grupo «Especiales»; el generador de EFX y el piloto lo excluyen; su posición va en una
  escena propia con botón toggle fuera de los frames solo.
- **Fuente:** "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Shapes» (Block Shapes); "LightShark -
  Manual de usuario v1.4 ES.pdf", p. 80, 112 (Block FX: una cue que congela el efecto de otro playback mientras
  está activa).
- **Solidez:** alta

### 1.2 Paletas

### R-MESA-06 · Paletas separadas por familia y referenciadas
- **Regla:** prepara las paletas **por familia** —intensidad, posición, color, haz (gobo/zoom/prisma)— y
  construye looks y chasers **referenciándolas**, no copiando valores.
- **Por qué:** si el cantante se mueve un metro se actualiza una paleta y no trescientas memorias; el filtrado
  por familia es lo que permite que una paleta se superponga a un look sin pisarle el resto.
- **Aplica a:** Paleta, Scene, Chaser
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** una paleta = una Scene que solo contiene canales de su familia (solo color, solo
  pan/tilt, solo gobo/zoom/prisma). Los looks son Collections o chasers cuyos pasos llaman a esas escenas por
  nombre. Linter: avisar si una «paleta de color» lleva dimmer o pan/tilt.
- **Fuente:** "ETC - Philosophy of Entertainment Lighting Control White Paper.pdf", p. 7; "ETC - Eos Family
  Magic Sheets Workbook.pdf", p. 15, 24; "ChamSys - MagicQ Live Programming Busking and Execute Window (manual
  v1.9.2).pdf", p. 183 (por canal y no por cabeza: si no, «all of the head attributes will be set»);
  "Avolites - Titan Palettes (manual v19.2).pdf", p. 204, 206 («easier to operate the console if you create some
  palettes which only set positions, some for colour, some for gobo»); "Obsidian - ONYX Presets (manual
  v4.10).pdf", p. 418, 421 (un preset por defecto solo lleva un grupo de atributos; «'Blue' which you recorded
  into 200 cues»); "ETC High End - Hog 5 Groups and Palettes (caps 7-8).pdf", p. 216-217; "ChamSys - MagicQ
  Palettes (manual v1.9.2).pdf", p. 88-89; "Avolites - Titan Level 1 Training Guide V8.pdf", p. 13 («an hour
  updating say 30 palettes, and spending 8 hours reprogramming your show every day»).
- **Solidez:** alta

### R-MESA-07 · Siempre una paleta «Abierto / Blanco»
- **Regla:** cada juego de paletas de color incluye **Abierto** (blanco/sin color) y va el primero.
- **Por qué:** es la que más falta hace y la que antes se olvida («What's missing? Open!»).
- **Aplica a:** Paleta
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** escena «<Grupo> · Abierto» (RGB a tope o rueda en blanco, CTO a 0) como primer botón del
  frame de colores.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 24 y 27.
- **Solidez:** media

### R-MESA-08 · Juego estándar de colores
- **Regla:** el juego por defecto de paletas de color es: Abierto, Rojo, Naranja, Ámbar, Amarillo, Verde, Cian,
  Azul claro, Azul, Lavanda, Púrpura, Magenta, Rosa (13). Para un rig LED se puede ampliar a una matriz de 2×9
  más Abierto.
- **Por qué:** es la tira de colores que ETC usa como estándar en sus hojas de busking y en sus efectos de color.
- **Aplica a:** Paleta
- **Contexto:** todos
- **Configurable:** lista de colores (13 por defecto; 8-19).
- **En OrchidLights:** 13 escenas por grupo de color, en ese orden, dentro de un frame solo de colores con acción
  `override`.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 24 (array 2×9 + Open), p. 27 (lista de 13).
- **Solidez:** media

### R-MESA-09 · El botón de una paleta de color se pinta de su color
- **Regla:** el fondo del botón de una paleta de color es el color que produce; si el color se edita, el botón
  cambia.
- **Por qué:** a oscuras se elige por color, no leyendo; ETC enlaza el relleno al color del objetivo y Lightkey
  colorea los botones automáticamente según su contenido.
- **Aplica a:** Consola, Paleta
- **Contexto:** todos
- **Configurable:** sí/no (sí por defecto).
- **En OrchidLights:** `background` del botón = color RGB resultante de la escena (para ruedas de color, el color
  nominal de la ranura).
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 6 (Link to Target Color), p. 15, 24;
  "Lightkey - Live Control (cap 11).pdf", p. 205 (Color: Automatic); "Avolites - Titan Palettes (manual
  v19.2).pdf", p. 210 (leyenda automática con muestra de color, una barra por color si es mezcla); "Obsidian -
  ONYX Presets (manual v4.10).pdf", p. 409-410 («the Red Preset can have a Red tag»).
- **Solidez:** alta

### R-MESA-10 · Código de color fijo por familia
- **Regla:** los botones que no son colores llevan el color de su familia, siempre el mismo: **posición = verde**,
  **haz/gobo = azul**, **intensidad = naranja**, color = el suyo propio (o gris si es un efecto de color
  relativo). Los botones de parar efectos van con el color de la familia que paran.
- **Por qué:** «Consistency!!»: el operador encuentra la herramienta por su color en cualquier página.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** la tabla familia→color (por defecto la de ETC).
- **En OrchidLights:** fondo de botones y título de frames según familia; el piloto puede reutilizar la misma
  tabla en la vista de capas.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 15, 16, 17, 26; "MA Lighting - grandMA3 Presets
  (cap 1.28 manual v2.5).pdf", p. 1419 (cada pool de familia con su color); "Obsidian - ONYX Presets (manual
  v4.10).pdf", p. 409-410 (color de rejilla por pestaña de familia); "Obsidian - ONYX Playback Pages, controles y
  botones virtuales (manual v4.10).pdf", p. 263, 275 (color por cuelist, el mismo en todas las ventanas);
  "Avolites - Titan Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 449 («group all
  the colour palettes in one area… position palettes in another»).
- **Solidez:** alta para el principio (color y zona fijos por familia); media para la tabla concreta de ETC.

### R-MESA-11 · Cinco niveles de intensidad
- **Regla:** si se ofrecen botones de intensidad, que sean cinco: Fuera, 25 %, 50 %, 75 %, Lleno, con el fondo
  más claro cuanto más nivel.
- **Por qué:** ETC prepara cinco paletas de intensidad (IP1 = Out … IP5 = Full) y las usa así en el taller.
- **Aplica a:** Paleta, Consola
- **Contexto:** todos
- **Configurable:** número de pasos (5; 3-10).
- **En OrchidLights:** mejor un slider de nivel por grupo (R-MESA-19); los botones, como opción, son escenas de
  dimmer del grupo. El 50 % es inferencia: la fuente fija 1 = Out, 2 = 25 %, 4 = 75 %, 5 = Full.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 24; "ETC - Eos Family Busking Workbook v3.0.pdf",
  p. 10 (IP2 25 %), p. 28 (IP4 75 %).
- **Solidez:** media

### R-MESA-12 · Paletas de posición para una banda
- **Regla:** para concierto prepara posiciones **por músico** (Batería, Voz, Guitarra, Bajo, Coros), una posición
  «Banda» de inicio, una rejilla de **3×3** sobre el escenario, «Público», «Cruzado» (X) y, para los laterales,
  «Arriba», «Pirámide» y «Abajo» (los de abajo flanqueando la voz).
- **Por qué:** es la colección mínima que el taller de ETC monta en un concierto sin preparación y que permite
  apuntar a cualquiera en un toque.
- **Aplica a:** Paleta
- **Contexto:** concierto-rock, concierto-pop; para dj-movil/club: Cabina DJ, Público, Cruzado, Techo/Haz al aire.
- **Configurable:** lista de objetivos (por defecto según el género), tamaño de la rejilla (3×3; 2×2-4×4).
- **En OrchidLights:** escenas solo pan/tilt «<Grupo> · Voz» etc. calculadas desde el plano 3D (posición del
  objetivo en mm); botones verdes en frame solo de posiciones.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 7 (X DS, USC X), p. 10 (Drums, Singer, Guitar,
  Backup Singer, Band Start), p. 12 (Sides Up / Pyramid / Down), p. 29 (House); "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 24 (array 3×3 de FP); "ChamSys - MagicQ Live Programming Busking and Execute Window (manual
  v1.9.2).pdf", p. 183-184 (centre vocals); "Avolites - Titan Level 1 Training Guide V8.pdf", p. 13-14, 16, 24
  (centre vocals, Drums, band position, audience position); "ETC High End - Hog 5 Groups and Palettes (caps
  7-8).pdf", p. 224 (cantante, músicos, «All Band»); "Obsidian - ONYX Presets (manual v4.10).pdf", p. 416, 421
  (drum riser, Center Stage); "Avolites - Titan Running The Show (playback, set list, disparo externo) manual
  v19.2.pdf", p. 449 (una posición por persona en escena «for those unplanned solos»).
- **Solidez:** alta

### R-MESA-13 · La banda nunca está donde dijo: crea posiciones nuevas, no pises las del fichero
- **Regla:** al adaptar un proyecto existente a un bolo, **no** actualices las paletas de posición que ya tiene:
  crea otras nuevas a partir de ellas. Y no toques patch ni inversiones de pan/tilt de un proyecto de la casa.
- **Por qué:** las paletas existentes están referenciadas por otras memorias; romperlas estropea el show del día
  siguiente («you don't want to hurt the person who will be back tomorrow»).
- **Aplica a:** Paleta, Rig/patch
- **Contexto:** todos (sobre todo bolos en sala con proyecto residente)
- **Configurable:** no
- **En OrchidLights:** el asistente crea escenas con sufijo de fecha/bolo («Voz · 17-11») y guarda con «guardar
  como» en vez de sobrescribir; el aplicador ya no borra lo que el documento no menciona.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 5, 10.
- **Solidez:** media

### R-MESA-14 · Haz y gobos: por tipo de foco y ordenados
- **Regla:** prepara zoom pequeño / medio / grande; las paletas de gobo **por tipo de foco** (los gobos no se
  comparten entre modelos) y sin el «abierto» dentro de la lista de gobos; las rotaciones de gobo ordenadas de
  lenta a rápida de izquierda a derecha. Deja unos focos (p. ej. laterales) sin gobo, como haces limpios.
- **Por qué:** lo pide la propia hoja de ETC («keep the Side Spots as beams to keep some clean lines in the
  air») y el orden por velocidad se lee de un vistazo.
- **Aplica a:** Paleta, Consola
- **Contexto:** todos con spots/beams
- **Configurable:** qué grupos van sin gobo (laterales por defecto).
- **En OrchidLights:** escenas solo de gobo/zoom/prisma por grupo, botones azules en orden de velocidad.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 7, 14, 25; "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 15.
- **Solidez:** media

### R-MESA-15 · Paletas de efecto: forma, tamaño, velocidad y desfase por separado
- **Regla:** guarda los efectos como plantillas reutilizables y separa sus parámetros: la forma (círculo, ocho…)
  por un lado y el tamaño, la velocidad y el reparto (spread) como «paletas» aplicables a cualquier efecto y a
  cualquier tipo de foco.
- **Por qué:** en Avolites una paleta «Spread 2» se aplica a cualquier forma y a cualquier foco; ETC guarda los
  efectos en presets para hacer listas en vez de un submaster por efecto.
- **Aplica a:** EFX, RGBMatrix, Paleta
- **Contexto:** todos
- **Configurable:** biblioteca de plantillas.
- **En OrchidLights:** biblioteca de plantillas EFX/RGBMatrix (forma + tamaño + velocidad + propagación) que el
  asistente instancia por grupo; aproximación: el motor guarda el EFX completo, la separación es del generador.
- **Fuente:** "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Shapes» (Shape Palettes);
  "ETC - Eos Family Busking Workbook v3.0.pdf", p. 15; "LightShark - Manual de usuario v1.4 ES.pdf", p. 80, 93
  (al actualizar la paleta de efecto se actualizan todas las cues que la usan); "Avolites - Titan Palettes
  (manual v19.2).pdf", p. 214 (la paleta de efecto solo lleva el efecto: el círculo gira «around their current
  set position»); "On Stage Lighting - ChamSys MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág. PDF
  aprox. 25-26 (guardar el efecto «like a palette»; editarlo dentro de la cue rompe el vínculo).
- **Solidez:** alta

### R-MESA-16 · Frontal de banda: tenue al principio y siempre en su propio fader
- **Regla:** la luz frontal de la banda arranca al **25 %** («no deslumbres a la banda que acabas de conocer»),
  los coros más bajos que los solistas (≈60 % frente a 100 %), y va en un fader propio de intensidad LTP que se
  deja arriba toda la noche, fuera de los looks.
- **Por qué:** la banda tiene que verse siempre, independientemente de lo que hagan los looks, y el operador
  tiene que poder subirla o bajarla sin tocar nada más.
- **Aplica a:** Consola, Scene
- **Contexto:** concierto-rock, concierto-pop, corporativo (atril), boda (discursos)
- **Configurable:** nivel inicial (25 %; 15-60 %), nivel de coros (60 %).
- **En OrchidLights:** slider «Frontal banda» en modo nivel sobre los dimmers del grupo frontal, fuera de todo
  frame solo, siempre visible; la escena de color/posición del frontal, aparte.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 10.
- **Solidez:** media

### 1.3 Disposición de la consola para busking

### R-MESA-17 · Una sola superficie: lo esencial no cambia de página
- **Regla:** todo lo que se usa durante una canción cabe en **una** página. Lo que está siempre a mano, en
  cualquier página: gran master y blackout, tap/velocidad, looks base, frontal de banda, golpes (strobe, flash
  blanco, blinder) y parar efectos. Las páginas solo cambian bloques secundarios (otra canción, otro momento).
- **Por qué:** «keep all the necessary tools on one page so that while you are busking you are not changing
  pages». En Avolites un playback «Locked» aparece en todas las páginas; en Lightkey solo afecta lo que está
  visible.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** qué bloques son «globales» (lista de arriba por defecto).
- **En OrchidLights:** los bloques globales van en frames sin páginas; las páginas solo dentro de un frame
  «Canciones/Momentos». Linter: avisar si blackout, gran master o un speed dial quedan dentro de un frame
  paginado.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 21; "Avolites - Titan Level 2 Training Guide
  V8.pdf", cap. «Customising the desk» (Handle Paging: Locked / Transparent Lock); "Lightkey - Live Control
  (cap 11).pdf", p. 177; "On Stage Lighting - ChamSys MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág.
  PDF aprox. 20-21 (los blinders en el mismo fader en todas las páginas: «there is often a cue that you need
  constant access to»); "LightShark - Manual de usuario v1.4 ES.pdf", p. 6 (GM, blackout, página, Go y flash
  fijos en el hardware), p. 110 («Lock to all Pages»); "ETC High End - Hog 5 Playback and Pages (caps
  17-18).pdf", p. 396 (Template Page); "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf",
  p. 159 (Default Cue Stacks); "MA Lighting - grandMA3 Executors (cap 1.32 manual v2.5).pdf", p. 1610 (Fix);
  "MA Lighting - grandMA2 Advanced Executor Functionality (cap 23 manual v3.9).pdf", p. 1198 (Auto Fix);
  "Elation - MIDICON-2 Lighting MIDI Controller User Manual 2017.pdf", p. 9, 16 (master y blackout en el centro,
  «not tied to the page controls»).
- **Solidez:** alta

### R-MESA-18 · Varios looks base, exclusivos y en bucle
- **Regla:** prepara **varios looks base** (distintos colores o ánimos) en un bloque exclusivo; siempre debe haber
  «un sitio al que volver». Si se recorren con siguiente/anterior, que el final vuelva al principio (wrap).
- **Por qué:** dan transiciones hechas y un estado seguro; «while busking you don't want to have to worry about
  which direction you are going».
- **Aplica a:** Consola, Chaser, Piloto
- **Contexto:** todos
- **Configurable:** número de bases (3-6; 4 por defecto).
- **En OrchidLights:** frame solo «Bases» con un botón por look; o cue list (chaser `runOrder: loop`, avance
  manual). Regla de piloto: `role: look, energy: [low]` para las bases.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 7-9.
- **Solidez:** media

### R-MESA-19 · Intensidad aparte del contenido, un fader por sistema
- **Regla:** las listas de color/posición/gobo **no** llevan intensidad; cada sistema tiene su fader de
  intensidad propio, colocado junto a (encima de) las listas de ese sistema.
- **Por qué:** así se cambia el color de los lavados sin encenderlos y se sube un sistema sin cambiarle el color;
  es como monta ETC cada sistema (sub «OH Wash INT» encima del playlist de foco).
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** comportamiento del fader (escala proporcional por defecto; HTP o límite como alternativas).
- **En OrchidLights:** slider vertical por grupo, en modo nivel sobre los canales de dimmer del grupo (o submaster
  del frame del sistema), en la misma columna que sus botones de paleta.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 11-12; "Avolites - Titan Level 3 Training Guide
  V8.pdf", p. 15 (group masters: Scale, HTP, Limit, Takeover); "MA Lighting - grandMA3 Groups (cap 1.27 manual
  v2.5).pdf", p. 1417 (group masters positivo, negativo, de escala, aditivo); "ETC High End - Hog 5 Playback and
  Pages (caps 17-18).pdf", p. 383 (master inhibitivo); "ChamSys - MagicQ Playback and Cue Stack Options (manual
  v1.9.2).pdf", p. 166-167 (masters de intensidad, tamaño o velocidad por grupo).
- **Solidez:** alta

### R-MESA-20 · Listas por sistema y familia, y pocas: tres colores por canción
- **Regla:** para cada sistema crea una lista de colores, una de posiciones, una de gobos (solo spots) y una de
  efectos, **filtradas a ese sistema**. Mantén las listas cortas: **no más de tres colores por canción**.
- **Por qué:** una lista que dispara el rig entero «no es lo que se quiere»; el filtro por grupo es lo que permite
  tener «la misma lista de colores en cada sistema»; y una canción con más de tres colores pierde identidad.
- **Aplica a:** Consola, Chaser, Paleta
- **Contexto:** todos
- **Configurable:** colores por canción (3; 2-5).
- **En OrchidLights:** por sistema, una fila de botones `override` en frame solo (colores), o un chaser de
  escenas del sistema con avance manual en un widget Cue List (cada pulsación = siguiente, con wrap).
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 11-15 (p. 13: «Keep it simple for each song.
  There is no need to go farther than three colors»); "ChamSys - MagicQ Live Programming Busking and Execute
  Window (manual v1.9.2).pdf", p. 188 (Regions: las paletas de una región solo afectan a su grupo).
- **Solidez:** alta

### R-MESA-21 · Capas: base abajo, listas en medio, golpes arriba
- **Regla:** ordena el control en tres capas: **base** (prioridad baja en primer plano y alta de fondo, para que
  todo se le pueda superponer y, al soltarlo, vuelva a ella), **listas/paletas** (por encima de la base) y
  **golpes** (strobe, flash, blinder: por encima de todo). No uses nunca el nivel más alto ni el más bajo:
  deja dos huecos en cada extremo.
- **Por qué:** con prioridades bien puestas un golpe siempre se ve y, al soltarlo, todo vuelve a su sitio.
  ETC: 10 niveles, por defecto 4; base P3/P8, listas P6/P3, golpes P9/P2.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** no (es estructura)
- **En OrchidLights:** el motor no tiene niveles de prioridad; equivalente: base = botones toggle en frame solo;
  paletas = `override` (se quedan encima de lo que corre); golpes = botones `flash` con «forzar LTP / prioridad
  de flash» si el motor lo permite. Mejor aproximación.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 9, 12-13, 15, 18-20; "Lightkey - Live Control
  (cap 11).pdf", p. 223-224 (orden de precedencia: manual > presets > cues por prioridad > valor por defecto;
  a igual prioridad gana el último); "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Customising the
  desk» (Priorities); "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 170, 179-180
  (dimmer HTP, resto «last active»; al bajar la última playback el LTP vuelve a la anterior activa); "ETC High End
  - Hog 5 Playback and Pages (caps 17-18).pdf", p. 361-365 (prioridades en pasos de 10; HTP opcional para
  «intensity chases… over a stage look»); "Avolites - Titan Running The Show (playback, set list, disparo externo)
  manual v19.2.pdf", p. 446 (prioridad alta para los focos que hacen de seguidor sobre los lavados).
- **Solidez:** alta

### R-MESA-22 · Una paleta se pone encima de lo que corre, no lo para
- **Regla:** cambiar el color (o la posición) de un efecto en marcha se hace aplicando una paleta **encima**;
  quitarla devuelve el efecto a lo que tenía, sin saltos.
- **Por qué:** es la técnica básica de busking («you are running a yellow circle… you wish to change the colour
  to Red»).
- **Aplica a:** Consola, Paleta
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** acción `override` sobre escenas de solo color; la escena no debe llevar dimmer ni pan/tilt
  (R-MESA-06).
- **Fuente:** "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 182-183.
- **Solidez:** alta

### R-MESA-23 · Exclusividad por bloques contiguos y con tiempos iguales
- **Regla:** los botones mutuamente exclusivos (looks base, colores de un sistema, posiciones de un sistema)
  van **juntos en un bloque** y todos con **el mismo tiempo de entrada y salida**. Un bloque de colores puede ser
  «siempre activo» (no se puede quedar sin color).
- **Por qué:** en MagicQ los botones solo deben estar adyacentes; en Lightkey los botones «attached» hacen
  crossfade entre ellos y para que quede bien deben tener «identical fade times and curves».
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** «siempre activo» por bloque (sí para colores, no para looks).
- **En OrchidLights:** un frame solo por bloque; el generador iguala `fadeIn`/`fadeOut` de las escenas del bloque.
  «Siempre activo» no existe en la consola: idea para la app.
- **Fuente:** "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 188;
  "Lightkey - Live Control (cap 11).pdf", p. 184-185, 205; "Avolites - Titan Running The Show (playback, set list,
  disparo externo) manual v19.2.pdf", p. 436, 439 (Playback Groups exclusivos para «playbacks setting colours…
  or to make life easier when busking»; el anterior se mata al disparar o al completar el fundido); "Visual
  Productions - Manual de Cuety (ES).pdf", p. 22-23 (Exclusive por banco: «efectos LTP… o paletas»);
  "LightShark - Manual de usuario v1.4 ES.pdf", p. 102-103 (una cuelist por columna de ejecutores; modo
  EXCLUSIVE).
- **Solidez:** alta

### R-MESA-24 · Tiempos por defecto: 1 s para listas, casi nada para píxeles
- **Regla:** las listas de color y de efectos entran y salen en **1 s** (sin espera); las listas de color de
  píxeles en **0,2 s**. Ofrece botones de tiempo **0 / 1 / 2 / 3 s** (0 = corte seco, ignora cualquier otro
  tiempo) y, si hay un fader de tiempo, que vaya de **0 a 4 s** por familia (intensidad, posición, color, haz).
- **Por qué:** «everything snaps to place… maybe easing into the change… might be a better option»; tiempos
  rápidos de cambiar forman parte del flujo, no se configuran una vez.
- **Aplica a:** Paleta, Consola, Chaser
- **Contexto:** todos
- **Configurable:** tiempo de listas (1 s; 0-4 s), tiempo de píxeles (0,2 s), juego de botones de tiempo.
- **En OrchidLights:** `fadeIn/fadeOut` de las escenas-paleta = 1000 ms (200 ms en píxeles); idea para la app: un
  «tiempo de paleta» global por familia que el operador cambia en directo.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 13, 16, 25; "ChamSys - MagicQ Live Programming
  Busking and Execute Window (manual v1.9.2).pdf", p. 189 (timing items 0, 1, 2, 3 s), p. 184 (busking rate
  0-10 s); "Avolites - Titan Palettes (manual v19.2).pdf", p. 222 (macros «Palette Snap (0 sec)», «1 sec fade»
  y 3 s); "MA Lighting - grandMA3 Masters incl speed masters (cap 1.33 manual v2.5).pdf", p. 1635 (Program /
  Executor Time 0-10 s).
- **Solidez:** alta

### R-MESA-25 · Corte o fundido: ¿es un golpe o una emoción?
- **Regla:** cambio **en el golpe** de la música → corte (0 s). Cambio **emocional** o que el público no debe
  notar → fundido largo.
- **Por qué:** «The fixtures snapping to orange has a different effect on the audience vs the fixtures fading
  to orange».
- **Aplica a:** Piloto, Chaser, Paleta
- **Contexto:** todos
- **Configurable:** umbral (ver R-MESA-24).
- **En OrchidLights:** el piloto aplica 0 ms a los cambios que entran en `bar`/`drop` y un fundido (≥1 s) a los
  de `section`/`break`. Traducción inferida.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 25.
- **Solidez:** media

### R-MESA-26 · Masters globales de tamaño y velocidad de efectos, uno por familia
- **Regla:** monta dos faders globales de efectos —**tamaño** y **velocidad**— y repítelos **para movimiento y
  para color**. Rango 0-400 % con el 50 % = lo grabado (se puede doblar y reducir); y un botón de congelar.
- **Por qué:** permite hacer un efecto más grande/pequeño o más rápido/lento sin reprogramarlo; ETC lo da como
  «best practice… two sets from the start. One for Focus and one for Color».
- **Aplica a:** Consola, EFX, RGBMatrix
- **Contexto:** todos
- **Configurable:** familias (movimiento, color; píxeles opcional), rango (400 %).
- **En OrchidLights:** speed dial (o slider de velocidad) por familia: «Vel. movimiento» (EFX), «Vel. color»
  (chasers de color y RGBMatrix). El tamaño global no existe: idea para la app (factor de width/height de los
  EFX). Congelar ≈ velocidad 0.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 16-17; "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 17 (siete faders globales por familia + tamaño y velocidad); "Lightkey - Live Control
  (cap 11).pdf", p. 206 (Speed: 0 pausa y retoma sin salto); "LightShark - Manual de usuario v1.4 ES.pdf",
  p. 100 (masters «Fx Speed… x1» y «FX Size… 100%»), p. 108-109 (el fader de un playback puede escalar velocidad o
  tamaño de FX); "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 346 (Scale Effect Rate / Size);
  "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 152, 161-163 (fader de tamaño o
  velocidad de FX).
- **Solidez:** alta

### R-MESA-27 · Golpes de emergencia: strobe, flash blanco, barrido
- **Regla:** ten siempre a mano tres golpes en botones **flash**: un **strobe aleatorio** (ciclo 0,2 s), un **flash
  blanco** (en LED/píxeles muy potentes, al **40 %**: «shock and awe, not pain») y un **barrido** de una sola
  pasada (1,5 s). Van por encima de todo y no se graban en los looks. Si un golpe de una pasada se puede
  re-disparar antes de terminar, duplícalo.
- **Por qué:** «Everyone needs a few fast fire effects that can be triggered at any point».
- **Aplica a:** Consola, RGBMatrix, Scene
- **Contexto:** concierto-rock, electronica-club, dj-movil (energía alta)
- **Configurable:** nivel del flash blanco (40 %; 20-100 % según potencia), ciclo del strobe (0,2 s), duración del
  barrido (1,5 s).
- **En OrchidLights:** frame «Golpes» global; strobe = RGBMatrix «random/strobe» en el grupo de píxeles o canal
  de shutter; flash = Scene blanco al nivel configurado; barrido = RGBMatrix de una pasada (`runOrder: single`).
  Piloto: `role: accent`.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 18-20.
- **Solidez:** media

### R-MESA-28 · El orden de la página sigue el flujo del operador (y es cosa suya)
- **Regla:** dispón la página en el orden en que se trabaja: seleccionar/grupo → abanico/orden → intensidad →
  color, posición, haz → efectos → golpes. Hazlo configurable: no hay un orden correcto.
- **Por qué:** «Figure out a layout and workflow that works for you. There is no right answer here».
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** orden de bloques (el de arriba por defecto).
- **En OrchidLights:** el generador coloca los frames de izquierda a derecha en ese orden; el diseñador puede
  reordenar.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 22.
- **Solidez:** media

### R-MESA-29 · Grabar lo que acaba de salir bien: memorias rápidas
- **Regla:** deja en la página entre **3 y 12** botones de «memoria» para volcar el look del momento y recuperarlo
  luego en la misma canción, más uno de «grabar en la siguiente libre». Distingue «grabar todo lo que sale» de
  «grabar solo lo que he tocado a mano».
- **Por qué:** al improvisar aparece un estribillo que se quiere repetir; si no hay dónde guardarlo, se pierde.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** número de memorias (4; 3-12).
- **En OrchidLights:** frame «Memorias» con botones vacíos; al pulsar «grabar» + memoria, `POST /dump` crea la
  escena y la asigna al botón. Idea para la app.
- **Fuente:** "ETC - Eos Family Busking Workbook v3.0.pdf", p. 27-30 (p. 29: «As few as three and as many as 12»).
- **Solidez:** media

### R-MESA-30 · Las acciones peligrosas, fuera de la página de directo
- **Regla:** encendido/apagado de lámparas, reset de focos, ajustes del sistema y salidas DMX van en una página
  de «Control» aparte; la página de inicio del operador no permite editar.
- **Por qué:** «a safe place to put potentially disruptive actions that you wouldn't want to accidentally do».
- **Aplica a:** Consola
- **Contexto:** todos; imprescindible en boda, corporativo y club con operador residente
- **Configurable:** no
- **En OrchidLights:** página/frame «Control» separado; los dispositivos de operador quedan dentro de la máscara
  de kiosko.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 22, 34; "ChamSys - MagicQ Live Programming Busking
  and Execute Window (manual v1.9.2).pdf", p. 187 (password, keylock).
- **Solidez:** alta

### R-MESA-31 · Perfil «solo disparar» para operadores no técnicos
- **Regla:** cuando la consola es para un operador no técnico (club residente, boda, evento), genera un perfil
  que solo deja disparar playbacks: sin grabar, sin editar.
- **Por qué:** Avolites lo pone como ejemplo de perfil de teclas («a club could have a profile which disables all
  functions except firing playbacks»).
- **Aplica a:** Consola
- **Contexto:** electronica-club, boda, corporativo, dj-movil
- **Configurable:** sí/no (sí para estos contextos).
- **En OrchidLights:** dispositivo emparejado con rol `operate` y máscara de kiosko; la página que ve es la de
  directo.
- **Fuente:** "Avolites - Titan Level 2 Training Guide V8.pdf", cap. «Customising the desk» (Key Profiles);
  "Lightkey - Live Control (cap 11).pdf", p. 176 (bloquear vistas de diseño); "LightShark - Manual de usuario
  v1.4 ES.pdf", p. 104 (ventana de ejecutores con contraseña para instalaciones o sitios sin técnico); "Visual
  Productions - Manual de Cuety (ES).pdf", p. 8 (la app remota solo dispara); "Avolites - Titan Running The Show
  (playback, set list, disparo externo) manual v19.2.pdf", p. 429-431 (Venue Mode).
- **Solidez:** media

### R-MESA-32 · Menú de páginas en el mismo sitio, con la página actual marcada
- **Regla:** si hay varias páginas, los botones para cambiar de página están en el mismo sitio en todas, y el de la
  página actual se ve resaltado.
- **Por qué:** «Something to make it obvious we are on this page»; el fondo y el marco son iguales en todas para
  que el cambio no desoriente.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** frames con páginas: selector de página arriba a la izquierda; feedback MIDI de la página
  actual en el controlador.
- **Fuente:** "ETC - Eos Family Magic Sheets Workbook.pdf", p. 14, 18-19; "ChamSys - MagicQ Live Programming
  Busking and Execute Window (manual v1.9.2).pdf", p. 192 (rejilla «Home» con botones a las demás páginas).
- **Solidez:** media

### R-MESA-33 · Páginas por momento o por canción, con el set list en orden
- **Regla:** cuando haga falta paginar, una página por **canción** (concierto con repertorio) o por **momento**
  (boda: ceremonia, cena, baile; corporativo: entrada, ponencias, cóctel), ordenadas como el set list y con
  notas. Decide qué pasa con lo que suena al cambiar de página: recordarlo o apagarlo.
- **Por qué:** Avolites ordena las páginas como el set list y deja recorrerlas con «página siguiente»; Lightkey da
  a cada página tiempo de fundido y prioridad, y deja elegir si se apagan los cues al salir.
- **Aplica a:** Consola
- **Contexto:** concierto (set list), boda, corporativo
- **Configurable:** esquema de páginas: por canción (repertorio fijo), **rápido/lento** o **cálido/frío**
  (show desconocido), o **principal + FX** (una página base y otra encima con variaciones de movimiento o
  intensidad); al cambiar de página: seguir sonando (por defecto) / apagar; fundido de página.
- **En OrchidLights:** frame paginado «Momentos» con una página por momento; los bloques globales fuera
  (R-MESA-17).
- **Fuente:** "Avolites - Titan Level 3 Training Guide V8.pdf", p. 12 (Set Lists); "Lightkey - Live Control
  (cap 11).pdf", p. 177-178; "LightShark - Manual de usuario v1.4 ES.pdf", p. 98 («Por norma general se utiliza
  una página por canción»), p. 109-110 (activar/desactivar al cambiar de página); "On Stage Lighting - ChamSys
  MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág. PDF aprox. 21 (song per page; Fast/Slow y Warm/Cold
  «when busking an unknown show»; Main page and FX; «depends on personal taste»); "ETC High End - Hog 5 Playback
  and Pages (caps 17-18).pdf", p. 388-390; "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf",
  p. 153-155, 160; "Avolites - Titan Running The Show (playback, set list, disparo externo) manual v19.2.pdf",
  p. 449-451.
- **Solidez:** media

### R-MESA-34 · Lista de cues solo para lo lineal
- **Regla:** usa una cue list solo para lo que se repite igual cada vez (entrada de novios, ceremonia, intro del
  show); el resto, botones.
- **Por qué:** una cue list es para «preprogram an entire show with no or minimal interventions»; un evento es
  reproducción aleatoria, no lineal.
- **Aplica a:** Consola, Chaser
- **Contexto:** boda, corporativo, teatro; en concierto, intros
- **Configurable:** no
- **En OrchidLights:** widget Cue List sobre un chaser con avance manual y `hold` en blanco; numerar los pasos
  «001…».
- **Fuente:** "Lightkey - Live Control (cap 11).pdf", p. 190; "ETC - Philosophy of Entertainment Lighting Control
  White Paper.pdf", p. 9, 12.
- **Solidez:** media

### R-MESA-35 · Estado de arranque y de cierre
- **Regla:** define un look que se enciende al abrir el proyecto (estado limpio conocido) y, al cerrar, un cue de
  medio segundo que lleva los móviles a su posición de reposo.
- **Por qué:** Lightkey ofrece «Activate at startup» y «Activate before quitting… 0.5 seconds… moving your moving
  lights to their home positions».
- **Aplica a:** Consola, Scene
- **Contexto:** todos
- **Configurable:** look de arranque (la primera base por defecto).
- **En OrchidLights:** `project.startupFunction` = primera base; la escena de reposo al cerrar es idea para la app.
- **Fuente:** "Lightkey - Live Control (cap 11).pdf", p. 205, 222.
- **Solidez:** media

### R-MESA-36 · Moverse a oscuras
- **Regla:** los cambios de posición, color y gobo entre looks se hacen con el dimmer a cero; solo se mueve a la
  vista lo que es un efecto de movimiento.
- **Por qué:** evita «la luz que baja del techo cambiando de color y de gobo por el camino».
- **Aplica a:** Chaser, Piloto, Scene
- **Contexto:** todos; obligatorio en teatro y momentos lentos de boda
- **Configurable:** sí/no por look (sí por defecto en energía baja).
- **En OrchidLights:** el motor no tiene «move in dark»: el piloto debería cambiar la capa de posición solo
  cuando la intensidad del grupo esté a cero o en un corte; en chasers, separar intensidad y posición. Idea.
- **Fuente:** "ETC - Philosophy of Entertainment Lighting Control White Paper.pdf", p. 7; "Avolites - Titan Level
  2 Training Guide V8.pdf", cap. «Editing cue lists» (Move In Dark); "Avolites - Titan Level 1 Training Guide
  V8.pdf", p. 21 (retrasar 3 s el color para que cambie cuando las cabezas ya han llegado).
- **Solidez:** alta

### R-MESA-37 · Efectos de busking listos para disparar, con colores intercambiables
- **Regla:** genera para cada grupo LED un juego fijo de efectos de busking: **persecución de intensidad**,
  **persecución de zoom**, **flick de color**, **persecución de 2 colores**, **de 3 colores** y **flick blanco**,
  cuyos colores salen de tres huecos «Color 1/2/3» que el operador cambia en directo sin parar el efecto.
- **Por qué:** es el juego de efectos rápido que MagicQ trae para su ventana de ejecución, y las «soft palettes»
  permiten cambiar los colores de un chase en marcha.
- **Aplica a:** Chaser, RGBMatrix, Consola
- **Contexto:** todos (energía media/alta)
- **Configurable:** qué efectos (los seis por defecto), colores por defecto.
- **En OrchidLights:** RGBMatrix/chasers por grupo con colores parametrizados; cambiar los colores = paletas
  `override` encima (mejor aproximación hoy). Piloto: `role: look`.
- **Fuente:** "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 189 (Execute
  Window FX), p. 190 (Soft Palettes), p. 192 (All Busking / Simple Busking).
- **Solidez:** media

### R-MESA-38 · Look de dos colores que se intercambian con cada GO
- **Regla:** ofrece looks bicolores pares/impares cuya acción principal es **intercambiar** los dos colores
  (y con tres o más, rotarlos) en cada pulsación.
- **Por qué:** MagicQ lo da como función del «Programmer Master»: «pressing GO will swap all the heads using RED
  palette to use GREEN»; «Odd/Even can be used to easily set up an initial look».
- **Aplica a:** Chaser, Consola
- **Contexto:** concierto, club
- **Configurable:** número de colores (2; 2-4).
- **En OrchidLights:** chaser de 2 pasos (A/B y B/A en pares/impares), avance manual o en Beats.
- **Fuente:** "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 185.
- **Solidez:** media

### R-MESA-39 · Velocidad junto al efecto
- **Regla:** cada chase/efecto con velocidad propia tiene su mando de velocidad pegado a él (debajo), y ese mando
  solo actúa cuando ese efecto está activo. Los mandos de ritmo incluyen tap, fundido/corte y «partes».
- **Por qué:** MagicQ pone un encoder de velocidad debajo de cada cue stack y botones de «Rate Tap», fade/snap y
  partes por región.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** sí/no.
- **En OrchidLights:** speed dial dentro del frame del efecto, con la función del efecto asignada.
- **Fuente:** "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 189 (Rate),
  p. 191 (Speed Encoders); "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 378 (Tap Sync por
  master); "Avolites - Titan Chases (manual v19.2).pdf", p. 327 (cualquier botón del handle puede ser tap).
- **Solidez:** media

### R-MESA-40 · Modificadores por bloque: velocidad, multiplicador de beat, nivel, tono, offset
- **Regla:** un bloque (frame) de looks puede llevar modificadores que actúan sobre todo lo que contiene:
  **velocidad** (×; 0 = pausa y reanuda sin salto), **multiplicador de beat** (÷12 a ×12; se multiplica por el
  propio del efecto), **dimmer** (multiplica), **tono** (+0-360°), **pan/tilt** (±180°, se suman) y **tiempo de
  fundido** (%; 0 % = sin fundido).
- **Por qué:** cambian un look en marcha sin reprogramarlo; un modificador de frame actúa «like a submaster».
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** qué modificadores se muestran por frame.
- **En OrchidLights:** velocidad y beat ≈ speed dial del frame con multiplicadores; dimmer ≈ slider submaster del
  frame. Tono y offset de pan/tilt no existen: ideas para la app.
- **Fuente:** "Lightkey - Live Control (cap 11).pdf", p. 205-208.
- **Solidez:** media

### R-MESA-41 · No reiniciar el efecto al cambiar entre looks que lo comparten
- **Regla:** si dos looks exclusivos contienen el mismo efecto con los mismos modificadores, al pasar de uno a
  otro el efecto **continúa** donde estaba.
- **Por qué:** un círculo que vuelve a empezar en cada cambio de color se nota como un tropiezo.
- **Aplica a:** Consola, Piloto
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** idea para el motor/piloto: no parar y rearrancar un EFX que está en el look saliente y en el
  entrante.
- **Fuente:** "Lightkey - Live Control (cap 11).pdf", p. 217, 220.
- **Solidez:** media

### 1.4 Velocidad, tempo y masters

### R-MESA-42 · Un master de BPM y masters de velocidad por familia
- **Regla:** monta un master **global de BPM** y masters de velocidad independientes a los que se asignan
  grupos de efectos (movimiento, color, píxeles); cada uno con multiplicador/divisor y tap. El tap, por defecto,
  ignora el multiplicador (60 BPM tecleados con ×2 siguen siendo 60).
- **Por qué:** grandMA3 trae 16 speed masters (0-225 BPM) con SpeedScale y LearnMode; Avolites tiene un Rate/BPM
  Grand Master más rate masters a los que se enlaza cada playback («Speed Source»).
- **Aplica a:** Consola, Chaser, EFX, RGBMatrix
- **Contexto:** todos con música
- **Configurable:** número de masters (3: movimiento, color, píxeles), rango BPM (0-225), comportamiento del tap
  respecto al multiplicador.
- **En OrchidLights:** speed dials: «BPM» (global, con la entrada de tap, ×2, ÷2 y reset) y uno por familia; los
  chasers en Beats siguen el global; el piloto escribe en `tempo`.
- **Fuente:** "MA Lighting - grandMA3 Masters incl speed masters (cap 1.33 manual v2.5).pdf", p. 1640;
  "Avolites - Titan Level 3 Training Guide V8.pdf", p. 14; "Avolites - Titan Level 2 Training Guide V8.pdf",
  cap. «Customising the desk» (Speed Source); "Avolites - Titan Running The Show (playback, set list, disparo
  externo) manual v19.2.pdf", p. 433-435 (12 masters: BPM 1-8 y Rate 1-4; «Rate Master 1 could be assigned to
  control position shapes, Rate Master 2 to dimmer shapes»; «Keep / Reset Multiplier On Tap»); "MA Lighting -
  grandMA2 Advanced Executor Functionality (cap 23 manual v3.9).pdf", p. 1213-1214 (15 speed + BPM master, 15
  rate masters).
- **Solidez:** alta

### R-MESA-43 · El BPM de audio se respeta en múltiplos
- **Regla:** si el tempo viene del audio y el operador mueve el master a mano, ajústalo al **múltiplo más
  cercano** del tempo detectado (60 BPM detectados y el fader en 130 → 120).
- **Por qué:** así un cambio manual de velocidad nunca se sale del compás.
- **Aplica a:** Piloto, Consola
- **Contexto:** electronica-club, dj-movil, concierto-pop
- **Configurable:** sí/no (sí).
- **En OrchidLights:** speed dial global con fuente audio: cuantizar a ×0,25/×0,5/×1/×2/×4 del BPM medido.
- **Fuente:** "MA Lighting - grandMA3 Masters incl speed masters (cap 1.33 manual v2.5).pdf", p. 1641 (BPM
  Master = speed master 16).
- **Solidez:** media

### R-MESA-44 · Velocidad no es lo mismo que «rate»
- **Regla:** distingue dos mandos: **Speed** fija la velocidad de los efectos (BPM) y **Rate** escala los tiempos
  de fundido y espera de las memorias (y, si se pide, también la velocidad).
- **Por qué:** en grandMA3 son masters distintos (Rate «modifies the fade and delay time», Speed «controls the
  phaser speed»).
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** si el rate arrastra también la velocidad (no por defecto).
- **En OrchidLights:** speed dial = speed (duración del paso o vuelta del EFX); un futuro «rate» escalaría
  fadeIn/fadeOut. Mejor aproximación.
- **Fuente:** "MA Lighting - grandMA3 Masters incl speed masters (cap 1.33 manual v2.5).pdf", p. 1632;
  "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf", p. 1154-1155 (Rate «Divides the fade and delay
  time»; Speed, la velocidad del chaser); "Avolites - Titan Running The Show (playback, set list, disparo externo)
  manual v19.2.pdf", p. 434 (BPM fija un valor; Rate modifica proporcionalmente); "ETC High End - Hog 5 Playback
  and Pages (caps 17-18).pdf", p. 358 (rate 100 % por defecto; «A rate of 50% will double all cue timings»).
- **Solidez:** alta

### R-MESA-45 · Master de flash: un techo para los golpes
- **Regla:** añade un fader que limita el nivel máximo de los botones flash (strobe, blinder, flash blanco).
- **Por qué:** Avolites tiene «Flash Master» y «Swop Master» distintos del gran master; en una boda o un local
  pequeño los golpes a tope molestan.
- **Aplica a:** Consola
- **Contexto:** boda, corporativo, dj-movil
- **Configurable:** nivel por defecto (100 %; en boda 50-70 %, inferido).
- **En OrchidLights:** slider submaster dentro del frame «Golpes». El valor de boda es inferencia.
- **Fuente:** "Avolites - Titan Level 3 Training Guide V8.pdf", p. 14; "ETC High End - Hog 5 Playback and Pages
  (caps 17-18).pdf", p. 347 (nivel de flash proporcional: «80%… 50%… 40%»).
- **Solidez:** media

### 1.5 Paletas: contenido, alcance y referencias

### R-MESA-46 · Escena «Localizar» y comprobación del orden de cada grupo
- **Regla:** genera por grupo una escena «Localizar» (dimmer a tope, blanco abierto, sin gobo, pan/tilt al
  centro) y una herramienta que enciende los focos del grupo **uno a uno en su orden** para comprobarlo antes de
  programar efectos. Valores de resalte habituales: dimmer 100 %, color abierto, shutter y gobo abiertos; el resto
  de la selección en «lowlight» al 20 % y azul oscuro.
- **Por qué:** un orden equivocado solo se descubre cuando la onda va al revés; MA3 propone Highlight + Next
  para «confirm selection order, fixture orientation, or stage layout».
- **Aplica a:** Rig/patch, Consola
- **Contexto:** todos
- **Configurable:** valores de localizar (los de arriba), nivel de lowlight (20 %).
- **En OrchidLights:** escena «Localizar · <grupo>» en la página de Control; «recorrer grupo» como herramienta
  sobre `/live`, sin tocar el documento (idea).
- **Fuente:** "Avolites - Titan Level 1 Training Guide V8.pdf", p. 11 («full intensity… open white, no gobo,
  50/50 pan tilt»); "MA Lighting - grandMA3 Masters incl speed masters (cap 1.33 manual v2.5).pdf", p. 1636-1637;
  "Obsidian - ONYX Presets (manual v4.10).pdf", p. 398-403.
- **Solidez:** alta

### R-MESA-47 · Una paleta guarda su familia entera
- **Regla:** una paleta de color escribe **todos** los canales de color de cada foco (R, G, B, W, A, UV, CTO,
  rueda) aunque solo se haya tocado uno; una de posición escribe **pan y tilt juntos** (y sus finos). Solo las de
  haz se limitan a lo tocado.
- **Por qué:** si la paleta roja no pone a cero el verde que dejó la anterior, el resultado depende del orden en
  que se pulsaron; con `override` (LTP forzado) esto es todavía más visible.
- **Aplica a:** Paleta
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** linter de escenas-paleta: color completo por fixture; pan + tilt siempre juntos.
- **Fuente:** "Avolites - Titan Level 1 Training Guide V8.pdf", p. 15; "Avolites - Titan Palettes (manual
  v19.2).pdf", p. 207, 211 (máscaras P / C / IGBES); "ChamSys - MagicQ Palettes (manual v1.9.2).pdf", p. 89
  («records all the attributes appropriate to the palette, regardless of whether you have adjusted them»).
- **Solidez:** alta

### R-MESA-48 · Posición foco a foco; color definido una vez y traducido por tipo
- **Regla:** las posiciones se calculan **para cada foco** (cada uno apunta al objetivo desde donde cuelga); el
  color se define una vez como color objetivo y se traduce a cada tipo de foco (RGB, RGBW, CMY o la ranura de
  rueda más cercana). Una paleta de posición cubre **todo** su grupo.
- **Por qué:** cuatro focos apuntados a la voz tienen valores distintos; y una posición «Drums» grabada con 6
  spots de suelo solo mueve «6 of the 18 spots».
- **Aplica a:** Paleta, Scene
- **Contexto:** todos
- **Configurable:** traducción a rueda (ranura más cercana / no usar rueda).
- **En OrchidLights:** posiciones calculadas desde el plano 3D por fixture; colores con tabla por tipo de foco;
  linter que avisa si una escena de posición deja fuera focos de su grupo.
- **Fuente:** "ETC High End - Hog 5 Groups and Palettes (caps 7-8).pdf", p. 220-222 («Position palettes are
  always recorded Per Fixture»); "Avolites - Titan Level 1 Training Guide V8.pdf", p. 13-14; "Avolites - Titan
  Palettes (manual v19.2).pdf", p. 206, 210, 219; "MA Lighting - grandMA3 Presets (cap 1.28 manual v2.5).pdf",
  p. 1437-1438 (color «transformed through the color engine»).
- **Solidez:** alta

### R-MESA-49 · Paletas hechas de paletas
- **Regla:** construye las posiciones de conjunto («Toda la banda») a partir de las de cada músico, y los looks
  pares/impares a partir de dos paletas maestras de color.
- **Por qué:** si se mueve la tarima de la batería se corrige una paleta y el conjunto la sigue.
- **Aplica a:** Paleta
- **Contexto:** concierto-rock, concierto-pop
- **Configurable:** no
- **En OrchidLights:** Collection de las escenas de cada músico; pares/impares = Collection de dos escenas de
  color sobre los grupos par e impar.
- **Fuente:** "ETC High End - Hog 5 Groups and Palettes (caps 7-8).pdf", p. 224; "Obsidian - ONYX Presets (manual
  v4.10).pdf", p. 416-417; "Avolites - Titan Palettes (manual v19.2).pdf", p. 211; "MA Lighting - grandMA3
  Presets (cap 1.28 manual v2.5).pdf", p. 1428.
- **Solidez:** alta

### R-MESA-50 · Antes de cambiar o borrar una paleta, mira quién la usa
- **Regla:** antes de editar o borrar una paleta, lista qué chasers, colecciones y botones la usan; borrarla
  convierte sus referencias en valores fijos o las rompe. Ofrece «sustituir paleta» en bloque (Verde → Rojo en
  todos los chasers).
- **Por qué:** todas las mesas dan esa vista («View Playbacks Using Palette», «List References», «View Used»).
- **Aplica a:** Paleta, Chaser
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** `GET /functions/{id}/usage` antes de borrar (el daemon ya contesta 409); la sustitución
  en bloque es idea para la app.
- **Fuente:** "Avolites - Titan Palettes (manual v19.2).pdf", p. 218-219; "MA Lighting - grandMA3 Groups (cap 1.27
  manual v2.5).pdf", p. 1411; "MA Lighting - grandMA3 Presets (cap 1.28 manual v2.5).pdf", p. 1444, 1450;
  "ChamSys - MagicQ Palettes (manual v1.9.2).pdf", p. 92, 95-96 (Replace Palette); "ETC High End - Hog 5 Groups
  and Palettes (caps 7-8).pdf", p. 218.
- **Solidez:** alta

### R-MESA-51 · Las ruedas no funden
- **Regla:** las paletas que solo usan rueda de color o de gobo van con fundido 0; solo funden las de mezcla
  CMY/RGB. Con tiempo, un valor de rueda salta cuando el fundido pasa por la mitad.
- **Por qué:** «only CMY/RGB palettes will fade»; Lightkey cambia los valores no fundibles al cruzar el 50 %.
- **Aplica a:** Paleta, Chaser
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** el generador pone fadeIn/fadeOut = 0 en escenas de rueda; linter si llevan fundido.
- **Fuente:** "Avolites - Titan Level 1 Training Guide V8.pdf", p. 21, 26; "Lightkey - Live Control (cap
  11).pdf", p. 209, 216.
- **Solidez:** alta

### R-MESA-52 · Solape y abanico de tiempos
- **Regla:** un cambio de paleta en vivo se puede repartir en el tiempo siguiendo el orden del grupo: solape
  **100 %** = todos a la vez, **0 %** = uno detrás de otro (necesita un tiempo de fundido); abanico de tiempos
  «0 a 3 s» en el orden de selección. En un chaser de 2 pasos de dimmer, color o posición, un solape de **≈35 %**
  «works very well».
- **Por qué:** «Live fixture overlap and live palette fades are both essential tools in busking».
- **Aplica a:** Paleta, Chaser
- **Contexto:** todos
- **Configurable:** solape (100 %; 0-100 %), reparto de tiempo (0 s; 0-4 s).
- **En OrchidLights:** una escena no tiene retardo por foco: emularlo con un Sequence/chaser de un paso por foco o
  con EFX/RGBMatrix; en chasers de 2 pasos, fundido ≈ 35 % del paso. Mejor aproximación.
- **Fuente:** "Avolites - Titan Palettes (manual v19.2).pdf", p. 221-222; "Avolites - Titan Level 1 Training Guide
  V8.pdf", p. 24, 26; "ChamSys - MagicQ Palettes (manual v1.9.2).pdf", p. 92; "ChamSys - MagicQ Live Programming
  Busking and Execute Window (manual v1.9.2).pdf", p. 184; "On Stage Lighting - ChamSys MagicQ Tutorial 1
  Conventional Lighting Control.pdf", pág. PDF aprox. 22-23 (cascada con retardo de 0 a 4 s).
- **Solidez:** alta

### 1.6 Chasers y efectos para busking

### R-MESA-53 · Chaser de busking en beats: un paso = un beat, fundido en % del paso
- **Regla:** los chasers de busking van en **Beats**, con **1 paso = 1 beat** (60 BPM = un paso por segundo) y
  tiempos globales; medio y doble tiempo se hacen con el multiplicador del mando de velocidad, no reescribiendo
  el chaser. El fundido entre pasos se expresa en **% del paso**: 0 = corte, 100 = continuo, 50 = media espera y
  medio fundido. Tiempos distintos por paso, solo en listas teatrales.
- **Por qué:** así todos los chasers siguen el mismo tap; en modo chase las mesas ignoran los tiempos de cue y
  mandan la velocidad y el crossfade en %.
- **Aplica a:** Chaser
- **Contexto:** todos con música; el % depende de la energía
- **Configurable:** crossfade % (por defecto, inferido: 0-20 % en energía alta, ≈50 % en media, 80-100 % en
  ambiente y boda), multiplicadores (×/÷ 2 y 4).
- **En OrchidLights:** chaser con tempo en Beats, `hold` 1 beat y fadeIn = % × paso; el speed dial aporta
  ×0,25…×4; el piloto usa `speed` 0.5 / 1 / 2.
- **Fuente:** "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 374, 376-377 («Each cue step is by
  default equivalent to a beat»; chase por defecto a 120 bpm); "MA Lighting - grandMA2 Chasers (cap 30 manual
  v3.9).pdf", p. 1339, 1343-1344 («if the speed is set to 60 BPM, the cues change every 1 second»; factores ×/÷
  2, 4, 8, 16, 32); "Avolites - Titan Chases (manual v19.2).pdf", p. 323-324, 330 («0 = no fade (snap), 100 =
  max fade (continuous)»; ×4 «useful when running multiple chases together»); "LightShark - Manual de usuario
  v1.4 ES.pdf", p. 63 (modo Chase: esperas ignoradas, Xfade y Rate globales).
- **Solidez:** alta

### R-MESA-54 · Bucle por defecto; una sola pasada para golpes
- **Regla:** los chasers de looks van en bucle infinito hacia delante (rebote y aleatorio como variantes); los
  golpes y barridos, de una sola pasada que se suelta al terminar.
- **Por qué:** todas las mesas ofrecen las mismas direcciones (adelante, atrás, rebote, aleatorio) y finales
  (sin fin, parar en el último, soltar en el último).
- **Aplica a:** Chaser, RGBMatrix
- **Contexto:** todos
- **Configurable:** dirección (adelante), final (bucle).
- **En OrchidLights:** `runOrder: loop` para looks; `pingpong`/`random` como variantes; `single` para golpes
  (R-MESA-27).
- **Fuente:** "MA Lighting - grandMA2 Chasers (cap 30 manual v3.9).pdf", p. 1341; "ETC High End - Hog 5 Playback
  and Pages (caps 17-18).pdf", p. 377-378; "ChamSys - MagicQ Playback and Cue Stack Options (manual
  v1.9.2).pdf", p. 172; "Visual Productions - Manual de Cuety (ES).pdf", p. 23-24; "LightShark - Manual de usuario
  v1.4 ES.pdf", p. 112.
- **Solidez:** alta

### R-MESA-55 · Para dos pasos o para muchos focos, efecto y no chaser
- **Regla:** una alternancia de dos estados, o un patrón que recorre muchos focos, se hace con un efecto (EFX o
  RGBMatrix), no con un chaser de escenas.
- **Por qué:** «If you only need two steps, then use an effect»; Avolites recomienda Key Frame Shapes en vez de
  chases para patrones con muchos focos.
- **Aplica a:** Chaser, EFX, RGBMatrix
- **Contexto:** todos
- **Configurable:** no (ver la contradicción con R-MESA-38 y R-MESA-52 en la sección 4)
- **En OrchidLights:** pares/impares alternos = RGBMatrix o EFX de dimmer; persecución a lo largo de una tira =
  RGBMatrix.
- **Fuente:** "MA Lighting - grandMA2 Chasers (cap 30 manual v3.9).pdf", p. 1338; "Avolites - Titan Chases
  (manual v19.2).pdf", p. 320.
- **Solidez:** media

### R-MESA-56 · Un efecto se mueve alrededor de su base: deja recorrido
- **Regla:** un efecto suma y resta sobre el valor actual del foco, así que la base tiene que dejar recorrido:
  chase de intensidad con la base al **50 %** y tamaño completo; un efecto de color no parte de RGB a 255; un EFX
  con centro ± tamaño/2 dentro del rango.
- **Por qué:** con el canal al máximo «el efecto… no se visualiza correctamente».
- **Aplica a:** EFX, RGBMatrix
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** linter: EFX cuyo centro + anchura se sale de 0-255; aviso si un efecto de color va encima
  de un look a tope.
- **Fuente:** "LightShark - Manual de usuario v1.4 ES.pdf", p. 74, 77 (a tamaño 0 % vuelve al estado previo);
  "Avolites - Titan Palettes (manual v19.2).pdf", p. 214; "On Stage Lighting - ChamSys MagicQ Tutorial 1
  Conventional Lighting Control.pdf", pág. PDF aprox. 24-25 (grupo al 50 % como centro, onda saw, tamaño 255 =
  0-100 %).
- **Solidez:** alta

### R-MESA-57 · Desfases típicos y valores de partida de un efecto
- **Regla:** los desfases de partida entre focos son **180°** (alterna cada 2: pares/impares), **90°** (se repite
  cada 4) y **45°** (cada 8); un efecto nuevo arranca con tamaño 100 %, ancho 100 % y bucle infinito.
- **Por qué:** son los casos que ilustra el manual de LightShark; en Avolites «spread value of 2 will give an odd /
  even spread».
- **Aplica a:** EFX, RGBMatrix
- **Contexto:** todos
- **Configurable:** desfase (180° / 90° / 45° / 360°÷n), velocidad inicial (LightShark propone 30 BPM; en
  OrchidLights, mejor ligada al BPM).
- **En OrchidLights:** EFX con propagación asimétrica/serial y desfase por foco de 180°, 90° o 45° (o 360°÷n
  para una vuelta repartida). Traducción a comprobar en el motor.
- **Fuente:** "LightShark - Manual de usuario v1.4 ES.pdf", p. 77-80, 87; "Avolites - Titan Level 1 Training
  Guide V8.pdf", p. 25.
- **Solidez:** media

### 1.7 Botones, faders y páginas

### R-MESA-58 · Funciones de fondo, protegidas
- **Regla:** la luz de sala, la luz de seguridad detrás del escenario, la máquina de humo/haze y la luz de trabajo
  se marcan como «de fondo»: arrancan al cargar el proyecto y ni STOP ALL, ni el gran master, ni el blackout las
  tocan.
- **Por qué:** «luces situadas detrás del escenario para seguridad de los artistas»; MagicQ lo prevé para «house
  lights, smoke machines».
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** lista de funciones protegidas.
- **En OrchidLights:** hoy STOP ALL lo para todo: bandera «protegida» como idea para el motor; mientras, frame
  «Sala y humo» aparte y fuera de los frames solo.
- **Fuente:** "Visual Productions - Manual de Cuety (ES).pdf", p. 22 (Background); "ChamSys - MagicQ Playback and
  Cue Stack Options (manual v1.9.2).pdf", p. 170, 180 («Masters affect level = No»); "Obsidian - ONYX Playback
  Pages, controles y botones virtuales (manual v4.10).pdf", p. 271 (Ignore Global Release); "Avolites - Titan
  Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 446; "LightShark - Manual de
  usuario v1.4 ES.pdf", p. 110 (Launch on Load).
- **Solidez:** alta

### R-MESA-59 · Los golpes son flash: en seco, a su nivel, mientras se pulsa
- **Regla:** strobe, blinder y flash blanco van en botones **flash**: suben en seco a su nivel mientras se
  mantienen pulsados, ignoran los tiempos de fundido y al soltar vuelve lo que había. «Flash con tiempos» queda
  como opción.
- **Por qué:** es la definición de flash en grandMA; en Avolites el flash normal ignora los tiempos y el «Timed
  Flash» los usa; MagicQ «Test» lleva la playback al 100 % sin importar su fader.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** con/sin tiempos (sin), nivel (100 % × master de flash, R-MESA-45).
- **En OrchidLights:** acción `flash` sobre escenas o RGBMatrix de golpe; regla de piloto `role: accent`.
- **Fuente:** "MA Lighting - grandMA3 Executors (cap 1.32 manual v2.5).pdf", p. 1614; "MA Lighting - grandMA2
  Executors (cap 21 manual v3.9).pdf", p. 1150; "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf",
  p. 347; "Avolites - Titan Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 445;
  "ChamSys - MagicQ MIDI (manual v1.9.2).pdf", p. 324; "Lightkey - Live Control (cap 11).pdf", p. 204.
- **Solidez:** alta

### R-MESA-60 · Solo de intensidad («swop») para los solos
- **Regla:** además del flash, ofrece un botón de **solo de intensidad**: mientras se pulsa, todo lo demás baja
  y solo queda lo suyo (p. ej. el especial del guitarrista durante un solo).
- **Por qué:** todas las mesas grandes lo tienen (Swop/Swap) y Avolites pide posiciones por persona «for those
  unplanned solos».
- **Aplica a:** Consola
- **Contexto:** concierto-rock, concierto-pop, corporativo
- **Configurable:** nivel al que bajan los demás (0 %).
- **En OrchidLights:** la acción no existe: idea para el motor; aproximación: flash del especial + slider
  submaster sobre el resto.
- **Fuente:** "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf", p. 1152; "Avolites - Titan Running The
  Show (playback, set list, disparo externo) manual v19.2.pdf", p. 445, 449; "ChamSys - MagicQ Playback and Cue
  Stack Options (manual v1.9.2).pdf", p. 152-153, 165 (Swap «only affects HTP channels»).
- **Solidez:** alta

### R-MESA-61 · Lo tapado se suelta, y no antes de que lo nuevo haya entrado
- **Regla:** cuando un look nuevo cubre por completo los canales del anterior, el anterior se libera (por defecto
  en club); los golpes y efectos temporales no liberan nada. Dentro de un bloque exclusivo, el saliente se apaga
  **al completar el fundido** del entrante, no al dispararlo, para no dejar un hueco a negro.
- **Por qué:** Hog y ONYX liberan lo tapado solos; MagicQ lo recomienda «for night-clubs», con los «stabs»
  marcados como no-stomp; Avolites deja elegir el Kill Point «Fade Completed».
- **Aplica a:** Consola, Piloto
- **Contexto:** electronica-club, dj-movil (el kill al completar el fundido, en todos)
- **Configurable:** liberar lo tapado (sí en club, no en concierto); momento del kill (al completar el fundido).
- **En OrchidLights:** los frames solo ya liberan dentro del frame; «kill al completar» y «liberar lo tapado»
  fuera de frames son ideas para el motor.
- **Fuente:** "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 364; "Obsidian - ONYX Playback
  Pages, controles y botones virtuales (manual v4.10).pdf", p. 269; "ChamSys - MagicQ Playback and Cue Stack
  Options (manual v1.9.2).pdf", p. 170, 180; "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf",
  p. 1165; "Avolites - Titan Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 436,
  439.
- **Solidez:** alta

### R-MESA-62 · Faders: subir arranca, cero suelta; los de velocidad con el 1× en el centro
- **Regla:** un fader que lleva un look lo arranca al salir de cero y lo libera al volver a cero. Un fader o mando
  de velocidad tiene **1× en el centro** del recorrido, con límites configurables por arriba y por abajo.
- **Por qué:** es el comportamiento por defecto de MagicQ, grandMA y Hog; «The middle of the fader travel always
  equals 1x scaling»; MagicQ: el rate «should be set to 50% for normal».
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** umbral de arranque (> 0), rango de velocidad (÷4 a ×4).
- **En OrchidLights:** slider en modo playback; slider de velocidad con el centro = 1×.
- **Fuente:** "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf", p. 1163; "ChamSys - MagicQ Playback and
  Cue Stack Options (manual v1.9.2).pdf", p. 151, 156; "ETC High End - Hog 5 Playback and Pages (caps
  17-18).pdf", p. 346, 373; "LightShark - Manual de usuario v1.4 ES.pdf", p. 109-110; "ETC - Eos Family Busking
  Workbook v3.0.pdf", p. 16.
- **Solidez:** alta

### R-MESA-63 · El mando de tempo completo, y los ambientes fuera del tap
- **Regla:** cada mando de velocidad tiene tap (aprende desde 2 golpes), ×2, ÷2 y volver a 1:1; opcionalmente
  «todos ×2 / todos ÷2». Los chasers de ambiente (cena, ceremonia) **no** se enganchan al tap global.
- **Por qué:** grandMA da DS, HS y Learn por master y All Double / All Half / All Learn; MagicQ tiene «Inhibit»
  para que una pila no siga nunca el tap global.
- **Aplica a:** Consola, Chaser
- **Contexto:** todos
- **Configurable:** funciones excluidas del tap global; golpes mínimos (OrchidLights: promedia los 4 últimos
  intervalos y se reinicia tras 3 s).
- **En OrchidLights:** speed dial con sus cuatro entradas (tap, multiplicar, dividir, reset), que ya existen; los
  ambientes con su propio dial o sin dial.
- **Fuente:** "MA Lighting - grandMA2 Advanced Executor Functionality (cap 23 manual v3.9).pdf", p. 1208-1209;
  "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf", p. 1150-1151; "MA Lighting - grandMA3 Executors
  (cap 1.32 manual v2.5).pdf", p. 1614-1615; "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 378;
  "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 157; "Lightkey - External Control
  MIDI OSC (cap 16).pdf", p. 292 (tap de cuatro golpes, Halve/Double Beat, Sync Downbeat).
- **Solidez:** alta

### R-MESA-64 · Cada canción o momento empieza en un estado conocido
- **Regla:** una página de canción o de momento puede llevar un estado de entrada: qué arranca y a qué nivel
  quedan sus faders al entrar en ella.
- **Por qué:** MagicQ «Page Levels»: «a "Song" will always start with the same playback levels»; Hog «Restore
  Activity»; Avolites, macro por pista «for setting the console to a preset state at the start of every song».
- **Aplica a:** Consola
- **Contexto:** concierto con repertorio, boda, corporativo
- **Configurable:** sí/no por página.
- **En OrchidLights:** idea: una Collection «Entrada · <momento>» que se lanza al cambiar a esa página.
- **Fuente:** "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 154, 169; "ETC High End -
  Hog 5 Playback and Pages (caps 17-18).pdf", p. 392; "Avolites - Titan Running The Show (playback, set list,
  disparo externo) manual v19.2.pdf", p. 449-451.
- **Solidez:** alta

### R-MESA-65 · Bloques de cinco
- **Regla:** agrupa faders y columnas de botones en bloques de 5, con separación visual entre bloques.
- **Por qué:** grandMA organiza los ejecutores en «blocks of 5… Three blocks of 5 is a section»; Avolites ofrece
  5, 10 o 15 faders virtuales por página.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** tamaño del bloque (5).
- **En OrchidLights:** el generador deja un hueco cada 5 sliders o columnas.
- **Fuente:** "MA Lighting - grandMA2 Executors (cap 21 manual v3.9).pdf", p. 1137; "MA Lighting - grandMA3
  Executors (cap 1.32 manual v2.5).pdf", p. 1596; "Avolites - Titan Running The Show (playback, set list, disparo
  externo) manual v19.2.pdf", p. 446.
- **Solidez:** media

### R-MESA-66 · El estado se ve, y un master a cero avisa
- **Regla:** cada botón muestra su estado: sin función (gris/apagado), asignado y parado (su color tenue), en
  marcha (su color brillante), fundiendo y tapado por otra cosa (gris). Si el gran master o un submaster está a
  cero, se avisa de forma visible.
- **Por qué:** todas las mesas codifican el estado (Hog: verde = crossfade, rojo = pausa, gris = tapado; MagicQ:
  «When that function is active the button appears brighter»); Avolites hace parpadear el LED de un master a cero.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** colores de estado.
- **En OrchidLights:** la consola ya distingue activo/inactivo; tenue/brillante sobre el `background` y el estado
  «tapado» son idea; el mismo esquema sirve para el feedback MIDI (R-MESA-70).
- **Fuente:** "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 350; "Obsidian - ONYX Playback Pages,
  controles y botones virtuales (manual v4.10).pdf", p. 268; "LightShark - Manual de usuario v1.4 ES.pdf", p. 98;
  "Visual Productions - Manual de Cuety (ES).pdf", p. 13; "ChamSys - MagicQ Live Programming Busking and Execute
  Window (manual v1.9.2).pdf", p. 190; "ETC - Eos Family Magic Sheets Workbook.pdf", p. 14; "Avolites - Titan
  Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 433.
- **Solidez:** alta

### R-MESA-74 · Plantilla de apertura de show
- **Regla:** para empezar un concierto, una lista lineal: estado de entrada de público a niveles bajos (en el
  ejemplo, azules oscuros al 40 %, blinders al 10 %, abanicos de haces al 70 %) con fundido de 2 s; blackout en
  3 s; y entrada de los haces en cascada (retardo repartido de 0 a 4 s, fundido de 1 s) en el orden del grupo.
- **Por qué:** el fundido de 2 s evita «a sudden cold/hot shock to the lamps»; la cascada da una entrada con
  intención.
- **Aplica a:** Chaser, Consola
- **Contexto:** concierto; adaptable a la entrada de los novios
- **Configurable:** niveles y tiempos (los del ejemplo).
- **En OrchidLights:** cue list de 3-4 pasos; la cascada como Sequence o RGBMatrix de una pasada.
- **Fuente:** "On Stage Lighting - ChamSys MagicQ Tutorial 1 Conventional Lighting Control.pdf", pág. PDF aprox.
  22-23.
- **Solidez:** media

### R-MESA-75 · Cada columna de ejecutores es una capa exclusiva
- **Regla:** en la rejilla de botones de busking, cada columna es una capa exclusiva (looks, colores, posiciones,
  efectos, acentos), cada botón con su color, y la columna solo dispara un elemento a la vez.
- **Por qué:** así organiza LightShark su ventana de ejecutores de 8×8; Cuety lo hace por bancos exclusivos.
- **Aplica a:** Consola, Piloto
- **Contexto:** todos
- **Configurable:** número de columnas y de filas.
- **En OrchidLights:** un frame solo por columna; correspondencia directa con las capas del piloto (look, color,
  position, accent).
- **Fuente:** "LightShark - Manual de usuario v1.4 ES.pdf", p. 102-104; "Visual Productions - Manual de Cuety
  (ES).pdf", p. 22-23.
- **Solidez:** media

### R-MESA-76 · Una paleta de color sola no da luz
- **Regla:** la capa de color siempre va encima de una capa que dé intensidad; si se aplican colores sin ningún
  look debajo, avisa.
- **Por qué:** «if you fire two "colour only" cues then nothing is going to light up».
- **Aplica a:** Consola, Piloto
- **Contexto:** todos
- **Configurable:** no
- **En OrchidLights:** el piloto ya pone el color encima del look; linter de consola: página con frame de colores
  y sin ningún look ni slider de intensidad.
- **Fuente:** "Avolites - Titan Running The Show (playback, set list, disparo externo) manual v19.2.pdf", p. 449.
- **Solidez:** media

### R-MESA-77 · Dímer virtual para los LED sin canal de intensidad
- **Regla:** a los focos de mezcla sin canal de dimmer dales un dímer virtual (escala sobre RGB) para que
  respondan a los faders de intensidad y a los efectos de dimmer como los demás.
- **Por qué:** LightShark lo añade solo, también para poder aplicarles «el efecto de Dimmer»; Cuety tiene lo
  mismo.
- **Aplica a:** Rig/patch, Consola
- **Contexto:** todos con LED sencillos (dj-movil, boda)
- **Configurable:** sí/no (sí).
- **En OrchidLights:** comprobar si el motor escala RGB con el gran master y los submasters; si no, idea para el
  motor. Aproximación: slider de nivel sobre los canales RGB del grupo.
- **Fuente:** "LightShark - Manual de usuario v1.4 ES.pdf", p. 47-48; "Visual Productions - Manual de Cuety
  (ES).pdf", p. 20-21; "ChamSys - MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 161.
- **Solidez:** alta

### R-MESA-78 · Soltar en dos tiempos
- **Regla:** «soltar todo» y la liberación de un look bajan primero las intensidades (con tiempo de salida; Hog
  usa 2 s por defecto) y después devuelven el resto de atributos.
- **Por qué:** si la posición y el color vuelven con la luz encendida, se ve a los focos viajar.
- **Aplica a:** Consola
- **Contexto:** todos
- **Configurable:** tiempo de salida (2 s), dos tiempos sí/no.
- **En OrchidLights:** idea para STOP ALL; en las funciones, fadeOut del dimmer > 0 y el resto sin fundido.
- **Fuente:** "Obsidian - ONYX Playback Pages, controles y botones virtuales (manual v4.10).pdf", p. 269, 271
  (Snap+Rel); "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 358; "MA Lighting - grandMA2 Executors
  (cap 21 manual v3.9).pdf", p. 1139 (Off time: «fade out the intensity and keep other attributes»); "ChamSys -
  MagicQ Playback and Cue Stack Options (manual v1.9.2).pdf", p. 168.
- **Solidez:** alta

### 1.8 Superficies MIDI y feedback

### R-MESA-67 · Qué va a cada control de la superficie
- **Regla:** faders → intensidad de cada sistema, submasters y playbacks; matriz de pads → looks, colores y
  posiciones (bloques exclusivos); botón bajo cada fader → flash/go; mandos y ruedas → velocidad, tamaño y
  parámetros; master y blackout → controles fijos, nunca paginados; un botón de tap.
- **Por qué:** es la disposición de los controladores pensados para iluminación («These 32 buttons can be used to
  call lighting effects, scenes, colors») y la de las alas de playback.
- **Aplica a:** Consola
- **Contexto:** todos con controlador
- **Configurable:** asignación por perfil.
- **En OrchidLights:** plantilla de mapeo por perfil: sliders ← faders, frames solo ← matriz, speed dial ← tap y
  mandos.
- **Fuente:** "Elation - MIDICON-2 Lighting MIDI Controller User Manual 2017.pdf", p. 9, 13, 15-16; "LightShark -
  LS Wing Manual ES.pdf", p. 6; "Lightkey - External Control MIDI OSC (cap 16).pdf", p. 284.
- **Solidez:** alta

### R-MESA-68 · Feedback siempre, y completo al cambiar de página o al reconectar
- **Regla:** los LED y los faders motorizados reflejan siempre el estado de la consola; al cambiar de página se
  reenvía todo (LED, posiciones de fader y número de página) y al reconectar el aparato, el estado entero. El
  feedback va solo al aparato del que llega la entrada; los controles de páginas ocultas quedan inactivos.
- **Por qué:** «sends feedback to connected MIDI controllers so their LEDs and motorized faders always match the
  state of the software».
- **Aplica a:** Consola
- **Contexto:** todos con controlador
- **Configurable:** no
- **En OrchidLights:** `feedback` del universo de entrada; resincronizar al detectar el aparato es idea.
- **Fuente:** "Lightkey - External Control MIDI OSC (cap 16).pdf", p. 277, 282, 286; "Behringer - BCF2000 BCR2000
  B-Control User Manual (MIDI fader controller).pdf", p. 8, 14; "ChamSys - MagicQ OSC (manual v1.9.2).pdf",
  p. 345-347; "Elation - MIDICON-2 Lighting MIDI Controller User Manual 2017.pdf", p. 23-24.
- **Solidez:** alta

### R-MESA-69 · Faders: motor que sigue o recogida
- **Regla:** con faders motorizados, modo «motor» (el fader va a su valor al cambiar de página); sin motor,
  **recogida**: el fader no manda nada hasta cruzar el valor actual. Un botón «faders a casa» los devuelve a su
  sitio.
- **Por qué:** sin recogida, al cambiar de página el fader físico hace saltar el nivel («jumps in the parameter
  value may occur»).
- **Aplica a:** Consola
- **Contexto:** todos con controlador
- **Configurable:** recogida sí/no.
- **En OrchidLights:** perfil BCF2000 en modo Mot; recogida para APC, MIDICON y LS-Wing (idea si el motor no la
  tiene).
- **Fuente:** "Behringer - BCF2000 BCR2000 B-Control User Manual (MIDI fader controller).pdf", p. 15, 17 (Move /
  P-UP / Mot); "ETC High End - Hog 5 Playback and Pages (caps 17-18).pdf", p. 391; "Obsidian - ONYX Playback
  Pages, controles y botones virtuales (manual v4.10).pdf", p. 268; "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 17 (Home Faders).
- **Solidez:** alta

### R-MESA-70 · Colores del feedback: apagado, tenue, saturado, parpadeo
- **Regla:** en pads RGB: sin función = apagado; asignado y parado = su color tenue; en marcha = su color
  saturado; paleta `override` activa o capa que lleva el piloto = parpadeo a tempo. El color del pad es el
  `background` del botón convertido al índice más cercano de la paleta del aparato.
- **Por qué:** APC40 y Launchpad eligen fijo/parpadeo/pulso por canal MIDI y sincronizan el parpadeo con el
  tempo; la paleta del APC trae cuatro intensidades por tono.
- **Aplica a:** Consola
- **Contexto:** todos con controlador
- **Configurable:** el esquema (es gusto).
- **En OrchidLights:** tabla de feedback por perfil: APC40 Mk2, canal 0 = fijo, 6-10 = pulso, 11-15 = parpadeo;
  Launchpad X, canal 1 = fijo, 2 = parpadeo (periodo de 1 beat), 3 = pulso (2 beats). El esquema de estados
  (tono base +1 saturado, +2 ≈ 35 %) es inferencia sobre la paleta del APC.
- **Fuente:** "Akai - APC40 Mk2 Communications Protocol v1.2 (MIDI control surface).pdf", p. 13, 15-22; "Novation
  - Launchpad X Programmers Reference Manual (MIDI control surface).pdf", p. 13-15; "ETC - Eos Family Magic Sheets
  Workbook.pdf", p. 14; "ChamSys - MagicQ Live Programming Busking and Execute Window (manual v1.9.2).pdf", p. 190.
- **Solidez:** media

### R-MESA-71 · Botón momentáneo con el estado en el host; codificación de cada mando declarada
- **Regla:** configura los botones del controlador como momentáneos y lleva el toggle en el software (el LED lo
  pone el host). Declara en el perfil cómo codifica cada mando: absoluto (faders), relativo (encoders, diciendo
  cuál de las codificaciones) o binario (teclas).
- **Por qué:** si el aparato alterna por su cuenta, su LED y la consola se desincronizan; y «relativo» significa
  cosas distintas en cada marca.
- **Aplica a:** Consola
- **Contexto:** todos con controlador
- **Configurable:** no
- **En OrchidLights:** perfiles de entrada con tipo de control; APC en Mode 2 («All LEDs are controlled by the
  Host»); teclas del BCF en «Toggle off».
- **Fuente:** "Akai - APC40 Mk2 Communications Protocol v1.2 (MIDI control surface).pdf", p. 11-12, 37 (relativo:
  01-3F suma, 7F-40 resta); "Behringer - BCF2000 BCR2000 B-Control User Manual (MIDI fader controller).pdf",
  p. 14, 16-17; "ETC High End - Hog 5 MIDI (cap 21).pdf", p. 429 (Relative para encoders, Absolute para faders,
  Binary para teclas); "Elation - MIDICON-2 Lighting MIDI Controller User Manual 2017.pdf", p. 11; "Lightkey -
  External Control MIDI OSC (cap 16).pdf", p. 288-289.
- **Solidez:** alta

### R-MESA-72 · Perfiles listos para las superficies habituales
- **Regla:** trae perfiles de fábrica con estos datos de los manuales:
  - **MIDICON-2** (canal 1): faders CC1-8, master CC9, blackout nota 67, botones de playback notas 41-48 y 49-56,
    matriz notas 1-32, página de faders notas 57/58 y de matriz 65/66, rotativos notas 86-101 (pares
    derecha/izquierda), LED rojos 106-113 (114 el blackout), azules 115-122 (123), display de página por CC10/CC11
    (0-99).
  - **APC40 Mk2:** al conectar, SysEx `F0 47 7F 29 60 00 04 42 …` (Mode 2: todo momentáneo, LED por el host);
    clips notas 0x00-0x27; faders CC 0x07 en los canales 0-7; master CC 0x0E; crossfader CC 0x0F; TAP 0x63; NUDGE
    −/+ 0x64/0x65; STOP ALL 0x51; SHIFT 0x62.
  - **Launchpad X:** Programmer mode con `F0 00 20 29 02 0C 0E 01 F7` y vuelta a Live (`… 0E 00 F7`) al cerrar;
    pads 11 (abajo-izquierda), 81 (arriba-izquierda), 18 (abajo-derecha) — «10 × fila + columna» inferido de los
    ejemplos; la tabla de paleta del manual es una imagen que no está en el texto.
  - **BCF2000:** el manual no trae mapa de fábrica: plantilla para que el usuario la programe, con faders en «Mot»,
    teclas en «Toggle off» y modo U-1.
- **Por qué:** un perfil equivocado da un controlador que no responde o que enciende lo que no es.
- **Aplica a:** Consola, Rig/patch
- **Contexto:** todos con controlador
- **Configurable:** no (son datos del fabricante)
- **En OrchidLights:** perfiles de entrada con feedback; autodetección por Universal Device Inquiry.
- **Fuente:** "Elation - MIDICON-2 Lighting MIDI Controller User Manual 2017.pdf", p. 20-25; "Akai - APC40 Mk2
  Communications Protocol v1.2 (MIDI control surface).pdf", p. 4-12, 30-37; "Novation - Launchpad X Programmers
  Reference Manual (MIDI control surface).pdf", p. 6-9, 14; "Behringer - BCF2000 BCR2000 B-Control User Manual
  (MIDI fader controller).pdf", p. 8-10, 14-19.
- **Solidez:** alta

### R-MESA-73 · Reloj MIDI: estricto o mixto, y qué pasa si se pierde
- **Regla:** si la mesa recibe MIDI clock, dos modos: **estricto** (manda el reloj) y **mixto** (el operador
  ajusta y el reloj corrige cuando llega). Decide qué hacer al perderlo: pausar los chasers (LightShark) o
  mantener el último tempo (OrchidLights hoy). Y manda clock a las superficies para que sus LED parpadeen a tempo.
- **Por qué:** LightShark lo implementa así; el parpadeo del Launchpad sigue al clock y sin él cae a 120 bpm.
- **Aplica a:** Piloto, Consola
- **Contexto:** electronica-club, dj-movil
- **Configurable:** modo (mixto), al perder el reloj (mantener).
- **En OrchidLights:** fuente de beat «MIDI clock» además de audio y metrónomo; reloj de salida: ideas.
- **Fuente:** "LightShark - Manual de usuario v1.4 ES.pdf", p. 128; "Novation - Launchpad X Programmers Reference
  Manual (MIDI control surface).pdf", p. 13; "ChamSys - MagicQ MIDI (manual v1.9.2).pdf", p. 328 (MIDI Beat, Half,
  Qtr).
- **Solidez:** media

---

## 2. Valoración de las fuentes

| Documento | Utilidad | Qué aporta o por qué no |
|---|---|---|
| ETC - Eos Family Busking Workbook v3.0 | alta | El único texto que enseña a montar una mesa de busking desde cero: bases, prioridades, listas por sistema, masters globales de FX, golpes, tiempos, memorias. |
| ChamSys - MagicQ Live Programming Busking and Execute Window | alta | Paleta encima de un efecto en marcha; ventana de ejecución con solos contiguos, regiones, tiempos 0-3 s, rate/tap, FX de busking con colores intercambiables. |
| Lightkey - Live Control (cap 11) | alta | Botones exclusivos con crossfade, «siempre activo», modificadores por frame, páginas con prioridad, estado de arranque, precedencia. |
| Lightkey - External Control MIDI OSC (cap 16) | alta | Feedback por aparato, toggle/flash, tap de 4 golpes, ×2/÷2, Shift, identificar control. |
| ETC - Eos Family Magic Sheets Workbook | media | Código de color por familia, menú de páginas, página de inicio y de control, «home faders»; buena parte es manejo del editor de Eos. |
| ETC - Philosophy of Entertainment Lighting Control White Paper | media | Paletas referenciadas, mover a oscuras, HTP/LTP, reproducción lineal frente a aleatoria; sin números. |
| Avolites - Titan Level 1 Training Guide V8 | alta | Orden de creación de grupos, pares/impares y órdenes especiales, paletas por familia, solape en directo; de 2014. |
| Avolites - Titan Level 2 Training Guide V8 | media | Curvas de abanico, block shape, paletas de forma, handle paging, speed source, perfiles de teclas. |
| Avolites - Titan Level 3 Training Guide V8 | media | Set lists, masters (flash, rate/BPM, de grupo), disparos MIDI por elemento o por hardware. |
| Avolites - Titan Palettes (manual v19.2) | alta | Traducción global del color, leyendas automáticas, macros de tiempo y solape, «quién usa esta paleta». |
| Avolites - Titan Chases (manual v19.2) | media | Crossfade en %, multiplicadores, tap en cualquier botón. |
| Avolites - Titan Running The Show | alta | BPM frente a rate, grupos exclusivos con kill point, handle paging, consejos de busking, set list, Venue Mode. |
| MA Lighting - grandMA3 Masters incl speed masters | alta | 16 speed masters de 0-225 BPM, SpeedScale/LearnMode, BPM de audio a múltiplos, rate frente a speed, tiempos 0-10 s. |
| MA Lighting - grandMA3 Executors | media | Funciones de botón y fader, las páginas no paran lo activo, ejecutores fijos; mucho es hardware. |
| MA Lighting - grandMA3 Layouts | baja | Layouts de focos; solo bloqueo de posición y edición. |
| MA Lighting - grandMA3 Presets | media | Alcance universal/global/selectivo, anidado, color por pool, relevancia; mucho es propio de MA. |
| MA Lighting - grandMA3 Groups | media | El orden y la rejilla del grupo importan; group masters; sin práctica de busking. |
| MA Lighting - grandMA2 Executors | alta | Swop, kill, flash, auto start/stop, «off on overwritten», bloques de 5. |
| MA Lighting - grandMA2 Advanced Executor Functionality | alta | Auto Fix, speed/rate masters, DS/HS/Learn, protecciones. |
| MA Lighting - grandMA2 Chasers | alta | Dirección, final, step fade en %, factores ×/÷, «para dos pasos, un efecto». |
| MA Lighting - grandMA2 Layouts | nula | Editor de plano; nada sobre preparar la consola. |
| ETC High End - Hog 5 Playback and Pages | alta | Flash configurable, rate con el centro en 1×, Tap Sync, paso = beat, página por canción, página plantilla, qué pasa al cambiar de página. |
| ETC High End - Hog 5 Groups and Palettes | alta | Posición siempre por foco, «All Band» por referencias, paletas de tiempo. |
| ETC High End - Hog 5 MIDI | media | Absoluto/relativo/binario, learn, MSC; sin feedback. |
| Obsidian - ONYX Presets | media | Código de color opcional, presets embebidos, una familia por defecto. |
| Obsidian - ONYX Fixtures and Groups | alta | Patrones Every/Divide/Mirror, orden invertido, grupos por músico. |
| Obsidian - ONYX Playback Pages, controles y botones virtuales | media | Colores de estado, Snap+Rel, color por cuelist, «ignore global release». |
| ChamSys - MagicQ Concepts and Layout | baja | Definición de HTP/LTP y una página por canción. |
| ChamSys - MagicQ Playback and Cue Stack Options | alta | El más completo sobre playback: flash/swap/toggle, holdover, page levels, tap global e «Inhibit», stomp, protección frente a masters. |
| ChamSys - MagicQ Palettes | alta | Abanico de tiempos y órdenes (centro, fuera, aleatorio), generación automática, Replace/Expand. |
| ChamSys - MagicQ MIDI | media | Test frente a Activate, beat clock, mapa por defecto. |
| ChamSys - MagicQ OSC | baja | Solo el patrón de resincronizar el feedback. |
| LightShark - Manual de usuario v1.4 ES | alta | Valores por defecto del motor de efectos, opciones de playback y de página, ejecutores 8×8, masters FX, MIDI clock. |
| LightShark - LS Wing Manual ES | baja | Disposición de la columna de playback; mapa MIDI incoherente y sin feedback. |
| Visual Productions - Manual de Cuety (ES) | media | Semántica clara de botones (Go, Toggle, Flash, Solo), Exclusive por banco, funciones Background. |
| On Stage Lighting - ChamSys MagicQ Tutorial 1 | media | Esquemas de página para busking, nombres y orden de focos, secuencia de apertura; iluminación convencional. |
| Behringer - BCF2000 / BCR2000 | media | Motor frente a recogida, modos de botón y de controles; no trae mapa de fábrica. |
| Elation - MIDICON-2 | alta | Mapa por defecto pensado para iluminación, con LED y displays de página. |
| Akai - APC40 Mk2 Protocol v1.2 | alta | Mapa completo, paleta de color con hex, modos de LED por canal, SysEx de modo. |
| Novation - Launchpad X Programmer's Reference | media | SysEx de modo, modos por canal sincronizados al clock; la paleta y el layout son imágenes ausentes del texto. |

---

## 3. Ideas para la app

1. **Plantilla «Consola de busking»** que el asistente genera de una vez: franja global sin páginas (gran master,
   blackout, STOP ALL, BPM con tap, golpes, frontal de banda, sala y humo) + una columna por sistema (slider de
   intensidad, colores override, posiciones, gobos, efectos) + bloque de bases + memorias + página de Control.
   Fuentes: "ETC - Eos Family Busking Workbook v3.0.pdf", p. 21; "LightShark - Manual de usuario v1.4 ES.pdf",
   p. 102; "On Stage Lighting - ChamSys MagicQ Tutorial 1…", pág. PDF aprox. 20-21; "ETC High End - Hog 5 Playback
   and Pages…", p. 396; "ETC - Eos Family Magic Sheets Workbook.pdf", p. 34.
2. **Generador de grupos desde el plano 3D**: por tipo, por truss/fila (z), izquierda→derecha (x), invertido,
   espejo, pares/impares, filas/columnas/diagonales para paneles, con la rejilla sacada de las posiciones.
   Fuentes: "Avolites - Titan Level 1…", p. 6-10; "Obsidian - ONYX Fixtures and Groups…", p. 284-292;
   "LightShark - Manual de usuario…", p. 68.
3. **Generador de paletas por tipo de foco**: los 13 colores traducidos a RGB/RGBW/CMY o a la ranura de rueda más
   cercana; posiciones calculadas desde el plano para cada objetivo (músicos, rejilla 3×3, público, cabina DJ,
   novios). Fuentes: "ETC - Eos Family Magic Sheets Workbook.pdf", p. 24, 27; "Avolites - Titan Palettes…",
   p. 206; "MA Lighting - grandMA3 Presets…", p. 1438; "ETC High End - Hog 5 Groups and Palettes…", p. 220.
4. **Linter de paletas**: una familia por paleta, familia completa, pan + tilt juntos, ruedas sin fundido, posición
   que cubre todo el grupo, efecto con recorrido (R-MESA-06, 47, 48, 51, 56).
5. **Linter de consola**: gran master, blackout o speed dial dentro de un frame paginado; colores sin look debajo;
   botones exclusivos con tiempos distintos; golpes que no están en la franja global (R-MESA-17, 23, 76).
6. **«Recorrer grupo»**: encender los focos de un grupo uno a uno en su orden para comprobarlo. Fuente: "MA
   Lighting - grandMA3 Masters…", p. 1636.
7. **Tiempo de paleta en directo**: botones 0 / 1 / 2 / 3 s y un fader de 0-4 s por familia que reescriben el
   fundido de los overrides. Fuentes: "ChamSys - MagicQ Live Programming Busking…", p. 189; "ETC - Eos Family
   Busking Workbook v3.0.pdf", p. 25; "Avolites - Titan Palettes…", p. 222.
8. **Master global de tamaño de efectos** (factor sobre width/height de los EFX) además del de velocidad, con el
   centro = 1×. Fuentes: "ETC - Eos Family Busking Workbook v3.0.pdf", p. 16-17; "LightShark - Manual de
   usuario…", p. 100; "ETC High End - Hog 5 Playback and Pages…", p. 346.
9. **Acciones nuevas de botón y de frame**: solo de intensidad (swop), «siempre activo» en frames solo, kill al
   completar el fundido, liberar lo tapado (R-MESA-23, 60, 61).
10. **Funciones protegidas o de fondo** que STOP ALL, el gran master y el blackout no tocan (R-MESA-58).
11. **Memorias rápidas**: «grabar el look actual en el botón libre» con `/dump`, y «grabar en la siguiente libre».
    Fuente: "ETC - Eos Family Busking Workbook v3.0.pdf", p. 27-30.
12. **Estado de entrada por página** (Collection que se lanza al entrar en la página de una canción o momento).
    Fuentes: "ChamSys - MagicQ Playback and Cue Stack Options…", p. 154; "ETC High End - Hog 5 Playback and
    Pages…", p. 392.
13. **Sustituir una paleta en todos los chasers** (Verde → Rojo). Fuente: "ChamSys - MagicQ Palettes…", p. 95-96.
14. **Modificadores de frame**: desplazamiento de tono (+0-360°), offset de pan/tilt (±180°), % de tiempo de
    fundido. Fuente: "Lightkey - Live Control (cap 11).pdf", p. 205-208.
15. **Kit MIDI**: perfiles de fábrica (MIDICON-2, APC40 Mk2, Launchpad X, plantilla BCF2000), autodetección por
    Universal Device Inquiry, entrada automática en el modo de programador, feedback de color por estado, reenvío
    completo al cambiar de página o reconectar, recogida en faders sin motor (R-MESA-68 a 72).
16. **MIDI clock** de entrada (estricto / mixto) y de salida hacia las superficies. Fuentes: "LightShark - Manual
    de usuario…", p. 128; "Novation - Launchpad X…", p. 13.
17. **Secuenciador simple por tiempo**: activar un color o una posición al azar cada N segundos dentro de un
    bloque, como piloto «sin música». Fuente: "ChamSys - MagicQ Live Programming Busking…", p. 190.
18. **Escena de reposo al cerrar** (móviles a casa medio segundo antes de salir). Fuente: "Lightkey - Live Control
    (cap 11).pdf", p. 205.
19. **Set list**: páginas ordenadas por canción, con notas y recorrido con página siguiente. Fuentes: "Avolites -
    Titan Level 3…", p. 12; "Avolites - Titan Running The Show…", p. 449-451.
20. **Preload**: preparar varios cambios y dispararlos juntos con el mismo tiempo. Fuente: "ChamSys - MagicQ Live
    Programming Busking…", p. 191.
21. **Continuar el EFX** al pasar entre looks que lo comparten. Fuente: "Lightkey - Live Control (cap 11).pdf",
    p. 217.
22. **Modo local/kiosko automático** para boda, club y evento con operador no técnico. Fuentes: "Avolites - Titan
    Running The Show…", p. 429-431; "LightShark - Manual de usuario…", p. 104.

---

## 4. Contradicciones y gusto

Estas son las perillas que deben ser configurables en vez de fijas.

1. **Cómo se pagina.** Una página por canción («por norma general», LightShark p. 98; Hog p. 388) frente a todo en
   una sola página (ETC Busking p. 21) frente a esquemas rápido/lento, cálido/frío o principal + FX para shows
   desconocidos (On Stage Lighting, pág. PDF aprox. 21: «depends on personal taste»). Perilla: esquema de
   páginas.
2. **Qué pasa con lo que suena al cambiar de página.** grandMA2/3 y MagicQ lo mantienen; Hog lo libera todo por
   defecto (p. 389-390); Lightkey lo recuerda pero ofrece desactivarlo (p. 178); LightShark lo configura por
   playback (p. 109-110). Perilla por frame.
3. **Orden de la página.** ETC dice que no hay respuesta correcta (Busking p. 22). Perilla: orden de bloques.
4. **Corte o fundido por defecto.** ETC pone 1 s en las listas (p. 13, 16); el tutorial de MagicQ pone todo a 0 y
   deja mandar al fader (pág. PDF aprox. 13); Avolites ignora el tiempo de una paleta disparada directamente (Titan
   Palettes p. 221) y grandMA3 lo respeta (Presets p. 1448). Ninguna fuente da un valor universal: perilla de
   tiempo de paleta por familia.
   **Lo mismo para el flash: a tope o al nivel, con o sin tiempos.** MagicQ «Test» fuerza el 100 % (MIDI p. 324); Hog permite un
   flash proporcional al 80/50/40 % (p. 347); Avolites ignora tiempos salvo «Timed Flash» (Running p. 445).
5. **Intensidad HTP o LTP.** MagicQ: dimmer HTP; Hog: LTP por defecto (p. 361); Eos: LTP en listas y HTP en
   submasters (Philosophy p. 11). LightShark explica el color como LTP (p. 34-35), pero en el motor de
   OrchidLights la mezcla RGB es HTP, y por eso las paletas necesitan `override`: no copiar la intuición LTP sin
   más.
6. **Liberar lo tapado.** Automático en Hog y ONYX; opción en grandMA2 y MagicQ, que lo recomienda para clubs.
   Perilla por estilo (sí en club, no en concierto).
7. **Tap y multiplicador.** grandMA3 lo ignora por defecto (los shows de la 2.2 y anteriores lo respetaban);
   Avolites deja elegir; MagicQ aplica el divisor al tiempo tapeado.
8. **Golpes mínimos de tap.** 2 en grandMA y Hog, 4 en Lightkey; OrchidLights promedia los 4 últimos intervalos.
   La respuesta inicial se nota distinta.
9. **Rango de velocidad.** grandMA3 0-225 BPM; grandMA2 y Avolites llegan a ×/÷ 32; Hog escala con el centro en
   1×; OrchidLights usa ×0,25-×4. Perilla: rango del dial.
10. **Pérdida de tempo.** LightShark pausa los chasers si se pierde el MIDI clock (p. 128); el piloto de
    OrchidLights mantiene el último tempo. Es una decisión de diseño que conviene dejar escrita.
11. **Dos pasos: chaser o efecto.** Avolites recomienda chasers de 2 pasos con 35 % de solape (Level 1 p. 24) y
    MagicQ intercambia colores con cada GO (p. 185); grandMA2 dice «If you only need two steps, then use an
    effect» (Chasers p. 1338).
12. **Cuántas familias de paleta.** 3 ventanas en Titan, 4 en ETC (I/F/C/B), 6 en LightShark, 7 en ONYX, 9 + All en
    grandMA3.
13. **Alcance de la exclusividad.** Por banco (Cuety), por columna (LightShark), por región o fila contigua
    (MagicQ), por grupo de playback (Avolites), por frame (OrchidLights).
14. **Gran master visible o desactivado.** Avolites lo desactiva en un show nuevo «to prevent confusion» (Running
    p. 433) y deja anularlo para no hacer un blackout sin querer (Level 1 p. 26); otras mesas lo tienen siempre
    fijo. Blackout pulsador o interruptor (LightShark p. 116).
15. **Superficie MIDI.** Toggle en el aparato o en el host; motor o recogida; paginar por canal MIDI (16 páginas)
    o por software (99) (MIDICON p. 12); qué estado parpadea y a qué ritmo (Launchpad, fijo a un beat; APC, de
    1/24 a 1/2).
16. **Código de color.** ETC fija familia → color; ONYX lo trae apagado por defecto (p. 409-410); Lightkey lo pone
    automático según el contenido. Perilla: tabla de colores.
17. **Cantidades.** Tres colores por canción (ETC) y el número de bases, de memorias (3-12) o de colores del juego
    son gusto del diseñador.
18. **Nombres que chocan.** «Solo» en Cuety es un flash que apaga lo demás; en OrchidLights, un frame exclusivo;
    «Swop» es el solo de intensidad. Hay que traducir con cuidado al leer estas fuentes.
19. **Velocidad inicial.** LightShark arranca los efectos a 30 BPM y Hog los chases a 120 bpm: no hay un valor por
    defecto común; en OrchidLights tiene más sentido ligarla al BPM medido.

