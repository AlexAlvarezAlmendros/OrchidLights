/**
 * One job handed to the model, where the assistant's screen is a conversation.
 *
 * "Make a button board out of these functions", "give the unmarked functions
 * their autopilot rule", "write this script": each is asked from the screen
 * where the plain version of it already lives, and each ends in one answer,
 * not in a dialogue.
 *
 * The model decides and the desk writes. A task gives the model what it needs
 * to know, lets it look at more with tools that only read, and takes back one
 * structured answer through a tool of its own. That answer is checked here --
 * every function it names exists, every value is in range -- and a failed
 * check goes back to the model as an error to correct. Only a checked answer
 * leaves this module, and what is done with it is the caller's code, through
 * the same REST calls the plain button makes. So a weak model gives a worse
 * board, never a broken console: nothing the model says is run as written.
 *
 * Loaded on demand, like the conversation: it brings the two provider SDKs.
 */

import { OrchidClient } from '@orchid/mcp/client'
import { type Evento, turno } from './agente'
import { type AiSettings, type FunctionBody, api } from './api'
import { mensajeDe } from './fallo'
import type { Contexto, Esquema, Herramienta } from './herramientas'
import {
  type Dialecto,
  DialectoAnthropic,
  DialectoOpenAI,
  anthropicCliente,
  openaiCliente,
} from './proveedores'
import { getToken } from './token'

/** What a check makes of an answer: the value the caller will use, or what is
 *  wrong with it, said so the model can fix it. */
export type Comprobado<T> = { valor: T } | { problemas: string[] }

export interface Tarea<T> {
  /** What this kind of task is and how it is done well. Stable for the kind:
   *  it is the prefix the provider caches. */
  instrucciones: string
  /** This one request, with its data. */
  pedido: string
  /** Tools it may look with. None of them may write or light the room. */
  mirar: Herramienta[]
  /** The tool the answer comes back through. */
  entrega: {
    nombre: string
    descripcion: string
    esquema: Esquema & { type: 'object' }
    comprobar: (entrada: Record<string, unknown>) => Comprobado<T> | Promise<Comprobado<T>>
  }
}

export interface Control {
  signal: AbortSignal
  /** One line per thing the model did, as it happens. */
  paso: (texto: string) => void
}

/** An answer refused this many times is not going to come out right. */
export const INTENTOS = 3

function dialectoPara(ajustes: AiSettings, herramientas: Herramienta[], sistema: string): Dialecto {
  const proveedor = ajustes.provider
  const modelo =
    ajustes.providers[proveedor].model || (proveedor === 'anthropic' ? 'claude-opus-5-5' : '')
  const puerta = { origen: window.location.origin, llave: getToken() }
  return proveedor === 'anthropic'
    ? /* Medium: one answer from data already on the table, with somebody
         waiting on the button they pressed. */
      new DialectoAnthropic(anthropicCliente(puerta), modelo, herramientas, sistema, 'medium')
    : new DialectoOpenAI(openaiCliente(puerta), modelo, herramientas, sistema)
}

