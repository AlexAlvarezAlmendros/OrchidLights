# Lo que el motor de OrchidLights puede expresar

Mapa del motor (heredado de QLC+), de la API REST del daemon y del documento
declarativo (`mcp/src/spec/`), para traducir reglas de diseño de iluminación a
parámetros concretos. Todas las citas son `ruta:línea` relativas a la raíz del
repositorio, leídas en la rama `piloto-automatico` (commit `bc6405476`).

## Cómo leer este mapa: tres capas que no dicen lo mismo

| Capa | Qué es | Quién la usa |
|---|---|---|
| Motor | Lo que el `.qxw` de QLC+ puede guardar y el `MasterTimer` ejecuta (`engine/src/`) | Todo |
| REST | Lo que el daemon deja leer y escribir (`server/src/apiserver.cpp`, `server/src/docwriter.cpp`) | `orchidctl`, el MCP (`orchid_request`), la web |
| Documento | El YAML/JSON declarativo (`mcp/src/spec/types.ts`, `export.ts`, `apply.ts`) | El asistente de la web y `orchidctl apply` |

Cada capa es un subconjunto de la anterior. Importa sobre todo para el
asistente de la web: **solo escribe a través del documento**
(`web/src/herramientas.ts:9-11`). Lo que el documento no escribe, el asistente
no lo puede hacer, aunque el motor y el REST sí puedan. En cada sección se
indica qué capa llega hasta dónde.

Una regla general del documento: `export` escribe campos que `apply` luego
**no aplica**. Un campo que sale al exportar no garantiza que se pueda escribir.
Los casos concretos se señalan con **(solo lectura en el documento)**.

---

## 0. Lo común a todas las funciones

| Campo del documento | Valores | Por defecto | Dónde |
|---|---|---|---|
| `fadeIn`, `fadeOut`, `duration` | Enteros. En `time` son milisegundos; en `beats`, milésimas de beat (1000 = 1 beat) | 0, 0, 0 (salvo EFX, 20000, y RGBMatrix, 500) | `engine/src/function.cpp:85-87`, `:551-573`; `server/src/docwriter.cpp:2311-2329` |
| `runOrder` | `loop`, `singleshot`, `pingpong`, `random` | `loop` | `server/src/docwriter.cpp:2339-2351`; `engine/src/function.cpp:80` |
| `direction` | `forward`, `backward` | `forward` | `server/src/docwriter.cpp:2353-2360`; `engine/src/function.cpp:81` |
| `tempoType` | `time`, `beats` | `time` | `server/src/docwriter.cpp:3072-3090`; `engine/src/function.cpp:82` |
| `path` | Carpeta en el árbol de funciones | — | `server/src/apiserver.cpp:1531-1539` |

- El documento envía estos campos con un `PATCH /functions/{id}`
  (`mcp/src/spec/apply.ts:842-850`, `:905-915`). El daemon los lee tal cual
  (`server/src/apiserver.cpp:1512-1575`).
- **Cambiar `tempoType` convierte los tiempos ya escritos** con el BPM de ese
  momento. De `time` a `beats`, el resultado se redondea a octavos de beat (125)
  (`engine/src/function.cpp:486-524`, `:551-565`). Si en el mismo documento se
  escriben `tempoType: beats` y los tiempos, el orden de aplicación no está
  garantizado. Lo seguro es escribir los tiempos en las unidades del
  `tempoType` que ya tiene la función.
- **Quién respeta `beats`.** El Chaser cuenta los pasos en beats
  (`engine/src/chaserrunner.cpp:789-797`). La RGBMatrix también
  (`engine/src/rgbmatrix.cpp:740-788`). La Scene convierte sus fundidos
  (`engine/src/scene.cpp:776-785`, `:807-808`). **El EFX no**: su ciclo siempre
  va en milisegundos (`engine/src/efx.cpp:146-151`,
  `engine/src/efxfixture.cpp:473-508`). Ver la sección 7.
- **El pulso global** (`internal`, `audio` o `none`, y un BPM entre 1 y 500) se
  fija con `PUT /api/v1/beat` (`server/src/apiserver.cpp:4340-4383`). El
  documento no lo lleva (`mcp/src/spec/types.ts:234-250`).
- Toda función tiene un atributo de **intensidad** (`engine/src/function.h:129-132`)
  que mueve un slider en modo de ajuste. Ver la sección 5.
- **Modo de mezcla** (`Normal`, `Mask`, `Additive`, `Subtractive`). Por REST
  solo lo expone la RGBMatrix (`server/src/jsonview.cpp:464`,
  `server/src/docwriter.cpp:3322-3333`), aunque el motor lo tenga en todas las
  funciones (`engine/src/scene.cpp:919-933`, `engine/src/efx.cpp:1259-1271`).

---

## 1. EFX

### 1.1 Qué atributos mueve

Cada cabeza de un EFX tiene su **modo** (`engine/src/efxfixture.h:48-62`):

| Modo (cadena exacta) | Qué escribe | Cómo traduce la figura | Dónde |
|---|---|---|---|
| `Position` | Pan y tilt, a 16 bits si hay canal fino | x → pan, y → tilt | `engine/src/efxfixture.cpp:404-428`, `:548-626` |
| `Dimmer` | El dimmer de la cabeza, o el máster si no tiene | Solo usa **y**: valor 0-255 | `engine/src/efxfixture.cpp:434-452`, `:532-534`, `:628-656` |
| `RGB` | Los canales R, G y B de la cabeza | (x, y) es un píxel de una imagen de colores | `engine/src/efxfixture.cpp:686-714` |

- **La imagen del modo RGB.** El eje x es el tono: rojo → amarillo → verde →
  cian → azul → magenta → rojo, en 256 pasos. El eje y va de negro (0) al color
  puro (127) y de ahí a blanco (255) (`engine/src/gradient.cpp:43-94`). Por
  ejemplo, `height: 0, yOffset: 127` con `width: 127` recorre el círculo
  cromático a saturación plena.
- **Modo por defecto.** Al añadir una cabeza se toma el primero que el foco
  tenga, en este orden: `Position`, `Dimmer`, `RGB`
  (`engine/src/efxfixture.cpp:107-124`). Por tanto, sobre un PAR sin pan ni
  tilt el EFX mueve el dimmer, y solo mueve el RGB si el foco no tiene dimmer.
- **`DimmerControl`** es una opción del EFX entero que añadió este fork. En
  modo `Position`, abre el dimmer al inicio del ciclo, lo cierra al llegar a la
  mitad y lo deja a negro en la vuelta. Cada cabeza va desfasada según su
  offset (`engine/src/efx.cpp:352-375`; `engine/src/efxfixture.cpp:418-427`,
  `:520-525`). **Ni el REST ni el documento la leen o la escriben**
  (`server/src/jsonview.cpp:391-435`, `server/src/docwriter.cpp:2871-3027`);
  solo existe en el `.qxw` (`engine/src/efx.cpp:910-911`, `:1038-1042`).
- Un EFX **no anima** gobo, prisma, zoom, foco, iris ni shutter: los únicos
  modos son esos tres (`engine/src/efxfixture.h:57-62`).

### 1.2 Algoritmos (cadenas exactas, sensibles a mayúsculas)

Todos calculan un punto en [-1, 1] × [-1, 1] a partir del ángulo del ciclo, de
0 a 2π (`engine/src/efx.cpp:377-495`). Después lo giran, lo escalan y lo
desplazan (`engine/src/efx.cpp:306-327`). Los nombres están en
`engine/src/efx.h:61-70`. El daemon rechaza cualquier otro y lista los válidos
(`server/src/docwriter.cpp:2881-2890`).

| `algorithm` | Fórmula | Qué dibuja | Línea |
|---|---|---|---|
| `Circle` | x = cos(t+π/2), y = cos t | Círculo (elipse si width ≠ height) a velocidad constante | `efx.cpp:383-386` |
| `Eight` | x = cos(2t+π/2), y = cos t | Un 8 con un lóbulo arriba y otro abajo: x oscila dos veces por cada oscilación de y | `efx.cpp:388-391` |
| `Line` | x = y = cos t | Línea diagonal de ida y vuelta, más lenta en los extremos | `efx.cpp:393-396` |
| `Line2` | x = y = t/π − 1 | Diagonal en diente de sierra: recorre a velocidad lineal y salta al origen | `efx.cpp:398-401` |
| `Diamond` | x = cos³(t−π/2), y = cos³ t | Astroide: estrella de cuatro puntas con lados cóncavos | `efx.cpp:403-406` |
| `Square` | Tramos lineales | Perímetro de un cuadrado a velocidad constante | `efx.cpp:408-429` |
| `SquareChoppy` | round(cos t), round(sin t) | Salta entre 8 puntos: esquinas y puntos medios | `efx.cpp:431-434` |
| `SquareTrue` | Constantes por cuartos | Salta entre las 4 esquinas, un cuarto de ciclo en cada una | `efx.cpp:436-457` |
| `Leaf` | x = cos⁵(t+π/2), y = cos t | Hoja estrecha y vertical | `efx.cpp:459-462` |
| `Lissajous` | x = cos(fx·t − φx), y = cos(fy·t − φy); con frecuencia 0, ese eje hace un triángulo | Curvas de Lissajous | `efx.cpp:464-491` |

En el modo `Dimmer`, `y = cos t` (Circle, Eight, Line o Leaf) da una onda
suave, `SquareTrue` da un pulso abierto-cerrado al 50 % y `Line2` da una rampa
en diente de sierra.

### 1.3 Geometría (`geometry`, como la escribe el documento)

El GET devuelve estas diez claves anidadas en `geometry`
(`server/src/jsonview.cpp:397-408`). El PUT las acepta anidadas o sueltas
(`server/src/apiserver.cpp:2208-2226`) y comprueba los rangos
(`server/src/docwriter.cpp:2909-2932`).

