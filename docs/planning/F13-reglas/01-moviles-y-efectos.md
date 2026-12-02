# Guía de gusto: cabezas móviles, posiciones, efectos de movimiento y píxeles

Slug `moviles-efectos` · áreas `MOV` (cabezas móviles, posiciones, rig) y `EFX` (efectos, movimiento, píxeles).

## Notas de método

- **Paginación.** «p. N» es el número de página **impreso** en el documento (pie o cabecera). En los capítulos sueltos de un manual grande es la página del manual completo: grandMA2 «1361 of 1850», grandMA3 «1691 of 2337», MagicQ «99 / 519», Titan «Page 230», Hog «305», Lightkey «150», ONYX «Page 432», MADRIX «//333». Las reseñas de Mike Wood se citan por número y mes de *Lighting&Sound America*.
- **Claves de fuente.** En las reglas, cada documento se nombra por el principio de su nombre de archivo, por ejemplo «Avolites - Titan Controlling Fixtures». La sección 2 da el nombre completo.
- **Motor de OrchidLights (QLC+), comprobado en el repositorio.**
  - Algoritmos de EFX: `Circle, Eight, Line, Line2, Diamond, Square, SquareChoppy, SquareTrue, Leaf, Lissajous` (`engine/src/efx.h:61-70`, `130-142`).
  - Rangos de EFX: `width`/`height` 0-255 (`efx.h:251-281`); `xOffset`/`yOffset` 0-255 con el 127 en el centro (`efx.h:372-398`); `rotation` 0-359 (`efx.h:287-299`); `startOffset` 0-359 (`efx.h:327-339`); frecuencia Lissajous 0-5 y fase 0-359 (`efx.h:404-478`); `isRelative` (`efx.h:348-360`).
  - Propagación: `Parallel` (todos al unísono), `Serial` («pattern propagates to the next fixture after a delay») y `Asymmetric` («all fixtures move with an offset») (`efx.h:541-546`).
  - Por foco: `Direction`, `StartOffset` y modo `Position | Dimmer | RGB` (`engine/src/efxfixture.h:48-62`, `91-107`).
  - Añadido de OrchidLights: `DimmerControl`, que hace que el dimmer siga el ciclo. Va de lleno a 0 en la primera mitad y queda en negro en la segunda, desfasado por el `StartOffset` de cada foco (`efx.h:159-172`).
  - Atributos de EFX ajustables desde un slider: Width, Height, Rotation, XOffset, YOffset y StartOffset (`efx.h:87-96`).
  - RGBMatrix: al menos 5 colores (`engine/src/rgbmatrix.h:110-124`); modos de control RGB/White/Amber/UV/Dimmer/Shutter (`rgbmatrix.h:347-356`); `setBlendMode(Universe::BlendMode)` (`rgbmatrix.h:339-341`); las propiedades del script se registran como atributos para sliders de la consola en modo *Adjust* (`rgbmatrix.h:249-252`); tempo en Beats (`rgbmatrix.h:319-320`).
  - Existe el script `Stripes From Center` (`resources/rgbscripts/stripesfromcenter.js`). El resto de nombres de script que cito salen de QLC+ y van marcados «verificar».
- **Qué se leyó.** Las secciones de efectos, MAtricks, reparto, abanico, grupos y píxel se leyeron enteras. De los manuales de foco se leyeron las secciones de efectos, tablas de canales y opciones. De Mike Wood, las reseñas MAC TW1, VL3500, MegaPointe y el artículo de 2024. De la tesis de la UNAM, las pp. 54-58 y 89-93.
- **Qué no se leyó.** Ayrton Perseo, Robe BMFL y el manual de usuario de la GLP X4 Bar 20 no se leyeron: no se citan y figuran como tales en la sección 2.

---

## 1. Reglas

### R-MOV-01 · Las posiciones son paletas referenciadas, no valores sueltos
- **Regla:** cada posición del rig es una función propia que solo lleva pan/tilt (con sus fine) de los focos implicados. Los looks la referencian (Collection {posición, color, efecto}) en vez de copiar valores de pan/tilt en cada escena. Reenfocar se hace en un solo sitio.
- **Por qué:** si cambia el escenario o la sala, se actualiza la posición una vez y todos los looks quedan bien («you can update all recorded cues that need the change by updating the Focus Point once»).
- **Aplica a:** Scene | Paleta | Rig/patch
- **Contexto:** todos; crítico en giras y en bodas con montaje distinto cada vez.
- **Configurable:** no en la estructura; sí el conjunto de posiciones (ver R-MOV-02).
- **En OrchidLights:**
  - Una Scene que solo contiene Pan/Tilt/Pan fine/Tilt fine lleva la regla de piloto `role: position`.
  - Los looks son Collections {posición, color, EFX relativo}.
  - Linter: avisar si una escena de `role: look` contiene pan/tilt.
- **Fuente:** «ETC - Expression Express Moving Lights Programming Guide», p. 11 y p. 24; «MA Lighting - grandMA3 Recipes», p. 1645-1647 (recetas «useful for touring shows or when the changes are expected»); «Avolites - Titan Controlling Fixtures», p. 175 (*Palette References Maintained/Lost*).
- **Solidez:** alta.

### R-MOV-02 · Juego mínimo de posiciones para un rig de directo
- **Regla:** crea al menos estas posiciones, cada una solo de posición:
  - Home/Centro (pan/tilt 50 %, DMX 128/128).
  - Suelo.
  - Cantante/centro de escena.
  - Público/sala.
  - Arriba/techo (tilt hacia arriba con el pan «fanned center out so they are slightly spread»).
  - Abanico abierto (fan de pan desde el centro hacia fuera).
  - Abanico cruzado (el mismo fan con signo contrario).
- **Por qué:** las fuentes construyen los looks con pocas posiciones base sobre las que corren efectos relativos (R-EFX-02).
- **Aplica a:** Scene | Paleta | Piloto
- **Contexto:** todos. Energía (inferido): suelo y cantante en baja/media; público y abanico en media/alta; arriba y cruzado en alta.
- **Configurable:** lista de posiciones (por defecto las 7, rango 4-12) y su energía.
- **En OrchidLights:**
  - Generar las escenas desde el plano 3D: con `stage {x,y,z,rotation,invertTilt}` de cada foco, calcular el pan/tilt que apunta al blanco (centro de escena, cantante, público, techo).
  - Regla de piloto: `role: position, enter: phrase, hold {min: 8, max: 32}`, energía según la tabla de arriba.
- **Fuente:**
  - «ETC - Expression Express…», p. 24 (Home, Floor, Wall, Ceiling).
  - «ETC - Eos Family Effects Workbook», p. 31 (posición *Singer*) y p. 56 (fuegos artificiales: «Tilted up to the top of the proscenium; Pan fanned center out so they are slightly spread»).
  - «MA Lighting - grandMA3 Phasers», p. 1697 (preset *Center*, centro del proscenio).
  - «ETC High End - Hog 5 Selecting…», p. 204 (siete móviles al fondo apuntando hacia el público, con el pan en abanico).
  - «Avolites - Titan Controlling Fixtures», p. 152 (*Locate*: blanco abierto, posición central).
- **Solidez:** media. Las posiciones salen de las fuentes; «cruzado», «público» y la tabla de energía son inferidos.

### R-MOV-03 · Posiciones desde Home: primero tilt, luego pan, y nada de «flips»
- **Regla:**
  - Construye cada posición partiendo de Home: mueve primero el tilt en el sentido en que más viajará y después el pan.
  - Entre dos posiciones consecutivas del mismo foco, usa la solución pan/tilt de recorrido más corto. Con 540° de pan suele haber dos.
  - Avisa si un salto de pan supera 180° habiendo alternativa.
- **Por qué:** «it is best practice to Tilt fixtures first in the direction they will most often travel, then Pan them into position… will help to eliminate "flips"… Once a flip is programmed into a show, it can be very difficult to get it out again».
- **Aplica a:** Scene | Chaser | Paleta
- **Contexto:** todos.
- **Configurable:** umbral de salto de pan (por defecto 180°, rango 90-360°).
- **En OrchidLights:**
  - Linter sobre chasers y colecciones de posición: Δpan en grados = ΔDMX × rango_pan / 255 (o /65535 con fine).
  - Herramienta «Flip»: propone pan ± 180° con tilt espejo, dentro del rango del foco.
- **Fuente:** «ETC - Expression Express…», p. 24; «ETC High End - Hog 5 Selecting…», p. 188 (Flip «to ensure that the fixture takes the most direct route during a position change»); «Avolites - Titan Controlling Fixtures», p. 176.
- **Solidez:** alta.

### R-MOV-04 · La simetría se resuelve en el patch: invertir o intercambiar ejes
- **Regla:**
  - En focos colgados boca abajo, enfrentados o en alas opuestas, configura invertir pan, invertir tilt o intercambiar pan/tilt, de modo que el mismo valor produzca movimientos espejo.
  - No compenses a mano dentro de cada escena.
  - Si el patch ya invierte, el efecto no debe invertir otra vez (ver R-EFX-08).
- **Por qué:** es la forma rápida de tener efectos simétricos «without the need to reprogram cues».
- **Aplica a:** Rig/patch | EFX
- **Contexto:** todos; muy útil en dj-movil con controlador sencillo.
- **Configurable:** por foco `invertPan`, `invertTilt` y `swapPanTilt` (por defecto false).
- **En OrchidLights:** el plano ya tiene `invertTilt` y `rotation`; añadir `invertPan` y `swapPanTilt`. Para la salida DMX, la mejor aproximación es el modificador de canal invertido de QLC+ (comprobar soporte) o la opción de menú del propio foco.
- **Fuente:**
  - «ETC - Expression Express…», p. 4 (swap y flip; «such as when moving-mirror fixtures are hung head-to-head»).
  - «Claypaky - Sharpy Instruction Manual», p. 9 (Invert Pan, Invert Tilt, Swap Pan-Tilt).
  - «GLP - JDC1 Hybrid Strobe User Manual», p. 15-16 («Inverting tilt is a fast way of creating symmetrical effects in multiple fixtures»).
  - «UNAM - Cuautle…», p. 90 (invertir pan/tilt con un controlador simple para ambientar un escenario).
- **Solidez:** alta.

### R-MOV-05 · Abanico (fan): cómo se reparte un valor
- **Regla:**
  - Para abrir haces, abanica el pan alrededor de la base: el foco central no cambia y los extremos cambian lo máximo en sentidos opuestos. Valor_i = base + A·(2i/(n−1) − 1).
  - Usa al menos 4 focos; con número impar, el central queda fijo.
  - Deja margen en la base para que los extremos no lleguen a 0 % o 100 %.
- **Por qué:** «Fan mode needs to be used on at least 4 fixtures to give good effects. If you have an odd number of fixtures, the central fixture will not change». Y: «Make sure that you leave enough of the value range for the value to fan into».
- **Aplica a:** Scene | Paleta
- **Contexto:** todos.
- **Configurable:** amplitud de los extremos (por defecto ±30° con 5 focos, como el ejemplo −30/−15/0/+15/+30; rango 0-90°) y la curva (R-MOV-06).
- **En OrchidLights:** herramienta «abanico» que escribe escenas de posición a partir de un grupo ordenado (R-MOV-08).
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 176-177; «ETC High End - Hog 5 Selecting…», p. 204-205 (cinco focos al 30 % → 10/20/30/40/50); «Lightkey - Effects», p. 165.
- **Solidez:** alta.