export async function correrTarea<T>(
  tarea: Tarea<T>,
  opciones: Control & {
    ajustes: AiSettings
    /** For tests: the model, scripted. */
    dialecto?: (herramientas: Herramienta[], sistema: string) => Dialecto
  },
): Promise<T> {
  const intrusa = tarea.mirar.find((h) => h.escribe === true || h.enciende === true)
  if (intrusa) {
    throw new Error(`Una tarea solo mira: «${intrusa.nombre}» escribe o enciende.`)
  }

  /* In one object, not in three variables: they are written from inside the
     tool and read out here, and the compiler only follows that through a
     property. */
  const marcha: {
    recibida: { valor: T } | null
    rechazos: number
    ultimos: string[]
    aviso: string | null
  } = { recibida: null, rechazos: 0, ultimos: [], aviso: null }

  const entrega: Herramienta = {
    nombre: tarea.entrega.nombre,
    descripcion: tarea.entrega.descripcion,
    esquema: tarea.entrega.esquema,
    ejecutar: async (entrada) => {
      if (marcha.recibida !== null) {
        return { texto: 'Ya estaba entregado; no hace falta más.', resumen: 'Ya entregado' }
      }
      const juicio = await tarea.entrega.comprobar(entrada)
      if ('problemas' in juicio) {
        marcha.rechazos++
        marcha.ultimos = juicio.problemas
        return {
          error: true,
          texto: `No vale; no se ha hecho nada. Corrige esto y vuelve a entregar entero:\n${juicio.problemas.map((p) => `- ${p}`).join('\n')}`,
          resumen: `Entrega devuelta: ${juicio.problemas[0]}${juicio.problemas.length > 1 ? ` (y ${juicio.problemas.length - 1} más)` : ''}`,
        }
      }
      marcha.recibida = juicio
      return { texto: 'Recibido.', resumen: 'Entrega recibida' }
    },
  }
  const herramientas = [...tarea.mirar, entrega]

  const dialecto =
    opciones.dialecto?.(herramientas, tarea.instrucciones) ??
    dialectoPara(opciones.ajustes, herramientas, tarea.instrucciones)

  const llave = getToken()
  const contexto: Contexto = {
    client: new OrchidClient({
      baseUrl: window.location.origin,
      ...(llave ? { token: llave } : {}),
    }),
    signal: opciones.signal,
    cache: {},
  }

  const evento = (ev: Evento) => {
    if (ev.tipo === 'resultado') opciones.paso(ev.resumen)
    else if (ev.tipo === 'aviso') marcha.aviso = ev.texto
  }
  const hasta = () => marcha.recibida !== null || marcha.rechazos >= INTENTOS

  const vuelta = async (texto: string) => {
    try {
      await turno({ dialecto, herramientas, contexto, texto, adjuntos: [], evento, hasta })
    } catch (causa) {
      /* An abort is the person's own doing and goes up as it is; anything
         else is the provider's, in the provider's words. */
      if (opciones.signal.aborted) throw causa
      throw new Error(mensajeDe(causa))
    }
  }

  await vuelta(tarea.pedido)

  /* A model that says what it would do and stops has not done it. Asked once
     more, by name; twice is a model that will not. */
  if (
    marcha.recibida === null &&
    marcha.rechazos === 0 &&
    marcha.aviso === null &&
    !opciones.signal.aborted
  ) {
    await vuelta(`No has entregado nada. Entrega ahora llamando a ${tarea.entrega.nombre}.`)
  }

  if (opciones.signal.aborted) throw new DOMException('Parado.', 'AbortError')
  if (marcha.recibida !== null) return marcha.recibida.valor

  if (marcha.rechazos > 0) {
    throw new Error(
      `La IA no ha dado una respuesta que valga tras ${marcha.rechazos} intento${marcha.rechazos === 1 ? '' : 's'}: ${marcha.ultimos.join('; ')}`,
    )
  }
  throw new Error(marcha.aviso ?? 'La IA no ha entregado nada.')
}

/* ---- what a task may look at -------------------------------------------- */

/** Scene values past this are a pattern already seen, not information. */
const VALORES_MAXIMOS = 400

/**
 * A function's whole body by id, names included. The tasks hand the model a
 * digest of every function up front; this is for the one it wants in full.
 */
export const VER_FUNCION: Herramienta = {
  nombre: 'ver_funcion',
  descripcion:
    'El cuerpo entero de una función, por su id: los valores de una escena (fixture, canal y ' +
    'valor, con nombres), los pasos de un chaser, los miembros de una colección. Úsalo solo si ' +
    'el resumen que ya tienes no te basta para decidir.',
  esquema: {
    type: 'object',
    properties: { id: { type: 'integer', minimum: 0 } },
    required: ['id'],
  },
  ejecutar: async (entrada) => {
    const id = Number(entrada.id)
    const cuerpo = await api.functionBody(id)
    const valores = cuerpo.values ?? []
    const recortado =
      valores.length > VALORES_MAXIMOS
        ? {
            ...cuerpo,
            values: valores.slice(0, VALORES_MAXIMOS),
            nota: `${valores.length - VALORES_MAXIMOS} valores más, del mismo estilo`,
          }
        : cuerpo
    return { texto: JSON.stringify(recortado), resumen: `Ha mirado la función ${id}` }
  },
}

