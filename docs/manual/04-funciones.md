# 4 · Funciones

[← Patch](03-patch.md) · [Índice](README.md) · [Consola →](05-consola.md)

Una función es una acción que el programa realiza con los focos: encenderlos de
un color, moverlos, hacer una secuencia de cambios, etc. La pantalla Funciones
sirve para crear esas acciones, probarlas y organizarlas.

Está en *Montaje › Funciones*.

## Los diez tipos de función

| Tipo | Qué hace | Ejemplo de uso |
|---|---|---|
| **Escena** | Pone unos canales en unos valores fijos. | Todos los focos en azul. |
| **Chaser** | Enciende varias funciones una detrás de otra. | Una secuencia de cuatro colores que se repite. |
| **Secuencia** | Hace una serie de pasos, cada uno con sus propios valores. | Un movimiento de cabezas en varias posiciones. |
| **EFX** | Mueve cabezas móviles dibujando una figura. | Las cabezas giran en círculo. |
| **RGB Matrix** | Dibuja un efecto de color animado sobre un grupo de focos. | Una ola de color que recorre los focos. |
| **Colección** | Enciende varias funciones a la vez. | Un color y un movimiento con un solo botón. |
| **Script** | Ejecuta una lista de órdenes escritas, en orden. | Encender una escena, esperar 8 segundos y encender otra. |
| **Show** | Coloca funciones en una línea de tiempo. | Un número de 3 minutos sincronizado con una canción. |
| **Audio** | Reproduce un archivo de sonido. | La música de un show. |
| **Vídeo** | Reproduce un archivo de vídeo. | Una proyección que acompaña a las luces. |

## La lista de funciones

La lista muestra todas las funciones del proyecto, agrupadas por tipo y por
carpeta. Sirve para encontrarlas, probarlas y abrir su editor.

![La lista de funciones](img/04-lista.png)

| Nº | Control | Para qué sirve |
|---|---|---|
| 1 | **Buscar** | Encontrar una función por su nombre. |
| 2 | **Filtrar** | Mostrar solo las funciones de un tipo. |
| 3 | **Selección** | Elegir varias funciones para cambiarlas todas a la vez. |
| 4 | **Piloto** | Abrir la tabla de reglas del [piloto automático](08-piloto-automatico.md). |
| 5 | **Nueva función** | Crear una función. |
| 6 | **Palettes** | Abrir la lista de valores reutilizables (explicado al final). |
| 7 | **Carpeta** | El nombre de la carpeta que agrupa las funciones de debajo. |
| 8 | **Nombre de la función** | Al pulsarlo se abre su editor. Los números de al lado son su tiempo de entrada y su duración. |
| 9 | **▶ / ■** | Encender o parar la función para probarla. El botón verde indica que está en marcha. |

### Crear una función

<img src="img/04-nueva-funcion.png" width="430" alt="Nueva función: elegir tipo y nombre">

1. Pulsa **Nueva función**.
2. Elige el tipo.
3. Escribe un nombre.
4. Pulsa **Crear**. La función se crea vacía y se abre su editor.

## Los campos comunes a todas las funciones

Todas las funciones tienen estos campos en la parte de arriba de su editor,
sean del tipo que sean.

![Los campos comunes de todos los editores](img/04-editor-comun.png)

