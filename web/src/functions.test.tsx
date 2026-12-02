/**
 * The functions screen's two doors to the assistant: a board out of the
 * chosen functions, and the program of a script. The tasks themselves are
 * stood in for -- they have their own tests -- so what is checked here is
 * that each door is there only when there is an assistant behind it, hands
 * over the right things, and does with the answer what the plain feature
 * would have done by hand.
 */

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type AiSettings, type FixtureState, type FunctionState, api } from './api'
import { botoneraConIA, scriptConIA } from './encargos'
import { Functions } from './functions'

vi.mock('./api', () => ({
  api: {
    aiSettings: vi.fn(),
    functionBody: vi.fn(),
    setBody: vi.fn(),
    scriptCheck: vi.fn(),
    addWidget: vi.fn(),
    project: vi.fn(),
  },
}))
vi.mock('./encargos', () => ({ botoneraConIA: vi.fn(), scriptConIA: vi.fn() }))
/* Neighbours of the screen that have their own tests and their own calls. */
vi.mock('./paletas', () => ({ Palettes: () => null }))
vi.mock('./piloto', () => ({ PilotRule: () => null, PilotTable: () => null }))
vi.mock('./show', () => ({ ShowTimeline: () => null }))

const fn = (id: number, name: string, type = 'Scene'): FunctionState => ({
  id,
  name,
  type,
  running: false,
})

const FUNCTIONS = [
  fn(1, 'Azul'),
  fn(2, 'Rojo'),
  fn(3, 'Persecución', 'Chaser'),
  fn(9, 'Guion', 'Script'),
]
const FIXTURES = [{ id: 4, name: 'Par 1', channels: 5 } as FixtureState]

const AI = {
  provider: 'anthropic',
  providers: { anthropic: { configured: true }, openai: { configured: false } },
} as AiSettings
const NO_AI = {
  provider: 'anthropic',
  providers: { anthropic: { configured: false }, openai: { configured: false } },
} as AiSettings

function mount(over: Partial<ComponentProps<typeof Functions>> = {}) {
  const onChanged = vi.fn()
  render(
    <Functions
      functions={FUNCTIONS}
      fixtures={FIXTURES}
      running={new Set()}
      shows={{}}
      revision={0}
      onToggle={vi.fn()}
      onTransport={vi.fn()}
      onChanged={onChanged}
      {...over}
    />,
  )
  return { onChanged }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.aiSettings).mockResolvedValue(AI)
  /* The editor asks whether its function is the one the show opens with. */
  vi.mocked(api.project).mockResolvedValue({ startupFunction: null } as never)
})

