# Colaborar con OrchidLights

OrchidLights es una mesa de luces DMX de código abierto. Esta página explica
cómo avisar de un fallo y cómo proponer un cambio en el código.

## Avisar de un fallo o pedir algo

Abre una incidencia en
[GitHub](https://github.com/AlexAlvarezAlmendros/OrchidLights/issues). Ayuda
mucho que diga:

- qué versión usas y cómo la instalaste (`.deb`, AppImage o compilada);
- qué hiciste, qué esperabas y qué pasó;
- si se puede, el proyecto `.qxw` con el que pasa.

Los fallos de OrchidLights se avisan aquí, **no en QLC+**: OrchidLights parte
de QLC+, pero no está afiliado a ese proyecto ni lo mantiene su gente.

## Proponer un cambio

1. Compila y prueba siguiendo [Compilar](README.md#compilar) en el README.
2. Lee la parte final de [`AGENTS.md`](AGENTS.md#trabajar-en-el-código-de-orchidlights),
   que vale igual para personas: qué carpetas no se tocan, cómo se documenta
   una ruta nueva del API y qué pruebas tienen que pasar.
3. Abre un pull request contra `main` que diga qué cambia y cómo lo has
   comprobado.

Tres reglas que la revisión mira siempre:

- **El formato `.qxw` no se toca.** Un show de QLC+ tiene que abrir aquí, y uno
  de aquí en QLC+.
- **Los comentarios del código van en inglés**; la documentación y los mensajes
  de commit, en español.
- **`engine/`, `plugins/` y `resources/` vienen de QLC+.** Un cambio en uno de
  sus ficheros lo dice en la cabecera del fichero y en [`NOTICE`](NOTICE).

## Licencia

Lo que aportes se publica con la licencia del proyecto, la
[Apache 2.0](COPYING) (sección 5).
