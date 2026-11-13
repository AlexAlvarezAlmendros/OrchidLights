# 5 · Consola

[← Funciones](04-funciones.md) · [Índice](README.md) · [Mesa →](06-mesa.md)

La **Consola** es la mesa que tocas durante la función: tus botones, tus faders,
tus listas de cues. Tiene tres modos, y el conmutador está en la barra:

| Modo | Para qué | Qué pasa al tocar un control |
|---|---|---|
| **Tocar** | La función | Dispara lo que tiene asignado |
| **Ordenar** | Recolocar | Lo coges para moverlo; **no dispara nada** |
| **Editar** | Montar | Se abre su panel de propiedades |

## Tocar

![La consola en marcha](img/05-consola-tocar.png)

| Nº | Qué es |
|---|---|
| 1 | **Una sección.** Cada *etiqueta* de la consola se convierte en un título, y lo que hay hasta la siguiente es su sección. |
| 2 | **Un botón encendido**: «Persecución» está en marcha. El ▶ y el color lleno lo dicen de lejos. |
| 3 | **Un botón apagado** del mismo marco. Los *Looks* están en un **marco solo**: encender uno apaga el anterior. |
| 4 | **Una paleta puesta encima.** «CIAN» recolorea la persecución sin pararla. |
| 5 | **Una posición**, en su propio marco solo: una a la vez. |
| 6 | **Un flash**: «ESTROBO» da luz mientras lo sujetas. |
| 7 | **Niveles**: los faders, juntos a la derecha. En el móvil se abren con el botón *Niveles*. |
| 8 | **Una cue list**: los pasos de un chaser, para ir pasándolos a mano. |

La línea de puntos alrededor de un grupo de botones es un **marco**. Si es un
*marco solo*, dentro manda la exclusión: **uno encendido cada vez**.

> **No es el lienzo de QLC+ encogido.** Un show diseñado a 1920×1080 metido en
> un móvil daría botones de 30 px. La consola lee la *intención* del diseño —lo
> que estaba en fila sigue en fila, en su orden— y lo refluye al ancho que hay.

### Paletas: recolorear sin parar

![Toggle frente a override](img/d-override.svg)

El color de una lámpara se mezcla por **HTP**: gana el valor más alto de cada
canal. Por eso arrancar una escena azul encima de un chaser rojo no da azul: da
magenta. Un botón en modo **override** deja su escena *encima* de todo lo que
corre: el chaser sigue con su ritmo, su intensidad y su movimiento, y solo el
color pasa a ser el de la paleta.

Tres reglas para que funcione:

1. La paleta es una **escena** que lleva **solo los canales de color**. Ni
   dímer ni pan ni tilt: esos son del look.
2. El botón tiene **Al pulsar: Override** (o la casilla *Pisa lo que corre*).
3. Mete las paletas en **su propio marco solo, dentro del de los looks**.
   Pulsar otra paleta suelta la anterior; arrancar otro look suelta la paleta,
   porque cada look entra con sus colores.

## Los controles, uno a uno

<table>
<tr>
<td width="50%"><img src="img/05-w-cuelist.png" alt="Una cue list en marcha"></td>
<td width="50%"><img src="img/05-w-niveles.png" alt="Los faders en el panel Niveles"></td>
</tr>
<tr>
<td><b>Cue list</b> — ⏮ anterior, ▶/■ arrancar y parar, ⏭ siguiente. El paso en curso va resaltado, con sus tiempos de entrada y de espera. Con el <i>fader lateral</i> activado, el paso se hace a mano, como un crossfade.</td>
<td><b>Faders</b> — según su modo, sujetan canales, llevan una función o escalan un marco entero. El porcentaje va arriba a la derecha.</td>
</tr>
<tr>
<td><img src="img/05-w-xypad.png" width="360" alt="Un XY pad"></td>
<td><img src="img/05-w-reloj.png" width="240" alt="Un reloj"></td>
</tr>
<tr>
<td><b>XY pad</b> — mueve el punto y las cabezas lo siguen: horizontal es pan, vertical es tilt. Debajo, la posición.</td>
<td><b>Reloj</b> — la hora, un cronómetro o una cuenta atrás. Y una <b>agenda</b>: funciones que arrancan solas a su hora.</td>
</tr>
</table>

Todo lo que se puede poner en una consola:

| Widget | Qué es |
|---|---|
| **Botón** | Arranca, hace flash o pone encima una función. También puede ser *Blackout* o *Stop All*. |
| **Fader** | Cuatro modos: nivel, playback, submaster y ajuste. Hay un quinto que **es** el Grand Master. |
| **Knob** | Un fader dibujado como rueda. |
| **Etiqueta** | Un título: abre una sección. |
| **Marco** | Agrupa controles. Puede tener **páginas**. |
| **Marco solo** | Un marco donde solo hay uno encendido a la vez. |
| **Cue list** | Los pasos de un chaser, a mano. |
| **XY pad** | Pan y tilt con el dedo, con presets. |
| **Dial de tempo** | Ajusta la velocidad de las funciones que gobierna; con tap, ×2, ÷2 y reset. |
| **Reloj** | Hora, cronómetro, cuenta atrás y agenda semanal. |
| **Triggers de audio** | Barras de espectro que disparan funciones según el sonido. |
| **Matriz** | Los mandos de una matriz RGB: colores, algoritmo, presets. |

## Ordenar

![El modo Ordenar](img/05-ordenar.png)

