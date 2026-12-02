/**
 * Los mandos de una guía de estilo (F13).
 *
 * Cada mando es una decisión de gusto que las fuentes no fijan del todo: tiene
 * un valor de partida —el del estilo `base`—, un rango, y las reglas de
 * `docs/planning/F13-reglas/` de las que sale. Esta lista es la única fuente de
 * verdad: la validación, la herencia, el editor de la interfaz y la ayuda salen
 * de aquí, y un mando que no está aquí no existe.
 *
 * Los valores de partida que las fuentes no dan con cifra lo dicen en su
 * ayuda: son un punto de partida razonable, no una medida.
 */

export type Energy = 'low' | 'mid' | 'high'

export type KnobKind =
  | { kind: 'boolean' }
  | { kind: 'number'; min: number; max: number }
  | { kind: 'enum'; values: readonly string[] }
  /** Una lista de palabras; si trae `values`, solo esas. */
  | { kind: 'list'; values?: readonly string[] }
  /** Un valor por nivel de energía de la música: {low, mid, high}. */
  | { kind: 'byEnergy'; of: Exclude<KnobKind, { kind: 'byEnergy' } | { kind: 'list' }> }

export type Knob = KnobKind & {
  /** Dónde va en la guía, con puntos: `effects.spread.position`. */
  path: string
  /** Lo que ve quien diseña, en una línea. */
  label: string
  /** Qué hace y qué cambia al moverlo. */
  help: string
  /** Las reglas de las que sale. */
  rules: readonly string[]
  /** El valor del estilo `base`. */
  default: unknown
}

const energies: readonly Energy[] = ['low', 'mid', 'high']

export const POSITIONS = [
  'audience',
  'cross',
  'fan',
  'up',
  'center',
  'stage',
  'singer',
  'dj',
  'floor',
  'ceiling',
  'dome',
  'curtain',
] as const

export const GROUP_ORDERS = [
  'left-right',
  'right-left',
  'center-out',
  'out-center',
  'odd-even',
  'mirror',
  'random',
] as const

export const BANKS = ['cool', 'natural', 'hot', 'subtle', 'warm', 'vivid', 'club'] as const

export const CONTEXTS = [
  'concierto-rock',
  'concierto-pop',
  'urbano',
  'electronica-club',
  'dj-fiesta',
  'boda',
  'corporativo',
  'acustico',
  'teatro',
] as const

