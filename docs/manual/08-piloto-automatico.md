# 8 · Piloto automático

[← Planta y Escenario](07-planta-y-escenario.md) · [Índice](README.md) · [Asistente →](09-asistente.md)

El piloto automático es un modo en el que el programa cambia las luces solo,
siguiendo el ritmo de la música. Sirve para que el show siga funcionando sin
que nadie tenga que pulsar botones, por ejemplo en una fiesta o en un bar.

Se enciende con el botón **AUTO** de la barra superior.

Lo más importante: **el piloto solo usa las funciones que tú le indicas.** No
crea luces nuevas. Tú marcas qué funciones puede usar y en qué momentos, y él
elige entre ellas.

## Cómo funciona

El piloto hace cambios solo en momentos concretos de la música, para que
coincidan con ella:

- al empezar un **compás** (normalmente, cada 4 pulsos),
- al empezar una **frase** (normalmente, cada 8 compases),
- cuando cambia la **energía** de la música (pasa de tranquila a intensa, o al
  revés),
- en un **drop** (el momento en que la música estalla) o en un **bajón** (el
  momento en que se queda casi en silencio).

Organiza las funciones en cuatro **capas**. En cada capa hay una sola función
encendida a la vez:

![Las capas del piloto y los momentos de la música](img/d-piloto.svg)

| Capa | Qué funciones van en ella | Ejemplo |
|---|---|---|
| **Look** | Las que dan el aspecto general: escenas, chasers, colecciones, movimientos, matrices. | «Azul noche», «Persecución» |
| **Color** | Escenas que solo tienen canales de color. Se ponen encima del look y le cambian el color. | «Color rojo», «Color cian» |
| **Posición** | Escenas que solo tienen el giro y la inclinación de las cabezas móviles. | «Pos · centro» |
| **Acento** | Efectos breves, como un estrobo. Se encienden solo unos compases. | «Estrobo blanco» |

Hay una quinta capa, **Tempo**, que no usa funciones: ajusta la velocidad de
los diales de tempo de la consola a la de la música.

## Paso 1: indicar qué funciones puede usar

Cada función tiene una **regla** que indica si el piloto puede usarla y cuándo.
Está en el editor de la función, debajo de los campos comunes.

![La regla del piloto en el editor de una función](img/09-regla.png)

| Nº | Campo | Qué indica |
|---|---|---|
| 1 | **Capa** | En qué capa va la función. *Fuera* significa que el piloto no la usa. |
| 2 | **Cuándo: energía** | Con qué nivel de energía de la música puede sonar: *Baja*, *Media* o *Alta*. Puedes marcar varios. |
| 3 | **Entra en** | En qué momento de la música puede encenderse (ver la tabla siguiente). |
| 4 | **Mínimo (compases)** | Cuántos compases se mantiene como mínimo antes de cambiar. |
| 5 | **Máximo** | Cuántos compases se mantiene como máximo. Con 0 no hay límite. |
| 6 | **Peso en el sorteo** | La probabilidad de que salga elegida, de 1 a 10. Cuanto más alto, más veces sale. |
| 7 | **Tempo mientras suena** | La velocidad de los diales de tempo mientras suena: al ritmo de la música, a la mitad (÷2), al doble (×2), etc. |

Solo es obligatorio elegir la **capa**. Los demás campos ya tienen un valor
razonable.

Las opciones de **Entra en**:

| Opción | Cuándo puede encenderse |
|---|---|
| **Cualquier compás** | Al empezar cualquier compás. |
| **Principio de frase** | Solo al empezar una frase. |
| **Cambio de energía** | Solo cuando la música cambia de nivel de energía. |
| **Solo en el drop** | Solo cuando la música estalla. |
| **Solo en el bajón** | Solo cuando la música se queda casi en silencio. |

### La tabla con todas las reglas

Esta tabla muestra las reglas de todas las funciones a la vez. Sirve para
revisarlas y cambiarlas sin abrir cada función. Se abre con el botón **Piloto**
de la pantalla Funciones.

![La tabla de reglas del piloto](img/09-piloto-tabla.png)

El botón **Proponer las sin marcar** asigna una capa automáticamente a las
funciones que no tienen regla. El programa mira qué canales usa cada función:
si solo tiene color, la pone en *Color*; si solo tiene giro e inclinación, en
*Posición*; etc.

### Los ajustes generales del piloto

Al final de la misma tabla están los ajustes que afectan a todo el proyecto:

![Capas, la cuenta y el silencio](img/09-piloto-ajustes.png)

| Ajuste | Qué es |
|---|---|
| **Capas** | Qué capas maneja el piloto, y cómo elige en cada una: *Sorteo* (al azar, según el peso) o *En orden* (la siguiente de la lista). |
| **Beats por compás** | Cuántos pulsos tiene un compás. Casi siempre son 4. |
| **Compases por frase** | Cuántos compases tiene una frase. Casi siempre son 8. |
| **Compases que respeta tu pulsación** | Si pulsas un botón a mano, cuántos compases espera el piloto antes de volver a cambiar esa capa. |
| **Silencio para aparcar** | Cuántos segundos sin música tienen que pasar para que el piloto deje de hacer cambios. Con 0, nunca. |
| **En silencio, dejar** | Qué función deja encendida cuando no hay música. En el ejemplo, la luz de sala. |

Las reglas y estos ajustes forman parte del proyecto: se guardan con el botón
Guardar y se pueden deshacer.

## Paso 2: encenderlo

Pulsa **AUTO** para encender el piloto. La flecha de al lado abre este panel,
que muestra lo que está haciendo:

![El piloto encendido, con su panel](img/09-piloto-panel.png)

| Nº | Elemento | Qué es |
|---|---|---|
| 1 | **AUTO** | Enciende y apaga el piloto. En color ámbar, está encendido. |
| 2 | **El contador** | El tempo de la música (BPM) y en qué compás de la frase va. |
| 3 | **Energía** | *Medida*: el programa la mide escuchando la música. *Baja*, *Media*, *Alta*: la fijas tú a mano. |
| 4 | **Metrónomo · Audio** | De dónde saca el ritmo: del metrónomo de la barra superior o del sonido que entra por el micrófono. |
| 5 | **Las capas** | Qué función está sonando en cada capa y cuántos compases lleva. Pulsa el nombre de una capa para que el piloto deje de manejarla. Pulsa ⏭ para que cambie en el siguiente compás. |
| 6 | **Siguiente** | Hace que las capas cambien en el siguiente compás. |
| 7 | **Uno aquí** | Le indica al piloto que en ese momento empieza un compás. |

Los botones de la consola se encienden y apagan según lo que elige el piloto,
igual que si los pulsaras tú.

## Lo que conviene saber

**Si pulsas un botón a mano, el piloto lo respeta.** Deja esa capa como la has
puesto durante unos compases (16, si no lo cambias) y después vuelve a
manejarla.

**STOP apaga el piloto.**

**Puedes manejar tú una parte.** Por ejemplo, si apagas la capa *Look* en el
panel, tú eliges los looks y el piloto sigue cambiando colores y posiciones.

**El piloto nunca arranca solo.** Al abrir un proyecto siempre está apagado,
aunque estuviera encendido cuando lo guardaste.

**La energía no es el volumen.** El programa compara la intensidad de la música
con la de los últimos minutos, así que no depende de lo alto que esté el
sonido. Si el equipo no tiene micrófono, la energía se queda en *Media* hasta
que la cambies a mano.

**El programa detecta el ritmo, pero no dónde empieza el compás.** Por eso
existe el botón **Uno aquí**: púlsalo justo cuando empiece un compás y los
cambios coincidirán mejor con la música.

**QLC+ no guarda las reglas del piloto.** Si abres el proyecto en QLC+ y lo
guardas allí, las reglas se pierden. Las funciones no se pierden.

## Ejemplo: preparar una noche con piloto

1. En las escenas tranquilas, elige la capa *Look* y marca energía *Baja* y
   *Media*.
2. En el chaser más movido, elige la capa *Look*, marca energía *Alta* y pon
   *Entra en: Solo en el drop*.
3. Crea cuatro o cinco [paletas de color](05-consola.md#paletas-de-color) y
   ponlas en la capa *Color*.
4. Crea tres o cuatro escenas de posición para las cabezas móviles y ponlas en
   la capa *Posición*.
5. Pon el estrobo en la capa *Acento*, con *Solo en el drop* y mínimo 1 compás.
6. En *En silencio, dejar*, elige la luz de sala.
7. Pulsa **AUTO**. Marca el ritmo con **TAP**, o elige *Audio* si hay
   micrófono.
8. Cuando empiece un compás claro de la música, pulsa **Uno aquí**.

[← Planta y Escenario](07-planta-y-escenario.md) · [Índice](README.md) · [Asistente →](09-asistente.md)