Arrastra un control para moverlo, o **tócalo y después toca el hueco** adonde
va —que es como se hace en una pantalla táctil—. `Esc` lo devuelve a su sitio.
En este modo **nada dispara**: mover un botón no debe además pulsarlo.

- Un marco aparece plegado, con lo que lleva dentro (*7 dentro*).
- **Orden original** olvida tu orden y vuelve al del proyecto.

> El orden se guarda en una sección propia del `.qxw`. QLC+ abre el show igual,
> pero **si guardas desde QLC+ ese orden se pierde** (solo el orden: los
> controles siguen todos ahí).

## Editar

![El modo Editar, con el panel de un botón](img/05-editar.png)

1. **Añadir**: un control nuevo de cualquiera de los tipos.
2. **Toca un control** para elegirlo.
3. **Su panel**: nombre, qué hace, apariencia y control externo. `Esc` lo cierra.

> Si la consola viene de **QLC+ 4**, verás un aviso: «*n* widgets vienen sin
> identificador». Pulsa **Asignar identificadores** —no cambia nada más— y ya
> se pueden editar.

### Botón

<table>
<tr>
<td width="340"><img src="img/05-e-boton.png" width="320" alt="El panel de un botón"></td>
<td>

| Campo | Qué es |
|---|---|
| **Nombre** | Lo que pone en el botón. |
| **Función** | Lo que dispara. |
| **Al pulsar** | *Toggle*: arranca y se queda; otra pulsación la para. *Flash*: encendida mientras sujetas. *Override*: deja una escena encima de lo que corre. *Blackout* y *Stop All* no llevan función. |
| **Pisa lo que corre** | En flash: sustituye en vez de mezclar. |
| **Forzar LTP** | Lo último que llega manda, también en intensidad. |
| **Intensidad de arranque** | Con qué nivel arranca lo que dispara. |
| **Apariencia** | Fondo, texto, tipografía, cuerpo y marco. *Volver a lo de por defecto* lo deja como el tema. |
| **Control externo** | Atarlo a un pad o una nota MIDI. |
| **Tecla** | Un atajo de teclado: *Capturar* y pulsa la tecla. |

</td>
</tr>
</table>

**Dale color a los botones.** No es decoración: una botonera toda gris no se
puede tocar a oscuras.

### Fader

<table>
<tr>
<td><img src="img/05-e-fader-nivel.png" width="300" alt="Fader en modo nivel"></td>
<td><img src="img/05-e-fader-playback.png" width="300" alt="Fader en modo playback"></td>
<td><img src="img/05-e-fader-submaster.png" width="300" alt="Fader en modo submaster"></td>
</tr>
<tr>
<td><b>Nivel (canales)</b> — sujeta los canales de la lista a un valor. «Sala» lleva los cuatro dímeres de la luz de sala.</td>
<td><b>Playback (función)</b> — a cero para la función; por encima la arranca y le lleva la intensidad.</td>
<td><b>Submaster</b> — escala todo lo que cuelga de su marco.</td>
</tr>
</table>

> **Un submaster nace a cero.** Y a cero deja sin luz todo su marco: si acabas
> de añadir uno y la consola ha dejado de encender, es él. Súbelo.

El cuarto modo, **Ajuste**, mueve un atributo de una función (su intensidad, su
velocidad). Y un fader puede declararse **Grand Master**: entonces moverlo aquí
mueve el de la barra, y al revés.

### Cue list, XY pad, reloj y marco

<table>
<tr>
<td><img src="img/05-e-cuelist.png" width="290" alt="Panel de una cue list"></td>
<td><img src="img/05-e-xypad.png" width="290" alt="Panel de un XY pad"></td>
<td><img src="img/05-e-reloj.png" width="290" alt="Panel de un reloj"></td>
<td><img src="img/05-e-marco.png" width="290" alt="Panel de un marco"></td>
</tr>
<tr>
<td><b>Cue list</b> — el <b>chaser</b> que recorre y el <b>fader lateral</b>: ninguno, <i>crossfade</i> entre un cue y el siguiente, o <i>pasos</i>.</td>
<td><b>XY pad</b> — coloca el punto en la consola y <b>Guardar posición como preset</b> para volver a ella con un toque.</td>
<td><b>Reloj</b> — tipo (hora, cronómetro, cuenta atrás) y <b>agenda</b>: función, hora y <i>Programar</i>.</td>
<td><b>Marco</b> — cuántas <b>páginas</b> tiene y si dan la vuelta. Las páginas se pueden pasar desde un mando externo.</td>
</tr>
</table>

> **La agenda del reloj vive en el motor.** Una función programada a las 20:00
> arranca a las 20:00 **aunque no haya ningún navegador abierto**.

> **Dial de tempo.** Un dial hecho en QLC+ funciona tal cual —incluidos su tap
> y sus mandos de ×2, ÷2 y reset desde un ala MIDI—. Uno recién añadido aquí
> nace sin funciones que gobernar y la consola lo dibuja como un hueco con su
> nombre: su panel, hoy, solo ofrece apariencia y control externo.

### Control externo: «Aprender»

Todo control se puede atar a un mando físico:

1. En su panel, abre **Control externo** y pulsa **Aprender**.
2. **Mueve el fader o pulsa el pad** del ala.
3. Ya está. **Quitar** lo desata.

Si no llega nada, comprueba que el universo tiene una **entrada** en
[*Patch › Universos*](03-patch.md#universos-por-dónde-sale-y-entra-la-señal).
En los botones puedes decir además qué valor enciende y apaga el LED del pad.

[← Funciones](04-funciones.md) · [Índice](README.md) · [Mesa →](06-mesa.md)
