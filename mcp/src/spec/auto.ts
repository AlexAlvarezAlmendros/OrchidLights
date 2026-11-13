/**
 * El piloto automático dentro del documento.
 *
 * Dos sitios, porque son dos cosas. La **regla** de cada función va en la
 * función —`auto:`—, que es donde la busca quien lee el documento: «¿cuándo
 * suena esta escena?» se contesta mirando la escena. Los **ajustes** del
 * piloto van arriba, en `autopilot:`, porque son del show y no de nadie.
 *
 * En el daemon las reglas cuelgan del id de la función; aquí, de su nombre,
 * como todo lo demás. Y una regla escrita a medias es una regla entera: lo
 * que falta toma el valor por defecto de su rol, y eso se decide AQUÍ igual
 * que en el daemon, porque de comparar bien cuelga que aplicar dos veces no
 * haga nada la segunda.
 */

import type { AutoRule, AutoSettings, Autopilot, FunctionSummary, OrchidClient } from '../client.js'
import type { Resolver } from './resolver.js'
import type { AutoLayerSpec, AutoRuleSpec, AutopilotSpec, ShowSpec } from './types.js'

const ROLES = ['look', 'color', 'position', 'accent'] as const
const LEVELS = ['low', 'mid', 'high'] as const
const ENTERS = ['bar', 'phrase', 'section', 'drop', 'break'] as const
const SPEEDS = [0.25, 0.5, 1, 2, 4]
const LAYERS = ['look', 'color', 'position', 'accent', 'tempo'] as const
/** Las capas que eligen entre funciones, y por tanto tienen un orden. */
const ORDERED = new Set<string>(['look', 'color', 'position'])

type Rule = Omit<AutoRule, 'function'>

/** La regla entera que el daemon guardaría para esta, con lo que falta puesto. */
export function completeRule(spec: AutoRuleSpec): Rule {
  // Un acento es lo que pasa en el drop y se acaba un compás después; los
  // otros tres son estados que duran.
  const accent = spec.role === 'accent'
  const named = spec.energy ?? []
  return {
    role: spec.role,
    // En el orden del daemon, no en el que se escribió: [high, low] y
    // [low, high] son la misma regla.
    energy: named.length > 0 ? LEVELS.filter((level) => named.includes(level)) : [...LEVELS],
    enter: spec.enter ?? (accent ? 'drop' : 'phrase'),
    hold: { min: spec.hold?.min ?? (accent ? 1 : 8), max: spec.hold?.max ?? (accent ? 0 : 32) },
    weight: spec.weight ?? 1,
    speed: spec.speed ?? 1,
  }
}

function fingerprint(rule: Rule): string {
  return [
    rule.role,
    rule.energy.join(','),
    rule.enter,
    rule.hold.min,
    rule.hold.max,
    rule.weight,
    rule.speed,
  ].join('|')
}

function describe(rule: Rule): string {
  const hold = rule.hold.max > 0 ? `${rule.hold.min}–${rule.hold.max}` : `${rule.hold.min}+`
  const energy = rule.energy.length === LEVELS.length ? 'cualquier energía' : rule.energy.join(',')
  return `${rule.role} · ${energy} · entra en ${rule.enter} · ${hold} compases`
}

/** Una regla como se escribiría a mano: sin lo que ya es el valor por defecto. */
export function exportRule(rule: AutoRule): AutoRuleSpec {
  const plain = completeRule({ role: rule.role })
  const spec: AutoRuleSpec = { role: rule.role }
  if (rule.energy.length < LEVELS.length) spec.energy = [...rule.energy]
  if (rule.enter !== plain.enter) spec.enter = rule.enter
  if (rule.hold.min !== plain.hold.min || rule.hold.max !== plain.hold.max) {
    spec.hold = { min: rule.hold.min, max: rule.hold.max }
  }
  if (rule.weight !== plain.weight) spec.weight = rule.weight
  if (rule.speed !== plain.speed) spec.speed = rule.speed
  return spec
}

const DEFAULT_SETTINGS: AutoSettings = {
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
}

/**
 * Los ajustes, para el documento. Nada cuando no hay nada que decir: un show
 * sin una sola regla y con los ajustes de fábrica no tiene piloto, y exportar
 * la sección sería escribir que lo tiene.
 */
