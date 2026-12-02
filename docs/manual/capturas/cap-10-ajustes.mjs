// Chapters 9 to 11: the assistant, paired devices, operator mode and themes.
//
// TOKEN is the desk's master key (~/.orchidlights/api-token of the demo
// daemon); FAKE is where server/test/ai-fake-provider.py listens, so the
// assistant can be shown working without spending a token.
import sharp from 'sharp'
import { join } from 'node:path'
import { OUT, api, launch, open, reset, run, shot } from './lib.mjs'

const TOKEN = process.env.TOKEN
const FAKE = process.env.FAKE ?? 'http://127.0.0.1:19989'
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
const browser = await launch()
const master = { storage: { 'orchid.token': TOKEN } }

await step('temas', async () => {
  await run('Azul noche', 'Pos · centro')
  const tiles = []
  for (const theme of ['light', 'grey', 'stage', 'blackout']) {
    const page = await open(browser, { storage: { 'orchid.theme': theme } })
    await page.waitForTimeout(500)
    const buffer = await page.screenshot({ clip: { x: 0, y: 0, width: 1600, height: 720 } })
    tiles.push(await sharp(buffer).resize({ width: 800 }).png().toBuffer())
    await page.context().close()
  }
  const gap = 12
  await sharp({ create: { width: 1600 + gap, height: 720 + gap, channels: 3, background: '#7a7a85' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % 2) * (800 + gap), top: Math.floor(i / 2) * (360 + gap) })))
    .png({ palette: true, quality: 92, effort: 10 })
    .toFile(join(OUT, '12-temas.png'))
  console.log('montage 12-temas')
  await reset()
})

await step('operador', async () => {
  await run('Azul noche')
  const page = await open(browser)
  await page.locator('header').getByRole('button', { name: 'Operador' }).click()
  await page.waitForTimeout(700)
  await shot(page, '11-operador', { clip: { x: 0, y: 0, width: 1600, height: 520 } })
  await page.context().close()
  await reset()
})

await step('dispositivos', async () => {
  const page = await open(browser, { viewport: { width: 1600, height: 1200 }, hash: `#token=${TOKEN}` })
  await page.locator('header').getByRole('button', { name: 'Ajustes' }).click()
  await page.waitForTimeout(500)
  await page.getByText('Móviles y tabletas que llegan a la mesa', { exact: false }).click()
  await page.waitForTimeout(900)
  await shot(page, '11-dispositivos', { clip: { x: 0, y: 0, width: 1600, height: 780 } })
  await page.getByPlaceholder('Truss izquierdo').fill('Truss izquierdo')
  await page.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await page.waitForTimeout(1200)
  await shot(page, '11-emparejar', { clip: { x: 0, y: 0, width: 1600, height: 980 } })
  await page.getByRole('button', { name: 'Hecho', exact: true }).click().catch(() => undefined)
  await page.waitForTimeout(600)
  await page.context().close()
  for (const device of (await api('GET', '/devices', undefined, TOKEN))?.devices ?? []) {
    await api('DELETE', `/devices/${device.id}`, undefined, TOKEN)
  }
})

await step('asistente', async () => {
  await api('PUT', '/ai/settings', {
    provider: 'anthropic',
    providers: { anthropic: { baseUrl: FAKE, key: 'sk-test-good-key-1234', model: 'claude-opus-5-5' } },
  }, TOKEN)
  const page = await open(browser, { hash: '#/asistente' })
  await page.waitForTimeout(800)
  await shot(page, '10-asistente-vacio', { clip: { x: 0, y: 0, width: 1600, height: 500 } })
  const box = page.getByPlaceholder('Qué quieres montar o cambiar…')
  await box.fill('Añade un dímer para la luz de sala en el universo 1 y una escena de prueba que lo encienda.')
  await page.waitForTimeout(300)
  await box.press('Enter')
  await page.waitForTimeout(9000)
  await shot(page, '10-asistente', { clip: { x: 0, y: 0, width: 1600, height: 560 } })
  await page.context().close()
  /* The fake model applied a document: take it back, the demo show is not its to keep. */
  await api('POST', '/undo')
  await api('PUT', '/ai/settings', { providers: { anthropic: { baseUrl: '', key: '' } } }, TOKEN)
})

await browser.close()
