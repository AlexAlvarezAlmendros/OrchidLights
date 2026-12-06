---
title: "Manejar las luces desde el móvil"
description: "Tendrás un móvil o una tableta emparejados con OrchidLights, con permiso solo para lo que necesitan, y sabrás quitarles el acceso."
order: 3
duration: "10 min"
level: "Básico"
manual: ["10-dispositivos-y-acceso", "01-primeros-pasos", "12-escritorio-y-agentes"]
cover: "img/01-movil-consola.png"
seoTitle: "Controlar luces DMX desde el móvil o la tableta, sin app"
---

Este tutorial explica cómo usar OrchidLights desde un móvil o una tableta. Sirve para manejar las luces sin estar delante del ordenador: por ejemplo, para que otra persona encienda los colores desde el escenario con su móvil, sin poder borrar ni cambiar el show. El móvil no necesita ninguna aplicación: usa su navegador web.

## Qué necesitas

- OrchidLights funcionando en un ordenador con Windows, macOS o Linux. Si aún no lo tienes, sigue [Instalar OrchidLights](/tutoriales/instalar/).
- Un proyecto con algunos botones en la consola. La consola es la pantalla con los botones y faders (controles deslizantes) con los que se maneja el show. Si aún no tienes ninguno, sigue [Tu primer show](/tutoriales/primer-show/).
- Un móvil o una tableta con navegador y cámara.
- El ordenador y el móvil conectados a la misma red, por ejemplo al mismo wifi.

## Paso 1: abre el programa a la red

OrchidLights tiene un **motor**, que es la parte que calcula las luces y envía la señal a los focos. Si arrancas el motor desde una terminal sin opciones, solo acepta conexiones desde su propio ordenador. Es así por seguridad: si no, cualquiera conectado al mismo wifi podría apagar las luces. La aplicación de escritorio, en cambio, arranca el motor ya abierto a la red.

Para comprobar cómo está:

1. En el ordenador, pulsa el botón de la rueda dentada de la barra superior. Se abren los **Ajustes**.
2. Pulsa **Dispositivos**.
3. Mira el apartado *Acceso desde la red*:
   - Si muestra una o más direcciones, cada una con un código QR, el programa ya está abierto a la red. Pasa al paso 2.
   - Si dice «El motor solo escucha en este equipo», cierra el programa y vuelve a arrancarlo desde una terminal con la opción `--listen-all`:

```bash
orchidlightsd --listen-all mi-show.qxw
```

Con el programa abierto a la red, todo dispositivo que entra desde otro equipo necesita una **llave**: un código que le permite entrar. Los códigos QR de *Acceso desde la red* solo llevan la dirección del ordenador, no la llave. Cada móvil recibe su propia llave en el paso siguiente.

## Paso 2: empareja el móvil

Emparejar es dar de alta un dispositivo para que pueda entrar en el programa. Al emparejarlo, el programa crea una llave solo para ese dispositivo.

Hazlo en el ordenador, en la misma pantalla *Ajustes › Dispositivos*:

1. En **Nombre**, escribe un nombre para reconocer el dispositivo, por ejemplo «Móvil de Ana».
2. En **Rol**, elige **Operar** o **Diseñar**. La tabla de abajo explica cuál elegir.
3. Pulsa **Emparejar**.
4. Aparece una tarjeta con el nombre del dispositivo y un código QR. Abre la cámara del móvil y apunta al código. El móvil abre OrchidLights en su navegador.
5. Cuando el móvil muestre la consola, pulsa **Hecho** en el ordenador.

> **La llave solo se muestra una vez.** Escanea el código antes de pulsar **Hecho**. Si cierras la tarjeta sin escanearlo, quita ese dispositivo con **Revocar** (paso 4) y emparéjalo otra vez.

Si la cámara no lee el código, escribe en el navegador del móvil la dirección que aparece debajo del código QR. Esa dirección ya lleva la llave dentro.

El móvil guarda la llave en su navegador. Para volver a entrar otro día, abre en el móvil la dirección del ordenador que aparece en *Acceso desde la red*. No hace falta emparejarlo de nuevo.

![La pantalla Dispositivos con un dispositivo recién emparejado. Como el programa no está abierto a la red, la tarjeta avisa de que el móvil no podrá entrar y muestra la llave como texto en lugar del código QR](img/11-emparejar.png)

En esta imagen el programa no estaba abierto a la red. Por eso la tarjeta avisa de que el móvil no podrá entrar y muestra la llave como texto, en lugar del código QR. Si te pasa, vuelve al paso 1.

### Qué rol elegir

El rol decide qué puede hacer el dispositivo.

| Rol | Qué puede hacer | Qué no puede hacer | Para quién |
|---|---|---|---|
| **Operar** | Usar la consola y la Mesa (la pantalla para controlar los canales uno a uno), apagar todo (BLACKOUT), parar todo (STOP), regular el Grand Master y encender el piloto automático. | Crear, cambiar ni borrar nada. Abrir ni guardar proyectos. Deshacer. | Quien solo maneja las luces durante el show. |
| **Diseñar** | Todo lo anterior, y además crear y cambiar focos, funciones y controles de la consola. | Abrir archivos del disco, apagar el programa y emparejar otros dispositivos. | Quien prepara el show. |

