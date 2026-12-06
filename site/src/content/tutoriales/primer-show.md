---
title: "Tu primer show en cuatro pasos"
description: "Tendrás un proyecto guardado con tus focos dados de alta, una escena de color y un botón en la consola que la enciende y la apaga."
order: 2
duration: "30 min"
level: "Básico"
manual: ["01-primeros-pasos", "02-barra-del-show", "03-patch", "04-funciones", "05-consola", "06-mesa", "07-planta-y-escenario", "13-problemas-y-glosario"]
cover: "img/01-mesa-vacia.png"
seoTitle: "Tutorial de software DMX: tu primer show en cuatro pasos"
---

Este tutorial explica cómo montar un show desde un proyecto vacío. Sirve para aprender el orden en que se prepara cualquier show: primero le dices al programa qué focos tienes, después creas lo que van a hacer, luego pones eso en botones y por último lo manejas en directo. Por ejemplo, al terminar tendrás un botón «AZUL» que pone tus focos en azul con un toque.

## Qué necesitas

- OrchidLights instalado. Si aún no lo tienes, sigue [Instalar OrchidLights](/tutoriales/instalar/).
- Si vas a usar focos de verdad: la **dirección DMX** y el **modo** de cada uno. Los dos se ven y se cambian en el menú o en los interruptores del propio foco. Justo debajo se explica qué son.
- Si no tienes focos, no pasa nada: puedes hacerlo todo y ver el resultado en pantalla.

## Las palabras que vas a usar

| Palabra | Qué es |
|---|---|
| **DMX** | El sistema estándar con el que se controlan los aparatos de iluminación. |
| **Fixture** | Un aparato de iluminación: un foco, una cabeza móvil, un regulador de intensidad. En este tutorial se dice «foco». |
| **Canal** | Un número de 0 a 255 que controla una cosa de un foco: su rojo, su intensidad, su giro, etc. Cada foco usa varios canales. |
| **Universo** | Una línea DMX con 512 canales. Por ella se envía la señal a los focos conectados. |
| **Dirección** | El número del primer canal que ocupa un foco, del 1 al 512. Es el mismo número que se configura en el propio foco. |
| **Modo** | La configuración de un foco que decide cuántos canales usa. Un mismo foco puede tener, por ejemplo, un modo de 5 canales y otro de 12. |

## Antes de empezar: un proyecto vacío

**En la aplicación de escritorio:**

1. Pulsa el nombre del proyecto, arriba a la izquierda. Se abre el menú del proyecto.
2. Pulsa **Nuevo**. Si tenías cambios sin guardar, el programa te avisa antes.

**Con el motor solo, en el navegador:** si el motor está en marcha, páralo con `Ctrl+C` en su terminal. Después arráncalo sin ningún proyecto y con la opción `--projects`, que indica en qué carpeta se guardará el tuyo. Así empiezas ya con un proyecto vacío:

```bash
mkdir -p ~/shows
cd ~/Descargas
./OrchidLights-daemon-x86_64.AppImage --no-output --projects ~/shows --open
```

En la pantalla *Directo › Consola* aparece «Una mesa vacía», con los tres primeros pasos de este tutorial. Cada paso de la lista lleva a su pantalla.

## Paso 1: Patch, dile al programa qué focos tienes

El **Patch** es la pantalla donde indicas qué focos hay, qué dirección tiene cada uno y por qué conexión se les envía la señal. Está en *Montaje › Patch*.

### Añade los focos

1. Ve a *Montaje › Patch* y pulsa la pestaña **Fixtures**.
2. Abre el apartado *Añadir fixtures*.
3. En **Fabricante**, escribe parte del nombre de la marca de tu foco y elígela en la lista.
4. En **Modelo**, elige el modelo exacto. El programa conoce más de 1.700 modelos.
5. En **Modo**, elige el mismo modo que tiene configurado el foco en su menú. La lista indica cuántos canales usa cada modo. Si el modo no coincide, el foco se enciende pero no hace lo que le pides.
6. En **Universo**, deja `U1`, el universo 1.
7. En **Dirección**, escribe la dirección DMX del foco.
8. Si tienes varios focos iguales seguidos, escribe cuántos en **Cantidad**. **Hueco** es el número de canales libres que se dejan entre un foco y el siguiente. Si no quieres dejar canales libres, deja 0.
9. Lee la línea que hay encima del botón: indica qué canales van a ocupar los focos. Por ejemplo, «1 × 14 canales, de 1 a 14».
10. Pulsa **Añadir**.

