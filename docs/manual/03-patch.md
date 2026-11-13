# 3 · Patch

[← La barra del show](02-barra-del-show.md) · [Índice](README.md) · [Funciones →](04-funciones.md)

*Montaje › Patch* es donde le dices a la mesa **qué hay enchufado**: qué focos,
en qué dirección y por dónde sale la señal. Tiene cinco pestañas: **Universos**,
**Fixtures**, **Grupos**, **Canales** y **Audio**.

![Universo, dirección y canal](img/d-direcciones.svg)

## Universos: por dónde sale (y entra) la señal

Un universo son 512 canales DMX. Cada tarjeta es uno:

![La tarjeta de un universo](img/03-universo.png)

| Nº | Campo | Para qué |
|---|---|---|
| 1 | **Nombre** | Ponle el del sitio: «Escenario», «Sala», «Truss». |
| 2 | **Salida** | El plugin y la línea por los que sale: ArtNet, E1.31 (sACN), DMX USB, OSC, MIDI… Sin salida, el aviso es literal: *este universo no llega a nada*. |
| 3 | **Salida 2** | Una segunda línea para el mismo universo (por ejemplo, ArtNet y además un adaptador USB). |
| 4 | **Ajustes del plugin** | Lo propio de esa salida: cuántos canales manda, a qué IP… Escribe el parámetro, el valor y **Aplicar**. |
| 5 | **Entrada** | Un ala MIDI, otra mesa por ArtNet, OSC. Al elegirla aparecen **Perfil de entrada** (qué es cada mando) y **Feedback** (por dónde vuelve la señal a los LED y faders motorizados del ala). |
| 6 | **Passthrough** | Lo que entra por la entrada sale tal cual por la salida, sin pasar por la mesa. |
| 7 | **ver los 512 canales** | El mapa del universo: qué ocupa cada fixture y qué queda libre. |
| 8 | **Eliminar universo** | Con *Deshacer* a mano. |

Debajo de la última tarjeta está **+ Añadir universo**.

> **Los nombres de salida son los de tu máquina.** La lista enseña las líneas
> que existen aquí y ahora: tus tarjetas de red, tus adaptadores USB. Si no
> aparece ninguna, el motor se arrancó con `--no-output`.

### El mapa del universo

![El mapa de un universo: cada fixture, un color](img/03-mapa-universo.png)

Cada bloque de color es un fixture y cada cuadrito un canal. De un vistazo se ve
si dos focos se pisan o cuánto sitio queda: *100 canales usados, 412 libres*.

### Perfiles de entrada

Un perfil le pone nombre a los mandos de un ala: sin él llegan «el canal 81»; con
él, «Fader 1».

![Perfiles de entrada](img/03-perfiles-entrada.png)

- La mesa trae perfiles de las alas más comunes (Behringer BCF2000, Akai APC,
  KORG nanoKONTROL, Novation Launchpad…). Esos **se consultan, no se tocan**.
- Para la tuya: escribe *fabricante* y *modelo* y **Crear**. Después **mueve
  cada mando del ala y su canal se escribe solo**; ponle nombre y tipo y
  **Guardar canal**.

## Fixtures: los focos

![La lista de fixtures](img/03-fixtures.png)

| Nº | | Para qué |
|---|---|---|
| 1 | **Nombre** | Se edita aquí mismo. Usa nombres que digan dónde está: «Par 1», «Wash L». |
| 2 | **Universo** | En cuál vive. |
| 3 | **Dirección** | La dirección DMX, **desde 1**: la misma que pones en el foco. |
| 4 | **Rango · modo** | Los canales que ocupa y el modo en que está. |
| 5 | **Duplicar** | Otro igual, en el primer hueco donde quepa. |
| 6 | **Sustituir** | Cambiarlo por otro modelo llevándose el show. |
| 7 | **Modificadores** | La curva de cada canal. |
| 8 | **Eliminar** | Con *Deshacer*. |