| Clave | Rango que acepta la API | Por defecto | Qué es | Dónde |
|---|---|---|---|---|
| `width` | 0-127 | 127 | Semiamplitud en x, en pasos DMX de pan (8 bits). El punto queda en `xOffset ± width`, así que 127 ocupa casi todo el recorrido del foco | `efx.cpp:57`, `:325`, `:501-505` |
| `height` | 0-127 | 127 | Lo mismo en y (tilt, o el valor de dimmer) | `efx.cpp:58`, `:326`, `:516-520` |
| `xOffset` | 0-255 | 127 | Centro en x (127 es el centro) | `efx.cpp:60`, `:589-593` |
| `yOffset` | 0-255 | 127 | Centro en y | `efx.cpp:61`, `:600-604` |
| `rotation` | 0-359 | 0 | Giro de la figura, en grados | `efx.cpp:59`, `:531-548` |
| `startOffset` | 0-359 | 0 | Fase de partida del EFX entero, en grados | `efx.cpp:62`, `:298` |
| `xFrequency` | 0-5 (el motor admitiría hasta 32) | 2 | Solo en Lissajous | `efx.cpp:45`, `:615-619`; `docwriter.cpp:2915` |
| `yFrequency` | 0-5 (el motor, hasta 32) | 3 | Solo en Lissajous | `efx.cpp:46`, `:626-630` |
| `xPhase` | 0-359 | 90 | Solo en Lissajous, en grados | `efx.cpp:47`, `:649-653` |
| `yPhase` | 0-359 | 0 | Solo en Lissajous | `efx.cpp:48`, `:660-664` |

- Las frecuencias y las fases solo cuentan con `Lissajous`
  (`engine/src/efx.cpp:637-643`, `:671-677`).
- El comentario de la cabecera dice que width va de 0 a 255
  (`engine/src/efx.h:251-256`), pero el código lo recorta a 127
  (`engine/src/efx.cpp:503`).
- **Claves que el PUT acepta dentro de `geometry` y el GET no devuelve:**
  - `relative` (booleano) (`server/src/docwriter.cpp:2934-2935`).
  - `propagation` (`:2937-2945`).
  - `offsets`, el ajuste por cabeza (`:2947-2991`).

  El documento manda `geometry` tal cual, así que en teoría podría llevarlas
  (`mcp/src/spec/apply.ts:1164`). Hay dos problemas: `offsets` va por id, y la
  comparación con lo que hay daría siempre «distinto» (`apply.ts:1149-1153`).

### 1.4 Propagación y ajustes por cabeza

| `propagation` | Comportamiento | Dónde |
|---|---|---|
| `Parallel` (por defecto) | Todas las cabezas a la vez, en la misma fase | `engine/src/efx.cpp:49`; `engine/src/efxfixture.cpp:386-390` |
| `Serial` | La cabeza *i* espera `loopDuration/(n+1)·i` antes de arrancar y desde entonces va desfasada esa misma cantidad | `engine/src/efxfixture.cpp:380-391`, `:496-498`, `:505` |
| `Asymmetric` | Todas arrancan a la vez, ya desfasadas `loopDuration/(n+1)·i` | `engine/src/efxfixture.cpp:380-391`, `:505` |

- **El orden de propagación es el orden de la lista de cabezas.** `serialNumber`
  es la posición en la lista (`engine/src/efx.cpp:1158-1168`). En el documento,
  ese orden es el de `heads` (`mcp/src/spec/apply.ts:1171-1173`).
- **El reparto no cubre 360°.** Con *n* cabezas el desfase es de 1/(n+1) de
  ciclo: cuatro cabezas quedan a 0°, 72°, 144° y 216°. La vista previa, en
  cambio, dibuja 360/n (`engine/src/efx.cpp:263-266`), así que la previa y lo
  que sale no coinciden.
- **El nombre se compara sin mayúsculas** (`server/src/docwriter.cpp:2941`). Un
  nombre desconocido se rechaza.
- **Ajustes por cabeza** (`EFXFixture`):
  - `offset`: de 0 a 359°. Se suma al `startOffset` del EFX
    (`engine/src/efxfixture.cpp:143-146`, `:513`; `engine/src/efx.cpp:295-304`).
  - `reverse`: la cabeza va al revés **respecto al sentido del EFX**
    (`engine/src/efx.cpp:329-350`). En `Line`, ir al revés desplaza media
    vuelta (`:347-348`).
  - `mode`: `Position`, `Dimmer` o `RGB`.
  - Es lo que convierte ocho cabezas en un abanico o una ola en vez de un bloque
    (`server/src/docwriter.cpp:2947-2949`).
- **Qué capa escribe cada cosa:**

  | Capa | Ajuste por cabeza | Dónde |
  |---|---|---|
  | REST | `PUT /functions/{id}/body` con `"offsets": [{"fixture": <id>, "head": 0, "offset": 90, "reverse": true, "mode": "Dimmer"}]` | `server/src/docwriter.cpp:2950-2991` |
  | Documento | `heads[].offset`, `reverse` y `mode` se exportan (`mcp/src/spec/export.ts:336-350`) **pero no se aplican**: `apply` solo manda los ids de las fixtures (`mcp/src/spec/apply.ts:1166-1174`) | — |

  Además, al cambiar la lista por REST cada fixture entra **solo con su
  cabeza 0**, con `offset` 0, hacia delante y en su modo por defecto
  (`server/src/docwriter.cpp:3014-3021`).

### 1.5 Velocidad, marcha y modo relativo

- **`duration`** es el ciclo. El periodo real es `duration − fadeIn`
  (`engine/src/efx.cpp:146-151`). Por defecto vale 20000 ms
  (`engine/src/efx.cpp:55`). Hay que mantener `fadeIn < duration`, porque la
  resta es sin signo.
- **`fadeIn`** hace crecer la figura de tamaño 0 a su tamaño completo
  (`engine/src/efx.cpp:314-323`).
- **`fadeOut` no se usa.** Al parar, los fundidos se descartan sin fundido de
  salida (`engine/src/efx.cpp:1204-1221`).
- **`runOrder`:**

  | Valor | Comportamiento | Dónde |
  |---|---|---|
  | `loop` | Repite el ciclo | — |
  | `pingpong` | Invierte el sentido en cada ciclo | `engine/src/efxfixture.cpp:478-485` |
  | `singleshot` | Hace un solo ciclo y para | `engine/src/efxfixture.cpp:486-491` |
  | `random` | No tiene rama propia y se comporta como `loop` | — |

- **`tempoType` se ignora** en el EFX (ver la sección 0).
- **Modo relativo** (`relative: true`):
  - El EFX pide un fader en modo Override y marca pan y tilt como relativos
    (`engine/src/efx.cpp:1146`; `engine/src/efxfixture.cpp:590-591`,
    `:620-621`).
  - El dibujo se **suma** a la posición que ponga otra función, por ejemplo una
    escena de posición o una paleta.
  - Por defecto vale `false` (`engine/src/efx.cpp:44`).
  - Se puede escribir por REST (`server/src/docwriter.cpp:2934-2935`), pero no
    se lee ni se exporta.

### 1.6 Ejemplo: un EFX como lo escribe el documento

Es lo que produce `export` (`mcp/src/spec/export.ts:259-269`, `:332-352`). Lo
marcado como «no se aplica» se lee pero `apply` no lo escribe.

```json
{
  "name": "Ola de cabezas",
  "type": "EFX",
  "path": "Movimientos",
  "fadeIn": 0,
  "fadeOut": 0,
  "duration": 8000,
  "runOrder": "loop",
  "direction": "forward",
  "tempoType": "time",
  "algorithm": "Circle",
  "geometry": {
    "width": 40, "height": 25, "xOffset": 127, "yOffset": 90,
    "rotation": 0, "startOffset": 0,
    "xFrequency": 2, "yFrequency": 3, "xPhase": 90, "yPhase": 0
  },
  "propagation": "Asymmetric",
  "heads": [
    {"fixture": "Cabeza 1", "mode": "Position"},
    {"fixture": "Cabeza 2", "mode": "Position"},
    {"fixture": "Cabeza 3", "offset": 180, "reverse": true, "mode": "Position"}
  ]
}
```

- `heads[].offset`, `reverse` y `mode` no se aplican (`apply.ts:1166-1174`).
- `propagation` solo se escribe si además cambia `algorithm`, `heads` o
  `geometry` (`apply.ts:1149-1153`).
- `geometry` debería llevar las diez claves: si falta alguna, la comparación
  ve una diferencia en cada pasada (`apply.ts:1152`).

---

## 2. RGBMatrix

### 2.1 Algoritmos

- Los cuatro **algoritmos internos** son `Plain Color`, `Text`, `Image` y
  `Audio Spectrum` (`engine/src/rgbalgorithm.cpp:69-82`;
  `engine/src/rgbplain.cpp:79-82`; `engine/src/rgbaudio.cpp:203-206`). Detrás
  van los scripts.
- La lista completa sale de `GET /api/v1/algorithms`
  (`server/src/apiserver.cpp:2102-2115`).
- El daemon rechaza un nombre que no esté en la lista; el motor solo, en
  cambio, lo aceptaría y la matriz no encendería nada
  (`server/src/docwriter.cpp:2562-2586`).
- **Valores por defecto de una matriz nueva** (`engine/src/rgbmatrix.cpp:82-99`):
  - algoritmo `Stripes`;
  - `duration` de 500 ms;
  - color 1 rojo.

### 2.2 La rejilla: el grupo de fixtures

- La matriz pinta un mapa `[alto][ancho]` sobre el **grupo de fixtures**. Cada
  celda es un par (fixture, cabeza) (`engine/src/rgbmatrix.cpp:886-902`). Una
  cabeza fuera del tamaño del mapa se ignora (`:899-900`).
- **Documento** (`mcp/src/spec/types.ts:73-80`): `fixtureGroups[]` con
  `fixtures` (nombres), `size {width, height}` y `cells [{x, y, fixture, head}]`.
- **Al crear el grupo, el daemon lo coloca en una fila** de n×1, una fixture por
  columna (`server/src/docwriter.cpp:1080-1087`). Con fixtures de varias
  cabezas, cada fixture ocupa varias celdas seguidas y salta de fila al llegar
  al ancho (`engine/src/fixturegroup.cpp:108-137`). La fila es estrecha, así que
  las cabezas se pisan o caen fuera.
