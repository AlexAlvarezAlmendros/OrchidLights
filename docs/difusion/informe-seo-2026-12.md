# SEO y descubribilidad de OrchidLights · diciembre de 2026

Este informe recoge qué busca la gente que podría usar OrchidLights, qué se ha
cambiado en la web para que lo encuentre, y qué queda por hacer fuera del
código. El objetivo es un crecimiento de usuarios constante y orgánico: que
cada mes llegue más gente desde buscadores, asistentes de IA, directorios y
vídeos, sin depender de lanzamientos puntuales.

**Punto de partida (6 de diciembre de 2026):** 25 descargas entre las tres
releases (6 de la v0.1.0, 13 de la v0.2.0 y 6 de la v0.3.0), 2 estrellas en
GitHub, la web solo en español y sin sitemap.

## Resumen

1. **Casi toda la demanda está en inglés.** Lo que se busca en español es
   cercano a cero en España y en México. La versión en inglés de la web es,
   con diferencia, lo que más alcance añade.
2. **La web ya está preparada:**
   - versión en inglés en `/en/`, con los nueve tutoriales traducidos
   - dos páginas para búsquedas concretas: luces para DJ y QLC+
   - una herramienta gratuita: la calculadora de direcciones DMX
   - sitemap, robots, datos estructurados y comprobaciones en el CI