Un fixture marcado **· sin definición** es uno cuyo perfil no se ha encontrado en
la librería: funciona como un dímer genérico hasta que instales su `.qxf`.

### Añadir fixtures

![El formulario de añadir fixtures](img/03-anadir-fixtures.png)

1. **Busca el fabricante** (hay 143) y elígelo.
2. **Modelo**, tal como lo nombra la librería: más de 1.700 perfiles.
3. **Modo**: decide cuántos canales ocupa. **Tiene que ser el mismo que has
   puesto en el menú del foco**; si no, el rig se enciende y no obedece.
4. **Universo**.
5. **Dirección** del primero.
6. **Cantidad**: para patchear la tira entera de una vez.
7. **Hueco**: canales libres entre uno y el siguiente.
8. **Añadir**. Antes, la línea de debajo te dice lo que va a pasar: *1 × 14
   canales, de 1 a 14*.

> **¿Un dímer sin más?** Fabricante *Generic*, modelo *Generic*, y el modo es
> el número de canales.

### Sustituir un modelo por otro

![Sustituir un fixture](img/03-sustituir.png)

Se rompe un foco y lo cambias por otro distinto. **Sustituir** lleva el show al
nuevo: escenas, EFX, grupos y faders siguen funcionando, con los canales
emparejados **por lo que hacen** (el rojo con el rojo, el pan con el pan), no por
su número.

### Modificadores de canal

![Modificadores de canal](img/03-modificadores.png)

La curva por la que pasa un canal justo antes de salir: invertir un pan, hacer
un dímer logarítmico. **Es parte del patch, no de una escena**: afecta a todo lo
que mueva ese canal.

### Panel RGB

![El asistente de panel RGB](img/03-panel-rgb.png)

Para un muro de píxeles: dile filas, columnas, por qué esquina empieza el cable
y si va en **serpiente** (vuelve en cada fila) o en **zigzag** (todas iguales), y
crea de una vez los fixtures y el grupo. Si una fila no cabe en el universo,
salta al siguiente.

### Dos herramientas de taller

<table>
<tr>
<td width="50%"><img src="img/03-dip.png" alt="Calculadora DIP"></td>
<td width="50%"><img src="img/03-resumen-rig.png" alt="Resumen del rig"></td>
</tr>
<tr>
<td><b>Calculadora DIP</b> — escribes la dirección y te dibuja los interruptores, o al revés.</td>
<td><b>Resumen del rig</b> — direcciones, canales, peso y potencia, con totales. <b>Imprimir</b> saca la hoja para el montaje.</td>
</tr>
</table>

## Grupos de fixtures

Un grupo junta fixtures enteros **en una rejilla**. Esa rejilla es el lienzo
sobre el que corren las [matrices RGB](04-funciones.md#matriz-rgb).

![Un grupo de fixtures y su rejilla](img/03-grupos.png)

- **Nuevo grupo**: nombre y *Crear grupo*; después **Añadir fixture…**.
- **Ancho y Alto** dan forma a la rejilla; cada celda dice qué foco va en ella.
- **Girar** y **espejar** recolocan la rejilla entera cuando el efecto corre al
  revés de como cuelga el rig.

## Grupos de canales

![Un grupo de canales](img/03-canales.png)

Un grupo de canales junta **canales sueltos** —el dímer de uno, el estrobo de
otro— bajo un único fader. No es lo mismo que un grupo de fixtures: aquel junta
focos enteros para que un efecto corra por ellos.

## Audio

Aquí se elige **por dónde escucha** la mesa (para los *triggers de audio* de la
consola y para el [piloto automático](08-piloto-automatico.md)) y **por dónde
suena** (para las funciones de audio). El micrófono no se abre hasta que alguien
lo enciende.

[← La barra del show](02-barra-del-show.md) · [Índice](README.md) · [Funciones →](04-funciones.md)
