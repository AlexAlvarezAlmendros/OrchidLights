# 7 · Planta y Escenario

[← Mesa](06-mesa.md) · [Índice](README.md) · [Piloto automático →](08-piloto-automatico.md)

La Planta y el Escenario son dos pantallas que muestran dónde está colocado
cada foco y qué luz está dando en ese momento.

- La **Planta** es un plano visto desde arriba, en dos dimensiones.
- El **Escenario** es una vista en tres dimensiones, con los haces de luz.

Sirven para colocar los focos en su sitio, para ver el resultado sin necesidad
de encender los aparatos reales y para controlar focos concretos tocándolos.

## Planta

La Planta es un plano del escenario visto desde arriba. Está en
*Directo › Planta*.

![La planta, con una escena roja en marcha](img/07-planta.png)

| Nº | Elemento | Qué es |
|---|---|---|
| 1 | **Un foco** | Cada círculo es un foco, con el color que está dando en ese momento. Un círculo de puntos sin relleno es un foco apagado. |
| 2 | **Botones de funciones** | Los chasers y movimientos del proyecto, para encenderlos desde aquí. A la derecha hay un botón de BLACKOUT. |
| 3 | **Sin colocar** | Los focos del proyecto que todavía no están en el plano. Al pulsar uno, aparece en el centro para que lo arrastres a su sitio. |
| 4 | **Escenario** | Los ajustes del plano: las medidas del escenario, la unidad (metros o pies) y una imagen de fondo, por ejemplo el plano de la sala. |

Para **mover un foco**, arrástralo. Para **seleccionarlo**, púlsalo.

### Controlar un foco desde la planta

Al pulsar un foco se abre un panel para controlarlo directamente.

![Un foco seleccionado en la planta](img/07-planta-una.png)

| Control | Para qué sirve |
|---|---|
| **Intensidad** | Subir o bajar su luz. |
| **Los ocho colores** | Ponerlo de ese color con un toque. |
| **Propiedades** | Cambiar datos del foco en el plano: su altura, su rotación, su inclinación, el color con el que se dibuja y si el giro (pan) o la inclinación (tilt) están invertidos. |
| **Soltar** | Dejar de controlarlo a mano. |

Hay que distinguir dos tipos de cambios:

- **La intensidad y el color** que pones aquí son un control a mano, igual que
  en la [Mesa](06-mesa.md). No se guardan en el proyecto. Para conservarlos,
  usa [Volcar a escena](06-mesa.md#volcar-a-escena).
- **La posición y las propiedades** sí son cambios del proyecto. Se guardan al
  pulsar Guardar y se pueden deshacer con `Ctrl+Z`.

### Controlar varios focos a la vez

Para seleccionar varios focos, arrastra sobre el fondo del plano dibujando un
recuadro. Quedan seleccionados todos los que estén dentro.

![Cuatro focos seleccionados a la vez](img/07-planta-varias.png)

El panel muestra cuántos hay seleccionados y permite cambiar la intensidad y el
color de todos a la vez. Además tiene cuatro botones para colocarlos:

| Botón | Qué hace |
|---|---|
| **Alinear en fila** | Los pone todos a la misma distancia del fondo. |
| **Alinear en columna** | Los pone todos en la misma posición de izquierda a derecha. |
| **Distribuir a lo ancho** | Los separa a la misma distancia unos de otros, de izquierda a derecha. |
| **Distribuir en profundidad** | Los separa a la misma distancia unos de otros, de delante a atrás. |

## Escenario (vista 3D)

El Escenario es una vista en tres dimensiones de los focos y de la luz que dan.
Sirve para ver cómo queda el show sin encender los aparatos reales, y para
colocar los focos a su altura. Está en *Montaje › Escenario*.

![El escenario en 3D](img/08-escenario.png)

Cada foco se dibuja con su forma, y su haz de luz con el color y la dirección
que tiene en ese momento.

| Control | Para qué sirve |
|---|---|
| **Libre** | Mover la vista con libertad: arrastra para girarla y usa la rueda del ratón para acercarte o alejarte. |
| **Cenital · Frontal · Lateral** | Ver el escenario desde arriba, de frente o de lado. |
| **Calidad** | *Alta* se ve mejor; *Ligera* va más rápido en equipos poco potentes. |
| **Editar** | Entrar en el modo para mover y girar focos. |

Al pulsar un foco, se selecciona. Al pulsar el suelo, todas las cabezas móviles
apuntan a ese punto.

![Las vistas cenital, frontal y lateral](img/08-vistas.png)

### Colocar los focos en la vista 3D

El modo Editar sirve para mover, girar, añadir y quitar focos en la vista 3D.

![El modo Editar del 3D](img/08-editar.png)

| Nº | Botón | Tecla | Qué hace |
|---|---|---|---|
| 1 | **Listo** | | Sale del modo Editar. |
| 2 | **Mover** | `G` | Muestra unas flechas en el foco seleccionado para desplazarlo. |
| 3 | **Girar** | `R` | Muestra unos aros en el foco seleccionado para girarlo. |
| 4 | **Quitar** | `Supr` | Quita el foco de la vista. El foco sigue existiendo en el proyecto. |
| 5 | **Añadir… · Colocar** | | Trae a la vista un foco del proyecto que no estaba colocado. |

En este modo, de cada foco baja una línea vertical hasta el suelo. Sirve para
ver a qué altura está.

Otras teclas útiles: `F` centra la vista en el foco seleccionado, `Esc` quita
la selección, mantener `Ctrl` ajusta el movimiento a la cuadrícula y `Ctrl+Z`
deshace.

### En qué se mide cada cosa

| Dato | Unidad |
|---|---|
| Las medidas del escenario (ancho, alto y fondo) | Metros o pies. Por ejemplo, 12 de ancho. |
| La posición de cada foco | Milímetros. Por ejemplo, 2000 son dos metros. |
| Los giros | Grados. |

La colocación de los focos también se ve en QLC+ si abres allí el proyecto.

[← Mesa](06-mesa.md) · [Índice](README.md) · [Piloto automático →](08-piloto-automatico.md)
