// Chapter 4: functions -- the list, the common editor and one editor per type.
import { api, clipOf, functionIds, launch, mark, open, reset, run, shot, unmark } from './lib.mjs'

const TALL = { width: 1600, height: 3000 }
const only = process.argv[2]

async function step(name, fn) {
  if (only && !name.includes(only)) return
  try {
    await fn()
  } catch (e) {
    console.error(`!! ${name}: ${e.message.split('\n')[0]}`)
  }
}

await reset()
await run('Azul noche')
const ids = await functionIds()
const browser = await launch()

/** A fresh page with one function's editor open. */
async function editor(name, viewport = TALL) {
  const page = await open(browser, { viewport, hash: '#/funciones' })
  await page.locator('.fn-list').getByText(name, { exact: true }).first().click()
  await page.waitForTimeout(1300)
  return page
}

/** The part of the editor that belongs to the type: under the pilot rule (or
 *  the common fields), above the delete button. */
async function bodyClip(page, maxHeight = 1400) {
  const detail = page.locator('.fn-detail').first()
  const box = await detail.boundingBox()
  const rule = detail.locator('.pilot-rule').first()
  const anchor = (await rule.count()) ? rule : detail.getByRole('button', { name: 'Clonar' })
  const a = await anchor.boundingBox()
  const del = await detail.getByRole('button', { name: 'Eliminar función' }).boundingBox()
  const top = a.y + a.height + 6
  return { x: box.x, y: top, width: box.width, height: Math.min(del.y - 10 - top, maxHeight) }
}

await step('lista', async () => {
  const page = await open(browser, { hash: '#/funciones' })
  const list = page.locator('.fn-list')
  const row = list.getByText('Azul noche', { exact: true }).locator('xpath=ancestor::*[contains(@class,"table-row")][1]')
  await mark(page, [
    { n: 1, loc: page.getByPlaceholder('Nombre de función'), at: 'tr' },
    { n: 2, loc: list.locator('select').first(), at: 'tr' },
    { n: 3, loc: page.getByRole('button', { name: 'Selección' }), at: 'b' },
    { n: 4, loc: page.locator('button', { hasText: 'Piloto (' }), at: 'b' },
    { n: 5, loc: page.getByRole('button', { name: /Nueva función/ }), at: 'b' },
    { n: 6, loc: page.locator('.palettes summary').first(), at: 'r' },
    { n: 7, loc: page.locator('.folder-title').first(), at: 'r' },
    { n: 8, loc: row.locator('.linkish').first(), at: 'r' },
    { n: 9, loc: row.locator('button').last(), at: 'l' },
  ])
  await shot(page, '04-lista')
  await unmark(page)
  await page.getByRole('button', { name: /Nueva función/ }).click()
  await page.waitForTimeout(500)
  const dialog = page.getByText('Nueva función', { exact: true }).last().locator('xpath=ancestor::*[.//button[text()="Crear"]][1]')
  await shot(page, '04-nueva-funcion', { clip: await clipOf(page, dialog, 20) })
  await page.context().close()
})

await step('comun', async () => {
  const page = await editor('Azul noche')
  const d = page.locator('.fn-detail').first()
  const field = (label) => d.getByText(label, { exact: true }).first().locator('xpath=..')
  await mark(page, [
    { n: 1, loc: field('Nombre'), at: 'tr' },
    { n: 2, loc: field('Entrada (ms)'), at: 't' },
    { n: 3, loc: field('Salida (ms)'), at: 't' },
    { n: 4, loc: field('Duración (ms)'), at: 't' },
    { n: 5, loc: field('Carpeta'), at: 't' },
    { n: 6, loc: field('Orden'), at: 't' },
    { n: 7, loc: field('Dirección'), at: 't' },
    { n: 8, loc: field('Tempo'), at: 't' },
    { n: 9, loc: d.getByRole('button', { name: 'Clonar' }), at: 'b' },
    { n: 10, loc: d.getByText('Arrancar con el show'), at: 'b' },
    { n: 11, loc: d.getByRole('button', { name: '¿Dónde se usa?' }), at: 'b' },
    { n: 12, loc: d.locator('.pilot-rule').first(), at: 'tr' },
  ])
  const box = await d.boundingBox()
  const rule = await d.locator('.pilot-rule').first().boundingBox()
  await shot(page, '04-editor-comun', { clip: { x: box.x, y: box.y, width: box.width, height: rule.y + rule.height + 16 - box.y } })
  await unmark(page)

  await shot(page, '04-escena', { clip: await bodyClip(page, 470) })

  /* The tools at the foot of a scene. */
  const tools = d.locator('.channel-tools').first()
  await tools.locator('summary').first().click().catch(() => tools.click())
  await page.waitForTimeout(500)
  const a = await d.locator('.channel-add').first().boundingBox()
  const t = await tools.boundingBox()
  await shot(page, '04-escena-herramientas', { clip: { x: box.x, y: a.y - 12, width: box.width, height: t.y + t.height + 12 - (a.y - 12) } })

  await d.getByRole('button', { name: '¿Dónde se usa?' }).click()
  await page.waitForTimeout(800)
  const top = await d.getByRole('button', { name: 'Clonar' }).boundingBox()
  await shot(page, '04-donde-se-usa', { clip: { x: box.x, y: top.y - 12, width: box.width, height: 260 } })
  await page.context().close()
})

