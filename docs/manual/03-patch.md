# 3 · Patch

[← La barra superior](02-barra-del-show.md) · [Índice](README.md) · [Funciones →](04-funciones.md)

El Patch es la pantalla donde le dices al programa qué aparatos tienes
conectados. Sirve para indicar tres cosas: qué focos hay, qué dirección DMX
tiene cada uno y por qué conexión se les envía la señal.

Está en *Montaje › Patch* y tiene cinco pestañas: **Universos**, **Fixtures**,
**Grupos**, **Canales** y **Audio**.

Antes de empezar, este esquema explica las tres palabras que más se usan aquí:

![Universo, dirección y canal](img/d-direcciones.svg)

- Un **universo** es una línea DMX con 512 canales.
- La **dirección** de un foco es el número del primer canal que ocupa. Es el
  mismo número que se configura en el propio foco.
- El **modo** de un foco decide cuántos canales ocupa. Un mismo foco puede
  tener, por ejemplo, un modo de 5 canales y otro de 12.

## Universos

La pestaña Universos sirve para configurar por dónde sale la señal de cada
universo hacia los focos, y por dónde entran las órdenes de controladores
externos.

Cada universo es una tarjeta como esta:

![La tarjeta de un universo](img/03-universo.png)

| Nº | Campo | Para qué sirve |
|---|---|---|
| 1 | **Nombre** | Poner un nombre al universo para reconocerlo, por ejemplo «Escenario». |
| 2 | **Salida** | Elegir la conexión por la que se envía la señal a los focos: la red (ArtNet o E1.31), un adaptador USB a DMX, etc. Si no eliges ninguna, los focos de este universo no reciben nada. |
| 3 | **Salida 2** | Enviar el mismo universo por una segunda conexión a la vez. |
| 4 | **Ajustes del plugin** | Cambiar opciones propias de la conexión elegida, por ejemplo a qué dirección IP se envía. |
| 5 | **Entrada** | Elegir un dispositivo externo que controla el programa: un controlador MIDI, otra mesa de luces, etc. Al elegirlo aparecen dos campos más: **Perfil de entrada** y **Feedback** (explicados abajo). |
| 6 | **Passthrough** | Hacer que lo que llega por la entrada salga directamente por la salida, sin que el programa lo cambie. |
| 7 | **ver los 512 canales** | Mostrar un mapa con los canales que ocupa cada foco. |
| 8 | **Eliminar universo** | Borrar el universo. |

Debajo de la última tarjeta está el botón **+ Añadir universo**.

**Feedback** es la conexión por la que el programa envía información de vuelta
al controlador. Sirve para que se enciendan las luces de sus botones o se
muevan sus faders motorizados cuando algo cambia en el programa.

> **Si la lista de salidas está vacía**, el programa se arrancó con la opción
> `--no-output`, que desactiva las salidas. Arráncalo sin esa opción.

### Adaptadores USB de ENTTEC

Los adaptadores USB a DMX de ENTTEC conectan el ordenador con los focos por un
cable USB. Al enchufar uno, aparece con su nombre en las listas *Salida* y
*Entrada* de cada universo. Esto es lo que puede hacer cada uno:

| Adaptador | Qué puede hacer |
|---|---|
| **Open DMX USB** (70303) | Un universo de salida. No recibe DMX. |
| **DMX USB Pro** (70304) | Un universo, de salida o de entrada, pero no las dos cosas a la vez. Si eliges el mismo Pro como entrada y como salida, el programa solo lo usa en una de las dos direcciones. |
| **DMX USB Pro Mk2** (70314) | Dos puertos. El 1 es de salida o de entrada; el 2, de salida o MIDI. |

Para usar el MIDI del Pro Mk2 hace falta el accesorio de MIDI de ENTTEC
(*MIDI breakout*), que se vende aparte. Mientras el MIDI está en uso, el
puerto 2 no envía DMX.

### El mapa del universo

