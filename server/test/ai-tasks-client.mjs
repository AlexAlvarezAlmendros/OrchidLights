// Las tareas de un toque del asistente, en un navegador de verdad, contra la
// mesa de verdad.
//
//   node server/test/ai-tasks-client.mjs <url-de-la-mesa> <captura.png>
//
// Entra en Funciones y pide las tres cosas desde donde viven: una botonera con
// las funciones elegidas, el programa de un script, y las reglas del piloto de
// lo que está sin marcar. De cada una imprime lo que vio -- los pasos que se
// pintaron y la frase del final -- y los errores de la consola del navegador.
// ai-tasks-smoke.sh decide si eso está bien; este fichero solo mira.

import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [base, shot] = process.argv.slice(2)
const url = `${base}/#/funciones`
const port = 9400 + Math.floor(Math.random() * 400)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/* Un perfil nuevo cada vez: con el de siempre, el service worker sirve el
   bundle que cacheó la última vez. */
const chrome = spawn(
  process.env.CHROME ?? 'google-chrome',
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-first-run',
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'orchid-ai-tasks-'))}`,
    `--remote-debugging-port=${port}`,
    '--window-size=1280,1000',
    url,
  ],
  { stdio: 'ignore' },
)

let target
for (let i = 0; i < 75 && !target; i++) {
  try {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    target = targets.find((t) => t.type === 'page' && t.url.startsWith(base))
  } catch {}
  await sleep(200)
}
if (!target) {
  chrome.kill()
  console.error('Chrome no abrió el puerto de depuración')
  process.exit(1)
}

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve) => {
  ws.onopen = resolve
})

let nextId = 1
const pending = new Map()
const errors = []
ws.onmessage = (event) => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message)
    pending.delete(message.id)
  }
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
    const { text, url: where } = message.params.entry
    if (!where?.endsWith('/favicon.ico')) errors.push(where ? `${text} (${new URL(where).pathname})` : text)
  }
  if (message.method === 'Runtime.exceptionThrown') {
    errors.push(message.params.exceptionDetails.exception?.description ?? 'excepción')
  }
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = nextId++
    pending.set(id, resolve)
    ws.send(JSON.stringify({ id, method, params }))
  })
const evaluate = async (expression) =>
  (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result
    ?.result?.value

await send('Log.enable')
await send('Runtime.enable')

const seen = {}
const done = async (ok, reason) => {
  const image = await send('Page.captureScreenshot', { format: 'png' })
  if (shot && image.result?.data) writeFileSync(shot, Buffer.from(image.result.data, 'base64'))
  console.log(JSON.stringify({ ok, ...(reason ? { reason } : {}), ...seen, errors }, null, 1))
  chrome.kill()
  process.exit(ok ? 0 : 1)
}

/** Espera a que la expresión sea cierta; si no llega, termina diciendo qué faltó. */
const until = async (expression, what, tries = 100) => {
  for (let i = 0; i < tries; i++) {
    if (await evaluate(expression)) return
    await sleep(200)
  }
  await done(false, `no apareció: ${what}`)
}

/* Por el principio de su texto: «Piloto» lleva detrás cuántas reglas hay. Y
   dentro de `where` cuando se da: la hoja de una tarea se abre encima de otra
   pantalla, que tiene sus propios botones. */
const button = (text, where = 'document') =>
  `[...${where}.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}))`
const click = async (text, where) => {
  await until(
    `(() => { const b = ${button(text, where)}; return !!b && !b.disabled })()`,
    `el botón «${text}»`,
  )
  await evaluate(`${button(text, where)}.click()`)
}
const SHEET = `document.querySelector('.ai-task')`

/** Pide la tarea que hay abierta y espera a su final: lo que hizo y en qué quedó. */
const ask = async (instruction) => {
  await until(`!!document.querySelector('.ai-task textarea')`, 'la hoja de la tarea')
  if (instruction) {
    await evaluate(`document.querySelector('.ai-task textarea').focus()`)
    await send('Input.insertText', { text: instruction })
  }
  await click('Hacerlo', SHEET)
  await until(
    `!!document.querySelector('.ai-task-result') || !!document.querySelector('.ai-task [role="alert"]')`,
    'el final de la tarea',
    150,
  )
  const end = await evaluate(`(() => ({
    pasos: [...document.querySelectorAll('.ai-task-steps li')].map((li) => li.innerText.trim()),
    resultado: document.querySelector('.ai-task-result')?.innerText.replace(/\\s+/g, ' ').trim() ?? null,
    fallo: document.querySelector('.ai-task [role="alert"]')?.innerText.trim() ?? null,
  }))()`)
  if (end.resultado === null) {
    seen.fallo = end
    await done(false, 'la tarea falló')
  }
  await click('Cerrar', SHEET)
  await until(`!document.querySelector('.ai-task')`, 'que la hoja se cerrase')
  return end
}

/* ---- una botonera con las elegidas ---------------------------------------- */

await click('Selección')
for (const name of ['Rojo', 'Azul', 'Verde', 'Humo']) {
  const label = JSON.stringify(`Elegir ${name}`)
  await until(`!!document.querySelector('input[aria-label=${label}]')`, `la casilla de ${name}`)
  await evaluate(`document.querySelector('input[aria-label=${label}]').click()`)
}
await click('Botonera con IA')
seen.botonera = await ask('')
await click('Selección')

/* ---- el programa de un script ---------------------------------------------- */

await click('Guion IA')
await click('Escribir con IA')
seen.script = await ask('Arranca la primera función y enciende el par')
seen.script.editor = await evaluate(
  `document.querySelector('textarea[placeholder^="wait:1000"]')?.value ?? null`,
)

/* ---- las reglas del piloto de lo que está sin marcar ------------------------- */

await click('Piloto')
await click('Proponer con IA')
seen.reglas = await ask('')

await done(true)
