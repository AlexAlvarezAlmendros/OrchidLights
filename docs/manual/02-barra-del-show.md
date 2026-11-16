# 2 · La barra superior

[← Primeros pasos](01-primeros-pasos.md) · [Índice](README.md) · [Patch →](03-patch.md)

La barra superior es la fila de botones que está siempre en la parte de arriba,
en todas las pantallas. Sirve para tres cosas: gestionar el proyecto (abrir,
guardar, deshacer), cambiar el modo de la pantalla actual y controlar lo que
está pasando en directo (tempo, parar, intensidad general y apagar todo).

![La barra superior, con cada control numerado](img/02-barra.png)

| Nº | Control | Para qué sirve |
|---|---|---|
| 1 | **Nombre del proyecto** | Abre el menú para crear, abrir, guardar o importar proyectos. El punto verde que tiene al lado indica que la pantalla está conectada con el motor. |
| 2 | **Ajustes** | Abre los ajustes: aspecto, tamaño, idioma, móviles y asistente. Ver [Ajustes](11-ajustes-y-atajos.md). |
| 3 | **Tocar · Ordenar · Editar** | Solo aparece en la Consola. Elige entre usar los botones, moverlos de sitio o configurarlos. Ver [Consola](05-consola.md). |
| 4 | **Deshacer · Rehacer** | Deshace el último cambio (`Ctrl+Z`) o lo vuelve a aplicar (`Ctrl+Mayús+Z`). |
| 5 | **Operador** (el candado) | Oculta todo lo que sirve para editar y deja solo la consola. Ver [Dispositivos y acceso](10-dispositivos-y-acceso.md). |
| 6 | **BPM · número · TAP** | Controla el tempo: enciende el metrónomo, fija la velocidad o la marca a golpes. |
| 7 | **AUTO** | Enciende el piloto automático. La flecha de al lado abre sus opciones. Ver [Piloto automático](08-piloto-automatico.md). |
| 8 | **STOP** | Para todas las funciones que están en marcha. El número indica cuántas hay. La flecha permite pararlas poco a poco. |
| 9 | **GM** | El Grand Master: regula la intensidad de todos los focos a la vez. |
| 10 | **BLACKOUT** | Apaga todos los focos al instante. |

Hay dos botones más que solo aparecen cuando hacen falta:

- **Guardar**: aparece cuando hay cambios sin guardar.
- **Un contador con un número**: aparece cuando estás controlando canales a
  mano en la [Mesa](06-mesa.md). Sirve para guardar esos valores como una
  escena.

## El menú del proyecto

El menú del proyecto sirve para crear, abrir y guardar proyectos. Se abre
pulsando el nombre del proyecto.

<img src="img/02-menu-proyecto.png" width="420" alt="El menú del proyecto">

| Opción | Qué hace |
|---|---|
| **Nuevo** | Crea un proyecto vacío. Si tienes cambios sin guardar, te avisa antes. |
| **Abrir** | Muestra los proyectos guardados en la carpeta de proyectos, para abrir uno. En la aplicación de escritorio también hay *Abrir…*, que deja buscar un archivo en cualquier carpeta, y *Recientes*. |
| **Guardar** | Guarda los cambios en el archivo del proyecto. |
| **Guardar como…** | Guarda el proyecto con otro nombre. |
| **Importar de otro proyecto…** | Copia focos y funciones de otro archivo `.qxw` al proyecto actual. Al copiar una función se copia también todo lo que necesita para funcionar. |
| **Modo pase** | Pone toda la pantalla en rojo oscuro, para no deslumbrarte en una sala a oscuras. También se activa con `Ctrl+Alt+P`. |

### Guardar y recuperar

**Los cambios no se guardan solos.** Todo lo que cambias se pierde al cerrar el
programa si no pulsas **Guardar**.

El programa hace además una **copia de recuperación** automática cada cierto
tiempo. Si el programa se cierra por un fallo o un corte de luz, al volver a
abrirlo aparece un aviso con dos botones:

- **Recuperar**: abre la copia automática, con los cambios que no llegaste a
  guardar.
