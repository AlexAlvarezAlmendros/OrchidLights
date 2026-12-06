---
title: "Instalar OrchidLights y abrir el show de demostración"
description: "Tendrás OrchidLights instalado en tu ordenador con Linux y el show de demostración «Sala Orquídea» abierto, listo para probar sus botones sin encender ningún foco."
order: 1
duration: "15 min"
level: "Básico"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "07-planta-y-escenario", "10-dispositivos-y-acceso", "12-escritorio-y-agentes", "13-problemas-y-glosario"]
cover: "img/01-ventana.png"
---

Este tutorial explica cómo instalar OrchidLights en un ordenador con Linux y cómo abrir el show de demostración, llamado «Sala Orquídea». Sirve para tener el programa funcionando y ver un show completo antes de montar el tuyo: por ejemplo, para pulsar sus botones y ver en pantalla de qué color se pone cada foco, sin tener ningún foco conectado.

## Qué necesitas

- Un ordenador con Linux de 64 bits para procesadores Intel o AMD. En las descargas, este tipo de ordenador se indica como `x86_64` o `amd64`. OrchidLights no tiene versiones para Windows ni para macOS.
- Una terminal: la ventana donde se escriben órdenes. Los pasos se indican con órdenes para que puedas copiarlas.
- Permiso de administrador (`sudo`), solo si instalas el paquete `.deb`.
- Ningún foco. Todo este tutorial funciona sin aparatos conectados.

## Antes de elegir: las dos partes del programa

OrchidLights tiene dos partes:

- El **motor**, que calcula las luces y envía la señal a los focos.
- La **interfaz**, que es la pantalla que tú manejas: botones, faders (controles deslizantes) y listas.

La interfaz se ve en una ventana propia, si usas la aplicación de escritorio, o en un navegador web. Las dos muestran exactamente lo mismo.

## Paso 1: elige qué descargar

Ve a la página [Descargas](/descargas/). Hay tres archivos, y solo necesitas uno:

| Archivo | Qué es | Cuándo elegirlo |
|---|---|---|
| `OrchidLights_<versión>_amd64.deb` | La aplicación de escritorio, como paquete de instalación de Debian y Ubuntu. Queda en el menú de aplicaciones y abre los archivos de show con doble clic. | Si usas Debian o Ubuntu. Es la opción recomendada. |
| `OrchidLights_<versión>_amd64.AppImage` | La misma aplicación de escritorio, en un único archivo que se ejecuta sin instalar nada. Necesita que el sistema tenga WebKitGTK 2.38 o posterior, una librería que dibuja la ventana. | Si usas otra distribución de Linux, o si quieres probar sin instalar. |
| `OrchidLights-daemon-x86_64.AppImage` | Solo el motor, sin ventana. La interfaz se abre en el navegador de ese ordenador o de otro. | Para un ordenador fijo en una sala que funciona sin pantalla, o si prefieres usar el navegador. |

Un **AppImage** es un archivo que contiene el programa entero. No se instala: se le da permiso para ejecutarse y se abre.

Junto a los tres archivos está `SHA256SUMS.txt`. Sirve para comprobar que la descarga ha llegado completa y sin cambios. Es opcional. Si lo has descargado en la misma carpeta, escribe:

```bash
cd ~/Descargas
sha256sum -c --ignore-missing SHA256SUMS.txt
```

La orden revisa los archivos que tengas descargados. Si alguno no coincide, lo marca como fallido: en ese caso, vuelve a descargarlo.

## Paso 2: instala o prepara el programa

Sigue solo el apartado del archivo que hayas elegido.

### Aplicación de escritorio, paquete `.deb`

1. Abre una terminal en la carpeta de la descarga e instala el paquete. Cambia `<versión>` por el número que tenga tu archivo, por ejemplo `0.2.0`:

   ```bash
   cd ~/Descargas
   sudo apt install ./OrchidLights_<versión>_amd64.deb
   ```

   El `./` delante del nombre indica a `apt` que use ese archivo. `apt` instala también lo que le falte al sistema para abrir la ventana.

2. Abre la aplicación desde el menú de aplicaciones, donde aparece como **OrchidLights**, o escribe en una terminal:

   ```bash
   orchidlights-desktop
   ```

El paquete instala también dos órdenes para usuarios avanzados: `orchidctl`, para manejar el programa desde la terminal, y `orchidlights-mcp`, para conectarlo a un agente de inteligencia artificial. Las dos necesitan Node.js 18 o posterior. El resto del programa no lo necesita.

### Aplicación de escritorio, AppImage

1. Dale permiso de ejecución y ábrelo:

   ```bash
   cd ~/Descargas
   chmod +x OrchidLights_<versión>_amd64.AppImage
   ./OrchidLights_<versión>_amd64.AppImage
   ```