for (const [name, file, max] of [
  ['Entrada de público', '04-chaser', 900],
  ['Círculo cabezas', '04-efx', 900],
  ['Ola de color', '04-matriz', 900],
  ['Fiesta', '04-coleccion', 600],
  ['Guion de apertura', '04-script', 700],
  ['Show de apertura', '04-show', 900],
]) {
  await step(file, async () => {
    const page = await editor(name)
    if (file === '04-chaser') {
      const selects = page.locator('.fn-detail .chaser-steps').locator('xpath=preceding-sibling::*[1]').locator('select')
      const modes = (await selects.count()) >= 3 ? selects : page.locator('.fn-detail select').filter({ hasText: 'Por paso' })
      for (let i = 0; i < 3; i++) await modes.nth(i).selectOption({ label: 'Por paso' }).catch((e) => console.error('modo', e.message.split('\n')[0]))
      await page.waitForTimeout(900)
    }
    if (file === '04-efx') {
      await page.getByRole('button', { name: 'Repartir offsets' }).click()
      await page.waitForTimeout(700)
    }
    await shot(page, file, { clip: await bodyClip(page, max) })
    await page.context().close()
  })
}

await step('secuencia', async () => {
  const body = await api('GET', `/functions/${ids['Barrido de cabezas']}/body`)
  const page = await editor('Barrido de cabezas')
  if ((body.steps ?? []).length === 0) {
    for (let i = 0; i < 3; i++) {
      await page.getByRole('button', { name: '+ Añadir paso' }).click()
      await page.waitForTimeout(700)
    }
  }
  await shot(page, '04-secuencia', { clip: await bodyClip(page, 900) })
  await page.context().close()
})

await step('palettes', async () => {
  const page = await open(browser, { viewport: TALL, hash: '#/funciones' })
  const pal = page.locator('.palettes').first()
  await pal.locator('summary').first().click()
  await page.waitForTimeout(400)
  const existing = await api('GET', '/palettes')
  if ((existing.palettes ?? []).length < 3) {
    for (const [type, name] of [['Color', 'Rojo corporativo'], ['PanTilt', 'Centro de pista'], ['Dimmer', 'Media luz']]) {
      if ((existing.palettes ?? []).some((x) => x.name === name)) continue
      await pal.locator('select').first().selectOption(type).catch(() => pal.locator('select').first().selectOption({ label: type }))
      await pal.getByPlaceholder('Corporativo').fill(name).catch(() => pal.locator('input').first().fill(name))
      await pal.getByRole('button', { name: 'Crear' }).click()
      await page.waitForTimeout(600)
    }
  }
  await pal.locator('.palette-row .linkish').first().click()
  await page.waitForTimeout(600)
  const clip = await clipOf(page, pal, 12)
  clip.height = Math.min(clip.height, 900)
  await shot(page, '04-palettes', { clip })
  await page.context().close()
})

await step('seleccion', async () => {
  const page = await open(browser, { hash: '#/funciones' })
  await page.getByRole('button', { name: 'Selección' }).click()
  await page.waitForTimeout(400)
  for (const name of ['Color rojo', 'Color cian', 'Color magenta']) {
    await page.getByLabel(`Elegir ${name}`).check()
    await page.waitForTimeout(200)
  }
  await shot(page, '04-seleccion', { clip: { x: 216, y: 60, width: 1384, height: 520 } })
  await page.context().close()
})

await browser.close()
