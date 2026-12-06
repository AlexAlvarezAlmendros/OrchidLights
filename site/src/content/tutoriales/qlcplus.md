---
title: "Traer tus shows de QLC+"
description: "Tendrás tu show de QLC+ abierto y editable en OrchidLights, con los perfiles de tus focos en su sitio y una copia que conserva lo que QLC+ no guarda."
order: 7
duration: "20 min"
level: "Intermedio"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "05-consola", "12-escritorio-y-agentes", "13-problemas-y-glosario"]
cover: "img/02-menu-proyecto.png"
seoTitle: "Abrir tus shows de QLC+ en un software DMX gratis"
---

Este tutorial explica cómo abrir en OrchidLights los shows que hiciste con QLC+, el programa de control de iluminación del que procede OrchidLights. Sirve para seguir usando tus shows sin rehacerlos: por ejemplo, abrir el proyecto de una gira que montaste en QLC+ y manejarlo desde la tableta, o volver a abrirlo en QLC+ si lo necesitas.

## Qué necesitas

- OrchidLights instalado. Si aún no lo tienes, sigue [Instalar OrchidLights](/tutoriales/instalar/).
- El archivo de tu show de QLC+, que termina en `.qxw`.
- Si en QLC+ creaste perfiles propios para algún foco, sus archivos `.qxf` (se explica abajo qué son).

## Qué tienen en común los dos programas

OrchidLights usa el mismo motor de iluminación que QLC+ y el mismo formato de archivo, `.qxw`. Por eso:

- Un proyecto hecho en QLC+ se abre en OrchidLights.
- Un proyecto guardado en OrchidLights se abre en QLC+.
- La lista de modelos de focos es la de QLC+: más de 1.700 modelos.

Algunas pantallas cambian de nombre. La consola virtual de QLC+ (*Virtual Console*) es aquí la **Consola**, y la *Simple Desk* es la **Mesa**.

## Paso 1: comprueba el archivo (opcional)

Si tienes el AppImage del motor, puedes revisar el show antes de abrirlo. La opción `--check` abre el proyecto, muestra lo que contiene y se cierra, sin enviar nada a los focos:

```bash
cd ~/Descargas
./OrchidLights-daemon-x86_64.AppImage --check --no-output ~/shows/mi-show.qxw
```

La respuesta lista los focos (`Fixtures:`), con su universo y sus canales, y las funciones (`Functions:`). Si a algún foco le falta su perfil, al final aparece `Project loaded with unresolved definitions:` con el fabricante y el modelo que no encuentra. En ese caso, sigue el paso 2 antes de abrir el show.

## Paso 2: lleva los perfiles de tus focos

Un **perfil** (o definición) de un foco es un archivo `.qxf` que describe sus canales: cuál es el rojo, cuál la intensidad, cuál el giro. Con él, el programa sabe qué hace cada canal. OrchidLights trae los perfiles de la lista de QLC+.

Si en QLC+ creaste o modificaste perfiles, esos archivos no están en la lista. OrchidLights los busca en dos carpetas:

| Carpeta | Qué contiene |
|---|---|
| `~/.qlcplus/fixtures` | La carpeta donde QLC+ guarda los perfiles de usuario. OrchidLights también la lee. |
| `~/.orchidlights/fixtures` | La carpeta de perfiles de usuario de OrchidLights. |

El símbolo `~` es tu carpeta personal.

- **Si usaste QLC+ en este mismo ordenador**, no tienes que hacer nada: tus perfiles ya están en `~/.qlcplus/fixtures`.
- **Si el show viene de otro ordenador**, copia sus archivos `.qxf` a la carpeta de OrchidLights:

  ```bash
  mkdir -p ~/.orchidlights/fixtures
  cp /ruta/a/tus-perfiles/*.qxf ~/.orchidlights/fixtures/
  ```

Después cierra OrchidLights y vuelve a abrirlo: los perfiles se leen al arrancar. Si uno de tus perfiles tiene el mismo fabricante y modelo que uno de la lista, el programa usa el tuyo.

