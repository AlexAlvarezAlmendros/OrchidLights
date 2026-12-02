// Does the show bar hold? Not a screenshot: a measurement, kept here because
// this is where the browser is.
//
//   DESK=http://127.0.0.1:19998 node comprobar-barra.mjs
//
// On the console -- the screen that asks most of the bar -- at each window
// width, saved and unsaved:
//
//   at every width   no two controls share a pixel, and BLACKOUT stays inside;
//   from 1024 px     the mode switch is in view whole;
//   from 1180 px     with nothing to save, the whole bar is in view;
//   from 1280 px     with something to save, Guardar is in view whole.
//
// Below those the group in the middle scrolls, which is what it is for.
import { chromium } from 'playwright-core'

const BASE = process.env.DESK ?? 'http://127.0.0.1:19998'
const widths = (process.argv[2] ?? '900,1024,1100,1180,1280,1366,1440,1536,1600,1920').split(',').map(Number)
const MODES_FROM = 1024
const WHOLE_FROM = 1180
const SAVE_FROM = 1280
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
let bad = 0
for (const dirty of [false, true]) {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 700 }, locale: 'es-ES' })
    const page = await context.newPage()
    await page.goto(`${BASE}/`)
    await page.waitForSelector('.showbar .tb-blackout')
    await page.waitForTimeout(500)
    const result = await page.evaluate((dirty) => {
      const bar = document.querySelector('.showbar')
      const group = bar.querySelector('.tb-context')
      if (dirty) {
        // Stand in for the widest the bar has to hold: unsaved changes.
        const save = document.createElement('button')
        save.className = 'primary'
        save.textContent = 'Guardar'
        save.dataset.probe = 'yes'
        group.insertBefore(save, group.querySelector('.dump, .tb-operator'))
      }
      const box = bar.getBoundingClientRect()
      const view = group.getBoundingClientRect()
      const scrolls = getComputedStyle(group).overflowX !== 'visible'
      /* What is actually painted: a control inside the scrolling group shows
         only the part of it that is inside the group's box. */
      const painted = (el) => {
        const r = el.getBoundingClientRect()
        if (!scrolls || !group.contains(el)) return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
        return { left: Math.max(r.left, view.left), right: Math.min(r.right, view.right), top: r.top, bottom: r.bottom }
      }
      const controls = [...bar.querySelectorAll('button, input, .segmented, .status')].filter(
        (el) => el.offsetParent !== null && !el.closest('.segmented button') && getComputedStyle(el).position !== 'absolute',
      )
      const leaves = controls.filter((el) => !controls.some((other) => other !== el && el.contains(other)))
      const rects = leaves
        .map((el) => ({ name: (el.getAttribute('aria-label') ?? el.textContent ?? el.className).trim().slice(0, 14), r: painted(el) }))
        .filter((x) => x.r.right - x.r.left > 1)
      const overlaps = []
      for (let i = 0; i < rects.length; i++)
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i].r
          const b = rects[j].r
          if (a.right - 1 > b.left && b.right - 1 > a.left && a.bottom - 1 > b.top && b.bottom - 1 > a.top) overlaps.push(`${rects[i].name}×${rects[j].name}`)
        }
      const whole = (el) => {
        if (el === null) return true
        const r = el.getBoundingClientRect()
        return r.left >= view.left - 1 && r.right <= view.right + 1
      }
      const blackout = bar.querySelector('.tb-blackout').getBoundingClientRect()
      return {
        bar: Math.round(box.width),
        clipped: Math.max(0, Math.round(blackout.right - box.right)),
        overlaps,
        modes: whole(group.querySelector('.segmented')),
        save: whole(group.querySelector('[data-probe]')),
        hidden: Math.max(0, group.scrollWidth - group.clientWidth),
      }
    }, dirty)
    const faults = []
    if (result.clipped > 0) faults.push(`BLACKOUT cortado ${result.clipped}px`)
    if (result.overlaps.length > 0) faults.push(`se pisan: ${result.overlaps.join(' ')}`)
    if (width >= MODES_FROM && !result.modes) faults.push('el conmutador de modo no se ve entero')
    if (width >= SAVE_FROM && !result.save) faults.push('Guardar no se ve entero')
    if (!dirty && width >= WHOLE_FROM && result.hidden > 0) faults.push(`${result.hidden}px fuera de vista`)
    if (faults.length > 0) bad++
    const note = faults.length === 0 ? result.hidden > 0 ? `aguanta (el grupo central desplaza ${result.hidden}px)` : 'cabe entera' : `FALLA: ${faults.join('; ')}`
    console.log(`${dirty ? 'sin guardar' : 'guardado   '} ${String(width).padStart(4)}px  barra ${String(result.bar).padStart(4)}  ${note}`)
    await context.close()
  }
}
await browser.close()
console.log(bad === 0 ? 'la barra aguanta en todos los anchos' : `${bad} casos en los que falla`)
process.exit(bad === 0 ? 0 : 1)