/** A fixture's channels, numbered from 0 as a script addresses them. */
export const VER_FIXTURE: Herramienta = {
  nombre: 'ver_fixture',
  descripcion:
    'Una fixture por su id, con sus canales numerados desde 0 y el nombre de cada uno. El ' +
    'número de un canal cambia con el modo: míralo antes de escribir un canal a mano.',
  esquema: {
    type: 'object',
    properties: { id: { type: 'integer', minimum: 0 } },
    required: ['id'],
  },
  ejecutar: async (entrada) => {
    const id = Number(entrada.id)
    const fixture = await api.fixture(id)
    return { texto: JSON.stringify(fixture), resumen: `Ha mirado «${fixture.name}»` }
  },
}

/* ---- what a function is, in a line --------------------------------------- */

const CANALES_MAXIMOS = 10
const NOMBRES_MAXIMOS = 12

function lista(nombres: string[]): string {
  const vistos = nombres.slice(0, NOMBRES_MAXIMOS)
  const resto = nombres.length - vistos.length
  return vistos.map((n) => `«${n}»`).join(', ') + (resto > 0 ? ` y ${resto} más` : '')
}

/**
 * What a function writes, short enough to give for every function of a task:
 * "8 fixtures: Red 255, Dimmer 255, Blue 0–40". It is what tells a palette
 * from a look and a position from both, and what a button's colour is read
 * from. Empty when the body says nothing a line can carry.
 */
export function resumenDe(cuerpo: FunctionBody): string {
  if (cuerpo.values && cuerpo.values.length > 0) {
    const canales = new Map<string, { n: number; min: number; max: number }>()
    const fixtures = new Set<number>()
    for (const v of cuerpo.values) {
      fixtures.add(v.fixture)
      const nombre = v.channelName ?? `canal ${v.channel}`
      const c = canales.get(nombre)
      if (c) {
        c.n++
        c.min = Math.min(c.min, v.value)
        c.max = Math.max(c.max, v.value)
      } else {
        canales.set(nombre, { n: 1, min: v.value, max: v.value })
      }
    }
    /* What is lit first: a channel held at zero is said, but after the ones
       that make the look. */
    const orden = [...canales].sort(([, a], [, b]) => b.max - a.max || b.n - a.n)
    const dichos = orden
      .slice(0, CANALES_MAXIMOS)
      .map(([nombre, c]) => `${nombre} ${c.min === c.max ? c.max : `${c.min}–${c.max}`}`)
    const resto = orden.length - dichos.length
    return `${fixtures.size} fixture${fixtures.size === 1 ? '' : 's'}: ${dichos.join(', ')}${resto > 0 ? ` y ${resto} canales más` : ''}`
  }
  if (cuerpo.steps && cuerpo.steps.length > 0) {
    return `${cuerpo.steps.length} pasos: ${lista(cuerpo.steps.map((s) => s.name))}`
  }
  if (cuerpo.members && cuerpo.members.length > 0) {
    return `arranca juntas ${lista(cuerpo.members.map((m) => m.name))}`
  }
  const partes: string[] = []
  if (cuerpo.algorithm) partes.push(`algoritmo ${cuerpo.algorithm}`)
  if (cuerpo.heads && cuerpo.heads.length > 0) partes.push(`${cuerpo.heads.length} cabezas`)
  if (cuerpo.groupName) partes.push(`sobre el grupo «${cuerpo.groupName}»`)
  if (cuerpo.colors && cuerpo.colors.length > 0) partes.push(`colores ${cuerpo.colors.join(' ')}`)
  return partes.join(', ')
}

/** The digest of each function, by id. One that cannot be read is left out:
 *  the task goes on with its name and type, which is what it had anyway. */
export async function resumenes(ids: number[]): Promise<Map<number, string>> {
  const leidos = await Promise.all(
    ids.map((id) =>
      api
        .functionBody(id)
        .then((cuerpo) => [id, resumenDe(cuerpo)] as const)
        .catch(() => [id, ''] as const),
    ),
  )
  return new Map(leidos.filter(([, texto]) => texto !== ''))
}
