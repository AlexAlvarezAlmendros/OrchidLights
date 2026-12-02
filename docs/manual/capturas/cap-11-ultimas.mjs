// The last ones: the settings sheet whole, the autopilot panel with its
// callouts, and the empty desk a new project opens on.
import { api, launch, mark, open, reset, shot, unmark } from './lib.mjs'

const TOKEN = process.env.TOKEN
const only = process.argv[2]
async function step(name, fn) {
  if (only && !name.includes(only)) return
  try {
    await fn()
  } catch (e) {
    console.error(`!! ${name}: ${e.message.split('\n')[0]}`)
  }
}

async function sheetClip(page, inside, pad = 16) {
  const box = await inside.evaluate((el) => {
    let node = el
    while (node.parentElement) {
      const style = getComputedStyle(node)
      const r = node.getBoundingClientRect()
      if ((style.position === 'fixed' || style.position === 'absolute' || node.getAttribute('role') === 'dialog') && r.width < window.innerWidth - 40) {
        return { x: r.x, y: r.y, width: r.width, height: r.height }
      }
      node = node.parentElement
    }
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  })
  const view = page.viewportSize()
  const x = Math.max(0, box.x - pad)
  const y = Math.max(0, box.y - pad)
  return { x, y, width: Math.min(view.width - x, box.width + pad * 2), height: Math.min(view.height - y, box.height + pad * 2) }
}

await reset()
const browser = await launch()

await step('ajustes', async () => {
  const page = await open(browser, { viewport: { width: 1600, height: 1500 }, hash: `#token=${TOKEN}` })
  await page.locator('header').getByRole('button', { name: 'Ajustes' }).click()
  await page.waitForTimeout(700)
  await shot(page, '12-ajustes', { clip: await sheetClip(page, page.getByRole('button', { name: 'Listo', exact: true })) })
  await page.context().close()
})

await step('auto', async () => {
  await api('PUT', '/auto/state', { armed: true, energy: 'high' })
  await new Promise((r) => setTimeout(r, 9000))
  const page = await open(browser, { save: false })
  const bar = page.locator('header').first()
  await bar.locator('.pilot-more').click()
  await page.waitForTimeout(700)
  const panel = page.getByRole('button', { name: 'Uno aquí', exact: true }).locator('xpath=ancestor::*[.//button[text()="Metrónomo"]][1]')
  const layers = panel.locator('button', { hasText: /^Look$/ }).first().locator('xpath=ancestor::*[.//button[text()="Tempo"]][1]')
  await mark(page, [
    { n: 1, loc: bar.locator('.pilot-arm'), at: 't' },
    { n: 2, loc: panel.getByText('compás', { exact: false }).first().locator('xpath=..'), at: 'r', pad: 2 },
    { n: 3, loc: panel.getByRole('button', { name: 'Alta', exact: true }).locator('xpath=..'), at: 'r' },
    { n: 4, loc: panel.getByRole('button', { name: 'Metrónomo', exact: true }).locator('xpath=..'), at: 'r' },
    { n: 5, loc: layers, at: 'r' },
    { n: 6, loc: panel.getByRole('button', { name: 'Siguiente', exact: true }), at: 'l' },
    { n: 7, loc: panel.getByRole('button', { name: 'Uno aquí', exact: true }), at: 'r' },
  ])
  await shot(page, '09-piloto-panel', { clip: { x: 216, y: 0, width: 1384, height: 640 } })
  await unmark(page)
  await page.keyboard.press('Escape')
  await page.context().close()
  await api('PUT', '/auto/state', { armed: false, energy: null })
  await reset()
})

await step('vacia', async () => {
  /* A new project, pictured, and then the demo show back where it was. */
  await api('POST', '/project/save')
  await api('POST', '/project/new', undefined, TOKEN)
  const page = await open(browser, { save: false })
  await page.waitForTimeout(600)
  await shot(page, '01-mesa-vacia', { clip: { x: 0, y: 0, width: 1600, height: 560 } })
  await page.context().close()
  await api('POST', '/project/load/sala-orquidea.qxw', undefined, TOKEN)
  await new Promise((r) => setTimeout(r, 1500))
  const project = await api('GET', '/project')
  console.log('back on', project?.name)
})

await browser.close()
