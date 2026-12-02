/**
 * El planificador, contra una mesa de mentira.
 *
 * Lo que se prueba aquí es lo que no se ve corriendo el smoke test: que un
 * documento malo se rechace ENTERO antes de tocar nada, y que uno bueno no
 * proponga trabajo que no hay. Las dos cosas son fáciles de romper sin que se
 * note, porque un plan de más se aplica sin dar error y un plan de menos deja
 * el proyecto a medias y tampoco lo da.
 */

import { afterEach, describe, expect, it } from 'vitest'
import { OrchidClient } from '../src/client.js'
import { SpecError, efxMode, impliedSpeedModes, planApply } from '../src/spec/apply.js'
import { completeRule, exportAutopilot, exportRule } from '../src/spec/auto.js'
import { ChannelNames } from '../src/spec/channels.js'
import { Resolver } from '../src/spec/resolver.js'
import type { ShowSpec, WidgetSpec } from '../src/spec/types.js'

/** Una mesa con lo justo, servida desde un objeto. */
interface Call {
  method: string
  path: string
  body: unknown
}

function desk(overrides: Record<string, unknown> = {}, calls: Call[] = []): OrchidClient {
  const answers: Record<string, unknown> = {
    '/fixtures': [
      {
        id: 0,
        name: 'Cabeza L',
        manufacturer: 'Martin',
        model: 'MAC Aura',
        mode: 'Standard',
        universe: 1,
        address: 1,
        channels: 14,
      },
    ],
    '/fixtures/0': {
      id: 0,
      name: 'Cabeza L',
      channelList: [
        { index: 0, name: 'Pan' },
        { index: 1, name: 'Tilt' },
        { index: 6, name: 'Dimmer' },
        { index: 7, name: 'Dimmer' },
      ],
    },
    '/functions': [{ id: 3, name: 'Azul', type: 'Scene', fadeIn: 0, fadeOut: 0, duration: 0 }],
    '/functions/3/body': { values: [] },
    '/universes': [{ id: 1, name: 'Universe 1' }],
    '/fixture-groups': [],
    '/plan': {
      grid: { width: 5, height: 3, depth: 5, units: 'meters' },
      background: false,
      pointOfView: 'top',
      fixtures: [],
    },
    '/project': { path: '', name: '', directory: '', modified: false, startupFunction: -1 },
    '/io': {
      outputPlugins: [{ name: 'ArtNet', lines: ['eth0'] }],
      inputPlugins: [{ name: 'MIDI', lines: ['BCF2000'] }],
      inputProfiles: ['Behringer BCF2000'],
    },
    '/library/Martin/MAC%20Aura': {
      manufacturer: 'Martin',
      model: 'MAC Aura',
      modes: [{ name: 'Standard', channels: 14 }],
    },
    ...overrides,
  }

  const client = new OrchidClient({ baseUrl: 'http://mesa.de.mentira' })
  // Interceptado en request(): todo lo tipado de arriba pasa por aquí, así que
  // el código bajo prueba es el de verdad y no una copia.
  Object.defineProperty(client, 'request', {
    configurable: true, // recordingDesk la envuelve para apuntar las escrituras
    value: async (method: string, path: string, body?: unknown) => {
      calls.push({ method, path, body })
      // Una escritura contesta lo que el test diga con «POST /ruta», y si no,
      // un objeto vacío: aquí importa lo que se mandó, no lo que volvió.
      if (method !== 'GET') return answers[`${method} ${path}`] ?? {}
      if (path in answers) return answers[path]
      const error = new Error(`404 ${path}`)
      throw error
    },
  })
  return client
}

const base: ShowSpec = { orchidlights: 1 }

describe('el plan rechaza el documento entero antes de tocar nada', () => {
  it('un nombre repetido, porque no dice a cuál se refiere', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      functions: [
        { name: 'Azul', type: 'Scene' },
        { name: 'Azul', type: 'Chaser' },
      ],
    })
    expect(problems).toContain('functions: "Azul" aparece dos veces')
  })

  it('una fixture que ningún sitio va a crear', async () => {
    const { problems, actions } = await planApply(desk(), {
      ...base,
      functions: [
        { name: 'Nueva', type: 'Scene', values: [{ fixture: 'Fantasma', channel: 0, value: 255 }] },
      ],
    })
    expect(problems.join()).toContain('"Fantasma", que no existe')
    // Y ni una acción: se rechaza entero, no a medias.
    expect(actions).toEqual([])
  })

  it('pero acepta lo que este mismo documento crea después', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      fixtures: [
        {
          name: 'Nueva',
          manufacturer: 'Martin',
          model: 'MAC Aura',
          mode: 'Standard',
          universe: 1,
          address: 100,
        },
      ],
      functions: [
        { name: 'Escena', type: 'Scene', values: [{ fixture: 'Nueva', channel: 0, value: 255 }] },
      ],
    })
    expect(problems).toEqual([])
  })

  it('un plugin que esta máquina no tiene, diciendo cuáles hay', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      universes: [{ name: 'Universe 1', output: { plugin: 'Art-Net', line: 'eth0' } }],
    })
    expect(problems.join()).toContain('no tiene el plugin "Art-Net"')
    expect(problems.join()).toContain('ArtNet')
  })

  it('una línea que ese plugin no tiene', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      universes: [{ name: 'Universe 1', output: { plugin: 'ArtNet', line: 'eth9' } }],
    })
    expect(problems.join()).toContain('no tiene la línea "eth9"')
  })

  it('un perfil que no está en la librería, antes de patchear nada', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      fixtures: [
        {
          name: 'Rara',
          manufacturer: 'Acme',
          model: 'Nada',
          mode: 'X',
          universe: 1,
          address: 200,
        },
      ],
    })
    expect(problems.join()).toContain('"Acme/Nada"')
  })

  it('un modo que ese perfil no tiene, diciendo los que sí', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      fixtures: [
        {
          name: 'Otra',
          manufacturer: 'Martin',
          model: 'MAC Aura',
          mode: 'Mode 1',
          universe: 1,
          address: 200,
        },
      ],
    })
    expect(problems.join()).toContain('no tiene el modo "Mode 1"')
    expect(problems.join()).toContain('Standard')
  })

  it('un dímer genérico cuyo modo no dice cuántos canales tiene', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      fixtures: [
        {
          name: 'Dimmer',
          manufacturer: 'Generic',
          model: 'Generic',
          mode: 'Normal',
          universe: 1,
          address: 300,
        },
      ],
    })
    expect(problems.join()).toContain('cuántos canales tiene')
  })

  it('cambiar el tipo de una función, que sería borrarla', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      functions: [{ name: 'Azul', type: 'Chaser' }],
    })
    expect(problems.join()).toContain('es Scene en el proyecto y Chaser en el documento')
  })

  it('una versión del formato que esto no entiende', async () => {
    const { problems } = await planApply(desk(), { orchidlights: 99 })
    expect(problems.join()).toContain('entiende 1')
  })
})

