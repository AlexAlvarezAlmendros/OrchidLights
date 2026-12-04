---
title: Licencias y créditos
description: Con qué licencias se publican OrchidLights, sus paquetes de descarga y este sitio, y a quién se debe cada parte.
order: 3
updated: '2026-12-04'
---

## OrchidLights

OrchidLights es software libre con la
[licencia Apache 2.0](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/main/COPYING).
Puedes usarlo, copiarlo, modificarlo y distribuirlo, también con fines
comerciales, siempre que conserves la licencia y los avisos de autoría.

Lo diseña y desarrolla Alex Alvarez. El servidor, la interfaz web, la
aplicación de escritorio, el asistente, el servidor MCP y la documentación son
propios de OrchidLights.

## QLC+, de donde viene

OrchidLights parte de [QLC+](https://www.qlcplus.org/) (Q Light Controller
Plus), de **Massimo Callegari** y su comunidad, que a su vez continúa
Q Light Controller, de **Heikki Junnila**. De QLC+ vienen el motor de
iluminación, los plugins de salida y la librería de más de 1.700 perfiles de
focos, todo con la licencia Apache 2.0.

OrchidLights se separó de QLC+ el 4 de agosto de 2026. Qué ha cambiado desde
entonces, fichero a fichero, lo dice el
[NOTICE](https://github.com/AlexAlvarezAlmendros/OrchidLights/blob/main/NOTICE)
del repositorio.

OrchidLights no está afiliado a QLC+ ni cuenta con su respaldo.

## Los paquetes de descarga

Los paquetes llevan, además de OrchidLights, las bibliotecas sobre las que
funciona: Qt, ICU, FFTW y otras, y el AppImage de escritorio también GTK y
WebKit. Cada una tiene su licencia.

Dos de ellas tienen la licencia **GPL**: Qt HTTP Server (GPL-3) y FFTW (GPL-2 o
posterior). Por eso los programas de los paquetes se distribuyen, en conjunto,
con los términos de la **GPL-3**. Su código fuente completo es el del
repositorio en la etiqueta de cada versión. El código de OrchidLights, por
separado, sigue siendo Apache 2.0.

Desde la versión siguiente a la 0.2.0, cada paquete trae tres ficheros:

- `COPYING`, la licencia Apache 2.0;
- `NOTICE`, la atribución y los cambios;
- `THIRD-PARTY-NOTICES.txt`, cada biblioteca con su licencia completa, su
  aviso de autoría y dónde descargar su código fuente.

Si instalaste el `.deb`, están en `/usr/share/doc/orchid-lights/`, con la
licencia bajo el nombre `copyright`, como es costumbre en Debian. Los AppImage
los llevan dentro, en su carpeta `share/orchidlights`. Si el código fuente de alguna de
esas bibliotecas dejara de estar disponible donde indica el fichero, pídelo en
[GitHub](https://github.com/AlexAlvarezAlmendros/OrchidLights/issues) y se te
dará sin coste.

## Este sitio

Los textos, las capturas y el código del sitio están en el repositorio de
OrchidLights, con la licencia Apache 2.0. El sitio usa además:

| Qué | De quién | Licencia |
|---|---|---|
| Fuente [Inter](https://github.com/rsms/inter) | The Inter Project Authors | SIL Open Font License 1.1 |
| Fuente [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | The JetBrains Mono Project Authors | SIL Open Font License 1.1 |
| Fuente Meie Script | Johan Kallas y Mihkel Virkus | SIL Open Font License 1.1 |
| Icono de GitHub, de [Feather](https://github.com/feathericons/feather) | Cole Bemis | MIT |

Los textos completos de esas licencias, con sus avisos de autoría, están en
[un fichero de texto](/legal/avisos.txt) que se genera al publicar el sitio a
partir de los propios paquetes. El sitio está hecho con
[Astro](https://astro.build/).