export function exportAutopilot(
  auto: Autopilot | undefined,
  functionName: Map<number, string>,
): AutopilotSpec | undefined {
  if (auto === undefined) return undefined

  const untouched =
    JSON.stringify(sorted(auto.settings)) === JSON.stringify(sorted(DEFAULT_SETTINGS))
  if (untouched && auto.rules.length === 0) return undefined

  const { settings } = auto
  const layers: NonNullable<AutopilotSpec['layers']> = {}
  for (const name of LAYERS) {
    const layer = settings.layers[name]
    layers[name] = layer.order
      ? { enabled: layer.enabled, order: layer.order }
      : { enabled: layer.enabled }
  }

  return {
    beatsPerBar: settings.beatsPerBar,
    barsPerPhrase: settings.barsPerPhrase,
    manualHold: settings.manualHold,
    layers,
    silence: {
      after: settings.silence.after,
      function:
        settings.silence.function === null
          ? null
          : (functionName.get(settings.silence.function) ?? null),
    },
  }
}

/** Las claves en orden, a cualquier profundidad: el daemon las da alfabéticas. */
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted)
  if (value === null || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(value).sort())
    out[key] = sorted((value as Record<string, unknown>)[key])
  return out
}

/* ---- comprobar -------------------------------------------------------- */

function checkRule(name: string, rule: AutoRuleSpec): string[] {
  const where = `functions: la regla del piloto de "${name}"`
  const problems: string[] = []

  if (!(ROLES as readonly string[]).includes(rule.role)) {
    return [`${where} dice role "${String(rule.role)}"; vale look, color, position o accent`]
  }

  for (const level of rule.energy ?? []) {
    if (!(LEVELS as readonly string[]).includes(level)) {
      problems.push(`${where} nombra la energía "${String(level)}"; vale low, mid o high`)
    }
  }
  if (rule.enter !== undefined && !(ENTERS as readonly string[]).includes(rule.enter)) {
    problems.push(
      `${where} dice enter "${String(rule.enter)}"; vale bar, phrase, section, drop o break`,
    )
  }

  const complete = completeRule(rule)
  if (!Number.isInteger(complete.hold.min) || complete.hold.min < 1 || complete.hold.min > 1024) {
    problems.push(`${where} tiene hold.min ${complete.hold.min}; va de 1 a 1024 compases`)
  } else if (
    !Number.isInteger(complete.hold.max) ||
    (complete.hold.max !== 0 && (complete.hold.max < complete.hold.min || complete.hold.max > 4096))
  ) {
    problems.push(
      `${where} tiene hold.max ${complete.hold.max}; es 0 (sin límite) o al menos hold.min (${complete.hold.min})`,
    )
  }
  if (!Number.isInteger(complete.weight) || complete.weight < 1 || complete.weight > 10) {
    problems.push(`${where} tiene weight ${complete.weight}; va de 1 a 10`)
  }
  if (!SPEEDS.includes(complete.speed)) {
    problems.push(`${where} tiene speed ${complete.speed}; vale 0.25, 0.5, 1, 2 o 4`)
  }
  return problems
}

function checkSettings(settings: AutopilotSpec, functions: Set<string>): string[] {
  const problems: string[] = []
  const range = (
    key: 'beatsPerBar' | 'barsPerPhrase' | 'manualHold',
    low: number,
    high: number,
  ) => {
    const value = settings[key]
    if (value !== undefined && (!Number.isInteger(value) || value < low || value > high)) {
      problems.push(`autopilot: ${key} es ${value}; va de ${low} a ${high}`)
    }
  }
  range('beatsPerBar', 1, 16)
  range('barsPerPhrase', 1, 64)
  range('manualHold', 0, 1024)

  for (const [name, layer] of Object.entries(settings.layers ?? {})) {
    if (!(LAYERS as readonly string[]).includes(name)) {
      problems.push(
        `autopilot: no hay ninguna capa "${name}"; son look, color, position, accent y tempo`,
      )
      continue
    }
    const order = (layer as AutoLayerSpec).order
    if (order === undefined) continue
    if (!ORDERED.has(name)) {
      problems.push(`autopilot: la capa "${name}" no tiene orden: no elige entre funciones`)
    } else if (order !== 'random' && order !== 'sequence') {
      problems.push(
        `autopilot: el orden de "${name}" es "${String(order)}"; vale random o sequence`,
      )
    }
  }

  const after = settings.silence?.after
  if (after !== undefined && (!Number.isInteger(after) || after < 0 || after > 600)) {
    problems.push(`autopilot: silence.after es ${after}; va de 0 a 600 segundos`)
  }
  const parked = settings.silence?.function
  if (parked && !functions.has(parked)) {
    problems.push(`autopilot: la función para el silencio "${parked}" no existe`)
  }
  return problems
}