export const KNOBS: readonly Knob[] = [
  /* ---- rig y grupos ---------------------------------------------------- */
  {
    path: 'rig.groupOrders',
    kind: 'list',
    values: GROUP_ORDERS,
    label: 'Versiones de orden de cada grupo',
    help: 'Qué variantes de orden se crean de cada grupo. El orden de un grupo es el orden en que un efecto lo recorre.',
    rules: ['R-MESA-02', 'R-MESA-04', 'R-MOV-08'],
    default: ['left-right', 'center-out', 'odd-even', 'mirror'],
  },
  {
    path: 'rig.numbering',
    kind: 'enum',
    values: ['none', 'hundreds-by-type'],
    label: 'Numeración de los focos',
    help: 'Por centenas según el tipo (101 los wash, 201 los spot…) o sin numerar.',
    rules: ['R-TES-01'],
    default: 'none',
  },

  /* ---- posiciones ------------------------------------------------------ */
  {
    path: 'positions.set',
    kind: 'list',
    values: POSITIONS,
    label: 'Juego de posiciones',
    help: 'Las paletas de posición que se preparan, con el nombre de su destino.',
    rules: ['R-MOV-01', 'R-MOV-02', 'R-MUS-29', 'R-TES-47'],
    default: ['audience', 'cross', 'fan', 'up', 'center', 'stage'],
  },
  {
    path: 'positions.darkMove',
    kind: 'byEnergy',
    of: { kind: 'boolean' },
    label: 'Moverse a oscuras entre looks',
    help: 'Si los focos cambian de posición con el dimmer cerrado. En energía alta el barrido es a menudo el efecto.',
    rules: ['R-MOV-10', 'R-TES-23', 'R-MESA-36'],
    default: { low: true, mid: true, high: false },
  },

  /* ---- color ----------------------------------------------------------- */
  {
    path: 'color.bank',
    kind: 'enum',
    values: BANKS,
    label: 'Familia de color',
    help: 'La familia de la que salen las paletas, como los bancos de rekordbox.',
    rules: ['R-MUS-25', 'R-GIRA-23', 'R-GIRB-13'],
    default: 'natural',
  },
  {
    path: 'color.dominantPerLook',
    kind: 'boolean',
    label: 'Un color dominante por look',
    help: 'Cada look con un color dominante y variaciones de tono, más blanco; el arcoíris queda para el clímax.',
    rules: ['R-GIRA-18', 'R-GIRB-11', 'R-TES-28'],
    default: true,
  },
  {
    path: 'color.consecutiveDifferent',
    kind: 'boolean',
    label: 'Dos looks seguidos, paletas distintas',
    help: 'Que dos canciones o secciones seguidas no repitan paleta.',
    rules: ['R-GIRB-12', 'R-GIRA-06'],
    default: true,
  },
  {
    path: 'color.saturation',
    kind: 'byEnergy',
    of: { kind: 'number', min: 0, max: 1 },
    label: 'Saturación por energía',
    help: 'Con humo y en directo, colores puros; la energía cambia la saturación y el brillo más que el tono. Valores de partida, sin cifra en las fuentes.',
    rules: ['R-MUS-22', 'R-MUS-24', 'R-TES-32'],
    default: { low: 0.7, mid: 0.9, high: 1 },
  },
  {
    path: 'color.faces.maxSaturation',
    kind: 'number',
    min: 0,
    max: 1,
    label: 'Saturación máxima en caras',
    help: 'Tintes delante, saturados detrás y de lado. Valor de partida, sin cifra en las fuentes.',
    rules: ['R-COL-01', 'R-COL-11', 'R-TES-34'],
    default: 0.3,
  },
  {
    path: 'color.faces.banned',
    kind: 'list',
    values: ['green', 'cyan', 'yellow', 'blue'],
    label: 'Colores prohibidos en caras',
    help: 'Nunca verde saturado en una cara; el cian y el amarillo saturados tampoco favorecen.',
    rules: ['R-COL-11', 'R-COL-12', 'R-TES-34'],
    default: ['green'],
  },
  {
    path: 'color.banned',
    kind: 'list',
    label: 'Colores vetados del proyecto',
    help: 'Colores que este artista o este evento no quiere ver, por nombre.',
    rules: ['R-GIRA-21', 'R-DJ-13'],
    default: [],
  },
  {
    path: 'color.compensateBrightness',
    kind: 'boolean',
    label: 'Compensar el brillo entre colores',
    help: 'Al mismo valor DMX un azul saturado da muchos menos lúmenes que un ámbar, y los colores saturados parecen más brillantes de lo que miden.',
    rules: ['R-COL-06', 'R-COL-07', 'R-COL-08'],
    default: true,
  },
  {
    path: 'color.whitesFromWhiteEmitter',
    kind: 'boolean',
    label: 'Blancos con el emisor blanco',
    help: 'En un RGBW o RGBA, el blanco sale del emisor blanco y no de RGB al 255.',
    rules: ['R-COL-05', 'R-COL-24'],
    default: true,
  },
  {
    path: 'color.emotion',
    kind: 'enum',
    values: ['western', 'none'],
    label: 'Tabla de color y emoción',
    help: 'Mueve brillo, saturación y velocidad según el carácter, no el tono: el tono no codifica la emoción de forma fiable.',
    rules: ['R-TES-29', 'R-TES-30', 'R-MUS-23'],
    default: 'western',
  },

  /* ---- efectos --------------------------------------------------------- */
  {
    path: 'effects.spread.position',
    kind: 'number',
    min: 0,
    max: 360,
    label: 'Reparto de los efectos de posición',
    help: 'Grados que separan la primera cabeza de la última: 360 es una ola completa, 0 todas a la vez.',
    rules: ['R-EFX-04', 'R-EFX-05', 'R-MESA-03'],
    default: 360,
  },
  {
    path: 'effects.spread.color',
    kind: 'number',
    min: 0,
    max: 360,
    label: 'Reparto de los efectos de color',
    help: 'Lo mismo para los efectos de color.',
    rules: ['R-EFX-04', 'R-EFX-19'],
    default: 360,
  },
  {
    path: 'effects.spread.intensity',
    kind: 'number',
    min: 0,
    max: 360,
    label: 'Reparto de los golpes de intensidad',
    help: 'Un golpe de intensidad suele ir a la vez en todo el grupo.',
    rules: ['R-EFX-04', 'R-EFX-21'],
    default: 0,
  },
  {
    path: 'effects.spreadMode',
    kind: 'enum',
    values: ['uniform', 'wave', 'every-k', 'blocks', 'wings', 'random'],
    label: 'Forma del reparto',
    help: 'Uniforme, ola parcial, repetir cada k focos, bloques de vecinos, alas en espejo desde el centro o aleatorio repetible.',
    rules: ['R-EFX-04', 'R-EFX-06', 'R-EFX-07', 'R-EFX-08', 'R-EFX-10'],
    default: 'uniform',
  },
  {
    path: 'effects.maxSize',
    kind: 'byEnergy',
    of: { kind: 'number', min: 0, max: 100 },
    label: 'Tamaño máximo de un efecto de posición',
    help: 'En porcentaje del recorrido. Moderado y recortado en los bordes; en concierto se barre más. Valores de partida, sin cifra de concierto en las fuentes.',
    rules: ['R-EFX-15'],
    default: { low: 25, mid: 40, high: 70 },
  },
  {
    path: 'effects.positionCycleBars',
    kind: 'byEnergy',
    of: { kind: 'number', min: 0.25, max: 16 },
    label: 'Compases por vuelta de un efecto de posición',
    help: 'El movimiento es lento respecto al tempo (unos 20 BPM en grandMA3); el color y la intensidad pueden ir más rápido.',
    rules: ['R-EFX-01', 'R-EFX-11', 'R-MUS-28'],
    default: { low: 4, mid: 2, high: 1 },
  },
  {
    path: 'effects.relativeOnPosition',
    kind: 'boolean',
    label: 'Movimiento relativo encima de una posición',
    help: 'Los efectos de posición se suman a una paleta de posición en vez de dibujarse solos.',
    rules: ['R-EFX-02', 'R-EFX-26'],
    default: true,
  },
  {
    path: 'effects.edgeTrim',
    kind: 'boolean',
    label: 'Recortar el efecto en los focos de los bordes',
    help: 'Los focos de los extremos hacen la figura más pequeña para no salirse del escenario.',
    rules: ['R-EFX-15'],
    default: true,
  },

  /* ---- chasers --------------------------------------------------------- */
  {
    path: 'chasers.tempo',
    kind: 'enum',
    values: ['beats', 'time'],
    label: 'Chasers a tempo',
    help: 'En Beats, un chaser avanza con la música; en Time, con el reloj.',
    rules: ['R-MUS-11', 'R-MUS-15', 'R-MESA-42'],
    default: 'beats',
  },
  {
    path: 'chasers.stepsPerBeat',
    kind: 'byEnergy',
    of: { kind: 'number', min: 0.125, max: 4 },
    label: 'Pasos por beat',
    help: 'Un paso por beat; la energía cambia la división (medio, doble), no los milisegundos.',
    rules: ['R-MUS-11', 'R-MUS-16'],
    default: { low: 0.5, mid: 1, high: 2 },
  },
  {
    path: 'chasers.colorChange',
    kind: 'byEnergy',
    of: { kind: 'enum', values: ['fade', 'cut'] },
    label: 'Cambio de color en un chaser',
    help: 'Fundido en energía baja, corte en alta: un fundido entre saturados opuestos pasa por colores sucios.',
    rules: ['R-EFX-18', 'R-MESA-25', 'R-MUS-12'],
    default: { low: 'fade', mid: 'fade', high: 'cut' },
  },

  /* ---- estrobo --------------------------------------------------------- */
  {
    path: 'strobe.maxFlashesPerSecond',
    kind: 'number',
    min: 1,
    max: 25,
    label: 'Destellos por segundo como mucho',
    help: 'Tres por segundo salvo que se pida otra cosa. Entre 5 y 30 Hz hay riesgo para personas fotosensibles.',
    rules: ['R-MUS-30', 'R-EFX-32', 'R-CAM-03'],
    default: 3,
  },
  {
    path: 'strobe.energy',
    kind: 'list',
    values: energies,
    label: 'Energías en que hay estrobo',
    help: 'El estrobo es una capa de acento para los picos, no un fondo.',
    rules: ['R-GIRA-15', 'R-GIRB-37', 'R-TES-49'],
    default: ['high'],
  },
  {
    path: 'strobe.fakeStrobe',
    kind: 'boolean',
    label: 'Falso estrobo',
    help: 'Un chaser rápido de intensidad que dinamiza sin cansar como el estrobo real.',
    rules: ['R-TES-50'],
    default: true,
  },
  {
    path: 'strobe.blinders',
    kind: 'boolean',
    label: 'Cegadoras',
    help: 'Solo en los picos. Algunos DJ no las quieren: pacta antes.',
    rules: ['R-TES-49', 'R-DJ-13', 'R-GIRB-38'],
    default: true,
  },

  /* ---- transiciones ---------------------------------------------------- */
  {
    path: 'transitions.betweenLooks',
    kind: 'byEnergy',
    of: { kind: 'number', min: 0, max: 32 },
    label: 'Fundido entre looks, en beats',
    help: 'Lento y encadenado en lo tranquilo, corte en lo potente.',
    rules: ['R-MESA-24', 'R-MESA-25', 'R-TES-26', 'R-BAS-13'],
    default: { low: 4, mid: 1, high: 0 },
  },
  {
    path: 'transitions.drop',
    kind: 'enum',
    values: ['cut', 'fade'],
    label: 'Entrada en el drop',
    help: 'En el drop cambia todo a la vez en el uno, sin fundido de entrada.',
    rules: ['R-MUS-08'],
    default: 'cut',
  },
  {
    path: 'transitions.emptyBeforeHit',
    kind: 'boolean',
    label: 'Vaciar antes del golpe',
    help: 'Bajar la escena justo antes del golpe para que el golpe se note.',
    rules: ['R-TES-13', 'R-MUS-07'],
    default: true,
  },

  /* ---- el arco del show ------------------------------------------------ */
  {
    path: 'show.revealInPhases',
    kind: 'boolean',
    label: 'Revelar el rig por fases',
    help: 'Abrir con parte del rig y revelar el resto; lo que más diseñadores repiten.',
    rules: ['R-GIRA-01', 'R-GIRA-07', 'R-GIRB-01', 'R-GIRB-02'],
    default: true,
  },
  {
    path: 'show.holdBackForFinale',
    kind: 'boolean',
    label: 'Guardar el golpe grande para el final',
    help: 'Un grupo o un efecto que solo sale en el último tercio o en el bis.',
    rules: ['R-GIRA-02', 'R-GIRA-05', 'R-GIRB-03'],
    default: true,
  },
  {
    path: 'show.accentDensity',
    kind: 'enum',
    values: ['low', 'mid', 'high'],
    label: 'Densidad de acentos',
    help: 'No subrayar cada golpe: unos 10-12 cues en una canción sencilla. La densidad es la firma del género.',
    rules: ['R-GIRA-11', 'R-GIRB-53', 'R-MUS-33'],
    default: 'mid',
  },
  {
    path: 'show.followspots',
    kind: 'boolean',
    label: 'Seguidores',
    help: 'Un seguidor por artista principal. En electrónica no se usan.',
    rules: ['R-GIRA-30', 'R-GIRA-49'],
    default: true,
  },

  /* ---- piloto ---------------------------------------------------------- */
  {
    path: 'autopilot.hold.look.min',
    kind: 'number',
    min: 1,
    max: 64,
    label: 'Compases mínimos de un look',
    help: 'Lo que se queda un look como poco antes de que el piloto lo cambie.',
    rules: ['R-MUS-10'],
    default: 8,
  },
  {
    path: 'autopilot.hold.look.max',
    kind: 'number',
    min: 0,
    max: 256,
    label: 'Compases máximos de un look',
    help: '0 es sin límite.',
    rules: ['R-MUS-10'],
    default: 32,
  },
  {
    path: 'autopilot.hold.color.min',
    kind: 'number',
    min: 1,
    max: 64,
    label: 'Compases mínimos de una paleta de color',
    help: 'El color puede cambiar más a menudo que el look.',
    rules: ['R-MUS-10'],
    default: 4,
  },
  {
    path: 'autopilot.hold.color.max',
    kind: 'number',
    min: 0,
    max: 256,
    label: 'Compases máximos de una paleta de color',
    help: '0 es sin límite.',
    rules: ['R-MUS-10'],
    default: 16,
  },
  {
    path: 'autopilot.maxChangesPerPhrase',
    kind: 'number',
    min: 1,
    max: 16,
    label: 'Cambios por frase como mucho',
    help: 'La densidad de cambios sigue al ritmo, sin saturar.',
    rules: ['R-MUS-33'],
    default: 2,
  },
  {
    path: 'autopilot.minimumBackground',
    kind: 'number',
    min: 0,
    max: 1,
    label: 'Fondo mínimo',
    help: 'Nunca negro total: una capa de resplandor. Alto en boda o corporativo, bajo en club.',
    rules: ['R-DJ-08', 'R-GIRB-27', 'R-DJ-07'],
    default: 0.1,
  },
  {
    path: 'autopilot.keyLightOutside',
    kind: 'boolean',
    label: 'La luz de las caras, fuera del piloto',
    help: 'El key del protagonista es una capa aparte y protegida, fuera del piloto y del blackout.',
    rules: ['R-GIRB-20', 'R-DJ-09'],
    default: true,
  },

  /* ---- música ---------------------------------------------------------- */
  {
    path: 'music.relation',
    kind: 'enum',
    values: ['reinforce', 'parallel', 'counterpoint'],
    label: 'Relación entre luz y música',
    help: 'La luz refuerza la música; el contrapunto va a propósito.',
    rules: ['R-TES-31', 'R-GIRB-57'],
    default: 'reinforce',
  },
  {
    path: 'music.playback',
    kind: 'enum',
    values: ['busking', 'hybrid', 'timecode'],
    label: 'Cómo se lleva el show',
    help: 'Con click o pistas, timecode; con banda en directo, mixto; sin click, busking.',
    rules: ['R-GIRB-49', 'R-GIRA-36', 'R-TES-58'],
    default: 'busking',
  },

  /* ---- consola --------------------------------------------------------- */
  {
    path: 'console.template',
    kind: 'enum',
    values: ['busking-band', 'busking-dj', 'song', 'trigger-only'],
    label: 'Plantilla de consola',
    help: 'Para improvisar con una banda o con un DJ, una página por canción, o solo disparar para operadores no técnicos.',
    rules: ['R-MESA-17', 'R-MESA-31', 'R-DJ-03', 'R-GIRB-50', 'R-TES-56'],
    default: 'busking-band',
  },
  {
    path: 'console.colorCodeByFamily',
    kind: 'boolean',
    label: 'Botones con el color de su familia',
    help: 'Una botonera toda gris no se puede usar a oscuras.',
    rules: ['R-MESA-09', 'R-MESA-10', 'R-MOV-17'],
    default: true,
  },

  /* ---- cámara ---------------------------------------------------------- */
  {
    path: 'camera.enabled',
    kind: 'boolean',
    label: 'Hay cámara',
    help: 'Menos nivel, un solo blanco para todas las caras, PWM alto y nada de estrobos que hagan bandas.',
    rules: ['R-CAM-01', 'R-CAM-06', 'R-GIRA-43', 'R-GIRB-24'],
    default: false,
  },
]

/** Las claves de primer nivel que no son mandos. */
export const META_KEYS = [
  'style',
  'name',
  'extends',
  'context',
  'description',
  'sources',
  'checks',
] as const

export const KNOB_BY_PATH = new Map(KNOBS.map((knob) => [knob.path, knob]))
