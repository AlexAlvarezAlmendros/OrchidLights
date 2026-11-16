/**
 * The autopilot, tested as the two people who meet it do.
 *
 * The operator's contract is the show bar's honesty: AUTO says whether the
 * desk is armed, a layer says whose it is tonight, and every lever sends
 * exactly what it reads. The designer's is that a rule can be as short as a
 * role, that the last energy cannot be unticked into a rule that never plays,
 * and that proposing forty rules is one gesture and one undo.
 */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type AiSettings, type AutoRule, type Autopilot, type FunctionState, api } from './api'
import { reglasConIA } from './encargos'
import { PilotDock, PilotRule, PilotTable } from './piloto'

vi.mock('./api', () => ({
  api: {
    setAutoState: vi.fn(),
    autoNext: vi.fn(),
    autoDownbeat: vi.fn(),
    setAutoRule: vi.fn(),
    removeAutoRule: vi.fn(),
    setAutoSettings: vi.fn(),
    autoSuggest: vi.fn(),
    undoBatch: vi.fn(),
    undoBatchEnd: vi.fn(),
    setBeat: vi.fn(),
    aiSettings: vi.fn(),
  },
}))
vi.mock('./encargos', () => ({ reglasConIA: vi.fn() }))

const fn = (id: number, name: string, type = 'Scene'): FunctionState => ({
  id,
  name,
  type,
  running: false,
})

const rule = (over: Partial<AutoRule> = {}): AutoRule => ({
  function: 1,
  role: 'look',
  energy: ['low', 'mid', 'high'],
  enter: 'phrase',
  hold: { min: 8, max: 32 },
  weight: 1,
  speed: 1,
  ...over,
})

const pilot = (over: Partial<Autopilot> = {}): Autopilot => ({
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
  rules: [rule()],
  state: {
    armed: false,
    parked: false,
    layers: {
      look: { enabled: true, current: null, bars: 0, held: 0 },
      color: { enabled: true, current: null, bars: 0, held: 0 },
      position: { enabled: true, current: null, bars: 0, held: 0 },
      accent: { enabled: false, current: null, bars: 0, held: 0 },
      tempo: { enabled: true, held: 0 },
    },
  },
  clock: {
    source: 'internal',
    bpm: 128,
    steady: true,
    beat: 1,
    bar: 1,
    beatsPerBar: 4,
    barsPerPhrase: 8,
    energy: 0.5,
    level: 'mid',
    hearing: false,
    silent: false,
  },
  ...over,
})

const FUNCTIONS = [fn(1, 'Persecución'), fn(2, 'Rojo'), fn(3, 'Frente'), fn(4, 'Noche', 'Show')]

function mountDock(over: Partial<ComponentProps<typeof PilotDock>> = {}) {
  const onPilot = vi.fn()
  const onError = vi.fn()
  const props = {
    pilot: pilot(),
    beat: { beat: 0, bar: 0 },
    functions: FUNCTIONS,
    onPilot,
    onError,
    ...over,
  }
  const view = render(<PilotDock {...props} />)
  return { ...view, onPilot, onError, props }
}

beforeEach(() => {
  vi.resetAllMocks()
  const base = pilot()
  vi.mocked(api.setAutoState).mockResolvedValue({ state: base.state, clock: base.clock })
  vi.mocked(api.autoNext).mockResolvedValue({ state: base.state })
  vi.mocked(api.autoDownbeat).mockResolvedValue({ clock: base.clock })
  vi.mocked(api.setAutoRule).mockResolvedValue(rule())
  vi.mocked(api.removeAutoRule).mockResolvedValue({ removed: 1 })
  vi.mocked(api.setAutoSettings).mockResolvedValue(base.settings)
  vi.mocked(api.autoSuggest).mockResolvedValue({ suggestions: [] })
  vi.mocked(api.undoBatch).mockResolvedValue({ open: true, label: '' })
  vi.mocked(api.undoBatchEnd).mockResolvedValue({ sealed: 0, undo: true })
  vi.mocked(api.setBeat).mockResolvedValue({ source: 'audio', bpm: 128 })
})

