// Chapter 7 (second half): the 3D stage, lit, and its three fixed views.
import sharp from 'sharp'
import { join } from 'node:path'
import { OUT, api, functionIds, launch, open, reset, run, shot } from './lib.mjs'

/** Several pictures side by side in one file. */
async function montage(name, buffers, cols, gap = 12) {
  const imgs = await Promise.all(buffers.map((b) => sharp(b).png().toBuffer({ resolveWithObject: true })))
  const w = Math.max(...imgs.map((i) => i.info.width))
  const h = Math.max(...imgs.map((i) => i.info.height))
  const rows = Math.ceil(imgs.length / cols)
  await sharp({ create: { width: cols * w + (cols - 1) * gap, height: rows * h + (rows - 1) * gap, channels: 3, background: '#0b0c10' } })
    .composite(imgs.map((img, i) => ({ input: img.data, left: (i % cols) * (w + gap), top: Math.floor(i / cols) * (h + gap) })))
    .png({ palette: true, quality: 92, effort: 10 })
    .toFile(join(OUT, `${name}.png`))
  console.log('montage', name)
}

await reset()
await run('Ámbar cálido', 'Pos · cruce')
const fn = await functionIds()
await api('POST', `/functions/${fn['Paso 3 · frente']}/start`)

const browser = await launch()
const page = await open(browser, { hash: '#/escenario' })
await page.waitForTimeout(2500)
await shot(page, '08-escenario')

const views = []
for (const view of ['Cenital', 'Frontal', 'Lateral']) {
  await page.getByRole('button', { name: view, exact: true }).click()
  await page.waitForTimeout(1500)
  views.push(await page.screenshot({ clip: { x: 430, y: 170, width: 800, height: 560 } }))
}
await montage('08-vistas', views, 3)

await browser.close()
await reset()
