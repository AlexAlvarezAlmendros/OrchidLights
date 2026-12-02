// Chapter 1 and 2: the window, the phone and the show bar.
import { DESKTOP, PHONE, api, launch, mark, open, reset, run, shot, unmark } from './lib.mjs'

async function union(...locators) {
  const boxes = (await Promise.all(locators.map((l) => l.first().boundingBox()))).filter(Boolean)
  const x = Math.min(...boxes.map((b) => b.x))
  const y = Math.min(...boxes.map((b) => b.y))
  const r = Math.max(...boxes.map((b) => b.x + b.width))
  const b = Math.max(...boxes.map((b) => b.y + b.height))
  return { x, y, width: r - x, height: b - y }
}

await reset()
await run('Azul noche', 'Pos · centro')
const browser = await launch()

/* ---- the whole window ---- */
{
  const page = await open(browser, { viewport: DESKTOP })
  const bar = page.locator('header').first()
  await page.locator('input[type=range]').nth(2).fill('255')
  await page.locator('input[type=range]').nth(0).fill('64')
  await page.waitForTimeout(400)
  await mark(page, [
    { n: 1, sel: '.rail-group[data-group="live"]', at: 'r' },
    { n: 2, sel: '.rail-group[data-group="build"]', at: 'r' },
    { n: 3, sel: '.rail-group[data-group="rest"]', at: 'r' },
    { n: 4, box: await union(bar.locator('.projectmenu-trigger'), bar.getByRole('button', { name: 'Ajustes' })), at: 'bl' },
    { n: 5, box: await union(page.getByRole('button', { name: 'Tocar', exact: true }), page.getByRole('button', { name: 'Editar', exact: true })), at: 'b' },
    { n: 6, box: await union(bar.getByRole('button', { name: 'BPM' }), bar.getByRole('button', { name: 'BLACKOUT' })), at: 'bl' },
    { n: 7, box: { x: 236, y: 76, width: 1008, height: 420 }, at: 'br' },
    { n: 8, loc: page.getByText('Niveles', { exact: true }).locator('xpath=..'), at: 'l' },
  ])
  await shot(page, '01-ventana')
  await unmark(page)

  /* ---- the bar on its own, control by control ---- */
  await mark(page, [
    { n: 1, sel: '.projectmenu-trigger', at: 'b' },
    { n: 2, loc: bar.getByRole('button', { name: 'Ajustes' }), at: 'b' },
    { n: 3, box: await union(page.getByRole('button', { name: 'Tocar', exact: true }), page.getByRole('button', { name: 'Editar', exact: true })), at: 'b' },
    { n: 4, box: await union(bar.getByRole('button', { name: 'Deshacer' }), bar.getByRole('button', { name: 'Rehacer' })), at: 'b' },
    { n: 5, loc: bar.getByRole('button', { name: 'Operador' }), at: 'b' },
    { n: 6, box: await union(bar.getByRole('button', { name: 'BPM' }), bar.getByRole('button', { name: 'TAP' })), at: 'b' },
    { n: 7, box: await union(bar.locator('.pilot-arm'), bar.locator('.pilot-more')), at: 'b' },
    { n: 8, box: await union(bar.locator('button.danger').first(), bar.locator('.stopall-more')), at: 'b' },
    { n: 9, sel: '.gm-badge', at: 'b' },
    { n: 10, sel: '.tb-blackout', at: 'b' },
  ])
  await shot(page, '02-barra', { clip: { x: 216, y: 0, width: 1384, height: 84 } })
  await unmark(page)

  /* ---- what hides behind each control ---- */
  await bar.locator('.projectmenu-trigger').click()
  await page.waitForTimeout(400)
  await shot(page, '02-menu-proyecto', { clip: { x: 216, y: 0, width: 520, height: 420 } })
  await page.keyboard.press('Escape')

  await bar.locator('.stopall-more').click()
  await page.waitForTimeout(400)
  await shot(page, '02-stop', { clip: { x: 1080, y: 0, width: 520, height: 300 } })
  await page.keyboard.press('Escape')

  await bar.locator('.gm-badge').click()
  await page.waitForTimeout(400)
  await shot(page, '02-grand-master', { clip: { x: 1080, y: 0, width: 520, height: 320 } })
  await page.keyboard.press('Escape')
  await page.context().close()
}

/* ---- blackout, as the bar shows it ---- */
{
  await api('POST', '/blackout')
  const page = await open(browser, { viewport: DESKTOP })
  await shot(page, '02-blackout', { clip: { x: 216, y: 0, width: 1384, height: 240 } })
  await api('DELETE', '/blackout')
  await page.context().close()
  await run('Azul noche', 'Pos · centro')
}

/* ---- the phone ---- */
{
  const page = await open(browser, { viewport: PHONE, touch: true, scale: 2 })
  await shot(page, '01-movil-consola')
  await page.locator('nav.rail').getByRole('button', { name: 'Montaje', exact: true }).tap()
  await page.waitForTimeout(600)
  await shot(page, '01-movil-montaje')
  await page.locator('nav.rail').getByRole('button', { name: 'Planta', exact: true }).tap()
  await page.waitForTimeout(900)
  await shot(page, '01-movil-planta')
  await page.context().close()
}

await browser.close()