| Nº | Campo | Qué es |
|---|---|---|
| 1 | **Nombre** | El nombre de la función. |
| 2 | **Entrada (ms)** | El tiempo que tarda en aparecer al encenderla, en milisegundos. 1000 es un segundo. |
| 3 | **Salida (ms)** | El tiempo que tarda en desaparecer al pararla. |
| 4 | **Duración (ms)** | El tiempo que dura cada paso o cada vuelta. Solo se usa en algunos tipos. |
| 5 | **Carpeta** | La carpeta en la que aparece en la lista. Escribe un nombre para crearla. |
| 6 | **Orden** | Qué hace al llegar al final: *Bucle* (vuelve a empezar), *Una vez* (se para), *Ping-pong* (va y vuelve) o *Aleatorio*. |
| 7 | **Dirección** | Si recorre los pasos hacia *Adelante* o hacia *Atrás*. |
| 8 | **Tempo** | *Tiempo (ms)*: usa los tiempos escritos. *Beats*: avanza al ritmo del metrónomo. |
| 9 | **Clonar** | Crea una copia de la función. |
| 10 | **Arrancar con el show** | Si está marcado, la función se enciende sola al abrir el proyecto. |
| 11 | **¿Dónde se usa?** | Muestra qué otras funciones y qué botones utilizan esta función. |
| 12 | **Piloto automático** | Indica si el piloto automático puede usar esta función y cuándo. Ver el [capítulo 8](08-piloto-automatico.md). |

Al final de cada editor está el botón **Eliminar función**. Si otra función o
un botón la utilizan, el programa te avisa antes de borrarla.

<img src="img/04-donde-se-usa.png" width="640" alt="¿Dónde se usa?">

## Escena

Una escena es una función que pone unos canales en unos valores fijos. Sirve
para guardar un aspecto concreto de la iluminación, por ejemplo «todos los
focos en azul» o «luz blanca de frente».

![Los valores de una escena](img/04-escena.png)

Cada fila es un canal de un foco. El fader y el número indican su valor, de 0
(apagado) a 255 (máximo). La escena solo afecta a los canales que aparecen en
la lista.

![Añadir canales y herramientas de canal](img/04-escena-herramientas.png)

Debajo de la lista hay tres herramientas:

- **Añadir canal**: elige primero el foco y después el canal (*Red*, *Dimmer*,
  *Pan*, etc.) para añadirlo a la escena.
