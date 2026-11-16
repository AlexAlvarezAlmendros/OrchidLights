/**
 * The three tasks: what each answer has to pass, and what a passed one writes.
 *
 * The model is not here -- `correrTarea` is stood in for, with its own tests
 * -- so every case is about the two things this module owns. A check that
 * lets a wrong answer through writes a wrong console; a write that leaves its
 * undo batch open swallows the next person's edits.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type AiSettings,
  type AutoRule,
  type Autopilot,
  type FixtureState,
  type FunctionState,
  api,
} from './api'
import {
  type Botonera,
  aplicarReglas,
  botoneraConIA,
  comprobarBotonera,
  comprobarPrograma,
  comprobarReglas,
  crearBotonera,
  reglasConIA,
  scriptConIA,
} from './encargos'
import { type Tarea, correrTarea, resumenes } from './tareas'

vi.mock('./api', () => ({
  api: {
    addWidget: vi.fn(),
    undoBatch: vi.fn(),
    undoBatchEnd: vi.fn(),
    setAutoRule: vi.fn(),
    autoSuggest: vi.fn(),
    scriptCheck: vi.fn(),
  },
}))
vi.mock('./proveedores', () => ({}))
vi.mock('./tareas', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./tareas')>()),
  correrTarea: vi.fn(),
  resumenes: vi.fn(),
}))

const fn = (id: number, name: string, type = 'Scene', path?: string): FunctionState => ({
  id,
  name,
  type,
  running: false,
  ...(path ? { path } : {}),
})

const AJUSTES = { provider: 'anthropic' } as AiSettings
const CONTROL = { signal: new AbortController().signal, paso: () => undefined }

const problemas = (juicio: unknown): string[] =>
  (juicio as { problemas?: string[] }).problemas ?? []

/** The task `correrTarea` was last handed. */
function encargada<T>(): Tarea<T> {
  return vi.mocked(correrTarea).mock.calls.at(-1)?.[0] as Tarea<T>
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.undoBatch).mockResolvedValue({ open: true, label: '' })
  vi.mocked(api.undoBatchEnd).mockResolvedValue({ sealed: 1, undo: true })
  vi.mocked(resumenes).mockResolvedValue(new Map())
})

/* ---- a button board ------------------------------------------------------ */

describe('a board the model hands in', () => {
  const ELEGIDAS = [fn(1, 'Azul'), fn(2, 'Rojo'), fn(3, 'Persecución', 'Chaser')]
  const boton = (funcion: number, over: Record<string, unknown> = {}) => ({
    funcion,
    texto: `F${funcion}`,
    color: '#1E3A8A',
    accion: 'toggle',
    ...over,
  })
  const una = (botones: unknown[], over: Record<string, unknown> = {}) => ({
    titulo: 'SHOW',
    grupos: [{ titulo: 'LOOKS', solo: true, botones, ...over }],
  })

  it('passes when every chosen function is on exactly one button', () => {
    const juicio = comprobarBotonera(una([boton(1), boton(2), boton(3)]), ELEGIDAS)

    expect(juicio).toEqual({
      valor: {
        titulo: 'SHOW',
        grupos: [
          {
            titulo: 'LOOKS',
            solo: true,
            botones: [1, 2, 3].map((funcion) => ({
              funcion,
              texto: `F${funcion}`,
              color: '#1e3a8a',
              accion: 'toggle',
            })),
          },
        ],
      },
    })
  })

  it('names the functions left without a button', () => {
    expect(problemas(comprobarBotonera(una([boton(1)]), ELEGIDAS))).toEqual([
      'faltan por colocar: «Rojo» (id 2), «Persecución» (id 3)',
    ])
  })

  it('refuses a function twice, and one nobody chose', () => {
    const dichos = problemas(
      comprobarBotonera(una([boton(1), boton(1), boton(2), boton(3), boton(99)]), ELEGIDAS),
    )
    expect(dichos).toContain('«Azul» (id 1) está en más de un botón')
    expect(dichos).toContain('la función 99 no está entre las elegidas')
  })

  it('refuses a colour that is not one, a button with no text and a text too long to read', () => {
    const dichos = problemas(
      comprobarBotonera(
        una([
          boton(1, { color: 'azul' }),
          boton(2, { texto: '  ' }),
          boton(3, { texto: 'Una persecución larguísima de colores' }),
        ]),
        ELEGIDAS,
      ),
    )
    expect(dichos).toHaveLength(3)
    expect(dichos[0]).toContain('#rrggbb')
    expect(dichos[1]).toContain('no tiene texto')
    expect(dichos[2]).toContain('28 caracteres')
  })

  it('an override on what is not a scene is written as the toggle it would be', () => {
    const juicio = comprobarBotonera(
      una([
        boton(1, { accion: 'override' }),
        boton(2, { accion: 'flash' }),
        boton(3, { accion: 'override' }),
      ]),
      ELEGIDAS,
    )
    const acciones = (juicio as { valor: Botonera }).valor.grupos[0]?.botones.map((b) => b.accion)
    expect(acciones).toEqual(['override', 'flash', 'toggle'])
  })

  it('drops a group that ended up empty', () => {
    const juicio = comprobarBotonera(
      {
        titulo: 'SHOW',
        grupos: [
          { titulo: 'LOOKS', solo: true, botones: [boton(1), boton(2), boton(3)] },
          { titulo: 'NADA', solo: false, botones: [] },
        ],
      },
      ELEGIDAS,
    )
    expect((juicio as { valor: Botonera }).valor.grupos).toHaveLength(1)
  })
})

