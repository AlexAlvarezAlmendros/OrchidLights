// Chapters 6 to 8: the raw desk, the plan, the 3D editor and the autopilot.
import { api, clipOf, launch, mark, open, reset, run, shot, unmark } from './lib.mjs'

const only = process.argv[2]
async function step(name, fn) {
  if (only && !name.includes(only)) return
  try {
    await fn()
  } catch (e) {
    console.error(`!! ${name}: ${e.message.split('\n')[0]}`)
  }
}

/** The sheet (modal) currently open: the nearest boxed ancestor of a node in it. */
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

await step('mesa', async () => {
  const page = await open(browser, { hash: '#/mesa' })
  const order = page.getByPlaceholder('1 THRU 10 AT FULL')
  for (const text of ['1 THRU 4 AT 50', '42 AT FULL', '50 THRU 52 AT 200']) {
    await order.fill(text)
    await order.press('Enter')
    await page.waitForTimeout(400)
  }
  const bar = page.locator('header').first()
  await mark(page, [
    { n: 1, loc: page.getByText('Universo', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 2, loc: page.getByRole('button', { name: 'Canales', exact: true }).locator('xpath=..'), at: 'b' },
    { n: 3, loc: page.getByRole('button', { name: 'DMX', exact: true }).locator('xpath=..'), at: 'b' },
    { n: 4, loc: page.getByText('Ir a', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 5, loc: page.getByRole('button', { name: 'Soltar universo' }), at: 'l' },
    { n: 6, box: { x: 236, y: 198, width: 772, height: 70 }, at: 'br' },
    { n: 7, loc: page.getByRole('button', { name: '1–96' }).locator('xpath=..'), at: 'tr' },
    { n: 8, loc: order, at: 'tl' },
    { n: 9, loc: page.getByRole('button', { name: 'ENTER' }).locator('xpath=..'), at: 'tr' },
    { n: 10, loc: bar.locator('.dump-badge'), at: 'b' },
  ])
  await shot(page, '06-mesa')
  await unmark(page)

  await bar.locator('.dump-badge').click()
  await page.waitForTimeout(700)
  await shot(page, '06-volcado', { clip: await sheetClip(page, page.getByText('Solo valores distintos de cero')) })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)

  await page.getByRole('button', { name: 'Fixtures', exact: true }).click()
  await page.waitForTimeout(700)
  await shot(page, '06-mesa-fixtures', { clip: { x: 216, y: 60, width: 1384, height: 640 } })
  await page.getByRole('button', { name: 'Soltar universo' }).click().catch(() => undefined)
  await page.waitForTimeout(400)
  await page.context().close()
})

await step('planta', async () => {
  await reset()
  await run('Rojo intenso', 'Pos · cruce')
  const page = await open(browser, { viewport: { width: 1600, height: 1000 }, hash: '#/planta' })
  await page.waitForTimeout(3500)
  await mark(page, [
    { n: 1, loc: page.getByText('Contra 1', { exact: true }).first().locator('xpath=..'), at: 'tr', pad: 8 },
    { n: 2, loc: page.getByText('Persecución', { exact: true }).first().locator('xpath=ancestor::button[1]'), at: 'tr' },
    { n: 3, loc: page.getByText(/^Sin colocar/).first().locator('xpath=ancestor::*[self::details or self::section or self::div][1]'), at: 'tr' },
    { n: 4, loc: page.getByText('Escenario', { exact: true }).last().locator('xpath=ancestor::*[self::details or self::section or self::div][1]'), at: 'tr' },
  ])
  await shot(page, '07-planta')
  await unmark(page)

  const label = await page.getByText('Wash L', { exact: true }).first().boundingBox()
  await page.mouse.click(label.x + label.width / 2, label.y - 16)
  await page.waitForTimeout(900)
  await shot(page, '07-planta-una')
  await page.context().close()

  /* Several at once: the tools that line lamps up. */
  const many = await open(browser, { viewport: { width: 1600, height: 1000 }, hash: '#/planta' })
  await many.waitForTimeout(2500)
  const a = await many.getByText('Par 1', { exact: true }).first().boundingBox()
  const b = await many.getByText('Par 4', { exact: true }).first().boundingBox()
  await many.mouse.move(a.x - 60, a.y - 70)
  await many.mouse.down()
  await many.mouse.move(b.x + b.width + 60, b.y + 30, { steps: 12 })
  await many.mouse.up()
  await many.waitForTimeout(900)
  await shot(many, '07-planta-varias')
  await many.context().close()
})

await step('editar3d', async () => {
  await reset()
  await run('Ámbar cálido', 'Pos · cruce')
  const page = await open(browser, { hash: '#/escenario' })
  await page.waitForTimeout(2500)
  await page.getByRole('button', { name: 'Editar', exact: true }).last().click()
  await page.waitForTimeout(1200)
  await page.mouse.click(768, 372)
  await page.waitForTimeout(1200)
  await mark(page, [
    { n: 1, loc: page.getByRole('button', { name: 'Listo', exact: true }), at: 'b' },
    { n: 2, loc: page.getByRole('button', { name: 'Mover', exact: true }), at: 'b' },
    { n: 3, loc: page.getByRole('button', { name: 'Girar', exact: true }), at: 'b' },
    { n: 4, loc: page.getByRole('button', { name: 'Quitar', exact: true }), at: 'b' },
    { n: 5, loc: page.getByLabel('Fixture que añadir al escenario'), at: 'b' },
  ])
  await shot(page, '08-editar')
  await unmark(page)
  await page.context().close()
})

await step('tabla', async () => {
  const page = await open(browser, { viewport: { width: 1600, height: 1000 }, hash: '#/funciones' })
  await page.locator('button', { hasText: 'Piloto (' }).click()
  await page.waitForTimeout(900)
  const propose = page.getByRole('button', { name: /^Proponer/ })
  await shot(page, '09-piloto-tabla', { clip: await sheetClip(page, propose) })
  /* The foot of the same sheet: layers, the count and what to leave in silence. */
  await page.getByText('En silencio, dejar').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await shot(page, '09-piloto-ajustes', { clip: await sheetClip(page, propose) })
  await page.context().close()
})

await step('regla', async () => {
  const page = await open(browser, { viewport: { width: 1600, height: 1200 }, hash: '#/funciones' })
  await page.locator('.fn-list').getByText('Persecución', { exact: true }).first().click()
  await page.waitForTimeout(1200)
  const rule = page.locator('.fn-detail .pilot-rule').first()
  const energy = rule.locator('.pilot-energy-pick').first()
  await mark(page, [
    { n: 1, loc: rule.locator('.segmented').first(), at: 'r' },
    { n: 2, loc: energy, at: 'tl' },
    { n: 3, loc: rule.getByText('Entra en', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 4, loc: rule.getByText('Mínimo (compases)', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 5, loc: rule.getByText('Máximo (0: sin límite)', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 6, loc: rule.getByText('Peso en el sorteo', { exact: true }).locator('xpath=..'), at: 'tr' },
    { n: 7, loc: rule.getByText('Tempo mientras suena', { exact: true }).locator('xpath=..'), at: 'tr' },
  ])
  await shot(page, '09-regla', { clip: await clipOf(page, rule, 18) })
  await page.context().close()
})

await browser.close()
