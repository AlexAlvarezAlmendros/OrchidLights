// Shared helpers for the manual's screenshots.
//
//   DESK   where the demo daemon listens     (default http://127.0.0.1:19998)
//   OUT    where the pictures go             (default ./img next to this folder)
//   CHROME a Chromium binary for Playwright  (default: Playwright's own)
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const BASE = process.env.DESK ?? 'http://127.0.0.1:19998'
export const OUT = process.env.OUT ?? join(here, '..', 'img')
export const API = `${BASE}/api/v1`

/** The window every desktop picture is taken in: the narrowest one where the
 *  show bar fits whole next to the open sidebar. */
export const DESKTOP = { width: 1600, height: 900 }
export const PHONE = { width: 390, height: 844 }

export async function launch() {
  return chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
}

/** One REST call against the desk. Returns the parsed body, or null. */
export async function api(method, path, body, token) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  if (!response.ok) console.error(`!! ${method} ${path} -> ${response.status} ${text.slice(0, 200)}`)
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Function ids by name: the engine hands ids out, so nothing here knows them. */
export async function functionIds() {
  const list = await api('GET', '/functions')
  return Object.fromEntries(list.map((f) => [f.name, f.id]))
}

export async function fixtureIds() {
  const list = await api('GET', '/fixtures')
  return Object.fromEntries(list.map((f) => [f.name, f.id]))
}

/** Everything off, blackout off, pilot disarmed: the same dark start each time. */
export async function reset() {
  await api('PUT', '/auto/state', { armed: false })
  await api('POST', '/stop')
  await api('DELETE', '/blackout')
  await api('PUT', '/grandmaster', { value: 255 })
}

export async function run(...names) {
  const ids = await functionIds()
  for (const name of names) await api('POST', `/functions/${ids[name]}/start`)
}

/** A page on the desk. `storage` seeds localStorage before the app boots. */
export async function open(browser, { viewport = DESKTOP, hash = '', storage = {}, touch = false, scale = 1, save = true } = {}) {
  /* A saved project shows no Guardar button and no recovery banner, so every
     picture starts from the same bar. */
  if (save) await api('POST', '/project/save')
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: scale,
    locale: 'es-ES',
    hasTouch: touch,
    isMobile: touch,
  })
  await context.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) window.localStorage.setItem(k, v)
  }, storage)
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => console.error('PAGE ERROR', e.message))
  await page.goto(`${BASE}/${hash}`)
  await page.waitForLoadState('networkidle').catch(() => undefined)
  await page.waitForTimeout(700)
  return page
}

/**
 * Numbered callouts over the page. Each mark is {n, sel} | {n, text} |
 * {n, role, name} | {n, loc} | {n, box}, with an optional `at` for where the
 * number sits on the ring: tl (default) tr bl br l r t b c. `ring: false`
 * leaves only the number.
 */
export async function mark(page, marks) {
  const boxes = []
  for (const m of marks) {
    let locator
    if (m.loc) locator = m.loc
    else if (m.sel) locator = page.locator(m.sel).first()
    else if (m.text) locator = page.getByText(m.text, { exact: m.exact ?? false }).first()
    else if (m.role) locator = page.getByRole(m.role, { name: m.name, exact: m.exact ?? false }).first()
    const box = m.box ?? (await locator.boundingBox().catch(() => null))
    if (box === null) {
      console.error(`mark ${m.n}: not found`, m.sel ?? m.text ?? m.name ?? '')
      continue
    }
    const pad = m.pad ?? 4
    boxes.push({ x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2, n: m.n, at: m.at ?? 'tl', ring: m.ring ?? true })
  }
  await page.evaluate((list) => {
    for (const el of document.querySelectorAll('.__callout')) el.remove()
    const vw = window.innerWidth
    const vh = window.innerHeight
    for (const b of list) {
      if (b.ring) {
        const ring = document.createElement('div')
        ring.className = '__callout'
        Object.assign(ring.style, {
          position: 'fixed',
          left: `${b.x}px`,
          top: `${b.y}px`,
          width: `${b.width}px`,
          height: `${b.height}px`,
          border: '2.5px solid #ff2d87',
          borderRadius: '10px',
          boxShadow: '0 0 0 2px rgba(0,0,0,.55)',
          pointerEvents: 'none',
          zIndex: 2147483646,
          boxSizing: 'border-box',
        })
        document.body.appendChild(ring)
      }
      const size = 28
      const pos = {
        tl: [b.x, b.y],
        tr: [b.x + b.width, b.y],
        bl: [b.x, b.y + b.height],
        br: [b.x + b.width, b.y + b.height],
        l: [b.x, b.y + b.height / 2],
        r: [b.x + b.width, b.y + b.height / 2],
        t: [b.x + b.width / 2, b.y],
        b: [b.x + b.width / 2, b.y + b.height],
        c: [b.x + b.width / 2, b.y + b.height / 2],
      }[b.at]
      const cx = Math.min(Math.max(pos[0], size / 2 + 3), vw - size / 2 - 3)
      const cy = Math.min(Math.max(pos[1], size / 2 + 3), vh - size / 2 - 3)
      const dot = document.createElement('div')
      dot.className = '__callout'
      dot.textContent = String(b.n)
      Object.assign(dot.style, {
        position: 'fixed',
        left: `${cx - size / 2}px`,
        top: `${cy - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: '#ff2d87',
        color: '#fff',
        font: '700 15px/28px system-ui, sans-serif',
        textAlign: 'center',
        boxShadow: '0 0 0 2.5px #fff, 0 2px 8px rgba(0,0,0,.6)',
        pointerEvents: 'none',
        zIndex: 2147483647,
      })
      document.body.appendChild(dot)
    }
  }, boxes)
}

export async function unmark(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('.__callout')) el.remove()
  })
}

/** The box of a locator, grown by `pad` and kept inside the window. */
export async function clipOf(page, locator, pad = 12) {
  const box = await locator.boundingBox()
  const view = page.viewportSize()
  const x = Math.max(0, box.x - pad)
  const y = Math.max(0, box.y - pad)
  return {
    x,
    y,
    width: Math.min(view.width - x, box.width + pad * 2),
    height: Math.min(view.height - y, box.height + pad * 2),
  }
}

/** Screenshot to <OUT>/<name>.png, palette-quantised: a dark interface in 256
 *  colours weighs a third and looks the same. */
export async function shot(page, name, { clip } = {}) {
  mkdirSync(OUT, { recursive: true })
  const file = join(OUT, `${name}.png`)
  const buffer = await page.screenshot({ clip })
  await sharp(buffer).png({ palette: true, quality: 92, effort: 10 }).toFile(file)
  console.log('shot', name)
  return file
}

export async function nav(page, label) {
  await page.locator('nav.rail').getByRole('button', { name: label, exact: true }).first().click()
  await page.waitForTimeout(700)
}

/** The console's Tocar / Ordenar / Editar switch. */
export async function consoleMode(page, mode) {
  await page.getByRole('button', { name: mode, exact: true }).click()
  await page.waitForTimeout(500)
}