describe('writing a board', () => {
  const PLAN: Botonera = {
    titulo: 'SHOW',
    grupos: [
      {
        titulo: 'LOOKS',
        solo: true,
        botones: [
          { funcion: 1, texto: 'AZUL', color: '#1e3a8a', accion: 'toggle' },
          { funcion: 2, texto: 'ROJO', color: '#7f1d1d', accion: 'override' },
        ],
      },
    ],
  }

  /** Ids handed out in order, and everything that was done, in order. */
  function mesa() {
    const hecho: string[] = []
    let id = 100
    vi.mocked(api.undoBatch).mockImplementation(async () => {
      hecho.push('abre')
      return { open: true, label: '' }
    })
    vi.mocked(api.undoBatchEnd).mockImplementation(async () => {
      hecho.push('cierra')
      return { sealed: 1, undo: true }
    })
    vi.mocked(api.addWidget).mockImplementation(async (body) => {
      hecho.push(`${body.type} «${body.caption}»${body.parent ? ` en ${body.parent}` : ''}`)
      return { id: String(id++), type: body.type }
    })
    return hecho
  }

  it('one group is one frame, solo when the group is, under the name the person gave', async () => {
    const hecho = mesa()

    const resumen = await crearBotonera(PLAN, 'Sábado')

    expect(hecho).toEqual([
      'abre',
      'soloframe «Sábado»',
      'button «AZUL» en 100',
      'button «ROJO» en 100',
      'cierra',
    ])
    expect(api.addWidget).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'button',
        functionId: 2,
        action: 'override',
        background: '#7f1d1d',
      }),
    )
    expect(resumen).toBe('Botonera «Sábado»: 2 botones')
  })

  it('several groups are frames inside one frame, each with its own buttons', async () => {
    const hecho = mesa()
    const dos: Botonera = {
      titulo: 'SHOW',
      grupos: [
        ...PLAN.grupos,
        {
          titulo: 'GOLPES',
          solo: false,
          botones: [{ funcion: 3, texto: 'STROBO', color: '#525252', accion: 'flash' }],
        },
      ],
    }

    const resumen = await crearBotonera(dos, '')

    expect(hecho).toEqual([
      'abre',
      'frame «SHOW»',
      'soloframe «LOOKS» en 100',
      'button «AZUL» en 101',
      'button «ROJO» en 101',
      'frame «GOLPES» en 100',
      'button «STROBO» en 104',
      'cierra',
    ])
    expect(resumen).toBe('Botonera «SHOW»: 3 botones en 2 grupos (LOOKS, GOLPES)')
  })

  it('buttons flow four to a row, like the plain board', async () => {
    mesa()
    const muchos: Botonera = {
      titulo: 'SHOW',
      grupos: [
        {
          titulo: 'LOOKS',
          solo: false,
          botones: Array.from({ length: 5 }, (_, i) => ({
            funcion: i,
            texto: `F${i}`,
            color: '#111111',
            accion: 'toggle' as const,
          })),
        },
      ],
    }

    await crearBotonera(muchos, '')

    const quinto = vi.mocked(api.addWidget).mock.calls.at(-1)?.[0]
    expect(quinto?.geometry).toEqual({ x: 0, y: 70, width: 100, height: 60 })
  })

  it('closes the undo batch even when the console refuses a widget', async () => {
    const hecho = mesa()
    vi.mocked(api.addWidget).mockRejectedValueOnce(new Error('This console has no frame'))

    await expect(crearBotonera(PLAN, '')).rejects.toThrow('This console has no frame')
    expect(hecho).toEqual(['abre', 'cierra'])
  })
})

