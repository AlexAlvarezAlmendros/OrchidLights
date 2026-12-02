/**
 * Las guías de estilo: el catálogo de mandos, las guías de serie, la herencia
 * y su sitio en el documento.
 *
 * Lo que más importa aquí es lo que no se ve usándolas: que un mando mal
 * escrito no pase callado, que una guía de serie no se rompa sin que nadie lo
 * note, y que cada mando siga diciendo de qué regla sale.
 */

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { OrchidClient } from '../src/client.js'
import { planApply } from '../src/spec/apply.js'
import { BUILTIN_STYLES } from '../src/styles/builtin.js'
import { KNOBS } from '../src/styles/knobs.js'
import { type StyleDoc, checkStyle, explainKnob, resolveStyle } from '../src/styles/resolve.js'

const RULES_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../docs/planning/F13-reglas')

function ruleIds(): Set<string> {
  const ids = new Set<string>()
  for (const file of readdirSync(RULES_DIR).filter((name) => name.endsWith('.md'))) {
    for (const match of readFileSync(join(RULES_DIR, file), 'utf8').matchAll(
      /^### (R-[A-Z]+-\d+)/gm,
    )) {
      ids.add(match[1] as string)
    }
  }
  return ids
}

describe('el catálogo de mandos', () => {
  it('cada mando dice de qué reglas sale, y esas reglas existen', () => {
    const known = ruleIds()
    expect(known.size).toBeGreaterThan(400)
    const missing = [
      ...KNOBS.flatMap((knob) => knob.rules.map((rule) => `${knob.path}: ${rule}`)),
      ...Object.entries(BUILTIN_STYLES).flatMap(([name, style]) =>
        (style.sources ?? []).map((rule) => `${name}: ${rule}`),
      ),
    ].filter((entry) => !known.has(entry.split(': ')[1] as string))
    expect(missing).toEqual([])
    expect(KNOBS.every((knob) => knob.rules.length > 0)).toBe(true)
  })

  it('el valor de partida de cada mando cabe en su propio mando', () => {
    const asDoc: StyleDoc = {}
    for (const knob of KNOBS) {
      const keys = knob.path.split('.')
      let node = asDoc as Record<string, unknown>
      for (const key of keys.slice(0, -1)) {
        node[key] ??= {}
        node = node[key] as Record<string, unknown>
      }
      node[keys.at(-1) as string] = knob.default
    }
    expect(checkStyle(asDoc)).toEqual([])
  })
})

describe('las guías de serie', () => {
  it('se resuelven todas sin un problema', () => {
    for (const [name, style] of Object.entries(BUILTIN_STYLES)) {
      expect({ name, problems: resolveStyle({ extends: name }).problems }).toEqual({
        name,
        problems: [],
      })
      expect(style.style).toBe(1)
      expect(style.description?.length ?? 0).toBeGreaterThan(20)
    }
  })

  it('heredan en cadena, y lo de energía se mezcla nivel a nivel', () => {
    const { resolved } = resolveStyle({ extends: 'metal-teatral' })
    expect(resolved?.chain).toEqual(['proyecto', 'metal-teatral', 'rock', 'base'])
    expect(resolved?.values['color.bank']).toBe('vivid')
    expect(resolved?.from['color.bank']).toBe('metal-teatral')
    // De rock, que no lo toca metal:
    expect(resolved?.values['positions.set']).toContain('singer')
    // Rock cambia solo la energía alta; las otras dos siguen las de base.
    expect(resolved?.values['effects.maxSize']).toEqual({ low: 25, mid: 40, high: 80 })
    expect(resolved?.context).toBe('concierto-rock')
  })
})