### R-MOV-06 · Curva de abanico según el atributo
- **Regla:**
  - «Line» (extremos opuestos, centro fijo) para pan.
  - «Arrow», «pull middle», «pull ends» o «to center» (en V: extremos en el mismo sentido) para tilt, dimmer y color.
  - «Mirror» (dos mitades espejo) o «wings» (tres partes, la central fija) para simetrías.
  - Multi-parte para un pico en el centro, por ejemplo 10-20-30-40-50-40-30-20-10.
- **Por qué:** cada curva sirve a un atributo: «Line… most useful for pan»; «Arrow… useful for colour mixing, tilt and dimmer».
- **Aplica a:** Scene | Paleta
- **Contexto:** todos.
- **Configurable:** curva por atributo. Por defecto: pan = line, tilt = to-center, dimmer = pull-ends, color = arrow.
- **En OrchidLights:** modos de la herramienta de R-MOV-05.
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 177-181; «ETC High End - Hog 5 Selecting…», p. 205-206 (Fan Normal, From Start, From End, To Center; multi-parte).
- **Solidez:** alta.

### R-MOV-07 · Abanico o efecto de todo el rig, o dentro de cada grupo
- **Regla:** decide de forma explícita entre tres modos:
  - Todo el rig como uno solo («ignore groups»).
  - Cada grupo como un foco («group as fixture» / *buddying*).
  - Repetido dentro de cada grupo o truss («within group» / *segments*).
  
  Con tres trusses, «within group» da tres abanicos o efectos sincronizados aunque cada truss tenga distinto número de focos.
- **Por qué:** las fuentes lo explican con el caso de 12 focos en 3 grupos de 4, y con trusses desiguales («6 heads on the front truss, 5 on the mid and 4 on the rear… Using "Within Groups" will run the FX synchronously across each truss»).
- **Aplica a:** EFX | Scene | Rig/patch
- **Contexto:** todos.
- **Configurable:** modo de grupo. Por defecto «within group» si hay ≥ 2 trusses; «todo» con un solo truss.
- **En OrchidLights:** grupos por truss al patchear; el generador de fases (R-EFX-04) trabaja por segmento.
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 176-177; «ETC High End - Hog 5 Selecting…», p. 207-208; «ChamSys - MagicQ FX Engine», p. 109.
- **Solidez:** alta.

### R-MOV-08 · Grupos con orden físico y varias versiones del mismo grupo
- **Regla:**
  - Guarda los grupos en orden físico de izquierda a derecha, no por dirección DMX.
  - Crea variantes del mismo conjunto: centro→fuera, fuera→centro, impares, pares, aleatorio fijo y por truss.
  - El orden del grupo es el orden del efecto y del abanico.
- **Por qué:** «The order in which you select fixtures has significance when fanning and effects are applied». Y: «It's a good idea to create different groups of the same channel with different orders».
- **Aplica a:** Rig/patch | EFX | RGBMatrix
- **Contexto:** todos.
- **Configurable:** qué variantes se crean (por defecto las seis).
- **En OrchidLights:** al patchear, crear FixtureGroups automáticos desde el plano: «Móviles I→D», «Móviles centro→fuera», «Móviles impares», «Móviles pares» y «Móviles aleatorio (semilla)». En EFX, el orden de la lista de focos es el de propagación; en RGBMatrix, las posiciones del grid del grupo.
- **Fuente:**
  - «ETC High End - Hog 5 Selecting…», p. 185.
  - «Avolites - Titan Controlling Fixtures», p. 191-193 (el orden y el layout se guardan con el grupo).
  - «ETC - Eos Family Effects Workbook», p. 12.
  - «ChamSys - MagicQ LED and Pixel Mapping», p. 232 (*Auto Groups* desde el centro, desde los bordes…).
  - «Lightkey - Effects», p. 151-152.
- **Solidez:** alta.

### R-MOV-09 · Sub-selecciones 1-de-N para looks alternos
- **Regla:** para dos colores o dos posiciones alternas, usa impares/pares. Con 16 focos, «1 de 4» da cuatro subgrupos (1-5-9-13, 2-6-10-14…) que se programan uno a uno y luego se encadenan.
- **Por qué:** es la forma rápida de que un rig grande no haga lo mismo en todos los focos.
- **Aplica a:** Scene | Chaser
- **Contexto:** todos.
- **Configurable:** N (por defecto 2, rango 2-8).
- **En OrchidLights:** escenas «color A impares + color B pares»; un chaser de N pasos que recorre los subgrupos, en Beats con hold de 1 beat.
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 160 (16 focos, «1 in 4»); «MA Lighting - grandMA2 MAtricks», p. 1318 (OddID/EvenID); «ETC High End - Hog 5 Selecting…», p. 183.
- **Solidez:** alta.

### R-MOV-10 · Moverse a oscuras entre looks (mark / Move Before Bright)
- **Regla:**
  - Si entre dos looks un foco cambia de posición, color o gobo, y ese cambio no es el efecto en sí, se apaga donde está, se mueve con el dimmer a 0 y se vuelve a encender.
  - En un chaser son tres pasos: fade-out, «preset» a oscuras (moverse lo más rápido posible) y fade-in.
  - En saltos de posición en directo, cierra el dimmer o shutter mientras se mueve.
- **Por qué:** se trata de evitar que el público vea al foco «scrolling through colors and gobos as it fades out or swinging across the stage as it fades up».
- **Aplica a:** Chaser | Scene | Piloto
- **Contexto:** imprescindible en energía baja (baladas, bodas, corporativo). En energía alta el barrido visible puede ser parte del show; eso es cuestión de gusto (sección 4).
- **Configurable:** MBB activado o no (por defecto sí en energía baja y media) y el umbral de movimiento que lo dispara (por defecto 20° de pan/tilt).
- **En OrchidLights:**
  - Generador de chasers de posición con pasos de dimmer.
  - Propuesta para el piloto: al cambiar la capa `position` en energía baja, encadenar dimmer-out → posición → dimmer-in.
  - Linter: pasos consecutivos con Δposición > umbral y dimmer > 0.
- **Fuente:**
  - «ETC - Expression Express…», p. 26-27 (cues 1, 1.1 *fade out*, 1.9 *marking*, 2; MBB).
  - «ETC - Eos Family Effects Workbook», p. 20 (flyout: reset con «Move as fast as possible» con la luz apagada).
  - «Lightkey - Effects», p. 171 (camino *Points*, «often used together with the "Blackout during pan/tilt movement" feature»).
  - «Robe - MegaPointe User Manual», p. 20 (*Blackout while Pan/Tilt moving / Prisms moving*).
- **Solidez:** alta.

### R-MOV-11 · Tiempos separados por atributo en una transición
- **Regla:** en una transición, intensidad, movimiento y color llevan tiempos distintos. El ejemplo de la fuente:
  - Intensidad: 10 s.
  - Pan/tilt: 5 s, empezando a los 5 s (cuando la intensidad va por el 50 %).
  - Color: 2 s, empezando a los 10 s (al acabar el movimiento).
- **Por qué:** deja ver cada cambio por separado en lugar de una mezcla simultánea.
- **Aplica a:** Scene | Chaser | Piloto
- **Contexto:** todos; sobre todo en energía baja.
- **Configurable:** plantilla de tiempos relativos (por defecto la del ejemplo, escalada a la duración de la transición).
- **En OrchidLights:** QLC+ da un único fade por escena. Mejor aproximación: una Collection de escenas por categoría con distintos fadeIn, o una Sequence/Show con desfases.
- **Fuente:** «ETC - Expression Express…», p. 28 (*part cues*); «ETC High End - Hog 5 Effects», p. 312-313; «Avolites - Titan Controlling Fixtures», p. 184.
- **Solidez:** media.

### R-MOV-12 · Límite físico de velocidad de pan/tilt
- **Regla:** no pidas a un EFX ni a un chaser más velocidad angular de la que da el foco. Referencias medidas:
  - Spot/beam moderno (MegaPointe): 180° de pan en 1,75 s, 540° en 3,4 s; tilt 180° en 1,7 s.
  - Wash grande (MAC TW1): 180° de pan en 3,4 s, 540° en 7,6 s; tilt 242° en 4,1 s.
  
  Si la amplitud por la frecuencia supera ese límite, el foco solo «tiembla» alrededor de la base.
- **Por qué:** «If you set a moving head to execute 540 degrees of rotation in 1/4 of a second, it's probably not going to happen!… the fixture will move back and forth off its base position a very small amount».
- **Aplica a:** EFX | Chaser
- **Contexto:** todos; crítico en electrónica/club con BPM alto.
- **Configurable:** velocidad máxima por clase de foco. Por defecto 100°/s para beam/spot y 50°/s para wash grande; rango 20-300°/s. Mejor si sale del perfil.
- **En OrchidLights:** linter de EFX.
  - Velocidad requerida: v ≈ 2π·A/T en un círculo y ≈ 4·A/T en una línea, con A en grados (desde width y el rango de pan del perfil) y T = beats·60/BPM.
  - Comprobar contra el BPM máximo previsto (por defecto 140).
  - La fórmula es mía.
- **Fuente:** «Mike Wood - Automated Fixture Technical Reviews», reseña Robe MegaPointe (LSA nov. 2017), p. 130-131, y reseña Martin MAC TW1 (LSA ene. 2007, «Pan and tilt»); «Obsidian - ONYX FX», p. 428.
- **Solidez:** alta en las cifras medidas; baja en la fórmula y los valores por defecto (inferidos).

### R-MOV-13 · Papel de cada clase de foco
- **Regla:** asigna el papel por clase:
  - **Wash con aura** (MAC Aura XB: haz RGBW más un «Aura» de fondo RGB, con efectos sincronizados haz/aura): color sobre la banda y el público.
  - **Beam** (Sharpy, MegaPointe en modo beam): looks aéreos, abanicos y cruces, con humo.
  - **Spot/profile:** gobos y posiciones sobre personas, con campo plano.
  - **Barra de píxeles** (X4 Bar: tilt 0-210°, zoom 50-7°): píxel y tilt.
  - **Strobe híbrido** (JDC1: tubo blanco de 86° y placas RGB de 148°, cada uno en 12 segmentos): estrobo, blinder y lavado.
- **Por qué:** así lo describen los fabricantes, y el revisor matiza que en efectos aéreos «lumens are not a good measure… the beam sharpness and contrast are just as, if not more, important».
- **Aplica a:** Rig/patch | Piloto | EFX
- **Contexto:** todos.
- **Configurable:** clase por foco (por defecto, la que deduzca el perfil; editable).
- **En OrchidLights:** etiqueta de clase en el patch. Los generadores eligen forma y tamaño por clase: círculos amplios para wash, abanicos y prismas para beam, gobos para spot.
- **Fuente:**
  - «Martin - MAC Aura XB User Manual», p. 8.
  - «Robe - MegaPointe User Manual», p. 18 (*Beam application* y *Spot application*).
  - «Mike Wood…», MegaPointe, p. 130.
  - «GLP - JDC1…», p. 12.
  - «GLP - impression X4 Bar 10 and 20 Programming Guide», p. 6.