![El formulario «Añadir fixtures»: los números rosas siguen el orden de los campos, de Fabricante (1) a Añadir (8)](img/03-anadir-fixtures.png)

Los focos aparecen en la lista de la pestaña **Fixtures**. Cambia el **Nombre** de cada uno por uno que diga dónde está, como «Par 1» o «Frontal izquierdo». Te ayudará en los pasos siguientes.

> **Para un regulador de intensidad sencillo** que no está en la lista, elige el fabricante *Generic* y el modelo *Generic*. El modo indica cuántos canales tiene.

### Elige por dónde sale la señal

1. Pulsa la pestaña **Universos**. Cada universo es una tarjeta.
2. En la tarjeta del universo 1, en **Salida**, elige la conexión por la que llega la señal a tus focos: la red (ArtNet o E1.31, dos sistemas para enviar DMX por una red de ordenadores) o un adaptador USB a DMX.
3. Si no tienes focos conectados, deja **Salida** sin elegir. El programa funciona igual y no envía nada.

Si quieres comprobar que dos focos no ocupan los mismos canales, pulsa **ver los 512 canales** en la tarjeta del universo. Cada foco aparece de un color.

## Paso 2: Funciones, crea una escena

Una **función** es algo que el programa hace con los focos: encenderlos de un color, moverlos, hacer una secuencia. Una **escena** es el tipo de función más sencillo: pone unos canales en unos valores fijos. Sirve para guardar un aspecto concreto de la luz, por ejemplo «todos los focos en azul».

1. Ve a *Montaje › Funciones* y pulsa **Nueva función**.
2. En **Tipo**, elige **Escena**.
3. En **Nombre**, escribe «Azul» y pulsa **Crear**. Se abre el editor de la escena, vacío.
4. Debajo de la lista de valores hay dos desplegables. En el primero, elige un foco. En el segundo, *Añadir canal…*, elige el canal. Los nombres de los canales vienen de la definición del foco y suelen estar en inglés: *Red* (rojo), *Green* (verde), *Blue* (azul), *Dimmer* (intensidad).
5. Añade el canal *Blue* y sube su fader hasta 255, o escribe 255 en el número. 0 es apagado y 255 es el máximo.
6. Si el foco tiene un canal *Dimmer*, añádelo también y súbelo. Es el canal de la intensidad: con él a 0, el foco no da luz aunque tenga color.
7. Repite los pasos 4 a 6 con cada foco.

![Los valores de una escena: cada fila es un canal de un foco, con su fader y su valor de 0 a 255](img/04-escena.png)

Para no repetir el mismo color foco a foco, abre *Herramientas de canal*, debajo de la lista. Permite elegir el color de un foco con un selector y copiarlo a todos los focos del mismo modelo.

**Pruébala.** En la lista de funciones, pulsa ▶ junto a «Azul». El botón se pone verde mientras la función está en marcha. Pulsa ■ para pararla.

Crea una segunda escena igual, por ejemplo «Rojo» con el canal *Red*. Así tendrás dos botones que comparar en el paso siguiente.