- **`cells` es de solo lectura en el documento.** `export` la escribe
  (`mcp/src/spec/export.ts:183-191`), pero `apply` solo manda `fixtures` y
  `size` (`mcp/src/spec/apply.ts:780-790`, `:808-813`).
- **Por REST la rejilla sí se escribe entera**:
  - celdas y cabezas, de 1×1 a 64×64 (`server/src/docwriter.cpp:1111-1169`);
  - transformaciones `rotate90`, `rotate180`, `rotate270`, `flipH` y `flipV`
    (`server/src/docwriter.cpp:1185-1211`);
  - el asistente de paneles RGB, que genera el grupo serpenteado
    (`server/src/docwriter.h:133-159`).

### 2.3 Tiempos

| Campo | Qué es en una matriz | Dónde |
|---|---|---|
| `duration` | Tiempo **de cada paso** del algoritmo, en ms o en beats×1000 | `engine/src/rgbmatrix.cpp:767-788` |
| `fadeIn` | Fundido de un píxel que pasa a un valor distinto de 0 | `engine/src/rgbmatrix.cpp:869-884` |
| `fadeOut` | Fundido de un píxel que pasa a 0, y fundido de salida al parar | `engine/src/rgbmatrix.cpp:876-877`, `:792-813` |
| `runOrder`, `direction` | Recorrido de los pasos: bucle, ida y vuelta, una vez; sentido | `engine/src/rgbmatrix.cpp:681`, `:833-834` |
| `tempoType: beats` | Cambia de paso en el beat; si va adelantado, espera al siguiente | `engine/src/rgbmatrix.cpp:756-788` |

El tap avanza un paso, siempre que haya pasado al menos 1/4 del paso
(`engine/src/rgbmatrix.cpp:643-655`).

### 2.4 Colores

- **El motor admite hasta 5 colores** (`engine/src/rgbalgorithm.h:43`). El
  GET devuelve tantos como acepta el algoritmo (`acceptsColors`), en `#rrggbb`;
  un hueco vacío sale como `""` (`server/src/jsonview.cpp:452-463`).
- **El PUT** acepta hasta 5 colores en `#rrggbb`. Una cadena vacía deja ese
  color como estaba, así que el documento no puede vaciar un hueco
  (`server/src/docwriter.cpp:2588-2601`).
- **Cuánto usa cada algoritmo:**
  - Los scripts de api 1 y 2 reciben un solo color por paso, interpolado del
    color 1 al color 2 a lo largo de los pasos. La interpolación solo ocurre si
    `acceptColors > 1` y el color 2 es válido
    (`engine/src/rgbmatrix.cpp:1333-1347`).
  - Los scripts de api 3 reciben la paleta entera (`engine/src/rgbmatrix.cpp:391-420`).
  - **Defecto del build:** con Qt 6 compila `rgbscriptv4.cpp`
    (`engine/src/CMakeLists.txt:132-139`). Ahí `rgbMapGetColors` nunca se
    asigna, así que las paletas propias de Balls y Plasma no vuelven a los
    colores de la matriz (`engine/src/rgbscriptv4.cpp:199-228`, `:325`).
- **Atributos para la consola.** Color 1 a Color 5, Pattern y las propiedades
  numéricas del script son atributos que un slider en modo de ajuste puede
  mover en vivo (`engine/src/rgbmatrix.cpp:88-97`, `:1077-1175`).

### 2.5 Modo de mezcla y modo de control

- **`blendMode`**: `Normal`, `Mask`, `Additive` o `Subtractive`. El nombre se
  compara sin mayúsculas y uno desconocido se rechaza
  (`server/src/docwriter.cpp:3322-3333`).
- **`controlMode`**: qué canales pinta el mapa (`engine/src/rgbmatrix.cpp:50-56`,
  `:906-992`; se valida en `server/src/docwriter.cpp:3335-3343`).

  | `controlMode` | Canales que pinta |
  |---|---|
  | `RGB` | Los canales R, G y B de la cabeza; si no tiene, los C, M y Y como mezcla sustractiva |
  | `White`, `Amber`, `UV` | Ese canal, con la luminancia del color (BT.601, `engine/src/rgbmatrix.cpp:1018-1032`) |
  | `Dimmer` | El dimmer máster con la luminancia. El dimmer de cabeza va abierto o cerrado; si no hay máster, el de cabeza lleva la luminancia |
  | `Shutter` | El primer canal de shutter de la cabeza, con la luminancia |

### 2.6 Propiedades de los scripts y lo que el documento no escribe

- **Por REST**, las propiedades van como objeto `{"nombre": "valor"}`, siempre
  en texto, y se fijan en la matriz, no en el script
  (`server/src/docwriter.cpp:3400-3415`). Los algoritmos `Text` e `Image` tienen
  sus propios campos: `text {content, font, animation}` e
  `image {file, animation}` (`server/src/docwriter.cpp:3347-3398`).
- **El documento las exporta**: `blendMode`, `controlMode` y `properties`
  (`mcp/src/spec/export.ts:359-365`).
- **El documento no las aplica.** `apply` solo manda `fixtureGroup`, `algorithm`
  y `colors` (`mcp/src/spec/apply.ts:1180-1210`). Además, un cambio solo de
  propiedades no cuenta como diferencia (`apply.ts:1188-1192`).
- Consecuencia: desde el documento, toda matriz queda con mezcla `Normal`,
  control `RGB` y las propiedades por defecto de su script.

### 2.7 Los scripts (`resources/rgbscripts/`)

El nombre que se escribe en `algorithm` es el `algo.name` del script.

- **Sin propiedades.** Los scripts de api 1 no cargan propiedades
  (`engine/src/rgbscript.cpp:204-206`). Para `range`, `values` da `min,max`.
- **Columna «col».** Es `acceptColors`; «—» significa que el script no lo
  declara y el motor usa 2 (`engine/src/rgbscript.cpp:379-389`).
- **Tipos de propiedad.** Solo se reconocen `list`, `range`, `float` y
  `string`; `integer` se descarta (`engine/src/rgbscript.cpp:556-559`,
  `:605-607`). Los scripts instalados solo usan `list` y `range`.

