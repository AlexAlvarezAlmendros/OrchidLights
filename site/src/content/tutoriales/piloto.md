---
title: "Que las luces sigan la música: el piloto automático"
description: "Tendrás un proyecto en el que el programa cambia solo los looks, los colores y las posiciones al ritmo de la música, usando las funciones que tú elijas."
order: 6
duration: "20 min"
level: "Intermedio"
manual: ["08-piloto-automatico", "02-barra-del-show", "04-funciones"]
cover: "img/09-piloto-panel.png"
---

El piloto automático es un modo en el que el programa cambia las luces solo, siguiendo el ritmo de la música. Sirve para que el show siga funcionando sin que nadie pulse botones, por ejemplo en una fiesta o en un bar: tú preparas las escenas y los chasers, le indicas cuáles puede usar y en qué momentos, y él elige entre ellas. El piloto no crea luces nuevas: solo usa las funciones a las que tú has dado una **regla**.

## Qué necesitas

- Un proyecto con focos y varias funciones. Una **función** es una acción que el programa hace con los focos, por ejemplo una **escena** (unos colores fijos) o un **chaser** (varias escenas, una detrás de otra). Si aún no tienes ninguna, sigue antes el tutorial del [primer show](/tutoriales/primer-show/).
- Opcional: algunas escenas que solo cambien el color, y otras que solo muevan las cabezas móviles (focos que pueden girar y cambiar de dirección).
- Opcional: un micrófono o una entrada de audio en el equipo. Sin ella, el ritmo lo marcas tú con **TAP**.

## Las palabras que vas a usar

| Palabra | Qué es |
|---|---|
| **Canal** | Un valor de 0 a 255 que controla una cosa de un foco: su rojo, su intensidad, su giro. |
| **Compás** | Un grupo de pulsos de la música. Casi siempre son 4. |
| **Frase** | Un grupo de compases. Casi siempre son 8. |
| **Energía** | Lo intensa que suena la música en un momento: *Baja*, *Media* o *Alta*. |
| **Drop** | El momento en que la música estalla después de una subida. |
| **Bajón** | El momento en que la música se queda casi en silencio. |
| **BPM** | Pulsos por minuto. Es la velocidad de la música. |
| **Regla** | La indicación de si el piloto puede usar una función y cuándo. |
| **Capa** | Cada grupo en el que el piloto ordena las funciones. En cada capa suena una sola función a la vez. |

El piloto tiene cuatro capas de funciones y una quinta para la velocidad:

| Capa | Qué funciones van en ella | Ejemplo |
|---|---|---|
| **Look** | Las que dan el aspecto general: escenas, chasers, colecciones (varias funciones encendidas a la vez), movimientos de cabezas y efectos de color animados. | «Azul noche» |
| **Color** | Escenas que solo tienen canales de color. Se ponen encima del look y le cambian el color. | «Color rojo» |
| **Posición** | Escenas que solo tienen el giro y la inclinación de las cabezas móviles. | «Pos · centro» |
| **Acento** | Efectos breves, como un estrobo (destellos rápidos). Duran unos pocos compases. | «Estrobo blanco» |
| **Tempo** | No usa funciones. Pone a la velocidad de la música los diales de tempo: controles de la consola (la pantalla con los botones y los controles deslizantes del show) que marcan la velocidad de otras funciones. | — |

## Paso 1: da una regla a cada función

Hay dos sitios para hacerlo: el editor de cada función y una tabla con todas a la vez.

### En el editor de una función

1. Ve a *Montaje › Funciones* y pulsa el nombre de una función. Se abre su editor.
2. Baja hasta el apartado *Piloto automático*, debajo de los campos comunes.
3. En **Capa**, elige *Look*, *Color*, *Posición* o *Acento*. *Fuera* significa que el piloto no la usa. Es el único campo obligatorio: los demás ya tienen un valor razonable.
4. En **Cuándo: energía**, marca con qué niveles puede sonar: *Baja*, *Media* o *Alta*. Puedes marcar varios.
5. En **Entra en**, elige en qué momento de la música puede encenderse (ver la tabla de abajo).
6. Si quieres, ajusta el resto:
   - **Mínimo (compases)**: cuántos compases se mantiene como mínimo. En la capa *Acento* se llama **Dura (compases)**.
   - **Máximo**: cuántos compases se mantiene como máximo. Con 0 no hay límite.
   - **Peso en el sorteo**: de 1 a 10. Cuanto más alto, más veces sale elegida.
   - **Tempo mientras suena** (solo en *Look*): la velocidad de los diales de tempo mientras suena esta función: *Al beat* (al ritmo de la música), ÷2, ×2, etc.

![La regla del piloto en el editor de una función: capa, energía, Entra en, mínimo y máximo de compases, peso en el sorteo y tempo](img/09-regla.png)