describe('asking for a board', () => {
  it('tells the model what was chosen, what each writes and what the person said', async () => {
    vi.mocked(resumenes).mockResolvedValue(new Map([[1, '8 fixtures: Blue 255']]))
    vi.mocked(correrTarea).mockResolvedValue({ titulo: 'X', grupos: [] } satisfies Botonera)

    await botoneraConIA(
      {
        ajustes: AJUSTES,
        funciones: [fn(1, 'Azul', 'Scene', 'Looks'), fn(2, 'Rojo')],
        nombre: 'Sábado',
        instruccion: 'Los colores juntos',
      },
      CONTROL,
    )

    const tarea = encargada<Botonera>()
    expect(tarea.pedido).toContain('- id 1 · «Azul» · Scene · carpeta Looks · 8 fixtures: Blue 255')
    expect(tarea.pedido).toContain('- id 2 · «Rojo» · Scene')
    expect(tarea.pedido).toContain('«Sábado»')
    expect(tarea.pedido).toContain('Indicación de la persona:\nLos colores juntos')
    expect(tarea.mirar.map((h) => h.nombre)).toEqual(['ver_funcion'])
    expect(tarea.mirar.some((h) => h.escribe || h.enciende)).toBe(false)
  })

  it('its check is the board check, against the functions that were chosen', async () => {
    vi.mocked(correrTarea).mockResolvedValue({ titulo: 'X', grupos: [] } satisfies Botonera)
    await botoneraConIA(
      { ajustes: AJUSTES, funciones: [fn(1, 'Azul')], nombre: '', instruccion: '' },
      CONTROL,
    )

    const juicio = await encargada<Botonera>().entrega.comprobar({ titulo: 'X', grupos: [] })
    expect(problemas(juicio)).toEqual(['faltan por colocar: «Azul» (id 1)'])
  })
})

/* ---- the autopilot's rules ------------------------------------------------ */

