/**
 * El proyecto entero como un documento declarativo.
 *
 * La regla que lo gobierna todo: **se direcciona por nombre, nunca por id**.
 * Los identificadores los reparte el motor —el hueco libre más bajo—, así que
 * un cliente no puede escribirlos, solo descubrirlos después de crear. Un
 * archivo escrito a mano que hablase de ids sería un archivo que no se puede
 * aplicar dos veces, y aplicar dos veces sin que pase nada la segunda es la
 * propiedad de la que cuelga todo lo demás.
 *
 * Un nombre repetido dentro de su sección es un error, no una advertencia: un
 * documento con dos escenas «Azul» no dice a cuál se refiere el chaser.
 */

import type { StyleDoc } from '../styles/resolve.js'

export const SPEC_VERSION = 1

/** Un canal, dicho como lo diría una persona o como lo cuenta la máquina. */
export type ChannelRef = string | number

export interface StagePlacement {
  /** Milímetros contra la rejilla del escenario. */
  x?: number
  y?: number
  z?: number
  /** Grados. `rotation` gira sobre el eje vertical. */
  rotation?: number
  rotationX?: number
  rotationZ?: number
  /** Color del filtro, "#rrggbb". */
  gel?: string
  zoom?: number
  hidden?: boolean
  locked?: boolean
  /** Un foco colgado boca abajo se apunta invirtiendo un eje. */
  invertPan?: boolean
  invertTilt?: boolean
}

export interface FixtureSpec {
  name: string
  manufacturer: string
  model: string
  mode: string
  universe: number
  /** Primer canal, contado desde 1, como lo que va impreso en el foco. */
  address: number
  stage?: StagePlacement
}

export interface PatchSpec {
  /** Un nombre de `GET /io`, literal. "Art-Net" cuando el plugin se llama "ArtNet" no da error: da un universo sin salida. */
  plugin: string
  line?: string
  /** Solo en la entrada: lo que da sentido a las notas y los CC de un ala MIDI. */
  profile?: string
}

export interface UniverseSpec {
  name: string
  output?: PatchSpec | null
  input?: PatchSpec | null
  feedback?: PatchSpec | null
  passthrough?: boolean
}

export interface StageSpec {
  width?: number
  height?: number
  depth?: number
  units?: 'meters' | 'feet'
}

export interface FixtureGroupSpec {
  name: string
  /** Por nombre de fixture. */
  fixtures?: string[]
  size?: { width: number; height: number }
  /** La rejilla es el lienzo sobre el que corren las matrices RGB. */
  cells?: { x: number; y: number; fixture: string; head?: number }[]
}

export interface SceneValueSpec {
  fixture: string
  /** El nombre del canal en el modo de esa fixture, o su índice desde 0. */
  channel: ChannelRef
  value: number
}

export interface ChaserStepSpec {
  /** La función que dispara el paso, por nombre. */
  function: string
  fadeIn?: number
  hold?: number
  fadeOut?: number
  duration?: number
  /** La etiqueta del cue. */
  note?: string
}

export interface EfxHeadSpec {
  fixture: string
  head?: number
  offset?: number
  reverse?: boolean
  mode?: string
}

/**
 * Lo que una función es para el piloto automático.
 *
 * Solo `role` es obligatorio: lo demás toma el valor por defecto del rol, que
 * es el que escribiría quien no quiere pensarlo. Una función sin `auto` no
 * existe para el piloto.
 */
export interface AutoRuleSpec {
  /** La capa: `look` se arranca, `color` se deja encima del look, `position`
   *  va en la suya y `accent` es un flash que dura `hold.min` compases. */
  role: 'look' | 'color' | 'position' | 'accent'
  /** En qué niveles de energía puede sonar. Omitido, en todos. */
  energy?: ('low' | 'mid' | 'high')[]
  /** La línea de la música en la que puede entrar. */
  enter?: 'bar' | 'phrase' | 'section' | 'drop' | 'break'
  /** Compases: se queda `min` como poco y se cambia al llegar a `max`
   *  (0 es sin límite). */
  hold?: { min?: number; max?: number }
  /** Su parte en el sorteo, de 1 a 10. */
  weight?: number
  /** El tempo de los speed dials mientras suena: 0.25, 0.5, 1, 2 o 4. */
  speed?: number
}

/** Una capa del piloto: si decide en ella, y cómo elige. */
export interface AutoLayerSpec {
  enabled?: boolean
  /** Solo look, color y position: por sorteo o la siguiente por orden. */
  order?: 'random' | 'sequence'
}

/** Lo que el piloto necesita saber del show entero. */
export interface AutopilotSpec {
  beatsPerBar?: number
  barsPerPhrase?: number
  /** Compases que el piloto deja en paz una capa que el operador tocó. */
  manualHold?: number
  layers?: {
    look?: AutoLayerSpec
    color?: AutoLayerSpec
    position?: AutoLayerSpec
    accent?: AutoLayerSpec
    tempo?: AutoLayerSpec
  }
  /** Sin música durante `after` segundos (0 es nunca), se deja `function`,
   *  por nombre. `null` es ninguna. */
  silence?: { after?: number; function?: string | null }
}