2. Para abrirlo otras veces, repite solo la última orden.

El AppImage no se añade al menú de aplicaciones ni abre los archivos de show con doble clic. La orden `orchidctl` se usa así: `./OrchidLights_<versión>_amd64.AppImage --ctl status`.

### Solo el motor, AppImage del motor

1. Dale permiso de ejecución y arráncalo con la opción `--open`, que abre la interfaz en el navegador:

   ```bash
   cd ~/Descargas
   chmod +x OrchidLights-daemon-x86_64.AppImage
   ./OrchidLights-daemon-x86_64.AppImage --open
   ```

2. Si el navegador no se abre solo, escribe esta dirección en él: `http://127.0.0.1:9998`. `127.0.0.1` es la dirección del propio ordenador, y `9998` es el **puerto**, el número que distingue a OrchidLights de otros programas del mismo ordenador.

3. Deja la terminal abierta. El motor funciona mientras la terminal está abierta. Para pararlo, pulsa `Ctrl+C` en ella.

El AppImage del motor acepta las mismas opciones que la orden `orchidlightsd` del [manual](01-primeros-pasos.md). Las más útiles:

| Opción | Para qué sirve |
|---|---|
| `--no-output` | No envía señal a los focos. Sirve para aprender y hacer pruebas. |
| `--open` | Abre la interfaz en el navegador al arrancar. |
| `--port 9999` | Usa otro puerto. La dirección pasa a ser `http://127.0.0.1:9999`. |
| `--projects ~/shows` | Elige la carpeta donde el navegador abre y guarda proyectos. Si no la indicas, es la carpeta del proyecto con el que arrancas. |
| `--listen-all` | Permite entrar desde otros equipos de la red, por ejemplo un móvil. |
| `--check show.qxw` | Abre un proyecto, muestra lo que contiene y se cierra. Sirve para comprobar un archivo. |

Si abres el programa sin ningún proyecto, la consola muestra «Una mesa vacía», con los tres pasos para empezar uno. Eso se explica en [Tu primer show en cuatro pasos](/tutoriales/primer-show/).

## Paso 3: descarga el show de demostración

El show de demostración es un proyecto de ejemplo con ocho focos PAR de LED, cuatro cabezas móviles (focos que giran y cambian de dirección), un estrobo y la luz de sala. Todas las capturas del manual están hechas con él.

Descárgalo desde este enlace: [sala-orquidea.qxw](sala-orquidea.qxw). Guárdalo en tu carpeta *Descargas*, que es la que usan las órdenes de los pasos siguientes.

Los archivos `.qxw` son proyectos de OrchidLights. Es el mismo formato que usa QLC+, otro programa de iluminación.

## Paso 4: abre el show

**En la aplicación de escritorio:**

1. Pulsa el nombre del proyecto, arriba a la izquierda. Se abre el menú del proyecto.
2. Pulsa *Abrir…* y elige el archivo `sala-orquidea.qxw`.

Si instalaste el `.deb`, también puedes abrirlo con doble clic en el archivo, o con la orden `orchidlights-desktop ~/Descargas/sala-orquidea.qxw`.

**Con el motor solo:** para el motor si estaba en marcha (`Ctrl+C`) y arráncalo con el archivo al final:

```bash
cd ~/Descargas
./OrchidLights-daemon-x86_64.AppImage --no-output --open sala-orquidea.qxw
```

En los dos casos, ve a *Directo › Consola* en la barra lateral. La **Consola** es la pantalla con los botones del show. En este show están agrupados en *Looks*, *Paletas*, *Posiciones*, *Efectos*, *Niveles* y *Secuencia*.

## Paso 5: pruébalo

1. Pulsa el botón **Azul noche**. El botón se rellena de su color y muestra el símbolo ▶: la función está en marcha. Una **función** es algo que el programa hace con los focos, como ponerlos de un color.
2. En la barra lateral, pulsa *Directo › Planta*. Verás un plano visto desde arriba, con cada foco dibujado del color que está dando en ese momento.

   ![La planta del show de demostración: cada foco es un círculo del color que está dando, y debajo hay botones para encender funciones](img/07-planta.png)

3. En la parte de abajo de la Planta, pulsa **Persecución**. Es una secuencia de colores que se repite: los círculos cambian de color solos.
4. Pulsa **STOP**, arriba a la derecha. Para todas las funciones que están en marcha.

Si algún día no ves nada, recuerda que **BLACKOUT**, también arriba a la derecha, apaga todo. Mientras está activado, el botón dice **SALIR DE BLACKOUT**.

## Practicar sin enviar señal a los focos

La señal que reciben los focos se llama **DMX**: es el sistema estándar para controlar aparatos de iluminación. Se envía por **universos**, que son líneas de 512 **canales**. Cada canal es un número de 0 a 255 que controla una cosa de un foco: su rojo, su intensidad, su giro, etc.

