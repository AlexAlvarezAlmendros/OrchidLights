---
title: "Conectar un controlador MIDI"
description: "Tendrás un controlador MIDI conectado a OrchidLights, con sus botones y faders asignados a controles de la consola y sus luces y motores siguiendo lo que pasa en el show."
order: 4
duration: "20 min"
level: "Intermedio"
manual: ["03-patch", "05-consola", "02-barra-del-show", "12-escritorio-y-agentes"]
cover: "img/03-perfiles-entrada.png"
seoTitle: "Controlar luces DMX con un controlador MIDI"
---

Un controlador MIDI es un aparato con botones, faders (controles deslizantes) y ruedas físicos que se conecta al ordenador, normalmente por USB. MIDI es el sistema de conexión que usan estos aparatos. Conectarlo a OrchidLights sirve para manejar el show con las manos, sin mirar la pantalla: por ejemplo, subir la luz de sala con un fader de verdad o encender un color con un botón. Este tutorial lo hace en cuatro pasos: conectar el controlador a un universo, elegir su perfil de entrada, activar el feedback y asignar cada mando a un control de la consola.

## Qué necesitas

- OrchidLights funcionando, arrancado **sin** la opción `--no-output`. Con esa opción el programa no carga ninguna conexión, y el controlador tampoco aparece.
- Un controlador MIDI conectado al ordenador antes de arrancar el programa.
- Un proyecto con al menos un botón o un fader en la consola. La consola es la pantalla con los controles con los que se maneja el show. Si aún no tienes ninguno, sigue [Tu primer show](/tutoriales/primer-show/).

## Paso 1: conecta el controlador a un universo

DMX es el sistema estándar para controlar aparatos de iluminación. Un **universo** es una línea DMX de 512 canales. Un **canal** es un número de 0 a 255 que controla una cosa de un foco, como su rojo o su intensidad. Cada universo tiene una salida, por la que envía la señal a los focos, y una entrada, por la que recibe órdenes de un controlador externo. El controlador se conecta a esa entrada.

1. Ve a *Montaje › Patch* y abre la pestaña *Universos*.
2. En la tarjeta del universo, abre la lista **Entrada** y elige tu controlador. Aparece con el nombre del sistema delante, por ejemplo «MIDI · BCF2000».
3. Al elegirlo aparecen dos campos nuevos: **Perfil de entrada** y **Feedback**. Se rellenan en los pasos 2 y 3.
4. Deja sin marcar **Passthrough**. Esa opción envía lo que llega del controlador directamente a los focos, sin que el programa lo cambie.

Puedes usar el mismo universo en el que están tus focos. Mientras **Passthrough** esté sin marcar, la entrada no cambia lo que sale hacia ellos.

![La tarjeta de un universo, con sus campos numerados: nombre, salida, segunda salida, ajustes de la conexión, entrada, passthrough, mapa de canales y eliminar](img/03-universo.png)

En la imagen, **Entrada** es el número 5 y **Passthrough** el 6. La entrada está en «(ninguna — nada externo mueve este universo)», que es como empieza un universo nuevo.

## Paso 2: elige el perfil de entrada

Los perfiles de entrada sirven para configurar dispositivos externos de control, como cualquier controlador MIDI. Un perfil es la lista de los mandos de un aparato (faders, botones, ruedas), cada uno con su nombre. Sin perfil, el programa solo ve números, como «canal 81». Con perfil, ve nombres, como «Fader 1».

1. En la tarjeta del universo, abre **Perfil de entrada** y busca el modelo de tu controlador. El programa incluye perfiles de los más comunes: Behringer BCF2000, Akai APC, KORG nanoKONTROL, Novation Launchpad y otros.
2. Si está en la lista, elígelo y pasa al paso 3.

### Si tu controlador no está en la lista

Crea su perfil. Se hace en el recuadro **Perfiles de entrada**, que está en la misma pestaña *Universos*, debajo del botón **+ Añadir universo**.

1. Abre **Perfiles de entrada**.
2. Escribe el fabricante en **Nuevo: fabricante** y el modelo en **Modelo**. Pulsa **Crear**.
3. Pulsa **Aprender** y mueve un mando del controlador. El programa detecta cuál es y escribe su número en **Canal**.
4. Escribe su **Nombre**, por ejemplo «Fader 1». En **Tipo**, elige *Button* si es un botón, *Slider* si es un fader o *Knob* si es una rueda. Pulsa **Guardar canal**.
5. Repite los pasos 3 y 4 con cada mando.
6. Vuelve a la tarjeta del universo y elige el perfil nuevo en **Perfil de entrada**.

![El recuadro Perfiles de entrada con el perfil incluido de Behringer BCF2000: cada línea es un mando, con su número, su nombre y su tipo](img/03-perfiles-entrada.png)

Los perfiles que vienen con el programa se pueden consultar, pero no cambiar. Si necesitas uno distinto, crea uno nuevo.

## Paso 3: activa el feedback

