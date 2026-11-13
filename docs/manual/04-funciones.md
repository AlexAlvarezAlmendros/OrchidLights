# 4 · Funciones

[← Patch](03-patch.md) · [Índice](README.md) · [Consola →](05-consola.md)

Una **función** es algo que la mesa sabe hacer con los focos. *Montaje ›
Funciones* es donde se crean, se prueban y se ordenan.

## Los diez tipos, de un vistazo

| Tipo | Qué hace | Úsalo para |
|---|---|---|
| **Escena** | Pone unos canales a unos valores, con fundido | Un look: «Azul noche», «Blanco frontal» |
| **Chaser** | Encadena otras funciones paso a paso | Una persecución, una lista de cues |
| **Secuencia** | Pasos con valores propios sobre los mismos canales | Movimientos y cambios finos sin crear una escena por paso |
| **EFX** | Dibuja figuras con pan y tilt | Círculos, ochos y barridos de cabezas móviles |
| **RGB Matrix** | Corre un patrón por una rejilla de focos | Olas, arcoíris, texto, lluvia |
| **Colección** | Arranca varias funciones a la vez | Un look hecho de piezas: posición + chaser |
| **Script** | Una lista de órdenes con esperas | Arranques automáticos, rutinas |
| **Show** | Una línea de tiempo con pistas | Un número cronometrado, con o sin música |
| **Audio** | Reproduce un archivo de sonido | La pista de un show, un efecto |
| **Vídeo** | Reproduce un vídeo en una superficie | Proyección sincronizada con las luces |

## La lista

![La lista de funciones](img/04-lista.png)

| Nº | | |
|---|---|---|
| 1 | **Buscar** | Por nombre. |
| 2 | **Filtrar** | Por tipo. |
| 3 | **Selección** | Elegir varias y actuar sobre todas a la vez. |
| 4 | **Piloto** | La tabla de reglas del [piloto automático](08-piloto-automatico.md). El número es cuántas funciones tienen regla. |
| 5 | **Nueva función** | Crear una. |
| 6 | **Palettes** | Valores reutilizables: colores, posiciones, intensidades. |
| 7 | **Carpeta** | Las funciones se agrupan por tipo y, dentro, por carpeta. |
| 8 | **El nombre** | Tócalo para abrir su editor. A su lado, el fundido de entrada y la duración. |
| 9 | **▶ / ■** | Arrancarla o pararla aquí mismo, para probar. En verde, la que está en marcha. |

### Nueva función

<img src="img/04-nueva-funcion.png" width="430" alt="Nueva función: elegir tipo y nombre">

Elige el tipo, ponle nombre y **Crear**. Nace vacía y se abre su editor.

## Lo que tienen todas: la cabecera del editor

![La cabecera común de todos los editores](img/04-editor-comun.png)

| Nº | Campo | Qué es |
|---|---|---|
| 1 | **Nombre** | Lo que verás en la lista y en los botones. |
| 2 | **Entrada (ms)** | Fundido al arrancar. 1000 es un segundo. |
| 3 | **Salida (ms)** | Fundido al parar. |
| 4 | **Duración (ms)** | Cuánto dura cada paso o cada vuelta, en los tipos que la usan. |
| 5 | **Carpeta** | Dónde vive en la lista. `Bolo/Sábado` crea una carpeta dentro de otra. |
| 6 | **Orden** | *Bucle*, *Una vez*, *Ping-pong* (ida y vuelta) o *Aleatorio*. |
| 7 | **Dirección** | *Adelante* o *Atrás*. |
| 8 | **Tempo** | *Tiempo (ms)* o *Beats*: en Beats, la función va al pulso del metrónomo. |
| 9 | **Clonar** | Una copia para partir de ella. |
| 10 | **Arrancar con el show** | Esta función se enciende sola al cargar el proyecto. |
| 11 | **¿Dónde se usa?** | Qué chasers, shows y botones dependen de ella. |
| 12 | **Piloto automático** | Su regla. → [capítulo 8](08-piloto-automatico.md) |

Al pie de cada editor está **Eliminar función**. Si algo la usa, la mesa te dice
qué antes de borrarla; y si te equivocas, *Deshacer*.

