# 6 · Mesa

[← Consola](05-consola.md) · [Índice](README.md) · [Planta y Escenario →](07-planta-y-escenario.md)

La Mesa es una pantalla que muestra todos los canales DMX de un universo, cada
uno con su fader. Sirve para controlar los canales directamente, a mano, sin
usar funciones.

Se usa sobre todo para tres cosas:

- **Comprobar un foco**: subir uno de sus canales y ver si responde.
- **Preparar un aspecto de luz a mano** y guardarlo después como escena.
- **Corregir algo durante el show** cuando no hay una función preparada.

Está en *Directo › Mesa*.

![La Mesa, con varios canales controlados a mano](img/06-mesa.png)

| Nº | Control | Para qué sirve |
|---|---|---|
| 1 | **Universo** | Elegir qué universo se muestra. |
| 2 | **Canales · Fixtures** | Ver los canales todos seguidos, o agrupados por foco. |
| 3 | **DMX · %** | Ver los valores de 0 a 255, o en porcentaje. |
| 4 | **Ir a** | Saltar a los canales de un foco concreto. |
| 5 | **Soltar universo** | Dejar de controlar a mano todos los canales del universo. A su izquierda se indica cuántos canales estás controlando («8 en mano»). |
| 6 | **Canales controlados a mano** | Aparecen resaltados y con una ✕. La ✕ deja de controlar ese canal. |
| 7 | **Páginas** | Los canales se muestran de 96 en 96. Estos botones cambian de página. |
| 8 | **Línea de órdenes** | Cambiar canales escribiendo una orden en vez de mover faders. |
| 9 | **Teclado** | Botones con las palabras de las órdenes, para escribirlas en una pantalla táctil. |
| 10 | **Contador de volcado** | Indica cuántos valores tienes a mano. Al pulsarlo se guardan como escena. |

## Controlar un canal a mano y soltarlo

Cuando mueves el fader de un canal en la Mesa, ese canal pasa a estar
**controlado a mano**: tu valor se impone sobre el de cualquier función que
esté en marcha.

Cuando lo **sueltas** (con la ✕ del canal o con *Soltar universo*), el canal
vuelve a obedecer a las funciones.

Dos cosas importantes:

- Los canales que mueve una función se ven moverse en la Mesa, pero no están
  controlados a mano.
- Lo que haces en la Mesa **no se guarda en el proyecto**. Si recargas la
  página o cierras el programa, se pierde. Para conservarlo hay que guardarlo
  como escena (ver [Volcar a escena](#volcar-a-escena)).

## Las órdenes escritas

La línea de órdenes sirve para cambiar muchos canales de una vez escribiendo
una frase corta. Es más rápido que mover los faders uno a uno.

Escribe la orden y pulsa **ENTER** (o la tecla `Intro`):

| Orden | Qué hace |
|---|---|
| `5 AT 128` | Pone el canal 5 en el valor 128. |
| `1 THRU 10 AT FULL` | Pone los canales del 1 al 10 al máximo. |
| `1 THRU 10 AT 50` | Pone los canales del 1 al 10 en 50. |
| `1 THRU 20 BY 2 AT FULL` | Pone al máximo los canales del 1 al 20, de dos en dos (1, 3, 5…). |
| `1 THRU 10 AT ZERO` | Pone los canales del 1 al 10 a cero. |
| `1 THRU 10 + 20` | Sube 20 puntos el valor que tengan los canales del 1 al 10. |
| `1 THRU 10 - 20` | Baja 20 puntos su valor. |
| `1 THRU 10 +% 10` | Sube su valor un 10 %. |
| `1 THRU 10 -% 10` | Baja su valor un 10 %. |

Significado de las palabras: `AT` es «a», `THRU` es «hasta», `FULL` es «al
máximo», `ZERO` es «a cero» y `BY` es «de tanto en tanto».

El botón **CLR** borra lo que has escrito. Las últimas órdenes quedan debajo de
la línea: púlsalas para repetirlas.

## La vista por fixtures

La vista Fixtures muestra los canales agrupados por foco, en lugar de todos
seguidos. Sirve para encontrar rápido un canal de un foco concreto, por ejemplo
el verde del «Par 3».

![La Mesa agrupada por fixtures](img/06-mesa-fixtures.png)

Se activa con el botón **Fixtures**. En esta vista aparece un botón más,
**Abs · Rel**, que cambia la numeración de los canales:

- **Abs**: el número del canal dentro del universo (su dirección DMX).
- **Rel**: el número del canal dentro del foco (1, 2, 3…).

## Volcar a escena

Volcar sirve para guardar como escena los valores que tienes puestos a mano.
Es la forma de crear una escena ajustando los focos directamente hasta que el
resultado te guste.

<img src="img/06-volcado.png" width="430" alt="Volcar a una escena">

1. Ajusta los canales a mano hasta que la luz esté como quieres.
2. Pulsa el **contador de volcado** de la barra superior.
3. En **Destino**, elige *Escena nueva* y escribe un nombre. También puedes
   elegir una escena que ya exista.
4. Deja marcado **Solo valores distintos de cero** para no guardar los canales
   que están apagados.
5. Si quieres guardar solo una parte, marca los **Tipos de canal**. Por
   ejemplo, si marcas *Color*, solo se guardan los canales de color.
6. Pulsa **Volcar**. La escena aparece en la pantalla Funciones.
7. Pulsa **Soltar universo** para dejar de controlar los canales a mano.

[← Consola](05-consola.md) · [Índice](README.md) · [Planta y Escenario →](07-planta-y-escenario.md)
