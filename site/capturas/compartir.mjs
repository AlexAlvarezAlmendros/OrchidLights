// The picture a link to the site shows when it is shared (og:image): the top
// of the built home page, at 1200x630. Build first, then:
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

// WebGL without a GPU, for the rig at the top of the page.
const navegador = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
// Reduced motion holds the heads still in their first position, so the card
// comes out the same every time.
const pagina = await navegador.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
  locale: 'es-ES',
  reducedMotion: 'reduce',
})
await pagina.goto(`http://127.0.0.1:${port}${BASE}/`, { waitUntil: 'networkidle' })
// The card is the room, the name and the title: no header, nothing to click.
await pagina.addStyleTag({
  content: `
    header.cabecera, .skip, .salto, .sala .acciones, .sala .ficha, .sala .entradilla { display: none !important }
    .sala .texto { padding-top: 1.5rem }
    .marca-tarjeta {
      display: flex; align-items: center; gap: 0.7rem; margin-bottom: 1.6rem;
      font: 700 1.6rem/1 'Archivo Variable', sans-serif; color: var(--petalo);
    }
    .marca-tarjeta img { width: 2.6rem; height: 2.6rem }
    .lema-tarjeta { margin-top: 1.6rem; font-size: 1.35rem; color: var(--petalo); opacity: 0.85 }
  `,
})
await pagina.evaluate((base) => {
  const marca = document.createElement('p')
  marca.className = 'marca-tarjeta'
  marca.innerHTML = `<img src="${base}/orchidlights.svg" alt="">OrchidLights`
  const lema = document.createElement('p')
  lema.className = 'lema-tarjeta'
  lema.textContent = 'Gratis y de código abierto · Abre tus shows de QLC+'
  const texto = document.querySelector('.sala .texto')
  texto?.prepend(marca)
  texto?.querySelector('h1')?.after(lema)
}, BASE)
await pagina.waitForTimeout(2000)

mkdirSync(SALIDA, { recursive: true })
const imagen = await pagina.screenshot()
await sharp(imagen).png({ quality: 90, effort: 10, palette: true }).toFile(join(SALIDA, 'compartir.png'))
console.log('captura public/capturas/compartir.png')

await navegador.close()
servidor.close()