describe('PilotDock', () => {
  it('draws nothing against a daemon that has no autopilot', () => {
    const { container } = mountDock({ pilot: null })
    expect(container).toBeEmptyDOMElement()
  })

  it('AUTO says whether the desk is armed, and one press arms it', async () => {
    const user = userEvent.setup()
    const { onPilot } = mountDock()

    const auto = screen.getByRole('button', { name: 'AUTO' })
    expect(auto).toHaveAttribute('aria-pressed', 'false')

    await user.click(auto)
    expect(api.setAutoState).toHaveBeenCalledWith({ armed: true })
    // What the daemon answered is shown at once, not a bar later.
    await waitFor(() => expect(onPilot).toHaveBeenCalled())
  })

  it('armed and waiting for music is still armed, and says it is waiting', async () => {
    const user = userEvent.setup()
    const waiting = pilot()
    waiting.state = { ...waiting.state, armed: true, parked: true }
    mountDock({ pilot: waiting })

    const auto = screen.getByRole('button', { name: 'AUTO' })
    expect(auto).toHaveAttribute('aria-pressed', 'true')
    expect(auto).toHaveAttribute('data-parked', 'true')

    await user.click(screen.getByRole('button', { name: /capas y música/ }))
    expect(screen.getByText(/espera a que vuelva/)).toBeInTheDocument()
  })

  it('the panel names what each layer plays, and whose it is', async () => {
    const user = userEvent.setup()
    const live = pilot()
    live.state = {
      armed: true,
      parked: false,
      layers: {
        ...live.state.layers,
        look: { enabled: true, current: 1, bars: 5, held: 0 },
        color: { enabled: true, current: null, bars: 0, held: 12 },
      },
    }
    mountDock({ pilot: live, beat: { beat: 3, bar: 6 } })

    await user.click(screen.getByRole('button', { name: /capas y música/ }))
    const panel = screen.getByRole('group', { name: 'Piloto automático' })

    expect(within(panel).getByText('Persecución')).toBeInTheDocument()
    expect(within(panel).getByText('5 c.')).toBeInTheDocument()
    // A layer the operator pressed is theirs, and for how long.
    expect(within(panel).getByText('tuya 12 compases')).toBeInTheDocument()
    // No position has a rule: said, instead of a layer that silently does nothing.
    expect(within(panel).getAllByText('sin funciones marcadas').length).toBeGreaterThan(0)
    // The count comes from the live beat, not from the once-a-bar message.
    expect(within(panel).getByText('compás 6/8')).toBeInTheDocument()
  })

  it('a layer toggle sends that layer and nothing else', async () => {
    const user = userEvent.setup()
    mountDock()
    await user.click(screen.getByRole('button', { name: /capas y música/ }))

    await user.click(screen.getByRole('button', { name: 'Color' }))
    expect(api.setAutoState).toHaveBeenCalledWith({ layers: { color: false } })

    // Accents come switched off; pressing gives the layer to the autopilot.
    await user.click(screen.getByRole('button', { name: 'Acento' }))
    expect(api.setAutoState).toHaveBeenLastCalledWith({ layers: { accent: true } })
  })

  it('the energy is set by hand and given back to the measure with null', async () => {
    const user = userEvent.setup()
    const { rerender, props } = mountDock()
    await user.click(screen.getByRole('button', { name: /capas y música/ }))

    await user.click(screen.getByRole('button', { name: 'Alta' }))
    expect(api.setAutoState).toHaveBeenCalledWith({ energy: 'high' })

    const fixed = pilot()
    fixed.clock = { ...fixed.clock, manualLevel: 'high', level: 'high' }
    rerender(<PilotDock {...props} pilot={fixed} />)
    await user.click(screen.getByRole('button', { name: 'Medida' }))
    expect(api.setAutoState).toHaveBeenLastCalledWith({ energy: null })
  })

  it('"next" is for an armed desk, and names its layer', async () => {
    const user = userEvent.setup()
    const { rerender, props } = mountDock()
    await user.click(screen.getByRole('button', { name: /capas y música/ }))

    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Siguiente look' })).toBeDisabled()

    const armed = pilot()
    armed.state = { ...armed.state, armed: true }
    rerender(<PilotDock {...props} pilot={armed} />)

    await user.click(screen.getByRole('button', { name: 'Siguiente look' }))
    expect(api.autoNext).toHaveBeenCalledWith('look')
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(api.autoNext).toHaveBeenLastCalledWith()

    // "One is here" needs no arming: it is the clock's, not the autopilot's.
    await user.click(screen.getByRole('button', { name: 'Uno aquí' }))
    expect(api.autoDownbeat).toHaveBeenCalled()
  })

  it('a refusal is said, not swallowed', async () => {
    const user = userEvent.setup()
    vi.mocked(api.setBeat).mockRejectedValue(new Error('This machine has no audio input'))
    const { onError } = mountDock()
    await user.click(screen.getByRole('button', { name: /capas y música/ }))

    await user.click(screen.getByRole('button', { name: 'Audio' }))
    await waitFor(() => expect(onError).toHaveBeenCalledWith('This machine has no audio input'))
  })

  it('with no rules it says where they are made', async () => {
    const user = userEvent.setup()
    mountDock({ pilot: pilot({ rules: [] }) })
    await user.click(screen.getByRole('button', { name: /capas y música/ }))
    expect(screen.getByText(/Funciones → Piloto/)).toBeInTheDocument()
  })
})