describe('el plan no propone trabajo que no hay', () => {
  it('un documento que describe lo que ya hay no tiene acciones', async () => {
    const { actions, problems } = await planApply(desk(), {
      ...base,
      universes: [{ name: 'Universe 1' }],
      stage: { width: 5, height: 3, depth: 5, units: 'meters' },
      fixtures: [
        {
          name: 'Cabeza L',
          manufacturer: 'Martin',
          model: 'MAC Aura',
          mode: 'Standard',
          universe: 1,
          address: 1,
        },
      ],
      functions: [{ name: 'Azul', type: 'Scene', values: [] }],
    })
    expect(problems).toEqual([])
    expect(actions).toEqual([])
  })

  it('mover una fixture de dirección es un update, no un remap', async () => {
    const { actions } = await planApply(desk(), {
      ...base,
      fixtures: [
        {
          name: 'Cabeza L',
          manufacturer: 'Martin',
          model: 'MAC Aura',
          mode: 'Standard',
          universe: 1,
          address: 20,
        },
      ],
    })
    expect(actions).toHaveLength(1)
    expect(actions[0]?.kind).toBe('update')
    expect(actions[0]?.detail).toContain('U1@20')
    expect(actions[0]?.detail).not.toContain('remap')
  })

  it('cambiar de modo sí es un remap, porque cambia qué significa cada canal', async () => {
    const { actions } = await planApply(
      desk({
        '/library/Martin/MAC%20Aura': {
          manufacturer: 'Martin',
          model: 'MAC Aura',
          modes: [
            { name: 'Standard', channels: 14 },
            { name: 'Extended', channels: 25 },
          ],
        },
      }),
      {
        ...base,
        fixtures: [
          {
            name: 'Cabeza L',
            manufacturer: 'Martin',
            model: 'MAC Aura',
            mode: 'Extended',
            universe: 1,
            address: 1,
          },
        ],
      },
    )
    expect(actions[0]?.detail).toContain('remap')
  })
})

describe('lo que el documento no menciona sobrevive', () => {
  const empty: ShowSpec = { ...base, fixtures: [], functions: [] }

  it('sin prune no se borra nada', async () => {
    const { actions } = await planApply(desk(), empty)
    expect(actions.filter((action) => action.kind === 'delete')).toEqual([])
  })

  it('con prune se borra lo que sobra, y se dice qué', async () => {
    const { actions } = await planApply(desk(), empty, { prune: true })
    const deleted = actions.filter((action) => action.kind === 'delete').map((a) => a.name)
    expect(deleted).toContain('Cabeza L')
    expect(deleted).toContain('Azul')
  })

  it('una sección ausente no borra nada aunque haya prune', async () => {
    const { actions } = await planApply(desk(), { ...base, fixtures: [] }, { prune: true })
    const deleted = actions.filter((action) => action.kind === 'delete').map((a) => a.name)
    expect(deleted).toContain('Cabeza L')
    // functions no aparece en el documento, así que la función sigue ahí.
    expect(deleted).not.toContain('Azul')
  })
})

describe('los canales se dicen por nombre cuando el nombre no miente', () => {
  it('un nombre único va y vuelve', async () => {
    const names = await ChannelNames.of(desk(), [0])
    expect(names.write(0, 0)).toBe('Pan')
    expect(names.read(0, 'Pan')).toBe(0)
  })

  it('un nombre repetido se escribe con el número', async () => {
    const names = await ChannelNames.of(desk(), [0])
    // El perfil tiene dos canales llamados "Dimmer": decirlo por nombre
    // apuntaría a uno de los dos y nadie sabría a cuál.
    expect(names.write(0, 6)).toBe(6)
    expect(names.write(0, 7)).toBe(7)
    expect(names.read(0, 'Dimmer')).toBeUndefined()
  })

  it('un nombre que la fixture no tiene se dice, no se adivina', async () => {
    const names = await ChannelNames.of(desk(), [0])
    expect(names.read(0, 'Zoom')).toBeUndefined()
    expect(names.known(0)).toEqual(['Pan', 'Tilt'])
  })
})

describe('las diferencias fantasma no llegan al plan', () => {
  it('la rejilla de un grupo no cambia por el orden de las claves', async () => {
    // El daemon serializa alfabéticamente: {"height":1,"width":4}. El documento
    // se escribe como se lee: {width: 4, height: 1}. Son la misma rejilla.
    const { actions } = await planApply(
      desk({
        '/fixture-groups': [
          { id: 0, name: 'Frontales', size: { height: 1, width: 4 }, fixtures: [0] },
        ],
      }),
      {
        ...base,
        fixtureGroups: [
          { name: 'Frontales', fixtures: ['Cabeza L'], size: { width: 4, height: 1 } },
        ],
      },
    )
    expect(actions).toEqual([])
  })

  it('pero el orden de los pasos de un chaser sí cuenta', async () => {
    const two = {
      '/functions': [
        { id: 3, name: 'A', type: 'Scene' },
        { id: 4, name: 'B', type: 'Scene' },
        { id: 5, name: 'Ch', type: 'Chaser' },
      ],
      '/functions/5/body': {
        steps: [
          { function: 3, fadeIn: 0, hold: 0, fadeOut: 0 },
          { function: 4, fadeIn: 0, hold: 0, fadeOut: 0 },
        ],
      },
      '/functions/3/body': { values: [] },
      '/functions/4/body': { values: [] },
    }
    const { actions } = await planApply(desk(two), {
      ...base,
      functions: [{ name: 'Ch', type: 'Chaser', steps: [{ function: 'B' }, { function: 'A' }] }],
    })
    expect(actions.map((a) => a.detail)).toContain('2 pasos')
  })
})

/**
 * Una mesa de mentira que además apunta lo que se le escribe. Las lecturas
 * salen de `answers`; las escrituras se guardan y contestan vacío.
 */
function recordingDesk(answers: Record<string, unknown>) {
  const writes: { method: string; path: string; body: unknown }[] = []
  const client = desk(answers)
  const read = (client as unknown as { request: (m: string, p: string) => Promise<unknown> })
    .request
  Object.defineProperty(client, 'request', {
    value: async (method: string, path: string, body?: unknown) => {
      if (method === 'GET') return read(method, path)
      writes.push({ method, path, body })
      return {}
    },
  })
  return { client, writes }
}

