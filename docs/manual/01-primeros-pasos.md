# 1 · Primeros pasos

[← Índice](README.md) · [La barra superior →](02-barra-del-show.md)

Este capítulo explica cómo abrir el programa, qué es cada parte de la ventana,
las cuatro palabras que necesitas conocer y cómo montar un primer show.

## Cómo abrir el programa

OrchidLights tiene dos partes: un **motor**, que calcula las luces y envía la
señal a los focos, y una **interfaz**, que es la pantalla que tú manejas. El
motor se arranca una vez y la interfaz se abre en un navegador o en la
aplicación de escritorio.

Hay tres formas de arrancarlo:

| Forma | Qué haces | Dónde aparece la interfaz |
|---|---|---|
| **Aplicación de escritorio** | Instalas el paquete `.deb` o abres el archivo AppImage | En una ventana propia |
| **Desde una terminal** | Escribes `orchidlightsd mi-show.qxw` | En el navegador, en la dirección `http://127.0.0.1:9998` |
| **Como servicio** | Escribes `systemctl --user enable --now orchidlights` | En el navegador. El motor sigue funcionando aunque cierres la sesión |

La ventana de la aplicación y la pestaña del navegador muestran exactamente lo
mismo.

Al arrancarlo desde una terminal puedes añadir estas opciones:

| Opción | Para qué sirve |
|---|---|
| `--no-output` | No envía señal a los focos. Sirve para aprender y hacer pruebas. |
| `--port 9998` | Cambia el número de puerto de la dirección web. |
| `--listen-all` | Permite entrar desde otros equipos de la red, por ejemplo un móvil. |
| `--check show.qxw` | Abre un proyecto, muestra lo que contiene y se cierra. Sirve para comprobar un archivo. |
| `--zero-on-exit` | Al cerrar el programa, apaga todos los focos en vez de dejarlos como estaban. |

## Las partes de la ventana

![La ventana, con sus zonas numeradas](img/01-ventana.png)

| Nº | Parte | Qué es y para qué sirve |
|---|---|---|
| 1 | **Directo** | Las tres pantallas que se usan durante el espectáculo: **Consola** (tus botones y faders), **Mesa** (los canales uno a uno) y **Planta** (un plano con los focos). |
| 2 | **Montaje** | Las tres pantallas que se usan para preparar el show: **Funciones** (lo que hacen los focos), **Patch** (qué focos hay) y **Escenario** (la vista 3D). |
| 3 | **Asistente** | Una pantalla para pedirle a una inteligencia artificial que monte o cambie el show. |
| 4 | **Proyecto y ajustes** | El nombre del proyecto abierto (al pulsarlo se abre el menú para guardar, abrir, etc.), un punto verde que indica que hay conexión con el motor, y el botón de ajustes. |
| 5 | **Modo de la consola** | Solo aparece en la pantalla Consola. Cambia entre usar los botones (*Tocar*), moverlos de sitio (*Ordenar*) o configurarlos (*Editar*). |
| 6 | **Controles del directo** | Tempo, piloto automático, parar todo (STOP), intensidad general (GM) y apagar todo (BLACKOUT). Están siempre en el mismo sitio. |
| 7 | **Zona de trabajo** | El contenido de la pantalla elegida. En la imagen, los botones de la consola. |
| 8 | **Niveles** | Los faders (controles deslizantes) de la consola, agrupados a la derecha. |

El botón que hay en lo alto de la barra lateral la reduce a iconos, para dejar
más espacio a la zona de trabajo. En una ventana de menos de 1440 px de ancho
se reduce sola.

### La ventana en un móvil

En un móvil el programa es el mismo, pero colocado de otra forma: las pantallas
se eligen con cinco pestañas en la parte de abajo, y los controles del directo
quedan justo encima de ellas.

<table>
<tr>
<td><img src="img/01-movil-consola.png" width="250" alt="La consola en un móvil"></td>
<td><img src="img/01-movil-montaje.png" width="250" alt="La pestaña Montaje en un móvil"></td>
<td><img src="img/01-movil-planta.png" width="250" alt="La planta en un móvil"></td>
</tr>
<tr>
<td align="center"><b>Consola</b><br>Los botones se colocan en dos columnas. Los faders se abren con el botón <i>Niveles</i>.</td>
<td align="center"><b>Montaje</b><br>Esta pestaña da acceso a Funciones, Patch y Escenario.</td>
<td align="center"><b>Planta</b><br>El plano con los focos y el color que tienen en ese momento.</td>
</tr>
</table>