- **Solidez:** media.

### R-MOV-14 · Distancias y ojos: el haz no es inocuo
- **Regla:**
  - No enfoques un haz de descarga concentrado (Sharpy) sobre objetos a menos de 12 m (8 m con el filtro térmico).
  - Con wash LED, no iluminar superficies a menos de 1 m.
  - Los LED de grupo de riesgo 2 no se miran directamente: las posiciones «público» van por encima de las cabezas (inferido).
- **Por qué:** son indicaciones de seguridad de los fabricantes.
- **Aplica a:** Paleta | Scene | Rig/patch
- **Contexto:** todos; sobre todo dj-movil y bodas en salas pequeñas.
- **Configurable:** distancia mínima por clase de foco (por defecto la del fabricante); altura mínima del blanco «público» (por defecto 2,5 m, inferido).
- **En OrchidLights:** linter del plano: distancia entre el foco y el punto apuntado (por el pan/tilt calculado) contra la distancia mínima del perfil.
- **Fuente:** «Claypaky - Sharpy Instruction Manual», p. 21 («minimum allowed distance of 12 metres… with this kit… 8 metres»); «Martin - MAC Aura XB User Manual», p. 4 («Do not illuminate surfaces within 1 m»); «GLP - JDC1…», p. 7 (*Risk Group 2*).
- **Solidez:** alta en las cifras del fabricante; baja en la altura del público (inferida).

### R-MOV-15 · Los canales de servicio no van en escenas ni efectos
- **Regla:**
  - No escribas Reset, Lamp control, Function/Control ni cambios de modo en escenas, chasers o efectos; ponlos solo como botones de mantenimiento protegidos.
  - El oscuro se hace con dimmer/shutter, nunca apagando la lámpara.
- **Por qué:**
  - La lámpara de descarga «would still be running inside the lamp house behind a blackout shutter».
  - Reencender o resetear cuesta mucho: una inicialización tarda 39-45 s (TW1) o 57 s (MegaPointe).
  - Los canales especiales cambian la configuración del foco.
- **Aplica a:** Scene | Chaser | Consola | Rig/patch
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** linter que marca canales de grupo Maintenance/Reset/Lamp/Control en funciones; botón de consola «Servicio» con confirmación.
- **Fuente:**
  - «Claypaky - Sharpy Instruction Manual», p. 9 (opción *Lamp Dmx*) y p. 23 (canales Function, Reset y Lamp Control; «before switching the projector OFF check that all the projector Channels have been excluded»).
  - «Mike Wood…», artículo de julio 2024, p. 63; MegaPointe, p. 131; MAC TW1, «Homing/initialization time».
  - «GLP - impression X4 Bar… Programming Guide», p. 8 (canal *Special* con mantener 3 s para cambiar modos y resets).
- **Solidez:** media. La práctica es inferida a partir de los manuales.

### R-MOV-16 · Locate y prueba del rig
- **Regla:**
  - Cada foco tiene un *Locate*: blanco abierto, pan/tilt al 50 %.
  - Hay una prueba de color: cian, magenta y amarillo (o R, G, B) por separado, en salto, todos a la vez, ciclo de 3 s.
  - Ambos van en una página de servicio para comprobar el rig antes del show.
- **Por qué:** comprobar el rig antes del show sin tener que programar nada.
- **Aplica a:** Scene | Chaser | Consola
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** plantilla «Prueba»: Scene Locate más un Chaser de 3 pasos (fade 0, hold 1 s).
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 152 y 168 («Locate sets 50/50 position»); «Claypaky - Sharpy…», p. 5 (*Home* = Pan 128 / Tilt 128); «ETC - Eos Family Effects Workbook», p. 58 (*CMY check*: cycle time 3, grouping 1).
- **Solidez:** alta.

### R-MOV-17 · Categorías separadas y código de color en la consola
- **Regla:**
  - Separa las funciones por categoría (intensidad, posición, color, gobo, beam, efectos).
  - Colorea los botones de forma constante: intensidad naranja, posición verde, beam azul, color gris o el propio color que ponen.
  - Pon en la consola una zona de control con los faders globales de efectos (R-EFX-24).
- **Por qué:** el operador encuentra las cosas por color, también a oscuras.
- **Aplica a:** Consola | Paleta
- **Contexto:** todos.
- **Configurable:** colores por categoría (por defecto los de la fuente).
- **En OrchidLights:** frames por capa (look/color/posición/acento) con fondo de color; los botones de paleta llevan su color como fondo.
- **Fuente:** «Avolites - Titan Controlling Fixtures», p. 174 (IPCGBES-FX); «ETC - Expression Express…», p. 5; «ETC - Eos Family Effects Workbook», p. 39-42 (*magic sheet*: «orange… intensity palettes», «green… focus palettes», «blue… beam palettes», color gris; sección *Control*).
- **Solidez:** media.

### R-EFX-01 · Efectos de posición lentos respecto al tempo
- **Regla:**
  - En EFX de pan/tilt, usa ciclos largos: por defecto un ciclo de ≤ 20 BPM (≥ 3 s). A 120-128 BPM eso es 1 vuelta cada 2 compases (8 tiempos).
  - Reserva los ciclos de 1 compás para movimientos pequeños en energía alta, y nunca uno de posición por debajo de 2 tiempos.
  - Intensidad y color en LED sí pueden ir a ×2 o ×4.
- **Por qué:** «For phasers that use position values, it is recommended to use a slower speed than the default of 60 BPM, such as 20 BPM. Otherwise, the fixtures may not be able to move properly».
- **Aplica a:** EFX | Piloto
- **Contexto:** todos. Por energía (inferido): baja 4-8 compases por ciclo, media 2, alta 1-2.
- **Configurable:** compases por ciclo según energía (por defecto los de arriba); mínimo absoluto de 2 tiempos.
- **En OrchidLights:** EFX con tempo en Beats y duración por defecto de 8 beats. Regla de piloto `speed: 0.5 | 1 | 2` según energía; el piloto no aplica `speed: 4` a un EFX de modo Position.
- **Fuente:** «MA Lighting - grandMA3 Phasers», p. 1691; «Obsidian - ONYX FX», p. 432 (tilt a 12 BPM) y p. 428 (multiplicador para color e intensidad LED); «ETC - Eos Family Effects Workbook», p. 36 (relativo por defecto, 5 s) y p. 59 (*searchlight*, 10 s).
- **Solidez:** alta en el umbral de 20 BPM; media en la tabla por energía (inferida).

### R-EFX-02 · Movimientos relativos encima de una posición
- **Regla:** círculo, ocho y ondas de pan/tilt se construyen como EFX relativos (sin posición propia) y se combinan con una escena de posición. Así el mismo círculo sirve para el cantante, el público o el techo. Los absolutos, solo cuando la forma deba ir a un sitio concreto del escenario.
- **Por qué:** «Combining relative phasers with separate absolute presets provides greater flexibility for creating dynamic looks». Y: «Relative values are mainly used in pan and tilt».
- **Aplica a:** EFX | Paleta | Piloto
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** EFX `isRelative = true` (`efx.h:348-360`) en la capa `look` del piloto; la escena de posición, en la capa `position`.
- **Fuente:**
  - «MA Lighting - grandMA3 Phasers», p. 1695-1697.
  - «MA Lighting - grandMA2 Effects», p. 1346.
  - «Lightkey - Effects», p. 165 y 167 («One cue defines "absolute" positions… the other adds a relative effect "on top"»).
  - «ETC - Eos Family Effects Workbook», p. 31 (círculo alrededor del cantante).
  - «ChamSys - MagicQ FX Engine», p. 99.
- **Solidez:** alta.

### R-EFX-03 · Base centrada para efectos que usan todo el rango
- **Regla:**
  - En un efecto de posición absoluto, la base va al centro: pan/tilt 128, offset 127.
  - En un chase de dimmer 0-100 % o un arco iris que suma sobre la base, la base va al 50 % (CMY/RGB al 50 %).
- **Por qué:** «to run a 0% to 100% dimmer chase on HTP channels the channels should be set to 50% intensity»; «When using a Rainbow colour shape, to get the full range of colours you need to set the CMY or RGB attributes to 50%».
- **Aplica a:** EFX | Scene
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** EFX `xOffset`/`yOffset` = 127 (`efx.h:372-398`) para la forma centrada.
- **Fuente:** «ChamSys - MagicQ FX Engine», p. 99; «ETC High End - Hog 5 Effects», p. 308; «Avolites - Titan Shapes and Effects», p. 227; «ETC - Eos Family Effects Workbook», p. 22-23.
- **Solidez:** alta.

### R-EFX-04 · Repartir el efecto entre focos (fase uniforme por defecto)
- **Regla:**
  - En n focos, el efecto se reparte por defecto de forma uniforme: fase_i = i·360/n, es decir, de 0 a 360·(n−1)/n. Nunca de 0 a 360: el primero y el último coincidirían.
  - Todos a la vez (fase 0) solo como recurso de impacto.
- **Por qué:** «it's not very exciting to have all of the fixtures run the FX at the same exact time»; «By default the spread is even (100%)»; «values 0 and 360 Degrees are the same».
- **Aplica a:** EFX | RGBMatrix | Chaser
- **Contexto:** todos.
- **Configurable:** spread total (por defecto 360°, rango 0-720°).
- **En OrchidLights:**
  - EFX en propagación `Asymmetric`, que reparte sola, o `StartOffset` por foco = round(i·360/n) (`efxfixture.h:97-101`).
  - `Serial`, en la que cada foco arranca tras un retardo (`efx.h:541-546`), para una «ola que pasa».
- **Fuente:**
  - «ChamSys - MagicQ FX Engine», p. 99 y 100 (12 cabezas: 0 %, 8 %, 16 %… 91 %).
  - «ETC High End - Hog 5 Effects», p. 306 (6 focos: 0, 60… 300) y p. 310.
  - «MA Lighting - grandMA3 Phasers», p. 1689 y 1693 («0 Thru 360»).
  - «Obsidian - ONYX FX», p. 432.
- **Solidez:** alta.

### R-EFX-05 · Fase parcial = ola; fase que se repite = patrón
- **Regla:** con un spread menor de 360° (por ejemplo 90° a lo largo del rig) los vecinos van casi juntos y se ve una ola. Con 180° por foco el patrón se repite cada 2 focos; con 90°, cada 4; con 60°, cada 6.
- **Por qué:** «180 degrees repeats every 2 fixtures, 90 degrees repeats every 4 fixtures, 60 degrees repeats every 6 fixtures».
- **Aplica a:** EFX | RGBMatrix
- **Contexto:** todos.
- **Configurable:** el desfase entre focos, o su equivalente «repetir cada k focos».
- **En OrchidLights:** `StartOffset`_i = i·Δ, con Δ = desfase entre vecinos.
- **Fuente:** «Avolites - Titan Shapes and Effects», p. 228-230 (Spread 12 = 30°, Spread 6 = 60°, Spread 2 = 180°); «MA Lighting - grandMA3 Phasers», p. 1669 (desfase de 0 a 90°); «ChamSys - MagicQ FX Engine», p. 99.
- **Solidez:** alta.