describe('los tiempos de los pasos de un chaser cuentan', () => {
  // Dos escenas y lo que la mesa tiene ya, o no, de un chaser «Ch».
  const scenes = [
    { id: 3, name: 'A', type: 'Scene' },
    { id: 4, name: 'B', type: 'Scene' },
  ]
  const sceneBodies = { '/functions/3/body': { values: [] }, '/functions/4/body': { values: [] } }
  const twoSteps: ShowSpec['functions'] = [
    {
      name: 'Ch',
      type: 'Chaser',
      steps: [
        { function: 'A', fadeIn: 0, hold: 2000, fadeOut: 0 },
        { function: 'B', fadeIn: 0, hold: 2000, fadeOut: 0 },
      ],
    },
  ]

  it('un chaser nuevo con tiempos en los pasos se crea en «por paso»', async () => {
    // Sin esto el chaser nace en duración común 0 y salta de paso sin parar.
    // Las acciones escriben con el cliente con el que se planificó; el resolver
    // ve la mesa de después, donde el chaser ya tiene id.
    const after = recordingDesk({
      '/functions': scenes,
      ...sceneBodies,
      '/functions/5/body': { steps: [] },
    })
    const { actions } = await planApply(after.client, { ...base, functions: twoSteps })
    const resolver = new Resolver(
      desk({ '/functions': [...scenes, { id: 5, name: 'Ch', type: 'Chaser' }] }),
    )
    for (const action of actions) await action.run(resolver)

    const modes = after.writes.find((w) => w.method === 'PATCH' && w.path === '/functions/5')
    expect(modes?.body).toMatchObject({
      fadeInMode: 'perstep',
      fadeOutMode: 'perstep',
      durationMode: 'perstep',
    })
    const steps = after.writes.filter((w) => w.method === 'POST' && w.path === '/functions/5/steps')
    expect(steps.map((w) => w.body)).toEqual([
      { function: 3, fadeIn: 0, hold: 2000, fadeOut: 0 },
      { function: 4, fadeIn: 0, hold: 2000, fadeOut: 0 },
    ])
  })

  it('uno que ya estaba en duración común pasa a «por paso», y el plan lo dice', async () => {
    const { actions } = await planApply(
      desk({
        '/functions': [...scenes, { id: 5, name: 'Ch', type: 'Chaser', duration: 0 }],
        ...sceneBodies,
        '/functions/5/body': {
          fadeInMode: 'default',
          fadeOutMode: 'default',
          durationMode: 'common',
          steps: [
            { function: 3, fadeIn: 0, hold: 2000, fadeOut: 0 },
            { function: 4, fadeIn: 0, hold: 2000, fadeOut: 0 },
          ],
        },
      }),
      { ...base, functions: twoSteps },
    )
    expect(actions.map((a) => a.detail).join()).toContain('durationMode → perstep')
  })

  it('aplicarlo dos veces no hace nada la segunda', async () => {
    const { actions } = await planApply(
      desk({
        '/functions': [...scenes, { id: 5, name: 'Ch', type: 'Chaser' }],
        ...sceneBodies,
        '/functions/5/body': {
          fadeInMode: 'perstep',
          fadeOutMode: 'perstep',
          durationMode: 'perstep',
          steps: [
            { function: 3, fadeIn: 0, hold: 2000, fadeOut: 0, duration: 2000 },
            { function: 4, fadeIn: 0, hold: 2000, fadeOut: 0, duration: 2000 },
          ],
        },
      }),
      { ...base, functions: twoSteps },
    )
    expect(actions).toEqual([])
  })

  it('lo que el documento dice manda: un modo escrito o una duración común', () => {
    const steps = [{ function: 'A', fadeIn: 500, hold: 1500, fadeOut: 500 }]
    expect(impliedSpeedModes({ name: 'Ch', type: 'Chaser', steps })).toEqual({
      fadeInMode: 'perstep',
      fadeOutMode: 'perstep',
      durationMode: 'perstep',
    })
    // Un modo escrito no se toca; los otros siguen a sus pasos.
    expect(
      impliedSpeedModes({ name: 'Ch', type: 'Chaser', steps, durationMode: 'common' }),
    ).toEqual({ fadeInMode: 'perstep', fadeOutMode: 'perstep' })
    // Una duración de la función es la del modo común: quien la escribe la quiere.
    expect(impliedSpeedModes({ name: 'Ch', type: 'Chaser', steps, duration: 4000 })).toEqual({
      fadeInMode: 'perstep',
      fadeOutMode: 'perstep',
    })
    // Pasos sin tiempos no piden nada, y una escena tampoco.
    expect(impliedSpeedModes({ name: 'Ch', type: 'Chaser', steps: [{ function: 'A' }] })).toEqual(
      {},
    )
    expect(impliedSpeedModes({ name: 'S', type: 'Scene', values: [] })).toEqual({})
  })

  it('un paso dicho por su duración lleva su hold, y la nota llega al paso', async () => {
    const after = recordingDesk({
      '/functions': scenes,
      ...sceneBodies,
      '/functions/5/body': { steps: [] },
    })
    const { actions } = await planApply(after.client, {
      ...base,
      functions: [
        {
          name: 'Ch',
          type: 'Chaser',
          steps: [{ function: 'A', fadeIn: 500, duration: 2000, note: 'Estrofa' }],
        },
      ],
    })
    const resolver = new Resolver(
      desk({ '/functions': [...scenes, { id: 5, name: 'Ch', type: 'Chaser' }] }),
    )
    for (const action of actions) await action.run(resolver)

    expect(after.writes).toContainEqual({
      method: 'POST',
      path: '/functions/5/steps',
      body: { function: 3, fadeIn: 500, hold: 1500, fadeOut: 0 },
    })
    expect(after.writes).toContainEqual({
      method: 'PATCH',
      path: '/functions/5/steps/0',
      body: { note: 'Estrofa' },
    })
  })
})

