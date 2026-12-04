// The landing's moving pictures, filmed on a real desk: the console's video,
// the GIFs of the three highlights and the three phones. Like portada.mjs, no
// numbered callouts; unlike it, the app is driven while Chrome films it, with
// a drawn pointer (or a fingertip on the phones) so that each change has a
// hand behind it.
//
//   DESK    where the demo daemon listens        (default http://127.0.0.1:19998)
//   TOKEN   the desk's master key, for the assistant's settings
//   FAKE    where server/test/ai-fake-provider.py listens (default http://127.0.0.1:19989)
//   CHROME  a Chromium binary                    (default: Playwright's own)
//
// Start the demo desk and the fake model as docs/manual/capturas/README.md
// explains, then:
//
//   node capturas/animadas.mjs              # all of them
//   node capturas/animadas.mjs escenario    # only the ones whose name matches
//
// Needs ffmpeg with libsvtav1, libvpx-vp9, libx264 and libwebp. The GIFs and
// their stills land in public/capturas, the console's video in public/video.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const aqui = dirname(fileURLToPath(import.meta.url))
const CAPTURAS = join(aqui, '..', 'public', 'capturas')
const VIDEO = join(aqui, '..', 'public', 'video')
const MESA = process.env.DESK ?? 'http://127.0.0.1:19998'
const API = `${MESA}/api/v1`
const TOKEN = process.env.TOKEN
const FAKE = process.env.FAKE ?? 'http://127.0.0.1:19989'
const solo = process.argv.slice(2)

const espera = (ms) => new Promise((r) => setTimeout(r, ms))

async function api(metodo, ruta, cuerpo, token) {
  const r = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: {
      ...(cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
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

// The machine's own GPU, through Vulkan: with SwiftShader, the software
// renderer the still pictures use, the 3D stage draws nine frames a second and
// films choppy. Where there is no Vulkan, Chrome falls back to SwiftShader.
const navegador = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--use-angle=vulkan', '--enable-features=Vulkan', '--enable-gpu', '--ignore-gpu-blocklist'],
})

/**
 * The hand: an arrow that follows the mouse and a ring where it presses, or
 * on a touch screen only the ring. It is drawn in the page, so the screencast
 * films it with everything else; pointer-events none keeps it out of the way.
 */
function mano(tactil) {
  const pon = () => {
    if (document.getElementById('__mano')) return
    const estilo = document.createElement('style')
    estilo.textContent = `
      #__mano { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none;
        width: 22px; height: 22px; translate: -100px -100px; transition: opacity .2s; }
      #__mano svg { display: block; filter: drop-shadow(0 2px 3px rgb(0 0 0 / 60%)); }
      .__toque { position: fixed; z-index: 2147483646; pointer-events: none; border-radius: 50%;
        width: 44px; height: 44px; margin: -22px 0 0 -22px; background: rgb(255 255 255 / 30%);
        border: 2px solid rgb(255 255 255 / 85%); animation: __toque .55s ease-out forwards; }
      @keyframes __toque { from { scale: .45; opacity: 1 } to { scale: 1.25; opacity: 0 } }`
    document.head.appendChild(estilo)
    if (!TACTIL) {
      const flecha = document.createElement('div')
      flecha.id = '__mano'
      flecha.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2 L3 18 L7.2 14.2 L10 20.5 L13 19.2 L10.3 13 L16 13 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
      document.body.appendChild(flecha)
      addEventListener('mousemove', (e) => (flecha.style.translate = `${e.clientX - 3}px ${e.clientY - 2}px`), true)
    }
    addEventListener(
      'pointerdown',
      (e) => {
        const anillo = document.createElement('div')
        anillo.className = '__toque'
        anillo.style.left = `${e.clientX}px`
        anillo.style.top = `${e.clientY}px`
        document.body.appendChild(anillo)
        setTimeout(() => anillo.remove(), 700)
      },
      true,
    )
  }
  const TACTIL = tactil
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', pon)
  else pon()
}

async function abre({ ancho, alto, escala = 1, tactil = false, ruta = '', guardar = true, almacen = {} }) {
  // A saved project shows no Guardar button: every film starts from the same bar.
  if (guardar) await api('POST', '/project/save')
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: escala,
    locale: 'es-ES',
    hasTouch: tactil,
    isMobile: tactil,
  })
  await contexto.addInitScript((semilla) => {
    for (const [k, v] of Object.entries(semilla)) window.localStorage.setItem(k, v)
  }, almacen)
  await contexto.addInitScript(`(${mano.toString().replace('const TACTIL = tactil', `const TACTIL = ${tactil}`)})()`)
  const pagina = await contexto.newPage()
  pagina.setDefaultTimeout(8000)
  pagina.on('pageerror', (e) => console.error('PAGE ERROR', e.message))
  await pagina.goto(`${MESA}/${ruta}`)
  await pagina.waitForLoadState('networkidle').catch(() => undefined)
  await pagina.waitForTimeout(900)
  return pagina
}

