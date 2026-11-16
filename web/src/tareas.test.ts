/**
 * @vitest-environment jsdom
 *
 * A task, against a scripted model.
 *
 * What it promises is the subject: only a checked answer comes out, a refused
 * one goes back to the model to be corrected, a model that will not answer is
 * an error and not a silence, and nothing a task is given to look with can
 * write to the desk.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type AiSettings, type FunctionBody, api } from './api'
import type { Herramienta } from './herramientas'
import {
  type Dialecto,
  DialectoAnthropic,
  DialectoOpenAI,
  type Respuesta,
  anthropicCliente,
} from './proveedores'
import {
  type Comprobado,
  INTENTOS,
  type Tarea,
  VER_FUNCION,
  correrTarea,
  resumenDe,
  resumenes,
} from './tareas'

vi.mock('./api', () => ({ api: { functionBody: vi.fn(), fixture: vi.fn() } }))
vi.mock('./proveedores', () => ({
  DialectoAnthropic: vi.fn(),
  DialectoOpenAI: vi.fn(),
  anthropicCliente: vi.fn(),
  openaiCliente: vi.fn(),
}))

const USO = { entrada: 10, salida: 5 }

const llama = (nombre: string, entrada: unknown, id = `${nombre}-${Math.random()}`): Respuesta => ({
  fin: 'herramientas',
  llamadas: [{ id, nombre, entrada }],
  uso: USO,
})
const calla: Respuesta = { fin: 'fin', llamadas: [], uso: USO }

/** A dialect that replays answers and records what the loop handed it. */
function guion(respuestas: Respuesta[]) {
  const usuario: string[] = []
  const resultados: { id: string; contenido: string; error: boolean }[][] = []
  const pendientes = [...respuestas]
  const llamar = vi.fn(async () => {
    const siguiente = pendientes.shift()
    if (!siguiente) throw new Error('el guion se acabó')
    return siguiente
  })
  const dialecto: Dialecto = {
    usuario: (texto) => usuario.push(texto),
    llamar,
    resultados: (r) => resultados.push(r),
  }
  return { dialecto, usuario, resultados, llamar }
}

/** A task whose answer is one even number. */
function tarea(mirar: Herramienta[] = [VER_FUNCION]): Tarea<number> {
  return {
    instrucciones: 'Da un número par.',
    pedido: 'Un par, por favor.',
    mirar,
    entrega: {
      nombre: 'entregar',
      descripcion: 'El número.',
      esquema: { type: 'object', properties: { n: { type: 'integer' } }, required: ['n'] },
      comprobar: (entrada): Comprobado<number> =>
        Number(entrada.n) % 2 === 0
          ? { valor: Number(entrada.n) }
          : { problemas: [`${entrada.n} es impar`] },
    },
  }
}

const AJUSTES: AiSettings = {
  provider: 'anthropic',
  dailyRequests: 300,
  providers: {
    anthropic: { model: 'claude-opus-5-5', baseUrl: '', configured: true, keyHint: '' },
    openai: { model: 'llama3', baseUrl: '', configured: false, keyHint: '' },
  },
  usage: { day: '2026-11-16', requests: 0, inputTokens: 0, outputTokens: 0 },
}

async function correr(
  respuestas: Respuesta[],
  cual = tarea(),
  signal = new AbortController().signal,
) {
  const g = guion(respuestas)
  const pasos: string[] = []
  const promesa = correrTarea(cual, {
    ajustes: AJUSTES,
    signal,
    paso: (texto) => pasos.push(texto),
    dialecto: () => g.dialecto,
  })
  return { ...g, pasos, promesa }
}

beforeEach(() => vi.resetAllMocks())

