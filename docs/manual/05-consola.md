# 5 · Consola

[← Funciones](04-funciones.md) · [Índice](README.md) · [Mesa →](06-mesa.md)

La Consola es la pantalla con los botones, faders y demás controles con los que
se maneja el show en directo. Sirve para encender y regular las funciones con
un toque, sin entrar en ningún editor.

Cada control de la consola se llama **widget**. Tú decides qué widgets hay y
qué hace cada uno.

Está en *Directo › Consola* y tiene tres modos, que se eligen en la barra
superior:

| Modo | Para qué sirve | Qué pasa al pulsar un control |
|---|---|---|
| **Tocar** | Usar la consola durante el show. | Hace su función: enciende, apaga o regula. |
| **Ordenar** | Cambiar los controles de sitio. | Se selecciona para moverlo. No enciende nada. |
| **Editar** | Crear controles y configurarlos. | Se abre un panel con sus ajustes. No enciende nada. |

## Modo Tocar: usar la consola

![La consola en marcha](img/05-consola-tocar.png)

| Nº | Elemento | Qué es |
|---|---|---|
| 1 | **Sección** | Un título que agrupa los controles de debajo. Se crea añadiendo un widget de tipo *Etiqueta*. |
| 2 | **Botón encendido** | La función «Persecución» está en marcha. Se reconoce por el color y por el símbolo ▶. |
| 3 | **Botón apagado** | La función «Azul noche» está parada. |
| 4 | **Botón de paleta** | «CIAN» cambia el color de lo que está encendido, sin pararlo. |
| 5 | **Botón de posición** | «Cruce» apunta las cabezas móviles hacia un sitio. |
| 6 | **Botón de flash** | «ESTROBO» solo está encendido mientras lo mantienes pulsado. |
| 7 | **Niveles** | Los faders de la consola, agrupados a la derecha. En el móvil se abren con el botón *Niveles*. |
| 8 | **Cue list** | La lista de pasos de un chaser, para avanzar por ellos a mano. |

### Marcos y marcos solo

Un **marco** es un recuadro que agrupa varios controles. En la imagen se ve como
una línea de puntos alrededor de los botones.

Un **marco solo** es un marco en el que solo puede haber un botón encendido a
la vez: al encender uno, se apaga el que estaba encendido. Sirve para las cosas
que no tienen sentido juntas, como dos colores de fondo distintos.

En el ejemplo, los botones de *Looks* están en un marco solo: al pulsar
«Persecución» se apaga el que estuviera encendido antes.

### Paletas de color

Una paleta de color es un botón que cambia el color de lo que está encendido
sin pararlo. Sirve para que una secuencia que está en marcha pase, por ejemplo,
de rojo a azul sin perder su ritmo ni su movimiento.

Hace falta un tipo especial de botón, llamado **override**, por la forma en que
se mezclan los colores:

![Botón normal frente a botón override](img/d-override.svg)

- Con un **botón normal**, si enciendes una escena azul mientras hay una
  secuencia roja, los dos colores se suman y sale magenta.
- Con un **botón override**, la escena azul sustituye al color de la secuencia.
  Sale azul, y la secuencia sigue funcionando.

**Para crear una paleta de color:**

1. Crea una escena que tenga **solo los canales de color** (rojo, verde y azul)
   de los focos. No le pongas intensidad ni movimiento.
2. Crea un botón y asígnale esa escena.
3. En el panel del botón, en *Al pulsar*, elige **Override**.
4. Pon todos los botones de paleta dentro de un **marco solo**, para que al
   pulsar una se quite la anterior.

## Los tipos de control

Estos son los controles que se pueden añadir a una consola:

| Control | Qué es y para qué sirve |
|---|---|
| **Botón** | Enciende y apaga una función. |
| **Fader** | Un control deslizante. Regula canales, la intensidad de una función o la de un grupo de botones. |
| **Knob** | Igual que un fader, pero con forma de rueda. |
| **Etiqueta** | Un texto. Sirve de título para una sección. |
| **Marco** | Un recuadro que agrupa controles. Puede tener varias páginas. |
| **Marco solo** | Un marco en el que solo hay un botón encendido a la vez. |
| **Cue list** | Muestra los pasos de un chaser y permite avanzar por ellos a mano. |
| **XY pad** | Un recuadro para mover cabezas móviles arrastrando un punto. |
| **Dial de tempo** | Cambia la velocidad de una o varias funciones. |
| **Reloj** | Muestra la hora, un cronómetro o una cuenta atrás, y puede encender funciones a una hora fijada. |
| **Triggers de audio** | Enciende funciones según el volumen de cada frecuencia del sonido. |
| **Matriz** | Controla una matriz RGB: sus colores y su efecto. |