/** Moves the drawn pointer to the middle of a locator, as a hand would. */
async function vaA(pagina, objetivo, pasos = 18) {
  const caja = await objetivo.boundingBox()
  const x = caja.x + caja.width / 2
  const y = caja.y + caja.height / 2
  await pagina.mouse.move(x, y, { steps: pasos })
  return { x, y }
}

async function pulsa(pagina, objetivo) {
  await vaA(pagina, objetivo)
  await pagina.waitForTimeout(120)
  await pagina.mouse.down()
  await pagina.waitForTimeout(90)
  await pagina.mouse.up()
}

/** Drags a range input's thumb from where it is to `valor` (0–255). */
async function arrastra(pagina, deslizador, valor, pasos = 30) {
  const caja = await deslizador.boundingBox()
  const actual = Number(await deslizador.inputValue())
  const max = Number((await deslizador.getAttribute('max')) ?? 255)
  const pulgar = 14
  const enX = (v) => caja.x + pulgar / 2 + ((caja.width - pulgar) * v) / max
  const y = caja.y + caja.height / 2
  await pagina.mouse.move(enX(actual), y, { steps: 16 })
  await pagina.waitForTimeout(100)
  await pagina.mouse.down()
  await pagina.mouse.move(enX(valor), y, { steps: pasos })
  await pagina.mouse.up()
}

/**
 * Films the page while `guion` drives it, for `segundos` from the first frame.
 * Chrome's screencast sends a frame each time the page repaints, with its
 * time; each one is held until the next, so a still stretch costs nothing.
 * Returns the frames and an ffconcat list ready for ffmpeg.
 */
async function filma(pagina, segundos, guion) {
  const cdp = await pagina.context().newCDPSession(pagina)
  const dir = mkdtempSync(join(tmpdir(), 'orchid-filma-'))
  const fotos = []
  const guardando = []
  let parado = false
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    // Frames already on their way when the screencast stops still arrive.
    if (parado) return
    const archivo = join(dir, `${String(fotos.length).padStart(5, '0')}.png`)
    fotos.push({ archivo, t: metadata.timestamp })
    guardando.push(Promise.resolve().then(() => writeFileSync(archivo, Buffer.from(data, 'base64'))))
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined)
  })
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 })
  while (fotos.length === 0) await espera(10)
  const inicio = fotos[0].t
  await guion()
  const fin = inicio + segundos
  while (Date.now() / 1000 < fin) await espera(20)
  parado = true
  await cdp.send('Page.stopScreencast')
  await cdp.detach()
  await Promise.all(guardando)
  const validas = fotos.filter((f) => f.t < fin)
  let lista = 'ffconcat version 1.0\n'
  validas.forEach((f, i) => {
    const hasta = i + 1 < validas.length ? validas[i + 1].t : fin
    lista += `file '${f.archivo}'\nduration ${(hasta - f.t).toFixed(4)}\n`
  })
  lista += `file '${validas.at(-1).archivo}'\n`
  writeFileSync(join(dir, 'lista.txt'), lista)
  console.log(`  ${validas.length} fotogramas en ${segundos} s`)
  return { dir, lista: join(dir, 'lista.txt') }
}

/** ffmpeg, quiet unless it fails: SVT-AV1 prints its banner whatever -v says. */
function ffmpeg(...args) {
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'pipe'] })
  } catch (e) {
    console.error(String(e.stderr))
    throw e
  }
}

/**
 * A GIF and its still. The palette is computed from what changes (stats_mode
 * diff) and only the changed rectangle is redrawn in each frame, which is what
 * keeps a screen recording small. The still, the first frame, is what a
 * visitor who asked for reduced motion sees.
 */