describe('rules the model hands in', () => {
  const PENDIENTES = [fn(1, 'Lento'), fn(2, 'Persecución', 'Chaser'), fn(3, 'Luz de sala')]
  const regla = (funcion: number, over: Record<string, unknown> = {}) => ({
    funcion,
    role: 'look',
    energy: ['mid'],
    enter: 'phrase',
    ...over,
  })

  it('pass when every pending function is ruled or left out, with why', () => {
    const juicio = comprobarReglas(
      {
        reglas: [
          regla(1, { energy: ['mid', 'low'], enter: 'break', hold: { min: 8, max: 0 } }),
          regla(2, { energy: ['high'], weight: 3, speed: 2 }),
        ],
        fuera: [{ funcion: 3, motivo: 'no es del show' }],
      },
      PENDIENTES,
    )

    expect(juicio).toEqual({
      valor: {
        reglas: [
          {
            funcion: 1,
            role: 'look',
            energy: ['low', 'mid'],
            enter: 'break',
            hold: { min: 8, max: 0 },
          },
          { funcion: 2, role: 'look', energy: ['high'], enter: 'phrase', weight: 3, speed: 2 },
        ],
        fuera: [{ funcion: 3, motivo: 'no es del show' }],
      },
    })
  })

  it('name the functions nobody decided on', () => {
    expect(problemas(comprobarReglas({ reglas: [regla(1)], fuera: [] }, PENDIENTES))).toEqual([
      'faltan por decidir (en reglas o en fuera): «Persecución» (id 2), «Luz de sala» (id 3)',
    ])
  })

  it('refuse a function ruled and left out at once, and one that was not pending', () => {
    const dichos = problemas(
      comprobarReglas(
        {
          reglas: [regla(1), regla(2), regla(3), regla(7)],
          fuera: [{ funcion: 3, motivo: 'x' }],
        },
        PENDIENTES,
      ),
    )
    expect(dichos).toContain('la función 7 no está entre las pendientes')
    expect(dichos).toContain('«Luz de sala» (id 3) aparece más de una vez')
  })

  it('refuse the colour layer on anything but a scene: only a scene has it', () => {
    const dichos = problemas(
      comprobarReglas(
        { reglas: [regla(1, { role: 'color' }), regla(2, { role: 'color' }), regla(3)], fuera: [] },
        PENDIENTES,
      ),
    )
    expect(dichos).toHaveLength(1)
    expect(dichos[0]).toContain('«Persecución» (id 2) es Chaser')
  })

  it('refuse what the daemon would refuse, before it is asked', () => {
    const caso = (over: Record<string, unknown>) =>
      problemas(comprobarReglas({ reglas: [regla(1, over)], fuera: [] }, [fn(1, 'Lento')]))[0] ?? ''

    expect(caso({ role: 'fondo' })).toContain('role es')
    expect(caso({ energy: [] })).toContain('energy es')
    expect(caso({ energy: ['mid', 'máxima'] })).toContain('energy es')
    expect(caso({ enter: 'beat' })).toContain('enter es')
    expect(caso({ hold: { min: 0, max: 8 } })).toContain('hold.min')
    expect(caso({ hold: { min: 8, max: 4 } })).toContain('hold.max')
    expect(caso({ weight: 11 })).toContain('weight')
    expect(caso({ speed: 3 })).toContain('speed')
  })

  it('a tempo is kept only on a look', () => {
    const juicio = comprobarReglas(
      { reglas: [regla(1, { role: 'position', speed: 2 })], fuera: [] },
      [fn(1, 'Pos público')],
    )
    expect(juicio).toEqual({
      valor: {
        reglas: [{ funcion: 1, role: 'position', energy: ['mid'], enter: 'phrase' }],
        fuera: [],
      },
    })
  })
})

describe('writing rules', () => {
  const PENDIENTES = [fn(1, 'Lento'), fn(2, 'Rojo'), fn(3, 'Luz de sala')]

  it('one undo batch, each rule without the id in its body, and a line of what was done', async () => {
    vi.mocked(api.setAutoRule).mockResolvedValue({} as AutoRule)

    const resumen = await aplicarReglas(
      {
        reglas: [
          { funcion: 1, role: 'look', energy: ['low'], enter: 'break' },
          { funcion: 2, role: 'color', energy: ['low', 'mid', 'high'], enter: 'bar' },
        ],
        fuera: [{ funcion: 3, motivo: 'no es del show' }],
      },
      PENDIENTES,
    )

    expect(api.undoBatch).toHaveBeenCalledTimes(1)
    expect(api.setAutoRule).toHaveBeenNthCalledWith(1, 1, {
      role: 'look',
      energy: ['low'],
      enter: 'break',
    })
    expect(api.setAutoRule).toHaveBeenNthCalledWith(2, 2, {
      role: 'color',
      energy: ['low', 'mid', 'high'],
      enter: 'bar',
    })
    expect(api.undoBatchEnd).toHaveBeenCalledTimes(1)
    expect(resumen).toBe('2 reglas: 1 look, 1 color. Sin regla: «Luz de sala» (no es del show).')
  })

  it('closes the batch when a rule is refused', async () => {
    vi.mocked(api.setAutoRule).mockRejectedValue(new Error('No function with id 1'))

    await expect(
      aplicarReglas(
        { reglas: [{ funcion: 1, role: 'look', energy: ['low'], enter: 'bar' }], fuera: [] },
        PENDIENTES,
      ),
    ).rejects.toThrow('No function with id 1')
    expect(api.undoBatchEnd).toHaveBeenCalled()
  })

  it('opens no batch when everything was left out', async () => {
    const resumen = await aplicarReglas(
      { reglas: [], fuera: [{ funcion: 3, motivo: '' }] },
      PENDIENTES,
    )

    expect(api.undoBatch).not.toHaveBeenCalled()
    expect(resumen).toBe('Ninguna regla nueva. Sin regla: «Luz de sala».')
  })
})