describe('a board out of the chosen functions', () => {
  it('is not offered on a desk with no assistant; the plain one still is', async () => {
    const user = userEvent.setup()
    vi.mocked(api.aiSettings).mockResolvedValue(NO_AI)
    mount()

    await user.click(screen.getByRole('button', { name: 'Selección' }))
    await waitFor(() => expect(api.aiSettings).toHaveBeenCalled())

    expect(screen.getByRole('button', { name: 'Crear botonera' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Botonera con IA' })).not.toBeInTheDocument()
  })

  it('waits for something to be chosen', async () => {
    const user = userEvent.setup()
    mount()

    await user.click(screen.getByRole('button', { name: 'Selección' }))
    expect(await screen.findByRole('button', { name: 'Botonera con IA' })).toBeDisabled()
  })

  it('hands the model the chosen functions, the name typed and what was said', async () => {
    const user = userEvent.setup()
    vi.mocked(botoneraConIA).mockResolvedValue('Botonera «Sábado»: 2 botones')
    const { onChanged } = mount()

    await user.click(screen.getByRole('button', { name: 'Selección' }))
    await user.click(screen.getByLabelText('Elegir Azul'))
    await user.click(screen.getByLabelText('Elegir Persecución'))
    await user.type(screen.getByLabelText('Nombre base / carpeta'), 'Sábado')
    await user.click(await screen.findByRole('button', { name: 'Botonera con IA' }))

    expect(screen.getByText(/mira las 2 funciones elegidas/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Cómo la quieres/), 'El chaser aparte')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

    expect(await screen.findByText(/Botonera «Sábado»: 2 botones/)).toBeInTheDocument()
    const [asked] = vi.mocked(botoneraConIA).mock.calls[0] ?? []
    expect(asked?.funciones.map((one) => one.name)).toEqual(['Azul', 'Persecución'])
    expect(asked?.nombre).toBe('Sábado')
    expect(asked?.instruccion).toBe('El chaser aparte')
    expect(asked?.ajustes).toBe(AI)
    /* The console is re-read, and the plain board was not built alongside. */
    expect(onChanged).toHaveBeenCalled()
    expect(api.addWidget).not.toHaveBeenCalled()
  })

  it('says why when the model or the console fails, and re-reads nothing', async () => {
    const user = userEvent.setup()
    vi.mocked(botoneraConIA).mockRejectedValue(new Error('La IA no ha entregado nada.'))
    const { onChanged } = mount()

    await user.click(screen.getByRole('button', { name: 'Selección' }))
    await user.click(screen.getByLabelText('Elegir Azul'))
    await user.click(await screen.findByRole('button', { name: 'Botonera con IA' }))
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('La IA no ha entregado nada.')
    expect(onChanged).not.toHaveBeenCalled()
  })
})

describe("a script's program", () => {
  const open = async (user: ReturnType<typeof userEvent.setup>, data = '') => {
    vi.mocked(api.functionBody).mockResolvedValue({ id: 9, type: 'Script', data })
    const mounted = mount()
    await user.click(screen.getByRole('button', { name: 'Guion' }))
    await screen.findByRole('button', { name: 'Comprobar sintaxis' })
    return mounted
  }

  it('is not offered on a desk with no assistant', async () => {
    const user = userEvent.setup()
    vi.mocked(api.aiSettings).mockResolvedValue(NO_AI)
    await open(user)

    expect(screen.queryByRole('button', { name: 'Escribir con IA' })).not.toBeInTheDocument()
  })

  it('needs to be told what the script is for', async () => {
    const user = userEvent.setup()
    await open(user)

    await user.click(await screen.findByRole('button', { name: 'Escribir con IA' }))
    expect(screen.getByRole('button', { name: 'Hacerlo' })).toBeDisabled()
    expect(scriptConIA).not.toHaveBeenCalled()
  })

  it('hands over the program there is, and saves the one that comes back as a typed one is', async () => {
    const user = userEvent.setup()
    const written = 'startfunction:1 // Azul\nwait:10000'
    vi.mocked(scriptConIA).mockResolvedValue(written)
    vi.mocked(api.setBody).mockResolvedValue({})
    const { onChanged } = await open(user, 'wait:5')

    await user.click(await screen.findByRole('button', { name: 'Escribir con IA' }))
    expect(screen.getByText(/parte del programa que ya hay/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Qué tiene que hacer'), 'Azul diez segundos')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

    expect(await screen.findByText(/Programa escrito: 2 líneas\./)).toBeInTheDocument()
    const [asked] = vi.mocked(scriptConIA).mock.calls[0] ?? []
    expect(asked?.funcion.id).toBe(9)
    expect(asked?.programa).toBe('wait:5')
    expect(asked?.funciones).toBe(FUNCTIONS)
    expect(asked?.fixtures).toBe(FIXTURES)
    expect(asked?.instruccion).toBe('Azul diez segundos')

    expect(api.setBody).toHaveBeenCalledWith(9, { data: written })
    expect(onChanged).toHaveBeenCalled()
    expect(screen.getByPlaceholderText(/setfixture:0 ch:0 val:255/)).toHaveValue(written)
  })

  it('a program the daemon will not store is a failure said in the sheet, and the editor keeps its own', async () => {
    const user = userEvent.setup()
    vi.mocked(scriptConIA).mockResolvedValue('wait:1')
    vi.mocked(api.setBody).mockRejectedValue(new Error('This function is running'))
    await open(user, 'wait:5')

    await user.click(await screen.findByRole('button', { name: 'Escribir con IA' }))
    await user.type(screen.getByLabelText('Qué tiene que hacer'), 'Espera menos')
    await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('This function is running')
    expect(screen.getByPlaceholderText(/setfixture:0 ch:0 val:255/)).toHaveValue('wait:5')
  })
})