describe('cada cabeza de un EFX lleva su desfase, su sentido y su modo', () => {
  // Dos cabezas móviles y un EFX «Ola» que puede existir o no.
  const fixtures = [
    {
      id: 0,
      name: 'Cabeza L',
      manufacturer: 'Martin',
      model: 'MAC Aura',
      mode: 'Standard',
      universe: 1,
      address: 1,
      channels: 14,
    },
    {
      id: 1,
      name: 'Cabeza R',
      manufacturer: 'Martin',
      model: 'MAC Aura',
      mode: 'Standard',
      universe: 1,
      address: 15,
      channels: 14,
    },
  ]
  const geometry = {
    width: 40,
    height: 25,
    xOffset: 127,
    yOffset: 90,
    rotation: 0,
    startOffset: 0,
    xFrequency: 2,
    yFrequency: 3,
    xPhase: 90,
    yPhase: 0,
  }
  const wave: NonNullable<ShowSpec['functions']>[number] = {
    name: 'Ola',
    type: 'EFX',
    algorithm: 'Circle',
    propagation: 'Asymmetric',
    heads: [
      { fixture: 'Cabeza L', mode: 'Position' },
      { fixture: 'Cabeza R', offset: 180, reverse: true, mode: 'position' },
    ],
  }
  const existing = (heads: unknown[], extra: Record<string, unknown> = {}) => ({
    '/fixtures': fixtures,
    '/fixtures/1': { id: 1, name: 'Cabeza R', channelList: [] },
    '/functions': [{ id: 7, name: 'Ola', type: 'EFX' }],
    '/functions/7/body': {
      algorithm: 'Circle',
      geometry,
      propagation: 'Asymmetric',
      heads,
      ...extra,
    },
  })
  const settledHeads = [
    { fixture: 0, head: 0, offset: 0, reverse: false, mode: 'Position', name: 'Cabeza L' },
    { fixture: 1, head: 0, offset: 180, reverse: true, mode: 'Position', name: 'Cabeza R' },
  ]

  it('se escriben con `heads`, con ids y el modo como lo escribe el motor', async () => {
    const recorded = recordingDesk({
      '/fixtures': fixtures,
      '/fixtures/1': { id: 1, name: 'Cabeza R', channelList: [] },
      '/functions': [],
    })
    const { actions, problems } = await planApply(recorded.client, { ...base, functions: [wave] })
    expect(problems).toEqual([])
    const resolver = new Resolver(
      desk({ '/fixtures': fixtures, '/functions': [{ id: 7, name: 'Ola', type: 'EFX' }] }),
    )
    for (const action of actions) await action.run(resolver)

    const put = recorded.writes.find((w) => w.method === 'PUT' && w.path === '/functions/7/body')
    expect(put?.body).toEqual({
      algorithm: 'Circle',
      propagation: 'Asymmetric',
      heads: [
        { fixture: 0, head: 0, offset: 0, reverse: false, mode: 'Position' },
        { fixture: 1, head: 0, offset: 180, reverse: true, mode: 'Position' },
      ],
    })
  })

  it('aplicarlo dos veces no hace nada la segunda, aunque la geometría vaya a medias', async () => {
    const { actions } = await planApply(desk(existing(settledHeads)), {
      ...base,
      functions: [{ ...wave, geometry: { width: 40, height: 25 } }],
    })
    expect(actions).toEqual([])
  })

  it('un desfase distinto, y nada más, es trabajo', async () => {
    const shifted = structuredClone(settledHeads)
    shifted[1].offset = 90
    const { actions } = await planApply(desk(existing(shifted)), { ...base, functions: [wave] })
    expect(actions.map((a) => a.name)).toContain('Ola')
  })

  it('la propagación sola también es trabajo, y sin mirar mayúsculas', async () => {
    const parallel = await planApply(desk(existing(settledHeads, { propagation: 'Parallel' })), {
      ...base,
      functions: [{ name: 'Ola', type: 'EFX', propagation: 'serial' }],
    })
    expect(parallel.actions.map((a) => a.name)).toContain('Ola')

    const same_ = await planApply(desk(existing(settledHeads)), {
      ...base,
      functions: [{ name: 'Ola', type: 'EFX', propagation: 'asymmetric' }],
    })
    expect(same_.actions).toEqual([])
  })

  it('una cabeza que no dice su modo deja el que elija el motor', async () => {
    const dimmer = structuredClone(settledHeads)
    dimmer[0].mode = 'Dimmer'
    const { actions } = await planApply(desk(existing(dimmer)), {
      ...base,
      functions: [
        {
          ...wave,
          heads: [{ fixture: 'Cabeza L' }, { fixture: 'Cabeza R', offset: 180, reverse: true }],
        },
      ],
    })
    expect(actions).toEqual([])
  })

  it('el modo relativo y el control de dimmer se escriben, y solo cuando cambian', async () => {
    const recorded = recordingDesk(
      existing(settledHeads, { relative: false, dimmerControl: false }),
    )
    const { actions } = await planApply(recorded.client, {
      ...base,
      functions: [{ name: 'Ola', type: 'EFX', relative: true, dimmerControl: true }],
    })
    for (const action of actions) await action.run(new Resolver(recorded.client))
    expect(recorded.writes[0]?.body).toEqual({ relative: true, dimmerControl: true })

    const again = await planApply(
      desk(existing(settledHeads, { relative: true, dimmerControl: true })),
      { ...base, functions: [{ name: 'Ola', type: 'EFX', relative: true, dimmerControl: true }] },
    )
    expect(again.actions).toEqual([])
  })

  it('lo imposible se rechaza antes de tocar nada', async () => {
    await expect(
      planApply(desk({ '/fixtures': fixtures, '/functions': [] }), {
        ...base,
        functions: [
          {
            name: 'Ola',
            type: 'EFX',
            heads: [
              { fixture: 'Cabeza L', offset: 400 },
              { fixture: 'Cabeza L', mode: 'Zoom' },
            ],
          },
        ],
      }).then((plan) => plan.problems),
    ).resolves.toEqual([
      'functions: "Ola", cabeza 0 de "Cabeza L": el desfase va de 0 a 359 grados, no 400',
      'functions: "Ola", cabeza 0 de "Cabeza L": está dos veces',
      'functions: "Ola", cabeza 0 de "Cabeza L": el modo es Position, Dimmer o RGB, no "Zoom"',
    ])
    expect(efxMode('rgb')).toBe('RGB')
    expect(efxMode('Gobo')).toBeUndefined()
  })
})

describe('una matriz lleva su mezcla, su modo de control y las propiedades de su script', () => {
  const group = { id: 2, name: 'Barras', size: { width: 4, height: 1 }, fixtures: [0], cells: [] }
  const body = {
    algorithm: 'Stripes',
    fixtureGroup: 2,
    groupName: 'Barras',
    colors: ['#ff0000', ''],
    blendMode: 'Normal',
    controlMode: 'RGB',
    properties: [
      { name: 'orientation', type: 'list', values: ['Horizontal', 'Vertical'], value: 'Vertical' },
    ],
  }
  const desked = (overrides: Record<string, unknown> = {}) => ({
    '/fixture-groups': [group],
    '/functions': [{ id: 9, name: 'Barrido', type: 'RGBMatrix' }],
    '/functions/9/body': { ...body, ...overrides },
  })

  it('se escriben, y no solo el grupo, el algoritmo y los colores', async () => {
    const recorded = recordingDesk({ '/fixture-groups': [group], '/functions': [] })
    const { actions } = await planApply(recorded.client, {
      ...base,
      functions: [
        {
          name: 'Barrido',
          type: 'RGBMatrix',
          group: 'Barras',
          algorithm: 'Stripes',
          blendMode: 'Additive',
          controlMode: 'Dimmer',
          properties: { orientation: 'Vertical' },
        },
      ],
    })
    const resolver = new Resolver(
      desk({
        '/fixture-groups': [group],
        '/functions': [{ id: 9, name: 'Barrido', type: 'RGBMatrix' }],
      }),
    )
    for (const action of actions) await action.run(resolver)
    const put = recorded.writes.find((w) => w.method === 'PUT' && w.path === '/functions/9/body')
    expect(put?.body).toEqual({
      fixtureGroup: 2,
      algorithm: 'Stripes',
      blendMode: 'Additive',
      controlMode: 'Dimmer',
      properties: { orientation: 'Vertical' },
    })
  })

  it('aplicarla otra vez no hace nada: menos colores, mayúsculas o un número en texto', async () => {
    const { actions } = await planApply(desk(desked()), {
      ...base,
      functions: [
        {
          name: 'Barrido',
          type: 'RGBMatrix',
          group: 'Barras',
          colors: ['#FF0000'],
          blendMode: 'normal',
          controlMode: 'rgb',
          properties: { orientation: 'Vertical' },
        },
      ],
    })
    expect(actions).toEqual([])
  })

  it('una propiedad distinta, y nada más, es trabajo', async () => {
    const { actions } = await planApply(desk(desked()), {
      ...base,
      functions: [
        { name: 'Barrido', type: 'RGBMatrix', properties: { orientation: 'Horizontal' } },
      ],
    })
    expect(actions.map((a) => a.name)).toContain('Barrido')
  })
})