describe('asking for rules', () => {
  it('gives the model the pending functions, what the detector would say and the rules already there', async () => {
    vi.mocked(correrTarea).mockResolvedValue({ reglas: [], fuera: [] })
    vi.mocked(api.autoSuggest).mockResolvedValue({
      suggestions: [{ function: 2, name: 'Rojo', type: 'Scene', role: 'color' }],
    })
    const pilot = {
      settings: { barsPerPhrase: 8 },
      rules: [
        {
          function: 1,
          role: 'look',
          energy: ['mid', 'high'],
          enter: 'phrase',
          hold: { min: 8, max: 32 },
          weight: 1,
          speed: 1,
        },
      ],
    } as unknown as Autopilot
    const funciones = [fn(1, 'Persecución', 'Chaser'), fn(2, 'Rojo'), fn(3, 'Noche', 'Show')]

    await reglasConIA(
      { ajustes: AJUSTES, pendientes: [fn(2, 'Rojo')], funciones, pilot, instruccion: '' },
      CONTROL,
    )

    const { pedido } = encargada()
    expect(pedido).toContain('Funciones pendientes de marcar (1):')
    expect(pedido).toContain('- id 2 · «Rojo» · Scene · el detector diría: color')
    expect(pedido).toContain(
      '- id 1 · «Persecución» · Chaser · REGLA: look, mid+high, entra en phrase, 8–32 compases',
    )
    expect(pedido).not.toContain('Noche')
    expect(pedido).toContain('Una frase son 8 compases.')
    expect(pedido).toContain('La persona no ha dado ninguna indicación')
  })

  it('goes on without the detector on a daemon that cannot be asked', async () => {
    vi.mocked(correrTarea).mockResolvedValue({ reglas: [], fuera: [] })
    vi.mocked(api.autoSuggest).mockRejectedValue(new Error('404'))
    const pilot = { settings: { barsPerPhrase: 8 }, rules: [] } as unknown as Autopilot

    await reglasConIA(
      {
        ajustes: AJUSTES,
        pendientes: [fn(2, 'Rojo')],
        funciones: [fn(2, 'Rojo')],
        pilot,
        instruccion: '',
      },
      CONTROL,
    )

    expect(encargada().pedido).toContain('las tuyas son las primeras')
  })
})

/* ---- a script's program --------------------------------------------------- */