3. **Lo que más mueve la aguja ahora está fuera del código.** Hay que dar de
   alta la web en Google y Bing, arreglar la ficha de GitHub, aparecer en los
   directorios que ya listan QLC+ y grabar vídeos. Está en
   [Lo que tienes que hacer tú](#lo-que-tienes-que-hacer-tú), por orden.
4. **El cuello de botella es la interfaz en inglés.** La web ya habla inglés,
   pero la aplicación no del todo. Hasta que lo haga, los lanzamientos grandes
   (Hacker News, Reddit en inglés) gastan una oportunidad que no se repite.

## Lo que dicen los datos

### Cómo se leen estos números

Google Trends no da búsquedas absolutas. Da un índice de 0 a 100 relativo a lo
más buscado **dentro de cada comparación**, así que solo se pueden comparar
términos que se consultaron juntos. «Primer año → último año» es la media del
índice en el primer y en el último año de un periodo de cinco años
(diciembre de 2021 a diciembre de 2026), en todo el mundo salvo que se diga
otro país. Los datos se sacaron el 6 de diciembre de 2026.

### Lo que se busca, y si crece

| Término | Índice medio | Primer año → último año | Lectura |
|---|---|---|---|
| dmx controller | 51 | 42,9 → 60,7 | El término principal: lo usa quien busca aparato y quien busca programa |
| dmx software | 17 | 13,4 → 22 | Crece un 60 % en cinco años |
| dmx app | 24 | 10,9 → 49,8 | Se multiplica por 4,6: la gente quiere manejar las luces desde el móvil |
| free dmx software | 4 | 2,3 → 7 | Se triplica |
| dmx lighting software | 5 | 2,3 → 10,5 | Se multiplica por 4,5 |
| lighting control software | 8 | 3,6 → 19,1 | **No sirve**: sus búsquedas relacionadas son de iluminación RGB de PC (ASUS, MSI, Corsair, OpenRGB) y de edificios |

En otra comparación, con «dmx software» como referencia (media 47, de 37,6 a
61,3): «dmx software mac» 1, «dmx software windows» 0, «dmx software linux» 0,
«best dmx software» 2. Nadie busca por sistema operativo; se busca el programa.

### Qué crece alrededor

| Término | Primer año → último año | Qué significa para OrchidLights |
|---|---|---|
| sound to light | 27,1 → 56 | La función del piloto automático, con el nombre que usa la gente |
| moving head | 26,3 → 56,4 | Las cabezas móviles son el foco que más interesa |
| wireless dmx | 8,5 → 31,6 | Manejar sin cables: el móvil y la tableta |
| dmx bluetooth / dmx wifi / dmx ipad | 0,3 → 7,8 / 2,1 → 6,3 / 1,3 → 4,2 | Lo mismo, en pequeño |
| dmx address | 2,5 → 27,4 | Se multiplica por 11: la gente no sabe direccionar sus focos |
| dmx chart | 4,1 → 23,1 | La tabla de direcciones e interruptores DIP |
| dmx calculator | 1,5 → 9,8 | La calculadora |
| ai lighting | 0,1 → 36,4 | Interés general por la IA; poco específico de DMX |
| wedding lighting (EE. UU.) | 8,6 → 30,8 | Bodas: el público natural del piloto automático |
| church lighting (EE. UU.) | 6,6 → 17 | Iglesias con voluntarios: necesitan algo fácil |

### Competidores, en una misma comparación

| Término | Índice medio | Primer año → último año |
|---|---|---|
| QLC+ (el tema de Google, no la palabra) | 34 | 14,6 → 60,6 |
| SoundSwitch | 36 | 24,2 → 50,9 |
| dmx software | 35 | 28,5 → 46,7 |
| Lightkey | 19 | 13,1 → 24,5 |
| FreeStyler DMX | 15 | 14,8 → 14 |

- **QLC+ se ha multiplicado por cuatro** en cinco años: ×29 en Estados Unidos
  (1,3 → 38,3) y ×12 en Alemania (2 → 24,5). Quien busca QLC+ ya sabe qué es un
  programa DMX libre: es el público más cercano.
- **SoundSwitch crece** (+300 % en las búsquedas relacionadas con «dmx
  software» y con «dmx controller»), y en «dmx controller» aparece Wolfmix como
  búsqueda en explosión. Los DJ buscan luces automáticas.
- **FreeStyler está estancado.** Es gratis, pero solo para Windows y antiguo;
  su gente busca algo que lo sustituya.
- Otras referencias: ChamSys 62 (45,2 → 74,8), Daslight 35, Onyx 13
  (6,8 → 34,1), Art-Net 41, sACN 34, «usb dmx» 26, ENTTEC 20.

Dos términos que **no se pueden medir bien**: «qlc plus» y «qlc+» (Google
quita el «+» y los mezcla con un disco SSD, el Crucial P3 Plus), por eso se
usó el tema de Google para QLC+. Y «freestyler» en español: en México sube de
23 a 56,7, pero la palabra es ambigua (también es una canción y un estilo).

### Dónde se busca

- **Por país, «dmx»:** Estados Unidos 44, Alemania 34, Reino Unido 26,
  Francia 26, México 22, España 19, Italia 15, Argentina 14, Brasil 13.
- **«dmx software»:** lo que más pesa es Países Bajos, Alemania, Bélgica y
  Austria, que buscan en inglés.
- **En español:** «software dmx» y «programa dmx» están en 0 o 1 en España y en
  México. Lo que sí se busca es «mesa de luces» (25 en España) y «focos led».

**Conclusión:** la web tiene que estar en inglés para crecer. El español sigue
siendo útil para la comunidad propia y porque apenas hay competencia: no
existe ningún tutorial de QLC+ en español, por ejemplo.

### Quién ocupa hoy los primeros resultados

Esta parte sale de una búsqueda web desde Estados Unidos, no de Google en
directo, así que el orden es aproximado.

- **«free dmx software»:** listas hechas con IA o de afiliados (gitnux, zipdo,
  wifitalents, worldmetrics). Todas ponen QLC+ como opción gratuita, y gitnux
  tiene un formulario para pedir que te incluyan.
- **«dmx software linux»:** resultados flojos (drivers, una demo comercial, la
  wiki de Open Lighting). Es fácil de ganar.
- **«dmx controller app» / «control dmx lights from phone»:** solo aplicaciones
  de la App Store. **Ningún programa que funcione en el navegador sale ahí.**
  «Sin instalar nada en el móvil» es un ángulo que no tiene nadie.
- **«sound to light dmx software»:** ENTTEC EMU, artículos sobre SoundSwitch y
  foros de VirtualDJ. En esos foros, un DJ de bodas llama a SoundSwitch «too
  strobey and random» (demasiado estrobo y aleatorio).
- **«qlc+ alternative»:** AlternativeTo, con alternativas de 1 a 3 «me gusta»
  cada una. Muy poca competencia.
- **En español:** casi todo son tiendas (Thomann, Sonovente) y la App Store; no
  hay ni una guía editorial de software DMX gratis.

## Cómo funciona hoy el SEO

Lo que importa en diciembre de 2026, contrastado con las fuentes oficiales
cuando las hay:

- **Para Google, optimizar para la IA «sigue siendo SEO».** Su guía de mayo de
  2026 dice que AI Overviews y AI Mode eligen páginas con el ranking normal, y
  que no hacen falta llms.txt, copias en Markdown ni marcado especial. Lo que
  sí hace falta es que la página se pueda indexar y mostrar con fragmento
  ([guía de Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)).
- **Cada asistente busca en un índice distinto.**
  - Gemini y AI Overviews usan Google.
  - Copilot usa Bing.
  - Perplexity tiene el suyo.
  - Claude, según terceros, usa Brave.
  - ChatGPT tiene uno propio y varios proveedores más.

  Por eso hay que estar dado de alta en Google **y** en Bing.
- **Las menciones pesan más que los enlaces para la IA.** En el estudio de
  Ahrefs, la visibilidad en asistentes se correlaciona 0,66–0,71 con las
  menciones de la marca en la web y 0,74 con las menciones en YouTube, frente
  a 0,22 de los enlaces. Es correlación, no causa, pero apunta a directorios,
  listas y vídeos.
- **Las listas de «los mejores» son el 43,8 % de lo que cita ChatGPT** (Ahrefs).
  Estar en esas listas importa más que tener una propia.
- **Lo que ya no da nada visible en Google:** los resultados enriquecidos de
  preguntas frecuentes (FAQ) desaparecieron el 7 de mayo de 2026, y los de
  HowTo antes. La web sigue marcando sus preguntas, porque no cuesta nada y
  otros buscadores las leen, pero no hay que esperar estrellas ni desplegables.
- **El resultado enriquecido de aplicación** pide valoraciones o reseñas
  reales. Sin ellas no sale, y no se pueden inventar; la web no las pone.
- **llms.txt:** el 97 % de 137.000 sitios no recibió ni una petición a ese
  archivo. Se ha añadido porque no cuesta nada, sin esperar nada de él.
- **Core Web Vitals** siguen igual (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1). Una
  web estática de Astro los pasa casi sola.

## Qué ha cambiado en la web

Todo está en el pull request de la rama `worktree-seo-descubribilidad`. Los
detalles técnicos están en [`site/README.md`](../../site/README.md), en las
secciones «Dos idiomas» y «Lo que leen los buscadores».

### Inglés

- **Páginas en inglés:** portada, cómo funciona, descargas, los nueve
  tutoriales, el índice de tutoriales y las tres páginas nuevas, todo en
  `/en/`.
- **Direcciones en inglés:** por ejemplo, `/en/download/` y
  `/en/tutorials/control-from-phone/`.
- **Selector de idioma** en la cabecera y en el pie.
- **Avisos sobre la interfaz:** las páginas en inglés dicen que la aplicación
  solo está traducida en parte. Lo dicen las preguntas de *How it works* y un
  aviso en cada tutorial, porque las capturas son de la interfaz en español.

### Páginas para búsquedas concretas

| Página | Para quién | Términos |
|---|---|---|
| `/en/dj-lighting/` · `/luces-dj/` | DJ, bodas, fiestas | sound to light, DJ lighting, automatic lights, SoundSwitch |
| `/en/qlc-plus/` · `/qlcplus/` | Usuarios de QLC+ | QLC+ alternative, open .qxw |
| `/en/tools/dmx-address-calculator/` · `/herramientas/calculadora-dmx/` | Cualquiera que monte focos | dmx address, dip switch calculator, dmx chart |

- **Luces para DJ:**
  - Explica qué hace el piloto y qué no hace nunca solo: sin regla no hay
    estrobo.
  - Explica cómo se toma el control a mano.
  - Se compara con SoundSwitch y con los aparatos tipo Wolfmix diciendo qué
    son, sin precios, que cambian.
- **QLC+:**
  - Dice qué es igual y qué añade OrchidLights.
  - Dice cuándo conviene seguir con QLC+: en Raspberry Pi, en un Mac con
    Intel, para hacer perfiles de focos o para tener la interfaz en otro
    idioma.
  - Dice qué se pierde si se guarda desde QLC+.
  - Da las gracias al proyecto y aclara que no está afiliado.
- **Calculadora:**
  - Pasa de la dirección a los interruptores DIP y al revés.
  - Tiene los 10 interruptores y la casilla «todo en OFF es la dirección 1»,
    igual que la calculadora del Patch de la aplicación.
  - Reparte las direcciones de varios focos.
  - Trae la tabla de las 512 direcciones en HTML, que funciona sin
    JavaScript y se puede imprimir.

### Lo que leen los buscadores

- **Títulos:** cada página tiene un título para Google escrito con las
  palabras que se buscan, distinto del titular que se ve. Por ejemplo, la
  portada sale como «Free DMX software for Windows, Mac and Linux».
- **Traducciones:** canonical, `hreflang` (es, en y x-default) y `og:locale`
  en cada página.
- **Datos estructurados:** organización, sitio, aplicación (gratis, con
  sistemas, versión y capturas), migas, artículos y preguntas.
- **Archivos para buscadores:**
  - `sitemap.xml`, con las traducciones de cada página.
  - `robots.txt`, abierto a todos los buscadores y asistentes.
  - `llms.txt`.
- **Iconos:** el logo y el icono de iOS, copiados de la aplicación.
- **`vercel.json`:** dos redirecciones.
  - `orchidlights.vercel.app` va a `www.orchidlights.org`, para que no haya
    dos copias de la web.
  - Una dirección sin barra final va a la que la lleva, por ejemplo
    `/luces-dj` → `/luces-dj/`.
- **`scripts/comprobar.mjs` comprueba en el CI que cada página indexable:**
  - tiene título propio y descripción
  - tiene un solo `h1`
  - tiene un canonical que la nombra a ella misma
  - tiene un JSON-LD válido
  - y sus traducciones se nombran entre sí.

  Hoy: 51 páginas, 50 indexables, sin fallos.

## Lo que tienes que hacer tú

Por orden de impacto y de esfuerzo. Nada de esto se ha hecho, porque cambia
cuentas o perfiles públicos.

### 1. Al aceptar el pull request

- **Comprobar las redirecciones:**

  ```bash
  curl -sI https://orchidlights.vercel.app/en/ | grep -i -E "^(HTTP|location)"
  curl -sI https://www.orchidlights.org/luces-dj | grep -i -E "^(HTTP|location)"
  ```

  Las dos tienen que contestar 308, a `https://www.orchidlights.org/en/` y a
  `/luces-dj/`.
- **En Vercel**, en *Settings → Build and Deployment*, añadir al final de la
  orden de saltarse la construcción: `desktop/src-tauri/icons vercel.json`.
  Así un cambio que solo toque los iconos o las redirecciones también se
  publica.

### 2. Google Search Console (30 minutos)

1. Crear una propiedad de **dominio** para `orchidlights.org`. Se verifica con
   un registro TXT en Cloudflare.
2. En *Sitemaps*, enviar `https://www.orchidlights.org/sitemap.xml`.
3. En *Inspección de URLs*, pedir la indexación de `/en/`, `/`,
   `/en/download/`, `/en/dj-lighting/`, `/en/qlc-plus/` y
   `/en/tools/dmx-address-calculator/`.
4. Durante las semanas siguientes, mirar en *Páginas* si sale «Google eligió
   una canónica distinta»: sería que algo de las traducciones no cuadra.

### 3. Bing Webmaster Tools (10 minutos)

Importar la propiedad desde Search Console, que trae el sitemap. Bing es el
índice de Copilot, y su informe *AI Performance* dice cuántas veces cita
Copilot la web.

IndexNow, que avisa a Bing al instante de cada cambio, no se ha montado: hace
falta un archivo de clave y una llamada en cada despliegue. Para una web que
cambia poco, el sitemap basta. Si un día se quiere, se hace con un workflow
que salte con el `deployment_status` de Vercel.

### 4. La ficha de GitHub (5 minutos)

GitHub es la segunda página de aterrizaje: sale en Google y es lo primero que
mira un desarrollador. Hoy tiene la web antigua (`orchidlights.vercel.app`),
la descripción solo en español y ninguna imagen al compartir.

```bash
gh repo edit AlexAlvarezAlmendros/OrchidLights \
  --homepage https://www.orchidlights.org \
  --description "Free DMX lighting control software for Windows, macOS and Linux that runs on any screen, phones included. A QLC+ fork with a 3D stage, sound-to-light autopilot and AI assistant." \
  --add-topic dmx-controller,dj-lighting,sound-to-light,moving-heads,midi
```

Eso deja 20 temas, el máximo. Después, en *Settings → Social preview*, subir
una imagen de 1280 × 640. Sirve `site/public/capturas/compartir.png`, la misma
que usa la web al compartir.

Más adelante: un `README.en.md`, o una primera sección en inglés en el README,
con un GIF y el enlace de descarga.

### 5. Directorios y listas (una tarde)

Son los sitios donde ya mira quien está eligiendo programa. Por orden:

| Dónde | Qué hacer | Por qué |
|---|---|---|
| [AlternativeTo](https://alternativeto.net/software/qlc-/) | Dar de alta OrchidLights y marcarlo como alternativa a QLC+, FreeStyler, Lightkey, SoundSwitch, DMXControl y MagicQ | Las alternativas a QLC+ tienen de 1 a 3 «me gusta»: con pocos votos se sube arriba |
| [Lista de software de ENTTEC](https://support.enttec.com/support/solutions/articles/101000394255) | Escribir a su soporte para que lo añadan | Es donde mira quien acaba de comprar un adaptador USB a DMX |
| [Formulario de gitnux](https://gitnux.org/best/dmx-lighting-software/) | Pedir la inclusión («Apply for a Listing») | Sale arriba en «best DMX software», y los asistentes citan estas listas |
| [awesome-audiovisual](https://github.com/stingalleman/awesome-audiovisual) | Un pull request a su sección Lighting Software | Lista de referencia en GitHub |
| [Wiki de Open Lighting](https://wiki.openlighting.org/) | Una página para OrchidLights, como las de QLC+ y FreeStyler | Sale en los resultados de Linux |
| [Softpedia](https://www.softpedia.com/downloadTag/DMX) | Enviar el programa para Windows y Mac | Sale en «dmx software windows» |
| Flathub | Publicar el paquete | No se encontró ninguna mesa DMX en Flathub, ni QLC+; sale en GNOME Software y KDE Discover |
| winget y Homebrew | Publicar los manifiestos | Comodidad para quien ya conoce el nombre. Homebrew pide un mínimo de popularidad (unas 75 estrellas, por comprobar) |

### 6. Vídeos (lo que más correlaciona con salir en los asistentes)

YouTube es el dominio más citado en AI Overviews y AI Mode, y el 69 % de los
vídeos largos citados tienen menos de 10.000 visitas: un canal pequeño cuenta.
Cuatro vídeos cortos, en inglés y en español, con las palabras que se buscan
en el título:

1. *Control DMX lights from your phone, no app needed* (el móvil, en 2 minutos).
2. *Sound to light DMX: lights that follow the music* (el piloto en una fiesta).
3. *Open your QLC+ show in OrchidLights* (de QLC+ a la tableta).
4. *DMX address and DIP switches explained* (la calculadora). Es útil aunque
   no se use OrchidLights, y por eso se comparte.

Cada vídeo, incrustado en su página (tutorial o página de aterrizaje).

### 7. Comunidades (con calma y siguiendo sus normas)

Contestar preguntas que ya existen funciona mejor que anunciar. Sitios donde
se hacen justo estas preguntas:

- **Foros de VirtualDJ:** el hilo de alternativas a SoundSwitch y los del foro
  en español sobre DMX y OS2L.
- **Foro de QLC+:** las preguntas sobre manejarlo desde el iPad. Aquí, con
  mucho respeto: es su casa.
- **Reddit:** r/lightingdesign, r/techtheatre, r/DJs, r/mobileDJ y
  r/churchtech, cada uno con sus normas sobre autopromoción.
- **Otros foros:** Blue Room, ControlBooth y el foro de DJ TechTools.

**Show HN y Reddit en inglés, cuando la interfaz esté en inglés.** Un Show HN
da unas 1,4 estrellas por voto y el 92 % llega en 48 horas: es un pico, no
crecimiento. Merece la pena hacerlo una vez y bien, con el programa
entendible para quien no lee español.

## El cuello de botella: la interfaz en inglés

La web ya convence en inglés, pero quien descarga se encuentra un programa en
español con partes en inglés. Hay pantallas que no pasan por `t()` aunque sus
claves ya estén traducidas en `web/src/i18n.ts`:

- `web/src/proyecto.tsx`: el menú del proyecto
- `web/src/App.tsx`: los botones Guardar y Editar
- `web/src/setup.tsx`: los campos Modelo y Nombre
- `web/src/piloto.tsx`: el botón Listo
- `web/src/plan.tsx`: la pestaña Escenario
- el editor de la consola: el botón Quitar

Son arreglos pequeños, y lo siguiente que más alcance da después de esta
web. Con la interfaz en inglés se pueden quitar los avisos de las páginas en
inglés y lanzar en Hacker News y Reddit.

## Lo que no se ha hecho, y por qué

- **Una página por cada foco de la librería** (1.700 páginas). Google lo puede
  tratar como contenido a escala sin valor (*scaled content abuse*) si cada
  página no aporta algo propio. No compensa el riesgo.
- **Una lista propia de «los mejores programas DMX».** Las listas pesan, pero
  una lista en la que gana quien la escribe convence poco. Mejor estar en las
  de otros.
- **Analítica en la web.** La página de privacidad dice que no hay. Search
  Console, Bing y los contadores de descargas de GitHub bastan para medir. Si
  se quiere más, Vercel Web Analytics no usa cookies, pero habría que
  cambiar la página de privacidad.
- **IndexNow.** Ver el punto 3 de lo que tienes que hacer tú.
- **Más páginas de aterrizaje** (Linux, alternativa a FreeStyler…). Quedan
  como ideas, en la lista de abajo.

## Próximas páginas que darían alcance

Por orden, según los datos de arriba:

1. **DMX software for Linux:** los resultados de Google son flojos.
2. **Control DMX from your phone or tablet:** como página de aterrizaje y no
   solo como tutorial, porque nadie más ocupa ese hueco.
3. **Guías por adaptador:**
   - ENTTEC Open DMX y DMX USB Pro
   - nodos Art-Net
   - sACN

   Quien acaba de comprar el aparato busca justo eso.
4. **Automatic wedding uplighting:** en Estados Unidos, «wedding lighting» se
   ha multiplicado por 3,6.
5. **Alternativa a FreeStyler para Mac y Linux**, en inglés y en español.
6. **Church lighting for volunteers.**

## Cómo medir

Una vez al mes, comparando con el mes anterior y no con los vaivenes de cada
actualización de Google:

- **Search Console:**
  - consultas e impresiones de las páginas en inglés
  - el informe de rendimiento en IA generativa
  - páginas indexadas frente a enviadas
- **Bing Webmaster Tools:** clics y el informe *AI Performance* (citas en
  Copilot).
- **Descargas por release:**

  ```bash
  gh api repos/AlexAlvarezAlmendros/OrchidLights/releases \
    --jq '.[] | {tag: .tag_name, descargas: ([.assets[].download_count] | add)}'
  ```

- **Estrellas de GitHub, y altas en AlternativeTo y Flathub.**

Para separar qué canal funciona, conviene hacer los cambios por tandas: un mes
los directorios, otro los vídeos.

## Fuentes

- Google Trends, consultas del 6 de diciembre de 2026, periodo de cinco años.
- [Google: optimización para funciones de IA](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: versiones localizadas y hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google: resultados enriquecidos admitidos](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)
- [Google: políticas contra el spam](https://developers.google.com/search/docs/essentials/spam-policies)
- [Vercel: contenido duplicado en las direcciones vercel.app](https://examples.vercel.com/guides/avoiding-duplicate-content-with-vercel-app-urls)
- [Bing: AI Performance en Webmaster Tools](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview)
- [Ahrefs: visibilidad en IA y menciones de marca](https://ahrefs.com/blog/ai-brand-visibility-correlations)
- [Ahrefs: las listas de «los mejores» en las citas de ChatGPT](https://ahrefs.com/blog/best-lists-research/)
- [Ahrefs: estudio de llms.txt](https://ahrefs.com/blog/llmstxt-study/)
- [Profound: YouTube en AI Overviews y AI Mode](https://www.tryprofound.com/blog/youtube-is-the-most-cited-domain-in-google-ai-overviews-and-ai-mode)
- [Show HN en cifras](https://danfking.github.io/blog/2026/04/23/show-hn-by-the-numbers/)
- [Flathub: resumen de 2025](https://flathub.org/year-in-review/2025)
