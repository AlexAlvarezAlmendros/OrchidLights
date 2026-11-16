# 13 · Problemas y glosario

[← Escritorio y agentes](12-escritorio-y-agentes.md) · [Índice](README.md)

Este capítulo tiene dos partes: una lista de problemas frecuentes con su
solución, y un glosario con el significado de las palabras técnicas del manual.

## Si no se enciende ningún foco

Revisa estos puntos en orden. Siguen el recorrido de la señal, desde la función
hasta el foco:

![El recorrido de la señal](img/d-senal.svg)

| Paso | Qué comprobar | Dónde mirar | Cómo arreglarlo |
|---|---|---|---|
| 1 | ¿Está activado el BLACKOUT? | En la barra superior, el botón dice *SALIR DE BLACKOUT*. | Púlsalo. |
| 2 | ¿Hay alguna función en marcha? | En la barra superior, el botón STOP no tiene número. | Enciende una función. |
| 3 | ¿Está bajado el Grand Master? | En la barra superior, *GM* marca 0 % o un valor bajo. | Púlsalo y súbelo. |
| 4 | ¿Hay un fader submaster a cero? | En *Consola › Niveles*. | Súbelo. |
| 5 | ¿Cambian los valores de los canales? | En *Directo › Mesa*. | Si cambian, el programa funciona y el problema está en la salida o en el foco. |
| 6 | ¿Tiene salida el universo? | En *Patch › Universos*, el campo *Salida* dice «ninguna». | Elige una salida. |
| 7 | ¿Coinciden la dirección y el modo con los del foco? | En *Patch › Fixtures*. | Pon la misma dirección y el mismo modo que en el menú del foco. |

## Otros problemas frecuentes

