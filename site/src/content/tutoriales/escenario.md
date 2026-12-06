---
title: "Colocar los focos en el escenario 3D"
description: "Tendrás tus focos colocados en el plano y en la vista 3D, a su altura y con su giro, y podrás ver sus colores en pantalla sin encender los aparatos."
order: 5
duration: "15 min"
level: "Básico"
manual: ["07-planta-y-escenario", "11-ajustes-y-atajos"]
cover: "img/08-escenario.png"
seoTitle: "Visualizador DMX en 3D: coloca tus focos y cabezas móviles"
---

El Escenario es una vista en tres dimensiones de tus focos y de la luz que dan en cada momento. Sirve para ver cómo queda el show sin encender los aparatos reales: por ejemplo, para preparar los colores de un concierto en casa, con el portátil, y ver en pantalla lo que harán los focos en la sala. Para que la vista se parezca a la sala, cada foco tiene que estar en su sitio, a su altura y con su giro. Este tutorial explica cómo colocarlos, primero en la **Planta** (el plano del escenario visto desde arriba) y después en la vista 3D.

## Qué necesitas

- OrchidLights funcionando. Si lo arrancas desde una terminal con la opción `--no-output`, todo se ve igual en la pantalla, pero no se envía señal a los focos reales.
- Un proyecto con focos dados de alta en el Patch, la lista de focos del proyecto. Si aún no tienes ninguno, sigue [Tu primer show](/tutoriales/primer-show/) o el capítulo [Patch](03-patch.md) del manual.
- Las medidas de tu escenario y dónde va cada foco. Un dibujo en papel basta.
- Un ratón y un teclado: la vista 3D usa atajos de teclado.

## Paso 1: pon las medidas del escenario

1. Ve a *Directo › Planta*.
2. Abre el recuadro **Escenario**, debajo del plano.
3. Escribe el **Ancho** y el **Fondo** del escenario. El fondo es la distancia de delante a atrás.
4. En **Unidades**, elige **Metros** o **Pies**.
5. Si tienes un plano de la sala como imagen (PNG, JPG o SVG), cárgalo en **Imagen de fondo**. Los focos se dibujan encima, y así es más fácil colocarlos.

Encima del plano se indican las medidas que has puesto, por ejemplo «10 × 6 m».

Cada dato se mide en una unidad distinta:

| Dato | Unidad |
|---|---|
| Las medidas del escenario | Metros o pies. Por ejemplo, 12 de ancho. |
| La posición y la altura de cada foco | Milímetros. Por ejemplo, 2000 son dos metros. |
| Los giros | Grados. |

## Paso 2: coloca los focos en la planta

En la planta, cada círculo es un foco, visto desde arriba.

1. Abre el recuadro **Sin colocar**. Muestra los focos del proyecto que todavía no están en el plano, y entre paréntesis cuántos son.
2. Pulsa un foco de la lista. Aparece en el centro del plano.
3. Arrástralo a su sitio.
4. Repite con cada foco.

![La planta de un escenario de 10 × 6 m con una escena roja en marcha. Los números rosas señalan un foco (1), los botones de funciones (2), el recuadro Sin colocar (3) y el recuadro Escenario (4)](img/07-planta.png)

En la imagen, el 1 es un foco, el 2 son los botones para encender funciones desde la planta, el 3 es el recuadro **Sin colocar** y el 4 es el recuadro **Escenario** del paso 1.

Para colocar varios focos en línea, por ejemplo cuatro PAR (un tipo de foco fijo muy común) en la parte delantera, arrastra sobre el fondo del plano dibujando un recuadro que los incluya. Quedan seleccionados, y aparecen cuatro botones con iconos para alinearlos en fila, alinearlos en columna, repartirlos a la misma distancia a lo ancho o repartirlos a la misma distancia en profundidad. Al pasar el ratón por encima de cada botón se ve lo que hace.

## Paso 3: cuelga y gira los focos en la vista 3D

La planta solo decide dónde está cada foco visto desde arriba. En la vista 3D decides también a qué altura cuelga y hacia dónde está girado.

1. Ve a *Montaje › Escenario* y pulsa **Editar**. De cada foco baja una línea vertical hasta el suelo, que sirve para ver a qué altura está.
2. Pulsa un foco para seleccionarlo.
3. Pulsa **Mover** o la tecla `G`. Aparecen unas flechas sobre el foco. Arrastra una flecha para moverlo en esa dirección. La flecha vertical lo sube o lo baja. Si mantienes `Ctrl` mientras arrastras, el movimiento se ajusta a la cuadrícula.
4. Pulsa **Girar** o la tecla `R`. Aparecen unos aros sobre el foco. Arrastra un aro para girarlo en ese sentido.
5. Mientras arrastras, a la derecha de la barra se ve la posición en metros (la altura aparece como «alt») o los grados de giro.
6. Cuando termines, pulsa **Listo** para salir del modo Editar.

![La vista 3D en modo Editar. Los números rosas señalan los botones Listo (1), Mover (2), Girar (3), Quitar (4) y la lista Añadir con el botón Colocar (5)](img/08-editar.png)