describe('la rejilla de un grupo es qué cabeza va en cada celda', () => {
  const fixtures = [
    {
      id: 0,
      name: 'Barra 1',
      manufacturer: 'X',
      model: 'Bar',
      mode: '4 cells',
      universe: 1,
      address: 1,
      channels: 12,
    },
    {
      id: 1,
      name: 'Barra 2',
      manufacturer: 'X',
      model: 'Bar',
      mode: '4 cells',
      universe: 1,
      address: 13,
      channels: 12,
    },
  ]
  // Dos barras de dos cabezas, una encima de otra: una columna por cabeza.
  const cells = [
    { x: 0, y: 0, fixture: 'Barra 1' },
    { x: 1, y: 0, fixture: 'Barra 1', head: 1 },
    { x: 0, y: 1, fixture: 'Barra 2' },
    { x: 1, y: 1, fixture: 'Barra 2', head: 1 },
  ]
  const stored = {
    id: 4,
    name: 'Muro',
    size: { width: 2, height: 2 },
    fixtures: [0, 1],
    // El daemon las da en su orden, no en el del documento.
    cells: [
      { x: 1, y: 1, fixture: 1, head: 1 },
      { x: 0, y: 0, fixture: 0, head: 0 },
      { x: 1, y: 0, fixture: 0, head: 1 },
      { x: 0, y: 1, fixture: 1, head: 0 },
    ],
  }

  it('un grupo nuevo con celdas se crea y luego se dibuja, con su tamaño', async () => {
    const recorded = recordingDesk({ '/fixtures': fixtures, '/fixture-groups': [] })
    const { actions, problems } = await planApply(recorded.client, {
      ...base,
      fixtureGroups: [{ name: 'Muro', fixtures: ['Barra 1', 'Barra 2'], cells }],
    })
    expect(problems).toEqual([])
    Object.defineProperty(recorded.client, 'post', {
      value: async (path: string, payload: unknown) => {
        recorded.writes.push({ method: 'POST', path, body: payload })
        return { id: 4 }
      },
    })
    const resolver = new Resolver(desk({ '/fixtures': fixtures }))
    for (const action of actions) await action.run(resolver)

    expect(recorded.writes).toContainEqual({
      method: 'PATCH',
      path: '/fixture-groups/4',
      body: {
        size: { width: 2, height: 2 },
        cells: [
          { x: 0, y: 0, fixture: 0, head: 0 },
          { x: 1, y: 0, fixture: 0, head: 1 },
          { x: 0, y: 1, fixture: 1, head: 0 },
          { x: 1, y: 1, fixture: 1, head: 1 },
        ],
      },
    })
  })

  it('las mismas celdas en otro orden no son trabajo', async () => {
    const { actions } = await planApply(
      desk({ '/fixtures': fixtures, '/fixture-groups': [stored] }),
      {
        ...base,
        fixtureGroups: [
          { name: 'Muro', fixtures: ['Barra 1', 'Barra 2'], size: { width: 2, height: 2 }, cells },
        ],
      },
    )
    expect(actions).toEqual([])
  })

  it('dos cabezas cambiadas de sitio sí lo son', async () => {
    const swapped = cells.map((cell) => (cell.y === 0 ? { ...cell, x: 1 - cell.x } : cell))
    const { actions } = await planApply(
      desk({ '/fixtures': fixtures, '/fixture-groups': [stored] }),
      {
        ...base,
        fixtureGroups: [{ name: 'Muro', cells: swapped }],
      },
    )
    expect(actions.map((a) => a.detail)).toContain('rejilla')
  })

  it('una rejilla imposible se rechaza antes de tocar nada', async () => {
    const { problems } = await planApply(desk({ '/fixtures': fixtures, '/fixture-groups': [] }), {
      ...base,
      fixtureGroups: [
        {
          name: 'Muro',
          fixtures: ['Barra 1', 'Barra 2'],
          size: { width: 2, height: 1 },
          cells: [
            { x: 0, y: 0, fixture: 'Barra 1' },
            { x: 0, y: 0, fixture: 'Barra 1', head: 1 },
            { x: 3, y: 0, fixture: 'Barra 1' },
          ],
        },
      ],
    })
    expect(problems).toEqual([
      'fixtureGroups: la celda (0,0) de "Muro" está dos veces',
      'fixtureGroups: la celda (3,0) de "Muro" cae fuera de una rejilla de 2×1',
      'fixtureGroups: la celda (3,0) de "Muro": la cabeza 0 de "Barra 1" ya tiene otra celda',
      'fixtureGroups: "Muro" tiene a "Barra 2" en fixtures y sin celda',
    ])
  })
})

describe('la consola de un documento escrito a mano empieza en el marco principal', () => {
  const looks: WidgetSpec = {
    type: 'frame',
    caption: 'LOOKS',
    children: [{ type: 'button', caption: 'AZUL', functionId: 'Azul' }],
  }
  const vc = (topChildren: unknown[], topId: number | undefined = 0) => ({
    '/vc': {
      type: 'virtualconsole',
      children: [
        { ...(topId === undefined ? {} : { id: topId }), type: 'frame', children: topChildren },
      ],
    },
  })

  it('un marco de primer nivel se crea dentro del marco principal', async () => {
    const recorded = recordingDesk(vc([]))
    Object.defineProperty(recorded.client, 'post', {
      value: async (path: string, payload: unknown) => {
        recorded.writes.push({ method: 'POST', path, body: payload })
        return { id: 5 }
      },
    })
    const { actions } = await planApply(recorded.client, { ...base, console: { widgets: [looks] } })
    for (const action of actions) await action.run(new Resolver(recorded.client))
    expect(recorded.writes[0]).toEqual({
      method: 'POST',
      path: '/vc/widgets',
      body: { type: 'frame', parent: 0 },
    })
  })

  it('y la vez siguiente se encuentra: se crean sus hijos, no otro marco', async () => {
    const { actions } = await planApply(
      desk(vc([{ id: 5, type: 'frame', caption: 'LOOKS', children: [] }])),
      { ...base, console: { widgets: [looks] } },
    )
    expect(actions.map((a) => `${a.kind} ${a.name}`)).toEqual(['create /LOOKS/AZUL'])
  })

  it('un proyecto de QLC+ 4, sin ids, recibe primero sus ids y nada más', async () => {
    const { actions } = await planApply(desk(vc([{ type: 'button', caption: 'X' }], undefined)), {
      ...base,
      console: { widgets: [looks] },
    })
    expect(actions.map((a) => a.detail)).toEqual([
      'ids para los widgets, que este proyecto no tiene; el resto, al volver a aplicar',
    ])
  })

  it('un proyecto sin consola crea sus widgets sin padre, y el daemon le monta una', async () => {
    const recorded = recordingDesk({})
    Object.defineProperty(recorded.client, 'post', {
      value: async (path: string, payload: unknown) => {
        recorded.writes.push({ method: 'POST', path, body: payload })
        return { id: 1 }
      },
    })
    const { actions } = await planApply(recorded.client, { ...base, console: { widgets: [looks] } })
    expect(actions.map((a) => a.detail)).toEqual(['frame; sus 1 hijos, al volver a aplicar'])
    for (const action of actions) await action.run(new Resolver(recorded.client))
    expect(recorded.writes[0]).toEqual({
      method: 'POST',
      path: '/vc/widgets',
      body: { type: 'frame' },
    })
  })
})

