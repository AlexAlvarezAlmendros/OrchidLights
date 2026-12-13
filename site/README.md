# La web de OrchidLights

Esta carpeta es la web pública del proyecto: la portada, las descargas, los
nueve tutoriales, dos páginas para quien busca algo concreto (luces para DJ y
QLC+), la calculadora de direcciones DMX, el manual de uso y las páginas
legales. Casi todo está en español y en inglés. Es un sitio estático hecho con
[Astro](https://astro.build), que se publica en Vercel en
[`https://www.orchidlights.org`](https://www.orchidlights.org).

No es parte de la mesa: el daemon y la interfaz de la aplicación están en
`server/` y `web/`. Lo que se construye aquí no viaja en ningún paquete.

## Verla en local

Hace falta **Node 22.23.4 o posterior**, que es lo que pide Astro 7, y pnpm.

```bash
cd site
pnpm install
pnpm dev          # http://localhost:4321/
```

`pnpm build` deja la web en `dist/`, y `pnpm preview` la sirve tal cual.
Después de construir, `node scripts/comprobar.mjs` recorre `dist/` y avisa de
cualquier enlace, imagen o ancla que no exista, y de lo que un buscador
leería mal (ver [Lo que leen los buscadores](#lo-que-leen-los-buscadores)).
El workflow lo ejecuta siempre.

## De dónde sale cada cosa

| Parte | Dónde se edita |
|---|---|
| Portada | `src/components/Portada.astro`: una sola pantalla, con el vídeo de fondo |
| Cómo funciona | `src/vistas/ComoFunciona.astro` y `src/components/Sala.astro` (la demo) |
| Tutoriales | `src/content/tutoriales/*.md` (español) y `src/content/tutorials/*.md` (inglés) |
| Luces para DJ | `src/vistas/LucesDj.astro` |
| OrchidLights y QLC+ | `src/vistas/QlcPlus.astro` |
| Calculadora DMX | `src/vistas/CalculadoraDmx.astro` |
| Manual | `docs/manual/*.md`, en la raíz del repositorio |
| Descargas | `src/vistas/PaginaDescargas.astro`; los archivos, de la última release de GitHub, leída al construir |
| Páginas legales | `src/content/legal/*.md`: aviso legal, privacidad y cookies, licencias y créditos |
| Estilos | `src/styles/global.css` (los tokens y las clases del sistema de diseño) y el `<style>` de cada componente |

**El manual no se copia: se lee de `docs/manual`.** Cada capítulo
`NN-nombre.md` se convierte en una página `/manual/NN-nombre/`. Un plugin de
Markdown (`src/lib/enlaces.mjs`) reescribe sus enlaces: los que van a otro
capítulo pasan a la página de ese capítulo, las imágenes a `/manual/img/` y el
resto a GitHub. Al arrancar, Astro copia a `public/` las capturas del manual,
el show de demostración y el logo; esas copias no se suben al repositorio.

**Los tutoriales son Markdown con una cabecera:**

```yaml
---
title: Conectar un controlador MIDI
description: Lo que tendrás al terminar, en una frase.
order: 4                      # su lugar en la lista
duration: 20 min
level: Intermedio             # Básico, Intermedio o Avanzado
manual: [03-patch, 05-consola]   # capítulos relacionados, por su nombre de archivo
cover: img/03-perfiles-entrada.png   # opcional: la imagen al compartirlo, del manual
seoTitle: Controlar luces DMX con un controlador MIDI   # opcional: el título en Google
---
```

Los tutoriales en inglés llevan la misma cabecera, con `level` en inglés
(`Beginner`, `Intermediate` o `Advanced`) y un campo más, `es`, con el nombre
del tutorial en español que traducen: es lo que une las dos páginas. El nombre
de archivo en inglés es el de la dirección (`midi-controller.md` sale en
`/en/tutorials/midi-controller/`), y la pareja de nombres está en
`TUTORIALES_EN`, en `src/lib/idioma.ts`.

**Las páginas legales son Markdown, como los tutoriales**, con `title`,
`description`, `order` y `updated` (la fecha en que cambió lo que dicen, como
`AAAA-MM-DD`). Se publican en `/legal/<nombre>/` y el pie las enlaza. Lo que
afirman se comprueba contra el sitio y el programa: si un día la web añade
analítica, cookies o algo incrustado de otro servicio, o el programa empieza a
conectarse a algo, la página de privacidad tiene que cambiar con ello.
`/legal/avisos.txt` lo genera `src/pages/legal/avisos.txt.ts` al construir: las
licencias completas de las fuentes, leídas de sus paquetes, y la del icono de
Feather.

**Las descargas no se escriben a mano.** Al construir, `src/lib/release.ts` pide
a la API de GitHub la última release y clasifica sus archivos por el nombre
(`.deb`, `.AppImage`, el motor, `.rpm`, `.exe`/`.msi`, `.dmg`, las sumas). El día
que una release traiga un instalador de Windows o de macOS, su tarjeta deja de
decir «Todavía no» sin tocar la web. Si la API no contesta, se usa
`src/lib/release-respaldo.json` y la página lo dice. Para renovar ese respaldo:

```bash
gh api repos/AlexAlvarezAlmendros/OrchidLights/releases/latest \
  --jq '{tag_name, name, html_url, published_at,
         assets: [.assets[] | {name, size, digest, browser_download_url}]}' \
  > src/lib/release-respaldo.json
```

## Dos idiomas

El español va en la raíz y el inglés debajo de `/en/`, con direcciones en
inglés (`/descargas/` y `/en/download/`), porque quien busca en inglés escribe
esas palabras. El inglés no es una traducción de compromiso: es donde está casi
toda la gente que busca un programa de luces DMX.

- **El idioma lo dice la dirección.** `idiomaDe()`, en `src/lib/idioma.ts`, lo
  saca de la ruta, y cada componente elige sus textos con él. Ahí están
  también las parejas de páginas (`PARES`) y las rutas de cada idioma
  (`RUTAS`): un enlace se escribe `url(RUTAS[idioma].descargas)`, nunca a mano.
- **Una página, dos rutas.** Lo que se ve está en `src/vistas/`, con los textos
  de los dos idiomas juntos; `src/pages/descargas.astro` y
  `src/pages/en/download.astro` solo la pintan. Así las dos versiones no se
  separan.
- **El manual y las páginas legales solo están en español.** Desde el inglés,
  cada enlace al manual lo dice («(in Spanish)»).
- **La aplicación está en inglés a medias** (Ajustes › Idioma). Las páginas en
  inglés lo dicen donde importa: en las preguntas de *How it works* y en un
  aviso en cada tutorial, porque las capturas son de la interfaz en español.

## Lo que leen los buscadores

Cada página lleva en su `<head>` lo que necesita un buscador, y casi todo sale
de `src/layouts/Base.astro`:

- **El título de la pestaña y el titular no son lo mismo.** `titulo` es lo que
  se ve; `tituloSeo`, si lo hay, es lo que sale en Google, escrito con las
  palabras que la gente busca (por ejemplo, «Software DMX gratis para Windows,
  Mac y Linux»). La página añade « · OrchidLights».
- **Canonical, `hreflang` y `og:locale`** se escriben solos a partir de
  `PARES`: cada página dice su dirección, la de su traducción y cuál es la de
  por defecto (la inglesa).
- **Datos estructurados (JSON-LD).** `src/lib/datos.ts` describe la
  organización, el sitio, la aplicación (gratis, con sus sistemas, su versión
  y sus capturas, sin valoraciones inventadas), las migas, los artículos y las
  preguntas frecuentes. Las preguntas que se pasan a `<Preguntas>` son las
  mismas que van a los datos: lo que dicen los datos es lo que se ve.
- **`sitemap.xml`** lo escribe `src/lib/mapa-del-sitio.mjs` al terminar de
  construir, leyendo las páginas ya hechas: su canonical, sus traducciones y su
  fecha (solo si la tiene de verdad). Una página con `noindex` no entra.
- **`robots.txt`** (`src/pages/robots.txt.ts`) lo deja todo abierto, también a
  los asistentes que buscan en la web.
- **`llms.txt`** (`src/pages/llms.txt.ts`) es la web en una página de Markdown
  para esos asistentes, escrita desde las mismas colecciones.
- **`comprobar.mjs` vigila todo esto**: que cada página indexable tenga título
  propio, descripción, un solo `h1`, un canonical que se nombre a sí misma,
  un JSON-LD que se pueda leer y unas traducciones que se nombren entre ellas
  (Google ignora un `hreflang` que la otra página no devuelve).

## Las estadísticas

Las estadísticas dicen qué páginas se leen, de dónde llega la gente y qué la
lleva a descargar o a abrir el manual. Se hacen con un **Umami propio**
(`analiticas.alexalvarez.dev`), sin cookies y sin guardar nada en el
navegador.

- `src/components/Analitica.astro` carga el script de Umami en todas las
  páginas, desde `Base.astro`. Umami cuenta solo las visitas, la procedencia
  (también las etiquetas `utm_*`), la velocidad de la página
  (`data-performance`) y el idioma de la página (`data-tag`, para filtrar el
  panel entero por idioma). `data-domains` deja fuera `pnpm dev`, `pnpm
  preview` y las previews de Vercel: solo cuenta el dominio de `SITE_URL`.
- `src/lib/analitica.ts` añade los eventos. Cada uno lleva `pagina` (dónde
  pasó) y, si es un clic, `zona` (en qué parte de la página: `cabecera`,
  `portada`, `pie`, `linux`, `indice`, `texto`…) y `texto` (lo que pone el
  enlace o el botón). La zona sale del `data-zona`, el `id` o el
  `aria-labelledby` más cercano, así que una sección nueva ya tiene nombre.

| Evento | Cuándo | Datos propios |
|---|---|---|
| `descarga` | Un archivo de una release de GitHub | `archivo`, `formato`, `sistema`, `arquitectura`, `version`, `principal` |
| `descarga-demo` | El show de demostración (`.qxw`) | `archivo` |
| `ir-a-descargas` | Un enlace a la página de descargas | `destino`, `sistema` (el `#` que puso la portada) |
| `ir-al-manual` | Un enlace al manual | `destino`, `capitulo` |
| `ir-a-tutorial` | Un enlace a un tutorial o a la lista | `destino`, `tutorial` |
| `ir-a-apoya` · `ir-a-herramienta` | Un enlace a Apoya o a la calculadora | `destino`, `via` · `herramienta` |
| `navegacion` | Cualquier otro enlace interno | `destino` |
| `ancla` | Un enlace a otra parte de la misma página | `seccion` |
| `cambio-idioma` | El enlace al otro idioma | `de`, `a`, `destino` |
| `apoyo-pago` | Stripe o GitHub Sponsors | `via` |
| `ir-a-github` | El repositorio (issues, README…) | `seccion`, `destino` |
| `enlace-externo` · `correo` | Cualquier otro sitio · un `mailto:` | `dominio`, `destino` |
| `desplegable` | Abrir o cerrar un `<details>` | `accion`, `texto`, `zona` |
| `demo-mesa` | La mesa de demostración de *Cómo funciona* | `accion` (`look`, `blackout`, `grand-master`), `valor` |
| `calculadora` | Un campo o un interruptor de la calculadora DMX | `campo`, `valor` |
| `boton` | Cualquier otro botón | `texto`, `zona` |
| `scroll` | Al pasar del 25, 50, 75 y 100 % de la página | `profundidad` |
| `seccion-vista` | Una sección o un `h2` del manual a la vista un segundo | `seccion` |
| `tiempo-activo` | A los 10, 30, 60, 120, 300 y 600 s con la página delante y alguien usándola | `segundos` |
| `copiar` | Copiar texto: de un bloque de código, la orden | `tipo`, `codigo` o `caracteres` |
| `clic-sin-accion` · `clics-repetidos` | Un clic en una imagen, tarjeta o titular que no lleva a nada · tres seguidos en el mismo sitio | `elemento`, `texto`, `zona` |
| `imprimir` | Imprimir la página | — |
| `error-404` | La página que no existe | `ruta`, `referente` |
| `error-js` · `recurso-fallido` | Un error de JavaScript · una imagen o un vídeo que no carga | `mensaje`, `fuente` · `elemento`, `recurso` |

Además, la visita lleva tres datos de sesión (`umami.identify`): `tactil`,
`tema-oscuro` y `menos-movimiento`.

**Nunca se manda texto que escriba el visitante.** El sitio no tiene campos de
texto, y si un día los tiene, se quedan fuera. Y lo que se mide está contado en
la [página de privacidad](src/content/legal/privacidad.md): un evento nuevo
cambia los dos sitios.

Los embudos (portada → descargas → `descarga`), los objetivos y los recorridos
no se programan aquí: se montan en el panel de Umami con estos eventos.

## El diseño

La web sigue el sistema de diseño de OrchidLights: una flor iluminada en una
sala a oscuras, que es la única luz y la única imagen. `src/styles/global.css`
lleva sus tokens con sus mismos nombres (`--ground`, `--ink`, `--orchid-text`,
`--space-1`…`--space-11`, `--radius-*`) y sus clases `.ol-*` tal cual: el
escenario, la flor, los botones, el vidrio, el pie y el nombre a sangre.

- **Dos temas.** Noche es la marca: la portada, las descargas, los tutoriales y
  el 404. Día es para leer: el manual y cada tutorial. Una página elige con
  `<Base tema="dia">`.
- **Tres letras, ninguna con serifa.** Inter para los titulares y el texto,
  Meie Script (escrita a mano) para las palabras en lila de los titulares, y
  JetBrains Mono para los datos técnicos. Los titulares van en Inter de peso
  medio y con las letras juntas; a esos tamaños Inter pasa sola a su corte de
  titular (el eje `opsz`), más fino y más ceñido. Meie Script va un 30 % más
  grande, porque sus minúsculas son pequeñas, y sin apretar, para que las
  letras enlacen. Una sigla en lila (QLC+, DMX) se queda en Inter: las
  mayúsculas de una letra de mano son adornos y en fila no se leen. Vienen de
  Fontsource, así que no se pide nada a otro dominio.
- **La flor es un solo SVG.** `FlorDefs.astro` define sus degradados y sus
  máscaras una vez por página; `<Flor />` la pinta, y `<Flor mono />` en un
  solo color.
- **Los titulares se escriben con `<Titular>`.** De cuatro a nueve palabras, sin
  punto, y como mucho un énfasis entre asteriscos
  (`texto="Prueba la mesa *sin instalar nada*"`), que sale en
  orquídea y en Meie Script. Entra palabra a palabra al cargar (`entrada="carga"`) o al aparecer
  en pantalla (lo normal). Con movimiento reducido no se anima nada.
- **Lo que el sistema no admite:** degradados lineales de color, tarjetas con
  una barra de color a la izquierda, iconos de adorno. Los iconos son de trazo de
  2 px en el color del texto (`Icono.astro`).

## La portada

La portada empieza con **una pantalla entera**, el hero. Detrás está el vídeo de
la orquídea, que solo avanza mientras el ratón se mueve por encima: cuanto más
rápido el gesto, más rápido el vídeo (de 0,6× a 1,6×), y al parar el ratón
frena en medio segundo hasta quedarse quieto. La velocidad del ratón se mide
en píxeles por segundo y se suaviza en el tiempo, porque los eventos llegan
desiguales y contarlos por fotograma hacía que la flor diera tirones. Encima, el titular y la descarga; en el centro, el pie
del sistema con los enlaces a las demás páginas, dos a cada lado de la flor y
pegados a ella (el hueco entre los dos pares es el 30 % del ancho del vídeo);
abajo, el nombre a sangre.

En el móvil, y en un móvil tumbado, la pantalla se apila en cuatro franjas: el
titular con la descarga, la flor, los enlaces y el nombre. La flor tiene su
franja para ella sola: la página mide el hueco que queda entre el aviso y los
enlaces y ajusta el vídeo para que la flor lo llene entera, sin pasar del ancho
de la pantalla. El logo y el lema del pie se apartan, porque el nombre está justo
debajo. Si un móvil es tan bajo que la flor no tendría sitio, la página deja
bajar un poco en lugar de cortar nada.
Arriba del todo no hay cabecera, porque el hero ya lleva los enlaces
(`<Base pantalla>`). La cabecera de las demás páginas está, pero escondida:
cuando al bajar los enlaces del hero pasan por debajo de donde iría, baja
deslizándose y se queda fija arriba, de cristal esmerilado sobre lo que pasa
por detrás y con una línea morada fina en el borde de abajo, más viva en el
centro; al volver arriba se va. Mientras está escondida no se puede tabular a
ella, y sin JavaScript no sale. El pie de las demás páginas va al final de
todo.

- El vídeo se coloca por la flor, no por sus bordes: el tallo un poco por
  debajo del centro de la pantalla, y la punta de la flor nunca por encima de
  la frase del producto (la página mide dónde acaba). En una pantalla baja,
  la flor baja lo que haga falta.
- La cámara está alejada: `--zoom` (0,72) encoge la escena alrededor del
  tallo, y los cuatro bordes del vídeo se funden con el negro de la página.
  A 1, el vídeo ocupa todo el ancho y las rocas llegan al borde de abajo.
- En una pantalla táctil, que no tiene cursor, el vídeo se reproduce solo.
- Con movimiento reducido se queda en su primer fotograma.
- Cuando el hero sale de la pantalla, el vídeo se para: ni el ratón ni la
  reproducción automática del móvil lo mueven hasta que se vuelve arriba.

**Debajo del hero** (`Resumen.astro`) está lo principal de la aplicación, con la
misma estética: fondo negro, titulares con una palabra en lila escrita a mano,
líneas finas y las pantallas de la propia aplicación, en movimiento e
iluminadas desde abajo, como la flor. Son seis bloques: qué es (con la consola y tres cifras), los
cuatro pasos de un show, tres funciones destacadas (el escenario 3D, el
piloto automático y el asistente), el móvil, las conexiones y un cierre con
la flor quieta debajo del botón de descarga. Cada bloque aparece al entrar en
pantalla y lleva a su tutorial; el detalle de todo está en `/como-funciona/`,
que conserva la demo de la sala y las preguntas. Los datos (la librería, la
licencia, las conexiones) son los mismos que dice esa página: si cambian, se
cambian en las dos.

El botón de descarga del cierre dice lo mismo que el del hero: el código de la
portada rotula todos los `[data-cta]` de la página según el sistema de quien
la visita. En Windows, Mac o Linux dice «Descarga para Windows», «para Mac» o
«para Linux» y lleva a la tarjeta de ese sistema en `/descargas/`; en un
sistema que no reconoce, en un móvil o sin JavaScript dice «Descargar» y lleva
a la página entera. Si la última release no trae instalador para ese sistema
(hoy, Windows y Mac), debajo del botón un aviso dice qué le sirve hoy; el día
que lo traiga, el aviso deja de salir solo, porque la portada lo mira al
construir. En un móvil el aviso explica que se instala en un ordenador.

**Las pantallas se mueven.** La consola del primer bloque es un vídeo; el
escenario 3D, el piloto, el asistente y los tres móviles son GIF. Todos están
grabados en una mesa de verdad (ver [Las capturas](#las-capturas)):

- **El vídeo de la consola** está en `public/video/consola*`, en los mismos tres
  formatos que el del hero y con su primer fotograma de póster. No se descarga
  hasta que va a verse (`preload="none"`), se reproduce mientras está en
  pantalla y se para al salir. Empieza y acaba en el mismo estado —el look, la
  posición y el fader—, así que da vueltas sin saltos.
- **Los GIF** están en `public/capturas/`, cada uno con una imagen quieta al lado
  (`.webp`, su primer fotograma). Se cargan al acercarse (`loading="lazy"`).
- **Con movimiento reducido** no se mueve nada: el vídeo se queda en su póster
  y cada GIF se cambia por su imagen quieta (un `<source>` con
  `prefers-reduced-motion` dentro de su `<picture>`). Sin JavaScript, el vídeo
  enseña su póster.

**El vídeo** está en `public/video/` en tres formatos —AV1, VP9 y H.264; el
navegador toma el primero que sabe reproducir— y con un póster, que es su
primer fotograma. Dos arreglos sobre el original:

- **A 48 fotogramas por segundo.** Al frenar, el vídeo pasa por velocidades
  lentas, y a 0,3× un vídeo de 24 fps enseña 7 imágenes por segundo: se veía a
  saltos. Interpolado a 48 fps, con un fotograma intermedio calculado por
  movimiento entre cada par, enseña el doble.
- **A 1920×1080.** El original mide 1280×720 y, estirado a lo ancho de una
  pantalla grande, se ve borroso. Se escala con lanczos y un enfoque adaptativo
  (`cas`).

Para cambiarlo por otro, sin la pista de sonido:

```bash
ffmpeg -i original.mp4 -an \
  -vf "minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" \
  -c:v libx264 -preset veryfast -crf 8 intermedio.mp4
F="zscale=w=1920:h=1080:filter=lanczos,cas=0.7,format=yuv420p"
ffmpeg -i intermedio.mp4 -an -vf "$F" -c:v libsvtav1 -crf 34 -preset 4 -g 48 \
  public/video/orquidea-av1.webm
ffmpeg -i intermedio.mp4 -an -vf "$F" -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1 -g 48 \
  public/video/orquidea.webm
ffmpeg -i intermedio.mp4 -an -vf "$F" -c:v libx264 -preset slow -crf 23 -g 48 \
  -movflags +faststart public/video/orquidea.mp4
ffmpeg -i original.mp4 -vf "$F" -frames:v 1 -c:v libwebp -quality 88 public/video/orquidea.webp
```

Si el original ya es de 1080p o más, sobra el `zscale` y el `cas`; si ya va a
48 fps o más, sobra el `minterpolate`.
Conviene que el último fotograma enlace con el primero, porque el vídeo da
vueltas sin parar.

## Publicarla

La web la publica **Vercel**, en el proyecto `orchidlights`, conectado a este
repositorio:

- **Cada push a `main`** que toque `site/`, `docs/manual/` o el logo sale
  publicado en `www.orchidlights.org`. Un push que no toca nada de eso no la
  construye.
- **Cada pull request** que toque la web tiene su vista previa, con una
  dirección propia que Vercel deja en el PR.
- **Cuando se publica una release**, el workflow `.github/workflows/site.yml`
  llama al *deploy hook* de Vercel para que las descargas apunten a ella. El
  hook va en el secreto `VERCEL_DEPLOY_HOOK` del repositorio; sin él, el
  workflow avisa y las descargas esperan al siguiente push.

El mismo workflow construye la web y comprueba los enlaces y el SEO en cada
pull request y en cada push a `main`: Vercel publica y el workflow vigila.

**Cómo la construye Vercel no está en un fichero, sino en el proyecto**
(*Settings → Build and Deployment*), porque tiene que valer también en las
ramas que no tienen `site/`: con `site/` como carpeta raíz, Vercel falla en
ellas antes de poder saltarse la construcción. El `vercel.json` de la raíz del
repositorio solo lleva dos redirecciones: `orchidlights.vercel.app` va a
`www.orchidlights.org` (308), para que Google no vea la misma web en dos
dominios, y una dirección sin la barra final va a la que la lleva
(`/luces-dj` → `/luces-dj/`), que es la que dice el canonical. Los archivos con
extensión (`/robots.txt`, `/sitemap.xml`) no se tocan. La regla del dominio
usa `/:path(.*)` y no `/:path*`: con la barra final activada, `/:path*` no
casa con las direcciones que acaban en `/`, y `orchidlights.vercel.app/en/`
seguía sirviendo la página en vez de redirigir. Para comprobarlo:

```bash
curl -sI https://orchidlights.vercel.app/en/ | grep -i -E "^(HTTP|location)"
```

El proyecto parte de la raíz del repositorio:

| Ajuste | Valor |
|---|---|
| Framework | Ninguno (*Other*) |
| Node | 24.x |
| Instalar | `npx --yes pnpm@10 --dir site install --frozen-lockfile` |
| Construir | `npx --yes pnpm@10 --dir site build` |
| Salida | `site/dist` |
| Saltarse la construcción | `test ! -d site \|\| git diff --quiet HEAD^ HEAD -- site docs/manual resources/icons/svg/orchidlights.svg` |
| Variables | `SITE_URL=https://www.orchidlights.org` y `BASE_PATH=/`, los mismos valores que trae la web por defecto |

La orden de saltarse la construcción sale con 0, y Vercel no construye, cuando
la rama no tiene `site/` o cuando el último commit no toca la web, el manual
ni el logo. La web copia además dos iconos de la aplicación
(`desktop/src-tauri/icons/icon.png` y `128x128@2x.png`, para el logo de los
datos estructurados y el icono de iOS), y la orden no los mira: un commit que
solo cambie esos iconos o el `vercel.json` no se publica hasta el siguiente que
toque `site/`. Para que se publique, añade `desktop/src-tauri/icons
vercel.json` al final de la orden, en el proyecto. El pnpm va con su versión porque en la raíz no hay
`pnpm-lock.yaml` del que Vercel la deduzca, y el pnpm que pone por su cuenta
no lee el de `site/`.

Para publicar a mano, con la CLI de Vercel y desde la raíz del repositorio:

```bash
vercel link --project orchidlights
vercel pull --yes --environment=production
vercel build --prod
vercel deploy --prebuilt --prod
```

**El dominio.** `www.orchidlights.org` es el principal, y `orchidlights.org`
redirige a él. Está registrado en GoDaddy, pero sus DNS los lleva Cloudflare
(en GoDaddy, los servidores de nombres son los de Cloudflare), porque
Cloudflare es quien reenvía el correo:

| Tipo | Nombre | Contenido | Para qué |
|---|---|---|---|
| A | `orchidlights.org` | `76.76.21.21` | Vercel |
| CNAME | `www` | `cname.vercel-dns.com` | Vercel |
| MX y TXT | `orchidlights.org` | los que pone Email Routing | El correo |

Los dos de Vercel van **sin el proxy de Cloudflare** (la nube gris, *DNS
only*): el certificado y la caché los pone Vercel, y con el proxy encima los
dos se pisan.

**El correo.** `contacto@orchidlights.org` no es un buzón: el *Email Routing*
de Cloudflare reenvía lo que llega al correo del titular. Se cambia en
Cloudflare, en *Email → Email Routing*.

Dos variables cambian dónde se sirve la web:

| Variable | Para qué | Por defecto |
|---|---|---|
| `SITE_URL` | El dominio, para los enlaces absolutos y la imagen al compartir | `https://www.orchidlights.org` |
| `BASE_PATH` | La carpeta bajo el dominio | `/` |

## Las capturas

Las imágenes de la portada no están hechas a mano: salen de tres guiones.

**`capturas/portada.mjs`** saca de una mesa de verdad el móvil y las
miniaturas de los pasos, sin llamadas numeradas, y las deja en
`src/assets/capturas/`. Necesita una mesa de pruebas con el show de
demostración en el puerto 19998, arrancada como explica
[`docs/manual/capturas/README.md`](../docs/manual/capturas/README.md):

```bash
CHROME=/usr/bin/google-chrome node capturas/portada.mjs
```

**`capturas/animadas.mjs`** graba lo que se mueve: el vídeo de la consola y los
seis GIF. Maneja la aplicación mientras Chrome la filma (con el *screencast*
de DevTools, que manda un fotograma cada vez que la página se repinta), y
dibuja en la página una flecha de ratón, o en los móviles el anillo de un dedo,
para que cada cambio tenga una mano detrás. Después ffmpeg monta cada película:

- **Los GIF**, con una paleta calculada sobre lo que cambia y redibujando solo
  el rectángulo que cambia en cada fotograma, que es lo que deja una grabación
  de pantalla en unos cientos de KB. A 15 fotogramas por segundo. Los dos del
  escenario 3D (el destacado y el móvil de Montaje) cambian casi toda la imagen
  en cada fotograma y pesan unos 2,5 MB aun con 12 fotogramas por segundo y
  192 colores.
- **El vídeo**, en AV1, VP9 y H.264, a 1920×1080 y 30 fotogramas por segundo.

**El show del 3D se monta para la película.** Los looks del show de
demostración están hechos para leerse de uno en uno y, grabados, dejan medio
rig quieto. Para los dos GIF del escenario, el guion crea en la mesa un show
con el rig de la demostración: los washes trazando un círculo y cambiando de
color, los spots dibujando un ocho, los PAR de delante pasándose los colores a
lo largo de la fila y los de detrás en sentido contrario, al doble de
velocidad. Cada periodo divide ocho segundos, así que la película de ocho
segundos da vueltas sin saltos. Lo crea todo dentro de un lote de deshacer, y
un solo *deshacer* lo quita al terminar. Dos cosas que se ven en el 3D y no
son del guion:

- **Los spots van en blanco.** Su color es una rueda, y el 3D (`colourOf`, en
  `web/src/plan.tsx`) solo lee la mezcla RGB o CMY.
- **Los washes tiran el haz hacia arriba.** Están colgados (`rotationX: 180`)
  y el 3D los dibuja apuntando al techo con cualquier tilt. Además, un EFX que
  mezcla los MAC Aura con los MH-X25 solo mueve los MH-X25, así que el guion
  hace un EFX para cada tipo.

Usa la misma mesa de pruebas, y para el asistente, la llave maestra y el
proveedor falso de las pruebas (`server/test/ai-fake-provider.py`), igual que
las capturas del manual. El proveedor falso contesta cada turno al instante;
el guion retiene cada petición un segundo para que la conversación aparezca a
ritmo de modelo y no toda de golpe.

```bash
export TOKEN=$(cat "$TMP/home/.orchidlights/api-token")
CHROME=/usr/bin/google-chrome node capturas/animadas.mjs              # todas
CHROME=/usr/bin/google-chrome node capturas/animadas.mjs escenario    # solo una
```

Necesita ffmpeg con `libsvtav1`, `libvpx-vp9`, `libx264` y `libwebp`, y **pide
la tarjeta gráfica de la máquina** (Vulkan): con SwiftShader, el render por
software que usan las capturas quietas, el escenario 3D dibuja nueve
fotogramas por segundo y la grabación sale a saltos. Donde no hay Vulkan,
Chrome vuelve a SwiftShader solo.

**`capturas/compartir.mjs`** saca la imagen que enseña un enlace a la web
cuando se comparte (`public/capturas/compartir.png`, de 1200×630). Es la
portada tal cual, con el vídeo en su póster, así que se ejecuta después de
`pnpm build`:

```bash
CHROME=/usr/bin/google-chrome node capturas/compartir.mjs
```

Sin `CHROME` usan el Chromium de Playwright (`npx playwright-core install
chromium`).