Un **canal** es un número de 0 a 255 que controla una cosa de un foco, como su rojo o su intensidad. El **Grand Master** es el control que regula la intensidad de todos los focos a la vez.

Puedes cambiar el rol más tarde, en la lista de dispositivos de esta misma pantalla, con el desplegable que hay junto a cada uno.

## Paso 3: maneja las luces desde el móvil

En el móvil el programa es el mismo que en el ordenador, pero colocado de otra forma:

- **Arriba**: el nombre del proyecto, un punto verde que indica que hay conexión con el motor, **GM** (el Grand Master) y **BLACKOUT**, que apaga todos los focos al instante.
- **Abajo**: cinco pestañas para elegir la pantalla: *Consola*, *Mesa*, *Planta*, *Montaje* y *Asistente*. La pestaña *Montaje* da acceso a Funciones, Patch y Escenario.
- **Justo encima de las pestañas**: los controles del directo. Son el tempo (el botón del metrónomo, la velocidad en BPM o pulsos por minuto, y **TAP** para marcarla a golpes), **AUTO**, que enciende el piloto automático, y **STOP**, que para todas las funciones en marcha.

![La consola en un móvil: los botones en dos columnas, el botón Niveles, la fila con el tempo, AUTO y STOP, y las cinco pestañas en la parte de abajo](img/01-movil-consola.png)

En la *Consola*, los botones se colocan en dos columnas. Los faders se abren con el botón **Niveles**.

Los faders de una pantalla táctil no saltan al punto donde pones el dedo. Suben o bajan lo mismo que muevas el dedo, desde donde estaban. Así no cambias un valor de golpe por tocarlo sin querer.

Un móvil con el rol **Operar** solo muestra las pantallas que ese rol puede usar: la *Consola* y la *Mesa*. Las demás pestañas no aparecen.

## Paso 4: quita el acceso a un dispositivo

Quitar el acceso sirve para que un móvil no pueda volver a entrar, por ejemplo si se pierde o si esa persona ya no trabaja en el show.

En *Ajustes › Dispositivos*, la lista muestra cada dispositivo emparejado con su estado: *sin estrenar* (nunca ha entrado), *visto a las…* (la última vez que entró) o *conectado* (está dentro ahora).

1. Junto al dispositivo, pulsa **Revocar**. El botón cambia a **¿Revocar?**.
2. Púlsalo otra vez para confirmar. Su llave deja de funcionar y, si el móvil estaba dentro, se desconecta al momento.

Para que ese móvil vuelva a entrar, emparéjalo otra vez como en el paso 2.

En el apartado *Conectados* aparecen los dispositivos que están dentro en este momento. **Desconectar** cierra la conexión de uno, pero no anula su llave. Para que no pueda volver a entrar, usa **Revocar**.

Lo mismo se puede hacer desde una terminal: `orchidctl pair "Móvil de Ana"` empareja un dispositivo, `orchidctl devices` muestra la lista y `orchidctl revoke "Móvil de Ana"` le quita el acceso.

## Paso 5 (opcional): limita también la pantalla del ordenador

Si el ordenador también queda al alcance de otras personas, puedes dejar en su pantalla solo la consola. Hay dos formas:

- **Modo operador.** Oculta en esa pantalla todo lo que sirve para editar. Para activarlo, pulsa el botón **Operador** de la barra superior, el del candado. Para salir, mantén pulsado ese mismo botón.
- **Modo kiosko.** Es una versión más estricta, solo para la aplicación de escritorio. Se activa arrancando la aplicación con la opción `--kiosk`. Para salir hay que escribir un PIN, que eliges con la opción `--kiosk-pin`, por ejemplo `orchidlights-desktop --kiosk --kiosk-pin 4321`. La limitación afecta también a los móviles conectados al mismo programa.

## Si algo no funciona

- **El móvil no carga la página.** Causa: el programa no está abierto a la red, o el móvil está conectado a otra red. Solución: comprueba el paso 1 y conecta el móvil al mismo wifi que el ordenador.
- **La tarjeta del dispositivo muestra la llave como texto, sin código QR.** Causa: el programa no está abierto a la red. Solución: ábrelo a la red (paso 1), revoca ese dispositivo y emparéjalo otra vez.
- **El móvil muestra «Conectar con la mesa» y dice «Este daemon pide un token».** Causa: el móvil no tiene una llave válida. Entró por una dirección sin llave, o su dispositivo fue revocado. Solución: emparéjalo (paso 2) y escanea su código QR. No escribas en un móvil la llave maestra, el código que da acceso completo al programa: con ella no se puede limitar lo que hace ni quitarle el acceso.
- **El móvil solo ve la Consola y la Mesa, y no puede editar nada.** Causa: tiene el rol **Operar**. Solución: si esa persona tiene que preparar el show, cámbiale el rol a **Diseñar** en la lista de dispositivos.
- **Has cerrado la tarjeta sin escanear el código.** Causa: la llave solo se muestra una vez. Solución: revoca ese dispositivo y emparéjalo otra vez.

## Siguiente paso

- [Conectar un controlador MIDI](/tutoriales/midi/), para manejar la consola con botones y faders físicos.
- El capítulo [Dispositivos y acceso](10-dispositivos-y-acceso.md) del manual tiene todos los detalles.