- **Seguir con el archivo**: abre el proyecto como estaba la última vez que lo
  guardaste.

### Deshacer

Deshacer sirve para anular el último cambio que hiciste en el proyecto.

- `Ctrl+Z` deshace y `Ctrl+Mayús+Z` rehace. También están los dos botones de la
  barra.
- Se pueden deshacer unos 200 cambios seguidos.
- Cuando borras algo (una función, un botón, un universo), el programa no pide
  confirmación: lo borra y muestra un aviso con el botón **Deshacer**.
- Al abrir otro proyecto, la lista de cambios se vacía.

**Deshacer solo afecta a los cambios del proyecto**, no a lo que está sonando.
Encender una función, mover un fader o apagar las luces no son cambios del
proyecto, así que `Ctrl+Z` no los anula. Para parar una función se usa STOP.

## El tempo: BPM y TAP

El tempo es la velocidad, en pulsos por minuto (BPM), a la que avanzan las
funciones configuradas para seguir el ritmo. Sirve para que una secuencia de
luces vaya a la misma velocidad que la música.

- **BPM** enciende y apaga el metrónomo. Con el metrónomo encendido, las
  funciones que tienen el ajuste *Tempo: Beats* avanzan un paso con cada pulso.
- **El número** es la velocidad. Puedes escribirla.
- **TAP** sirve para marcar la velocidad a mano: púlsalo varias veces al ritmo
  de la música y el programa calcula el tempo. Si dejas pasar más de tres
  segundos entre dos pulsaciones, empieza a contar de nuevo.

## STOP

STOP para todas las funciones que están en marcha. Sirve para dejar el
escenario sin ninguna función activa.

- Si pulsas **STOP**, se paran todas al instante.
- Si pulsas **la flecha** de al lado, puedes elegir que la luz baje poco a poco
  antes de parar:

<img src="img/02-stop.png" width="420" alt="Parar ahora o con fundido">

Por ejemplo, *Fundir 5 s y parar* baja la luz durante cinco segundos y después
para las funciones.

También se puede parar todo con el teclado: `Ctrl+Mayús+Esc`. STOP apaga
además el piloto automático.

## Grand Master (GM)

El Grand Master es un control que regula la intensidad de todos los focos a la
vez. Sirve para bajar o subir toda la luz del escenario con un solo fader, sin
tocar las funciones.

<img src="img/02-grand-master.png" width="420" alt="El Grand Master">

Se abre pulsando el botón **GM**. Además del fader tiene tres ajustes:

| Ajuste | Opciones |
|---|---|
| **Valores** | *Reducir (escala)*: al 50 %, cada foco da la mitad de la luz que tenía. *Limitar (techo)*: al 50 %, ningún foco pasa de la mitad, pero los que estaban por debajo no cambian. |
| **Canales** | *Solo intensidad*: afecta únicamente a los canales de intensidad. *Todos*: afecta también al color y al movimiento. |
| **Control externo** | Permite manejar el Grand Master con un fader físico. Pulsa **Aprender** y mueve ese fader. |

## BLACKOUT

BLACKOUT apaga todos los focos al instante. Sirve para emergencias y para los
momentos en que el escenario tiene que quedar a oscuras de golpe.

Al pulsarlo pasan dos cosas: se paran todas las funciones y la salida queda a
cero.

![La barra con BLACKOUT activado](img/02-blackout.png)

Mientras está activado, el botón cambia de texto a **SALIR DE BLACKOUT**. Al
pulsarlo de nuevo, la salida vuelve a funcionar, pero **las funciones no se
encienden solas**: tienes que volver a pulsar la que quieras.

| | STOP | BLACKOUT |
|---|---|---|
| **Qué hace** | Para las funciones | Para las funciones y además corta la salida |
| **Puede ser gradual** | Sí, con la flecha | No, es instantáneo |
| **Cuándo usarlo** | Para terminar una canción o un acto | Para una emergencia o un oscuro total |

[← Primeros pasos](01-primeros-pasos.md) · [Índice](README.md) · [Patch →](03-patch.md)