| `algorithm` | api | col | Qué dibuja | Propiedades: nombre = valores (por defecto) |
|---|---|---|---|---|
| `Alternate` (`alternate.js:27`) | 3 | 2 | Bloques alternos de los dos colores, en columnas, filas o damero, que se intercambian | `align` = Left, Centered, Split (Left) `:36-39`; `orientation` = Horizontal, Vertical, Interleaved (Horizontal) `:60-63`; `blockSize` 1-32000 (1) `:83-87`; `offset` 0-32000 (0) `:95-99` |
| `Balls` (`balls.js:27`) | 3 | 5 (0 en Random) | Bolas que rebotan, con borde difuminado y colores sumados | `presetSize` 1-20 (5) `:32-34`; `presetNumber` 1-15 (5) `:35-38`; `presetCollision` = No, Yes (**Yes**: el mapeo está invertido, `:69-76`) `:39-42`; `presetIndex` = User Defined, Random (User Defined) `:44-47` |
| `Blinder` (`blinder.js:28`) | 2 | 2 | Rejilla de bombillas redondas que se encienden mientras sube el fondo | `divisor` 1-30 (1) `:33-34` |
| `Circles` (`circles.js:29`) | 2 | 2 | Círculos que nacen al azar y se expanden | `circlesAmount` 1-10 (3); `circlesSize` 0-32 (0); `fadeMode` = Don't Fade, Fade In, Fade Out, Pulse; `fillCircles` = No, Yes `:33-40` |
| `Circular` (`circular.js:28`) | 2 | 1 | Giros desde el centro | `circularMode` = Radar, Propellor, Spiral Right, Spiral Left, S-Curve Right, S-Curve Left, Rings Spreading, Rings Rotating (Radar); `width` 1-100 (1); `fillMatrix` = No, Yes; `circlesSize` 1-32 (1; en pantalla se llama «Segments»); `divisor` 1-10 (1); `centerRadius` -10-10 (0); `centerGap` 0-100 (0); `fadeMode` = Don't Fade, Fade Left, Fade Right `:33-48` |
| `Even/Odd` (`evenodd.js:32`) | 1 | — | Píxeles pares e impares alternos | — |
| `Fill` (`fill.js:28`) | 2 | — | Llenado de un borde al opuesto | `orientation` = Horizontal, Vertical, Horizontal Reversed, Vertical Reversed `:31-33` |
| `Fill From Center` (`fillfromcenter.js:28`) | 2 | — | Barra que se llena desde el centro hacia los dos lados | `orientation` = Horizontal, Vertical `:31-33` |
| `Fill Unfill` (`fillunfill.js:28`) | 2 | — | Se llena y se vacía en el mismo sentido | `orientation` = Horizontal, Vertical |
| `Fill Unfill From Center` (`fillunfillfromcenter.js:28`) | 2 | — | Se llena y se vacía desde el centro | `orientation` = Horizontal, Vertical |
| `Fill Unfill Squares From Center` (`fillunfillsquaresfromcenter.js:28`) | 1 | — | Cuadrado que crece desde el centro y luego se vacía | — |
| `Fireworks` (`fireworks.js:30`) | 2 | 1 | Cohetes que suben y estallan | `rocketCount` 1-50 (3); `randomColor` = No, Yes (No); `triggerPoint` = Upper Half, Upper Third, Bottom Half, Bottom Third, Centered Third, Full Size (Upper Half); `particleCount` 5-30 (11); `particleSteps` 5-30 (15) `:60-71` |
| `Flying Objects` (`flyingobjects.js:32`) | 2 | 1 | Figuras que vuelan y rebotan | `presetSize` 5-40 (5); `presetNumber` 1-50 (3); `presetRandom` = No, Yes (No); `presetCollision` = No, Yes (No); `selectedAlgo` = Ball, Bell, Candle, Circle, Diamond, Disk, Eye, Flower, Heart, Hexagon, Mask, Pentagon, Ring, Snowflake, Snowman, Square, Star, Steeringwheel, Tornado, Tree, Triangle, Ufo, Ventilator (**Ventilator**: el código pide `"Trees"`, que no existe, y cae al último, `:1003`, `:968-973`) `:994-1006` |
| `Gradient` (`gradient.js:28`) | 2 | 0 | Degradado fijo que se desplaza, con paletas propias | `presetIndex` = Rainbow, Sunset, Abstract, Ocean (Rainbow); `presetSize` 1-40 (5); `orientation` = Horizontal, Vertical, Radial `:32-37` |
| `Lines` (`lines.js:29`) | 2 | 2 | Líneas que brotan al azar y crecen | `linesAmount` 1-200 (3); `linesSize` 1-32 (10); `linesVariability` 0-100 (0); `linesType` = Horizontal, Vertical, Plus, X, Star, Left, Right, Up, Down, UpRight, UpLeft, DownRight, DownLeft; `linesBias` = Random, Top, Bottom, Left, Right, TopLeft, TopRight, BottomLeft, BottomRight; `linesSlide` = None, Up, Down, Left, Right; `linesRollover` = Yes, No (**No**); `fadeMode` = Don't Fade, Fade In, Fade Out `:33-48` |
| `Marquee` (`marquee.js:26`) | 3 | 2 | Marco de color 1 en el borde y luces de color 2 que recorren el perímetro | `depth` 1-10000 (2); `marquee` = None, Forward, Backward (None); `marqueeCount` 1-100 (3) `:30-41` |
| `Noise` (`noise.js:28`) | 2 | 1 | Ruido de brillo aleatorio | `noisePercentage` = Low, Medium, High (High) `:32-35` |
| `One By One` (`onebyone.js:28`) | 2 | — | Un píxel que recorre la matriz en orden de lectura | — |
| `Opposite` (`opposite.js:28`) | 2 | — | Puntos que recorren filas alternas en sentidos opuestos | `orientation` = Horizontal, Vertical `:30-32` |
| `Plasma` (`plasma.js:28`) | 3 | 5 (0 en los presets) | Plasma que fluye entre los colores | `presetIndex` = User Defined, Rainbow, Fire, Abstract, Ocean (User Defined); `presetSize` 1-20 (5); `ramp` 10-30 (20); `stepsize` 1-50 (25; en pantalla «Speed») `:35-51` |
| `Random Column` (`randomcolumn.js:28`) | 1 | — | Una columna al azar por paso | — |
| `Random Fill Column` / `Random Fill Row` / `Random Fill Single` | 1 | — | Columnas, filas o píxeles que se encienden al azar hasta llenar | — |
| `Random Pixel Per Row` (`randompixelperrow.js:27`) | 2 | 1 | Un píxel al azar por fila | — |
| `Random Pixel Per Row Multicolor` | 2 | 0 | Igual, cada fila de un color aleatorio | — |
| `Random Row` / `Random Single` | 1 | — | Una fila o un píxel al azar por paso | — |
| `Sine Wave` (`sinewave.js:28`) | 2 | 2 | Sinusoide que se desplaza | `orientation` = Horizontal, Vertical; `amplitude` 1-100 (100); `frequency` 1-400 (100) `:33-38` |
| `Snow or Bubbles` (`snowbubbles.js:28`) | 2 | 1 | Copos que caen o burbujas que suben | `presetflakes` 10-255 (20); `windchill` = No, Yes; `reverse` = No, Yes; `multiColor` = No, Yes `:34-42` |
| `Squares` (`squares.js:28`) | 2 | 2 | Cuadrados que nacen al azar y se expanden | `squaresAmount` 1-10 (3); `fadeMode` = Don't Fade, Fade In, Fade Out; `fillSquares` = No, Yes `:32-37` |
| `Squares From Center` (`squaresfromcenter.js:28`) | 2 | 2 | Cuadrado que crece desde el centro | `fillSquares` = No, Yes `:32-33` |
| `3D Starfield` (`starfield.js:28`) | 2 | 1 | Estrellas que salen del centro | `StarsAmount` 10-255 (50); `MultiColor` = No, Yes; `InvertBrightness` = Dim->Bright, Bright->Dim `:33-38` |
| `Stripes` (`stripes.js:28`) | 2 | — | Una franja que barre la matriz (el algoritmo por defecto) | `orientation` = Horizontal, Vertical |
| `Stripes From Center` (`stripesfromcenter.js:28`) | 2 | — | Dos franjas que se abren desde el centro | `orientation` = Horizontal, Vertical |
| `Strobe` (`strobe.js:27`) | 2 | 1 | Toda la matriz encendida uno de cada N pasos | `frequency` 2-10 (2) `:31-32` |
| `Vertical fall` (`verticalfall.js:28`, con la f minúscula) | 1 | 1 | Gotas que caen por columnas con estela | — |
| `Waves` (`waves.js:30`) | 2 | — | Onda con cola hacia la derecha, la izquierda, hacia dentro o hacia fuera | `taillength` 0-100 (50); `tailfade` = No, Yes (**Yes**); `direction` = Right, Left, In, Out; `orientation` = Horizontal, Vertical `:34-41` |

Los patrones **simétricos** que hay de serie están en
`Fill From Center`, `Fill Unfill From Center`, `Squares From Center`,
`Stripes From Center`, `Opposite`, `Waves` con `direction: In` u `Out`, y
`Circular`.

### 2.8 Ejemplo: una RGBMatrix como la exporta el documento

```json
{
  "name": "Barrido azul a magenta",
  "type": "RGBMatrix",
  "fadeIn": 0, "fadeOut": 150, "duration": 250,
  "runOrder": "pingpong", "direction": "forward", "tempoType": "time",
  "algorithm": "Stripes",
  "group": "Frontales",
  "colors": ["#0000ff", "#ff00ff"],
  "blendMode": "Normal",
  "controlMode": "RGB",
  "properties": {"orientation": "Horizontal"}
}
```

De este ejemplo, `apply` solo escribe `group`, `algorithm` y `colors`
(`mcp/src/spec/apply.ts:1199-1207`). Los tiempos y la marcha van por el
`PATCH` común. `blendMode`, `controlMode` y `properties` hay que escribirlos
por REST.

---

## 3. Chaser, Sequence, Collection y Show

### 3.1 Chaser: los pasos

- **Campos de un paso** en el documento: `{function, fadeIn, hold, fadeOut,
  duration, note}` (`mcp/src/spec/types.ts:89-98`).
- **Duración del paso.** El motor la calcula como `duration = fadeIn + hold`
  (`engine/src/chaserstep.cpp:32-40`). El `fadeOut` es el fundido de salida de
  la función del paso, que se solapa con la entrada del siguiente.
- **Qué escribe el documento.** Solo `function`, `fadeIn`, `hold` y `fadeOut`
  (`mcp/src/spec/apply.ts:1062-1068`, contra `server/src/apiserver.cpp:1644-1649`).
  `duration` y `note` se exportan pero no se aplican. Si los pasos difieren, se
  borran todos y se rehacen (`apply.ts:1057-1069`).
- **Por REST**, `PATCH /functions/{id}/steps/{i}` escribe también `duration` y
  `note`. Si se toca `duration`, se recalcula `hold`
  (`server/src/docwriter.cpp:3149-3206`).

### 3.2 Modos de velocidad: quién manda en cada tiempo

| Modo | `fadeInMode` / `fadeOutMode` | `durationMode` |
|---|---|---|
| `default` | La función del paso usa **su propio** fundido; el chaser no lo toca | Igual que `common` |
| `common` | Todos los pasos usan el `fadeIn` o `fadeOut` **del chaser** | Todos los pasos duran el `duration` **del chaser** |
| `perstep` | Cada paso usa su `fadeIn` o `fadeOut` | Cada paso dura su `duration` (= `fadeIn + hold`) |

Fuentes: `engine/src/chaserrunner.cpp:122-225`; cadenas en
`server/src/docwriter.cpp:3092-3147` y `server/src/jsonview.cpp:316-318`.

- **Valores por defecto de un chaser nuevo:** `fadeInMode` y `fadeOutMode` en
  `default`, `durationMode` en `common` (`engine/src/chaser.cpp:49-51`). Su
  `duration` vale 0 (`engine/src/function.cpp:87`).
- **`default` solo se puede escribir en `durationMode`**
  (`server/src/docwriter.cpp:3101`). Un chaser al que se le pone `perstep` o
  `common` en los fundidos ya no vuelve a `default` por REST. El export omite
  `default` (`mcp/src/spec/export.ts:309-317`).
- **Trampa probable** (leída en el código, no comprobada en ejecución). Un
  chaser creado por el documento con pasos `{fadeIn, hold, fadeOut}` y sin
  `durationMode` ni `duration` está en `common` con duración 0:
  - El runner para cada paso en cuanto `elapsed >= 0`, sin tratar el 0 de forma
    especial (`engine/src/chaserrunner.cpp:560`, `:795-806`).
  - Los `fadeIn` y `fadeOut` por paso se ignoran, porque los modos están en
    `default`.
  - Así son el ejemplo de `web/src/instrucciones.ts:65-67` y el de
    `docs/api/ejemplo-show.yaml:88-96`.
  - Para que los tiempos por paso cuenten hacen falta
    `"durationMode": "perstep"`, `"fadeInMode": "perstep"` y
    `"fadeOutMode": "perstep"`. Otra opción es `durationMode` en `common` con
    un `duration` distinto de 0 en el chaser. Conviene comprobarlo con
    `orchidctl run` y `orchidctl dmx`.

### 3.3 Marcha, sentido y solapes

- **Un paso cada vez.** El siguiente solo arranca cuando el actual ha parado
  (`engine/src/chaserrunner.cpp:785-843`). No hay pasos simultáneos ni desfase
  entre fixtures dentro de un chaser.
- **Fundido entre escenas.** Entre dos escenas consecutivas, la nueva funde
  desde los valores de la anterior (`engine/src/chaserrunner.cpp:517-538`;
  `engine/src/scene.cpp:749-765`). La anterior cierra con su `fadeOut`
  (`engine/src/scene.cpp:794-815`).
- **`runOrder`:**

  | Valor | Comportamiento | Dónde |
  |---|---|---|
  | `loop` | Repite la lista | `engine/src/chaserrunner.cpp:663-679` |
  | `singleshot` | Termina en el último paso | `:659-662` |
  | `pingpong` | Va y vuelve sin repetir el primero ni el último | `:703-719` |
  | `random` | Baraja y nunca repite el mismo paso dos veces seguidas | `:680-702` |