describe('el pulso va en el documento', () => {
  it('se escribe lo que difiere, y nada si ya está', async () => {
    const recorded = recordingDesk({ '/beat': { source: 'none', bpm: 120 } })
    const { actions } = await planApply(recorded.client, {
      ...base,
      beat: { source: 'internal', bpm: 120 },
    })
    for (const action of actions) await action.run(new Resolver(recorded.client))
    expect(recorded.writes).toEqual([
      { method: 'PUT', path: '/beat', body: { source: 'internal' } },
    ])

    const quiet = await planApply(desk({ '/beat': { source: 'internal', bpm: 128 } }), {
      ...base,
      beat: { source: 'internal', bpm: 128 },
    })
    expect(quiet.actions).toEqual([])
  })

  it('una fuente o un BPM imposibles se rechazan antes de tocar nada', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      beat: { source: 'midi' as 'internal', bpm: 900 },
    })
    expect(problems).toEqual([
      'beat: la fuente es internal, audio o none, no "midi"',
      'beat: el BPM es un entero de 1 a 500, no 900',
    ])
  })
})

describe('un slider de ajuste mueve un atributo de una función', () => {
  const sliderDesk = (extra: Record<string, unknown> = {}) => ({
    '/vc': {
      id: 0,
      type: 'frame',
      children: [{ id: 11, type: 'slider', caption: 'TAMAÑO', sliderMode: 'adjust', ...extra }],
    },
  })

  it('se escribe con la función por id, y aplicarlo otra vez no hace nada', async () => {
    const recorded = recordingDesk(sliderDesk())
    const widget: WidgetSpec = {
      type: 'slider',
      caption: 'TAMAÑO',
      adjust: { function: 'Azul', attribute: 1 },
    }
    const { actions } = await planApply(recorded.client, {
      ...base,
      console: { widgets: [widget] },
    })
    for (const action of actions) await action.run(new Resolver(recorded.client))
    expect(recorded.writes[0]?.body).toEqual({ adjust: { function: 3, attribute: 1 } })

    const again = await planApply(desk(sliderDesk({ adjust: { function: 3, attribute: 1 } })), {
      ...base,
      console: { widgets: [widget] },
    })
    expect(again.actions).toEqual([])
  })

  it('quitar un ajuste que no está no es trabajo, y uno en un botón se rechaza', async () => {
    const quiet = await planApply(desk(sliderDesk()), {
      ...base,
      console: { widgets: [{ type: 'slider', caption: 'TAMAÑO', adjust: null }] },
    })
    expect(quiet.actions).toEqual([])
    const { problems } = await planApply(desk(sliderDesk()), {
      ...base,
      console: { widgets: [{ type: 'button', caption: 'X', adjust: { function: 'Azul' } }] },
    })
    expect(problems).toEqual([
      'console: el widget "X" es un button, y solo un slider ajusta funciones',
    ])
  })
})

describe('un speed dial dice qué mueve, dónde está y con qué se toca', () => {
  const dial = (extra: Record<string, unknown> = {}) => ({
    '/vc': {
      id: 0,
      type: 'frame',
      children: [{ id: 10, type: 'speeddial', caption: 'Tempo', ...extra }],
    },
  })
  const wanted: WidgetSpec = {
    type: 'speeddial',
    caption: 'Tempo',
    speedTargets: [{ function: 'Azul' }],
    speedMs: 500,
    speedInputs: [
      { control: 'reset', universe: 1, channel: 4 },
      { control: 'tap', universe: 1, channel: 1 },
    ],
  }

  it('se escribe con la función por id, los multiplicadores completos y los mandos en orden', async () => {
    const recorded = recordingDesk(dial())
    const { actions } = await planApply(recorded.client, {
      ...base,
      console: { widgets: [wanted] },
    })
    for (const action of actions) await action.run(new Resolver(recorded.client))
    const patch = recorded.writes.find((w) => w.method === 'PATCH' && w.path === '/vc/widgets/10')
    expect(patch?.body).toEqual({
      speedTargets: [{ functionId: 3, fadeIn: 0, fadeOut: 0, duration: 6 }],
      speedMs: 500,
      speedInputs: [
        { control: 'tap', universe: 1, channel: 1 },
        { control: 'reset', universe: 1, channel: 4 },
      ],
    })
  })

  it('aplicarlo otra vez no hace nada', async () => {
    const { actions } = await planApply(
      desk(
        dial({
          speedTargets: [{ functionId: 3, fadeIn: 0, fadeOut: 0, duration: 6 }],
          speedMs: 500,
          speedMin: 0,
          speedMax: 0,
          speedInputs: [
            { control: 'tap', universe: 1, channel: 1 },
            { control: 'reset', universe: 1, channel: 4 },
          ],
        }),
      ),
      { ...base, console: { widgets: [wanted] } },
    )
    expect(actions).toEqual([])
  })

  it('lo imposible se rechaza antes de tocar nada', async () => {
    const { problems } = await planApply(desk(dial()), {
      ...base,
      console: {
        widgets: [
          { type: 'button', caption: 'Azul', speedMs: 500 },
          {
            type: 'speeddial',
            caption: 'Tempo',
            speedTargets: [{ function: 'Rojo' }, { function: 'Azul', duration: 12 }],
            speedInputs: [
              { control: 'tap', universe: 1, channel: 1 },
              { control: 'tap', universe: 1, channel: 2 },
            ],
            speedMin: 2000,
            speedMax: 1000,
          },
        ],
      },
    })
    expect(problems).toEqual([
      'console: el widget "Azul" es un button, y solo un speeddial tiene speedTargets y compañía',
      'console: el widget "Tempo" mueve "Rojo", que no existe',
      'console: el widget "Tempo": el multiplicador duration de "Azul" va de 0 (dejarlo) a 10 (16×); 6 es 1×, no 12',
      'console: el widget "Tempo": "tap" está dos veces',
      'console: el widget "Tempo": speedMin no puede pasar de speedMax',
    ])
  })
})

/** Una mesa con piloto: la escena «Azul» marcada como look, ajustes de fábrica. */
const pilot = {
  settings: {
    beatsPerBar: 4,
    barsPerPhrase: 8,
    manualHold: 16,
    layers: {
      look: { enabled: true, order: 'random' },
      color: { enabled: true, order: 'sequence' },
      position: { enabled: true, order: 'random' },
      accent: { enabled: false },
      tempo: { enabled: true },
    },
    silence: { after: 0, function: null },
  },
  rules: [
    {
      function: 3,
      role: 'look',
      energy: ['low', 'mid', 'high'],
      enter: 'phrase',
      hold: { min: 8, max: 32 },
      weight: 1,
      speed: 1,
    },
  ],
  state: { armed: false, parked: false, layers: {} },
  clock: {},
}

