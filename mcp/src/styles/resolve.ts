/**
 * Leer una guía de estilo: comprobarla y resolver su herencia.
 *
 * Una guía es parcial, como el documento del proyecto: lo que no dice lo
 * hereda. La cadena va del proyecto a su estilo (`extends`) y de ahí, estilo a
 * estilo, hasta `base`, cuyos valores son los de partida de cada mando
 * (knobs.ts). Resolver es tomar los valores de partida y ponerles encima la
 * cadena, de la raíz hacia el proyecto.
 *
 * Se comprueba entera antes de usarla, con todos los problemas de golpe, igual
 * que el documento: un mando que no existe, un valor fuera de su rango, un
 * estilo del que se hereda y que no está. Un mando mal escrito que pasara
 * callado sería un gusto que se cree aplicado y no lo está.
 */

import { BUILTIN_STYLES } from './builtin.js'
import { CONTEXTS, KNOBS, KNOB_BY_PATH, type Knob, type KnobKind, META_KEYS } from './knobs.js'

export type Severity = 'off' | 'warning' | 'error'

export interface StyleDoc {
  /** La versión del formato. */
  style?: 1
  name?: string
  /** De qué guía hereda, por nombre. Sin esto, de `base`. */
  extends?: string
  context?: (typeof CONTEXTS)[number]
  description?: string
  /** Las reglas de las que sale la guía, para quien la lea. */
  sources?: string[]
  /** La severidad de cada comprobación del revisor, por id de regla. */
  checks?: Record<string, Severity>
  /** Los mandos, anidados por secciones: `effects: {spread: {position: 270}}`. */
  [section: string]: unknown
}

export interface ResolvedStyle {
  /** La cadena de herencia, del proyecto a `base`. */
  chain: string[]
  /** Cada mando con su valor final, por su ruta. */
  values: Record<string, unknown>
  /** De dónde sale cada valor: `base`, el nombre de un estilo o `proyecto`. */
  from: Record<string, string>
  checks: Record<string, Severity>
  context: string | undefined
}

const SECTIONS = new Set(KNOBS.map((knob) => knob.path.split('.')[0] as string))

/* ---- comprobar -------------------------------------------------------- */

function describe(kind: KnobKind): string {
  switch (kind.kind) {
    case 'boolean':
      return 'true o false'
    case 'number':
      return `un número de ${kind.min} a ${kind.max}`
    case 'enum':
      return kind.values.join(', ')
    case 'list':
      return kind.values ? `una lista de: ${kind.values.join(', ')}` : 'una lista de palabras'
    case 'byEnergy':
      return `{low, mid, high}, cada uno ${describe(kind.of)}`
  }
}

function fits(kind: KnobKind, value: unknown): boolean {
  switch (kind.kind) {
    case 'boolean':
      return typeof value === 'boolean'
    case 'number':
      return typeof value === 'number' && value >= kind.min && value <= kind.max
    case 'enum':
      return typeof value === 'string' && kind.values.includes(value)
    case 'list':
      return (
        Array.isArray(value) &&
        value.every(
          (item) =>
            typeof item === 'string' && (kind.values === undefined || kind.values.includes(item)),
        )
      )
    case 'byEnergy':
      // Parcial: {high: 80} cambia solo la energía alta.
      return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value) &&
        Object.entries(value).every(
          ([level, inner]) => ['low', 'mid', 'high'].includes(level) && fits(kind.of, inner),
        )
      )
  }
}

/**
 * Los problemas de una guía, sin resolver su herencia. `where` es cómo se
 * nombra en los mensajes: «style» en un documento, el nombre en una librería.
 */
export function checkStyle(doc: StyleDoc, where = 'style'): string[] {
  const problems: string[] = []

  if (doc.style !== undefined && doc.style !== 1) {
    problems.push(`${where}: esta versión entiende guías de la versión 1, no ${String(doc.style)}`)
  }
  if (doc.context !== undefined && !CONTEXTS.includes(doc.context)) {
    problems.push(`${where}: el contexto es uno de ${CONTEXTS.join(', ')}, no "${doc.context}"`)
  }
  for (const [id, severity] of Object.entries(doc.checks ?? {})) {
    if (!/^R-[A-Z]+-\d{2}$/.test(id)) {
      problems.push(`${where}.checks: "${id}" no es el id de una regla (R-EFX-04)`)
    }
    if (!['off', 'warning', 'error'].includes(severity)) {
      problems.push(`${where}.checks.${id}: la severidad es off, warning o error, no "${severity}"`)
    }
  }

  const walk = (node: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      const path = prefix ? `${prefix}.${key}` : key
      if (!prefix && (META_KEYS as readonly string[]).includes(key)) continue

      const knob = KNOB_BY_PATH.get(path)
      if (knob) {
        if (!fits(knob, value)) {
          problems.push(`${where}.${path}: es ${describe(knob)}, no ${JSON.stringify(value)}`)
        }
        continue
      }

      const isSection =
        prefix === '' ? SECTIONS.has(key) : KNOBS.some((k) => k.path.startsWith(`${path}.`))
      if (isSection && typeof value === 'object' && value !== null && !Array.isArray(value)) {
        walk(value as Record<string, unknown>, path)
      } else {
        problems.push(`${where}.${path}: no es un mando de las guías${nearest(path)}`)
      }
    }
  }
  walk(doc, '')

  return problems
}