- **`direction: backward`** recorre la lista al revés
  (`engine/src/chaserrunner.cpp:632-648`).
- **Tap.** Pasa al siguiente paso si ha transcurrido al menos 1/4 del actual
  (`engine/src/chaserrunner.cpp:278-282`).
- **Chaser dentro de otra función.** Si otra función arranca el chaser con
  velocidades impuestas, esas mandan sobre los modos
  (`engine/src/chaserrunner.cpp:125-131`).

### 3.4 Beats contra tiempo

Con `tempoType: beats`, `duration`, `hold` y los fundidos se escriben en
milésimas de beat: un paso de un compás de 4/4 es `duration: 4000`.

- **El avance del paso** cuenta beats del motor (`isBeat`), sumando 1000 por
  beat (`engine/src/chaserrunner.cpp:789-797`).
- **Los fundidos son más delicados.** El chaser pasa a la función del paso su
  propio `tempoType` (`engine/src/chaserrunner.cpp:598-599`), pero la Scene
  convierte sus fundidos según **su** `tempoType`, no el del chaser
  (`engine/src/scene.cpp:776`, `:807`). Un chaser en beats con fundidos
  `perstep` sobre escenas en `time` daría esos fundidos como milisegundos
  literales. Es una inferencia del código, no está probado.
- **El beat** sale del metrónomo interno o del audio
  (`server/src/apiserver.cpp:4323-4383`). Con audio, si se pierde el pulso, el
  reloj lo sostiene al último tempo (`server/src/musicclock.h:52-58`).

### 3.5 Speed dials y la capa de tempo del piloto

- **Qué hace el piloto.** En cada compás, si el tempo está estable, calcula
  `ms = 60000 / BPM / speed`, donde `speed` es la de la regla del **look** que
  suena, o 1 si no tiene regla (`server/src/autopilot.cpp:695-711`).
- **Dónde lo pone.** Ajusta con ese valor **todos** los speed dials con id de la
  consola, «como un tap en el beat»: los multiplicadores de cada dial deciden
  qué significa para cada función que maneja (`server/src/autopilot.cpp:717-735`).
- **Cuándo no cambia nada:**
  - si la diferencia con el último valor es menor del 2 %
    (`server/src/autopilot.cpp:713-715`);
  - si el operador tocó un tempo hace menos de `manualHold` compases
    (`server/src/autopilot.cpp:267-279`).
- **Valores de `speed` en la regla:** 0.25, 0.5, 1, 2 o 4
  (`server/src/autorules.cpp:35`, `:302-308`).
- **Por tanto, una función solo sigue el tempo del piloto** si está en un speed
  dial, o si está en `tempoType: beats` y el pulso viene del audio. El piloto
  no cambia el BPM del motor.
- **Los speed dials no se pueden configurar** ni por REST ni por documento.
  Solo valen los que ya vengan en el `.qxw` (5.5).

### 3.6 Sequence

- **Qué es.** Un chaser atado a **una** escena: cada paso lleva sus propios
  valores DMX de esa escena (`server/src/jsonview.cpp:577-623`;
  `engine/src/chaserrunner.cpp:570-577`).
- **El documento no la reproduce:**
  - Exporta `scene`, pero no la aplica: `apply` trata la Sequence como un
    chaser y no llama a `setSequenceScene` (`mcp/src/spec/apply.ts:1030-1072`).
  - Los valores de cada paso solo se escriben por REST, con
    `PUT /functions/{id}/steps/{i}/values` (`server/src/apiserver.cpp:1724-1761`).
- **Desde una matriz.** `POST /functions/{id}/bake` convierte una matriz en un
  par Scene + Sequence (`server/src/apiserver.cpp:1966-1989`).

### 3.7 Collection

- **Arranque.** Arranca **todos** sus miembros en el mismo tick, sin escalonar
  ni desfasar (`engine/src/collection.cpp:317`).
- **Fin.** Termina cuando han parado todos (`engine/src/collection.cpp:369-375`).
- **Intensidad.** Su intensidad se propaga a los miembros
  (`engine/src/collection.cpp:429-449`).
- **En el documento** son los `members`, por nombre
  (`mcp/src/spec/apply.ts:1074-1096`).

### 3.8 Show (línea de tiempo)

- **Fuera del documento.** El cuerpo de un Show, con sus pistas y sus barras, no
  está en el documento (`mcp/src/spec/export.ts:9-13`; `apply.ts:1212-1216`).
- **Por REST:**
  - pistas e ítems (`server/src/docwriter.h:445-496`);
  - tipos que se pueden colocar en una pista: Scene, Chaser, Sequence, Audio,
    Video, RGBMatrix y EFX (`server/src/docwriter.cpp:1574-1589`);
  - `timeDivision` y `bpm` con `PATCH /functions/{id}`
    (`server/src/apiserver.cpp:1541-1557`).

### 3.9 Ejemplo: un chaser en beats como debería escribirse

```json
{
  "name": "Persecución a negras",
  "type": "Chaser",
  "runOrder": "loop",
  "direction": "forward",
  "tempoType": "beats",
  "fadeInMode": "perstep",
  "fadeOutMode": "perstep",
  "durationMode": "perstep",
  "steps": [
    {"function": "Azul frontal", "fadeIn": 250, "hold": 750, "fadeOut": 250},
    {"function": "Ámbar frontal", "fadeIn": 250, "hold": 750, "fadeOut": 250}
  ],
  "auto": {"role": "look", "energy": ["mid", "high"], "enter": "phrase", "speed": 1}
}
```

Cada paso dura 250 + 750 = 1000, es decir, un beat. Las escenas de los pasos
deberían estar también en `beats` (ver 3.4).

---

## 4. Scene

### 4.1 Valores

- **Qué escribe el documento.** Valores `{fixture, channel, value}` de 0 a 255.
  `channel` va por nombre del canal en el modo de la fixture, o por índice
  desde 0 (`mcp/src/spec/types.ts:82-87`).
- **La escena se describe entera.** Lo que tiene la escena y el documento no
  menciona se quita (`mcp/src/spec/apply.ts:974-980`).
- **Por REST.** `POST /functions/{id}/values`; `value: -1` quita un canal
  (`server/src/docwriter.cpp:2417-2457`).

### 4.2 Fundidos

- **Un solo fundido por escena.** Un `fadeIn` y un `fadeOut` para la escena
  entera. No hay retardo ni tiempo por canal o por fixture
  (`engine/src/scene.cpp:833-857`, `:794-815`).
- **Canales que no funden** según su perfil, como ruedas o gobos, saltan
  directamente (`engine/src/scene.cpp:770-773`;
  `engine/src/fadechannel.cpp:178-179`).
- **En `beats`**, el fundido de entrada se recorta para acabar en un beat
  (`engine/src/scene.cpp:776-785`).

### 4.3 HTP y LTP

- **Cómo decide el motor.** Un canal del grupo Intensidad es HTP: gana el
  valor más alto. El resto es LTP: gana el último que escribe. Cada fixture
  puede forzar canales a HTP o a LTP (`engine/src/fadechannel.cpp:181-195`).
- **El color también es HTP.** Los canales de color de los perfiles de QLC+
  son del grupo Intensidad. Por eso una escena azul encima de un chaser rojo da
  magenta (`AGENTS.md:394-400`; `web/src/instrucciones.ts:49`).

### 4.4 Paletas de color (`override`)

- **Cómo se monta.** Una paleta es una escena con **solo** los canales de color
  de cada cabeza, sin dimmer, pan ni tilt. Va en un botón con
  `action: "override"`.
- **Qué hace.** Se queda **encima** de todo lo que corre, con sus canales
  escritos después y con LTP forzado, hasta la siguiente pulsación
  (`AGENTS.md:394-405`).
- **En el motor** es el *flash* de la escena con `override` y `forceLTP`
  (`engine/src/scene.cpp:650-717`). En la Collection, el `override` solo lo
  tiene una escena; sobre otra función se comporta como `toggle`
  (`AGENTS.md:422-431`).
- **Las paletas del motor, `QLCPalette`**, son otra cosa: valores con nombre
  (`Color`, `PanTilt`, `Position3D`, `Shutter`, etc.) a los que hace referencia
  una escena (`server/src/docwriter.h:385-399`; `engine/src/scene.cpp:837-848`).
  - Existen por REST, en `PUT /functions/{id}/body` con
    `{"palettes": [...], "fixtures": [...]}` (`server/src/apiserver.cpp:2229-2250`).
  - El documento no las tiene (`mcp/src/spec/types.ts:157-208`, `:234-250`).
  - El piloto tampoco las usa (`docs/planning/F12-piloto-automatico.md:473`).

---

## 5. Consola virtual

### 5.1 Dónde se escribe

- **Por REST.** Hay un solo punto de escritura: `PATCH /api/v1/vc/widgets/{id}`
  (`server/src/apiserver.cpp:826-859`), que pasa por `VcPatch::applyPatch`
  (`server/src/vcpatch.cpp:645-1163`). `POST /api/v1/vc/widgets {type, parent,
  …}` usa el mismo camino sobre un widget en blanco
  (`server/src/apiserver.cpp:802-824`; `server/src/vcpatch.cpp:1350-1356`).
- **Por documento.** `apply` reenvía solo 13 claves más los hijos
  (`mcp/src/spec/apply.ts:1289-1311`; `mcp/src/spec/types.ts:210-228`):

  ```text
  caption, functionId, chaserId, action, sliderMode, background,
  foreground, font, page, pages, geometry, input, levelChannels (+ children)
  ```

  Las funciones y fixtures van por nombre.
- **Identidad de un widget.** Un widget se reconoce por `(type, caption)`
  dentro de su marco, con `type` en minúsculas como lo devuelve `GET /vc`
  (`mcp/src/spec/apply.ts:1248-1258`; `web/src/instrucciones.ts:76-77`). Si se
  escribe `Button` en vez de `button`, cada aplicación crea un duplicado
  (`apply.ts:1317`, `:1325-1329`).