describe('a task', () => {
  it('ends with the checked answer, and does not call the model again to hear it say so', async () => {
    const { promesa, llamar, usuario, pasos } = await correr([llama('entregar', { n: 4 })])

    await expect(promesa).resolves.toBe(4)
    expect(llamar).toHaveBeenCalledTimes(1)
    expect(usuario).toEqual(['Un par, por favor.'])
    expect(pasos).toEqual(['Entrega recibida'])
  })

  it('lets the model look first, and says what it looked at', async () => {
    vi.mocked(api.functionBody).mockResolvedValue({ id: 3, type: 'Scene' })
    const { promesa, pasos } = await correr([
      llama('ver_funcion', { id: 3 }),
      llama('entregar', { n: 2 }),
    ])

    await expect(promesa).resolves.toBe(2)
    expect(pasos).toEqual(['Ha mirado la función 3', 'Entrega recibida'])
  })

  it('sends a refused answer back with what is wrong, and takes the corrected one', async () => {
    const { promesa, resultados, pasos } = await correr([
      llama('entregar', { n: 3 }),
      llama('entregar', { n: 6 }),
    ])

    await expect(promesa).resolves.toBe(6)
    expect(resultados[0]?.[0]).toMatchObject({ error: true })
    expect(resultados[0]?.[0]?.contenido).toContain('3 es impar')
    expect(pasos[0]).toBe('Entrega devuelta: 3 es impar')
  })

  it('gives up on an answer refused three times, and says the last reason', async () => {
    const { promesa, llamar } = await correr([
      llama('entregar', { n: 1 }),
      llama('entregar', { n: 3 }),
      llama('entregar', { n: 5 }),
      llama('entregar', { n: 8 }),
    ])

    await expect(promesa).rejects.toThrow(/tras 3 intentos: 5 es impar/)
    expect(llamar).toHaveBeenCalledTimes(INTENTOS)
  })

  it('asks once more, by name, of a model that talked and delivered nothing', async () => {
    const { promesa, usuario } = await correr([calla, llama('entregar', { n: 10 })])

    await expect(promesa).resolves.toBe(10)
    expect(usuario[1]).toContain('entregar')
  })

  it('is an error, not a silence, when the model never delivers', async () => {
    const { promesa, usuario } = await correr([calla, calla])

    await expect(promesa).rejects.toThrow('La IA no ha entregado nada.')
    expect(usuario).toHaveLength(2)
  })

  it('does not insist with a model that declined', async () => {
    const { promesa, llamar } = await correr([{ fin: 'rechazo', llamadas: [], uso: USO }])

    await expect(promesa).rejects.toThrow(/declinado/)
    expect(llamar).toHaveBeenCalledTimes(1)
  })

  it('never runs a second delivery after the first was taken', async () => {
    const comprobar = vi.fn((entrada: Record<string, unknown>) => ({ valor: Number(entrada.n) }))
    const cual = tarea()
    cual.entrega.comprobar = comprobar
    const { promesa } = await correr(
      [
        {
          fin: 'herramientas',
          uso: USO,
          llamadas: [
            { id: 'a', nombre: 'entregar', entrada: { n: 2 } },
            { id: 'b', nombre: 'entregar', entrada: { n: 4 } },
          ],
        },
      ],
      cual,
    )

    await expect(promesa).resolves.toBe(2)
    expect(comprobar).toHaveBeenCalledTimes(1)
  })

  it('refuses to be given a tool that writes or lights the room', async () => {
    const escribe: Herramienta = { ...VER_FUNCION, nombre: 'aplicar', escribe: true }
    const enciende: Herramienta = { ...VER_FUNCION, nombre: 'probar', enciende: true }

    for (const intrusa of [escribe, enciende]) {
      const { promesa, llamar } = await correr([llama('entregar', { n: 2 })], tarea([intrusa]))
      await expect(promesa).rejects.toThrow(/solo mira/)
      expect(llamar).not.toHaveBeenCalled()
    }
  })

  it('stopped by the person, it stops as an abort and delivers nothing', async () => {
    const corte = new AbortController()
    const g = guion([])
    g.llamar.mockImplementation(async () => {
      corte.abort()
      throw new DOMException('Cancelado', 'AbortError')
    })

    const promesa = correrTarea(tarea(), {
      ajustes: AJUSTES,
      signal: corte.signal,
      paso: () => undefined,
      dialecto: () => g.dialecto,
    })

    await expect(promesa).rejects.toMatchObject({ name: 'AbortError' })
  })

  it("puts the provider's failure in the provider's words", async () => {
    const g = guion([])
    g.llamar.mockRejectedValue({ error: { error: { message: 'Tope diario alcanzado' } } })

    await expect(
      correrTarea(tarea(), {
        ajustes: AJUSTES,
        signal: new AbortController().signal,
        paso: () => undefined,
        dialecto: () => g.dialecto,
      }),
    ).rejects.toThrow('Tope diario alcanzado')
  })
})