/** «¿Quisiste decir…?» para un mando mal escrito: el más parecido de su sección. */
function nearest(path: string): string {
  const section = path.split('.')[0] ?? ''
  const candidates = KNOBS.filter((knob) => knob.path.startsWith(`${section}.`)).map((k) => k.path)
  if (candidates.length === 0) return ''
  const last = path.split('.').at(-1)?.toLowerCase() ?? ''
  const best = candidates.find((candidate) => candidate.toLowerCase().includes(last))
  return best ? `; ¿${best}?` : `; en ${section} hay: ${candidates.join(', ')}`
}

/* ---- resolver --------------------------------------------------------- */

/** Un valor por su ruta con puntos, o `undefined`. */
function at(node: unknown, path: string): unknown {
  let here = node
  for (const key of path.split('.')) {
    if (typeof here !== 'object' || here === null) return undefined
    here = (here as Record<string, unknown>)[key]
  }
  return here
}

/**
 * Resuelve una guía contra una librería de guías (las de serie si no se da
 * otra). Devuelve los problemas, de la guía y de la cadena, y el resultado
 * solo cuando no los hay.
 */
export function resolveStyle(
  doc: StyleDoc,
  library: Readonly<Record<string, StyleDoc>> = BUILTIN_STYLES,
  where = 'style',
): { problems: string[]; resolved?: ResolvedStyle } {
  const problems = checkStyle(doc, where)

  // La cadena, del proyecto hacia base, sin ciclos ni nombres que no estén.
  const chain: { name: string; doc: StyleDoc }[] = [{ name: 'proyecto', doc }]
  const seen = new Set<string>()
  let next = doc.extends ?? (doc === library.base ? undefined : 'base')
  while (next !== undefined) {
    if (seen.has(next)) {
      problems.push(`${where}.extends: la herencia da la vuelta en "${next}"`)
      break
    }
    seen.add(next)
    const parent = library[next]
    if (parent === undefined) {
      problems.push(
        `${where}.extends: no hay ninguna guía "${next}". Hay: ${Object.keys(library).join(', ')}`,
      )
      break
    }
    problems.push(...checkStyle(parent, next))
    chain.push({ name: next, doc: parent })
    next = parent.extends ?? (next === 'base' ? undefined : 'base')
  }

  if (problems.length > 0) return { problems }

  // De la raíz al proyecto: cada eslabón pone encima lo que dice.
  const values: Record<string, unknown> = {}
  const from: Record<string, string> = {}
  for (const knob of KNOBS) {
    values[knob.path] = structuredClone(knob.default)
    from[knob.path] = 'base'
  }
  let checks: Record<string, Severity> = {}
  let context: string | undefined
  for (const link of [...chain].reverse()) {
    for (const knob of KNOBS) {
      const value = at(link.doc, knob.path)
      if (value === undefined) continue
      values[knob.path] =
        knob.kind === 'byEnergy'
          ? { ...(values[knob.path] as object), ...(value as object) }
          : structuredClone(value)
      from[knob.path] = link.name
    }
    checks = { ...checks, ...(link.doc.checks ?? {}) }
    context = link.doc.context ?? context
  }

  return {
    problems: [],
    resolved: { chain: chain.map((link) => link.name), values, from, checks, context },
  }
}

/** Un mando, con lo que vale en una guía resuelta y de dónde sale. */
export function explainKnob(
  resolved: ResolvedStyle,
  path: string,
): (Knob & { value: unknown; from: string }) | undefined {
  const knob = KNOB_BY_PATH.get(path)
  if (knob === undefined) return undefined
  return { ...knob, value: resolved.values[path], from: resolved.from[path] ?? 'base' }
}