El mapa del universo es un dibujo de los 512 canales que muestra cuáles están
ocupados y por qué foco. Sirve para comprobar que dos focos no ocupan los
mismos canales y para ver cuánto espacio queda libre.

![El mapa de un universo: cada foco, un color](img/03-mapa-universo.png)

Cada cuadrado es un canal y cada color es un foco. Encima se indica cuántos
canales están usados y cuántos libres.

### Perfiles de entrada

Los perfiles de entrada sirven para configurar dispositivos externos de
control, como cualquier controlador MIDI. Un perfil es la lista de los mandos
de un dispositivo (faders, botones, ruedas), cada uno con su nombre.

Sin perfil, el programa solo ve números («canal 81»). Con perfil, ve nombres
(«Fader 1»).

![Perfiles de entrada](img/03-perfiles-entrada.png)

- El programa incluye perfiles de los controladores más comunes (Behringer
  BCF2000, Akai APC, KORG nanoKONTROL, Novation Launchpad, etc.). Esos perfiles
  se pueden consultar pero no modificar.
- **Para crear el perfil de tu controlador:**
  1. Escribe el fabricante y el modelo y pulsa **Crear**.
  2. Mueve un mando del controlador. El programa detecta cuál es y escribe su
     número.
  3. Ponle un nombre, elige su tipo y pulsa **Guardar canal**.
  4. Repite los pasos 2 y 3 con cada mando.

## Fixtures

La pestaña Fixtures es la lista de todos los aparatos de iluminación del
proyecto. Sirve para añadir focos, cambiarles el nombre o la dirección y
borrarlos.

![La lista de fixtures](img/03-fixtures.png)

| Nº | Campo o botón | Para qué sirve |
|---|---|---|
| 1 | **Nombre** | Cambiar el nombre del foco. Conviene usar nombres que digan dónde está, como «Par 1» o «Wash L». |
| 2 | **Universo** | Elegir a qué universo está conectado. |
| 3 | **Dirección** | Escribir su dirección DMX. Tiene que ser la misma que está configurada en el foco. |
| 4 | **Canales y modo** | Informa de los canales que ocupa y del modo en que está. |
| 5 | **Duplicar** | Crear otro foco igual, en los primeros canales libres. |
| 6 | **Sustituir** | Cambiar el foco por otro modelo sin perder lo que ya tenías programado. |
| 7 | **Modificadores** | Cambiar cómo responde cada canal del foco. |
| 8 | **Eliminar** | Borrar el foco. |

Si junto a un foco aparece **· sin definición**, el programa no conoce ese
modelo. El foco se trata como un regulador simple hasta que instales su
archivo de definición (un archivo `.qxf`).

### Añadir fixtures

Este formulario sirve para dar de alta focos nuevos.

![El formulario de añadir fixtures](img/03-anadir-fixtures.png)

| Nº | Campo | Qué poner |
|---|---|---|
| 1 | **Fabricante** | Escribe parte del nombre para buscarlo y elígelo en la lista. |
| 2 | **Modelo** | El modelo exacto del foco. El programa conoce más de 1.700 modelos. |
| 3 | **Modo** | El mismo modo que está configurado en el menú del foco. Si no coinciden, el foco se enciende pero no hace lo que le pides. |
| 4 | **Universo** | El universo al que está conectado. |
| 5 | **Dirección** | La dirección DMX del primer foco. |
| 6 | **Cantidad** | Cuántos focos iguales quieres añadir de una vez. |
| 7 | **Hueco** | Cuántos canales libres dejar entre un foco y el siguiente. |
| 8 | **Añadir** | Crea los focos. Antes de pulsar, la línea de encima indica qué canales van a ocupar. |

> **Para un regulador de intensidad sencillo** que no está en la lista, elige
> el fabricante *Generic* y el modelo *Generic*. El modo indica cuántos canales
> tiene.

### Sustituir un foco por otro modelo

Sustituir sirve para cambiar un foco por otro de distinto modelo sin tener que
volver a programar el show. Es útil cuando un foco se estropea y lo reemplazas
por uno diferente.