describe('el piloto automático en el documento', () => {
  it('una regla es tan corta como su rol, y lo que falta es lo que pondría el daemon', () => {
    expect(completeRule({ role: 'look' })).toEqual({
      role: 'look',
      energy: ['low', 'mid', 'high'],
      enter: 'phrase',
      hold: { min: 8, max: 32 },
      weight: 1,
      speed: 1,
    })
    // Un acento es otra cosa: entra en el drop y dura un compás.
    expect(completeRule({ role: 'accent' })).toMatchObject({
      enter: 'drop',
      hold: { min: 1, max: 0 },
    })
    // La energía, en el orden del daemon y no en el que se escribió.
    expect(completeRule({ role: 'look', energy: ['high', 'low'] }).energy).toEqual(['low', 'high'])
  })

  it('se exporta sin lo que ya es el valor por defecto', () => {
    expect(exportRule(pilot.rules[0] as never)).toEqual({ role: 'look' })
    expect(
      exportRule({ ...pilot.rules[0], energy: ['high'], enter: 'drop', weight: 3 } as never),
    ).toEqual({ role: 'look', energy: ['high'], enter: 'drop', weight: 3 })
  })

  it('un show sin reglas y con los ajustes de fábrica no exporta piloto', () => {
    expect(exportAutopilot({ ...pilot, rules: [] } as never, new Map())).toBeUndefined()
    expect(exportAutopilot(pilot as never, new Map())).toMatchObject({ barsPerPhrase: 8 })
  })

  it('una regla que ya es la que hay no propone nada, escrita corta o entera', async () => {
    for (const auto of [
      { role: 'look' } as const,
      { role: 'look', energy: ['high', 'mid', 'low'], enter: 'phrase', hold: { min: 8 } } as const,
    ]) {
      const { actions, problems } = await planApply(desk({ '/auto': pilot }), {
        ...base,
        functions: [{ name: 'Azul', type: 'Scene', auto: { ...auto, energy: undefined } as never }],
        autopilot: { barsPerPhrase: 8, layers: { color: { order: 'sequence' } } },
      })
      expect(problems).toEqual([])
      expect(actions.map((a) => `${a.section}:${a.kind}:${a.name}`)).toEqual([])
    }
  })

  it('una regla distinta es un update, y dice cuál', async () => {
    const { actions } = await planApply(desk({ '/auto': pilot }), {
      ...base,
      functions: [{ name: 'Azul', type: 'Scene', auto: { role: 'look', energy: ['high'] } }],
    })
    expect(actions).toHaveLength(1)
    expect(actions[0]).toMatchObject({ section: 'autopilot', kind: 'update', name: 'Azul' })
    expect(actions[0]?.detail).toContain('high')
  })

  it('una función sin `auto` conserva su regla; con `auto: null` la pierde', async () => {
    const kept = await planApply(desk({ '/auto': pilot }), {
      ...base,
      functions: [{ name: 'Azul', type: 'Scene' }],
    })
    expect(kept.actions).toEqual([])

    const dropped = await planApply(desk({ '/auto': pilot }), {
      ...base,
      functions: [{ name: 'Azul', type: 'Scene', auto: null }],
    })
    expect(dropped.actions.map((a) => `${a.section}:${a.kind}:${a.name}`)).toEqual([
      'autopilot:delete:Azul',
    ])

    // Con prune, mencionar la función sin su regla es decir que no la tiene.
    const pruned = await planApply(
      desk({ '/auto': pilot }),
      { ...base, functions: [{ name: 'Azul', type: 'Scene' }] },
      { prune: true },
    )
    expect(pruned.actions.map((a) => `${a.section}:${a.kind}:${a.name}`)).toEqual([
      'autopilot:delete:Azul',
    ])
  })

  it('los ajustes solo proponen lo que cambia', async () => {
    const { actions } = await planApply(desk({ '/auto': pilot }), {
      ...base,
      autopilot: { beatsPerBar: 4, barsPerPhrase: 16, layers: { accent: { enabled: true } } },
    })
    expect(actions).toHaveLength(1)
    expect(actions[0]?.detail).toBe('barsPerPhrase → 16, accent encendida')
  })

  it('una regla mal escrita rechaza el documento entero, diciendo qué vale', async () => {
    const { problems, actions } = await planApply(desk({ '/auto': pilot }), {
      ...base,
      functions: [
        { name: 'Azul', type: 'Scene', auto: { role: 'lok' as never } },
        { name: 'Otra', type: 'Scene', auto: { role: 'look', hold: { min: 8, max: 4 }, speed: 3 } },
      ],
      autopilot: {
        beatsPerBar: 0,
        layers: { tempo: { order: 'random' }, luces: {} } as never,
        silence: { function: 'Fantasma' },
      },
    })
    const all = problems.join('\n')
    expect(all).toContain('role "lok"; vale look, color, position o accent')
    expect(all).toContain('hold.max 4')
    expect(all).toContain('speed 3')
    expect(all).toContain('beatsPerBar es 0')
    expect(all).toContain('la capa "tempo" no tiene orden')
    expect(all).toContain('ninguna capa "luces"')
    expect(all).toContain('"Fantasma" no existe')
    expect(actions).toEqual([])
  })

  it('contra una mesa sin piloto, un documento con reglas se rechaza en vez de perderlas', async () => {
    const { problems } = await planApply(desk(), {
      ...base,
      functions: [{ name: 'Azul', type: 'Scene', auto: { role: 'look' } }],
    })
    expect(problems.join()).toContain('no tiene piloto automático')

    // Y uno sin reglas se aplica como siempre: no es un daemon roto, es uno viejo.
    const plain = await planApply(desk(), { ...base, functions: [{ name: 'Azul', type: 'Scene' }] })
    expect(plain.problems).toEqual([])
  })
})

describe('la consola del documento', () => {
  const button = { id: 1, type: 'button', caption: 'Azul', functionId: 3, action: 'Toggle' }
  const console_ = (children: unknown[]) => ({
    '/vc': { type: 'virtualconsole', children: [{ id: 9, type: 'frame', children }] },
  })

  it('en un proyecto sin consola se crea, en vez de perderse sin decir nada', async () => {
    // desk() no contesta /vc: es el 404 de un proyecto nacido en el daemon.
    const { actions, problems } = await planApply(desk(), {
      ...base,
      console: { widgets: [{ type: 'button', caption: 'Azul', functionId: 'Azul' }] },
    })
    expect(problems).toEqual([])
    expect(actions.map((a) => [a.section, a.kind, a.name])).toEqual([
      ['console', 'create', '/Azul'],
    ])
  })

  it('«Button» y «button» son el mismo widget, y «flash» la misma acción que «Flash»', async () => {
    const { actions } = await planApply(desk(console_([{ ...button, action: 'Flash' }])), {
      ...base,
      console: {
        widgets: [{ type: 'Button', caption: 'Azul', functionId: 'Azul', action: 'flash' }],
      },
    })
    expect(actions).toEqual([])
  })

  it('una lista escrita a mano es el contenido del marco principal', async () => {
    const calls: Call[] = []
    const client = desk({ ...console_([button]), 'POST /vc/widgets': { id: 2 } }, calls)
    const { actions } = await planApply(client, {
      ...base,
      console: {
        widgets: [
          { type: 'button', caption: 'Azul', functionId: 'Azul' },
          { type: 'label', caption: 'LOOKS' },
        ],
      },
    })
    // El que ya está no se toca; el nuevo se crea dentro del marco principal.
    expect(actions.map((a) => [a.kind, a.name])).toEqual([['create', '/LOOKS']])

    await actions[0]?.run(new Resolver(client))
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ type: 'label', parent: 9 })
  })

  it('y el árbol entero que saca el exportador sigue casando', async () => {
    const { actions } = await planApply(desk(console_([button])), {
      ...base,
      console: {
        widgets: [
          {
            type: 'frame',
            children: [{ type: 'button', caption: 'Azul', functionId: 'Azul', action: 'Toggle' }],
          },
        ],
      },
    })
    expect(actions).toEqual([])
  })
})

