/**
 * The model offered where the work is: when it is offered at all, and what
 * asking it looks like from the first word to the result.
 */

import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type AiSettings, api } from './api'
import { type ControlDeTarea, TareaIA, asistenteListo, useIA } from './ia'

vi.mock('./api', () => ({ api: { aiSettings: vi.fn() } }))

function ajustes(configured: boolean, provider: 'anthropic' | 'openai' = 'anthropic'): AiSettings {
  return {
    provider,
    dailyRequests: 300,
    providers: {
      anthropic: { model: 'claude-opus-5-5', baseUrl: '', configured, keyHint: '' },
      openai: { model: 'llama3', baseUrl: '', configured: false, keyHint: '' },
    },
    usage: { day: '2026-11-16', requests: 0, inputTokens: 0, outputTokens: 0 },
  }
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('whether there is a model to ask', () => {
  function Sonda() {
    const ia = useIA()
    return <p>{ia ? `con ${ia.provider}` : 'sin asistente'}</p>
  }

  it('there is one once a key is stored', async () => {
    vi.mocked(api.aiSettings).mockResolvedValue(ajustes(true))
    render(<Sonda />)
    expect(await screen.findByText('con anthropic')).toBeInTheDocument()
  })

  it('there is none without a key, and nothing is offered while it is not known', async () => {
    vi.mocked(api.aiSettings).mockResolvedValue(ajustes(false))
    render(<Sonda />)
    expect(screen.getByText('sin asistente')).toBeInTheDocument()
    await waitFor(() => expect(api.aiSettings).toHaveBeenCalled())
    expect(screen.getByText('sin asistente')).toBeInTheDocument()
  })

  it('a local OpenAI-style model needs no key', () => {
    expect(asistenteListo(ajustes(false, 'openai'))).toBe(true)
    expect(asistenteListo(ajustes(false))).toBe(false)
    expect(asistenteListo(null)).toBe(false)
  })

  it('a daemon that does not answer, or has no assistant at all, is no assistant', async () => {
    vi.mocked(api.aiSettings).mockRejectedValue(new Error('404'))
    const { unmount } = render(<Sonda />)
    await waitFor(() => expect(api.aiSettings).toHaveBeenCalled())
    expect(screen.getByText('sin asistente')).toBeInTheDocument()
    unmount()

    /* An older client's api object, or a test's stand-in, without the call. */
    ;(api as { aiSettings?: unknown }).aiSettings = undefined
    render(<Sonda />)
    await act(async () => undefined)
    expect(screen.getByText('sin asistente')).toBeInTheDocument()
    ;(api as { aiSettings?: unknown }).aiSettings = vi.fn()
  })
})

describe('asking', () => {
  /** A task that waits to be told how it ends. */
  function pendiente() {
    let control: ControlDeTarea | null = null
    let acabar: (resumen: string) => void = () => undefined
    let fallar: (causa: unknown) => void = () => undefined
    const hacer = vi.fn(
      (_instruccion: string, c: ControlDeTarea) =>
        new Promise<string>((resolve, reject) => {
          control = c
          acabar = resolve
          fallar = reject
          c.signal.addEventListener('abort', () =>
            reject(new DOMException('Cancelado', 'AbortError')),
          )
        }),
    )
    return {
      hacer,
      paso: (texto: string) => act(() => control?.paso(texto)),
      acabar: (resumen: string) => act(async () => acabar(resumen)),
      fallar: (causa: unknown) => act(async () => fallar(causa)),
      signal: () => control?.signal,
    }
  }

  function montar(over: Partial<Parameters<typeof TareaIA>[0]> = {}) {
    const tarea = pendiente()
    const onClose = vi.fn()
    const vista = render(
      <TareaIA
        titulo="Botonera con IA"
        explicacion="Monta una botonera."
        etiqueta="Cómo la quieres"
        hacer={tarea.hacer}
        onClose={onClose}
        {...over}
      />,
    )
    return { ...tarea, onClose, ...vista }
  }

  it('says what it will do, and spends nothing until asked', () => {
    const { hacer } = montar()
    expect(screen.getByRole('heading', { name: 'Botonera con IA' })).toBeInTheDocument()
    expect(screen.getByText('Monta una botonera.')).toBeInTheDocument()
    expect(hacer).not.toHaveBeenCalled()
  })

  it('goes with no instruction when none is needed, shows each step, and ends on what came of it', async () => {
    const user = userEvent.setup()
    const { hacer, paso, acabar, onClose } = montar()

    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))
    expect(hacer).toHaveBeenCalledWith('', expect.objectContaining({ signal: expect.anything() }))
    expect(screen.getByText('trabajando…')).toBeInTheDocument()
    expect(screen.getByLabelText(/Cómo la quieres/)).toBeDisabled()

    await paso('Ha mirado la función 3')
    await paso('Entrega recibida')
    expect(screen.getByRole('list', { name: 'Lo que ha hecho' }).children).toHaveLength(2)

    await acabar('Botonera «Sábado»: 6 botones')
    expect(screen.getByText(/Botonera «Sábado»: 6 botones/)).toBeInTheDocument()
    expect(screen.getByText(/Se deshace con Deshacer/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hacerlo' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('passes on what the person typed, trimmed', async () => {
    const user = userEvent.setup()
    const { hacer } = montar()

    await user.type(screen.getByLabelText(/Cómo la quieres/), '  los colores juntos ')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

    expect(hacer.mock.calls[0]?.[0]).toBe('los colores juntos')
  })

  it('will not go without words when the task is nothing without them', async () => {
    const user = userEvent.setup()
    const { hacer } = montar({ obligatoria: true, etiqueta: 'Qué tiene que hacer' })

    expect(screen.getByRole('button', { name: 'Hacerlo' })).toBeDisabled()
    expect(screen.getByLabelText('Qué tiene que hacer')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Qué tiene que hacer'), 'Arranca Azul')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))
    expect(hacer).toHaveBeenCalledTimes(1)
  })

  it('Parar stops the task and gives the form back, words and all', async () => {
    const user = userEvent.setup()
    const { signal } = montar()

    await user.type(screen.getByLabelText(/Cómo la quieres/), 'por colores')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))
    await user.click(screen.getByRole('button', { name: 'Parar' }))

    expect(signal()?.aborted).toBe(true)
    expect(await screen.findByRole('button', { name: 'Hacerlo' })).toBeEnabled()
    expect(screen.getByLabelText(/Cómo la quieres/)).toHaveValue('por colores')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('a failure is said, and can be tried again', async () => {
    const user = userEvent.setup()
    const { hacer, fallar } = montar()

    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))
    await fallar(new Error('Tope diario alcanzado'))

    expect(screen.getByRole('alert')).toHaveTextContent('Tope diario alcanzado')
    await user.click(screen.getByRole('button', { name: 'Probar otra vez' }))
    expect(hacer).toHaveBeenCalledTimes(2)
  })

  it('closing the sheet mid-task stops the task', async () => {
    const user = userEvent.setup()
    const { signal, unmount } = montar()

    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))
    expect(signal()?.aborted).toBe(false)
    unmount()
    expect(signal()?.aborted).toBe(true)
  })
})