Los números de la imagen siguen el mismo orden que esta lista: 1 es la capa y 7 es el tempo.

Las opciones de **Entra en**:

| Opción | Cuándo puede encenderse |
|---|---|
| **Cualquier compás** | Al empezar cualquier compás. |
| **Principio de frase** | Solo al empezar una frase. |
| **Cambio de energía** | Solo cuando la música cambia de nivel de energía. |
| **Solo en el drop** | Solo cuando la música estalla. |
| **Solo en el bajón** | Solo cuando la música se queda casi en silencio. |

### En la tabla de reglas, con «Proponer»

La tabla de reglas muestra todas las funciones a la vez. Sirve para marcar muchas funciones de una vez sin abrir cada editor.

1. En *Montaje › Funciones*, pulsa **Piloto**. Se abre la tabla.
2. Pulsa **Proponer**. El texto del botón dice cuántas funciones no tienen regla, por ejemplo **Proponer las 8 sin marcar**.
3. El programa mira qué canales usa cada función sin regla y le asigna una capa: si solo tiene color, *Color*; si solo tiene giro e inclinación, *Posición*; si solo tiene el obturador (el canal que hace el estrobo), *Acento*; el resto, *Look*.
4. Revisa cada fila. En la tabla puedes cambiar la capa, la energía (*Baja*, *Media*, *Alta*) y **Entra en**. El mínimo, el máximo, el peso y el tempo se cambian en el editor de cada función.
5. Si no te gusta lo que ha propuesto, pulsa `Ctrl+Z`: se deshace todo de una vez.

![La tabla de reglas del piloto, con la capa, la energía y el momento de entrada de cada función, y el botón Proponer arriba a la derecha](img/09-piloto-tabla.png)

Si tienes configurado el [Asistente](/tutoriales/asistente/), junto a **Proponer** aparece **Proponer con IA**. Hace lo mismo, pero además elige la energía y el momento de entrada de cada función.

### Los ajustes generales

Al final de la misma tabla hay ajustes para todo el proyecto. Puedes dejarlos como están:

| Ajuste | Qué es |
|---|---|
| **Capas** | Qué capas maneja el piloto, y cómo elige en cada una: *Sorteo* (al azar, según el peso) o *En orden* (la siguiente de la lista). |
| **Beats por compás** | Cuántos pulsos tiene un compás. Casi siempre son 4. |
| **Compases por frase** | Cuántos compases tiene una frase. Casi siempre son 8. |
| **Compases que respeta tu pulsación** | Si pulsas un botón a mano, cuántos compases espera el piloto antes de volver a cambiar esa capa. |
| **Silencio para aparcar** | Cuántos segundos sin música tienen que pasar para que el piloto deje de hacer cambios. Con 0, nunca. |
| **En silencio, dejar** | Qué función deja encendida cuando no hay música, por ejemplo la luz de sala. |

Pulsa **Listo** para cerrar la tabla.

### Un reparto que funciona

Si no sabes por dónde empezar, este reparto sirve para una noche de fiesta:

1. Las escenas tranquilas: capa *Look*, energía *Baja* y *Media*.
2. El chaser más movido: capa *Look*, energía *Alta*, **Entra en** *Solo en el drop*.
3. Cuatro o cinco [paletas de color](05-consola.md#paletas-de-color) (escenas que cambian el color de lo que está encendido sin pararlo): capa *Color*.
4. Tres o cuatro escenas de posición para las cabezas móviles: capa *Posición*.
5. El estrobo: capa *Acento*, *Solo en el drop*, 1 compás.
6. En **En silencio, dejar**, la luz de sala.

## Paso 2: guarda las reglas

Las reglas y los ajustes forman parte del proyecto. Pulsa **Guardar** en la barra superior. Si no guardas, se pierden al cerrar el programa.

## Paso 3: dale un ritmo

El piloto solo cambia las luces al empezar un compás, así que necesita saber a qué velocidad va la música. Tienes dos formas:

- **Sin micrófono:** en la barra superior, pulsa **BPM** para encender el metrónomo. Después pulsa **TAP** varias veces al ritmo de la música, y el programa calcula la velocidad. También puedes escribir el número. Si pasan más de tres segundos entre dos pulsaciones de **TAP**, empieza a contar de nuevo.
- **Con micrófono:** en el panel del piloto (paso 4), elige **Audio**. El programa saca el ritmo del sonido que entra por el micrófono.

## Paso 4: enciende el piloto

1. Pulsa **AUTO** en la barra superior. En color ámbar, está encendido.
2. Pulsa la flecha que hay al lado de **AUTO**. Se abre el panel del piloto.

![El panel del piloto encendido: tempo, energía, origen del ritmo, las capas con su función actual y los botones Siguiente y Uno aquí](img/09-piloto-panel.png)

En el panel ves, de arriba abajo (son los números de la imagen):

1. **AUTO**: enciende y apaga el piloto.
2. **El contador**: los BPM de la música y en qué compás de la frase va.
3. **Energía**: *Medida* o un nivel fijo (ver el paso 5).
4. **Metrónomo · Audio**: de dónde saca el ritmo.
5. **Las capas**: qué función suena en cada capa y cuántos compases lleva.
6. **Siguiente**: hace que las capas cambien en el siguiente compás.
7. **Uno aquí**: le indica al piloto que en ese momento empieza un compás.

Los botones de la consola se encienden y se apagan según lo que elige el piloto, igual que si los pulsaras tú.

## Paso 5: elige cómo se decide la energía

La energía decide qué funciones pueden sonar: con energía *Alta* solo suenan las que tienen marcado *Alta*.

- **Medida:** el programa la mide escuchando la música. Necesita micrófono. No mide el volumen: compara la intensidad de la música con la de los últimos minutos, así que no importa lo alto que esté el sonido.
- **Baja, Media o Alta:** la fijas tú a mano. Por ejemplo, pulsa *Alta* cuando la pista se llene.

Si el equipo no tiene entrada de audio, el panel dice «La mesa no tiene entrada de audio: la energía se fija a mano», y la energía se queda en *Media* hasta que la cambies.

## Paso 6: marca el principio del compás con «Uno aquí»

El programa detecta el pulso de la música, pero no sabe en qué pulso empieza el compás. Si no se lo indicas, los cambios pueden caer a destiempo.

1. Escucha la música y busca el primer golpe de un compás, el «uno».
2. Pulsa **Uno aquí** justo en ese golpe.

Desde ese momento, los cambios coinciden mejor con la música.

## Paso 7: lleva tú una parte

El piloto no te quita el control. Tres formas de intervenir:

- **Pulsa un botón de la consola.** El piloto respeta lo que has puesto en esa capa durante unos compases (16, si no lo cambias en **Compases que respeta tu pulsación**). Después vuelve a manejarla.
- **Apaga una capa.** En el panel, pulsa el nombre de la capa y el piloto deja de manejarla. Por ejemplo, si apagas *Look*, tú eliges los looks y el piloto sigue cambiando colores y posiciones. Vuelve a pulsarlo para devolvérsela.
- **Fuerza un cambio.** Pulsa ⏭ junto a una capa para que cambie en el siguiente compás, o **Siguiente** para que cambien todas.

## Lo que el piloto nunca hace

- **No usa funciones sin regla.** Si una función está en *Fuera*, el piloto no la toca.
- **No arranca solo.** Al abrir un proyecto siempre está apagado, aunque estuviera encendido cuando lo guardaste. Encenderlo no es un cambio del proyecto.
- **No sigue encendido después de STOP.** Pulsar **STOP** (o `Ctrl+Mayús+Esc`) para todas las funciones y apaga el piloto.

> **QLC+ no guarda las reglas del piloto.** Si abres el proyecto en QLC+ y lo guardas allí, las reglas se pierden; las funciones no. Antes, haz una copia con `orchidctl export` (explicado en [Manejar la mesa desde Claude Code u OpenCode](/tutoriales/agentes/)).

## Si algo no funciona

- **El piloto está encendido pero no cambia nada.** Causa: ninguna función tiene regla, o no hay ritmo. Solución: marca funciones en *Montaje › Funciones › Piloto* y enciende el metrónomo con **BPM**.
- **Los cambios caen a destiempo.** Causa: el piloto no sabe dónde empieza el compás. Solución: pulsa **Uno aquí** justo al empezar un compás.
- **La energía no cambia nunca.** Causa: el equipo no tiene entrada de audio, así que no se puede medir. Solución: fíjala a mano con *Baja*, *Media* o *Alta*.
- **El panel dice «No suena música: el piloto espera a que vuelva».** Causa: han pasado los segundos de **Silencio para aparcar** sin música. Solución: el piloto sigue solo cuando vuelve la música. Si no quieres que se pare, pon ese ajuste a 0.
- **El piloto cambia algo que acabas de poner a mano.** Causa: ya han pasado los compases que respeta tu pulsación. Solución: sube **Compases que respeta tu pulsación**, o apaga esa capa en el panel.
- **Has perdido las reglas.** Causa: guardaste el proyecto desde QLC+. Solución: recupéralas de una copia hecha con `orchidctl export`.

## Siguiente paso

- [Montar un show hablando con el asistente](/tutoriales/asistente/): con él puedes usar **Proponer con IA** en la tabla de reglas.
- El capítulo [Piloto automático](08-piloto-automatico.md) del manual tiene todos los detalles.