- **Proyecto sin consola.** Si el proyecto no tiene `<VirtualConsole>`,
  `GET /vc` contesta 404 y la sección `console` no hace nada, sin dar error
  (`apply.ts:1261-1266`). El andamiaje solo lo crea `POST /vc/widgets`
  (`server/src/enginehost.cpp:1571-1587`).
- **Segunda pasada.** Los hijos de un marco recién creado, y las funciones que
  crea el mismo documento, se resuelven en la pasada siguiente
  (`apply.ts:1268-1273`, `:1333-1340`). El asistente aplica hasta cuatro
  pasadas (`web/src/herramientas.ts:221-226`).
- **Nada se borra.** El documento no borra widgets, ni siquiera con `prune`
  (`apply.ts:1259-1387`).

### 5.2 Tipos de widget

Los tags son los de `server/src/vcpatch.cpp:41-52` y
`server/src/virtualconsole.cpp:58-70`. `GET /vc` devuelve el tipo en
minúsculas (`server/src/virtualconsole.cpp:40-45`).

| `type` | Qué se puede escribir | Por documento |
|---|---|---|
| `frame`, `soloframe` | Apariencia, `pages`, `pagesLoop`, `pageInputs`, `pageShortcuts`. Son los únicos tipos con hijos (`vcpatch.cpp:60-64`, `:730-808`) | `pages`, `page` de los hijos, `children` |
| `button` | Función, `action`, `flashOverride`, `flashForceLTP`, `startupIntensity`, tecla, input | Función, `action`, input |
| `slider` | `sliderMode`, `levelChannels`, `adjust`, `sliderStyle` (`Knob` o `Slider`: el knob es un slider, `vcpatch.cpp:1069-1082`), función de playback | Función, `sliderMode`, `levelChannels`, input |
| `label` | Texto y apariencia | Sí |
| `speeddial` | **Nada funcional** (5.5) | No |
| `cuelist` | `chaserId`, `sideFaderMode` (`None`, `Crossfade`, `Steps`) (`vcpatch.cpp:280-284`, `:923-943`) | `chaserId` |
| `xypad` | `padHeads`, `padPresets` (`vcpatch.cpp:813-921`); `GET` solo devuelve un recuento (`jsonview.cpp:1266-1295`) | No |
| `clock` | `clockType` (`Clock`, `Stopwatch`, `Countdown`), `clockTime`, `schedules` (`vcpatch.cpp:397-439`, `:999-1037`) | No |
| `audiotriggers` | Solo lectura (`virtualconsole.cpp:464-510`) | No |
| `matrix` (la «Animation» de la UI) | `functionId` se rechaza: `bindFunction` solo acepta botones, sliders y cue lists (`vcpatch.cpp:263-289`); sus presets solo se leen (`virtualconsole.cpp:431-463`) | No, aunque `types.ts:213` lo sugiera |

### 5.3 Acciones de botón

Se aceptan `Toggle`, `Flash`, `Override`, `Blackout` y `StopAll`, sin
distinguir mayúsculas, y se guardan con la caja que se escribió
(`server/src/vcpatch.cpp:298-311`). `GET /vc` los devuelve como están en el
fichero, así que el documento debe escribirlos capitalizados; si no, la
comparación ve una diferencia en cada pasada (`apply.ts:1351-1352`).

| `action` | Qué hace en el daemon (`server/src/widgetactions.cpp:189-279`) |
|---|---|
| `Toggle` | Actúa al pulsar; la suelta se ignora. Si la función corre, la para; si no, la arranca aplicando la regla de marco solo. |
| `Flash` | Sigue los dos flancos. Sobre una **escena** usa el flash del motor con `flashOverride` y `flashForceLTP`, **sin** la regla solo. Sobre otra función la arranca mientras se sujeta, **con** la regla solo (`widgetactions.cpp:115-134`). |
| `Override` | La paleta. Ver la tabla siguiente. |
| `Blackout` | Invierte el blackout al pulsar (`widgetactions.cpp:243-249`). |
| `StopAll` | Avisa al piloto, suelta todos los overrides y para todo **sin fundido** (`widgetactions.cpp:251-255`; `server/src/enginehost.cpp:618-631`). |

**Cómo funciona `Override`:**

| Aspecto | Comportamiento | Dónde |
|---|---|---|
| Ciclo | La primera pulsación la deja encima; la siguiente la suelta | `widgetactions.cpp:221-241` |
| Solo escenas | Sobre otra función se comporta como `Toggle` | `widgetactions.cpp:146-152` |
| Encendido | `flash(override=true, forceLTP=true)`, y se marca como enganchado | `widgetactions.cpp:166-167` |
| Capa | Sus canales se escriben después de todo lo que corre y sustituyen la mezcla HTP | `server/src/enginehost.h:284-296` |
| En un marco solo | Pulsar una paleta suelta solo las paletas hermanas enganchadas; arrancar un toggle suelta las paletas hermanas | `widgetactions.cpp:84-88`, `:157-164` |
| Al abrir el `.qxw` en QLC+ | Se lee como `Toggle` | `vcpatch.cpp:296-297` |

**Opciones que solo existen por REST:**

- `flashOverride` y `flashForceLTP`: booleanos, guardados en `<Action>`
  (`vcpatch.cpp:948-966`).
- `startupIntensity`: `{enabled, value: 0..100}` o `null`. Se aplica como
  `adjustAttribute(value/100, Intensity)` al arrancar y vuelve a 1.0 al parar
  (`vcpatch.cpp:970-994`; `widgetactions.cpp:264-277`).

Cualquier pulsación avisa al piloto (`widgetactions.cpp:198-199`).

### 5.4 Sliders

Modos: `Level`, `Playback`, `Submaster`, `GrandMaster` y `Adjust`
(`server/src/vcpatch.cpp:322-347`). `GET /vc` los devuelve en minúsculas
(`server/src/virtualconsole.cpp:340`). El valor va de 0 a 255
(`server/src/apiserver.cpp:941-943`).

| `sliderMode` | Qué hace | Dónde |
|---|---|---|
| `level` | Sujeta **todos** sus `levelChannels` a un único valor. Los límites `LowLimit` y `HighLimit` no se aplican | `server/src/levelsource.h:72-73`, `:119-122`; `enginehost.cpp:815-823` |
| `playback` | A 0 para la función. Por encima la arranca con intensidad `nivel/255 × submaster` | `server/src/levelsource.cpp:485-503` |
| `submaster` | Escala botones, cue lists, playbacks y faders de nivel de su marco y de todo lo que cuelga debajo | `server/src/enginehost.cpp:789-904` |
| `grandmaster` | El grand master | `server/src/enginehost.cpp:452-457` |
| `adjust` | `adjustAttribute(valor/255, atributo)` de una función: intensidad, color 1-5 o propiedades de una matriz, etc. Se configura con `adjust: {function, attribute}`, solo por REST | `server/src/enginehost.cpp:459-469`; `vcpatch.cpp:1041-1064` |

- `levelChannels`: `[{fixture, channel}]`, con el canal contado desde 0. En el
  documento van por nombre (`mcp/src/spec/types.ts:219`). Un nombre que no
  existe se descarta sin aviso (`apply.ts:1304-1310`).
- Dos widgets sobre la misma función comparten un solo hueco de intensidad, y
  gana el último que escribe (`server/src/levelsource.cpp:507-528`).

### 5.5 Speed dial

- **Lo que lee de un `.qxw`** (`server/src/virtualconsole.cpp:266-326`;
  `server/src/jsonview.cpp:1303-1320`):
  - `speedTargets [{functionId, fadeIn, fadeOut, duration}]`, donde cada número
    es el índice de un multiplicador;
  - `speedMs`;
  - `speedMin` y `speedMax`.
- **Multiplicadores** (`server/src/enginehost.cpp:1126-1129`), aplicados con
  `setFadeInSpeed`, `setFadeOutSpeed` y `setDuration`
  (`server/src/enginehost.cpp:1141-1157`):

  | Índice | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | Factor | no toca esa velocidad | 0 | 1/16 | 1/8 | 1/4 | 1/2 | 1 | 2 | 4 | 8 | 16 |

- **Entradas externas.** `speedInputs` las devuelve con nombre: `tap`,
  `multiply`, `divide` y `reset` (`server/src/jsonview.cpp:1079-1095`).

  | Control | Comportamiento (`server/src/enginehost.cpp:1196-1243`) |
  |---|---|
  | `tap` | Media de los últimos 4 intervalos. Uno de menos de 100 ms o de más de 3000 ms reinicia la cuenta |
  | `multiply` | ×2 en milisegundos, es decir, la mitad de velocidad |
  | `divide` | ÷2 en milisegundos, es decir, el doble de velocidad |
  | `reset` | Vuelve al `<Time>` del fichero, o a 1000 ms |
  | Recorte | Entre `max(speedMin, 50)` y `speedMax` (60000 si no hay) |

- **Hueco grave:** ni el REST ni el documento pueden escribir las funciones, los
  multiplicadores, el tiempo, los límites ni las entradas de un speed dial.
  - `applyPatch` no tiene ninguna clave para ello, y `functionId` se rechaza
    (`server/src/vcpatch.cpp:286-288`).
  - Un speed dial creado por la API no mueve nada: `setSpeedDial` devuelve
    `false` sin targets (`server/src/enginehost.cpp:1139`).
  - Por tanto, la capa de tempo del piloto solo sirve con speed dials que ya
    vengan configurados en el `.qxw`.
  - Las entradas anidadas al estilo de QLC+ 4 (`<Tap><Input/></Tap>`, etc.) no
    se leen (`server/src/virtualconsole.cpp:171-182`, `:641-644`).
- **Por dónde se mueve:** por MIDI y por WebSocket (`server/src/inputrouter.cpp:149-157`;
  `server/src/livefeed.cpp:871-898`). No hay ruta REST.

### 5.6 Marcos, marcos solo y páginas