Así se ven y se usan cuatro de ellos:

<table>
<tr>
<td width="50%"><img src="img/05-w-cuelist.png" alt="Una cue list en marcha"></td>
<td width="50%"><img src="img/05-w-niveles.png" alt="Los faders en el panel Niveles"></td>
</tr>
<tr>
<td><b>Cue list</b>. Los tres botones de arriba sirven para ir al paso anterior (⏮), encender o parar la lista (▶ / ■) e ir al paso siguiente (⏭). El paso que está activo aparece resaltado. Los números de la derecha son su tiempo de entrada y el tiempo que se mantiene.</td>
<td><b>Faders</b>. Arrastra el control para cambiar el valor. El porcentaje aparece arriba a la derecha.</td>
</tr>
<tr>
<td><img src="img/05-w-xypad.png" width="360" alt="Un XY pad"></td>
<td><img src="img/05-w-reloj.png" width="240" alt="Un reloj"></td>
</tr>
<tr>
<td><b>XY pad</b>. Arrastra el punto: de lado a lado giran las cabezas (pan) y de arriba abajo se inclinan (tilt). Los números de debajo indican la posición.</td>
<td><b>Reloj</b>. Muestra la hora actual.</td>
</tr>
</table>

## Modo Ordenar: cambiar los controles de sitio

El modo Ordenar sirve para mover los controles a otra posición.

![El modo Ordenar](img/05-ordenar.png)

Hay dos formas de mover un control:

- **Arrastrarlo** hasta su nuevo sitio.
- **Pulsarlo y después pulsar el sitio** donde lo quieres. Es la forma más
  cómoda en una pantalla táctil.

La tecla `Esc` cancela el movimiento. En este modo ningún control enciende
nada, así que puedes tocarlos sin peligro.

Un marco aparece cerrado, con el número de controles que contiene (por ejemplo
*7 dentro*). El botón **Orden original** descarta tu orden y vuelve al que
tenía el proyecto.

> El orden se guarda en el proyecto. Si después abres y guardas ese proyecto
> con QLC+, el orden se pierde, porque QLC+ no lo reconoce. Los controles no se
> pierden.

## Modo Editar: crear y configurar controles

El modo Editar sirve para añadir controles nuevos y cambiar lo que hace cada
uno.

![El modo Editar, con el panel de un botón](img/05-editar.png)

| Nº | Elemento | Para qué sirve |
|---|---|---|
| 1 | **Añadir** | Crear un control nuevo del tipo que elijas. |
| 2 | **Un control** | Al pulsarlo, se selecciona y se abre su panel. |
| 3 | **Panel** | Muestra los ajustes del control seleccionado. Se cierra con `Esc` o con la ✕. |

> **Si el proyecto viene de QLC+ 4**, aparece un aviso que dice que hay widgets
> sin identificador. Pulsa **Asignar identificadores**. Solo hay que hacerlo
> una vez y no cambia nada más.

### Ajustes de un botón

<table>
<tr>
<td width="340"><img src="img/05-e-boton.png" width="320" alt="El panel de un botón"></td>
<td>

| Campo | Qué es |
|---|---|
| **Nombre** | El texto del botón. |
| **Función** | La función que enciende. |
| **Al pulsar** | Cómo se comporta (ver la tabla siguiente). |
| **Pisa lo que corre** | En modo Flash, sustituye lo que hay encendido en vez de sumarse. |
| **Forzar LTP** | Hace que el valor de este botón se imponga también en la intensidad. |
| **Intensidad de arranque** | La intensidad con la que se enciende la función. |
| **Apariencia** | El color de fondo, el color y el tamaño del texto, y el borde. |
| **Control externo** | Asigna el botón a un botón físico de un controlador. |
| **Tecla** | Asigna el botón a una tecla del teclado. Pulsa *Capturar* y después la tecla. |

</td>
</tr>
</table>

Las opciones de **Al pulsar**:

| Opción | Qué hace |
|---|---|
| **Toggle** | Una pulsación enciende la función y otra la apaga. Es la opción normal. |
| **Flash** | La función solo está encendida mientras mantienes el botón pulsado. |
| **Override** | Pone la escena por encima de lo que esté encendido. Se usa para las [paletas de color](#paletas-de-color). |
| **Blackout** | El botón activa el blackout. No necesita función. |
| **Stop All** | El botón para todas las funciones. No necesita función. |

Conviene dar un color distinto a cada botón: en una sala a oscuras se
reconocen por el color antes que por el texto.

### Ajustes de un fader

Un fader puede funcionar de varias formas. Se elige en el campo **Modo**:

<table>
<tr>
<td><img src="img/05-e-fader-nivel.png" width="300" alt="Fader en modo nivel"></td>
<td><img src="img/05-e-fader-playback.png" width="300" alt="Fader en modo playback"></td>
<td><img src="img/05-e-fader-submaster.png" width="300" alt="Fader en modo submaster"></td>
</tr>
<tr>
<td><b>Nivel (canales)</b>. Regula directamente los canales de la lista. En el ejemplo, el fader «Sala» regula los cuatro canales de la luz de sala.</td>
<td><b>Playback (función)</b>. Regula la intensidad de una función. Al subirlo, la función se enciende; al bajarlo a cero, se para.</td>
<td><b>Submaster</b>. Regula la intensidad de todos los controles que están en su mismo marco.</td>
</tr>
</table>

Hay dos modos más:

- **Ajuste**: cambia una propiedad de una función, como su velocidad.
- **Grand Master**: el fader hace lo mismo que el Grand Master de la barra
  superior.

> **Un submaster recién creado está al máximo**, para que no cambie nada hasta
> que lo muevas. Al bajarlo, baja la luz de todos los botones de su marco; a
> cero los deja sin luz. Si los botones de un marco no encienden los focos,
> comprueba que su submaster no está bajado.

### Ajustes de cue list, XY pad, reloj y marco

<table>
<tr>
<td><img src="img/05-e-cuelist.png" width="290" alt="Panel de una cue list"></td>
<td><img src="img/05-e-xypad.png" width="290" alt="Panel de un XY pad"></td>
<td><img src="img/05-e-reloj.png" width="290" alt="Panel de un reloj"></td>
<td><img src="img/05-e-marco.png" width="290" alt="Panel de un marco"></td>
</tr>
<tr>
<td><b>Cue list</b>. En <i>Chaser</i> se elige la lista de pasos que muestra. <i>Fader lateral</i> añade un fader para pasar de un paso al siguiente a mano y poco a poco.</td>
<td><b>XY pad</b>. <i>Guardar posición como preset</i> guarda la posición actual del punto para volver a ella con un toque.</td>
<td><b>Reloj</b>. En <i>Tipo</i> se elige hora, cronómetro o cuenta atrás. En <i>Agenda</i> se elige una función y una hora, y <i>Programar</i> hace que se encienda sola a esa hora.</td>
<td><b>Marco</b>. <i>Páginas</i> indica cuántas páginas tiene. Un marco con varias páginas muestra un grupo de controles distinto en cada una.</td>
</tr>
</table>

Dos detalles:

- **La agenda del reloj funciona aunque no haya ninguna pantalla abierta.** La
  función se enciende a su hora porque lo hace el motor, no el navegador.
- **El dial de tempo** de un proyecto hecho en QLC+ funciona normalmente. Un
  dial creado aquí todavía no permite elegir las funciones que controla, y la
  consola lo muestra como un recuadro vacío con su nombre.

### Control externo: manejar un control con un mando físico

El control externo sirve para manejar un control de la consola con un botón o
un fader físico, por ejemplo de un controlador MIDI.

1. En modo Editar, selecciona el control.
2. En su panel, abre **Control externo** y pulsa **Aprender**.
3. Mueve el fader o pulsa el botón del controlador. El programa lo detecta y
   lo deja asignado.

**Quitar** elimina la asignación.

Si el programa no detecta nada, comprueba que el universo tiene una
**Entrada** elegida en [*Patch › Universos*](03-patch.md#universos).

[← Funciones](04-funciones.md) · [Índice](README.md) · [Mesa →](06-mesa.md)
