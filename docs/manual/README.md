# Manual de uso de OrchidLights

OrchidLights es un programa para controlar focos y otros aparatos de
iluminación desde un navegador web. Funciona en un ordenador, en una tableta o
en un móvil.

Este manual explica el programa **pantalla por pantalla**. Cada apartado empieza
diciendo qué es esa parte y para qué sirve, y después cómo se usa.

![La ventana de OrchidLights con el show de demostración](img/01-ventana.png)

## Cómo leer este manual

- **Los números rosas** de las capturas se explican en la tabla que hay debajo
  de cada imagen.
- **Todas las capturas usan el mismo proyecto de ejemplo**, llamado «Sala
  Orquídea»: ocho focos PAR de LED, cuatro cabezas móviles, un estrobo y la luz
  de sala. Está en el archivo [`sala-orquidea.qxw`](sala-orquidea.qxw). Si lo
  abres, verás en tu pantalla lo mismo que en las imágenes.
- Si es la primera vez que usas el programa, lee el capítulo 1 entero. Después
  puedes ir directamente al capítulo que necesites.
- Las palabras técnicas están explicadas en el
  [glosario](13-problemas-y-glosario.md#glosario).

> **Para practicar sin encender ningún foco**, arranca el programa con la
> opción `--no-output`. Todo funciona igual, pero no se envía señal a los
> aparatos.

## Qué hay en cada capítulo

![Un show se monta en cuatro pasos: Patch, Funciones, Consola y Directo](img/d-flujo.svg)

| | Capítulo | Qué explica |
|---|---|---|
| 1 | [Primeros pasos](01-primeros-pasos.md) | Cómo abrir el programa, las partes de la ventana y cómo montar un show sencillo |
| 2 | [La barra superior](02-barra-del-show.md) | Los botones que están siempre arriba: guardar, deshacer, tempo, parar y apagar todo |
| 3 | [Patch](03-patch.md) | Cómo decirle al programa qué focos tienes y por dónde se les envía la señal |
| 4 | [Funciones](04-funciones.md) | Cómo crear lo que hacen los focos: escenas, secuencias, movimientos y efectos |
| 5 | [Consola](05-consola.md) | Cómo crear y usar los botones y faders con los que se maneja el show |
| 6 | [Mesa](06-mesa.md) | Cómo controlar los canales uno a uno, a mano |
| 7 | [Planta y Escenario](07-planta-y-escenario.md) | Cómo ver y colocar los focos en un plano 2D y en una vista 3D |
| 8 | [Piloto automático](08-piloto-automatico.md) | Cómo hacer que el programa cambie las luces solo, siguiendo la música |
| 9 | [Asistente](09-asistente.md) | Cómo pedirle a una inteligencia artificial que monte o cambie el show |
| 10 | [Dispositivos y acceso](10-dispositivos-y-acceso.md) | Cómo usar el programa desde un móvil y decidir qué puede hacer cada persona |
| 11 | [Ajustes y atajos](11-ajustes-y-atajos.md) | Cómo cambiar el aspecto del programa y qué teclas rápidas hay |
| 12 | [Escritorio y agentes](12-escritorio-y-agentes.md) | La aplicación de escritorio y cómo manejar el programa con comandos |
| 13 | [Problemas y glosario](13-problemas-y-glosario.md) | Qué revisar cuando algo no funciona, y el significado de cada palabra técnica |

## Cuatro cosas que conviene saber desde el principio

| | |
|---|---|
| **Los cambios no se guardan solos** | Lo que cambias se pierde al cerrar si no pulsas **Guardar**. Un punto junto al nombre del proyecto avisa de que hay cambios sin guardar. |
| **Casi todo se puede deshacer** | `Ctrl+Z` deshace el último cambio. Por eso el programa no pregunta «¿estás seguro?» al borrar algo: lo borra y muestra un botón **Deshacer**. |
| **BLACKOUT apaga todo** | Es el botón rojo de arriba a la derecha. Está siempre en el mismo sitio, en todas las pantallas y en el móvil. |
| **Es compatible con QLC+** | Los proyectos de QLC+ (archivos `.qxw`) se abren en OrchidLights, y los de OrchidLights se abren en QLC+. |

## Cómo se hicieron las capturas

Las imágenes de este manual las genera un programa, no una persona. Así se
pueden repetir cuando cambie la interfaz. Está explicado en
[`capturas/`](capturas/README.md).