- **Páginas.**
  - `pages` va de 0 a 64; un valor ≤ 1 quita las páginas. Cada hijo dice en qué
    página vive con `page`, y el 0 se escribe sin atributo
    (`server/src/vcpatch.cpp:655-668`, `:730-747`).
  - `pagesLoop`, `pageInputs` (un objeto `{next, prev}`) y `pageShortcuts` solo
    se escriben por REST (`vcpatch.cpp:749-808`).
  - La página actual es estado de ejecución: se cambia por MIDI o por WebSocket
    (`server/src/enginehost.cpp:409-448`; `server/src/livefeed.cpp:855-869`).
  - **El router no mira la página:** un control asignado a widgets de varias
    páginas los dispara todos (`server/src/inputrouter.cpp:72-122`).
- **La regla solo** (`server/src/enginehost.cpp:1288-1333`):
  - Los hermanos de una función son todas las funciones del subárbol del marco
    solo, por profundo que esté.
  - Gana el marco solo **más exterior** que la contiene.
  - Dos marcos solo anidados no son independientes: un toggle del marco
    interior para los toggles del exterior.
  - Las paletas `Override` anidadas sí funcionan como dice `AGENTS.md:422-431`,
    porque un override solo suelta overrides.
  - Para tener grupos solo independientes de toggles, hay que ponerlos lado a
    lado.
- **Collections.** Al arrancar una Collection, la regla solo se aplica a cada
  miembro, de forma recursiva (`server/src/widgetactions.cpp:34-90`).
- **Lo que no conoce la regla solo.** `POST /functions/{id}/start` no la
  aplica: solo la aplican las pulsaciones, el MIDI y el WebSocket. El daemon
  no lee ni escribe `Mixing` ni `ExcludeMonitored` del marco solo de QLC+.

### 5.7 Cue list, XY pad y reloj

- **Cue list.**
  - El transporte (`play`, `stop`, `next`, `previous`, `step`, fader lateral)
    solo va por WebSocket (`server/src/livefeed.cpp:738-853`).
  - Sus entradas MIDI no se encaminan (`server/src/inputrouter.cpp:105-121`).
  - Las entradas `<Next>` y `<Previous>` de QLC+ se leen como pasapáginas y no
    hacen nada (`server/src/virtualconsole.cpp:527-562`;
    `server/src/enginehost.cpp:436-437`).
- **XY pad.** Se mueve por WebSocket (`server/src/livefeed.cpp:633-667`). Su
  input no se encamina.
- **Reloj.**
  - `schedules: [{function, start: "HH:mm:ss", stop?, weekFlags?}]`. En
    `weekFlags`, el bit 0 es lunes, el bit 6 domingo y el bit 7 repetir
    (`server/src/vcpatch.cpp:999-1037`; `server/src/virtualconsole.h:125-127`).
  - Solo por REST.

### 5.8 Entrada MIDI y feedback

- **Forma.** `input: {universe, channel, lower?, upper?}` o `null`, que lo
  borra (`server/src/vcpatch.cpp:574-635`).
  - **Un solo input por widget:** el nuevo sustituye al anterior (`vcpatch.cpp:603`).
  - `lower` y `upper`, de 0 a 255, son lo que se envía de vuelta al apagar y al
    encender. El documento los pasa porque reenvía el objeto entero
    (`apply.ts:1300`), aunque no estén en `WidgetSpec`.
- **El universo de entrada no se convierte a base 1.** Se escribe y se lee tal
  cual (`vcpatch.cpp:603-605`; `jsonview.cpp:1061-1069`), y el router lo compara
  con el universo crudo del motor (`server/src/enginehost.cpp:215-219`). Siguiendo
  la convención de QLC+, el primero es el 0. Lo seguro es aprender el control
  pulsándolo.
- **Numeración del canal MIDI** (`plugins/midi/src/common/midiprotocol.h:130-148`):

  | Mensaje MIDI | Canal de entrada |
  |---|---|
  | CC n | n |
  | Nota n | 128 + n |
  | Aftertouch de nota | 256 + n |
  | Program change | 384 + n |
  | Aftertouch de canal | 512 |
  | Pitch wheel | 513 |
  | Beat clock (start / beat / stop) | 529 / 530 / 531 |

  En modo OMNI el canal MIDI va en los bits 12-15. Los valores MIDI de 0-127 se
  llevan a 0-255 (`midiprotocol.h:91-94`).
- **Feedback.**
  - El patch de feedback del universo sí está en el documento
    (`mcp/src/spec/types.ts:58-64`).
  - El daemon solo envía el eco de los **botones**, y solo cuando la pulsación
    llegó por el propio router (`server/src/inputrouter.cpp:170-203`).
  - No encontré el eco de los sliders: ni faders motorizados ni cambios hechos
    desde la web. Es una conclusión de confianza media, porque no se recorrió
    todo el árbol, y contradice `AGENTS.md:338-340`.

---

## 6. Piloto automático

### 6.1 La regla de una función (`auto:` dentro de la función)

| Campo | Valores | Por defecto | Dónde |
|---|---|---|---|
| `role` | `look`, `color`, `position`, `accent`. Es el único obligatorio | — | `server/src/autorules.cpp:164-177`, `:230-239` |
| `energy` | Lista de `low`, `mid` y `high`. Vacía u omitida significa todas | Todas | `server/src/autorules.cpp:48-68`, `:241-259` |
| `enter` | `bar`, `phrase`, `section`, `drop`, `break` | `phrase`; `drop` si es `accent` | `server/src/autorules.cpp:133-147`, `:196-211` |
| `hold.min` | Compases, de 1 a 1024. En un `accent` es lo que dura el flash | 8; 1 si es `accent` | `server/src/autorules.h:54-58`; `autorules.cpp:282-286` |
| `hold.max` | 0 (sin límite) o entre `hold.min` y 4096 | 32; 0 si es `accent` | `server/src/autorules.cpp:287-292` |
| `weight` | De 1 a 10: su parte en el sorteo | 1 | `server/src/autorules.cpp:294-300` |
| `speed` | 0.25, 0.5, 1, 2 o 4: multiplica el tempo de los speed dials mientras suena (solo cuenta en el look) | 1 | `server/src/autorules.cpp:35`, `:302-308`; `server/src/autopilot.cpp:707-711` |

- **Valores por defecto en el documento.** Los rellena `completeRule`
  (`mcp/src/spec/auto.ts:31-46`), y `exportRule` los omite al exportar
  (`:67-78`). `auto: null` quita la regla (`:320-332`).
- **Cómo usa cada capa sus funciones:**

  | Capa | Cómo pone la función | Dónde |
  |---|---|---|
  | `look`, `position` | La arranca y para la anterior de la capa | `server/src/autopilot.cpp:466-472` |
  | `color` | La deja encima con `override` y suelta las demás paletas | `server/src/autopilot.cpp:461-465` |
  | `accent` | Flash con override y LTP forzado durante `hold.min` compases | `server/src/autopilot.cpp:685-692` |

  Una paleta de color «está arriba» solo si es una escena con el override
  enganchado (`server/src/autopilot.cpp:370-375`).

### 6.2 Cómo decide (en cada compás)

- **Primero los momentos marcados.** En un *drop* o un *break*, las funciones
  con `enter: drop` o `break` que valen para la energía actual tienen
  prioridad, aunque el `hold` diga otra cosa (`server/src/autopilot.cpp:513-529`).
- **Cuándo cambia.** Una capa cambia si:
  - está vacía;
  - la energía ya no encaja con lo que suena;
  - se ha llegado a `hold.max`;
  - se pidió `next`.

  Si no, espera a `hold.min`, y luego a la línea de la candidata: `bar`, frase o
  sección (`server/src/autopilot.cpp:531-570`).
- **Si no hay candidatas:**
  - en la capa de looks, si no suena nada, se ignora la energía para no dejar el
    escenario a oscuras;
  - en `color` y `position`, se suelta la que había y queda la del look
    (`server/src/autopilot.cpp:572-602`).
- **Cómo elige:**
  - `order: sequence` toma la siguiente por id;
  - `random` sortea por `weight` y no repite la anterior
    (`server/src/autopilot.cpp:378-422`).
- **Orden en cada compás:** look, se vuelve a poner la paleta si el look la
  soltó, position, color, accents y tempo (`server/src/autopilot.cpp:740-773`).
- **Al armar** actúa en el primer beat, no en el primer compás
  (`server/src/autopilot.cpp:113-116`, `:742`).
- **El momento musical** (`server/src/musicclock.h:68-80`):
  - `beat` y `bar` son posiciones dentro del compás y de la frase;
  - `section` es un cambio de nivel de energía;
  - `drop` y `breakdown` son eventos.

### 6.3 Ajustes del show (`autopilot:`)

| Campo | Rango | Por defecto | Dónde |
|---|---|---|---|
| `beatsPerBar` | 1-16 | 4 | `server/src/autorules.h:90`; `autorules.cpp:373-381` |
| `barsPerPhrase` | 1-64 | 8 | `server/src/autorules.h:91`; `autorules.cpp:383-391` |
| `manualHold` | 0-1024 compases. 0 significa que el operador no le quita la capa | 16 | `server/src/autorules.h:94`; `autorules.cpp:393-401`; `autopilot.cpp:253-255` |
| `layers.look` | `{enabled, order: random\|sequence}` | `{true, random}` | `server/src/autorules.cpp:318-325`, `:80-126` |
| `layers.color` | Igual | `{true, sequence}` | `server/src/autorules.cpp:323` |
| `layers.position` | Igual | `{true, random}` | — |
| `layers.accent` | `{enabled}`, sin orden | `{false}` | `server/src/autorules.cpp:324` |
| `layers.tempo` | `{enabled}`, sin orden | `{true}` | — |
| `silence.after` | 0-600 segundos. 0 es nunca | 0 | `server/src/autorules.cpp:441-449` |
| `silence.function` | Nombre de la función que se deja en el silencio, o `null` | `null` | `server/src/autorules.cpp:451-467`; `mcp/src/spec/auto.ts:363-370` |

- **En silencio** se baja todo y se arranca la función de silencio; al volver
  la música, se para (`server/src/autopilot.cpp:326-358`).