> **Otra forma de crear una escena:** pon los focos como quieras a mano en *Directo › Mesa* y guarda el resultado como escena. Se llama volcar y se explica en el capítulo [Mesa](06-mesa.md#volcar-a-escena) del manual.

## Paso 3: Consola, pon la escena en un botón

La **Consola** es la pantalla con los botones y faders (controles deslizantes) con los que se maneja el show. Cada control se llama **widget**. La consola tiene tres modos, que se eligen en la barra superior: **Tocar** para usarla, **Ordenar** para mover los controles de sitio y **Editar** para crearlos y configurarlos.

1. Ve a *Directo › Consola* y pulsa **Editar** en la barra superior.
2. En la fila *Añadir:*, pulsa **+ Botón**. El botón nuevo aparece seleccionado y su panel de ajustes se abre a la derecha.
3. En **Nombre**, escribe «AZUL». Es el texto del botón.
4. En **Función**, elige la escena «Azul».
5. En **Al pulsar**, deja **Toggle**: una pulsación enciende la función y otra la apaga. (**Flash** la enciende solo mientras mantienes el botón pulsado.)
6. Abre *Apariencia* y elige un color en **Fondo**. En una sala a oscuras, los botones se reconocen antes por el color que por el texto.
7. Cierra el panel con `Esc` o con la ✕.
8. Repite los pasos 2 a 7 para la escena «Rojo».

![La consola en modo Editar: la fila de Añadir (1), un botón seleccionado (2) y su panel de ajustes a la derecha (3)](img/05-editar.png)

**Un atajo:** en *Montaje › Funciones*, pulsa **Selección**, marca las escenas y pulsa **Crear botonera**. El programa crea un botón para cada una.

## Paso 4: Directo, maneja el show

1. Pulsa **Tocar** en la barra superior. Ahora los botones encienden sus funciones.
2. Pulsa «AZUL». El botón se rellena de su color y muestra el símbolo ▶: la escena está en marcha.
3. Comprueba el resultado en pantalla:
   - En *Directo › Mesa* ves los canales del universo con sus valores. Los de la escena se mueven a 255.
   - En *Directo › Planta* ves un plano visto desde arriba, con cada foco del color que está dando. Los focos nuevos aparecen abajo, en *Sin colocar*: pulsa uno para ponerlo en el plano y arrástralo a su sitio.
4. Pulsa «AZUL» otra vez para apagarla.

Arriba a la derecha hay tres controles que están siempre en el mismo sitio, en todas las pantallas:

| Control | Qué hace |
|---|---|
| **STOP** | Para todas las funciones que están en marcha. El número indica cuántas hay. |
| **GM** | El Grand Master: regula la intensidad de todos los focos a la vez. |
| **BLACKOUT** | Apaga todos los focos al instante. Mientras está activado, dice **SALIR DE BLACKOUT**. Al salir, las funciones no se encienden solas: tienes que volver a pulsarlas. |

`Ctrl+Z` deshace cambios del proyecto, como borrar una escena. No para una función que está en marcha: para eso se usa **STOP**.

## Guarda el proyecto

**Los cambios no se guardan solos.** Todo lo que has hecho se pierde al cerrar el programa si no lo guardas.

1. La primera vez, abre el menú del proyecto (pulsa su nombre, arriba a la izquierda) y pulsa *Guardar como…*.
   - En la aplicación de escritorio se abre la ventana habitual del sistema para elegir carpeta y nombre.
   - En el navegador, el programa pide solo un nombre y guarda el archivo en la carpeta de proyectos: la que indicaste con `--projects`.
2. Las siguientes veces, pulsa el botón **Guardar**. Aparece en la barra superior cuando hay cambios sin guardar.

El programa hace además una copia de recuperación cada cierto tiempo. Si se cierra por un fallo o un corte de luz, al volver a abrirlo te ofrece **Recuperar** los cambios que no llegaste a guardar.

## Si algo no funciona

- **Pulso el botón y no se enciende ningún foco.** La señal pasa por varios puntos y alguno está cortado. Revísalos en este orden: el botón BLACKOUT no debe decir **SALIR DE BLACKOUT**; **GM** no debe estar a 0 %; en *Directo › Mesa* los valores deben cambiar; en *Montaje › Patch › Universos* el universo debe tener **Salida**; y en *Montaje › Patch › Fixtures* la dirección y el modo deben ser los mismos que en el foco.
- **Los valores cambian en la Mesa, pero el foco no da luz.** Al foco le falta intensidad. Si tiene un canal *Dimmer*, añádelo a la escena con un valor alto.
- **Los colores salen cambiados, o el foco hace otra cosa.** El modo o la dirección no coinciden con los del foco. Corrígelos en *Montaje › Patch › Fixtures*.
- **Al pulsar Guardar aparece un error que dice «nothing to save over».** El proyecto es nuevo y todavía no tiene archivo. Usa *Guardar como…* la primera vez.
- **En el navegador, Nuevo muestra «El daemon pide un token».** Crear un proyecto nuevo desde el navegador necesita la llave maestra, que la aplicación de escritorio ya tiene. Usa la aplicación de escritorio, o arranca el motor sin proyecto como en «Antes de empezar».
- **En el navegador, Guardar como… da un error.** El motor se arrancó sin proyecto y sin `--projects`, así que no tiene carpeta de proyectos. Arráncalo con `--projects` seguido de una carpeta.
- **La lista de salidas está vacía.** El motor se arrancó con `--no-output`. Para practicar es lo correcto. Para enviar señal a los focos, arráncalo sin esa opción.
- **`Ctrl+Z` no apaga la escena.** Deshacer solo anula cambios del proyecto. Usa **STOP**.

## Siguiente paso

- [Manejar las luces desde el móvil](/tutoriales/movil/): maneja estos botones desde un móvil o una tableta.
- [Montar un show hablando con el asistente](/tutoriales/asistente/): pide en una frase lo que has hecho aquí a mano, por ejemplo «seis focos PAR LED en el universo 1 y una escena azul».