function gif(pelicula, nombre, { ancho, fps = 15, recorte = '' }) {
  mkdirSync(CAPTURAS, { recursive: true })
  const base = `${recorte ? `${recorte},` : ''}scale=${ancho}:-2:flags=lanczos`
  ffmpeg(
    '-f', 'concat', '-safe', '0', '-i', pelicula.lista,
    '-vf', `fps=${fps},${base},split[a][b];[a]palettegen=stats_mode=diff:max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
    '-loop', '0', join(CAPTURAS, `${nombre}.gif`),
  )
  ffmpeg('-f', 'concat', '-safe', '0', '-i', pelicula.lista, '-vf', base, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '90', join(CAPTURAS, `${nombre}.webp`))
  rmSync(pelicula.dir, { recursive: true, force: true })
  console.log('gif', nombre)
}

/** A video in the hero's three formats, and its poster, the first frame. */
function video(pelicula, nombre, { ancho, fps = 30 }) {
  mkdirSync(VIDEO, { recursive: true })
  const intermedio = join(pelicula.dir, 'intermedio.mp4')
  ffmpeg('-f', 'concat', '-safe', '0', '-i', pelicula.lista, '-vf', `fps=${fps},scale=${ancho}:-2:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '6', intermedio)
  const g = String(fps * 2)
  ffmpeg('-i', intermedio, '-c:v', 'libsvtav1', '-crf', '38', '-preset', '4', '-g', g, join(VIDEO, `${nombre}-av1.webm`))
  ffmpeg('-i', intermedio, '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-row-mt', '1', '-g', g, join(VIDEO, `${nombre}.webm`))
  ffmpeg('-i', intermedio, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', g, '-movflags', '+faststart', join(VIDEO, `${nombre}.mp4`))
  ffmpeg('-i', intermedio, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '90', join(VIDEO, `${nombre}.webp`))
  rmSync(pelicula.dir, { recursive: true, force: true })
  console.log('video', nombre)
}

const tomas = {
  /* The console on a laptop, the first picture under the hero: a look, a
     fader, a position, a palette over the look, and back to where it began,
     so that the loop does not jump. */
  async consola() {
    await desdeCero()
    await enMarcha('Azul noche', 'Pos · centro')
    const p = await abre({ ancho: 1600, alto: 900, escala: 1.2 })
    const sala = p.locator('input[type=range]').nth(0)
    await sala.fill('64')
    await p.locator('input[type=range]').nth(2).fill('255')
    await p.mouse.move(1150, 760)
    await p.waitForTimeout(600)
    const boton = (texto) => p.locator('button', { hasText: new RegExp(`^${texto}$`) }).first()
    const pelicula = await filma(p, 16, async () => {
      await p.waitForTimeout(700)
      await pulsa(p, boton('Ámbar cálido'))
      await p.waitForTimeout(900)
      await arrastra(p, sala, 210)
      await p.waitForTimeout(700)
      await pulsa(p, boton('Público'))
      await p.waitForTimeout(1100)
      await pulsa(p, boton('ROJO'))
      await p.waitForTimeout(1100)
      await pulsa(p, boton('Rojo intenso'))
      await p.waitForTimeout(900)
      await pulsa(p, boton('CIAN'))
      await p.waitForTimeout(1100)
      await pulsa(p, boton('Abanico'))
      await p.waitForTimeout(1000)
      await pulsa(p, boton('Azul noche'))
      await p.waitForTimeout(700)
      await pulsa(p, boton('Centro'))
      await p.waitForTimeout(600)
      await arrastra(p, sala, 64)
      await p.mouse.move(1150, 760, { steps: 24 })
    })
    video(pelicula, 'consola', { ancho: 1920 })
    await p.context().close()
  },

  /* The 3D stage: warm wash, the heads drawing their circle. The circle lasts
     six seconds, so six seconds loop without a seam. */
  async escenario() {
    await desdeCero()
    await enMarcha('Ámbar cálido', 'Paso 3 · frente', 'Círculo cabezas')
    const p = await abre({ ancho: 1600, alto: 900, ruta: '#/escenario' })
    await p.waitForTimeout(2500)
    const pelicula = await filma(p, 6, async () => {})
    gif(pelicula, 'escenario', { ancho: 1000, fps: 15 })
    await p.context().close()
  },

  /* The autopilot, armed, with its panel open over the console: the beat, the
     bar count, and the look, colour and position it picks lighting up their
     buttons. At 120 BPM a phrase lasts sixteen seconds, so the film asks for
     the next change on each bar, layer by layer, as the Siguiente button does. */
  async piloto() {
    await desdeCero()
    await enMarcha('Azul noche', 'Pos · centro')
    const p = await abre({ ancho: 1600, alto: 900, guardar: true })
    await api('PUT', '/auto/state', { armed: true, energy: 'high' })
    await p.waitForTimeout(4500)
    await p.locator('header').first().locator('.pilot-more').click()
    await p.mouse.move(1500, 860)
    await p.waitForTimeout(900)
    const pelicula = await filma(p, 13, async () => {
      for (const capa of ['look', 'color', 'position', 'look', 'color', 'position']) {
        await p.waitForTimeout(1800)
        await api('POST', '/auto/next', { layer: capa })
      }
    })
    gif(pelicula, 'piloto', { ancho: 900, fps: 15, recorte: 'crop=1040:600:216:0' })
    await p.context().close()
    await api('PUT', '/auto/state', { armed: false, energy: null })
  },

  /* The assistant: a request typed in, and the model looking at the project,
     applying the change and saying so. The model is the tests' fake, which
     answers the same thing every time without spending a token. */
  async asistente() {
    if (!TOKEN) throw new Error('falta TOKEN, la llave maestra de la mesa')
    await desdeCero()
    await api('PUT', '/ai/settings', {
      provider: 'anthropic',
      providers: { anthropic: { baseUrl: FAKE, key: 'sk-test-good-key-1234', model: 'claude-opus-5-5' } },
    }, TOKEN)
    // A narrower window than the other pictures: the conversation is a
    // column of text, and on the page it is shown half as wide as the window.
    const p = await abre({ ancho: 1100, alto: 640, escala: 1.5, ruta: '#/asistente' })
    // The fake answers each turn at once, and the whole exchange would land
    // in one frame. Holding each turn back a second gives it a model's pace.
    await p.route('**/api/v1/ai/proxy/**', async (ruta) => {
      await espera(1100)
      await ruta.continue()
    })
    await p.mouse.move(900, 300)
    await p.waitForTimeout(600)
    const caja = p.getByPlaceholder('Qué quieres montar o cambiar…')
    // Chrome's dictionary does not know «dímer» and would underline it in red.
    await caja.evaluate((el) => (el.spellcheck = false))
    const pelicula = await filma(p, 13, async () => {
      await p.waitForTimeout(500)
      await pulsa(p, caja)
      await caja.pressSequentially('Añade un dímer para la luz de sala en el universo 1 y una escena de prueba que lo encienda.', { delay: 32 })
      await p.waitForTimeout(400)
      await caja.press('Enter')
      await p.mouse.move(900, 300, { steps: 20 })
    })
    gif(pelicula, 'asistente', { ancho: 1100, fps: 15 })
    await p.context().close()
    /* The fake model applied a document: take it back, the demo show is not its to keep. */
    await api('POST', '/undo')
    await api('PUT', '/ai/settings', { providers: { anthropic: { baseUrl: '', key: '' } } }, TOKEN)
  },

  /* Three phones side by side: the plan with the lamps changing colour, the
     console under a thumb, and the Montaje tab opening the 3D stage. */
  async 'movil-planta'() {
    await desdeCero()
    await enMarcha('Azul noche', 'Ola de color', 'Círculo cabezas')
    const p = await abre({ ancho: 390, alto: 844, escala: 2, tactil: true })
    await p.locator('nav.rail').getByRole('button', { name: 'Planta', exact: true }).tap()
    await p.waitForTimeout(1500)
    const pelicula = await filma(p, 6, async () => {})
    gif(pelicula, 'movil-planta', { ancho: 560, fps: 15 })
    await p.context().close()
  },

  async 'movil-consola'() {
    await desdeCero()
    await enMarcha('Azul noche', 'Pos · centro')
    const p = await abre({ ancho: 390, alto: 844, escala: 2, tactil: true })
    const boton = (texto) => p.locator('button', { hasText: new RegExp(`^${texto}$`) }).first()
    const toca = async (texto) => {
      const caja = await boton(texto).boundingBox()
      await p.touchscreen.tap(caja.x + caja.width / 2, caja.y + caja.height / 2)
    }
    const pelicula = await filma(p, 9, async () => {
      for (const texto of ['Ámbar cálido', 'ROJO', 'Rojo intenso', 'CIAN', 'Azul noche']) {
        await p.waitForTimeout(1300)
        await toca(texto)
      }
    })
    gif(pelicula, 'movil-consola', { ancho: 560, fps: 15 })
    await p.context().close()
  },

  async 'movil-montaje'() {
    await desdeCero()
    await enMarcha('Ámbar cálido', 'Paso 3 · frente', 'Círculo cabezas')
    const p = await abre({ ancho: 390, alto: 844, escala: 2, tactil: true })
    await p.locator('nav.rail').getByRole('button', { name: 'Montaje', exact: true }).tap()
    await p.waitForTimeout(900)
    const pelicula = await filma(p, 9, async () => {
      await p.waitForTimeout(1200)
      const caja = await p.getByText('Escenario', { exact: true }).last().boundingBox()
      await p.touchscreen.tap(caja.x + caja.width / 2, caja.y + caja.height / 2)
    })
    gif(pelicula, 'movil-montaje', { ancho: 560, fps: 15 })
    await p.context().close()
  },
}

for (const [nombre, toma] of Object.entries(tomas)) {
  if (solo.length && !solo.some((s) => nombre.includes(s))) continue
  console.log(nombre)
  try {
    await toma()
  } catch (e) {
    console.error(`!! ${nombre}: ${e.message.split('\n')[0]}`)
  }
}

await desdeCero()
await navegador.close()