- **El operador gana.** Una pulsación manual en una capa se la quita al piloto
  `manualHold` compases. Si la función no tiene regla, se usa la de sus
  hermanas de marco solo (`server/src/autopilot.cpp:221-265`). STOP ALL desarma
  el piloto (`:281-286`).
- **Armar no es una edición** y un proyecto nunca carga armado
  (`server/src/autopilot.h:50-56`; `server/src/autopilot.cpp:307-324`).
- **Proponer roles.** `GET /auto/suggest` propone un rol mirando qué canales
  escribe cada función: solo color, solo pan y tilt, o solo shutter
  (`server/src/autorules.h:196-204`; `AGENTS.md:483-486`).

---

## 7. Huecos: lo que un diseñador hace a menudo y aquí no se expresa, o se expresa mal

Cada hueco indica la capa donde falta: **M** = motor, **R** = REST, **D** =
documento, y por tanto el asistente.

### 7.1 Efectos

1. **Abanico o desfase por cabeza en un EFX (D).** El motor y el REST lo tienen
   (`offsets`), pero el documento solo escribe ids de fixtures
   (`mcp/src/spec/apply.ts:1166-1174`). Además:
   - El REST mete cada fixture solo con su cabeza 0
     (`server/src/docwriter.cpp:3017`), así que una barra de varias cabezas no
     se puede repartir.
   - `propagation` solo se aplica junto con otro cambio
     (`apply.ts:1149-1153`).
2. **EFX al beat (M).** El EFX ignora `tempoType`: su ciclo va en milisegundos
   (`engine/src/efx.cpp:146-151`, `engine/src/efxfixture.cpp:473-508`). Solo
   sigue el tempo si un speed dial le pone la `duration`, y entonces no queda
   anclado a la fase del compás.
3. **Desfase y simetría en un chaser (M).** El chaser ejecuta un solo paso cada
   vez (`engine/src/chaserrunner.cpp:785-843`) y la Collection arranca todo a
   la vez (`engine/src/collection.cpp:317`). No existe «el mismo paso con
   retardo por fixture» ni un espejo. Las alternativas:
   - escenas por fixture como pasos;
   - una Sequence (no se escribe desde el documento, 3.6);
   - una RGBMatrix con un script simétrico (2.7);
   - un EFX en modo Dimmer o RGB con `Serial` o `Asymmetric`.
4. **Abanico de valores (M, R, D).** No hay ninguna herramienta que reparta un
   valor entre fixtures, como pan de -30° a +30° o un degradado de intensidad.
   Hay que escribirlo canal a canal en una escena (`mcp/src/spec/types.ts:82-87`).
5. **Efectos sobre gobo, prisma, zoom, foco, iris o CTO (M).** El EFX solo tiene
   los modos Position, Dimmer y RGB (`engine/src/efxfixture.h:57-62`). La
   matriz solo pinta RGB, White, Amber, UV, Dimmer o Shutter
   (`engine/src/rgbmatrix.h:348-356`). Para el resto quedan los chasers de
   escenas.
6. **Efectos de color o dimmer en un EFX (D).** Existen los modos `Dimmer` y
   `RGB`, pero el documento no puede elegir el modo: queda el primero
   disponible (`engine/src/efxfixture.cpp:107-124`). Un cabezal móvil siempre
   queda en `Position`.
7. **`DimmerControl` del EFX (R, D).** Lo implementó este fork, pero solo existe
   en el `.qxw` (`engine/src/efx.cpp:910-911`). No hay clave para leerlo ni
   escribirlo (`server/src/docwriter.cpp:2871-3027`, `server/src/jsonview.cpp:391-435`).
8. **Modo relativo del EFX (D).** El REST lo escribe, pero no lo lee ni lo
   exporta (`server/src/jsonview.cpp:391-435`). Una figura sobre una posición
   de paleta no se ve en el documento.
9. **`fadeOut` del EFX (M).** No existe; al parar, el movimiento se suelta en
   seco (`engine/src/efx.cpp:1204-1221`).

### 7.2 Matrices

10. **Rejilla de la matriz (D).** Las `cells` y las cabezas se exportan pero no
    se aplican (`mcp/src/spec/apply.ts:780-813`). Un grupo de barras
    multicabeza no se puede dibujar como columnas desde el documento.
11. **Modo de control, mezcla y propiedades (D).** Se exportan y no se aplican
    (`mcp/src/spec/apply.ts:1180-1210`). Desde el documento no se pueden hacer
    efectos de dimmer, shutter o blanco con la matriz, ni capas `Mask` o
    `Additive`, ni ajustar la dirección o el tamaño de un script.
12. **Vaciar un color de la matriz (R, D).** Una cadena vacía deja el color como
    estaba (`server/src/docwriter.cpp:2591-2592`).

### 7.3 Chasers y tempo

13. **Tiempos por paso del chaser (D).** Los modos nacen en `default` y en
    `common` con duración 0 (`engine/src/chaser.cpp:49-51`), y el documento no
    pone otros por su cuenta. Los ejemplos que lee el asistente no los ponen
    (3.2). El paso `duration` y `note` no se aplican (`apply.ts:1062-1068`). Una
    vez puestos en `perstep`, los fundidos no vuelven a `default`
    (`server/src/docwriter.cpp:3101`).
14. **Multiplicador de BPM por paso (M).** Un paso no tiene velocidad propia
    (`engine/src/chaserstep.cpp:32-40`). Los multiplicadores solo existen en el
    speed dial (sección 5) y en la regla del piloto, y esta solo cuenta para el
    look que suena (`server/src/autopilot.cpp:707-711`).
15. **Fundidos en beats dentro de un chaser en beats (M).** La escena convierte
    según su propio `tempoType` (`engine/src/scene.cpp:776`). Es fácil
    mezclarlos (3.4).
16. **Pulso y BPM (D).** La fuente del beat y el BPM no están en el documento
    (`mcp/src/spec/types.ts:234-250`; `server/src/apiserver.cpp:4340-4383`). El
    piloto no cambia el BPM del motor; solo mueve speed dials
    (`server/src/autopilot.cpp:695-738`).
17. **Fase musical (M).** No hay manera de decir «arranca en el uno» o «este
    efecto dura una frase». Las funciones arrancan cuando se pulsan; solo el
    piloto espera a la línea del compás (`server/src/autopilot.cpp:740-743`), y
    el «uno» es una estimación (`server/src/musicclock.h:47-48`).

### 7.4 Paletas, escenas y show

18. **Paletas a las que hacen referencia los efectos (M, D).** Las `QLCPalette`
    solo las usan las escenas (`engine/src/scene.cpp:837-848`). Un EFX o una
    matriz no pueden usar «la paleta Azul» ni «la posición Batería», y el
    documento no tiene paletas. La paleta de color del piloto es una escena
    (`docs/planning/F12-piloto-automatico.md:473`).
19. **Retardo y fundido por fixture en una escena (M).** Hay un `fadeIn` y un
    `fadeOut` por escena, sin retardo ni fundido por canal o por fixture
    (`engine/src/scene.cpp:833-857`).
20. **Sequence y Show (D).** El documento no escribe la escena a la que va
    atada una Sequence, ni sus valores por paso, ni el cuerpo de un Show
    (`mcp/src/spec/apply.ts:1030-1072`, `:1212-1216`).
21. **Mezcla en escenas y EFX (R).** El motor tiene `blendMode` en todas las
    funciones, pero el REST solo lo expone en la matriz
    (`server/src/jsonview.cpp:464`).
22. **Propagación por EFX: reparto irregular (M).** El desfase es de 1/(n+1),
    no de 1/n, y la vista previa usa 1/n (`engine/src/efxfixture.cpp:385` frente
    a `engine/src/efx.cpp:263-266`). Un abanico «perfecto» de 360° no sale con
    `Serial` ni con `Asymmetric`. Hay que escribir los offsets por cabeza, solo
    por REST.

### 7.5 Consola

23. **Speed dials (R, D).** No se puede escribir nada funcional: ni las
    funciones, ni los multiplicadores, ni el tap. Un dial nuevo no mueve nada
    (`server/src/vcpatch.cpp:286-288`; `server/src/enginehost.cpp:1139`). La
    capa de tempo del piloto depende de diales que vengan hechos en el `.qxw`.
24. **Matiz de los botones (D).** No se pueden escribir `flashOverride`,
    `flashForceLTP` ni `startupIntensity`; un `Flash` sobre una escena usa los
    valores que tenga (`server/src/vcpatch.cpp:948-994`;
    `mcp/src/spec/apply.ts:1289-1311`). `StopAll` siempre corta sin fundido
    (`server/src/widgetactions.cpp:251-255`).
25. **Sliders de ajuste (D).** El modo `adjust` existe, pero el atributo que
    mueve (`adjust: {function, attribute}`) solo se escribe por REST
    (`server/src/vcpatch.cpp:1041-1064`). Desde el documento no se puede montar
    un fader de tamaño de EFX ni de velocidad de matriz.
26. **Límites y curvas de los sliders (M, R, D).** No hay límites en los faders
    de nivel ni curvas de respuesta (`server/src/levelsource.h:72-73`).
27. **Marcos solo anidados (M).** Gana el marco solo más exterior
    (`server/src/enginehost.cpp:1288-1333`). Un banco de looks con sub-bancos
    solo independientes no se puede anidar; hay que ponerlos lado a lado.
28. **Un control por widget, y páginas que no aíslan (M).** Hay un solo input
    por widget (`server/src/vcpatch.cpp:603`), y el router dispara el control en
    todas las páginas (`server/src/inputrouter.cpp:72-122`).
29. **Cue lists y XY pads sin MIDI (M).** Sus entradas no se encaminan
    (`server/src/inputrouter.cpp:105-121`).
30. **Feedback de faders (M).** Solo los botones devuelven eco, y solo si se
    pulsaron desde el propio control (`server/src/inputrouter.cpp:170-203`). Es
    una conclusión de confianza media.
31. **Widget `matrix` (R, D).** No se le puede asignar función ni presets
    (`server/src/vcpatch.cpp:263-289`).
32. **Consola en un proyecto nuevo (D).** Si el proyecto no tiene consola, la
    sección `console` no hace nada y no avisa (`mcp/src/spec/apply.ts:1261-1266`).
