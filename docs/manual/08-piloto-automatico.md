# 8 · Piloto automático

[← Planta y Escenario](07-planta-y-escenario.md) · [Índice](README.md) · [Asistente →](09-asistente.md)

**AUTO**, en la barra del show. Armado, la mesa cambia sola de look, de color, de
posición y de tempo **en las líneas de la música**: el compás, la frase, la
subida, el bajón. Lo hace el motor: con el navegador cerrado, sigue.

**No inventa nada.** Elige entre las funciones a las que tú diste una *regla*, y
lo que no tiene regla no lo toca.

![Las capas del piloto y las líneas de la música](img/d-piloto.svg)

## Las cuatro capas (y el tempo)

| Capa | Qué va en ella | Cómo la pone el piloto |
|---|---|---|
| **Look** | Una escena, un chaser, una colección, un EFX, una matriz | La arranca, como un botón |
| **Color** | Una escena con **solo** canales de color | La deja **encima** del look ([override](05-consola.md#paletas-recolorear-sin-parar)) |
| **Posición** | Una escena con **solo** pan y tilt | La arranca en su capa |
| **Acento** | Un estrobo, un blinder | Un flash que dura unos compases |
| **Tempo** | — no es una función | Lleva los *dials de tempo* al BPM de la música |

En cada capa hay **una sola cosa arriba**. Y todo lo que hace el piloto pasa por
la misma puerta que un dedo en un botón: un marco solo sigue siendo solo.

## Paso 1 · Dale una regla a cada función

En el editor de cualquier función, bajo la cabecera:

![La regla del piloto en el editor de una función](img/09-regla.png)

| Nº | Campo | Qué decide |
|---|---|---|
| 1 | **Capa** | *Fuera* (el piloto no la ve), *Look*, *Color*, *Posición* o *Acento*. |
| 2 | **Cuándo: energía** | Con qué niveles de energía de la música puede sonar: *Baja*, *Media*, *Alta*. |
| 3 | **Entra en** | En qué línea de la música puede entrar (tabla de abajo). |
| 4 | **Mínimo (compases)** | Lo menos que se queda. |
| 5 | **Máximo** | Al llegar, se cambia. 0 es sin límite. |
| 6 | **Peso en el sorteo** | De 1 a 10: cuántas papeletas lleva. |
| 7 | **Tempo mientras suena** | A qué velocidad van los dials de tempo con ella: *Al beat*, o ÷4, ÷2, ×2, ×4. |

Solo la **capa** es obligatoria: lo demás toma valores razonables.

| «Entra en» | Cuándo es |
|---|---|
| **Cualquier compás** | En cualquier compás (y por tanto también en frase y en sección) |
| **Principio de frase** | Cada 8 compases, o los que digas |
| **Cambio de energía** | Cuando la música cambia de nivel: de media a alta, de alta a baja |
| **Solo en el drop** | Cuando la música rompe |
| **Solo en el bajón** | Cuando la música se vacía |

### Todas a la vez: la tabla

*Funciones › Piloto* enseña las reglas de todo el show en una hoja:

![La tabla de reglas del piloto](img/09-piloto-tabla.png)

**Proponer las *n* sin marcar** mira lo que escribe cada función —solo color,
solo pan y tilt, solo shutter— y le propone una capa. Es un solo paso de
deshacer.

Al pie de la misma hoja están los ajustes del show:

![Capas, la cuenta y el silencio](img/09-piloto-ajustes.png)

| Ajuste | Qué es |
|---|---|
| **Capas** | Si el piloto decide en cada capa al armarse, y cómo elige: por **sorteo** (según el peso, sin repetir la anterior) o **en orden**. |
| **Beats por compás** | 4, casi siempre. |
| **Compases por frase** | 8, casi siempre. |
| **Compases que respeta tu pulsación** | Cuánto te deja una capa después de que la toques. |
| **Silencio para aparcar** | Segundos sin música tras los que el piloto se retira (0: nunca)… |
| **En silencio, dejar** | …y qué función deja puesta: aquí, la *Luz de sala*. |

Las reglas y estos ajustes **son ediciones**: se guardan con el proyecto y se
deshacen con `Ctrl+Z`.

## Paso 2 · Ármalo

![El piloto armado, con su panel](img/09-piloto-panel.png)

| Nº | | |
|---|---|---|
| 1 | **AUTO** | Armar y desarmar. En ámbar, armado. |
| 2 | **El reloj** | El BPM, los beats del compás y por qué compás de la frase va. |
| 3 | **Energía** | *Medida* (la mide la mesa) o fijada a mano en *Baja*, *Media* o *Alta*. |
| 4 | **De dónde viene el pulso** | El **Metrónomo** de la barra o el **Audio** de la entrada. |
| 5 | **Las capas** | Qué suena en cada una y cuántos compases lleva. El nombre de la capa la **enciende o apaga para esta noche**; ⏭ pide que cambie en el siguiente compás. |
| 6 | **Siguiente** | Que cambien las tres capas en el siguiente compás. |
| 7 | **Uno aquí** | «El uno es aquí»: le dices dónde empieza el compás. |

En la captura, el piloto ha elegido un look, le ha puesto un color encima y ha
apuntado las cabezas —y los botones de la consola lo reflejan, igual que si los
hubieras pulsado tú—. Junto a cada nombre, los compases que lleva sonando.

## Lo que conviene saber

**El operador gana.** Pulsa un look a mano y esa capa es tuya durante los
compases que hayas dicho (16, por defecto). **STOP lo desarma.** «Los colores en
automático, los looks los llevo yo» es apagar la capa *Look* de un toque.

**Armar no se guarda.** Ni el armado, ni las capas apagadas esta noche, ni la
energía fijada a mano. Un proyecto **nunca carga armado**: un show que al abrir
empezase a mover luces solo sería un susto.

**La energía no es volumen.** Se mide contra lo más fuerte de los últimos
minutos, así que no depende de cómo esté la ganancia. Sin entrada de audio —lo
normal en un servidor— la mesa lo dice («*la energía se fija a mano*») y el
nivel es *Media* hasta que elijas otro.

**El detector encuentra el pulso, no el «uno».** Sabe a qué tempo va la música,
pero no dónde empieza el compás: **Uno aquí** se lo dice, y un *drop* lo
recoloca solo. Cuando pierde el beat unos segundos, el motor lo sostiene al
último tempo para que un chaser en *Beats* no se quede clavado.

**Si lo guardas desde QLC+, las reglas se pierden.** Viven en una sección propia
del `.qxw` que QLC+ no conserva. El show no pierde nada más; y
`orchidctl export` las lleva, así que también es la copia.

## Receta: una noche con piloto

1. Marca tus looks con la energía en la que encajan: los tranquilos en *Baja* y
   *Media*, la persecución en *Alta* y *Solo en el drop*.
2. Haz cuatro o cinco [paletas de color](05-consola.md#paletas-recolorear-sin-parar)
   y márcalas como **Color**.
3. Haz tres o cuatro posiciones de las cabezas y márcalas como **Posición**.
4. Marca el estrobo como **Acento**, *Solo en el drop*, mínimo 1 compás.
5. En *En silencio, dejar*, pon la luz de sala.
6. Pulsa **AUTO**, marca el tempo con **TAP** (o elige *Audio*) y, cuando entre
   el estribillo, **Uno aquí**.

[← Planta y Escenario](07-planta-y-escenario.md) · [Índice](README.md) · [Asistente →](09-asistente.md)