Hay dos formas de practicar sin que la señal llegue a ningún aparato:

- **Con el motor solo**, arráncalo con `--no-output`, como en el paso 4. Todo funciona igual, pero no se envía nada. En *Montaje › Patch › Universos*, la lista de salidas aparece vacía: es normal.
- **Con la aplicación de escritorio**, que no tiene la opción `--no-output`, deja los universos sin salida. Se hace en *Montaje › Patch › Universos*, en el campo *Salida* de cada universo. Un universo sin salida no envía nada a los focos.

El show de demostración ya está preparado para practicar. Su universo «Escenario» envía la señal por ArtNet (un sistema para enviar DMX por una red de ordenadores) a la dirección `127.0.0.1`, que es el propio ordenador. Por eso la señal no sale a la red. En la imagen, es el campo número 2:

![La tarjeta del universo «Escenario» en el Patch, con la salida ArtNet a la dirección 127.0.0.1](img/03-universo.png)

> **Antes de conectar focos de verdad**, comprueba qué salida tiene cada universo. Si un universo envía por la red, los focos conectados a esa red se encienden en cuanto pulses un botón.

## Abrirlo desde un móvil

La aplicación de escritorio arranca el motor abierto a la red, para que puedas entrar desde un móvil o una tableta. Con el motor solo, hay que arrancarlo con `--listen-all`. En los dos casos, cada móvil necesita darse de alta en *Ajustes › Dispositivos*. Se explica en [Manejar las luces desde el móvil](/tutoriales/movil/).

## Dejarlo funcionando como servicio

Un servicio es un programa que funciona en segundo plano, sin ventana. Sirve para que el motor siga funcionando aunque cierres la sesión del ordenador, por ejemplo en un equipo fijo de una sala.

El servicio de OrchidLights se instala cuando compilas el programa desde su código fuente y lo instalas en el sistema. El paquete `.deb` y los AppImage no lo traen. Con esa instalación, se activa así:

```bash
systemctl --user enable --now orchidlights
sudo loginctl enable-linger $USER
```

La primera orden arranca el motor y hace que arranque solo cada vez que inicias sesión. La segunda hace que siga funcionando aunque nadie haya iniciado sesión. Después se entra con el navegador en `http://127.0.0.1:9998`. Las instrucciones para compilar están en el [README del repositorio](https://github.com/AlexAlvarezAlmendros/OrchidLights#compilar).

## Si algo no funciona

- **El AppImage no se abre y el mensaje habla de FUSE.** FUSE es un componente de Linux que usan los AppImage para abrirse, y a tu sistema le falta. Arráncalo con `APPIMAGE_EXTRACT_AND_RUN=1` delante, por ejemplo `APPIMAGE_EXTRACT_AND_RUN=1 ./OrchidLights-daemon-x86_64.AppImage --open`. Así lo arrancan las pruebas automáticas del proyecto, que funcionan sin FUSE. La otra solución habitual es instalar la versión 2 de FUSE de tu distribución; en Ubuntu 24.04 el paquete se llama `libfuse2t64`.
- **El AppImage de escritorio no arranca.** Una causa posible es que al sistema le falte WebKitGTK 2.38 o posterior, que este AppImage necesita. Si usas Debian o Ubuntu, instala el paquete `.deb`: `apt` instala lo que falte.
- **El motor se cierra al arrancar y dice `Could not listen on 127.0.0.1:9998`.** Otro programa ya usa ese puerto, normalmente otra copia de OrchidLights o la aplicación de escritorio. Ciérralo, o arranca el motor con `--port 9999` y entra en `http://127.0.0.1:9999`.
- **El navegador muestra «Este daemon pide un token».** Estás entrando en un motor abierto a la red sin estar dado de alta. Pasa, por ejemplo, si abres en el navegador el motor de la aplicación de escritorio. En ese ordenador, usa la ventana de la aplicación. Para entrar desde otro equipo, dalo de alta como se explica en [Manejar las luces desde el móvil](/tutoriales/movil/).
- **La lista de salidas está vacía.** El motor se arrancó con `--no-output`. Si quieres enviar señal a los focos, arráncalo sin esa opción.
- **Pulso un botón y en la Planta no cambia nada.** Puede estar activado el blackout (el botón dice **SALIR DE BLACKOUT**) o bajado el Grand Master, el control **GM** que regula la intensidad de todos los focos. Pulsa **SALIR DE BLACKOUT**, o pulsa **GM** y súbelo.

## Siguiente paso

- [Tu primer show en cuatro pasos](/tutoriales/primer-show/): monta un show desde cero, con tus focos, una escena y un botón.
- Si ya tienes shows de QLC+: [Traer tus shows de QLC+](/tutoriales/qlcplus/).
