# 2 · La barra del show

[← Primeros pasos](01-primeros-pasos.md) · [Índice](README.md) · [Patch →](03-patch.md)

La barra de arriba está en todas las pantallas. Tiene tres grupos fijos: **qué
show es**, **qué deja hacer esta pantalla** y **el directo**.

![La barra del show, control por control](img/02-barra.png)

| Nº | Control | Qué hace |
|---|---|---|
| 1 | **Nombre del show** | Abre el menú del proyecto: nuevo, abrir, guardar, importar. El punto verde de al lado es la conexión con el motor. |
| 2 | **Ajustes** | Tema, escala, idioma, dispositivos y asistente. → [Ajustes](11-ajustes-y-atajos.md) |
| 3 | **Tocar · Ordenar · Editar** | Solo en la Consola: usarla, recolocarla o cambiar lo que hace cada control. → [Consola](05-consola.md) |
| 4 | **Deshacer · Rehacer** | `Ctrl+Z` y `Ctrl+Mayús+Z`. Cubre toda edición, consola incluida. |
| 5 | **Operador** | Deja solo la consola, sin edición. → [Dispositivos y acceso](10-dispositivos-y-acceso.md) |
| 6 | **BPM · tempo · TAP** | El metrónomo del motor. |
| 7 | **AUTO** | Arma el piloto automático; la flecha abre sus capas. → [Piloto automático](08-piloto-automatico.md) |
| 8 | **STOP** | Para todas las funciones. El número dice cuántas hay en marcha; la flecha, con fundido. |
| 9 | **GM** | El Grand Master: la intensidad de todo el rig. |
| 10 | **BLACKOUT** | A oscuras ya: para todo y cierra la salida. Otro toque la vuelve a abrir. |

Cuando hay cambios sin guardar aparece además el botón **Guardar**, y cuando la
[Mesa](06-mesa.md) sujeta canales a mano aparece un contador que abre el
**volcado a escena**.

## El menú del proyecto

<img src="img/02-menu-proyecto.png" width="420" alt="El menú del proyecto">

| Entrada | Qué hace |
|---|---|
| **Nuevo** | Un proyecto vacío. Si hay cambios sin guardar, pregunta antes. |
| **Abrir** | La lista de proyectos de la carpeta de la mesa. En la aplicación de escritorio hay además *Abrir…*, con el diálogo del sistema, y *Recientes*. |
| **Guardar** | Escribe el proyecto en su archivo. Está apagado si no hay nada que guardar. |
| **Guardar como…** | Con otro nombre, en la carpeta de proyectos de la mesa. |
| **Importar de otro proyecto…** | Trae fixtures y funciones de otro `.qxw`. Una función marcada arrastra lo que necesita: sus escenas, sus grupos y sus palettes. |
| **Modo pase** | El tema solo en rojo, para no perder la vista a oscuras. `Ctrl+Alt+P`. |

### Guardar, y la copia de recuperación

**Nada se guarda solo.** Lo que editas vive en memoria hasta que pulsas
*Guardar*. Aun así la mesa va dejando una **copia de recuperación**: si se va la
luz o se cierra mal, al volver verás un aviso —«Hay una copia de recuperación
más nueva que el proyecto»— con dos salidas: **Recuperar** (lo que tenías en
pantalla) o **Seguir con el archivo** (lo último que guardaste).

### Deshacer en vez de preguntar

Borrar una función, un universo o un widget **no pregunta «¿seguro?»**: lo hace
y te enseña un aviso con **Deshacer**. El anillo guarda unas 200 ediciones y se
vacía al cargar otro proyecto.

Lo que **no** es una edición no se deshace: arrancar o parar una función, mover
un fader en directo, armar el piloto. `Ctrl+Z` no va a parar un chaser.

## Tempo: BPM y TAP

- El botón **BPM** arranca y para el **metrónomo del motor**. Los chasers y EFX
  que tengan *Tempo: Beats* avanzan con él.
- La casilla es el tempo, en pulsos por minuto. Escríbelo o…
- …márcalo a golpes con **TAP**: promedia los últimos cuatro intervalos, y
  empieza de nuevo si pasan más de tres segundos entre toques.

## STOP

Un toque a **STOP** para todo al instante. La flecha ofrece salidas más
elegantes:

<img src="img/02-stop.png" width="420" alt="Parar ahora o con fundido">

*Fundir 5 s y parar* baja la luz durante cinco segundos y después para. El
atajo de pánico, igual que en QLC+, es `Ctrl+Mayús+Esc`. STOP también **desarma
el piloto automático**.

## Grand Master

<img src="img/02-grand-master.png" width="420" alt="El Grand Master">

El fader grande de la mesa. Dos decisiones lo afinan:

| Ajuste | Opciones |
|---|---|
| **Valores** | *Reducir (escala)*: al 50 %, todo sale a la mitad. *Limitar (techo)*: nada pasa del 50 %, lo que estaba por debajo no cambia. |
| **Canales** | *Solo intensidad*: color, pan y tilt no se tocan. *Todos*: escala todos los canales. |
| **Control externo** | **Aprender** y mover un fader físico lo ata al Grand Master. |

## BLACKOUT

A oscuras, ya: **para todas las funciones** y deja la salida a cero. Es el
botón de emergencia, y por eso hace las dos cosas de un golpe.

![La barra en blackout](img/02-blackout.png)

Mientras está puesto, el botón cambia a **SALIR DE BLACKOUT**: no hay forma de
olvidarse de que la sala está a oscuras por él y no por otra cosa. Al salir, la
salida vuelve a estar abierta, pero **las funciones no se rearrancan solas**:
pulsa el look que quieras de vuelta.

> **STOP o BLACKOUT.** STOP para las funciones y puede hacerlo con fundido;
> BLACKOUT es instantáneo y además cierra la salida, así que tampoco pasa lo
> que estuvieras sujetando a mano en la Mesa. Para un final de tema, *STOP ›
> Fundir*. Para una emergencia, BLACKOUT.

[← Primeros pasos](01-primeros-pasos.md) · [Índice](README.md) · [Patch →](03-patch.md)