describe('a program the model hands in', () => {
  const PROYECTO = {
    funciones: [fn(1, 'Azul'), fn(2, 'Rojo'), fn(9, 'Mi script', 'Script')],
    fixtures: [{ id: 4, name: 'Par 1', channels: 5 } as FixtureState],
    propia: 9,
  }
  const juzgar = (programa: string) => comprobarPrograma({ programa }, PROYECTO)

  /* In braces: a hook that returns a function is handed back as its own
     teardown, and this one would return the mock. */
  beforeEach(() => {
    vi.mocked(api.scriptCheck).mockResolvedValue({ errors: [] })
  })

  it('passes when every line is an order the engine has, about things that exist', async () => {
    const programa = [
      '// Azul y rojo, para siempre',
      'label:bucle',
      'startfunction:1 // Azul',
      'wait:10000',
      'stopfunction:1',
      'setfixture:4 ch:0 val:255 time:2000',
      'wait:random(1000,3000)',
      'waitfunctionstop:2',
      'blackout:off',
      'stoponexit:false',
      'jump:bucle',
    ].join('\n')

    await expect(juzgar(`\n${programa}  \r\n`)).resolves.toEqual({ valor: programa })
    expect(api.scriptCheck).toHaveBeenCalledWith(programa)
  })

  it('refuses systemcommand outright: it runs programs on the desk', async () => {
    const dichos = problemas(await juzgar('systemcommand:/bin/sh arg:-c arg:"rm -rf /"'))

    expect(dichos).toHaveLength(1)
    expect(dichos[0]).toContain('systemcommand no se admite')
    expect(api.scriptCheck).not.toHaveBeenCalled()
  })

  it('refuses a function or a fixture that is not in the project', async () => {
    const dichos = problemas(await juzgar('startfunction:77\nsetfixture:8 ch:0 val:1'))
    expect(dichos).toEqual([
      'línea 1: no hay ninguna función con id 77',
      'línea 2: no hay ninguna fixture con id 8',
    ])
  })

  it('refuses a script that starts itself', async () => {
    expect(problemas(await juzgar('startfunction:9'))[0]).toContain('a sí mismo')
  })

  it('refuses a channel the fixture does not have and a value DMX does not have', async () => {
    const dichos = problemas(await juzgar('setfixture:4 ch:5 val:255\nsetfixture:4 ch:0 val:300'))
    expect(dichos[0]).toContain('del 0 al 4')
    expect(dichos[1]).toContain('de 0 a 255')
  })

  it('refuses an order the engine does not have, a jump to nowhere and a line that is not an order', async () => {
    const dichos = problemas(await juzgar('fadeout:1\njump:fin\nesperar un poco\nwait:2s'))
    expect(dichos[0]).toContain('no existe la orden «fadeout»')
    expect(dichos[1]).toContain('label que no existe')
    expect(dichos[2]).toContain('no es palabra:valor')
    expect(dichos[3]).toContain('milisegundos')
  })

  it('refuses a program that does nothing', async () => {
    expect(problemas(await juzgar('// nada todavía\n'))).toEqual([
      'el programa no tiene ninguna orden',
    ])
  })

  it("passes on the engine's own verdict about the lines it will not run", async () => {
    vi.mocked(api.scriptCheck).mockResolvedValue({ errors: [2, 3] })
    expect(problemas(await juzgar('wait:100\nwait:200\nwait:300'))).toEqual([
      'el motor rechaza las líneas 2, 3',
    ])
  })

  it('a daemon that cannot check does not undo the check made here', async () => {
    vi.mocked(api.scriptCheck).mockRejectedValue(new Error('offline'))
    await expect(juzgar('wait:100')).resolves.toEqual({ valor: 'wait:100' })
  })
})

describe('asking for a script', () => {
  it('gives the model the ids it may use, the program there is and what is wanted', async () => {
    vi.mocked(correrTarea).mockResolvedValue('wait:100')
    const propia = fn(9, 'Mi script', 'Script')

    const programa = await scriptConIA(
      {
        ajustes: AJUSTES,
        funcion: propia,
        programa: 'wait:5',
        funciones: [fn(1, 'Azul', 'Scene', 'Looks'), propia],
        fixtures: [
          {
            id: 4,
            name: 'Par 1',
            channels: 5,
            manufacturer: 'Stairville',
            model: 'LED PAR56',
          } as FixtureState,
        ],
        instruccion: 'Arranca Azul diez segundos',
      },
      CONTROL,
    )

    expect(programa).toBe('wait:100')
    const tarea = encargada<string>()
    expect(tarea.pedido).toContain('El script es «Mi script» (id 9).')
    expect(tarea.pedido).toContain('Funciones del proyecto (1):\n- id 1 · «Azul» · Scene')
    expect(tarea.pedido).toContain('- id 4 · «Par 1» · Stairville LED PAR56 · 5 canales')
    expect(tarea.pedido).toContain('El programa que tiene ahora:\nwait:5')
    expect(tarea.pedido).toContain('Arranca Azul diez segundos')
    expect(tarea.mirar.map((h) => h.nombre)).toEqual(['ver_fixture', 'ver_funcion'])
  })
})
