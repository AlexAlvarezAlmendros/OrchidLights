# 6 · Mesa

[← Consola](05-consola.md) · [Índice](README.md) · [Planta y Escenario →](07-planta-y-escenario.md)

*Directo › Mesa* es la mesa **sin abstracción**: los 512 canales del universo,
uno a uno. Sirve para tres cosas: **comprobar** que un foco responde, **montar
un look a mano** y **arreglar algo en directo** sin tener una escena para ello.

![La Mesa, con canales sujetos a mano](img/06-mesa.png)

| Nº | | |
|---|---|---|
| 1 | **Universo** | Cuál estás viendo. |
| 2 | **Canales · Fixtures** | Los canales en fila, o agrupados por foco. |
| 3 | **DMX · %** | Los valores de 0 a 255 o en porcentaje. |
| 4 | **Ir a** | Salta a los canales de un fixture. |
| 5 | **Soltar universo** | Suelta todo lo que sujetas en este universo. A su izquierda, cuántos canales tienes *en mano*. |
| 6 | **Canales sujetos** | Los que has movido tú se marcan y llevan una ✕ para soltarlos uno a uno. |
| 7 | **Páginas** | De 96 en 96 canales. |
| 8 | **La línea de órdenes** | Escribir en vez de arrastrar. |
| 9 | **El teclado** | Las mismas palabras, en botones, para una pantalla táctil. |
| 10 | **El contador de volcado** | Cuántos valores tienes listos para convertir en escena. |

## Sujetar y soltar

Cuando mueves un canal aquí, **lo sujetas**: tu valor manda sobre lo que diga
cualquier función. Al **soltarlo**, *la función de debajo vuelve a mandar*.

- Los canales que se mueven solos —un chaser corriendo— se ven moverse, pero no
  están sujetos.
- Lo que sujetas **no es una edición**: no cambia el proyecto ni sobrevive a una
  recarga. Para conservarlo, vuélcalo a una escena.

## Las órdenes

La línea de abajo entiende la sintaxis de teclado de las mesas de teatro.
Escribe y pulsa **ENTER**:

| Orden | Hace |
|---|---|
| `5 AT 128` | El canal 5 a 128 |
| `1 THRU 10 AT FULL` | Del 1 al 10, a tope |
| `1 THRU 10 AT 50` | Del 1 al 10, a 50 |
| `1 THRU 20 BY 2 AT FULL` | Del 1 al 20, de dos en dos |
| `1 THRU 10 AT ZERO` | A cero |
| `1 THRU 10 + 20` · `- 20` | Subir o bajar 20 puntos lo que tengan ahora |
| `1 THRU 10 +% 10` · `-% 10` | Subir o bajar un 10 % |

Las cuatro últimas son **relativas**: parten del valor que tiene cada canal en
ese momento. Es la misma sintaxis que el teclado de QLC+ 5.

**CLR** limpia la línea. Las últimas órdenes quedan debajo, a un toque para
repetirlas.

## Por fixtures

![La Mesa agrupada por fixtures](img/06-mesa-fixtures.png)

En la vista **Fixtures** cada foco es una caja con sus canales en orden. Aparece
un conmutador más, **Abs · Rel**: numerar por la dirección DMX del universo o
del 1 al *n* dentro de cada foco. Es la vista para responder a «¿funciona el
verde del Par 3?».

## Volcar a escena

Monta el look a mano y conviértelo en una función:

<img src="img/06-volcado.png" width="430" alt="Volcar lo sujeto a una escena">

1. Sujeta los canales hasta que la sala esté como quieres.
2. Pulsa el **contador de volcado** de la barra.
3. **Destino**: una *Escena nueva* (ponle nombre) o una que ya exista.
4. **Solo valores distintos de cero**, para no llenar la escena de ceros.
5. **Tipos de canal**: si marcas *Color*, solo se vuelca el color. Así se hace
   una paleta en diez segundos.
6. **Volcar**. La escena ya está en *Funciones*.

Después, **Soltar universo** para devolverle la sala al show.

[← Consola](05-consola.md) · [Índice](README.md) · [Planta y Escenario →](07-planta-y-escenario.md)