export interface FunctionSpec {
  name: string
  type: string
  /** La regla del piloto automático. `null` se la quita. */
  auto?: AutoRuleSpec | null
  /** Carpeta en el árbol de funciones. */
  path?: string
  fadeIn?: number
  fadeOut?: number
  duration?: number
  runOrder?: string
  direction?: string
  tempoType?: string

  /** Scene. */
  values?: SceneValueSpec[]

  /** Chaser y Sequence. */
  steps?: ChaserStepSpec[]
  fadeInMode?: string
  fadeOutMode?: string
  durationMode?: string
  /** Sequence: la escena de la que cuelga. */
  scene?: string

  /** Collection. */
  members?: string[]

  /** EFX. */
  algorithm?: string
  geometry?: Record<string, number>
  propagation?: string
  heads?: EfxHeadSpec[]
  /** EFX: la figura se suma a la posición que pone otra función (una paleta
   *  de posición), en vez de dibujarse sola. */
  relative?: boolean
  /** EFX en Position: el dimmer abre al empezar el ciclo y cierra a la mitad. */
  dimmerControl?: boolean

  /** RGBMatrix. */
  group?: string
  colors?: (string | null)[]
  blendMode?: string
  controlMode?: string
  properties?: Record<string, string>

  /** Script. */
  data?: string

  /** Audio y Video. */
  source?: string
  volume?: number
  device?: string
  screen?: number
  fullscreen?: boolean
  layer?: number
}

export interface WidgetSpec {
  type: string
  caption?: string
  /** Por nombre de función. Un botón, un slider de playback, una animación. */
  functionId?: string
  /** Cue list: el chaser que corre, por nombre. */
  chaserId?: string
  action?: string
  sliderMode?: string
  levelChannels?: { fixture: string; channel: ChannelRef }[]
  /**
   * Slider en modo `adjust`: qué atributo de qué función mueve, por nombre de
   * función y por índice de atributo (el orden en que la función los declara:
   * en un EFX, la intensidad, el ancho, el alto…). Es un fader de tamaño o de
   * velocidad de un efecto. `null` lo quita.
   */
  adjust?: { function: string; attribute?: number } | null
  background?: string | null
  foreground?: string | null
  font?: string | null
  page?: number
  pages?: number
  geometry?: { x?: number; y?: number; width?: number; height?: number }
  input?: { universe: number; channel: number } | null
  children?: WidgetSpec[]

  /**
   * Speed dial: las funciones que mueve, por nombre. Sin esto un dial no mueve
   * nada. Cada multiplicador es el índice de QLC+: 0 deja esa velocidad como
   * está, 1 es cero, de 2 a 5 son 1/16 a 1/2, 6 es 1×, de 7 a 10 son 2× a 16×.
   * Omitidos, `duration` vale 6 y los fundidos 0. Un chaser en «por paso»
   * ignora la duración común que mueve el dial: para que siga el tap, sus pasos
   * van sin tiempos.
   */
  speedTargets?: { function: string; fadeIn?: number; fadeOut?: number; duration?: number }[]
  /** Speed dial: el tiempo en el que está, en ms. */
  speedMs?: number
  /** Speed dial: los límites del tiempo, en ms. */
  speedMin?: number
  speedMax?: number
  /** Speed dial: sus mandos externos. */
  speedInputs?: {
    control: 'tap' | 'multiply' | 'divide' | 'reset'
    universe: number
    channel: number
  }[]
}

export interface ConsoleSpec {
  widgets?: WidgetSpec[]
}

export interface ShowSpec {
  /** Versión del formato. Un documento sin esto no es un documento de esto. */
  orchidlights: number
  project?: {
    name?: string
    /** La función con la que abre el show, por nombre. `null` es ninguna. */
    startupFunction?: string | null
  }
  stage?: StageSpec
  universes?: UniverseSpec[]
  fixtures?: FixtureSpec[]
  fixtureGroups?: FixtureGroupSpec[]
  functions?: FunctionSpec[]
  /** Los ajustes del piloto automático. Las reglas van en cada función. */
  autopilot?: AutopilotSpec
  /**
   * El pulso del show: de dónde sale el beat y a qué BPM. Es lo que hace
   * avanzar los chasers y las matrices en Beats. `internal` es el metrónomo
   * del motor, `audio` el detector sobre la entrada (se rechaza en una máquina
   * sin entrada) y `none`, ninguno. Se guarda con el proyecto.
   */
  beat?: { source?: 'internal' | 'audio' | 'none'; bpm?: number }
  /**
   * La guía de estilo del proyecto (F13): de qué guía hereda (`extends`) y lo
   * que le cambia. Es parcial respecto a su guía, pero la sección sustituye
   * entera la guía del proyecto; `null` la quita. Los mandos y lo que admiten
   * están en `mcp/src/styles/knobs.ts`.
   */
  style?: StyleDoc | null
  console?: ConsoleSpec
}