describe('la rejilla de un grupo se manda entera', () => {
  it('un grupo descrito solo con celdas nace con ellas', async () => {
    const calls: Call[] = []
    const client = desk({ 'POST /fixture-groups': { id: 5 } }, calls)
    const { actions, problems } = await planApply(client, {
      ...base,
      fixtureGroups: [{ name: 'Pares', cells: [{ x: 1, y: 0, fixture: 'Cabeza L' }] }],
    })
    expect(problems).toEqual([])
    expect(actions.map((a) => [a.section, a.kind, a.name])).toEqual([
      ['fixtureGroups', 'create', 'Pares'],
    ])

    await actions[0]?.run(new Resolver(client))
    const writes = calls.filter((c) => c.method !== 'GET')
    expect(writes).toEqual([
      { method: 'POST', path: '/fixture-groups', body: { name: 'Pares', fixtures: [0] } },
      {
        method: 'PATCH',
        path: '/fixture-groups/5',
        body: { size: { width: 2, height: 1 }, cells: [{ x: 1, y: 0, fixture: 0, head: 0 }] },
      },
    ])
  })

  it('cambiar el tamaño manda el tamaño, y el daemon reparte las cabezas en él', async () => {
    const calls: Call[] = []
    const client = desk(
      {
        '/fixture-groups': [
          {
            id: 0,
            name: 'Frontales',
            size: { height: 1, width: 1 },
            fixtures: [0],
            cells: [{ x: 0, y: 0, fixture: 0, head: 0 }],
          },
        ],
      },
      calls,
    )
    const { actions } = await planApply(client, {
      ...base,
      fixtureGroups: [{ name: 'Frontales', fixtures: ['Cabeza L'], size: { width: 2, height: 1 } }],
    })
    expect(actions.map((a) => [a.kind, a.detail])).toEqual([['update', 'rejilla']])

    await actions[0]?.run(new Resolver(client))
    expect(calls.find((c) => c.method === 'PATCH')?.body).toEqual({
      size: { width: 2, height: 1 },
    })
  })

  it('las celdas escritas se comparan: mover una fixture de celda es un cambio', async () => {
    const group = {
      id: 0,
      name: 'Frontales',
      size: { height: 1, width: 2 },
      fixtures: [0],
      cells: [{ x: 0, y: 0, fixture: 0, head: 0 }],
    }
    const same = await planApply(desk({ '/fixture-groups': [group] }), {
      ...base,
      fixtureGroups: [
        {
          name: 'Frontales',
          fixtures: ['Cabeza L'],
          size: { width: 2, height: 1 },
          cells: [{ x: 0, y: 0, fixture: 'Cabeza L' }],
        },
      ],
    })
    expect(same.actions).toEqual([])

    const moved = await planApply(desk({ '/fixture-groups': [group] }), {
      ...base,
      fixtureGroups: [
        {
          name: 'Frontales',
          fixtures: ['Cabeza L'],
          size: { width: 2, height: 1 },
          cells: [{ x: 1, y: 0, fixture: 'Cabeza L' }],
        },
      ],
    })
    expect(moved.actions.map((a) => [a.kind, a.detail])).toEqual([['update', 'rejilla']])
  })

  it('más fixtures que celdas se dice antes de tocar nada', async () => {
    const { problems } = await planApply(
      desk({
        '/fixtures': [
          { id: 0, name: 'A', universe: 1, address: 1, channels: 1 },
          { id: 1, name: 'B', universe: 1, address: 2, channels: 1 },
        ],
      }),
      {
        ...base,
        fixtureGroups: [{ name: 'Par', fixtures: ['A', 'B'], size: { width: 1, height: 1 } }],
      },
    )
    expect(problems).toEqual([
      'fixtureGroups: "Par" tiene 2 fixtures y una rejilla de 1×1, donde caben 1',
    ])
  })
})

describe('un EFX que ya es el pedido no se vuelve a escribir', () => {
  it('la geometría se compara por las claves que el documento nombra', async () => {
    const efx = {
      '/functions': [{ id: 3, name: 'Círculo', type: 'EFX', fadeIn: 0, fadeOut: 0, duration: 0 }],
      '/functions/3/body': {
        algorithm: 'Circle',
        heads: [],
        // El daemon la devuelve entera, con lo que el documento no menciona.
        geometry: {
          width: 90,
          height: 60,
          xOffset: 127,
          yOffset: 110,
          rotation: 0,
          xFrequency: 2,
          yFrequency: 3,
        },
      },
    }
    const settled = await planApply(desk(efx), {
      ...base,
      functions: [
        { name: 'Círculo', type: 'EFX', algorithm: 'Circle', geometry: { width: 90, height: 60 } },
      ],
    })
    expect(settled.actions).toEqual([])

    const wider = await planApply(desk(efx), {
      ...base,
      functions: [
        { name: 'Círculo', type: 'EFX', algorithm: 'Circle', geometry: { width: 120, height: 60 } },
      ],
    })
    expect(wider.actions.map((a) => [a.section, a.kind, a.name])).toEqual([
      ['functions', 'update', 'Círculo'],
    ])
  })
})

describe('SpecError', () => {
  it('con un problema, lo dice tal cual', () => {
    expect(new SpecError(['una cosa']).message).toBe('una cosa')
  })

  it('con varios, los cuenta y los enumera', () => {
    const error = new SpecError(['una', 'otra'])
    expect(error.message).toContain('2 problemas')
    expect(error.message).toContain('· una')
  })
})

describe('dónde está la mesa', () => {
  const saved = { url: process.env.ORCHID_URL, home: process.env.HOME }
  afterEach(() => {
    process.env.ORCHID_URL = saved.url
    process.env.HOME = saved.home
  })

  it('una variable vacía es una variable ausente', async () => {
    // `ORCHID_URL=` es como se pide "usa el de siempre" desde un shell, y con
    // `??` se colaba como URL base: las peticiones salían a "/api/v1" tal cual.
    process.env.ORCHID_URL = ''
    process.env.HOME = '/tmp/orchid-test-no-home'
    const { deskUrl, DEFAULT_URL } = await import('../src/config.js')
    expect(deskUrl()).toBe(DEFAULT_URL)
  })

  it('y una con valor gana a todo lo demás', async () => {
    process.env.ORCHID_URL = 'http://mesa.local:1234'
    const { deskUrl } = await import('../src/config.js')
    expect(deskUrl()).toBe('http://mesa.local:1234')
  })
})