- **Añadir palette**: usa un valor guardado con nombre en lugar de escribir el
  número. Ver [Palettes](#palettes).
- **Herramientas de canal**: permite elegir el color de un foco con un selector
  de color, y copiarlo a todos los focos del mismo modelo.

> **Otra forma de crear una escena:** pon los focos como quieras a mano en la
> [Mesa](06-mesa.md) y guarda el resultado como escena con la opción
> [Volcar](06-mesa.md#volcar-a-escena).

## Chaser

Un chaser es una función que enciende otras funciones una detrás de otra.
Sirve para hacer secuencias, por ejemplo cuatro colores que se van alternando,
o una lista de momentos de una obra que se pasan en orden.

![Los pasos de un chaser](img/04-chaser.png)

Cada fila es un **paso**: una función y sus tres tiempos.

| Elemento | Para qué sirve |
|---|---|
| **Añadir paso…** | Añadir una función al final de la lista. |
| **nota** | Escribir un texto que describe el paso, por ejemplo «Entra el cantante». |
| **Los tres números** | El tiempo de entrada, el tiempo que el paso se mantiene y el tiempo de salida, en milisegundos. |
| **↑ ↓** | Mover el paso arriba o abajo. |
| **✕** | Quitar el paso. |
| **Barajar** | Desordenar los pasos al azar. |

Los tres desplegables de arriba (*Entrada*, *Salida*, *Duración*) deciden qué
tiempos se usan:

- **Común**: todos los pasos usan los mismos tiempos, los que están en los
  campos comunes del chaser.
- **Por paso**: cada paso usa sus propios tiempos (como en la imagen).
- **Por defecto**: cada paso usa los tiempos de la función que enciende.

## Secuencia

Una secuencia es una serie de pasos en la que cada paso guarda sus propios
valores para los mismos canales. Sirve para hacer cambios encadenados sin tener
que crear una escena distinta para cada paso.

![Los pasos de una secuencia](img/04-secuencia.png)

La secuencia está vinculada a una escena, que indica qué canales se usan. En
cada paso se dan valores a esos canales.

- **+ Añadir paso** crea un paso nuevo.
- Pulsa un paso para darle valores.

La diferencia con un chaser: un chaser enciende funciones que ya existen; una
secuencia guarda los valores dentro de sí misma.

## EFX

Un EFX es una función que mueve cabezas móviles dibujando una figura, como un
círculo o un ocho. Sirve para crear movimientos continuos sin programar cada
posición.

![El editor de EFX](img/04-efx.png)

| Campo | Qué es |
|---|---|
| **Patrón** | La figura que dibujan: círculo, ocho, línea, rombo, cuadrado, etc. |
| **Ancho · Alto** | El tamaño de la figura. |
| **Centro X · Centro Y** | El punto alrededor del cual se dibuja. 127 es el centro del recorrido del foco. |
| **Rotación** | El giro de la figura, en grados. |
| **Propagación** | Cómo se reparten las cabezas: *Paralela* (todas hacen lo mismo a la vez), *Serie* (empiezan una detrás de otra) o *Asimétrica* (cada una con un desfase distinto). |
| **Cabezas** | La lista de focos que hacen el movimiento. |

Cada cabeza de la lista tiene tres ajustes:

- **El número (offset)**: en qué punto de la figura empieza, en grados. Si dos
  cabezas tienen 0 y 180, van siempre en lados opuestos del círculo.
- **inversa**: recorre la figura en sentido contrario.
- **Posición / Dimmer / RGB**: qué controla el efecto en ese foco: su
  movimiento, su intensidad o su color.

**Repartir offsets** separa las cabezas por igual a lo largo de la figura.
**Offsets aleatorios** les da puntos de inicio al azar.

## Matriz RGB

Una matriz RGB es una función que dibuja un efecto de color animado sobre un
[grupo de focos](03-patch.md#grupos-de-fixtures). Sirve para efectos que pasan
de un foco a otro, como una ola de color o un arcoíris que se desplaza.

![El editor de matriz RGB](img/04-matriz.png)

| Campo | Qué es |
|---|---|
| **Algoritmo** | El tipo de efecto. Hay 43: olas, plasma, lluvia, texto que se desplaza, etc. |
| **Grupo** | El grupo de focos sobre el que se dibuja. Sin grupo, el efecto no hace nada. |
| **Color 1, Color 2…** | Los colores que usa el efecto. |
| **Mezcla** | Cómo se combina con lo que ya hay encendido: *Normal*, *Máscara*, *Aditiva* o *Sustractiva*. |
| **Controla** | Qué canal de los focos cambia: el color, el blanco, el ámbar, la intensidad o el obturador. |
| **Opciones del algoritmo** | Ajustes propios de cada efecto, como la dirección o la longitud de la cola. |
| **Congelar en secuencia** | Convierte la animación en una secuencia de pasos que se puede modificar a mano. |

La velocidad del efecto se cambia en el campo común **Duración**: es el tiempo
de cada paso de la animación.

## Colección

Una colección es una función que enciende varias funciones a la vez. Sirve para
manejar con un solo botón cosas que siempre van juntas.

<img src="img/04-coleccion.png" width="640" alt="Los miembros de una colección">

En el ejemplo, la colección «Fiesta» enciende a la vez el chaser «Persecución»
y el movimiento «Círculo cabezas». Con **Añadir función…** se añaden más.

## Script

Un script es una lista de órdenes escritas que el programa ejecuta de arriba
abajo. Sirve para automatizar una serie de acciones con esperas entre ellas.

![El editor de scripts](img/04-script.png)

| Orden | Qué hace |
|---|---|
| `startfunction:<número>` | Enciende una función. |
| `stopfunction:<número>` | Para una función. |
| `wait:1000` o `wait:8s` | Espera ese tiempo (en milisegundos, o en segundos con una `s`). |
| `waitkey:SPACE` | Espera hasta que se pulse una tecla. |
| `setfixture:<número> ch:0 val:255` | Pone un canal de un foco en un valor. |
| `blackout:on` · `blackout:off` | Activa o desactiva el blackout. |
| `systemcommand:/ruta arg:valor` | Ejecuta un programa del ordenador. |

No hace falta escribir las órdenes de memoria:

- **Insertar comando…** escribe la orden por ti. Eliges la función por su
  nombre y el programa pone su número.
- **Comprobar sintaxis** revisa el script y dice en qué línea hay un error.

## Show

Un show es una función que coloca otras funciones en una línea de tiempo, cada
una en su segundo exacto. Sirve para programar un número completo sincronizado
con una canción.

![La línea de tiempo de un show](img/04-show.png)

La línea de tiempo tiene **pistas** (las filas) y **barras** (las funciones
colocadas en ellas). Una barra empieza donde está colocada y dura lo que mide.

| Control | Para qué sirve |
|---|---|
| **+ Pista** | Añadir una fila. |
| **▶ ⏸ ■** | Reproducir, pausar y parar el show. |
| **Compás** | Medir el tiempo en segundos o en compases musicales. |
| **+⏱ / −⏱** | Añadir o quitar tiempo en el punto actual. Lo que hay después se desplaza. |
| **Zoom** | Ver más o menos tiempo en pantalla. |

Cada pista tiene sus propios botones:

- **Altavoz**: silencia la pista (sus funciones no se encienden).
- **S**: deja activa solo esta pista y silencia las demás.
- **+**: coloca una función en la pista.
- **✕**: borra la pista.

Cada barra se puede bloquear, para no moverla por error, y cambiar de color.

Solo se pueden colocar funciones que tienen duración: escenas, chasers,
secuencias, EFX, matrices, audio y vídeo.

## Audio y vídeo

Una función de audio reproduce un archivo de sonido, y una de vídeo reproduce
un archivo de vídeo. Sirven para que la música o la imagen empiecen a la vez
que las luces, normalmente dentro de un Show.

- **Audio**: se elige el archivo, el volumen y la salida de sonido.
- **Vídeo**: se elige el archivo o una dirección web. El vídeo se muestra en
  una ventana aparte, pensada para un proyector, en la dirección
  `http://direccion-del-programa:9998/#/surface`.

## Palettes

Una palette es un valor guardado con un nombre, por ejemplo un color llamado
«Rojo corporativo» o una posición llamada «Centro de pista». Sirve para usar
el mismo valor en muchas escenas y poder cambiarlo después en un solo sitio.

![Las palettes](img/04-palettes.png)

**Para crear una palette:**

1. Abre **Palettes**, en la parte de arriba de la lista de funciones.
2. Elige el **Tipo**: intensidad (Dimmer), color, giro (Pan, Tilt), obturador,
   gobo o zoom.
3. Escribe un nombre y pulsa **Crear**.
4. Pulsa la palette para abrirla y dale un **Valor**.

**Para aplicarla a unos focos:** marca los focos y pulsa **Aplicar**.

**Abanico** reparte el valor de forma gradual entre los focos en lugar de dar a
todos el mismo. Por ejemplo, un color que va cambiando de rojo a azul de un
foco al siguiente.

Si cambias el valor de una palette, cambian a la vez todas las escenas que la
usan.

## Selección: cambiar varias funciones a la vez

El modo Selección sirve para aplicar la misma acción a varias funciones de una
vez.

![El modo selección](img/04-seleccion.png)

1. Pulsa **Selección**.
2. Marca la casilla de cada función que quieras.
3. Pulsa una de estas acciones:

| Botón | Qué hace |
|---|---|
| **Renombrar numerando** | Les pone el mismo nombre con un número. Si escribes «Tema» y hay tres funciones, quedan «Tema 1», «Tema 2» y «Tema 3». |
| **Mover a carpeta** | Las mueve a la carpeta que escribas. |
| **Crear botonera** | Crea en la consola un botón para cada función. |
| **Crear faders** | Crea en la consola un fader para cada función. |

*Crear botonera* es la forma más rápida de tener una consola: creas las
escenas, las seleccionas todas y el programa hace los botones.

[← Patch](03-patch.md) · [Índice](README.md) · [Consola →](05-consola.md)
