# Manual de uso de OrchidLights

OrchidLights es una mesa de luces DMX que se maneja desde el navegador: en el
portátil de la cabina, en una tableta en el escenario o en el móvil que llevas
en el bolsillo. Este manual la recorre **funcionalidad por funcionalidad**, con
una captura de cada pantalla y los controles numerados.

![La ventana de OrchidLights con el show de demostración](img/01-ventana.png)

## Cómo leer este manual

- **Los números rosas** de las capturas se explican en la lista de debajo de
  cada imagen. Lo que ves es la mesa de verdad, no un dibujo.
- **Todas las capturas usan el mismo show**, «Sala Orquídea»: ocho pares LED,
  dos wash, dos spot, un estrobo y la luz de sala. Está en
  [`sala-orquidea.qxw`](sala-orquidea.qxw); ábrelo y podrás seguir el manual
  tocando lo mismo que se enseña.
- Si es la primera vez, lee el capítulo 1 entero —son diez minutos— y después
  salta a lo que necesites.

> **Prueba sin encender nada.** Mientras aprendes, arranca la mesa con
> `orchidlightsd --no-output`: el motor funciona igual, la planta y el 3D se
> iluminan, y no sale DMX a la sala.

## El mapa

![Un show se monta en cuatro etapas: Patch, Funciones, Consola y Directo](img/d-flujo.svg)

| | Capítulo | Para qué |
|---|---|---|
| 1 | [Primeros pasos](01-primeros-pasos.md) | Abrir la mesa, entender la ventana y montar un show mínimo |
| 2 | [La barra del show](02-barra-del-show.md) | Proyecto, guardar, deshacer, tempo, STOP, Grand Master y BLACKOUT |
| 3 | [Patch](03-patch.md) | Universos, salida DMX, entrada MIDI, fixtures, grupos y canales |
| 4 | [Funciones](04-funciones.md) | Escenas, chasers, secuencias, EFX, matrices, scripts, shows y palettes |
| 5 | [Consola](05-consola.md) | Tocar, ordenar y editar botones, faders, cue lists, pads y relojes |
| 6 | [Mesa](06-mesa.md) | Canales a mano, el teclado de órdenes y volcar un look a escena |
| 7 | [Planta y Escenario](07-planta-y-escenario.md) | El rig en 2D y en 3D, con la luz que da ahora mismo |
| 8 | [Piloto automático](08-piloto-automatico.md) | Que la mesa cambie sola con la música, dentro de tus reglas |
| 9 | [Asistente](09-asistente.md) | Montar y retocar el show contándoselo a la mesa |
| 10 | [Dispositivos y acceso](10-dispositivos-y-acceso.md) | Móviles, roles, modo operador y la llave maestra |
| 11 | [Ajustes y atajos](11-ajustes-y-atajos.md) | Temas, escala, idioma y el teclado |
| 12 | [Escritorio y agentes](12-escritorio-y-agentes.md) | La aplicación de escritorio, `orchidctl` y el proyecto como texto |
| 13 | [Problemas y glosario](13-problemas-y-glosario.md) | «No se enciende nada» y las palabras del oficio |

## Lo que conviene saber desde el primer día

| | |
|---|---|
| **Nada se guarda solo** | Toda edición vive en memoria hasta que pulsas **Guardar**. La barra te lo recuerda con un punto junto al nombre del show. |
| **Casi todo se deshace** | `Ctrl+Z` deshace cualquier edición —patch, funciones, consola—. Por eso la mesa no pregunta «¿seguro?»: borra y te deja un **Deshacer** a mano. |
| **BLACKOUT está siempre en el mismo sitio** | Arriba a la derecha, en todas las pantallas y en el móvil. La mano que lo busca a oscuras busca un sitio, no una etiqueta. |
| **Los shows de QLC+ abren tal cual** | El formato `.qxw` no se toca: un show hecho en QLC+ abre aquí, y al revés. |

## Las capturas se regeneran

Las imágenes de este manual salen de un guion, no de una mano con el ratón:
cuando la interfaz cambie, se vuelven a sacar. Está explicado en
[`capturas/`](capturas/README.md).