| Problema | Causa habitual | Solución |
|---|---|---|
| Los colores salen cambiados en todos los focos. | El modo o la dirección no coinciden con los del foco. | Corrígelos en *Patch › Fixtures*. |
| Pulso un color sobre una secuencia y sale otro distinto. | El botón es normal y los colores se suman. | Cambia el botón a *Override*. Ver [Paletas de color](05-consola.md#paletas-de-color). |
| La lista de salidas está vacía. | El programa se arrancó con `--no-output`. | Arráncalo sin esa opción. |
| No puedo editar la consola. | El proyecto viene de QLC+ 4. | En *Consola › Editar*, pulsa **Asignar identificadores**. |
| Un foco aparece como «sin definición». | El programa no conoce ese modelo. | Copia su archivo `.qxf` a la carpeta `~/.orchidlights/fixtures`. |
| El controlador MIDI no hace nada. | El universo no tiene entrada. | En *Patch › Universos*, elige la *Entrada* y su *Perfil de entrada*. |
| El móvil no puede entrar. | El programa solo acepta conexiones de su propio equipo. | Arráncalo con `--listen-all` y empareja el móvil. Ver el [capítulo 10](10-dispositivos-y-acceso.md). |
| Aparece «Este daemon pide un token». | Estás entrando desde otro equipo sin estar emparejado. | Empareja el dispositivo. |
| Aparece un aviso de «copia de recuperación». | El programa se cerró con cambios sin guardar. | Pulsa **Recuperar** para no perderlos. |
| El piloto automático no hace nada. | Ninguna función tiene regla, o no hay ritmo. | Marca funciones en *Funciones › Piloto* y enciende el metrónomo (BPM). |
| El piloto cambia fuera de ritmo. | No sabe dónde empieza el compás. | Pulsa **Uno aquí** al empezar un compás. |
| `Ctrl+Z` no para una función. | Deshacer solo anula cambios del proyecto. | Usa STOP. |
| He perdido el orden de la consola o las reglas del piloto. | Guardaste el proyecto desde QLC+. | Recupéralos de una copia hecha con `orchidctl export`. |
| El programa no arranca y dice que no encuentra la librería. | No encuentra la lista de modelos de focos. | Arráncalo con `--fixtures` seguido de la carpeta donde está. |

## Glosario

| Palabra | Significado |
|---|---|
| **Acento** | Capa del piloto automático para efectos breves, como un estrobo. |
| **ArtNet** | Sistema para enviar DMX por una red de ordenadores. |
| **Blackout** | Apagado instantáneo de todos los focos. |
| **BPM** | Pulsos por minuto. Mide la velocidad de la música. |
| **Cabeza móvil** | Foco que puede girar y cambiar de dirección. |
| **Canal** | Un valor de 0 a 255 que controla una cosa de un foco: su rojo, su intensidad, su giro, etc. |
| **Chaser** | Función que enciende otras funciones una detrás de otra. |
| **Colección** | Función que enciende varias funciones a la vez. |
| **Compás** | Grupo de pulsos de la música. Normalmente son 4. |
| **Consola** | Pantalla con los botones y faders para manejar el show. |
| **Cue** | Cada paso de una lista, con su nombre y sus tiempos. |
| **Cue list** | Control de la consola que muestra los pasos de un chaser para avanzar por ellos a mano. |
| **Dimmer** | Canal que controla la intensidad de la luz. También, un regulador de intensidad. |
| **Dirección** | Número del primer canal DMX que ocupa un foco, del 1 al 512. |
| **DMX** | Sistema estándar para controlar aparatos de iluminación. |
| **Drop** | Momento en que la música estalla después de una subida. |
| **E1.31 (sACN)** | Otro sistema para enviar DMX por una red. |
| **EFX** | Función que mueve cabezas móviles dibujando una figura. |
| **Emparejar** | Dar de alta un móvil o una tableta para que pueda entrar en el programa. |
| **Energía** | Intensidad de la música en un momento, comparada con los minutos anteriores. |
| **Escena** | Función que pone unos canales en unos valores fijos. |
| **Fader** | Control deslizante. |
| **Feedback** | Señal que el programa envía a un controlador para encender sus luces o mover sus faders. |
| **Fixture** | Aparato de iluminación: un foco, una cabeza móvil, un regulador. |
| **Flash** | Tipo de botón que solo está encendido mientras se mantiene pulsado. |
| **Frase** | Grupo de compases de la música. Normalmente son 8. |
| **Función** | Acción que el programa hace con los focos: una escena, un chaser, un movimiento, etc. |
| **Grand Master (GM)** | Control que regula la intensidad de todos los focos a la vez. |
| **HTP** | Forma de mezclar valores en la que gana el más alto. Se usa para la intensidad y el color. |
| **Llave** | Código que permite a un dispositivo entrar en el programa. |
| **Llave maestra** | Código que da acceso completo al programa. |
| **Look** | Aspecto general de la iluminación en un momento. También, la capa principal del piloto automático. |
| **LTP** | Forma de mezclar valores en la que gana el último que llega. Se usa para el movimiento. |
| **Marco** | Recuadro que agrupa controles en la consola. |
| **Marco solo** | Marco en el que solo puede haber un botón encendido a la vez. |
| **Matriz RGB** | Función que dibuja un efecto de color animado sobre un grupo de focos. |
| **MIDI** | Sistema de conexión de controladores con faders y botones físicos. |
| **Modo** | Configuración de un foco que decide cuántos canales usa. |
| **Motor** | La parte del programa que calcula las luces y envía la señal. |
| **Override** | Tipo de botón que pone una escena por encima de lo que está encendido. |
| **Paleta de color** | Botón que cambia el color de lo que está encendido sin pararlo. |
| **Palette** | Valor guardado con un nombre para usarlo en varias escenas. |
| **Pan · Tilt** | Giro horizontal y giro vertical de una cabeza móvil. |
| **PAR** | Tipo de foco fijo muy común. |
| **Passthrough** | Opción que envía directamente a la salida lo que llega por la entrada. |
| **Patch** | Lista de los focos del proyecto, con su dirección y su salida. |
| **Perfil de entrada** | Lista de los mandos de un controlador externo, con su nombre. |
| **Playback** | Modo de fader que regula la intensidad de una función. |
| **Regla** | Indicación de si el piloto automático puede usar una función y cuándo. |
| **Secuencia** | Función con varios pasos, cada uno con sus propios valores. |
| **Show** | Función que coloca otras funciones en una línea de tiempo. También se llama así al proyecto completo. |
| **Soltar** | Dejar de controlar un canal a mano. |
| **Submaster** | Modo de fader que regula la intensidad de los controles de su marco. |
| **Universo** | Línea DMX con 512 canales. |
| **Volcar** | Guardar como escena los valores puestos a mano. |
| **Widget** | Cada control de la consola: botón, fader, etc. |

[← Escritorio y agentes](12-escritorio-y-agentes.md) · [Índice](README.md)