describe('the model a task asks', () => {
  const opciones = { signal: new AbortController().signal, paso: () => undefined }

  it("is Anthropic's at medium effort, with the delivery tool among the tools", async () => {
    const g = guion([llama('entregar', { n: 2 })])
    vi.mocked(anthropicCliente).mockReturnValue('cliente-anthropic' as never)
    vi.mocked(DialectoAnthropic).mockImplementation(() => g.dialecto as never)

    await correrTarea(tarea(), { ...opciones, ajustes: AJUSTES })

    const [cliente, modelo, herramientas, sistema, esfuerzo] =
      vi.mocked(DialectoAnthropic).mock.calls[0] ?? []
    expect(cliente).toBe('cliente-anthropic')
    expect(modelo).toBe('claude-opus-5-5')
    expect((herramientas as Herramienta[]).map((h) => h.nombre)).toEqual([
      'ver_funcion',
      'entregar',
    ])
    expect(sistema).toBe('Da un número par.')
    expect(esfuerzo).toBe('medium')
  })

  it('is the OpenAI-style one when that is what the desk is set to', async () => {
    const g = guion([llama('entregar', { n: 2 })])
    vi.mocked(DialectoOpenAI).mockImplementation(() => g.dialecto as never)

    await correrTarea(tarea(), { ...opciones, ajustes: { ...AJUSTES, provider: 'openai' } })

    expect(vi.mocked(DialectoOpenAI).mock.calls[0]?.[1]).toBe('llama3')
    expect(DialectoAnthropic).not.toHaveBeenCalled()
  })
})

describe('what a function is, in a line', () => {
  const valor = (fixture: number, channelName: string, value: number) => ({
    fixture,
    channel: 0,
    value,
    channelName,
  })

  it('a scene is its fixtures and its channels, what is lit first', () => {
    const cuerpo: FunctionBody = {
      id: 1,
      type: 'Scene',
      values: [
        valor(1, 'Red', 0),
        valor(1, 'Blue', 255),
        valor(2, 'Red', 40),
        valor(2, 'Blue', 255),
      ],
    }
    expect(resumenDe(cuerpo)).toBe('2 fixtures: Blue 255, Red 0–40')
  })

  it('a chaser is its steps and a collection its members, by name', () => {
    const paso = (name: string) => ({
      index: 0,
      function: 1,
      name,
      fadeIn: 0,
      hold: 0,
      fadeOut: 0,
      duration: 0,
    })
    expect(resumenDe({ id: 2, type: 'Chaser', steps: [paso('Azul'), paso('Rojo')] })).toBe(
      '2 pasos: «Azul», «Rojo»',
    )
    expect(
      resumenDe({
        id: 3,
        type: 'Collection',
        members: [
          { function: 1, name: 'Posición' },
          { function: 2, name: 'Persecución' },
        ],
      }),
    ).toBe('arranca juntas «Posición», «Persecución»')
  })

  it('says nothing of a body with nothing a line can carry', () => {
    expect(resumenDe({ id: 4, type: 'Show' })).toBe('')
  })

  it('a function that cannot be read is left out, and the rest still come', async () => {
    vi.mocked(api.functionBody).mockImplementation(async (id) => {
      if (id === 2) throw new Error('No function with id 2')
      return { id, type: 'EFX', algorithm: 'Circle' }
    })

    const leidos = await resumenes([1, 2])
    expect([...leidos]).toEqual([[1, 'algoritmo Circle']])
  })

  it('looking at a function hands back its values, cut where they stop saying anything new', async () => {
    vi.mocked(api.functionBody).mockResolvedValue({
      id: 9,
      type: 'Scene',
      values: Array.from({ length: 450 }, (_, i) => valor(i, 'Dimmer', 255)),
    })

    const r = await VER_FUNCION.ejecutar({ id: 9 }, {} as never)
    const visto = JSON.parse(r.texto) as { values: unknown[]; nota: string }
    expect(visto.values).toHaveLength(400)
    expect(visto.nota).toContain('50 valores más')
  })
})
