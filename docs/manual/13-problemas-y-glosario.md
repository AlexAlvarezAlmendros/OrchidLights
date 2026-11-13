# 13 · Problemas y glosario

[← Escritorio y agentes](12-escritorio-y-agentes.md) · [Índice](README.md)

## «No se enciende nada»

Sigue la señal de izquierda a derecha y encontrarás dónde se corta:

![El camino de la señal](img/d-senal.svg)

| Mira | Dónde | Qué buscas |
|---|---|---|
| 1. ¿Hay **BLACKOUT**? | La barra | El botón dice *SALIR DE BLACKOUT*. |
| 2. ¿Está la función **en marcha**? | La barra: *STOP n* | Si pone *STOP* sin número, no corre nada. |
| 3. ¿El **Grand Master** está subido? | La barra: *GM 100%* | Un GM a 0 % apaga toda la intensidad. |
| 4. ¿Hay un **submaster** a cero? | Consola › Niveles | Un submaster recién creado nace a 0 y apaga su marco. |
| 5. ¿Salen valores? | Mesa | Si los canales se mueven aquí, la mesa está haciendo su parte. |
| 6. ¿El universo **tiene salida**? | Patch › Universos | *(ninguna — este universo no llega a nada)*. |
| 7. ¿Dirección y **modo** coinciden con el foco? | Patch › Fixtures | El modo de la mesa tiene que ser el del menú del foco. |

Con una terminal, `orchidctl dmx 1` dice lo que sale por el universo 1 después
del Grand Master: es lo que reciben las lámparas.

## Otros tropiezos

| Pasa esto | Suele ser |
|---|---|
| **El color sale mal en todo el rig** | El modo equivocado, o las direcciones desplazadas un canal. |
| **Pulso un color sobre un chaser y sale otro distinto** | El botón está en *Toggle* y los colores se mezclan. Ponlo en *Override*. → [Paletas](05-consola.md#paletas-recolorear-sin-parar) |
| **La lista de salidas está vacía** | El motor se arrancó con `--no-output`. |
| **No puedo editar la consola** | El show viene de QLC+ 4: *Consola › Editar › Asignar identificadores*. |
| **Un foco sale como «sin definición»** | Falta su perfil `.qxf`. Cópialo a `~/.orchidlights/fixtures` (también se leen los de `~/.qlcplus/fixtures`). |
| **El ala MIDI no mueve nada** | El universo no tiene *Entrada*, o le falta el *Perfil de entrada*. Los faders motorizados necesitan además *Feedback*. |
| **El móvil no llega a la mesa** | La mesa solo escucha en su equipo: arráncala con `--listen-all` y empareja el móvil. |
| **«Este daemon pide un token»** | Estás entrando desde otro equipo sin llave. Empareja el dispositivo. → [capítulo 10](10-dispositivos-y-acceso.md) |
| **Aviso de «copia de recuperación»** | La mesa se cerró con cambios sin guardar. *Recuperar* trae lo que tenías. |
| **El piloto no hace nada** | Ninguna función tiene regla, la capa está apagada, o no hay pulso: arranca el metrónomo o elige *Audio*. |
| **El piloto cambia a destiempo** | No sabe dónde está el «uno»: **Uno aquí**. |
| **Ctrl+Z no para un chaser** | Arrancar una función no es una edición. Usa STOP. |
| **Abrí el show en QLC+ y he perdido el orden y las reglas** | QLC+ no conserva lo que no conoce. Recupéralo de `orchidctl export`. |
| **He cerrado sin guardar** | Al abrir, la mesa ofrece la copia de recuperación. |
| **La mesa no arranca: «no encuentra la librería»** | Indícale dónde está con `--fixtures <carpeta>`. |

## Glosario

| Palabra | Qué significa aquí |
|---|---|
| **Acento** | Capa del piloto para golpes breves: un estrobo, un blinder. |
| **ArtNet · sACN (E1.31)** | DMX por red. Lo más habitual para sacar la señal. |
| **Blackout** | Todo a oscuras: para las funciones y cierra la salida. |
| **BPM** | Pulsos por minuto: el tempo. |
| **Canal** | Uno de los 512 valores de un universo. Cada foco usa varios. |
| **Chaser** | Función que encadena otras, paso a paso. |
| **Colección** | Función que arranca varias a la vez. |
| **Cue** | Un paso de una lista, con su nombre y sus tiempos. |
| **Cue list** | Widget para ir pasando los cues de un chaser a mano. |
| **Daemon · motor** | El programa que calcula las luces y sirve la mesa. |
| **Dirección** | El primer canal DMX de un foco, del 1 al 512. |
| **DMX** | El protocolo con el que se controlan los focos. |
| **Drop** | El momento en que la música rompe. |
| **EFX** | Función que mueve cabezas dibujando figuras. |
| **Energía** | Lo intensa que suena la música ahora, comparada con los últimos minutos. |
| **Escena** | Función que pone unos canales a unos valores. |
| **Feedback** | La señal que vuelve a un ala para encender sus LED y mover sus faders. |
| **Fixture** | Un aparato de luz, con su perfil. |
| **Flash** | Encender mientras se sujeta el botón. |
| **Función** | Cualquier cosa que la mesa sabe hacer: escena, chaser, EFX… |
| **Grand Master (GM)** | El fader que gobierna la intensidad de todo el rig. |
| **HTP** | *Highest takes precedence*: gana el valor más alto. Así se mezcla la intensidad. |
| **LTP** | *Latest takes precedence*: gana el último. Así se mezclan pan, tilt y gobos. |
| **Llave maestra** | El token del equipo de la mesa: lo abre todo. |
| **Look** | Un aspecto del escenario: una escena, o varias cosas a la vez. |
| **Marco solo** | Grupo de botones donde solo hay uno encendido a la vez. |
| **Modo** | La variante de canales en la que trabaja un foco. |
| **Override** | Dejar una escena encima de lo que corre, sustituyendo sus canales. |
| **Paleta** | Escena con solo color, puesta encima con *override*. |
| **Palette** | Valor con nombre (un color, una posición) que comparten varias escenas. |
| **Pan · Tilt** | Giro horizontal y vertical de una cabeza móvil. |
| **Passthrough** | La entrada de un universo sale tal cual por su salida. |
| **Patch** | Qué foco está en qué dirección de qué universo, y por dónde sale. |
| **Perfil** | La descripción de un foco (`.qxf`) o de un ala (perfil de entrada). |
| **Playback** | Fader que lleva la intensidad de una función. |
| **Regla** | Lo que una función es para el piloto: capa, energía y cuándo entra. |
| **Secuencia** | Chaser con valores propios por paso, sobre una misma escena. |
| **Show** | Función con línea de tiempo y pistas. También, el proyecto entero. |
| **Sujetar · Soltar** | Mandar a mano sobre un canal, y devolvérselo al show. |
| **Submaster** | Fader que escala lo que cuelga de su marco. |
| **Universo** | 512 canales DMX que salen por una salida. |
| **Volcar** | Convertir lo que sujetas a mano en una escena. |
| **Widget** | Un control de la consola. |

[← Escritorio y agentes](12-escritorio-y-agentes.md) · [Índice](README.md)
