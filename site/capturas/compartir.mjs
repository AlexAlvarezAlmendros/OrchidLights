// The picture a link to the site shows when it is shared (og:image): the
// home page's hero, at 1200x630. Build first, then:
//
//   node capturas/compartir.mjs
//
//   CHROME     a Chromium binary (default: Playwright's own)
//   BASE_PATH  the same one the site was built with (default /OrchidLights)
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const aqui = dirname(fileURLToPath(import.meta.url))
const DIST = join(aqui, '..', 'dist')
const SALIDA = join(aqui, '..', 'public', 'capturas')
const BASE = (process.env.BASE_PATH ?? '/OrchidLights').replace(/\/$/, '')
const TIPOS = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

if (!existsSync(DIST)) {
  console.error('No hay dist/: ejecuta antes pnpm build.')
  process.exit(1)
}

// A tiny static server that serves dist/ under the base path, as Pages does.
const servidor = createServer((peticion, respuesta) => {
  let ruta = decodeURIComponent(new URL(peticion.url, 'http://x').pathname)
  if (!ruta.startsWith(BASE)) return respuesta.writeHead(404).end()
  ruta = ruta.slice(BASE.length) || '/'
  let archivo = join(DIST, ruta)
  if (existsSync(archivo) && statSync(archivo).isDirectory()) archivo = join(archivo, 'index.html')
  if (!existsSync(archivo)) return respuesta.writeHead(404).end()
  respuesta.writeHead(200, { 'content-type': TIPOS[extname(archivo)] ?? 'application/octet-stream' })
  respuesta.end(readFileSync(archivo))
})
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo))
const { port } = servidor.address()

// Reduced motion shows every word at once and the flower already open, so the
// card comes out the same every time.
const navegador = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const pagina = await navegador.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
  locale: 'es-ES',
  reducedMotion: 'reduce',
})
await pagina.goto(`http://127.0.0.1:${port}${BASE}/`, { waitUntil: 'networkidle' })
// The card is the hero alone: the lockup, the headline, the product sentence
// and the flower. No header and nothing to click.
await pagina.addStyleTag({
  content: `
    header, .skip, .salto, .portada .acciones, .portada .ficha, .portada .aviso,
    .cursor-anillo, .cursor-pildora { display: none !important }
    .portada { --ol-bloom: 33% !important; min-height: 630px !important; height: 630px; margin-top: 0 !important; padding-top: 56px !important }
    .portada .ol-bloom__flower { top: 82% !important }
    .portada::after { display: none }
    .lockup-tarjeta { justify-content: center; margin: 0 0 28px; font-size: 1.5rem }
  `,
})
await pagina.evaluate(() => {
  const marca = document.querySelector('header .ol-lockup')?.cloneNode(true)
  if (!marca) return
  const lockup = document.createElement('p')
  lockup.className = 'ol-lockup lockup lockup-tarjeta'
  lockup.append(...marca.childNodes)
  document.querySelector('.portada .ol-hero')?.prepend(lockup)
})
await pagina.waitForTimeout(1500)

mkdirSync(SALIDA, { recursive: true })
const imagen = await pagina.screenshot()
await sharp(imagen).png({ quality: 90, effort: 10, palette: true }).toFile(join(SALIDA, 'compartir.png'))
console.log('captura public/capturas/compartir.png')

await navegador.close()
servidor.close()