![Sustituir un fixture](img/03-sustituir.png)

Eliges el nuevo fabricante, modelo y modo, y pulsas **Sustituir**. Todo lo que
usaba el foco antiguo (escenas, movimientos, grupos, faders) pasa a usar el
nuevo. El programa empareja los canales por su función: el rojo del antiguo con
el rojo del nuevo, el giro con el giro, etc.

### Modificadores de canal

Un modificador cambia la forma en que responde un canal de un foco. Sirve, por
ejemplo, para invertir un movimiento que va al revés o para que un regulador
suba la luz de forma más suave.

![Modificadores de canal](img/03-modificadores.png)

Se elige un modificador para cada canal. El modificador se aplica siempre, en
todas las funciones que usen ese canal.

### Panel RGB

El asistente de panel RGB sirve para añadir de una vez un panel o una pantalla
de LED formada por muchos puntos de luz (píxeles). Sin él habría que añadir los
puntos uno a uno.

![El asistente de panel RGB](img/03-panel-rgb.png)

Indicas el número de filas y columnas, por qué esquina empieza el cableado y
cómo recorre el cable el panel:

- **Serpiente**: el cable va hacia un lado en una fila y vuelve en la siguiente.
- **Zigzag**: todas las filas empiezan por el mismo lado.

Al pulsar **Crear panel**, el programa crea los focos y un grupo con ellos ya
ordenados.

### Calculadora DIP y resumen

<table>
<tr>
<td width="50%"><img src="img/03-dip.png" alt="Calculadora DIP"></td>
<td width="50%"><img src="img/03-resumen-rig.png" alt="Resumen del rig"></td>
</tr>
<tr>
<td><b>Calculadora DIP</b>: sirve para saber cómo colocar los pequeños interruptores (DIP) con los que algunos focos antiguos fijan su dirección DMX. Escribes la dirección y te muestra la posición de cada interruptor.</td>
<td><b>Resumen del rig</b>: es una tabla con todos los focos, sus direcciones, canales, peso y consumo eléctrico, con los totales. Sirve para preparar el montaje. El botón <b>Imprimir</b> la saca en papel.</td>
</tr>
</table>

## Grupos de fixtures

Un grupo de fixtures es un conjunto de focos colocados en una cuadrícula.
Sirve para aplicar efectos que recorren varios focos, como una ola de color que
pasa de uno a otro. Los grupos los usan las
[matrices RGB](04-funciones.md#matriz-rgb).

![Un grupo de fixtures y su cuadrícula](img/03-grupos.png)

1. Escribe un nombre en *Nuevo grupo* y pulsa **Crear grupo**.
2. Añade los focos con **Añadir fixture…**.
3. Indica el **Ancho** y el **Alto** de la cuadrícula.
4. En cada casilla de la cuadrícula, elige qué foco va en esa posición. Debe
   coincidir con la posición real de los focos.

Los botones de **Girar** rotan o voltean la cuadrícula completa. Sirven para
corregirla si el efecto se mueve en sentido contrario al esperado.

## Grupos de canales

Un grupo de canales es un conjunto de canales sueltos de distintos focos que se
manejan juntos con un solo fader. Sirve, por ejemplo, para subir a la vez la
intensidad de varios focos distintos.

![Un grupo de canales](img/03-canales.png)

No es lo mismo que un grupo de fixtures: un grupo de fixtures reúne focos
enteros; un grupo de canales reúne canales concretos.

## Audio

La pestaña Audio sirve para elegir qué entrada y qué salida de sonido usa el
programa.

- **Entrada**: el micrófono o la línea por la que el programa escucha la
  música. La usan el [piloto automático](08-piloto-automatico.md) y los
  controles de la consola que reaccionan al sonido. El micrófono no se activa
  hasta que alguna de esas funciones lo necesita.
- **Salida**: los altavoces por los que suenan las funciones de audio.

[← La barra superior](02-barra-del-show.md) · [Índice](README.md) · [Funciones →](04-funciones.md)