<img src="img/04-donde-se-usa.png" width="640" alt="¿Dónde se usa?">

## Escena

La pieza básica: **estos canales, a estos valores**.

![Los valores de una escena](img/04-escena.png)

Cada fila es un canal de un foco, con su fader y su valor (0–255). Lo que la
escena no menciona, no lo toca.

![Añadir canales y herramientas de canal](img/04-escena-herramientas.png)

- **Añadir canal**: elige el foco y después el canal por su nombre (*Red*,
  *Dimmer*, *Pan*…).
- **Añadir palette**: en vez de escribir un valor, apuntar a una
  [palette](#palettes). Si luego retiñes la palette, la escena retiñe con ella.
- **Herramientas de canal**: elegir el color de un foco con un selector o por
  el nombre de una gelatina, y **copiarlo a todos los del mismo modelo**.

> **Otra forma, a veces mejor:** monta el look a mano en la [Mesa](06-mesa.md) o
> en la [Planta](07-planta-y-escenario.md) y **vuélcalo** a una escena.

> **Paletas de color y posiciones.** Una escena que solo lleva canales de color
> —sin dímer, sin pan ni tilt— sirve para recolorear lo que esté sonando. Y una
> que solo lleva pan y tilt, para apuntar. Así se construyen las *paletas* y
> las *posiciones* de la [consola](05-consola.md#paletas-recolorear-sin-parar).

## Chaser

Encadena funciones, una detrás de otra.

![Los pasos de un chaser](img/04-chaser.png)

- **Añadir paso…** elige la función de cada paso. Las flechas lo suben y lo
  bajan; la ✕ lo quita. **Barajar** los desordena.
- Cada paso tiene tres tiempos: **entrada** (fundido), **espera** (lo que se
  queda) y **salida**.
- Los tres desplegables de arriba deciden de dónde sale cada tiempo:
  - **Común** — todos los pasos usan los tiempos del chaser (los de la cabecera).
  - **Por paso** — cada paso los suyos, como en la captura.
  - **Por defecto** — los que traiga la función de cada paso.
- **nota** es la etiqueta del cue: lo que leerás en la *cue list*.

## Secuencia

Un chaser que no necesita una escena por paso: cuelga de **una** escena, que
fija qué canales maneja, y cada paso guarda sus propios valores para ellos.

![Los pasos de una secuencia](img/04-secuencia.png)

**+ Añadir paso** crea uno; tócalo para darle valores.

## EFX

Movimiento para cabezas móviles: una figura que se dibuja con pan y tilt.

![El editor de EFX](img/04-efx.png)

| Campo | Qué es |
|---|---|
| **Patrón** | La figura: círculo, ocho, línea, diamante, cuadrado, hoja, Lissajous… |
| **Ancho · Alto** | Su tamaño, en valores DMX. |
| **Centro X · Centro Y** | Dónde está el centro (127 es la mitad del recorrido). |
| **Rotación** | Girar la figura. |
| **Propagación** | *Paralela*: todas las cabezas a la vez. *Serie*: una tras otra. *Asimétrica*: cada una con su propio desfase. |
| **Cabezas** | Qué focos la dibujan. Cada una con su **offset** (en grados: por dónde va de la figura), su casilla **inversa** y lo que mueve (*Posición*, *Dimmer* o *RGB*). |

**Repartir offsets** separa las cabezas por igual a lo largo de la figura, que
es lo que convierte cuatro focos haciendo lo mismo en una ola; **Offsets
aleatorios** las desordena.

## Matriz RGB

Un patrón animado que corre por la rejilla de un
[grupo de fixtures](03-patch.md#grupos-de-fixtures).

![El editor de matriz RGB](img/04-matriz.png)

| Campo | Qué es |
|---|---|
| **Algoritmo** | El dibujo: 43 a elegir —olas, plasma, fuegos, lluvia, texto, imagen, espectro de audio…—. |
| **Grupo** | La rejilla sobre la que corre. Sin grupo, no emite nada. |
| **Colores** | Hasta cinco. |
| **Mezcla** | Cómo se combina con lo que hay debajo: *Normal*, *Máscara*, *Aditiva* o *Sustractiva*. |
| **Controla** | Qué canal pinta: el color, el blanco, el ámbar, el dímer o el shutter. |
| **Opciones del algoritmo** | Cada dibujo trae las suyas: dirección, cola, orientación… |
| **Congelar en secuencia** | Convierte la animación en una escena y una secuencia de pasos, para retocarla a mano. |

La velocidad es la **Duración** de la cabecera: lo que tarda cada paso.

## Colección

Varias funciones que arrancan y paran juntas.

<img src="img/04-coleccion.png" width="640" alt="Los miembros de una colección">

«Fiesta» es la persecución de los pares **y** el círculo de las cabezas, con un
solo botón.

## Script

Una lista de órdenes, de arriba abajo.

![El editor de scripts](img/04-script.png)

| Orden | Hace |
|---|---|
| `startfunction:<id>` | Arranca una función |
| `stopfunction:<id>` | La para |
| `wait:1000` · `wait:8s` | Espera |
| `waitkey:SPACE` | Espera a una tecla |
| `setfixture:<id> ch:0 val:255` | Pone un canal a un valor |
| `blackout:on` · `blackout:off` | Blackout |
| `systemcommand:/ruta arg:valor` | Lanza un programa del equipo |

No hace falta saberse los números: **Insertar comando…** los escribe por ti con
el nombre al lado, y **Comprobar sintaxis** dice en qué línea hay un error.

## Show

Una línea de tiempo: pistas, y encima las funciones colocadas en su segundo.

![La línea de tiempo de un show](img/04-show.png)

- **+ Pista** añade una. Cada pista tiene nombre, su botón de **silenciar**, el
  de **solo** (suena esta y callan las demás) y **+** para colocar una función.
- Cada barra es una función: empieza donde la sueltas y dura lo que mide. Se
  puede **bloquear** para no moverla sin querer, y **colorear**.
- **▶ ⏸ ■** reproducen el show desde el cursor.
- **Compás** cambia la regla entre segundos y compases a un BPM.
- **+⏱ / −⏱** insertan o cortan tiempo en el cursor: lo de después se desplaza.
- **Zoom** acerca o aleja la regla.

En una línea de tiempo solo caben funciones con duración: escenas, chasers,
secuencias, EFX, matrices, audio y vídeo.

## Audio y vídeo

- **Audio**: el archivo, el volumen y por qué salida suena. La mesa enseña su
  forma de onda.
- **Vídeo**: el archivo o la URL. Se ve en una **superficie**: una ventana a
  pantalla completa para el proyector, en `http://la-mesa:9998/#/surface`.

Colócalos en un Show y la música, la imagen y las luces irán a la vez.

## Palettes

Un valor con nombre que muchas escenas pueden compartir.

![Las palettes](img/04-palettes.png)

1. Abre **Palettes**, elige el **tipo** (Dimmer, Color, Pan, Tilt, Pan/Tilt,
   Posición 3D, Shutter, Gobo, Zoom), ponle nombre y **Crear**.
2. Tócala para darle **valor**.
3. **Abanico** reparte el valor entre los focos en vez de dárselo igual a todos:
   de rojo a azul a lo largo del truss, o un tilt que va subiendo.
4. Marca los focos y **Aplicar**.

La gracia: **retiñe una palette y cada look que la lleva retiñe con ella**. El
«rojo corporativo» se cambia en un sitio.

## Selección: muchas a la vez

![El modo selección](img/04-seleccion.png)

Pulsa **Selección**, marca las casillas y:

| Botón | Hace |
|---|---|
| **Renombrar numerando** | «Tema» sobre tres funciones da *Tema 1*, *Tema 2*, *Tema 3*. |
| **Mover a carpeta** | Las lleva a la carpeta que escribas. |
| **Crear botonera** | Un botón en la consola por cada una, en un marco nuevo. |
| **Crear faders** | Lo mismo, con faders. |

*Crear botonera* es la forma más rápida de pasar de «tengo doce escenas» a
«tengo una consola».

[← Patch](03-patch.md) · [Índice](README.md) · [Consola →](05-consola.md)