Otras acciones del modo Editar:

- `F` centra la vista en el foco seleccionado.
- `Esc` quita la selección.
- **Quitar** o la tecla `Supr` quitan el foco de la vista. El foco sigue existiendo en el proyecto.
- **Añadir…** y **Colocar** traen a la vista un foco que todavía no estaba colocado. Elígelo en la lista **Añadir…** y pulsa **Colocar**: aparece en el centro del escenario, a 2 m de altura, ya seleccionado.
- `Ctrl+Z` deshace el último cambio.

Un foco que dejas a ras de suelo y sin inclinación se dibuja de pie, con la luz hacia arriba.

### Con medidas exactas

Si conoces las medidas exactas, puedes escribirlas. En *Directo › Planta*, pulsa el foco y abre **Propiedades**:

| Campo | Qué escribes |
|---|---|
| **Altura (mm)** | A cuántos milímetros del suelo cuelga. Por ejemplo, 3500 son 3,5 m. |
| **Rotación** | El giro del foco visto desde arriba, en grados, de 0 a 359. |
| **Inclinación (X°)** | En grados, cómo está colgado el aparato. No es hacia dónde apunta la luz. |
| **Pan invertido** · **Tilt invertido** | Márcalos si una cabeza móvil gira al revés en pantalla que en la sala. |

Una **cabeza móvil** es un foco que puede girar y cambiar de dirección. El **pan** es su giro horizontal y el **tilt**, su giro vertical.

La posición, la altura y los giros son cambios del proyecto: se guardan al pulsar **Guardar** y se pueden deshacer con `Ctrl+Z`.

## Paso 4: mira el escenario desde cada lado

Los botones de la parte de arriba de la vista 3D eligen desde dónde la miras:

- **Libre**: arrastra para girar la vista y usa la rueda del ratón para acercarte o alejarte.
- **Cenital**: desde arriba.
- **Frontal**: de frente.
- **Lateral**: de lado.

En las vistas **Frontal** y **Lateral** se ve bien a qué altura está cada foco.

![El mismo escenario en las vistas Cenital, Frontal y Lateral, de izquierda a derecha](img/08-vistas.png)

**Calidad** cambia cómo se dibuja la vista: *Alta* se ve mejor y *Ligera* va más rápido en equipos poco potentes.

## Paso 5: comprueba los colores en directo

La planta y la vista 3D muestran lo que hacen los focos en ese momento. Así puedes comprobar un show sin mirar la sala.

1. Enciende una función. Una función es algo que el programa hace con los focos, como una escena de color o una secuencia. Puedes encenderla desde la consola o con los botones que hay debajo del plano en la Planta.
2. En la Planta, cada círculo toma el color que da su foco. Un círculo de puntos sin relleno es un foco apagado.
3. En el Escenario, cada haz de luz (el cono de luz que sale de un foco) se dibuja con el color y la dirección que tiene ese foco.

Para probar un foco suelto, púlsalo en la Planta. Se abre un panel con **Intensidad**, ocho colores y **Soltar**. Lo que pones ahí es un control a mano: no se guarda en el proyecto. **Soltar** deja de controlarlo. Si quieres conservar ese color como escena, usa [Volcar a escena](06-mesa.md#volcar-a-escena).

Para apuntar las cabezas móviles, pulsa el suelo en la vista 3D, fuera del modo Editar. Todas las cabezas móviles apuntan a ese punto. Si antes pulsas una o varias, solo apuntan esas.

Cuando termines, pulsa **Guardar** en la barra superior. La colocación también se ve en QLC+ si abres allí el proyecto.

## Si algo no funciona

- **Un foco no aparece ni en la Planta ni en el Escenario.** Causa: todavía no está colocado, o está marcado como oculto. Solución: colócalo desde **Sin colocar** (paso 2). Si aparece en el recuadro **Ocultas**, púlsalo ahí para que vuelva a verse.
- **No puedes arrastrar un foco en la Planta.** Causa: está marcado como **Bloqueada** en sus **Propiedades**. Solución: desmarca esa casilla.
- **Todos los focos se ven apagados en pantalla.** Causa: no hay ninguna función en marcha, está activado el BLACKOUT o el Grand Master está bajado. Solución: enciende una función; si el botón de arriba dice *SALIR DE BLACKOUT*, púlsalo; pulsa **GM** y súbelo.
- **Una cabeza móvil apunta en pantalla al lado contrario que en la sala.** Causa: ese foco tiene el pan o el tilt invertidos respecto a lo que supone el programa. Solución: marca **Pan invertido** o **Tilt invertido** en sus **Propiedades**.
- **La vista 3D va lenta.** Causa: el equipo tiene poca potencia gráfica. Solución: en **Calidad**, elige *Ligera*.
- **Has movido un foco sin querer.** Causa: un arrastre en modo Editar o en la Planta. Solución: pulsa `Ctrl+Z`.

## Siguiente paso

- [Manejar las luces desde el móvil](/tutoriales/movil/): con el rol Diseñar, la Planta también se ve en el móvil.
- El capítulo [Planta y Escenario](07-planta-y-escenario.md) del manual tiene todos los detalles.