describe('PilotRule', () => {
  const mount = (over: Partial<ComponentProps<typeof PilotRule>> = {}) => {
    const onRun = vi.fn((action: () => Promise<unknown>) => action())
    render(<PilotRule fn={fn(1, 'Persecución')} rule={rule()} onRun={onRun} {...over} />)
    return { onRun }
  }

  it('without a rule the function is out, and says what that means', () => {
    mount({ rule: undefined })
    expect(screen.getByRole('button', { name: 'Fuera' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/no existe para el piloto/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Entra en')).not.toBeInTheDocument()
  })

  it("choosing a role sends only the role: the daemon fills in that role's defaults", async () => {
    const user = userEvent.setup()
    mount({ rule: undefined })
    await user.click(screen.getByRole('button', { name: 'Acento' }))
    // Not a look's eight bars carried over: an accent has its own defaults.
    expect(api.setAutoRule).toHaveBeenCalledWith(1, { role: 'accent' })
  })

  it('"Fuera" removes the rule', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Fuera' }))
    expect(api.removeAutoRule).toHaveBeenCalledWith(1)
  })

  it('an energy can be unticked, but never the last one', async () => {
    const user = userEvent.setup()
    mount()
    await user.click(screen.getByRole('button', { name: 'Baja' }))
    expect(api.setAutoRule).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ role: 'look', energy: ['mid', 'high'], enter: 'phrase' }),
    )
  })

  it('the last energy standing cannot be unticked into a rule that never plays', () => {
    mount({ rule: rule({ energy: ['high'] }) })
    expect(screen.getByRole('button', { name: 'Alta' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Baja' })).toBeEnabled()
  })

  it('a hold is sent when the field is left, whole, and never shorter than its minimum', async () => {
    const user = userEvent.setup()
    mount()

    const min = screen.getByLabelText('Mínimo (compases)')
    await user.clear(min)
    await user.type(min, '40')
    // Typing passes through 4; nothing is sent until the field is left.
    expect(api.setAutoRule).not.toHaveBeenCalled()

    await user.tab()
    // 40 is past the old maximum of 32, so the maximum follows it up.
    expect(api.setAutoRule).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ hold: { min: 40, max: 40 } }),
    )
  })

  it('an accent has a length and no maximum; only a look has a tempo', () => {
    mount({ rule: rule({ role: 'accent', enter: 'drop', hold: { min: 1, max: 0 } }) })
    expect(screen.getByLabelText('Dura (compases)')).toHaveValue(1)
    expect(screen.queryByLabelText(/Máximo/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Tempo mientras suena')).not.toBeInTheDocument()
  })
})

describe('PilotTable', () => {
  const mount = (over: Partial<ComponentProps<typeof PilotTable>> = {}) => {
    const onChanged = vi.fn()
    const onClose = vi.fn()
    render(
      <PilotTable
        pilot={pilot()}
        functions={FUNCTIONS}
        onChanged={onChanged}
        onClose={onClose}
        {...over}
      />,
    )
    return { onChanged, onClose }
  }

  it('lists what can be marked, and a show is not one of them', () => {
    mount()
    expect(screen.getByRole('rowheader', { name: /Persecución/ })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: /Rojo/ })).toBeInTheDocument()
    expect(screen.queryByRole('rowheader', { name: /Noche/ })).not.toBeInTheDocument()
  })

  it('a function without a rule has nothing to tick until it has a layer', async () => {
    const user = userEvent.setup()
    const { onChanged } = mount()

    expect(screen.getByLabelText('Rojo con energía alta')).toBeDisabled()
    expect(screen.getByLabelText('Persecución con energía alta')).toBeChecked()

    await user.selectOptions(screen.getByLabelText('Capa de Rojo'), 'color')
    expect(api.setAutoRule).toHaveBeenCalledWith(2, { role: 'color' })
    await waitFor(() => expect(onChanged).toHaveBeenCalled())
  })

  it('unticking an energy keeps the rest of the rule as it was', async () => {
    const user = userEvent.setup()
    mount({ pilot: pilot({ rules: [rule({ enter: 'drop', weight: 4 })] }) })

    await user.click(screen.getByLabelText('Persecución con energía baja'))
    expect(api.setAutoRule).toHaveBeenCalledWith(1, {
      role: 'look',
      energy: ['mid', 'high'],
      enter: 'drop',
      hold: { min: 8, max: 32 },
      weight: 4,
      speed: 1,
    })
  })

  it('proposing marks everything unmarked as one undo', async () => {
    const user = userEvent.setup()
    vi.mocked(api.autoSuggest).mockResolvedValue({
      suggestions: [
        { function: 2, name: 'Rojo', type: 'Scene', role: 'color' },
        { function: 3, name: 'Frente', type: 'Scene', role: 'position' },
      ],
    })
    const order: string[] = []
    vi.mocked(api.undoBatch).mockImplementation(async () => {
      order.push('open')
      return { open: true, label: '' }
    })
    vi.mocked(api.setAutoRule).mockImplementation(async (id) => {
      order.push(`rule ${id}`)
      return rule()
    })
    vi.mocked(api.undoBatchEnd).mockImplementation(async () => {
      order.push('close')
      return { sealed: 2, undo: true }
    })

    const { onChanged } = mount()
    await user.click(screen.getByRole('button', { name: /Proponer las 2 sin marcar/ }))

    await waitFor(() => expect(onChanged).toHaveBeenCalled())
    expect(order).toEqual(['open', 'rule 2', 'rule 3', 'close'])
    expect(api.setAutoRule).toHaveBeenCalledWith(3, { role: 'position' })
  })

  it('the batch is closed even when a rule is refused, and the refusal is shown', async () => {
    const user = userEvent.setup()
    vi.mocked(api.autoSuggest).mockResolvedValue({
      suggestions: [{ function: 2, name: 'Rojo', type: 'Scene', role: 'color' }],
    })
    vi.mocked(api.setAutoRule).mockRejectedValue(new Error('No function with id 2'))

    mount()
    await user.click(screen.getByRole('button', { name: /Proponer/ }))

    expect(await screen.findByText('No function with id 2')).toBeInTheDocument()
    // An open batch would swallow the next person's edits into this one.
    expect(api.undoBatchEnd).toHaveBeenCalled()
  })

  describe('with an assistant', () => {
    const AI = {
      provider: 'anthropic',
      providers: { anthropic: { configured: true }, openai: { configured: false } },
    } as AiSettings

    it('is not offered on a desk that has none set up', async () => {
      vi.mocked(api.aiSettings).mockResolvedValue({
        ...AI,
        providers: { ...AI.providers, anthropic: { ...AI.providers.anthropic, configured: false } },
      })
      mount()

      await waitFor(() => expect(api.aiSettings).toHaveBeenCalled())
      expect(screen.queryByRole('button', { name: 'Proponer con IA' })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Proponer las 2 sin marcar/ })).toBeEnabled()
    })

    it('hands the model the unmarked functions and re-reads the rules when it is done', async () => {
      const user = userEvent.setup()
      vi.mocked(api.aiSettings).mockResolvedValue(AI)
      vi.mocked(reglasConIA).mockResolvedValue('2 reglas: 1 color, 1 posición.')
      const { onChanged } = mount()

      await user.click(await screen.findByRole('button', { name: 'Proponer con IA' }))
      await user.type(screen.getByLabelText(/Qué debe tener en cuenta/), 'Es una boda')
      await user.click(screen.getByRole('button', { name: 'Hacerlo' }))

      expect(await screen.findByText(/2 reglas: 1 color, 1 posición\./)).toBeInTheDocument()
      const [asked] = vi.mocked(reglasConIA).mock.calls[0] ?? []
      /* Rojo and Frente: Persecución has its rule and a Show cannot have one. */
      expect(asked?.pendientes.map((one) => one.name)).toEqual(['Rojo', 'Frente'])
      expect(asked?.funciones).toBe(FUNCTIONS)
      expect(asked?.instruccion).toBe('Es una boda')
      expect(asked?.ajustes).toBe(AI)
      expect(onChanged).toHaveBeenCalled()
      /* The plain proposal was not run alongside. */
      expect(api.autoSuggest).not.toHaveBeenCalled()
    })

    it('has nothing to offer when every function is marked', async () => {
      vi.mocked(api.aiSettings).mockResolvedValue(AI)
      mount({
        pilot: pilot({ rules: [rule(), rule({ function: 2 }), rule({ function: 3 })] }),
      })

      expect(await screen.findByRole('button', { name: 'Proponer con IA' })).toBeDisabled()
    })
  })

  it('a setting names one field and sends one field', async () => {
    const user = userEvent.setup()
    mount()

    const phrase = screen.getByLabelText('Compases por frase')
    await user.clear(phrase)
    await user.type(phrase, '16')
    await user.tab()
    expect(api.setAutoSettings).toHaveBeenCalledWith({ barsPerPhrase: 16 })

    const order = screen.getByRole('group', { name: 'Orden de look' })
    await user.click(within(order).getByRole('button', { name: 'En orden' }))
    expect(api.setAutoSettings).toHaveBeenLastCalledWith({
      layers: { look: { enabled: true, order: 'sequence' } },
    })
  })
})
