# 7 · Planta y Escenario

[← Mesa](06-mesa.md) · [Índice](README.md) · [Piloto automático →](08-piloto-automatico.md)

Dos vistas del mismo rig: la **Planta** lo enseña desde arriba, en 2D, y es para
el directo; el **Escenario** lo enseña en 3D, con los haces, y es para montar y
para ver cómo queda sin encender la sala.

## Planta

![La planta, con un look rojo en marcha](img/07-planta.png)

1. **Cada lámpara, con el color que está dando ahora mismo.** Un círculo de
   puntos es un foco apagado.
2. **Las funciones a mano**: los chasers y efectos del show, para arrancarlos
   desde aquí, y un BLACKOUT.
3. **Sin colocar**: los fixtures que están en el patch pero todavía no en el
   escenario. Púlsalos para ponerlos en el centro y arrastra desde ahí.
4. **Escenario**: las medidas, las unidades (metros o pies) y una **imagen de
   fondo** —el plano de la sala— sobre la que colocar.

**Toca una lámpara para elegirla; arrástrala para colocarla.** La rejilla va en
las unidades del escenario: aquí, 10 × 6 metros.

### Una lámpara

![Una lámpara elegida en la planta](img/07-planta-una.png)

Al tocar un foco se abre su mesa de bolsillo:

- **Intensidad**, con un fader.
- **Ocho colores** de un toque.
- **Soltar**, para devolvérsela al show.
- **Propiedades**: gel (el color con que se dibuja un foco convencional),
  rotación, **altura**, inclinación, zoom fijo, **pan y tilt invertidos** —un
  foco colgado boca abajo se apunta al revés— y *Añadir enlazada*, para dibujar
  la misma lámpara dos veces (un dímer que alimenta dos focos).

> **Es una mesa, no una edición.** Lo que haces con el fader y los colores
> sujeta el foco a mano, como en la [Mesa](06-mesa.md): no toca el proyecto ni
> sobrevive a una recarga. Para guardarlo, [vuélcalo](06-mesa.md#volcar-a-escena).
> Lo que sí es edición —y se deshace con `Ctrl+Z`— es **mover** la lámpara y
> cambiar sus propiedades.

### Varias a la vez

![Cuatro lámparas elegidas a la vez](img/07-planta-varias.png)

Arrastra sobre el fondo para dibujar un recuadro y eliges todas las que caen
dentro. El panel pasa a decir *4 lámparas* y añade cuatro herramientas:

| Botón | Hace |
|---|---|
| **Alinear en fila** | Todas a la misma profundidad |
| **Alinear en columna** | Todas a la misma anchura |
| **Distribuir a lo ancho** | Equidistantes de izquierda a derecha |
| **Distribuir en profundidad** | Equidistantes de fondo a boca |

Con intensidad y color a la vez para todas: es la forma más rápida de montar un
look a ojo.

## Escenario (3D)

![El escenario en 3D](img/08-escenario.png)

El rig como cuelga y los haces como arden: cada foco con su modelo, su color,
su apertura y su charco de luz en el suelo.

- **Libre**: arrastra para orbitar, rueda para acercarte.
- **Cenital, Frontal, Lateral**: tres vistas fijas.
- **Calidad**: *Alta* o *Ligera*, para equipos modestos y tabletas.
- **Toca una lámpara** para elegirla; **toca el suelo** y todas las móviles
  apuntan ahí.

![Las vistas cenital, frontal y lateral](img/08-vistas.png)

### Editar el escenario

![El modo Editar del 3D](img/08-editar.png)

| Nº | Botón | Tecla | Hace |
|---|---|---|---|
| 1 | **Listo** | | Sale del modo edición. |
| 2 | **Mover** | `G` | Flechas para desplazar el foco elegido. |
| 3 | **Girar** | `R` | Aros para rotarlo: colgarlo, tumbarlo, encararlo. |
| 4 | **Quitar** | `Supr` | Lo saca del escenario. **Sigue en el patch.** |
| 5 | **Añadir… · Colocar** | | Trae al escenario un fixture que no estaba. |

En edición, de cada foco baja una **plomada** hasta el suelo: un foco flotando en
negro no dice a qué altura cuelga. Más teclas: `F` encuadra lo elegido, `Esc`
suelta la selección, mantener `Ctrl` activa el **imán** a la rejilla, y `Ctrl+Z`
deshace.

> **Colgado o de pie.** Un foco a ras de suelo se dibuja de pie sobre su base;
> por encima, colgado. Las máquinas que nunca cuelgan (humo, niebla) van siempre
> al suelo.

### Las medidas

| | Se mide en |
|---|---|
| El escenario (ancho, alto, fondo) | **Metros o pies**: 12 de ancho, no 12000 |
| La posición de cada foco | **Milímetros** contra esa rejilla |
| Las rotaciones | Grados |

La colocación se guarda en el mismo sitio que la usa QLC+, así que el plano abre
igual allí.

[← Mesa](06-mesa.md) · [Índice](README.md) · [Piloto automático →](08-piloto-automatico.md)
