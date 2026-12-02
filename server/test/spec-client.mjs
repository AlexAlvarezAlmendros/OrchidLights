/**
 * El documento declarativo, de ida y vuelta sobre un proyecto de verdad.
 *
 * Lo que se comprueba es la propiedad de la que cuelga todo lo demás: que un
 * proyecto exportado y vuelto a aplicar sobre una mesa vacía dé el mismo
 * proyecto. Sin eso, exportar y aplicar es una forma elaborada de corromper un
 * show, y nadie debería confiarle uno.
 *
 * Se compara por NOMBRE en los dos lados, nunca por id: los ids los reparte el
 * motor y no tienen por qué coincidir entre dos proyectos, así que compararlos
 * sería exigir algo que ni siquiera es cierto.
 *
 *   node server/test/spec-client.mjs <url-origen> <url-destino>
 */

import { applySpec, exportSpec, OrchidClient, SpecError } from '../../mcp/dist/index.js'

const [sourceUrl, targetUrl] = process.argv.slice(2)
if (!sourceUrl || !targetUrl) {
  console.error('uso: node spec-client.mjs <url-origen> <url-destino>')
  process.exit(2)
}

const source = new OrchidClient({ baseUrl: sourceUrl })
const target = new OrchidClient({ baseUrl: targetUrl })

let failures = 0