El **feedback** es la señal que el programa envía de vuelta al controlador. Sirve para que se enciendan las luces de sus botones o se muevan sus faders motorizados cuando algo cambia en el programa. Un fader motorizado es un fader con un pequeño motor que lo mueve solo.

1. En la tarjeta del universo, abre **Feedback**.
2. Elige el mismo controlador que elegiste en **Entrada**.

Si lo dejas en «(ninguno — los LED del control no se enteran)», los mandos funcionan igual, pero las luces y los motores del controlador no responden. Si tu controlador no tiene luces ni motores, puedes saltarte este paso.

## Paso 4: asigna los mandos a la consola

Cada control de la consola (un botón, un fader, etc.) se puede manejar con un mando físico del controlador. La asignación se hace en el apartado **Control externo** de cada control.

1. Ve a *Directo › Consola* y pulsa **Editar** en la barra superior.
2. Pulsa el botón o el fader que quieres asignar. Se abre su panel.
3. Abre **Control externo** y pulsa **Aprender**. El botón cambia a «Esperando… mueve el control».
4. Pulsa el botón o mueve el fader del controlador. El programa lo detecta y lo deja asignado. El panel muestra a qué mando ha quedado unido, por ejemplo «Universo de entrada 1, canal 47».
5. Repite los pasos 2 a 4 con cada control.
6. Pulsa **Tocar** para volver al modo normal y prueba los mandos.

**Quitar** elimina la asignación de un control.

![El panel de un botón en modo Editar: nombre, función, comportamiento al pulsar, apariencia y, al final, Control externo con los botones Aprender y Quitar](img/05-e-boton.png)

Con el feedback activado, un fader motorizado se mueve solo cuando el fader de la consola cambia de valor en el programa.

Tres cosas más que se asignan igual:

- **Las luces de un botón.** Cuando un botón ya está asignado, aparecen **LED apagado** y **LED encendido**. Son los valores, de 0 a 255, que el programa envía a la luz del botón físico cuando la función está apagada y cuando está encendida. Si la luz no se comporta como esperas, consulta en el manual de tu controlador qué valores usa.
- **El Grand Master**, el control que regula la intensidad de todos los focos a la vez. Pulsa **GM** en la barra superior, abre **Control externo**, pulsa **Aprender** y mueve el fader físico que quieras usar.
- **Las páginas de un marco.** Un marco es un recuadro que agrupa controles en la consola, y puede tener varias páginas. Si tiene más de una, su panel incluye **Aprender pasar página** y **Aprender página atrás**, para cambiar de página con dos botones del controlador.

## Y el tempo

El botón **TAP** de la barra superior sirve para marcar el tempo a golpes, pero no tiene control externo: no se puede asignar a un mando del controlador.

Para marcar el tempo con un botón del controlador hace falta un **dial de tempo**: un control de la consola que cambia la velocidad de las funciones que tiene asignadas, con cuatro mandos externos (marcar a golpes, multiplicar, dividir y volver a la velocidad de partida).

- Si tu proyecto viene de QLC+ y ya tiene un dial de tempo con sus mandos asignados, funciona igual en OrchidLights.
- Un dial creado desde la pantalla todavía no permite elegir las funciones que controla. Hoy se monta con el proyecto como archivo de texto, que se explica en el capítulo [Escritorio y agentes](12-escritorio-y-agentes.md#el-proyecto-como-archivo-de-texto) y, con el ejemplo del dial, en la [guía para agentes](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/main/AGENTS.md).

## Si algo no funciona

- **El controlador no aparece en la lista Entrada.** Causa: el programa se arrancó con `--no-output`, o el controlador no estaba conectado al arrancarlo. Solución: conecta el controlador y vuelve a arrancar el programa sin `--no-output`.
- **Aprender se queda en «Esperando…» y no detecta nada.** Causa: el universo no tiene una entrada elegida. Solución: elige la **Entrada** en *Patch › Universos* (paso 1).
- **El controlador no hace nada en la consola.** Causa: el universo no tiene entrada, o el control de la consola no tiene un mando asignado. Solución: revisa el paso 1 y el paso 4.
- **Las luces del controlador no se encienden o los faders motorizados no se mueven.** Causa: **Feedback** está en «ninguno». Solución: elige el controlador en **Feedback** (paso 3). Si solo falla la luz de un botón, revisa sus valores **LED apagado** y **LED encendido**.
- **Los focos cambian al mover un mando que no has asignado.** Causa: **Passthrough** está marcado. Solución: desmárcalo en la tarjeta del universo.
- **No puedes cambiar un perfil.** Causa: es un perfil incluido con el programa. Solución: crea uno nuevo con **Crear**.
- **No puedes editar la consola.** Causa: el proyecto viene de QLC+ 4. Solución: en *Consola › Editar*, pulsa **Asignar identificadores**. Solo hay que hacerlo una vez y no cambia nada más.

## Siguiente paso

- [Colocar los focos en el escenario 3D](/tutoriales/escenario/), para ver en pantalla lo que hacen tus mandos.
- El capítulo [Consola](05-consola.md) del manual explica todos los tipos de control.