### R-EFX-06 · Repetir el ciclo cada k focos (grupos/partes)
- **Regla:** con 8-16 cabezas, repite el ciclo cada k focos en vez de repartirlo por todo el rig: el foco i y el i+k hacen lo mismo. Con k = 2 es alterno: 12 focos con partes de 2 quedan en 0/50/0/50 %.
- **Por qué:** en un rig grande, el reparto en todo el rig se lee como ruido; el patrón repetido se lee como diseño. Las fuentes lo llaman *Parts*, *Groups*, *Every 4*, «cars».
- **Aplica a:** EFX | RGBMatrix
- **Contexto:** todos; energía media y alta.
- **Configurable:** k. Por defecto 1 (todo el rig) en posición, 2 en color alterno; rango 1-8.
- **En OrchidLights:** `StartOffset`_i = (i mod k)·360/k.
- **Fuente:**
  - «ChamSys - MagicQ FX Engine», p. 100-102 (tabla *FX Parts = 2's*).
  - «MA Lighting - grandMA2 Effects», p. 1360.
  - «MA Lighting - grandMA3 MAtricks and Shuffle», p. 1486.
  - «ETC - Eos Family Effects Workbook», p. 23-24.
  - «Lightkey - Effects», p. 152 (*Repeat*: 1/2/3/1/2/3).
  - «Obsidian - ONYX FX», p. 436.
- **Solidez:** alta.

### R-EFX-07 · Bloques: vecinos con la misma fase
- **Regla:** para que el efecto se lea en un rig grande, agrupa vecinos en bloques de b (2-3) que se mueven juntos. Por ejemplo, 12 cabezas en segmentos de 3 forman cuatro bloques a 0/25/50/75 %.
- **Por qué:** «Fixtures next to each other execute the same phase»; el bloque se ve como una unidad más grande y legible.
- **Aplica a:** EFX | RGBMatrix | Chaser
- **Contexto:** todos; especialmente rigs de ≥ 12 focos.
- **Configurable:** b (por defecto 1; rango 1-4).
- **En OrchidLights:** `StartOffset`_i = floor(i/b)·360/ceil(n/b).
- **Fuente:**
  - «ChamSys - MagicQ FX Engine», p. 100-101 (tablas *FX Segments*).
  - «MA Lighting - grandMA2 Effects», p. 1360.
  - «MA Lighting - grandMA3 MAtricks and Shuffle», p. 1482-1483.
  - «ETC High End - Hog 5 Selecting…», p. 208 (*buddying*).
  - «Lightkey - Effects», p. 152 (*Grouping*).
  - «Obsidian - ONYX FX», p. 436 (*Block of 2*).
- **Solidez:** alta.

### R-EFX-08 · Alas y espejo desde el centro
- **Regla:**
  - En movimientos de varias cabezas, haz el efecto simétrico: dos alas espejo, con el ala derecha invertida en pan y la misma fase que su pareja izquierda, de modo que los haces se junten y se separen a la vez.
  - Con número impar, el central no hace pan (solo tilt).
  - Si el ala derecha ya está invertida en el patch (R-MOV-04), no la inviertas también en el efecto.
- **Por qué:** «In Pan effects which consist of 2 wings, one of the wings is inverted. Hence, fixtures run towards each other». Y la simetría sirve para «Quickly create symmetrical objects» y «Keep a symmetrical impression with an odd fixture selection».
- **Aplica a:** EFX
- **Contexto:** todos; por defecto activado en ≥ 4 focos.
- **Configurable:** simetría activada o no (por defecto sí).
- **En OrchidLights:** mejor aproximación:
  - Fase por distancia al centro (R-EFX-09).
  - `Direction = Backward` por foco en el ala derecha (`efxfixture.h:91-95`): un círculo en sentido contrario es su espejo.
  - En líneas de pan, `StartOffset` +180° en el ala derecha.
- **Fuente:**
  - «MA Lighting - grandMA2 Effects», p. 1361.
  - «MA Lighting - grandMA2 MAtricks», p. 1333-1334.
  - «MA Lighting - grandMA3 MAtricks and Shuffle», p. 1493-1496 (*Transform Mirror*; «the edge fixture in the center will only tilt but not pan»).
  - «Lightkey - Effects», p. 165 (−30/−15/0/+15/+30).
  - «ChamSys - MagicQ FX Engine», p. 104 («This ensures a simple mirror of movement FX such as circles»).
- **Solidez:** alta.

### R-EFX-09 · Del centro hacia fuera y de fuera hacia el centro
- **Regla:** para olas que nacen en el cantante o en el centro del escenario, la fase se ordena por distancia al centro: cada pareja de focos simétricos lleva la misma fase.
- **Por qué:** «Centre In and Centre Out split the heads, pairing the outside ones»; una ola de intensidad «moves from outside to in».
- **Aplica a:** EFX | RGBMatrix | Chaser
- **Contexto:** todos; muy útil en drops y en entradas de artista.
- **Configurable:** sentido (por defecto centro→fuera).
- **En OrchidLights:** `StartOffset`_i = |i − (n−1)/2|·Δ, o un grupo «centro→fuera» (R-MOV-08); en RGBMatrix, scripts «… From Center».
- **Fuente:** «Lightkey - Effects», p. 152 (*From Center* / *To Center*); «ChamSys - MagicQ FX Engine», p. 102; «ETC - Eos Family Effects Workbook», p. 12 (*Mirror In / Mirror Out*); «Obsidian - ONYX FX», p. 435 (*Mirror per 2*).
- **Solidez:** alta.

### R-EFX-10 · Aleatorio, pero repetible
- **Regla:** para chispas, destellos y patrones aleatorios, usa un orden aleatorio guardado con semilla, que se repite igual cada vez. El aleatorio que cambia en cada arranque, solo en efectos de ambiente.
- **Por qué:** «the same shuffle value will result in the same shuffled selection order» frente al de MagicQ, cuyo orden aleatorio «will change each time the Cue is loaded». Un look que cambia solo al recargar no se puede ensayar.
- **Aplica a:** EFX | RGBMatrix | Chaser
- **Contexto:** todos.
- **Configurable:** semilla, y fijo o variable (por defecto fijo).
- **En OrchidLights:** grupo «aleatorio (semilla N)» y su orden en la lista de focos de la EFX; en Chaser, el orden `random` cambia en cada vuelta (aceptable para ambiente).
- **Fuente:** «MA Lighting - grandMA3 MAtricks and Shuffle», p. 1480; «Lightkey - Effects», p. 151 (*Random (Fixed)* / *Random (Variable)*); «ChamSys - MagicQ FX Engine», p. 102; «ETC High End - Hog 5 Selecting…», p. 185; «Avolites - Titan Controlling Fixtures», p. 196.
- **Solidez:** media-alta.

### R-EFX-11 · Velocidad en tiempos y multiplicadores, no en segundos
- **Regla:**
  - La velocidad de efectos y chasers va en tiempos por ciclo y se cambia con multiplicadores ×¼, ×½, ×1, ×2 y ×4 sobre el tempo maestro (tap).
  - Los ciclos son de 1, 2, 4, 8 o 16 tiempos, para que el bucle cierre en compás.
- **Por qué:** «an effect with a beat multiplier of ÷2 repeats twice during each beat»; «[Beats=4] will make the shape run at quarter of the speed. This is really useful to synchronise different types of shapes»; «a phaser with a measure of 4 beats and a speed of 120 BPM will repeat every 2 seconds».
- **Aplica a:** EFX | Chaser | RGBMatrix | Piloto
- **Contexto:** todos los de música (no teatro).
- **Configurable:** multiplicadores permitidos (por defecto ¼-4, como el piloto).
- **En OrchidLights:** tempo en Beats en EFX, Chaser y RGBMatrix; regla de piloto `speed`. Linter (inferido): avisar de ciclos de 3, 5 o 6 tiempos salvo que se marquen como intencionados.
- **Fuente:**
  - «Lightkey - Effects», p. 150.
  - «Avolites - Titan Shapes and Effects», p. 230.
  - «ETC High End - Hog 5 Effects», p. 305 (*Beats*).
  - «MA Lighting - grandMA3 Phasers», p. 1669.
  - «MA Lighting - grandMA2 Effects», p. 1353 (*Rate 1* = 60 BPM).
  - «ETC - Eos Family Effects Workbook», p. 49 (*Learn BPM*: promedio de los tres últimos golpes).
- **Solidez:** alta.

### R-EFX-12 · Bucle de un foco por tiempo que cierra en compás
- **Regla:** en un chase que recorre n focos y debe cerrar en compás, iguala el número de tiempos del bucle al número de pasos (un foco por tiempo). Usa n de 4, 8 o 16, o agrupa en bloques (R-EFX-07) para llegar a esas cifras.
- **Por qué:** la medida adaptativa existe para eso: con 10 focos, «the measure is set to 10. This can be used to synchronize the phaser to a beat».
- **Aplica a:** Chaser | RGBMatrix | EFX
- **Contexto:** electrónica/club, pop y rock en energía media y alta.
- **Configurable:** pasos por bucle (por defecto el número de focos redondeado a 4, 8 o 16).
- **En OrchidLights:** Chaser en Beats con hold de 1 beat y n pasos; RGBMatrix con tempo en Beats.
- **Fuente:** «MA Lighting - grandMA3 Recipes», p. 1652 (*Adaptive Measure*); «Avolites - Titan Shapes and Effects», p. 235 (*Beats per Cycle = Key Frame*) y p. 230 (*Match to Spread*).
- **Solidez:** media. El mecanismo es de la fuente; elegir 4, 8 o 16 es inferido.

### R-EFX-13 · Sincronizar intensidad y movimiento
- **Regla:** si un efecto de intensidad y uno de movimiento van en los mismos focos, relaciónalos de una de estas formas:
  - Intensidad a la mitad de velocidad que el movimiento: se enciende una vuelta y se apaga la siguiente.
  - Misma medida: cada foco está encendido una vuelta completa.
  - Apagado en el tramo de retorno, para «moverse a oscuras» (*tilt-dim*).
- **Por qué:** «the effect on the intensity parameter would need to be half of the rate on the position parameters»; «make each fixture turn on for a full cycle of the movement shape»; «TiltDim type effects… where the heads move in the dark».
- **Aplica a:** EFX
- **Contexto:** todos.
- **Configurable:** relación de velocidades (por defecto 1:1 con `DimmerControl`).
- **En OrchidLights:** `DimmerControl` de la EFX (`efx.h:159-172`), en la que el dimmer sigue el ciclo con el desfase de cada foco; o una segunda EFX en modo Dimmer (`efxfixture.h:57-62`) con el doble de duración.
- **Fuente:**
  - «ETC High End - Hog 5 Effects», p. 305.
  - «Avolites - Titan Shapes and Effects», p. 230.
  - «ChamSys - MagicQ FX Engine», p. 108.
  - «Obsidian - ONYX FX», p. 447 (*Can Can*: tilt y color enlazados con la misma velocidad, *wave per 3*).
- **Solidez:** alta.

### R-EFX-14 · Forma según la intención
- **Regla:**
  - Círculo o ballyhoo: seno en pan y tilt con 90° de desfase; cambiar el tamaño de uno de los dos da una elipse.
  - Onda de pan: barrido, «make the lights look like they are scanning».
  - Onda de tilt.
  - Ocho o bally.
  - Cuadrado: diente de sierra en pan y tilt.
  - Can-can: escalón en pan y seno en tilt.
  - Fly-in: escalón en pan y rampa en tilt.
  - Reflector de búsqueda: círculo comprimido en tilt, ciclo de 10 s, escala 20.
  - Un círculo hecho a mano no debe cruzar la horizontal: si la cruza, «the circle becomes a figure 8».
- **Por qué:** son las recetas estándar de las fuentes.
- **Aplica a:** EFX
- **Contexto:** todos. Círculos pequeños en energía baja; onda de pan, ocho y abanicos en media y alta.
- **Configurable:** biblioteca de formas.
- **En OrchidLights:**
  - Equivalencias: `Circle`; `Eight`; `Line` con height 0 para la onda de pan; `Line` con `rotation 90` para la de tilt; `Square`/`SquareTrue`; `Diamond`; `Leaf`; `Lissajous` (freq X 1, Y 2 ≈ ocho; `efx.h:404-478`).
  - Can-can y fly-in no tienen forma directa: se aproximan con un chaser de escenas o con `Line` en tilt y `DimmerControl` (aproximación).
- **Fuente:** «ETC High End - Hog 5 Effects», p. 305-306; «ETC - Eos Family Effects Workbook», p. 30, 38 y 59; «MA Lighting - grandMA3 Phasers», p. 1692.
- **Solidez:** media. Las recetas son de manual; la correspondencia con QLC+ es aproximada.

### R-EFX-15 · Tamaño moderado, y recortado en los focos de los bordes
- **Regla:**
  - Empieza pequeño: escala relativa 10-25 sobre 100 para un círculo alrededor de una persona y ~40 para barridos laterales.
  - Reduce el tamaño solo de los focos que se salen (proscenio, público, techo) en lugar de achicar todo el efecto.
- **Por qué:** en la fuente, en vez de reducir la escala de todos los canales («that would make for a very small effect»), «just make the scale on the two downstage lights smaller, so they don't go onto the proscenium front».
- **Aplica a:** EFX
- **Contexto:** todos. Más amplio en alta energía (inferido).
- **Configurable:** tamaño máximo por zona. Por defecto ±25 % del recorrido de pan en energía baja y media y ±40 % en alta (inferido).
- **En OrchidLights:** `width`/`height` de la EFX (0-255; `efx.h:251-281`). QLC+ aplica el mismo tamaño a todos los focos, así que los de los bordes van en otra EFX con menos width (aproximación).
- **Fuente:** «ETC - Eos Family Effects Workbook», p. 22 (escala por defecto 25), p. 31 (escala 10 alrededor del cantante), p. 49 (tamaño 40 y ajuste por canal) y p. 59 (escala 20).
- **Solidez:** media.

### R-EFX-16 · Cómo entran y salen los efectos
- **Regla:**
  - Los movimientos entran creciendo desde tamaño 0 (*fade by size*) en el tiempo del cue o de la función, y salen encogiendo.
  - Usa «parar y quedarse» (*stop & hold*) si el look siguiente parte de donde quedaron.
  - Para una sola pasada (una ola única), usa una sola vuelta (N-shot).
- **Por qué:** el efecto aparece y desaparece sin salto; y «Want a one-time ripple across the stage. Do 1 cycle».
- **Aplica a:** EFX | RGBMatrix | Piloto
- **Contexto:** todos.
- **Configurable:** modo de entrada: tamaño, velocidad o ambos (por defecto tamaño); modo de salida (por defecto encoger).
- **En OrchidLights:** `fadeIn`/`fadeOut` de la EFX (comprobar si escalan tamaño o intensidad) y `runOrder` SingleShot.
- **Fuente:**
  - «ETC - Eos Family Effects Workbook», p. 7-8 y 32-33 (*Fade by Size*, *Fade by Rate*, *Stop and Hold*, *Stop and Fade*).
  - «ETC High End - Hog 5 Effects», p. 307 (*N Shot*).
  - «MA Lighting - grandMA3 Recipes», p. 1651 (*NShot*).
  - «ChamSys - MagicQ FX Engine», p. 106 (*one shot*).
  - «Avolites - Titan Shapes and Effects», p. 230-231 (*Cycles*).
- **Solidez:** media.

### R-EFX-17 · Arrancar sincronizados
- **Regla:** los efectos que deben verse coordinados (posición más color, o varios grupos) arrancan juntos y reiniciados (*sync/restart*), para que el look sea igual cada vez que se dispara.
- **Por qué:** «using the global sync option for all effects in a show will ensure that the effects in the show will always look the same no matter how or when its cues / scenes are played back».
- **Aplica a:** EFX | Chaser | Piloto
- **Contexto:** todos.
- **Configurable:** sync activado o no (por defecto sí).
- **En OrchidLights:** una Collection arranca juntos los EFX, Chasers y Matrices de un look. Propuesta: el piloto reinicia la fase al entrar en frase.
- **Fuente:** «MA Lighting - grandMA2 Effects», p. 1368 (*Sync Effects*); «ETC High End - Hog 5 Effects», p. 308; «MA Lighting - grandMA3 Phasers», p. 1671; «Avolites - Titan Shapes and Effects», p. 230 (*Restart Shapes*).
- **Solidez:** alta.

### R-EFX-18 · Color: saltar entre saturados, fundir solo entre vecinos
- **Regla:** entre colores saturados lejanos (rojo → azul), usa corte (fade 0) y permanencia: el fundido pasa por mezclas intermedias que «no estaban» en la paleta. Funde solo entre colores próximos o en ambientes lentos.
- **Por qué:** «This effect has a lot of pink in it for something that should just be red, white, and blue! Let's make it snap». Y: «running a red flick over a green base without mixing the red and green to get yellow».
- **Aplica a:** Chaser | Paleta | RGBMatrix
- **Contexto:** media y alta, corte; baja, fundido largo (≥ 1 s, inferido).
- **Configurable:** fade de color según energía (por defecto 0 en media y alta, 1-4 s en baja).
- **En OrchidLights:** chaser de escenas de color con fadeIn 0 y hold en Beats; botón `override` de paleta para el corte en directo.
- **Fuente:** «ETC - Eos Family Effects Workbook», p. 15; «ChamSys - MagicQ FX Engine», p. 108 (*colour flicks*).
- **Solidez:** alta.

### R-EFX-19 · Arco iris y persecuciones de color repartidas
- **Regla:**
  - Un arco iris se reparte con fase de 360° sobre los focos.
  - Si se hace con dos canales de color, van con 180° entre ellos para recorrer toda la gama.
  - En focos de rueda, usa la rotación continua de la rueda o medios colores, no fundidos.
- **Por qué:** «To spread the rainbow across the selected fixtures, adjust the Phase… 360»; el arco iris del phaser pide mezcla («not color wheels with static colors»). Y con cian y magenta, sin desfase, «both shapes would reach full at the same time».
- **Aplica a:** RGBMatrix | EFX | Chaser
- **Contexto:** pop, electrónica y fiestas (media y alta). En bodas, solo lento.
- **Configurable:** fase (por defecto 360°).
- **En OrchidLights:** RGBMatrix (script Gradient o Plasma, verificar nombres) o EFX en modo RGB (`efxfixture.h:57-62`) con `StartOffset` repartido.
- **Fuente:** «MA Lighting - grandMA3 Phasers», p. 1699-1700; «Avolites - Titan Shapes and Effects», p. 230; «Robe - MegaPointe User Manual», p. 17 («Rainbow effect»); «Claypaky - Sharpy…», p. 24 (medios colores en la rueda).
- **Solidez:** alta.

### R-EFX-20 · Golpe de color sobre lo que haya
- **Regla:**
  - Para tocar en directo, ten un efecto que salta entre un color fijo (por ejemplo rojo) y el color actual: ciclo de 0,5 s, tiempo 0, permanencia de 0,25 s cada uno.
  - Variante: dos colores con ancho variable, que reparte el tiempo entre ambos.
- **Por qué:** funciona «on top of any color, including gradients».
- **Aplica a:** Paleta | Chaser | Consola | Piloto
- **Contexto:** pop, rock y electrónica en energía media y alta.
- **Configurable:** color del golpe y ciclo (por defecto 2 tiempos).
- **En OrchidLights:** botón de paleta en `override` con acción flash, o un chaser de 2 pasos (color y fondo) en Beats con hold de ½ beat. Regla de piloto `role: color` o `accent`, `enter: bar`.
- **Fuente:** «ETC - Eos Family Effects Workbook», p. 17 (ejercicio 406); «ChamSys - MagicQ FX Engine», p. 107 (*2col*: «Change the width parameter to vary the proportion of time spent on yellow and magenta»).
- **Solidez:** media.

### R-EFX-21 · Chases de intensidad: cuatro formas y un ancho
- **Regla:**
  - Ten cuatro formas de intensidad: onda/seno, escalón (corte), rampa (sube fundiendo, baja en corte) y pulso (sube en corte, baja fundiendo).
  - Controla el ancho: 20 % significa encendido el 20 % del ciclo.
  - Combínalas con agrupaciones: reparto, 1, 2, 3 o 4, 8 y aleatorio.
- **Por qué:** es la biblioteca que la fuente propone llevar a cualquier rig («These four basic forms can be applied to any parameter!»).
- **Aplica a:** RGBMatrix | EFX | Chaser
- **Contexto:** todos. Onda en baja; escalón y pulso en alta.
- **Configurable:** ancho (por defecto 50 %, rango 10-90 %) y agrupación.
- **En OrchidLights:** RGBMatrix con `ControlMode Dimmer` (`rgbmatrix.h:347-356`), EFX en modo Dimmer, o Chaser en Beats con fadeIn y fadeOut según la forma.
- **Fuente:**
  - «ETC - Eos Family Effects Workbook», p. 36-38 y 41.
  - «MA Lighting - grandMA2 Effects», p. 1358 (*Pwm*, ancho 20 %).
  - «ChamSys - MagicQ FX Engine», p. 104 (*Width*).
  - «Obsidian - ONYX FX», p. 435-436 (barridos: swing 200 %, speed 40 % = 50 BPM, wave 12).
- **Solidez:** alta.

### R-EFX-22 · Parpadeo, vela y fuego
- **Regla:**
  - *Flicker*: velocidad aleatoria del 50 al 200 %, ciclo de 1-2 s y escala pequeña (10).
  - En fuego, además de la intensidad, varía el verde (RGB) o el magenta (CMY).
  - En móviles, gobo de fuego girando lento con frost.
- **Por qué:** «quickly adjusting the green parameter will allow the fixture to flicker to different hues of red, orange, and yellow»; el *random rate* «is great for flickers».
- **Aplica a:** RGBMatrix | EFX | Scene
- **Contexto:** boda, corporativo y teatro; energía baja.
- **Configurable:** rango aleatorio y escala.
- **En OrchidLights:** QLC+ no tiene *random rate*. Aproximación: script de ruido lento de RGBMatrix (`Noise` o `Plasma`, verificar) en ámbar y naranja, más una escena de gobo con rotación lenta.
- **Fuente:** «ETC - Eos Family Effects Workbook», p. 7, 27-30 y 54-55 (vela: *random rate* 50>200, ciclo 2, escala 10, parámetros Red/Green/Amber); «ChamSys - MagicQ FX Engine», p. 105 (*flicker* para fuego, velas y rayos).
- **Solidez:** media.

### R-EFX-23 · Ambientes lentos: agua, olas, latido
- **Regla:**
  - Agua: color entre varios azules, ciclo de 15 s, orden aleatorio.
  - Olas: onda de intensidad, ciclo de 8 s, entrada en cascada.
  - Reflejos: gobo de ondas más rueda de animación girando lento, impares en un sentido y pares en el contrario, desenfocado.
  - Latido: ciclo de 1 s, todos juntos, escala 25 sobre la intensidad actual.
- **Por qué:** son las soluciones que da la fuente a estos encargos; los ciclos largos se leen como ambiente y no como efecto.
- **Aplica a:** RGBMatrix | EFX | Scene
- **Contexto:** boda, corporativo y teatro; energía baja.
- **Configurable:** ciclo (por defecto el de la fuente).
- **En OrchidLights:** RGBMatrix de duración larga; EFX en modo Dimmer; escenas de beam con la rotación de gobo invertida entre impares y pares.
- **Fuente:** «ETC - Eos Family Effects Workbook», p. 57 (agua y olas) y p. 58 (latido).
- **Solidez:** media.

### R-EFX-24 · Faders de tamaño y velocidad para tocar en directo
- **Regla:** cada familia de efectos (intensidad, posición, color, beam) tiene en la consola:
  - Un fader de tamaño y otro de velocidad, de 0 a 400 % con el 100 % en lo programado.
  - Un botón de congelar.
  - Un «soltar» que los devuelve a su sitio.
  
  Si un playback lleva un efecto, su fader puede gobernar el tamaño.
- **Por qué:** «This is great for busking to music or altering effects on the fly. Filtering to different parameters gives you finer control»; «The master of an effect executor affects the size of an effect».
- **Aplica a:** Consola | EFX | RGBMatrix
- **Contexto:** todos los de directo.
- **Configurable:** rango (por defecto 0-400 %) y qué familias tienen fader.
- **En OrchidLights:** sliders de consola en modo *Adjust* sobre Width, Height y Rotation de la EFX (`efx.h:87-96`) y sobre las propiedades de script de RGBMatrix (`rgbmatrix.h:249-252`); SpeedDial para el tempo.
- **Fuente:**
  - «ETC - Eos Family Effects Workbook», p. 43-47.
  - «MA Lighting - grandMA2 Effects», p. 1385.
  - «Avolites - Titan Shapes and Effects», p. 231 (masters de tamaño y velocidad).
  - «Avolites - Titan Pixel Mapper y ejemplos», p. 251.
  - «Obsidian - ONYX FX», p. 439 (velocidad en una lista *Override*).
- **Solidez:** alta.

### R-EFX-25 · Un botón para parar o congelar los efectos
- **Regla:**
  - Ten un botón que para o congela los efectos de un grupo o atributo sin tocar el resto, para cerrar canciones con el look quieto.
  - Una posición fija con prioridad, o un efecto de tamaño 0, sirve para tomar el control de un foco.
- **Por qué:** «to freeze the look at the end of a song or to modify the look for different moments».
- **Aplica a:** Consola | EFX | Piloto
- **Contexto:** todos.
- **Configurable:** ámbito del botón (por defecto todas las capas de efecto).
- **En OrchidLights:** botón de consola «Congelar» o «Parar FX». En el piloto, la capa `position` con una escena fija dentro de un marco solo sustituye al EFX.
- **Fuente:** «Avolites - Titan Shapes and Effects», p. 231-232 (*Mask FX*); «ChamSys - MagicQ FX Engine», p. 99 (FX de tamaño 0) y p. 106 (*Block FX*); «Obsidian - ONYX FX», p. 439 (*stomp* = swing 0); «MA Lighting - grandMA3 Phasers», p. 1671.
- **Solidez:** alta.

### R-EFX-26 · Absoluto para el color, relativo para la posición
- **Regla:** los efectos de color se guardan absolutos (valores o paletas). Los relativos se suman al valor anterior, y en el siguiente cue dan otro color.
- **Por qué:** «Relative effects add values on top of existing values when creating second cue. Change the mode to "Absolute"»; el modo absoluto es «useful for absolute position FX and for colour change FX».
- **Aplica a:** EFX | Chaser | RGBMatrix
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** color con escenas, chasers y RGBMatrix (absolutos); EFX `isRelative` solo en el modo Position.
- **Fuente:** «MA Lighting - grandMA2 Effects», p. 1383; «ChamSys - MagicQ FX Engine», p. 99; «ETC - Eos Family Effects Workbook», p. 35 (arco iris absoluto con paletas, válido para todo el rig).
- **Solidez:** alta.

### R-EFX-27 · Paleta de colores global que alimenta los efectos
- **Regla:** define la paleta de colores del show una sola vez, como colores globales con nombre y listas o gradientes. Escenas de color, chasers y efectos de píxel la referencian; cambiar un color global cambia todos los efectos.
- **Por qué:** «If a Global Color will be changed, all assigned instances will be changed, too»; las FX de paleta «are updated each time the Palette is changed».
- **Aplica a:** Paleta | RGBMatrix | Chaser | Scene
- **Contexto:** todos; especialmente corporativo (colores de marca) y bodas (colores del evento).
- **Configurable:** paleta del show (por defecto 4-6 colores).
- **En OrchidLights:** hoy RGBMatrix guarda colores propios (≥ 5; `rgbmatrix.h:110-124`) y las escenas guardan valores. Propuesta: una sección `colors:` en el documento declarativo que se expanda al aplicar (sección 3).
- **Fuente:**
  - «MADRIX - Working With Global Colors», p. 431 y 447.
  - «ChamSys - MagicQ FX Engine», p. 107.
  - «MA Lighting - grandMA3 Phasers», p. 1699-1701 (cambiar el preset de un paso).
  - «Avolites - Titan Shapes and Effects», p. 233 (los *key frames* creados desde paletas se actualizan).
- **Solidez:** alta.

### R-EFX-28 · Píxel: varias distribuciones del mismo rig
- **Regla:** para efectos de píxel, crea varias rejillas sobre los mismos focos:
  - Una compacta, sin huecos.
  - Otra con el espaciado real.
  - Reordenaciones: impares a la izquierda y pares a la derecha; impares encima de pares para una cascada vertical; alturas escalonadas para un falso aleatorio.
- **Por qué:** «Multiple grids can contain the same head numbers – so it is possible to have one grid with the LED tightly packed and another representing how they are really spaced out»; «By arranging fixtures in certain layouts you can easily achieve complex effects».
- **Aplica a:** RGBMatrix | Rig/patch
- **Contexto:** todos los que tengan barras o matrices.
- **Configurable:** qué rejillas se generan (por defecto compacta y real).
- **En OrchidLights:** varias FixtureGroups (grids) con las mismas cabezas; cada RGBMatrix elige la suya.
- **Fuente:** «ChamSys - MagicQ LED and Pixel Mapping», p. 210; «Avolites - Titan Pixel Mapper y ejemplos», p. 261-266; «MADRIX - Effects Basics and Effect Layers», p. 311 (el mapeo por grupo usa su *bounding box*).
- **Solidez:** alta.

### R-EFX-29 · Qué efectos de píxel caben en poca resolución
- **Regla:**
  - Con pocos píxeles (8 barras, 16 cabezas), prioriza barridos simples: líneas, *wipe*, rampa, relleno desde el centro, arco iris en una dirección, chispas aleatorias.
  - Un color cada vez sobre fondo.
  - Fuego, «medusas» y gráficos piden ≥ 20 píxeles en línea.
- **Por qué:** «This pattern looks best on LED strips with 20 or more pixels»; «For LED matrix you may find it is better to use only one colour at a time»; el píxel se lee «when viewed at a distance».
- **Aplica a:** RGBMatrix
- **Contexto:** todos.
- **Configurable:** umbral de píxeles para efectos complejos (por defecto 20).
- **En OrchidLights:** scripts de QLC+:
  - Verificado: `Stripes From Center`.
  - Por verificar: `Stripes`, `Fill`, `Gradient`, `Plasma`, `Sine Wave`, `Snake`, `Random Single`, `Strobe`.
  - Linter: avisar de efectos «complejos» en grupos de menos de 20 píxeles.
- **Fuente:** «Lightkey - Effects», p. 160; «ChamSys - MagicQ LED and Pixel Mapping», p. 218-223 (líneas, aleatorio para nieve o lluvia, puntos, arco iris, serpientes, *wipe*, rampa); «Avolites - Titan Shapes and Effects», p. 223.
- **Solidez:** media.

### R-EFX-30 · Capas de píxel: fondo, figura y máscara
- **Regla:**
  - Monta los efectos de píxel en capas: un fondo (color o gradiente lento) y una figura encima (barra, chispa).
  - La capa superior gana.
  - Para «figura con los colores del fondo» usa máscara (la forma de una capa, el color de otra) o suma.
- **Por qué:** «The Mix Mode Mask will use the Alpha channels of the Layers and only the parts where the content of both layer will overlap will be displayed»; «A higher layer number has priority over a lower number».
- **Aplica a:** RGBMatrix
- **Contexto:** todos.
- **Configurable:** modo de mezcla (por defecto Normal en la figura).
- **En OrchidLights:** dos RGBMatrix en el mismo grupo; la de figura con modo de mezcla (`setBlendMode`, `rgbmatrix.h:339-341`; en QLC+, Normal/Mask/Additive/Subtractive, comprobar en `Universe::BlendMode`).
- **Fuente:**
  - «MADRIX - Effects Basics and Effect Layers», p. 276, 333 y 338.
  - «ChamSys - MagicQ LED and Pixel Mapping», p. 225 (*Add, Subtract, Max, Min, Masking, Multiply…*).
  - «ETC - Eos Family Virtual Media Server Workbook», p. 15-17.
  - «Avolites - Titan Pixel Mapper y ejemplos», p. 246 y 260.
  - «GLP - impression X4 Bar… Programming Guide», p. 3 («Set Layer 1 has highest priority»).
  - «Claypaky - A.leda B-EYE…», p. 27 (*foreground/background*).
- **Solidez:** alta.

### R-EFX-31 · Motor interno del foco o efectos de la mesa
- **Regla:**
  - Para pixel mapping fino, patchea en el modo de mayor resolución sin efectos internos.
  - Para ahorrar canales y tener capas hechas, usa el modo con motor interno (X4 Normal, 34 canales y 3 capas; B-EYE *Shapes*; JDC1 FX). En ese caso reparte con el desfase por foco del propio motor.
  - El motor interno no sigue el tempo de la mesa.
- **Por qué:** una fuente lo dice así: «the same old in built effects that everyone has seen many times»; los fabricantes lo venden como «an extremely wide array of effects whilst using a minimum of DMX Channels».
- **Aplica a:** Rig/patch | RGBMatrix
- **Contexto:** todos. Dj-movil y corporativo pequeño tiran a motor interno; concierto, a mesa (inferido).
- **Configurable:** preferencia (por defecto la mesa si hay canales libres).
- **En OrchidLights:** al elegir modo en la librería, mostrar canales y capacidades. Con motor interno, un generador de escenas que reparte el canal *Shape Offset* o *Effect offset* por foco.
- **Fuente:**
  - «ChamSys - MagicQ LED and Pixel Mapping», p. 207 y 209.
  - «GLP - impression X4 Bar… Programming Guide», p. 2-5.
  - «Claypaky - A.leda B-EYE…», p. 27 (*shape offset*: «random distribution from 2 up to 20 fixtures»; 255 = *Mirror Effect*).
  - «GLP - JDC1…», p. 17 («Effect offsets are a fast way to set up effect chases in multiple fixtures… from 10° to 360° in 10° increments»).
- **Solidez:** media; hay dos posturas (sección 4).

### R-EFX-32 · Estrobo: seguridad y duración
- **Regla:**
  - El estrobo va en ráfagas cortas, como acento de 1-2 compases.
  - Nunca uso prolongado entre 5 y 30 Hz, y se avisa al público.
  - En bodas y corporativo, desactivado o limitado por defecto.
- **Por qué:** «Flashing light, particularly at 5 - 30 Hz, may cause seizures in persons with photosensitive epilepsy. Do not use strobe effects for extended periods… notify the public in advance».
- **Aplica a:** Piloto | Scene | Chaser | Consola
- **Contexto:** todos. Bodas y corporativo, restrictivo.
- **Configurable:**
  - Frecuencia máxima: 10 Hz por defecto; 0 o 5 Hz en bodas.
  - Duración máxima del acento: 2 compases por defecto.
  - Si estrobo, sí o no, por contexto.
- **En OrchidLights:** regla de piloto para estrobos `role: accent, energy: [high], enter: drop, hold {min: 1, max: 2}`; en contexto de boda, `auto: null`. Linter: chasers de intensidad en 5-30 Hz con más de 2 compases.
- **Fuente:** «GLP - JDC1 Hybrid Strobe User Manual», p. 8.
- **Solidez:** alta en la advertencia del fabricante; los valores por defecto son inferidos.

### R-EFX-33 · Estrobo a tempo: con la mesa, no con el canal del foco
- **Regla:**
  - Un estrobo que deba ir a tempo se hace con un chaser de intensidad o shutter en Beats. El canal de estrobo del foco tiene frecuencia libre: Sharpy 1-12 destellos/s, MegaPointe hasta 11 Hz, JDC1 hasta 16,67 Hz.
  - Para destellos sueltos, usa el modo «dimmer flash».
  - O usa el modo de duración en porcentaje, para que el destello se acorte al subir la velocidad.
- **Por qué:** en modo *Percentage*, «If you increase the flash rate, the duration of flashes will be reduced»; con *Dimmer Flash*, «all you need to do is 'nudge the dimmer fader' to produce a flash».
- **Aplica a:** Chaser | Scene | Piloto
- **Contexto:** electrónica/club, rock y pop en energía alta.
- **Configurable:** fuente del estrobo: mesa o foco (por defecto la mesa si va a tempo).
- **En OrchidLights:** chaser de 2 pasos (shutter abierto y cerrado) en Beats con hold de ¼ o ½ beat; regla de piloto `accent`.
- **Fuente:** «Claypaky - Sharpy…», p. 24; «Mike Wood…», MegaPointe, p. 125; «GLP - JDC1…», p. 12 y 17-18.
- **Solidez:** media. Que el estrobo del foco no siga el tempo es inferido.

### R-EFX-34 · La mecánica del foco limita el chaser
- **Regla:** en focos de rueda, el hold de un paso debe ser al menos el peor tiempo de cambio:
  - Color: 0,25 s (MegaPointe), 0,5-0,75 s (VL3500), 1 s (MAC TW1).
  - Gobo: 0,4-0,5 s.
  - Prisma: hasta 1 s para entrar.
  - Frost: 0,1 s.
  - Zoom: 0,9 s (spot moderno) a 8 s (wash incandescente).
  
  Por encima de ~120 BPM (0,5 s por tiempo), no cambies rueda ni prisma en cada tiempo (inferido).
- **Por qué:** son tiempos medidos; un paso más corto que el cambio no se llega a ver.
- **Aplica a:** Chaser | EFX | Piloto
- **Contexto:** todos; crítico en electrónica.
- **Configurable:** tiempos por foco (por defecto del perfil o de la tabla; editables).
- **En OrchidLights:** linter de chasers: hold < tiempo mínimo del atributo que cambia, al BPM máximo.
- **Fuente:** «Mike Wood…», MegaPointe (nov. 2017), p. 125-129; MAC TW1 (ene. 2007, *Color change speed*, *zoom time*); VL3500 (nov. 2007, *Color Wheel Speed*).
- **Solidez:** media.

### R-EFX-35 · Usos de beam, prisma y gobo
- **Regla:**
  - Efectos aéreos: modo beam con el reductor más pequeño (0,2°) y humo.
  - Prisma en modo beam para multiplicar haces dinámicos.
  - Modo spot para proyectar gobos con campo plano; frost para suavizar.
  - Gobo de línea con prisma de 6 caras girando a ~30 rpm y el gobo a ≤ 30 rpm en el mismo sentido: un cilindro. En sentido contrario: una estrella de 6 puntas.
- **Por qué:** el modo beam da «an almost parallel tight beam that is very visible in any kind of haze»; los prismas son «particularly effective when used with the beam mode with many different dynamic effects».
- **Aplica a:** Scene | Paleta | Chaser
- **Contexto:** concierto y club, energía media y alta; gobos en boda y corporativo.
- **Configurable:** biblioteca de looks de beam.
- **En OrchidLights:** paletas de beam por clase de foco (R-MOV-13) y escenas de beam con rotaciones de prisma y gobo.
- **Fuente:** «Mike Wood…», MegaPointe, p. 128-130; «Robe - MegaPointe User Manual», p. 17-18; «UNAM - Cuautle…», p. 56.
- **Solidez:** media.

---

## 2. Valoración de las fuentes

Carpeta `IA-OrchidLights/1-Cabezas-moviles/`:

| Documento (nombre de archivo) | Utilidad | Qué aporta o por qué no |
|---|---|---|
| Avolites - Titan Controlling Fixtures (seleccion, atributos, fan, grupos) manual v19.2.pdf | alta | El mejor texto sobre abanico: curvas, partes, grupos, mínimo de 4 focos, impar con el central fijo. También selección por patrón, Locate, Flip, Align y el orden de grupo como orden del efecto. |
| ETC High End - Hog 5 Selecting and Modifying Fixture Parameters (cap 6).pdf | alta | Abanico con números (normal, desde el inicio, desde el final, al centro, multi-parte), segmentos y *buddying*, orden de selección, Flip. |
| ETC - Expression Express Moving Lights Programming Guide.pdf | media-alta | Paletas referenciadas (*focus points*), tilt antes que pan para evitar flips, mover a oscuras (*mark cues*, MBB), tiempos por parte. Antiguo (2004) y teatral, pero los principios valen. |
| Mike Wood - Automated Fixture Technical Reviews (LSA teardown anthology).pdf | media | Medidas reales de velocidad de pan/tilt, rueda, zoom y prisma; beam frente a spot. Leídas MAC TW1, VL3500, MegaPointe y el artículo de 2024; el resto es técnica de construcción. |
| UNAM - Cuautle - Sistemas de iluminacion… (tesis 2006).pdf | baja | Casi todo es mantenimiento, electrónica e historia. Útil: el combo gobo y prisma (p. 56) y la simetría con pan/tilt invertido en controladores DJ (p. 90). |
| GLP - JDC1 Hybrid Strobe User Manual 2024.pdf | media | Seguridad del estrobo (5-30 Hz), modos de destello, desfase de efectos por foco, inversión de píxel y tilt para simetría, segmentos. |
| Claypaky - Sharpy Instruction Manual (2023).pdf | baja-media | Distancia mínima del haz, invertir/intercambiar, rangos de estrobo y pulsación, medios colores, canales de servicio. |
| Claypaky - A.leda B-EYE K10 K20 Instruction Manual.pdf | media | Motor *Shapes* (fondo y figura, desfase entre 2-20 focos, espejo) y rotación de zoom: la idea de un motor interno con desfase por foco. |
| Martin - MAC Aura XB User Manual.pdf | baja | Concepto de haz más aura con efectos sincronizados, y seguridad. Sección de efectos no leída en detalle. |
| Robe - MegaPointe User Manual.pdf | baja-media | Aplicación beam frente a spot, prismas, rueda en arco iris, apagado durante el movimiento. |
| GLP - impression X4 Bar 20 User Manual v1.8.pdf | no leído | Se usó en su lugar la guía de programación de la X4 (carpeta 2). |
| Ayrton - Perseo Profile User Manual (2021).pdf | no leído | Manual de un *profile* IP65; previsiblemente solo tabla DMX y seguridad. Sin leer por prioridad. |
| Robe - BMFL Spot User Manual.pdf | no leído | Ídem; el material de beam/spot se cubrió con MegaPointe. |

Carpeta `IA-OrchidLights/2-Efectos-movimiento-y-pixeles/`:

| Documento (nombre de archivo) | Utilidad | Qué aporta o por qué no |
|---|---|---|
| ETC - Eos Family Effects Workbook.pdf | alta | La fuente con más «gusto» práctico: recetas completas (flyout, fuegos artificiales, agua, latido, vela, reflector de búsqueda, golpe de color), biblioteca de formas y agrupaciones, entrada y salida de efectos, faders globales, ajustes por canal. |
| MA Lighting - grandMA3 Phasers (cap 1.35 manual v2.5).pdf | alta | La regla de 20 BPM para posición, relativo sobre un preset, aceleración −100 % para seno, fase 0-360, medida y BPM, arco iris. |
| ChamSys - MagicQ FX Engine (manual v1.9.2).pdf | alta | Reparto, partes y segmentos con tablas numéricas, modos de dirección e inversión para espejo, base del efecto, FX de paleta, efectos de grupo dentro de cada truss, golpe de color. |
| MA Lighting - grandMA3 MAtricks and Shuffle (cap 1.30 manual v2.5).pdf | alta | Bloques, grupos, alas, ancho, aleatorio reproducible y espejo con número impar. |
| MA Lighting - grandMA2 Effects (cap 31 manual v3.9).pdf | media-alta | Absoluto o relativo («mainly used in pan and tilt»), alas en pan invertidas, ancho, el master gobierna el tamaño, sincronizar. Mucha interfaz. |
| MA Lighting - grandMA2 MAtricks (cap 29 manual v3.9).pdf | media | Filtro impar/par, *Align Group* = abanico por grupos, alas espejo. |
| MA Lighting - grandMA3 Recipes (cap 1.34 manual v2.5).pdf | media | Concepto de receta (grupo + preset + MAtricks), reparto de velocidad, N-shot, medida y ancho adaptativos. |
| Avolites - Titan Shapes and Effects (cap 9 manual v19.2).pdf | alta | Reparto ↔ fase con ejemplos, *Beats*, *Match to Spread*, desfase entre formas, *Overlay* o LTP, *Mask FX* para cerrar canciones. |
| Avolites - Titan Pixel Mapper y ejemplos (cap 9 manual v19.2).pdf | media-alta | Capas, opacidad, prioridad, *pre-spool* y, sobre todo, layouts creativos del mismo grupo (impar/par, cascada, falso aleatorio). |
| ETC High End - Hog 5 Effects (cap 14).pdf | alta | Tablas combinadas (círculo, cuadrado, can-can, fly-in), base al 50 %, desfase 360/n, 0 ≡ 360, sincronización, efecto entre dos paletas. |
| Obsidian - ONYX FX (manual v4.10).pdf | media-alta | Límite físico (540° en ¼ s), *wave* frente a *step*, espejo, bloques y «cada 4» con valores, efectos sincronizados (can-can). |
| Lightkey - Effects (cap 10).pdf | alta | Orientado a DJ y bandas: orden de focos (desde el centro, agrupar, repetir, aleatorio fijo o variable), multiplicador de tempo, espejo de pan, relativo, patrones de píxel con mínimos de resolución, superposición en modo *screen*. |
| ChamSys - MagicQ FX Editor (manual v1.9.2).pdf | baja | Curvas de paso (proporcional, seno, coseno, corte) y FX de paleta; poco gusto. |
| ChamSys - MagicQ LED and Pixel Mapping (manual v1.9.2).pdf | alta | Modo de mayor resolución sin FX internos, varias rejillas con los mismos focos, un color cada vez, lista de FX de píxel, modos de mezcla, *auto groups*. |
| ETC - Eos Family Virtual Media Server Workbook.pdf | media | Orden de capas, máscara, modos de mezcla, capas procedurales (Perlin y gradiente con color inicial y final). Más orientado a contenido de vídeo. |
| GLP - impression X4 Bar 10 and 20 Programming Guide (Normal Mode layer effects).pdf | media | Modelo de 3 capas con prioridad, *pattern select/movement*, fundido, *star*, modos de píxel, rangos de tilt y zoom. |
| MADRIX - Effects Basics and Effect Layers (tutoriales MADRIX 5).pdf | media | Capas, opacidad frente a submaster, mapeo por grupo, *tiling* espejo, máscara y *link*. Tutorial de interfaz, pocas cifras de gusto. |
| MADRIX - Working With Global Colors (tutoriales MADRIX 5).pdf | media | Colores y listas globales que se propagan a todos los efectos: la base de R-EFX-27. |

---

## 3. Ideas para la app

1. **Herramienta «Repartir» para EFX, RGBMatrix y Chaser.** Escribe el `StartOffset` de cada foco a partir del orden del grupo y de: modo (uniforme, ola, cada k, bloques de b, alas/espejo, centro↔fuera, aleatorio con semilla) y spread en grados. Se ve en una previsualización como la de la fuente. Fuente: «ChamSys - MagicQ FX Engine», p. 99-104 (tablas); «MA Lighting - grandMA3 MAtricks and Shuffle», p. 1482-1496; «Lightkey - Effects», p. 151-152; «Obsidian - ONYX FX», p. 432-436.
2. **Generador de abanicos para escenas de posición.** Curvas line, mirror, wings, arrow, pull-middle, pull-ends y to-center, más partes; avisa si los extremos llegan al tope. Fuente: «Avolites - Titan Controlling Fixtures», p. 176-183; «ETC High End - Hog 5 Selecting…», p. 204-208.
3. **Grupos automáticos al patchear, desde el plano 3D.** Izquierda→derecha, centro→fuera, impares, pares, por truss, aleatorio con semilla, y una rejilla «compacta» y otra «real» para matrices. Fuente: «ChamSys - MagicQ LED and Pixel Mapping», p. 210 y 232; «ETC - Eos Family Effects Workbook», p. 12; «Avolites - Titan Pixel Mapper y ejemplos», p. 261-266.
4. **Posiciones calculadas desde el plano.** Apuntar a centro de escena, cantante, público y techo con el pan/tilt resuelto por foco y por orientación (`invertTilt`/`invertPan`), eligiendo la solución sin «flip». Fuente: «ETC - Expression Express…», p. 24; «ETC High End - Hog 5 Selecting…», p. 188.
5. **Linter de movimiento.**
   - Velocidad angular requerida frente a la máxima por clase de foco, al BPM máximo.
   - Saltos de pan > 180°.
   - Pasos con cambio de posición y dimmer > 0 (sugerir moverse a oscuras).
   - Hold de un paso menor que el tiempo de rueda o prisma.
   - Canales Reset/Lamp/Control dentro de funciones.
   - Estrobo prolongado entre 5 y 30 Hz.
   
   Fuente: «Mike Wood…» (MegaPointe y TW1); «MA Lighting - grandMA3 Phasers», p. 1691; «ETC - Expression Express…», p. 26; «GLP - JDC1…», p. 8.
6. **Paleta de colores global del show en el documento declarativo** (`colors:` con nombre y listas o gradientes), referenciada por escenas, chasers, botones de paleta y RGBMatrix; cambiarla reescribe todas. Fuente: «MADRIX - Working With Global Colors», p. 419-449; «ChamSys - MagicQ FX Engine», p. 107.
7. **Biblioteca de efectos de plantilla**, según el esquema de la fuente:
   - Cuatro formas de intensidad (onda, escalón, rampa, pulso) por agrupación (reparto, 1, 2, 3 o 4, 8, aleatorio) por color de la paleta.
   - Movimiento: círculo, ocho, onda de pan, onda de tilt, cuadrado, reflector de búsqueda.
   - Especiales: flyout, fuegos artificiales, agua, vela, latido, chispa, coche de policía, comprobación de CMY.
   - Cada uno con su regla de piloto por defecto.
   
   Fuente: «ETC - Eos Family Effects Workbook», p. 36-42 y 54-59; «ETC High End - Hog 5 Effects», p. 305.
8. **Recetas** (como las de grandMA3): grupo + forma + reparto + paleta → genera la EFX o RGBMatrix y su regla. Si cambia el grupo o la paleta, se vuelve a cocinar. Fuente: «MA Lighting - grandMA3 Recipes», p. 1645-1652; «ChamSys - MagicQ FX Engine», p. 109 (FX de grupo más FX de paleta «can be easily changed between different size rigs»).
9. **Plantilla de consola para tocar en directo.**
   - Frames por capa con color por categoría (intensidad naranja, posición verde, beam azul, color con su propio color).
   - Faders globales de tamaño y velocidad por familia (0-400 %), «Congelar», «Parar FX» y «Soltar».
   - Página de servicio con Locate y la prueba de CMY.
   
   Fuente: «ETC - Eos Family Effects Workbook», p. 39-47; «Avolites - Titan Shapes and Effects», p. 231-232.
10. **Capas de píxel de plantilla:** fondo con un gradiente lento, figura (barra o chispa) con modo de mezcla Mask o Additive, y un botón para cada capa. Fuente: «MADRIX - Effects Basics and Effect Layers», p. 333-339; «ETC - Eos Family Virtual Media Server Workbook», p. 15-17.
11. **Perfiles de contexto** (concierto, club, dj-movil, boda, corporativo) que fijan los valores por defecto de estas reglas: estrobo, moverse a oscuras, fade de color, tamaño máximo de EFX, ciclos por energía. Fuente: «GLP - JDC1…», p. 8 (estrobo); el resto es inferido.
12. **«Sincronizar al disparar» en Collections**, y una opción de piloto que reinicia la fase al entrar en frase. Fuente: «ETC High End - Hog 5 Effects», p. 308; «MA Lighting - grandMA2 Effects», p. 1368.

---

## 4. Contradicciones y gusto

- **Reparto por defecto.** MagicQ reparte por defecto al 100 % («By default the spread is even»); ONYX y Lightkey arrancan con todos a la vez (desfase 0) y el operador añade *wave*/*step* o *time offset*. → **Parámetro**: reparto por defecto (yo propongo 360° en movimiento y color, 0° en golpes de intensidad).
- **Ola continua (*wave*) o paso a paso (*step*).** ONYX distingue *Wave* (el desfase reparte la forma) y *Step* (cada foco completa la forma y pasa al siguiente: «marquee»), y pide usar solo uno; Lightkey distingue *Time Offset* y *Delay*. → Parámetro «tipo de desfase».
- **Relativo o absoluto.** MA recomienda relativo para pan/tilt; Eos y ChamSys recomiendan absoluto para color; ChamSys suma sobre la base por defecto, con modos Plus, Minus y Abs. Las fuentes coinciden en el reparto (posición relativa, color absoluto); que el valor por defecto sea uno u otro es gusto.
- **Abanico: centro fijo o desde un extremo.** Hog ofrece normal, desde el inicio, desde el final y al centro; Avolites añade *mirror*, *wings* y *pull*. Con número impar, Avolites deja el central quieto, y MA3 en espejo le deja hacer tilt. → **Parámetro**: curva por atributo y qué hace el central.
- **Motor interno o mesa.** ChamSys desprecia los efectos internos («the same old in built effects… everyone has seen») y pide el modo de máxima resolución; GLP, Claypaky y Martin venden capas y formas internas con desfase por foco, que ahorran canales. → **Parámetro** por foco; depende de canales, tempo y estilo.
- **Velocidad del movimiento.** MA3 pide ~20 BPM para posición; ONYX permite hasta 360 BPM y multiplicadores para LED. No es contradicción si se separa por atributo (posición lenta; color e intensidad LED rápidos), pero el tamaño contra la velocidad es gusto. → Parámetro de ciclos por energía y tamaño máximo.
- **Moverse a oscuras o barrido visible.** ETC y Robe ocultan el movimiento (MBB, *Blackout while pan/tilt moving*); en concierto el barrido es a menudo el efecto. → **Parámetro** MBB por energía y contexto.
- **Fundido o corte de color.** Eos corta para que no salga «pink»; las formas *wave*/seno de la misma fuente funden. → Parámetro de fade de color por energía (corte en alta, fundido en baja).
- **Entrada del efecto.** Eos da *Fade by Size*, *by Rate* o ambos, y *Stop & Hold* o *Stop & Fade*; Avolites elige si la forma va encima de todo (*Overlay*) o puede quedar anulada (LTP). → Parámetros de entrada, salida y prioridad del efecto.
- **Dónde va la simetría.** Invertir en el patch (ETC, Claypaky, GLP, UNAM) o en el efecto (MA *wings*/*Transform*, ChamSys *invert*, Lightkey *mirror pan*). Hacerlo en los dos sitios a la vez se anula. → Una sola fuente de verdad: el patch, y el efecto lo respeta.
- **Curva de dimmer.** Mike Wood desaconseja la curva «linear» en tensión y prefiere la cuadrática; MegaPointe trae una curva cuadrática que él ve más cerca de cúbica; JDC1 y X4 ofrecen lineal, suave y extra suave. → Gusto y por foco; no lo fija la mesa.
- **Aleatorio fijo o variable.** MA3 y Lightkey ofrecen aleatorio reproducible; el *Rnd* de MagicQ cambia al recargar. → Parámetro, con fijo por defecto.
- **Tamaño del efecto.** Eos trabaja con escalas pequeñas (10-25) y recorta los focos de los bordes; en concierto se usan barridos amplios. No hay cifra de concierto en las fuentes. → Parámetro por energía y por zona.
