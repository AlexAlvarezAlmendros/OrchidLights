/**
 * The function editor shows the function it says it shows.
 *
 * Its fields are uncontrolled -- they read their default when they mount and
 * never again -- which is fine until the thing they describe changes under
 * them. It did, two ways: opening another function without closing the panel
 * left the folder and the times of the previous one under the new name, and
 * «Repartir offsets» wrote the new offsets to the desk and went on showing
 * zeros. Both read as the desk having lost the edit.
 */
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type FunctionState, api } from './api'
import { Functions } from './functions'

/* Every route answers something: the screen asks for palettes, bodies and
   more as it mounts, and none of that is what is under test here. */
vi.mock('./api', () => {
  const routes: Record<string, unknown> = {}
  return {
    api: new Proxy(routes, {
      get: (target, name: string) => {
        target[name] ??= vi.fn().mockResolvedValue({})
        return target[name]
      },
    }),
  }
})

const fn = (over: Partial<FunctionState>): FunctionState =>
  ({
    id: 0,
    name: 'Función',
    type: 'Scene',
    running: false,
    fadeIn: 0,
    fadeOut: 0,
    duration: 0,
    runOrder: 'loop',
    direction: 'forward',
    tempoType: 'time',
    ...over,
  }) as FunctionState

function mount(functions: FunctionState[]) {
  return render(
    <Functions
      functions={functions}
      fixtures={[]}
      running={new Set()}
      shows={{}}
      revision={0}
      onToggle={vi.fn()}
      onTransport={vi.fn()}
      onChanged={vi.fn()}
    />,
  )
}

const field = (label: string) =>
  screen.getByText(label, { selector: 'label > span' }).parentElement?.querySelector('input')

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(api.palettes).mockResolvedValue({ palettes: [] })
})

describe('the function editor', () => {
  it('shows the folder and the times of the function just opened, not of the one before', async () => {
    vi.mocked(api.functionBody).mockResolvedValue({ values: [] } as never)
    mount([
      fn({ id: 1, name: 'Persecución', path: 'Looks', fadeIn: 100, duration: 0 }),
      fn({ id: 2, name: 'Círculo', path: 'Efectos', fadeIn: 0, duration: 6000 }),
    ])

    await userEvent.click(screen.getByRole('button', { name: 'Persecución' }))
    await waitFor(() => expect(field('Carpeta')).toHaveValue('Looks'))
    expect(field('Entrada (ms)')).toHaveValue(100)

    // Straight to the next one, the way a list is walked: no closing first.
    await userEvent.click(screen.getByRole('button', { name: 'Círculo' }))
    await waitFor(() => expect(field('Carpeta')).toHaveValue('Efectos'))
    expect(field('Entrada (ms)')).toHaveValue(0)
    expect(field('Duración (ms)')).toHaveValue(6000)
  })

  it('shows the offsets «Repartir offsets» just wrote', async () => {
    const head = (fixture: number, name: string, offset: number) => ({
      fixture,
      head: 0,
      name,
      offset,
      reverse: false,
      mode: 'Position',
    })
    const body = (offsets: number[]) =>
      ({
        type: 'EFX',
        algorithm: 'Circle',
        propagation: 'Parallel',
        geometry: { width: 90, height: 60, xOffset: 127, yOffset: 110, rotation: 0 },
        heads: [head(8, 'Wash L', offsets[0] ?? 0), head(9, 'Wash R', offsets[1] ?? 0)],
      }) as never

    // As the desk has it before the press, and as it answers after.
    let written = false
    vi.mocked(api.functionBody).mockImplementation(async () => body(written ? [0, 180] : [0, 0]))
    vi.mocked(api.setBody).mockImplementation(async () => {
      written = true
      return {} as never
    })
    vi.mocked(api.algorithms).mockResolvedValue({ algorithms: ['Circle'] } as never)

    mount([fn({ id: 20, name: 'Círculo', type: 'EFX' })])
    await userEvent.click(screen.getByRole('button', { name: 'Círculo' }))
    await waitFor(() => expect(screen.getByLabelText('Offset de Wash R')).toHaveValue(0))

    await userEvent.click(screen.getByRole('button', { name: 'Repartir offsets' }))

    expect(api.setBody).toHaveBeenCalledWith(20, {
      offsets: [
        { fixture: 8, head: 0, offset: 0 },
        { fixture: 9, head: 0, offset: 180 },
      ],
    })
    await waitFor(() => expect(screen.getByLabelText('Offset de Wash R')).toHaveValue(180))
    expect(screen.getByLabelText('Offset de Wash L')).toHaveValue(0)
  })
})
