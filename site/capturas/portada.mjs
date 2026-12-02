// The pictures of the home page, taken from a real desk: the same way as the
// manual's (docs/manual/capturas), but clean, with no numbered callouts, and
// at a higher density because they are shown large.
//
//   DESK    where the demo daemon listens   (default http://127.0.0.1:19998)
//   CHROME  a Chromium binary               (default: Playwright's own)
//
// Start the demo desk as docs/manual/capturas/README.md explains, then:
//
//   node capturas/portada.mjs
//
// The pictures land in src/assets/capturas, where Astro optimises them.
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const aqui = dirname(fileURLToPath(import.meta.url))
const SALIDA = join(aqui, '..', 'src', 'assets', 'capturas')
const MESA = process.env.DESK ?? 'http://127.0.0.1:19998'
const API = `${MESA}/api/v1`

async function api(metodo, ruta, cuerpo) {
  const r = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: cuerpo === undefined ? {} : { 'Content-Type': 'application/json' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
  if (!r.ok) console.error(`!! ${metodo} ${ruta} -> ${r.status}`)
  return r.json().catch(() => null)
}

async function enMarcha(...nombres) {
  const lista = await api('GET', '/functions')
  const ids = Object.fromEntries(lista.map((f) => [f.name, f.id]))
  for (const n of nombres) await api('POST', `/functions/${ids[n]}/start`)
}

async function desdeCero() {
  await api('PUT', '/auto/state', { armed: false })
  await api('POST', '/stop')
  await api('DELETE', '/blackout')
  await api('PUT', '/grandmaster', { value: 255 })
}

const navegador = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

async function abre({ ancho, alto, escala, tactil = false, ruta = '' }) {
  // A saved project shows no Guardar button: every picture starts from the
  // same bar.
  await api('POST', '/project/save')
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: escala,
    locale: 'es-ES',
    hasTouch: tactil,
    isMobile: tactil,
  })
  const pagina = await contexto.newPage()
  pagina.setDefaultTimeout(8000)
  await pagina.goto(`${MESA}/${ruta}`)
  await pagina.waitForLoadState('networkidle').catch(() => undefined)
  await pagina.waitForTimeout(900)
  return pagina
}

async function guarda(pagina, nombre, opciones = {}) {
  mkdirSync(SALIDA, { recursive: true })
  const archivo = join(SALIDA, `${nombre}.png`)
  const imagen = await (opciones.locator ?? pagina).screenshot(opciones.clip ? { clip: opciones.clip } : {})
  await sharp(imagen).png({ palette: true, quality: 95, effort: 10 }).toFile(archivo)
  console.log('captura', nombre)
}

await desdeCero()
await enMarcha('Azul noche', 'Pos · centro')

/* The console on a laptop: the first thing the page shows. */
{
  const p = await abre({ ancho: 1600, alto: 900, escala: 1.125 })
  await p.locator('input[type=range]').nth(2).fill('255')
  await p.locator('input[type=range]').nth(0).fill('64')
  await p.waitForTimeout(500)
  await guarda(p, 'consola')
  await p.context().close()
}

/* The same console on a phone. */
{
  const p = await abre({ ancho: 390, alto: 844, escala: 2, tactil: true })
  await guarda(p, 'movil')
  await p.context().close()
}

/* The four steps: what each screen looks like, close up. */
{
  const p = await abre({ ancho: 1280, alto: 900, escala: 2, ruta: '#/patch' })
  // The first universe's card: its name, where its signal goes out and what
  // comes in. That is what a patch decides.
  const tarjeta = p.getByLabel('Nombre del universo 1').locator('xpath=ancestor::*[contains(@class,"card") or self::section or self::article][1]')
  const caja = await tarjeta.boundingBox()
  await guarda(p, 'paso-patch', { clip: { x: caja.x, y: caja.y, width: 480, height: 310 } })
  await p.context().close()
}

/* The plan with a look that lights every lamp: each circle in its colour. */
await desdeCero()
await enMarcha('Ámbar cálido', 'Ola de color', 'Pos · centro')
await new Promise((r) => setTimeout(r, 1200))
{
  const p = await abre({ ancho: 1280, alto: 900, escala: 1.5, ruta: '#/planta' })
  await guarda(p, 'paso-directo', { locator: p.locator('.plan-stage, .plan-frame').first() })
  await p.context().close()
}

await desdeCero()
await navegador.close()
