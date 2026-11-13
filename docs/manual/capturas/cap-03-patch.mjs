// Chapter 3: the Patch screen -- universes, fixtures, groups, channels, audio.
import { api, clipOf, launch, mark, open, shot, unmark } from './lib.mjs'

const TALL = { width: 1600, height: 3200 }
const only = process.argv[2]

async function step(name, fn) {
  if (only && !name.includes(only)) return
  try {
    await fn()
  } catch (e) {
    console.error(`!! ${name}: ${e.message.split('\n')[0]}`)
  }
}

const browser = await launch()

async function patch(tab) {
  const page = await open(browser, { viewport: TALL, hash: '#/patch' })
  if (tab) {
    await page.getByRole('button', { name: new RegExp(`^${tab}`) }).first().click()
    await page.waitForTimeout(600)
  }
  return page
}

/** The card (rounded panel) an element lives in. */
const cardOf = (locator) => locator.locator('xpath=ancestor::*[contains(@class,"card") or self::section or self::article or self::details][1]')

await step('universo', async () => {
  const page = await patch()
  const name = page.getByLabel('Nombre del universo 1')
  const card = cardOf(name)
  await card.locator('summary').first().click()
  await page.waitForTimeout(400)
  const selects = card.locator('select')
  await mark(page, [
    { n: 1, loc: name, at: 'tr' },
    { n: 2, loc: selects.nth(0), at: 'tr' },
    { n: 3, loc: selects.nth(1), at: 'tr' },
    { n: 4, loc: card.locator('details').first(), at: 'tr' },
    { n: 5, loc: selects.nth(2), at: 'tr' },
    { n: 6, loc: card.getByText('Passthrough', { exact: false }), at: 'r' },
    { n: 7, loc: card.getByText('ver los 512 canales'), at: 'r' },
    { n: 8, loc: card.getByText('Eliminar universo'), at: 'l' },
  ])
  await shot(page, '03-universo', { clip: await clipOf(page, card, 14) })
  await unmark(page)

  await card.getByText('ver los 512 canales').click()
  await page.waitForTimeout(800)
  await shot(page, '03-mapa-universo', { clip: await clipOf(page, card, 14) })
  await page.context().close()
})

await step('perfiles', async () => {
  const page = await patch()
  const summary = page.locator('summary', { hasText: 'Perfiles de entrada' })
  await summary.click()
  const box = cardOf(summary)
  await box.locator('select').first().selectOption({ label: 'Behringer BCF2000' }).catch(() => undefined)
  await page.waitForTimeout(700)
  const clip = await clipOf(page, box, 14)
  clip.height = Math.min(clip.height, 760)
  await shot(page, '03-perfiles-entrada', { clip })
  await page.context().close()
})

await step('fixtures', async () => {
  const page = await patch('Fixtures')
  const first = page.locator('input[value="Par 1"]').first()
  const row = first.locator('xpath=ancestor::*[.//button][1]')
  const buttons = row.locator('button')
  await mark(page, [
    { n: 1, loc: first, at: 'tr' },
    { n: 2, loc: row.locator('select').first(), at: 't' },
    { n: 3, loc: row.locator('input').nth(1), at: 't' },
    { n: 4, loc: row.getByText('Mode 1', { exact: false }), at: 't' },
    { n: 5, loc: buttons.nth(0), at: 't' },
    { n: 6, loc: buttons.nth(1), at: 't' },
    { n: 7, loc: buttons.nth(2), at: 't' },
    { n: 8, loc: buttons.nth(3), at: 't' },
  ])
  const top = await page.getByText('Añadir fixtures', { exact: true }).boundingBox()
  await shot(page, '03-fixtures', { clip: { x: 226, y: top.y - 50, width: 1240, height: 560 } })
  await unmark(page)

  /* The add form, filled in the way the text walks through it. */
  await page.getByText('Añadir fixtures', { exact: true }).click()
  const form = cardOf(page.getByText('Añadir fixtures', { exact: true }))
  await form.getByPlaceholder('Buscar…').fill('martin')
  await page.waitForTimeout(400)
  const sel = form.locator('select')
  await sel.nth(0).selectOption({ label: 'Martin' }).catch(() => sel.nth(0).selectOption({ index: 1 }))
  await page.waitForTimeout(500)
  await sel.nth(1).selectOption({ label: 'MAC Aura' }).catch((e) => console.error('model', e.message.split('\n')[0]))
  await page.waitForTimeout(500)
  await sel.nth(2).selectOption({ index: 1 }).catch(() => undefined)
  await page.waitForTimeout(300)
  const inputs = form.locator('input')
  await mark(page, [
    { n: 1, loc: form.getByPlaceholder('Buscar…'), at: 'tr' },
    { n: 2, loc: sel.nth(1), at: 'tr' },
    { n: 3, loc: sel.nth(2), at: 'tr' },
    { n: 4, loc: sel.nth(3), at: 'tr' },
    { n: 5, loc: inputs.nth(1), at: 'tr' },
    { n: 6, loc: inputs.nth(2), at: 'tr' },
    { n: 7, loc: inputs.nth(3), at: 'tr' },
    { n: 8, loc: form.getByRole('button', { name: 'Añadir', exact: true }), at: 'l' },
  ])
  await shot(page, '03-anadir-fixtures', { clip: await clipOf(page, form, 14) })
  await unmark(page)

  await page.getByText('Asistente de panel RGB', { exact: true }).click()
  await page.waitForTimeout(400)
  await shot(page, '03-panel-rgb', { clip: await clipOf(page, cardOf(page.getByText('Asistente de panel RGB', { exact: true })), 14) })

  /* The tools under the list. */
  for (const [title, name] of [['Calculadora DIP', '03-dip'], ['Resumen del rig', '03-resumen-rig']]) {
    const head = page.getByText(title, { exact: true }).first()
    if ((await head.count()) === 0) continue
    await head.click().catch(() => undefined)
    await page.waitForTimeout(400)
    const clip = await clipOf(page, cardOf(head), 14)
    clip.height = Math.min(clip.height, 700)
    await shot(page, name, { clip })
  }
  await page.context().close()
})

await step('acciones', async () => {
  for (const [index, name] of [[2, '03-modificadores'], [1, '03-sustituir']]) {
    const page = await patch('Fixtures')
    const row = page.locator('input[value="Wash L"]').first().locator('xpath=ancestor::*[.//button][1]')
    const box = await row.boundingBox()
    await row.locator('button').nth(index).click()
    await page.waitForTimeout(900)
    await shot(page, name, { clip: { x: 226, y: box.y - 10, width: 1240, height: 520 } })
    await page.context().close()
  }
})

await step('grupos', async () => {
  const page = await patch('Grupos')
  const name = page.locator('input[value="Pares"]').first()
  await shot(page, '03-grupos', { clip: await clipOf(page, cardOf(name), 14) })
  await page.context().close()
})

await step('canales', async () => {
  const groups = await api('GET', '/channel-groups')
  if (groups.length === 0) {
    const fx = Object.fromEntries((await api('GET', '/fixtures')).map((f) => [f.name, f.id]))
    await api('POST', '/channel-groups', { name: 'Luz de sala', channels: [0, 1, 2, 3].map((channel) => ({ fixture: fx.Sala, channel })) })
  }
  const page = await open(browser, { viewport: { width: 1600, height: 900 }, hash: '#/patch' })
  await page.getByRole('button', { name: /^Canales/ }).first().click()
  await page.waitForTimeout(600)
  await shot(page, '03-canales', { clip: { x: 216, y: 60, width: 1260, height: 620 } })
  await page.context().close()
})

await browser.close()