describe('la guía de un proyecto', () => {
  it('pone encima de su guía lo que cambia, y dice de dónde sale cada valor', () => {
    const { problems, resolved } = resolveStyle({
      style: 1,
      extends: 'boda',
      strobe: { energy: ['high'] },
      color: { banned: ['magenta'] },
    })
    expect(problems).toEqual([])
    expect(resolved?.values['strobe.energy']).toEqual(['high'])
    expect(resolved?.values['camera.enabled']).toBe(true)
    if (resolved === undefined) throw new Error('no se resolvió')
    expect(explainKnob(resolved, 'strobe.energy')).toMatchObject({
      from: 'proyecto',
      rules: expect.any(Array),
    })
    expect(explainKnob(resolved, 'camera.enabled')?.from).toBe('boda')
    expect(explainKnob(resolved, 'effects.spread.position')?.from).toBe('base')
  })

  it('lo que no es una guía se dice entero, con una pista donde la hay', () => {
    const { problems } = resolveStyle({
      style: 2 as 1,
      extends: 'salsa',
      context: 'circo' as 'boda',
      effects: { spred: { position: 90 }, maxSize: { high: 400 } },
      strobe: { energy: ['loud'] },
      checks: { 'EFX-4': 'warning', 'R-EFX-04': 'fatal' as 'error' },
    })
    expect(problems).toEqual([
      'style: esta versión entiende guías de la versión 1, no 2',
      'style: el contexto es uno de concierto-rock, concierto-pop, urbano, electronica-club, dj-fiesta, boda, corporativo, acustico, teatro, no "circo"',
      'style.checks: "EFX-4" no es el id de una regla (R-EFX-04)',
      'style.checks.R-EFX-04: la severidad es off, warning o error, no "fatal"',
      'style.effects.spred: no es un mando de las guías; en effects hay: effects.spread.position, effects.spread.color, effects.spread.intensity, effects.spreadMode, effects.maxSize, effects.positionCycleBars, effects.relativeOnPosition, effects.edgeTrim',
      'style.effects.maxSize: es {low, mid, high}, cada uno un número de 0 a 100, no {"high":400}',
      'style.strobe.energy: es una lista de: low, mid, high, no ["loud"]',
      'style.extends: no hay ninguna guía "salsa". Hay: base, rock, metal-teatral, country, pop, urbano, electronica-club, dj-fiesta, boda, corporativo, acustico, teatro',
    ])
  })

  it('una herencia que da la vuelta se dice', () => {
    const library: Record<string, StyleDoc> = {
      base: BUILTIN_STYLES.base as StyleDoc,
      a: { extends: 'b' },
      b: { extends: 'a' },
    }
    expect(resolveStyle({ extends: 'a' }, library).problems).toEqual([
      'style.extends: la herencia da la vuelta en "a"',
    ])
  })
})

describe('la guía en el documento', () => {
  /** Una mesa con una guía puesta, o sin ella, que apunta lo que se le escribe. */
  function styleDesk(style: StyleDoc | null) {
    const writes: { method: string; path: string; body: unknown }[] = []
    const answers: Record<string, unknown> = {
      '/fixtures': [],
      '/functions': [],
      '/universes': [],
      '/fixture-groups': [],
      '/plan': { grid: { width: 5, height: 3, depth: 5, units: 'meters' }, fixtures: [] },
      '/project': { path: '', name: '', directory: '', modified: false, startupFunction: -1 },
      '/style': { style },
    }
    const client = new OrchidClient({ baseUrl: 'http://mesa.de.mentira' })
    Object.defineProperty(client, 'request', {
      value: async (method: string, path: string, body?: unknown) => {
        if (method !== 'GET') {
          writes.push({ method, path, body })
          return {}
        }
        if (path in answers) return answers[path]
        throw new Error(`404 ${path}`)
      },
    })
    return { client, writes }
  }
  const mine: StyleDoc = { style: 1, extends: 'electronica-club', color: { bank: 'vivid' } }

  it('se escribe entera, y aplicarla otra vez no hace nada', async () => {
    const empty = styleDesk(null)
    const { actions } = await planApply(empty.client, { orchidlights: 1, style: mine })
    expect(actions.map((a) => `${a.kind} ${a.section}`)).toEqual(['create style'])
    for (const action of actions) await action.run(undefined as never)
    expect(empty.writes).toEqual([{ method: 'PUT', path: '/style', body: { style: mine } }])

    const again = await planApply(styleDesk(mine).client, { orchidlights: 1, style: mine })
    expect(again.actions).toEqual([])
  })

  it('null la quita, y un documento que no la menciona no la toca', async () => {
    const removing = await planApply(styleDesk(mine).client, { orchidlights: 1, style: null })
    expect(removing.actions.map((a) => a.kind)).toEqual(['delete'])
    const silent = await planApply(styleDesk(mine).client, { orchidlights: 1 })
    expect(silent.actions).toEqual([])
  })

  it('una guía mala se rechaza con el resto del documento, antes de tocar nada', async () => {
    const { actions, problems } = await planApply(styleDesk(null).client, {
      orchidlights: 1,
      style: { extends: 'electronica-club', color: { bank: 'neon' } },
    })
    expect(actions).toEqual([])
    expect(problems).toEqual([
      'style.color.bank: es cool, natural, hot, subtle, warm, vivid, club, no "neon"',
    ])
  })
})