En una pantalla táctil, un fader no salta al punto donde pones el dedo: sube o
baja lo mismo que muevas el dedo. Así no cambias un valor de golpe por tocarlo
sin querer.

## Las cuatro palabras que necesitas conocer

| Palabra | Qué es | Ejemplo |
|---|---|---|
| **Fixture** | Un aparato de iluminación: un foco, una cabeza móvil, un regulador de intensidad. | «Par 1», un foco PAR de LED. |
| **Universo** | Una línea DMX. Por ella se envían hasta 512 canales a los aparatos conectados. | El universo «Escenario», que sale por la red. |
| **Función** | Algo que el programa hace con los focos: encenderlos de un color, moverlos, hacer una secuencia. | La escena «Azul noche», que pone los focos en azul. |
| **Widget** | Un control de la consola: un botón, un fader, etc. Sirve para encender o regular una función. | El botón «Azul noche». |

**DMX** es el sistema estándar con el que se controlan los aparatos de
iluminación. Cada aparato usa varios **canales**, y cada canal es un número de
0 a 255 que controla una cosa: el rojo, la intensidad, el giro, etc.

## El orden para montar un show

Un show se prepara siempre en el mismo orden:

![Patch, Funciones, Consola y Directo](img/d-flujo.svg)

1. **Patch**: le dices al programa qué focos tienes.
2. **Funciones**: creas lo que van a hacer los focos.
3. **Consola**: pones esas funciones en botones y faders.
4. **Directo**: manejas el show con esos botones.

## El recorrido de la señal

Este esquema muestra por dónde pasa una orden desde que se enciende una función
hasta que llega al foco. Es útil para saber dónde mirar cuando algo no se
enciende.

![El recorrido de la señal: funciones, submaster, grand master, universo y salida](img/d-senal.svg)

1. Una **función** en marcha da valores a los canales.
2. Un **submaster** (un fader de la consola) puede bajar la intensidad de un
   grupo de botones.
3. El **Grand Master** puede bajar la intensidad de todos los focos.
4. Los valores se escriben en el **universo**.
5. La **salida** envía el universo a los aparatos.

## Tu primer show, paso a paso

Un proyecto nuevo se abre con esta pantalla, que resume los tres pasos:

![Un proyecto vacío, con los tres pasos](img/01-mesa-vacia.png)

**Paso 1: añade tus focos.** Ve a *Montaje › Patch › Fixtures › Añadir
fixtures*. Elige el fabricante, el modelo y el modo de tu foco, escribe su
dirección DMX y pulsa **Añadir**. Después ve a la pestaña *Universos* y elige
en *Salida* por dónde se envía la señal.
Explicado en detalle en [Patch](03-patch.md).

**Paso 2: crea una escena.** Ve a *Montaje › Funciones › Nueva función*, elige
*Escena* y ponle nombre. Añade los canales que quieras (por ejemplo, el rojo de
un foco) y dales un valor. Pulsa ▶ en la lista para probarla.
Explicado en detalle en [Funciones](04-funciones.md).

**Paso 3: ponla en un botón.** Ve a *Directo › Consola*, pulsa *Editar* y
después *+ Botón*. En el panel de la derecha, elige tu escena en el campo
*Función*. Pulsa *Tocar* para volver al modo normal y prueba el botón.
Explicado en detalle en [Consola](05-consola.md).

**Paso 4: guarda.** Pulsa el botón **Guardar** de la barra superior.

> **Otra forma de hacerlo:** en la pantalla [Asistente](09-asistente.md) puedes
> escribir lo que quieres, por ejemplo «seis focos PAR LED en el universo 1 y
> una escena azul», y el programa lo crea.

> **Si ya tienes un proyecto de QLC+**, ábrelo directamente. Si es de la
> versión 4 de QLC+, al entrar en *Consola › Editar* aparecerá el botón
> **Asignar identificadores**. Púlsalo una vez: es necesario para poder editar
> la consola y no cambia nada más.

[← Índice](README.md) · [La barra superior →](02-barra-del-show.md)