function check(what, ok, detail = '') {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${detail ? `  — ${detail}` : ''}`)
  if (!ok) failures++
}

/* ---- el piloto automático, puesto en el origen ------------------------- */

/* Las reglas cuelgan del id de la función en el daemon y de su nombre en el
   documento. Se marcan aquí unas cuantas, con valores que NO son los de
   fábrica, para que si algo se pierde por el camino se note: una regla que
   vuelve con sus valores por defecto ha dado la vuelta y no ha llevado nada. */
const marked = (await source.functions()).slice(0, 4)
await source.put(`/auto/rules/${marked[0].id}`, {
  role: 'look',
  energy: ['high'],
  enter: 'section',
  hold: { min: 4, max: 0 },
  weight: 3,
  speed: 2,
})
await source.put(`/auto/rules/${marked[1].id}`, { role: 'color', enter: 'bar' })
await source.put(`/auto/rules/${marked[2].id}`, { role: 'accent' })
await source.put('/auto/settings', {
  barsPerPhrase: 16,
  manualHold: 8,
  layers: { look: { order: 'sequence' }, accent: { enabled: true } },
  silence: { after: 10, function: marked[3].id },
})

/** Las reglas y los ajustes de una mesa, dichos por nombre de función. */
async function pilotOf(client) {
  const [auto, functions] = await Promise.all([client.auto(), client.functions()])
  const name = new Map(functions.map((fn) => [fn.id, fn.name]))
  const rules = auto.rules
    .map(({ function: id, ...rule }) => ({ name: name.get(id), ...rule }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
  const settings = structuredClone(auto.settings)
  settings.silence.function =
    settings.silence.function === null ? null : name.get(settings.silence.function)
  return { rules, settings }
}

const sourcePilot = await pilotOf(source)

/* ---- una rejilla y una matriz, puestas en el origen ------------------- */

/* El Sample no trae grupos ni matrices, así que comparar los suyos no
   probaba nada. Se le pone un grupo de cuatro PAR en un 2×2 desordenado a
   propósito y una matriz con valores que no son los de fábrica: si la vuelta
   pierde una celda, una mezcla o una propiedad, se nota. */
await applySpec(source, {
  orchidlights: 1,
  // Y una guía de estilo, con cambios sobre la suya: tiene que dar la vuelta
  // tal cual, y deshacerse con el documento (F13).
  style: {
    style: 1,
    extends: 'dj-fiesta',
    color: { bank: 'vivid', banned: ['magenta'] },
    effects: { maxSize: { high: 60 } },
  },
  fixtureGroups: [
    {
      name: 'Cuadro de PAR',
      size: { width: 2, height: 2 },
      cells: [
        { x: 1, y: 0, fixture: 'Stairville Led Par Group 1' },
        { x: 0, y: 0, fixture: 'Eurolite Led par Group 1' },
        { x: 1, y: 1, fixture: 'Stairville Led Par Group 2' },
        { x: 0, y: 1, fixture: 'Eurolite Led par Group 2' },
      ],
    },
  ],
  functions: [
    {
      name: 'Barrido del cuadro',
      type: 'RGBMatrix',
      group: 'Cuadro de PAR',
      algorithm: 'Stripes',
      blendMode: 'Mask',
      controlMode: 'White',
      properties: { orientation: 'Vertical' },
    },
  ],
}, {})

/* ---- ensayar no cambia nada ------------------------------------------- */

const spec = await exportSpec(source, { console: false })
check(
  'las reglas del piloto salen en su función, y los ajustes arriba',
  spec.functions.filter((fn) => fn.auto !== undefined).length === 3 &&
    spec.autopilot?.barsPerPhrase === 16 &&
    spec.autopilot?.silence?.function === marked[3].name,
  `${spec.functions.filter((fn) => fn.auto !== undefined).length} reglas, silencio en «${spec.autopilot?.silence?.function}»`,
)
check(
  'el origen se exporta entero',
  spec.fixtures.length > 0 && spec.functions.length > 0,
  `${spec.fixtures.length} fixtures, ${spec.functions.length} funciones`,
)

const before = await target.status()
const rehearsal = await applySpec(target, spec, { dryRun: true })
const after = await target.status()

check(
  'un dry-run propone trabajo',
  rehearsal.actions.length > 0,
  `${rehearsal.actions.length} acciones`,
)
check(
  'y no toca nada: un plan que se aplica solo no es un ensayo',
  after.fixtures === before.fixtures && after.functions === before.functions,
  `${before.fixtures}/${before.functions} → ${after.fixtures}/${after.functions}`,
)

/* ---- un documento malo se rechaza entero ------------------------------ */

const broken = structuredClone(spec)
broken.functions.push({
  name: 'Rota',
  type: 'Scene',
  values: [{ fixture: 'Una lámpara que no existe', channel: 0, value: 255 }],
})

let rejected = false
try {
  await applySpec(target, broken, {})
} catch (error) {
  rejected = error instanceof SpecError && error.problems.join().includes('que no existe')
}
check('un documento que nombra lo que no existe se rechaza', rejected)

const untouched = await target.status()
check(
  'y se rechaza ENTERO: no queda medio show aplicado',
  untouched.fixtures === before.fixtures && untouched.functions === before.functions,
  `${untouched.fixtures} fixtures, ${untouched.functions} funciones`,
)

/* ---- aplicar de verdad ------------------------------------------------ */

const first = await applySpec(target, spec, {})
check(
  'el documento se aplica sin un fallo',
  first.created > 0 && first.deleted === 0,
  `+${first.created} ~${first.updated} -${first.deleted}`,
)

const second = await applySpec(target, spec, { dryRun: true })
check(
  'y aplicarlo otra vez no tiene nada que hacer',
  second.actions.length === 0,
  second.actions.length > 0
    ? second.actions
        .slice(0, 5)
        .map((a) => `${a.kind} ${a.section} ${a.name}`)
        .join('; ')
    : 'idempotente',
)

/* ---- y lo reconstruido es lo mismo ------------------------------------ */

const back = await exportSpec(target, { console: false })

function sameNames(what, mine, theirs, key) {
  const left = new Set(mine.map(key))
  const right = new Set(theirs.map(key))
  const missing = [...left].filter((name) => !right.has(name))
  const extra = [...right].filter((name) => !left.has(name))
  check(
    `${what}: los mismos nombres a los dos lados`,
    missing.length === 0 && extra.length === 0,
    missing.length || extra.length
      ? `faltan ${missing.slice(0, 3).join(', ') || '—'}; sobran ${extra.slice(0, 3).join(', ') || '—'}`
      : `${mine.length}`,
  )
}

sameNames('fixtures', spec.fixtures, back.fixtures, (f) => f.name)
sameNames('funciones', spec.functions, back.functions, (f) => f.name)
sameNames('universos', spec.universes, back.universes, (u) => u.name)

const address = (f) => `${f.name}@U${f.universe}:${f.address}`
sameNames('direcciones DMX', spec.fixtures, back.fixtures, address)

const profile = (f) => `${f.name}: ${f.manufacturer}/${f.model}/${f.mode}`
sameNames('perfiles y modos', spec.fixtures, back.fixtures, profile)

/* Las escenas, valor a valor. Es lo que de verdad hace un show: si esto se
   pierde, el rig se enciende con otros colores y todo lo demás da igual. */
const rebuilt = new Map(back.functions.map((fn) => [fn.name, fn]))
const scenes = spec.functions.filter((fn) => fn.type === 'Scene')
const shape = (fn) =>
  JSON.stringify(
    (fn?.values ?? [])
      .map((value) => [value.fixture, String(value.channel), value.value])
      .sort((a, b) => String(a).localeCompare(String(b))),
  )

const different = scenes.filter((fn) => shape(fn) !== shape(rebuilt.get(fn.name)))
check(
  'las escenas llevan los mismos valores, canal por canal',
  different.length === 0,
  different.length === 0
    ? `${scenes.length} escenas`
    : `distintas: ${different.slice(0, 3).map((fn) => fn.name).join(', ')}`,
)

const chasers = spec.functions.filter((fn) => fn.type === 'Chaser')
const steps = (fn) =>
  JSON.stringify((fn?.steps ?? []).map((step) => [step.function, step.fadeIn, step.hold, step.fadeOut]))
const brokenChasers = chasers.filter((fn) => steps(fn) !== steps(rebuilt.get(fn.name)))
check(
  'los chasers llevan los mismos pasos, en el mismo orden',
  brokenChasers.length === 0,
  brokenChasers.length === 0
    ? `${chasers.length} chasers`
    : `distintos: ${brokenChasers.slice(0, 3).map((fn) => fn.name).join(', ')}`,
)
const modes = (fn) => JSON.stringify([fn?.fadeInMode, fn?.fadeOutMode, fn?.durationMode])
const changedModes = chasers.filter((fn) => modes(fn) !== modes(rebuilt.get(fn.name)))
check(
  'y con sus modos de velocidad: un documento exportado no los cambia',
  changedModes.length === 0,
  changedModes.length === 0
    ? chasers.map((fn) => `${fn.name}: ${fn.durationMode ?? 'default'}`).slice(0, 3).join(', ')
    : `distintos: ${changedModes.slice(0, 3).map((fn) => fn.name).join(', ')}`,
)

/* Cada cabeza de un EFX con su desfase, su sentido y su modo, y la
   propagación. El Sample tiene cabezas al revés: hasta que el documento supo
   escribirlas, volvían todas hacia delante y este test no lo veía. */
const efxs = spec.functions.filter((fn) => fn.type === 'EFX')
const headsOf = (fn) =>
  JSON.stringify([
    fn?.propagation,
    (fn?.heads ?? []).map((h) => [h.fixture, h.head ?? 0, h.offset ?? 0, h.reverse ?? false, h.mode]),
  ])
const brokenEfx = efxs.filter((fn) => headsOf(fn) !== headsOf(rebuilt.get(fn.name)))
const reversed = efxs.flatMap((fn) => fn.heads ?? []).filter((h) => h.reverse).length
check(
  'los EFX llevan las mismas cabezas, con su desfase, su sentido y su modo',
  efxs.length > 0 && brokenEfx.length === 0,
  brokenEfx.length === 0
    ? `${efxs.length} EFX, ${reversed} cabezas al revés`
    : `distintos: ${brokenEfx.slice(0, 3).map((fn) => fn.name).join(', ')}`,
)

/* La rejilla de cada grupo y el cuerpo de cada matriz. La rejilla es lo que
   decide hacia dónde corre una matriz; hasta que el documento la escribió,
   volvía como una fila con una celda por fixture. */
const gridOf = (group) =>
  JSON.stringify([
    group?.size,
    [...(group?.cells ?? [])]
      .map((c) => [c.y, c.x, c.fixture, c.head ?? 0])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  ])
const rebuiltGroups = new Map((back.fixtureGroups ?? []).map((g) => [g.name, g]))
const brokenGrids = (spec.fixtureGroups ?? []).filter(
  (g) => gridOf(g) !== gridOf(rebuiltGroups.get(g.name)),
)
check(
  'los grupos llevan la misma rejilla, celda a celda',
  brokenGrids.length === 0,
  brokenGrids.length === 0
    ? `${(spec.fixtureGroups ?? []).length} grupos, ${(spec.fixtureGroups ?? []).reduce((n, g) => n + (g.cells?.length ?? 0), 0)} celdas`
    : `distintos: ${brokenGrids.slice(0, 3).map((g) => g.name).join(', ')}`,
)
const matrices = spec.functions.filter((fn) => fn.type === 'RGBMatrix')
const matrixOf = (fn) =>
  JSON.stringify([fn?.group, fn?.algorithm, fn?.blendMode, fn?.controlMode, fn?.properties])
const brokenMatrices = matrices.filter((fn) => matrixOf(fn) !== matrixOf(rebuilt.get(fn.name)))
check(
  'las matrices llevan su mezcla, su modo de control y sus propiedades',
  brokenMatrices.length === 0,
  brokenMatrices.length === 0
    ? `${matrices.length} matrices`
    : `distintas: ${brokenMatrices.slice(0, 3).map((fn) => fn.name).join(', ')}`,
)

const targetStyle = (await target.get('/style')).style
check(
  'la guía de estilo da la vuelta tal cual, con lo que cambia sobre la suya',
  spec.style !== undefined && JSON.stringify(targetStyle) === JSON.stringify(spec.style),
  JSON.stringify(targetStyle),
)

/* El piloto, con las mismas reglas en las mismas funciones. Por nombre: los
   ids de un lado y del otro no tienen por qué coincidir, y aquí no coinciden. */
const targetPilot = await pilotOf(target)
check(
  'las reglas del piloto llegan enteras, cada una a su función',
  JSON.stringify(targetPilot.rules) === JSON.stringify(sourcePilot.rules),
  targetPilot.rules.map((rule) => `${rule.name}: ${rule.role}`).join(', '),
)
check(
  'y los ajustes también, con la función del silencio por su nombre',
  JSON.stringify(targetPilot.settings) === JSON.stringify(sourcePilot.settings),
  `frase de ${targetPilot.settings.barsPerPhrase}, silencio en «${targetPilot.settings.silence.function}»`,
)

/* ---- y se deshace entero, de una vez --------------------------------- */

/* El documento son cientos de llamadas, más de las 200 que guarda el anillo.
   Sin lotes se comía su propio principio y no había vuelta atrás; ahora es
   una entrada, que un undo quita entera y un redo devuelve entera. */
check(
  'el documento entero deja UNA entrada de undo',
  first.undoSteps === 1 && first.undoOverflowed === false,
  `${first.undoSteps} entradas para ${first.actions.length} acciones`,
)

const history = await target.get('/history')
const sealed = history.entries.at(-1)
check(
  'y esa entrada lleva dentro más ediciones de las que caben en el anillo',
  (sealed?.edits ?? 0) > 200,
  `${sealed?.edits} ediciones en «${sealed?.label}»`,
)

await target.post('/undo', {})
const undone = await exportSpec(target, { console: false })
check(
  'un solo undo devuelve la mesa a como estaba antes de aplicar',
  undone.fixtures.length === 0 && undone.functions.length === 0,
  `${undone.fixtures.length} fixtures, ${undone.functions.length} funciones`,
)
const emptied = await target.auto()
check(
  'guía incluida: el proyecto se queda sin ella',
  (await target.get('/style')).style === null && undone.style === undefined,
  JSON.stringify((await target.get('/style')).style),
)
check(
  'piloto incluido: ni una regla, y los ajustes de fábrica',
  emptied.rules.length === 0 && emptied.settings.barsPerPhrase === 8 && undone.autopilot === undefined,
  `${emptied.rules.length} reglas, frase de ${emptied.settings.barsPerPhrase}`,
)

await target.post('/redo', {})
const redone = await exportSpec(target, { console: false })
const redoneScenes = new Map(redone.functions.map((fn) => [fn.name, fn]))
check(
  'y un solo redo lo trae de vuelta, escenas incluidas valor a valor',
  redone.fixtures.length === spec.fixtures.length
    && redone.functions.length === spec.functions.length
    && scenes.every((fn) => shape(fn) === shape(redoneScenes.get(fn.name))),
  `${redone.fixtures.length} fixtures, ${redone.functions.length} funciones`,
)
check(
  'y la guía vuelve con él',
  JSON.stringify(redone.style) === JSON.stringify(spec.style),
  JSON.stringify(redone.style),
)
const restored = await pilotOf(target)
check(
  'y el piloto con él',
  JSON.stringify(restored) === JSON.stringify(sourcePilot),
  `${restored.rules.length} reglas`,
)

/* ---- un chaser escrito a mano cuenta los tiempos de sus pasos ---------- */

/* Un chaser nace con la duración en «común» y 0 ms. Si el documento no dice
   el modo, los tiempos de sus pasos no contaban y el chaser saltaba de paso
   sin parar: no daba error, daba una persecución que parpadea. Lo escriben así
   el asistente y el ejemplo del repositorio. Aquí se mira con la mesa
   corriendo: qué paso suena, y cuándo cambia. */
const [sceneA, sceneB] = scenes
const handwritten = {
  orchidlights: 1,
  functions: [
    {
      name: 'Prueba de tiempos',
      type: 'Chaser',
      steps: [
        { function: sceneA.name, fadeIn: 0, hold: 1500, fadeOut: 0 },
        { function: sceneB.name, fadeIn: 0, hold: 1500, fadeOut: 0 },
      ],
    },
  ],
}
await applySpec(target, handwritten, {})
const timed = (await target.functions()).find((fn) => fn.name === 'Prueba de tiempos')
const timedBody = await target.get(`/functions/${timed.id}/body`)
check(
  'un chaser sin modos, con tiempos en los pasos, queda en «por paso»',
  timedBody.durationMode === 'perstep'
    && timedBody.fadeInMode === 'perstep'
    && timedBody.fadeOutMode === 'perstep',
  `${timedBody.fadeInMode}/${timedBody.fadeOutMode}/${timedBody.durationMode}`,
)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const stepNow = async () =>
  (await target.functions()).find((fn) => fn.id === timed.id)?.step
await target.post(`/functions/${timed.id}/start`, {})
const started = Date.now()
const early = []
for (const at of [200, 500, 800, 1100]) {
  await sleep(Math.max(0, started + at - Date.now()))
  early.push(await stepNow())
}
await sleep(Math.max(0, started + 2000 - Date.now()))
const later = await stepNow()
await target.post(`/functions/${timed.id}/stop`, {})
check(
  'y corriendo se queda en su primer paso lo que dice, y luego pasa al segundo',
  early.every((step) => step === 0) && later === 1,
  `pasos a 0,2/0,5/0,8/1,1 s: ${early.join(', ')}; a 2 s: ${later}`,
)

const again = await applySpec(target, handwritten, { dryRun: true })
check(
  'y aplicarlo otra vez no tiene nada que hacer',
  again.actions.length === 0,
  `${again.actions.length} acciones`,
)

/* ---- un EFX con desfase por cabeza, mirado en el DMX -------------------- */

/* Dos escáneres en un círculo de solo pan, el segundo desfasado 180°. Con el
   desfase escrito, sus pans van en espejo alrededor del centro: suman 2 × 127
   en cada instante y se separan. Sin él irían a la par, que es lo que hacía
   el documento: ocho cabezas en un bloque en vez de una ola. */
const scanners = spec.fixtures.filter((f) => f.model === 'DJScan250').slice(0, 2)
const mirrored = {
  orchidlights: 1,
  functions: [
    {
      name: 'Prueba de desfase',
      type: 'EFX',
      duration: 2000,
      algorithm: 'Circle',
      geometry: { width: 60, height: 0, xOffset: 127, yOffset: 127, rotation: 0, startOffset: 0 },
      // En minúsculas a propósito: es como lo escribe una persona.
      propagation: 'parallel',
      heads: [
        { fixture: scanners[0].name, mode: 'Position' },
        { fixture: scanners[1].name, offset: 180, mode: 'position' },
      ],
    },
  ],
}
await applySpec(target, mirrored, {})
const wave = (await target.functions()).find((fn) => fn.name === 'Prueba de desfase')
const waveBody = await target.get(`/functions/${wave.id}/body`)
check(
  'un EFX escrito con desfase por cabeza lo lleva en la mesa',
  waveBody.heads?.length === 2 && waveBody.heads[1].offset === 180
    && waveBody.heads.every((h) => h.mode === 'Position'),
  JSON.stringify(waveBody.heads?.map((h) => [h.name, h.offset, h.mode])),
)

const pans = async () => {
  const dmx = await target.get(`/universes/${scanners[0].universe}/dmx`)
  return scanners.map(
    (s) => dmx.active.find((c) => c.fixtureName === s.name && c.channelName === 'Pan')?.value,
  )
}
await target.post(`/functions/${wave.id}/start`, {})
await sleep(300)
const samples = []
for (let i = 0; i < 8; i++) {
  samples.push(await pans())
  await sleep(130)
}
await target.post(`/functions/${wave.id}/stop`, {})
const sums = samples.map(([a, b]) => (a ?? 0) + (b ?? 0))
const spread = Math.max(...samples.map(([a, b]) => Math.abs((a ?? 0) - (b ?? 0))))
check(
  'y corriendo, las dos cabezas van en espejo y no a la par',
  sums.every((sum) => Math.abs(sum - 254) <= 6) && spread >= 30,
  `pan A+B: ${sums.join(', ')}; máxima separación ${spread}`,
)

const waveAgain = await applySpec(target, mirrored, { dryRun: true })
check(
  'y aplicarlo otra vez no tiene nada que hacer',
  waveAgain.actions.length === 0,
  `${waveAgain.actions.length} acciones`,
)

/* ---- la rejilla de un grupo de barras, y una matriz encima ---------------- */

/* Dos barras de tres cabezas. Al crear el grupo, el daemon ponía una fixture
   por columna y el motor tendía sus cabezas desde ahí: la segunda barra
   empezaba encima de la primera y se perdían cabezas. Ahora cada cabeza
   tiene su celda. Y un tamaño sin celdas recoloca los miembros en él, en vez
   de aceptarse y no hacer nada. */
const bars = {
  orchidlights: 1,
  fixtures: [
    { name: 'Tribar A', manufacturer: 'Cameo', model: 'Tribar 200 IR', mode: '9-Channel', universe: 2, address: 1 },
    { name: 'Tribar B', manufacturer: 'Cameo', model: 'Tribar 200 IR', mode: '9-Channel', universe: 2, address: 10 },
  ],
  fixtureGroups: [{ name: 'Tribares', fixtures: ['Tribar A', 'Tribar B'] }],
}
await applySpec(target, bars, {})
const groupNamed = async (name) => (await target.fixtureGroups()).find((g) => g.name === name)
const ids = new Map((await target.fixtures()).map((f) => [f.id, f.name]))
const layout = (group) =>
  [...group.cells]
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((c) => `${c.x},${c.y}:${ids.get(c.fixture).slice(-1)}${c.head}`)
    .join(' ')
const row = await groupNamed('Tribares')
check(
  'un grupo de barras nuevo da a cada cabeza su celda',
  row.size.width === 6 && row.size.height === 1 && row.cells.length === 6
    && layout(row) === '0,0:A0 1,0:A1 2,0:A2 3,0:B0 4,0:B1 5,0:B2',
  `${row.size.width}×${row.size.height}: ${layout(row)}`,
)

await applySpec(target, { orchidlights: 1, fixtureGroups: [{ name: 'Tribares', size: { width: 3, height: 2 } }] }, {})
const square = await groupNamed('Tribares')
check(
  'y un tamaño sin celdas lo recoloca: una barra por fila',
  square.size.width === 3 && square.size.height === 2
    && layout(square) === '0,0:A0 1,0:A1 2,0:A2 0,1:B0 1,1:B1 2,1:B2',
  `${square.size.width}×${square.size.height}: ${layout(square)}`,
)

const sweep = {
  orchidlights: 1,
  functions: [
    {
      name: 'Barrido de prueba',
      type: 'RGBMatrix',
      group: 'Tribares',
      algorithm: 'Stripes',
      blendMode: 'additive',
      controlMode: 'RGB',
      properties: { orientation: 'Vertical' },
    },
  ],
}
await applySpec(target, sweep, {})
const swept = (await target.functions()).find((fn) => fn.name === 'Barrido de prueba')
const sweptBody = await target.get(`/functions/${swept.id}/body`)
const orientation = sweptBody.properties?.find((p) => p.name === 'orientation')?.value
check(
  'una matriz escrita con mezcla, modo y propiedades los lleva en la mesa',
  sweptBody.blendMode === 'Additive' && sweptBody.controlMode === 'RGB' && orientation === 'Vertical',
  `${sweptBody.blendMode}, ${sweptBody.controlMode}, orientation ${orientation}`,
)

let refusal = ''
try {
  await applySpec(target, {
    orchidlights: 1,
    functions: [{ name: 'Barrido de prueba', type: 'RGBMatrix', properties: { orientation: 'Diagonal' } }],
  }, {})
} catch (error) {
  refusal = String(error.message ?? error)
}
check(
  'y una propiedad que el script no admite se rechaza, en vez de guardarse y no hacer nada',
  refusal.includes('must be one of'),
  refusal.slice(0, 120) || 'se aceptó',
)

const gridAgain = await applySpec(target, { ...bars, ...sweep, fixtureGroups: [
  { name: 'Tribares', fixtures: ['Tribar A', 'Tribar B'], size: { width: 3, height: 2 }, cells: square.cells.map((c) => ({ x: c.x, y: c.y, fixture: ids.get(c.fixture), head: c.head })) },
] }, { dryRun: true })
check(
  'y aplicarlo otra vez, rejilla incluida, no tiene nada que hacer',
  gridAgain.actions.length === 0,
  gridAgain.actions.map((a) => `${a.name}: ${a.detail}`).join('; ') || '0 acciones',
)

/* ---- un speed dial escrito en el documento, y movido -------------------- */

/* En el origen, que tiene consola: el destino arrancó vacío y un proyecto sin
   Virtual Console no tiene dónde poner un widget. Un dial creado por la API
   no movía nada, porque nada podía decirle qué mover. Se le dice un chaser
   del Sample en duración común, se mueve el dial por WebSocket como lo mueve
   la web, y la duración del chaser tiene que ser la del dial. */
const common = []
for (const fn of chasers) {
  if (fn.durationMode === 'common') common.push(fn)
}
const paced = common[0]

/* Como lo aplica el asistente: otra pasada mientras algo quede «al volver a
   aplicar» (un marco nuevo espera a sus hijos; un proyecto de QLC+ 4, a sus
   ids), y como mucho cuatro. */
async function applyInPasses(client, doc) {
  const done = []
  for (let pass = 0; pass < 4; pass++) {
    const report = await applySpec(client, doc, {})
    done.push(...report.actions)
    if (!report.actions.some((a) => a.detail?.includes('al volver a aplicar'))) break
  }
  return done
}

// El Sample es de QLC+ 4: sus widgets no tienen id, y la consola se edita por
// id (regla 6 de AGENTS.md). El documento se los asigna en su primera pasada.
// El dial va dentro de su marco principal, que no tiene nombre, como lo
// escribe el exportador.
const dialDoc = {
  orchidlights: 1,
  console: {
    widgets: [
      {
        type: 'frame',
        children: [
          {
            type: 'speeddial',
            caption: 'Tempo de prueba',
            speedTargets: [{ function: paced.name }],
            speedMs: 1000,
            speedInputs: [{ control: 'tap', universe: 1, channel: 7 }],
          },
        ],
      },
    ],
  },
}
const dialPasses = await applyInPasses(source, dialDoc)
check(
  'en un proyecto de QLC+ 4, el documento asigna primero los ids de la consola',
  dialPasses[0]?.detail?.startsWith('ids para los widgets'),
  dialPasses.map((a) => `${a.kind} ${a.name}`).join('; '),
)
const vc = await source.get('/vc')
const dialWidget = vc.children[0].children.find((w) => w.caption === 'Tempo de prueba')
check(
  'un speed dial escrito con su función, su tiempo y su tap los lleva en la mesa',
  dialWidget?.speedTargets?.length === 1 && dialWidget.speedTargets[0].duration === 6
    && dialWidget.speedMs === 1000 && dialWidget.speedInputs?.[0]?.control === 'tap',
  JSON.stringify({ targets: dialWidget?.speedTargets, ms: dialWidget?.speedMs, inputs: dialWidget?.speedInputs }),
)

const turned = await new Promise((resolve) => {
  const socket = new WebSocket(`${sourceUrl.replace(/^http/, 'ws')}/ws`)
  const done = (outcome) => {
    socket.close()
    resolve(outcome)
  }
  const timer = setTimeout(() => done('sin respuesta'), 3000)
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (message.type === 'hello') {
      socket.send(JSON.stringify({ type: 'speeddial', id: dialWidget.id, value: 250 }))
      setTimeout(() => {
        clearTimeout(timer)
        done('ok')
      }, 300)
    } else if (message.type === 'error') {
      clearTimeout(timer)
      done(message.error)
    }
  })
  socket.addEventListener('error', () => done('error del socket'))
})
const pacedNow = (await source.functions()).find((fn) => fn.name === paced.name)
check(
  'y movido a 250 ms, el chaser que mueve dura 250 ms',
  turned === 'ok' && pacedNow?.duration === 250,
  `${turned}; «${paced.name}» dura ${pacedNow?.duration} ms`,
)

const dialBack = await exportSpec(source, { console: true })
const exportedDial = dialBack.console?.widgets?.[0]?.children?.find(
  (w) => w.caption === 'Tempo de prueba',
)
check(
  'y vuelve en el documento, con la función por su nombre',
  exportedDial?.speedTargets?.[0]?.function === paced.name,
  JSON.stringify(exportedDial?.speedTargets),
)
const dialAgain = await applySpec(source, dialDoc, { dryRun: true })
check(
  'y aplicarlo otra vez no tiene nada que hacer',
  dialAgain.actions.length === 0,
  dialAgain.actions.map((a) => `${a.name}: ${a.detail}`).join('; ') || '0 acciones',
)

/* ---- una consola escrita a mano, sobre un proyecto que no tenía ----------- */

/* El destino nació en el daemon y no tiene Virtual Console. El documento
   tampoco hacía nada con ella: GET /vc contestaba 404 y se daba por vista. Y
   donde sí había consola, los marcos de primer nivel de un documento escrito
   a mano —como el ejemplo de las instrucciones del asistente— se buscaban en
   la raíz, se creaban dentro del marco principal y cada pasada creaba otro,
   sin hijos. */
const consoleDoc = {
  orchidlights: 1,
  console: {
    widgets: [
      {
        type: 'frame',
        caption: 'LOOKS',
        children: [
          { type: 'button', caption: 'UNO', functionId: sceneA.name, action: 'Toggle', background: '#1e3a8a' },
          { type: 'button', caption: 'DOS', functionId: sceneB.name, action: 'Toggle', background: '#7c2d12' },
        ],
      },
    ],
  },
}
await applyInPasses(target, consoleDoc)
const count = (node, test) =>
  (test(node) ? 1 : 0) + (node.children ?? []).reduce((n, child) => n + count(child, test), 0)
const built = await target.get('/vc')
const frames = count(built, (w) => w.caption === 'LOOKS')
const buttons = count(built, (w) => w.type === 'button' && ['UNO', 'DOS'].includes(w.caption))
check(
  'una consola escrita a mano se monta entera en un proyecto que no tenía: un marco, dos botones',
  frames === 1 && buttons === 2,
  `${frames} marcos LOOKS, ${buttons} botones`,
)
const consoleAgain = await applySpec(target, consoleDoc, { dryRun: true })
check(
  'y aplicarla otra vez no tiene nada que hacer',
  consoleAgain.actions.length === 0,
  consoleAgain.actions.map((a) => `${a.kind} ${a.name}`).join('; ') || '0 acciones',
)

/* ---- el pulso, un EFX relativo y un fader de ajuste ----------------------- */

/* Tres cosas que el documento no podía decir: a qué tempo va el show (y un
   chaser en Beats sin pulso no avanza), que una figura va encima de una
   posición en vez de sola, y un fader que mueve el tamaño de un efecto. */
await applySpec(target, { orchidlights: 1, beat: { source: 'internal', bpm: 128 } }, {})
const beatNow = await target.get('/beat')
const beatBack = await exportSpec(target, {})
check(
  'el pulso del documento llega a la mesa y vuelve en el export',
  beatNow.source === 'internal' && beatNow.bpm === 128
    && beatBack.beat?.source === 'internal' && beatBack.beat?.bpm === 128,
  `mesa ${beatNow.source} ${beatNow.bpm}; export ${JSON.stringify(beatBack.beat)}`,
)

const relativeDoc = {
  orchidlights: 1,
  functions: [{ name: 'Prueba de desfase', type: 'EFX', relative: true, dimmerControl: true }],
}
await applySpec(target, relativeDoc, {})
const relativeBody = await target.get(`/functions/${wave.id}/body`)
check(
  'un EFX relativo y con control de dimmer los lleva en la mesa',
  relativeBody.relative === true && relativeBody.dimmerControl === true,
  `relative ${relativeBody.relative}, dimmerControl ${relativeBody.dimmerControl}`,
)

const faderConsole = {
  widgets: [
    {
      type: 'frame',
      caption: 'LOOKS',
      children: [
        {
          type: 'slider',
          caption: 'TAMAÑO',
          sliderMode: 'Adjust',
          adjust: { function: 'Prueba de desfase', attribute: 1 },
        },
      ],
    },
  ],
}
await applyInPasses(target, { orchidlights: 1, console: faderConsole })
const find = (node, caption) =>
  node.caption === caption
    ? node
    : (node.children ?? []).map((child) => find(child, caption)).find(Boolean)
const fader = find(await target.get('/vc'), 'TAMAÑO')
check(
  'un fader de ajuste escrito en el documento mueve el atributo del EFX',
  fader?.sliderMode === 'adjust' && fader?.adjust?.function === wave.id && fader?.adjust?.attribute === 1,
  JSON.stringify({ mode: fader?.sliderMode, adjust: fader?.adjust }),
)

const allAgain = await applySpec(
  target,
  { ...relativeDoc, beat: { source: 'internal', bpm: 128 }, console: faderConsole },
  { dryRun: true },
)
check(
  'y los tres, aplicados otra vez, no tienen nada que hacer',
  allAgain.actions.length === 0,
  allAgain.actions.map((a) => `${a.name}: ${a.detail}`).join('; ') || '0 acciones',
)

console.log(failures === 0 ? '\nPASS' : `\nFAIL: ${failures}`)
process.exit(failures === 0 ? 0 : 1)
