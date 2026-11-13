// Chapter 5: the console -- playing it, arranging it, editing it.
import { api, clipOf, consoleMode, launch, mark, open, reset, shot, unmark } from './lib.mjs'

const only = process.argv[2]
async function step(name, fn) {
  if (only && !name.includes(only)) return
  try {
    await fn()
  } catch (e) {
    console.error(`!! ${name}: ${e.message.split('\n')[0]}`)
  }
}

/** Widget ids by caption, wherever they hang in the tree. */
async function widgetIds() {
  const out = {}
  const walk = (w) => {
    if (w.caption && w.id !== undefined) out[w.caption] = w.id
    for (const c of w.children ?? []) walk(c)
  }
  walk(await api('GET', '/vc'))
  return out
}

const press = async (id) => api('POST', `/vc/widgets/${id}/press`, {})

await reset()
const w = await widgetIds()
const browser = await launch()

await step('tocar', async () => {
  await press(w['Persecución'])
  await press(w['CIAN'])
  await press(w['Cruce'])
  const page = await open(browser, { viewport: { width: 1600, height: 1000 } })
  await page.locator('input[type=range]').nth(2).fill('255')
  await page.locator('input[type=range]').first().fill('90')
  await page.waitForTimeout(500)
  const widget = (text) => page.locator('button.widget', { hasText: text }).first()
  await mark(page, [
    { n: 1, loc: page.locator('h2.section', { hasText: 'LOOKS' }).first(), at: 'r', pad: 6 },
    { n: 2, loc: widget('Persecución'), at: 'tr' },
    { n: 3, loc: widget('Azul noche'), at: 'tr' },
    { n: 4, loc: widget('CIAN'), at: 'tr' },
    { n: 5, loc: widget('Cruce'), at: 'tr' },
    { n: 6, loc: widget('ESTROBO'), at: 'tr' },
    { n: 7, loc: page.getByText('Niveles', { exact: true }).locator('xpath=ancestor::*[.//input][1]'), at: 'bl' },
    { n: 8, loc: page.locator('.widget', { hasText: 'Entrada de público' }).first(), at: 'tr' },
  ])
  await shot(page, '05-consola-tocar', { clip: { x: 216, y: 60, width: 1384, height: 900 } })
  await unmark(page)
  await page.context().close()

  /* The widgets one by one, as they are played. */
  const tall = await open(browser, { viewport: { width: 1600, height: 1700 } })
  const cue = tall.locator('.widget', { hasText: 'Entrada de público' }).first()
  await cue.getByRole('button').nth(1).click().catch(() => undefined)
  await tall.waitForTimeout(1500)
  await shot(tall, '05-w-cuelist', { clip: await clipOf(tall, cue, 12) })
  await cue.getByRole('button').nth(1).click().catch(() => undefined)
  const pad = tall.locator('.widget', { hasText: 'Cabezas' }).last()
  const pb = await pad.boundingBox()
  await tall.mouse.click(pb.x + pb.width * 0.62, pb.y + pb.height * 0.42)
  await tall.waitForTimeout(600)
  await shot(tall, '05-w-xypad', { clip: await clipOf(tall, pad, 12) })
  await shot(tall, '05-w-reloj', { clip: await clipOf(tall, tall.locator('.widget', { hasText: 'Hora' }).last(), 12) })
  await tall.locator('input[type=range]').nth(2).fill('255')
  await tall.locator('input[type=range]').nth(0).fill('90')
  await tall.locator('input[type=range]').nth(1).fill('140')
  await tall.waitForTimeout(400)
  const levels = tall.getByText('Niveles', { exact: true }).locator('xpath=ancestor::*[.//input][1]')
  await shot(tall, '05-w-niveles', { clip: await clipOf(tall, levels, 12) })
  await tall.context().close()
  await reset()
})

await step('ordenar', async () => {
  const page = await open(browser)
  await consoleMode(page, 'Ordenar')
  await page.locator('button.widget.arranging', { hasText: 'Círculo' }).first().click()
  await page.waitForTimeout(500)
  await shot(page, '05-ordenar', { clip: { x: 216, y: 0, width: 1384, height: 700 } })
  await page.keyboard.press('Escape')
  await page.context().close()
})

/** Edit mode with one widget's panel open. */
async function edit(caption, viewport = { width: 1600, height: 1400 }) {
  const page = await open(browser, { viewport })
  await consoleMode(page, 'Editar')
  await page.locator('button.widget.arranging', { hasText: caption instanceof RegExp ? caption : new RegExp('^' + caption) }).first().click()
  await page.waitForTimeout(900)
  return page
}

/** The editor panel: from its title down to the delete button. */
async function panelClip(page) {
  const del = await page.getByRole('button', { name: 'Eliminar widget' }).boundingBox()
  return { x: 1248, y: 205, width: 352, height: del.y + del.height + 16 - 205 }
}

await step('editar', async () => {
  const page = await edit('ESTROBO', { width: 1600, height: 900 })
  const add = page.getByText('Añadir:', { exact: true }).locator('xpath=..')
  await mark(page, [
    { n: 1, loc: add, at: 'bl' },
    { n: 2, loc: page.locator('button.widget.arranging', { hasText: 'ESTROBO' }).first(), at: 'tr' },
    { n: 3, box: await panelClip(page), at: 'tl', pad: -4 },
  ])
  await shot(page, '05-editar')
  await unmark(page)
  await page.context().close()
})

for (const [caption, file] of [
  ['ESTROBO', '05-e-boton'],
  ['Sala', '05-e-fader-nivel'],
  ['Frontal', '05-e-fader-playback'],
  ['Submaster', '05-e-fader-submaster'],
  ['Entrada de público', '05-e-cuelist'],
  ['Cabezas', '05-e-xypad'],
  ['Hora', '05-e-reloj'],
  ['Looks', '05-e-marco'],
]) {
  await step(file, async () => {
    const page = await edit(caption)
    for (const summary of await page.locator('details > summary').all()) {
      const box = await summary.boundingBox()
      if (box && box.x > 1240) await summary.click().catch(() => undefined)
    }
    await page.waitForTimeout(500)
    await shot(page, file, { clip: await panelClip(page) })
    await page.context().close()
  })
}

await browser.close()