Los perfiles de entrada que creaste en QLC+ también se leen, desde `~/.qlcplus/inputprofiles`. Un perfil de entrada es la lista de los mandos de un controlador externo, como un controlador MIDI, cada uno con su nombre.

OrchidLights todavía no tiene un editor de perfiles `.qxf`. Para crear uno nuevo, usa el editor de fixtures de QLC+ y copia el archivo a `~/.orchidlights/fixtures`.

## Paso 3: abre el show

> **Antes de abrirlo cerca de los focos:** el show conserva las salidas que tenía en QLC+. Si este ordenador está conectado a la red o al adaptador de los focos, se encenderán en cuanto pulses un botón. Para revisarlo con calma, abre el show con el motor solo y la opción `--no-output`.

**En la aplicación de escritorio:**

1. Pulsa el nombre del proyecto, arriba a la izquierda. Se abre el menú del proyecto.
2. Pulsa *Abrir…* y elige tu archivo `.qxw`.

Si instalaste el paquete `.deb`, también puedes abrirlo con doble clic en el archivo.

**Con el motor solo:** arráncalo con el archivo al final. Se abre en el navegador:

```bash
cd ~/Descargas
./OrchidLights-daemon-x86_64.AppImage --no-output --open ~/shows/mi-show.qxw
```

En el navegador, el apartado *Abrir* del menú del proyecto muestra los archivos `.qxw` de esa misma carpeta.

Al abrirlo verás que **la consola no se ve igual que en QLC+**. QLC+ coloca cada control en una posición fija, pensada para una pantalla concreta. OrchidLights coloca los controles en filas que se adaptan al ancho de cada pantalla, del ordenador al móvil, y mantiene su orden. Si quieres otro orden, cámbialo en *Directo › Consola › Ordenar*.

## Paso 4: si el show es de QLC+ 4, asigna identificadores

Los proyectos guardados con QLC+ 4 no tienen **identificadores de widget**. Un widget es cada control de la consola (un botón, un fader…), y el identificador es el número con el que el programa distingue cada uno. Sin él, la consola de ese proyecto no se puede editar.

1. Ve a *Directo › Consola* y pulsa **Editar** en la barra superior.
2. Si el proyecto es de QLC+ 4, aparece un aviso que dice que hay widgets sin identificador, de una versión antigua de QLC+. Los controles afectados muestran «sin identificador».
3. Pulsa **Asignar identificadores**. Solo hay que hacerlo una vez y no cambia nada más del show.
4. Pulsa **Guardar** en la barra superior, para que los identificadores queden en el archivo.

Hazlo nada más abrir el proyecto, aunque no vayas a editar nada: los faders de nivel de ese proyecto tampoco responden hasta que tienen su identificador.

## Paso 5: revisa las salidas y las entradas

1. Ve a *Montaje › Patch › Universos*.
2. Comprueba la **Salida** de cada universo: es la conexión por la que se envía la señal a los focos. Si el show se hizo en otro ordenador, puede que esa conexión no exista en este (por ejemplo, otra tarjeta de red). Elígela de nuevo.
3. Si usas un controlador MIDI, comprueba la **Entrada** y el **Perfil de entrada** del universo al que está conectado.

Si la lista de salidas está vacía, el motor se arrancó con `--no-output`. Es lo esperado mientras revisas.

## Paso 6: guarda una versión de OrchidLights

Para conservar intacto el archivo original de QLC+, la primera vez usa *Guardar como…* en el menú del proyecto y ponle otro nombre. Después, guarda los cambios con el botón **Guardar** de la barra superior.

## Ir y volver entre OrchidLights y QLC+

Casi todo el show funciona igual en los dos programas. Por ejemplo, las teclas asignadas a los botones de la consola y la colocación de los focos en la Planta también funcionan en QLC+, y un dial de tempo hecho en QLC+ funciona en OrchidLights.

Hay tres cosas de OrchidLights que QLC+ no conoce. OrchidLights las guarda en apartados propios del archivo `.qxw`. QLC+ avisa de que no los entiende y abre el show igual, pero **si guardas el proyecto desde QLC+, esos apartados se pierden**:

| Qué es | Qué pasa al guardar en QLC+ |
|---|---|
| El orden de los controles de la consola, el que se cambia en modo *Ordenar* | Se pierde el orden. Los controles se conservan. |
| Las reglas del piloto automático, que dicen qué funciones puede usar y cuándo | Se pierden las reglas. Las funciones se conservan. |
| Los botones de tipo **Override**, que ponen una escena de color por encima de lo que está encendido | En QLC+ funcionan como botones normales. |

![La consola en modo Ordenar: cada control se puede arrastrar a otro sitio, y ese orden es lo que QLC+ no guarda](img/05-ordenar.png)

### Haz una copia que lo conserve todo

La orden `orchidctl export` guarda el proyecto abierto en un archivo de texto que incluye el orden de la consola y las reglas del piloto automático. Si después alguien guarda el show desde QLC+, esa copia permite recuperarlos.

Con OrchidLights abierto y tu show cargado, escribe en una terminal:

```bash
orchidctl export -o mi-show.yaml
```

Para recuperar lo perdido, abre el show en OrchidLights y escribe:

```bash
orchidctl diff mi-show.yaml          # muestra qué cambiaría, sin cambiar nada
orchidctl apply mi-show.yaml --save  # lo aplica y guarda el proyecto
```

`orchidctl` viene con el paquete `.deb`. Con el AppImage de escritorio se escribe `./OrchidLights_<versión>_amd64.AppImage --ctl` en lugar de `orchidctl`. Necesita Node.js 18 o posterior. Las órdenes están explicadas en el capítulo [Escritorio y agentes](12-escritorio-y-agentes.md) del manual.

## Copiar partes de otro show

Para reutilizar focos o funciones de otro `.qxw` sin abrirlo entero, usa *Importar de otro proyecto…* en el menú del proyecto:

1. Elige el archivo.
2. Marca los focos y las funciones que quieres copiar.
3. Pulsa **Importar**.

Una función marcada se copia con todo lo que necesita para funcionar, aunque no lo marques: sus escenas, sus grupos y sus palettes. Haz esto desde la aplicación de escritorio: desde el navegador, el programa pide la llave maestra.

## Si algo no funciona

- **No puedo editar la consola.** El proyecto viene de QLC+ 4 y sus widgets no tienen identificador. En *Directo › Consola › Editar*, pulsa **Asignar identificadores**.
- **Un foco aparece como «· sin definición» en *Montaje › Patch › Fixtures*.** Al programa le falta su perfil `.qxf`, y lo trata como un regulador simple, sin nombres de canal. Copia el archivo a `~/.orchidlights/fixtures` y vuelve a abrir el programa.
- **El motor se cierra al arrancar y dice `Project loaded with unresolved definitions`.** Es el mismo problema: falta el perfil de algún foco, y el motor no arranca para que no lo trates como un regulador simple sin darte cuenta. Copia el `.qxf` que nombra a `~/.orchidlights/fixtures` y vuelve a arrancarlo.
- **He perdido el orden de la consola o las reglas del piloto automático.** El proyecto se guardó desde QLC+. Recupéralos con `orchidctl apply` desde una copia hecha con `orchidctl export`.
- **Pulso un color sobre una secuencia y sale una mezcla, por ejemplo magenta.** Con un botón normal, los colores se suman. En *Consola › Editar*, cambia el botón: en **Al pulsar**, elige **Override**. Se explica en [Paletas de color](05-consola.md#paletas-de-color).
- **No se enciende ningún foco.** El universo no tiene salida o tiene una que no existe en este ordenador. Elígela en *Montaje › Patch › Universos*, campo **Salida**.
- **El controlador MIDI no hace nada.** El universo no tiene entrada. En *Montaje › Patch › Universos*, elige la **Entrada** y su **Perfil de entrada**.
- **`orchidctl` dice «hace falta Node 18 o más nuevo».** Instala Node.js: `sudo apt install nodejs`.

## Siguiente paso

- [Manejar las luces desde el móvil](/tutoriales/movil/): usa tu show de QLC+ desde un móvil o una tableta.
- [Que las luces sigan la música: el piloto automático](/tutoriales/piloto/): deja que el programa cambie las luces de tu show siguiendo la música.