export function checkAuto(
  spec: ShowSpec,
  auto: Autopilot | undefined,
  functions: Set<string>,
): string[] {
  const ruled = (spec.functions ?? []).filter((fn) => fn.auto !== undefined)
  if (ruled.length === 0 && spec.autopilot === undefined) return []

  // Un daemon anterior al piloto ignoraría la sección entera sin decir nada,
  // y el documento se aplicaría «bien» sin una sola regla.
  if (auto === undefined) {
    return [
      'autopilot: esta mesa no tiene piloto automático (GET /api/v1/auto no contesta); el documento lleva reglas que se perderían',
    ]
  }

  const problems: string[] = []
  for (const fn of ruled) {
    if (fn.auto) problems.push(...checkRule(fn.name, fn.auto))
  }
  if (spec.autopilot) problems.push(...checkSettings(spec.autopilot, functions))
  return problems
}

/* ---- planear ---------------------------------------------------------- */

interface AutoAction {
  section: string
  kind: 'create' | 'update' | 'delete'
  name: string
  detail?: string
  run: (resolver: Resolver) => Promise<void>
}

function settingsChanges(
  wanted: AutopilotSpec,
  now: AutoSettings,
  functionName: Map<number, string>,
): string[] {
  const changed: string[] = []
  for (const key of ['beatsPerBar', 'barsPerPhrase', 'manualHold'] as const) {
    if (wanted[key] !== undefined && wanted[key] !== now[key])
      changed.push(`${key} → ${wanted[key]}`)
  }

  for (const name of LAYERS) {
    const layer = wanted.layers?.[name]
    if (!layer) continue
    if (layer.enabled !== undefined && layer.enabled !== now.layers[name].enabled) {
      changed.push(`${name} ${layer.enabled ? 'encendida' : 'apagada'}`)
    }
    if (layer.order !== undefined && layer.order !== now.layers[name].order) {
      changed.push(`${name} en ${layer.order}`)
    }
  }

  if (wanted.silence?.after !== undefined && wanted.silence.after !== now.silence.after) {
    changed.push(`silencio a los ${wanted.silence.after} s`)
  }
  if (wanted.silence && 'function' in wanted.silence) {
    const current =
      now.silence.function === null ? null : (functionName.get(now.silence.function) ?? null)
    const asked = wanted.silence.function ?? null
    if (asked !== current) changed.push(`en silencio, ${asked ?? 'nada'}`)
  }
  return changed
}

export function planAuto(
  client: OrchidClient,
  spec: ShowSpec,
  auto: Autopilot | undefined,
  functions: FunctionSummary[],
  actions: AutoAction[],
  prune: boolean,
): void {
  if (auto === undefined) return

  const byName = new Map(functions.map((fn) => [fn.name, fn]))
  const functionName = new Map(functions.map((fn) => [fn.id, fn.name]))
  const ruleOf = new Map(auto.rules.map((rule) => [rule.function, rule]))

  for (const fn of spec.functions ?? []) {
    const existing = byName.get(fn.name)
    const current = existing ? ruleOf.get(existing.id) : undefined

    // Sin la clave, la regla que hubiera se queda: lo que el documento no
    // menciona no se borra. Con prune, mencionar la función sin su regla es
    // decir que no la tiene.
    if (fn.auto === undefined && !prune) continue

    if (fn.auto === undefined || fn.auto === null) {
      if (current === undefined) continue
      actions.push({
        section: 'autopilot',
        kind: 'delete',
        name: fn.name,
        detail: 'deja de estar en el piloto',
        run: async (resolver) => {
          await client.delete(`/auto/rules/${await resolver.functionId(fn.name)}`)
        },
      })
      continue
    }

    const wanted = completeRule(fn.auto)
    if (current !== undefined && fingerprint(current) === fingerprint(wanted)) continue

    actions.push({
      section: 'autopilot',
      // Una regla nueva sobre una función que ya estaba es un update del
      // show, no una cosa creada: no hay id nuevo que resolver después.
      kind: 'update',
      name: fn.name,
      detail: describe(wanted),
      run: async (resolver) => {
        await client.put(`/auto/rules/${await resolver.functionId(fn.name)}`, wanted)
      },
    })
  }

  if (spec.autopilot) {
    const wanted = spec.autopilot
    const changed = settingsChanges(wanted, auto.settings, functionName)
    if (changed.length > 0) {
      actions.push({
        section: 'autopilot',
        kind: 'update',
        name: 'ajustes',
        detail: changed.join(', '),
        run: async (resolver) => {
          // El daemon superpone lo que se le manda a lo que tiene, así que va
          // el bloque tal cual, con la función del silencio ya resuelta.
          const body: Record<string, unknown> = { ...wanted }
          if (wanted.silence) {
            const silence: Record<string, unknown> = { ...wanted.silence }
            if ('function' in wanted.silence) {
              const name = wanted.silence.function ?? null
              silence.function = name === null ? null : await resolver.functionId(name)
            }
            body.silence = silence
          }
          await client.put('/auto/settings', body)
        },
      })
    }
  }
}
