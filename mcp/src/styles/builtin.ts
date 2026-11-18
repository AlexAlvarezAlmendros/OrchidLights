/**
 * Las guías que vienen con OrchidLights.
 *
 * Cada una parte de `base` —los valores de partida de cada mando, en
 * knobs.ts— y cambia solo lo que su género pide. Las razones van en
 * `sources`: los presets por género de las giras (R-GIRA-44 a 50), las
 * plantillas de rig de las tesis (R-TES-06 a 10), las reglas de DJ y, para
 * bodas y corporativo, los fundamentos y la cámara, que es lo que hay: no
 * tienen fuentes propias y lo dicen.
 *
 * Son módulos y no ficheros YAML porque la web los importa en el navegador
 * igual que la shell, y un cargador de YAML no viaja a los dos sitios. Tienen
 * la misma forma que la guía de un proyecto.
 */

import type { StyleDoc } from './resolve.js'

export const BUILTIN_STYLES: Readonly<Record<string, StyleDoc>> = {
  base: {
    style: 1,
    name: 'Base',
    description:
      'Lo que vale siempre: repartir los efectos, contar en beats, cuidar las caras, el estrobo con medida y una consola que se toca a oscuras.',
  },

  rock: {
    style: 1,
    name: 'Rock',
    extends: 'base',
    context: 'concierto-rock',
    description:
      'Un color por canción, saturado y sin pasteles; haces gruesos y wash en grupos; contraluz heroica; mucho busking; el multicolor solo en el final.',
    sources: ['R-GIRA-44', 'R-TES-33', 'R-GIRB-17'],
    color: { bank: 'hot', saturation: { low: 0.9, mid: 1, high: 1 } },
    positions: { set: ['audience', 'cross', 'fan', 'up', 'center', 'stage', 'singer'] },
    effects: { maxSize: { high: 80 } },
    music: { playback: 'busking' },
  },

  'metal-teatral': {
    style: 1,
    name: 'Metal y rock teatral',
    extends: 'rock',
    description:
      'El show en actos, cada uno con su capa del rig; abre en silueta de contraluz blanco; color saturado y oscuro, el verde vale; timecode con el setlist cerrado.',
    sources: ['R-GIRA-45', 'R-GIRA-51'],
    color: { bank: 'vivid', faces: { banned: [] } },
    strobe: { energy: ['mid', 'high'] },
    music: { playback: 'hybrid' },
  },

  country: {
    style: 1,
    name: 'Country',
    extends: 'base',
    context: 'concierto-rock',
    description:
      'Base de blancos (abierto, CTO, acero, lavanda, ámbar) y azul, rojo, ámbar y congo; sin magenta, rosa ni verde; los seguidores forman parte del show.',
    sources: ['R-GIRA-46'],
    color: { bank: 'warm', banned: ['magenta', 'pink', 'green'] },
    show: { accentDensity: 'mid' },
  },

  pop: {
    style: 1,
    name: 'Pop',
    extends: 'base',
    context: 'concierto-pop',
    description:
      'Un color firma del show con secciones temáticas; key de alto CRI para artista y bailarines; efectos racionados por canción; muchos cues; cámara.',
    sources: ['R-GIRA-47', 'R-GIRB-17', 'R-GIRA-23'],
    color: { bank: 'vivid' },
    positions: { set: ['audience', 'cross', 'fan', 'up', 'center', 'stage', 'singer'] },
    transitions: { betweenLooks: { low: 8, mid: 2, high: 1 } },
    show: { accentDensity: 'high' },
    music: { playback: 'hybrid' },
    camera: { enabled: true },
  },

  urbano: {
    style: 1,
    name: 'Urbano (hip-hop, R&B, reguetón)',
    extends: 'base',
    context: 'urbano',
    description:
      'Paleta intensa y drástica con un color firma muy marcado; mucho movimiento y luz de público; chases four-on-the-floor a tempo desde botones.',
    sources: ['R-GIRA-48', 'R-GIRB-45'],
    color: { bank: 'club', saturation: { low: 0.9, mid: 1, high: 1 } },
    effects: { maxSize: { mid: 55, high: 80 }, positionCycleBars: { mid: 1, high: 0.5 } },
    show: { accentDensity: 'high' },
  },

  'electronica-club': {
    style: 1,
    name: 'Electrónica y club',
    extends: 'base',
    context: 'electronica-club',
    description:
      'Espacio negativo: nada encendido todo el tiempo; todos los colores, de uno en uno; píxel protagonista; sin seguidores; picos fríos; el drop corta en el uno.',
    sources: ['R-GIRA-49', 'R-TES-08', 'R-TES-38', 'R-MUS-04', 'R-MUS-08'],
    color: { bank: 'cool' },
    positions: { set: ['audience', 'cross', 'fan', 'up', 'center', 'dj', 'floor'] },
    show: { followspots: false, accentDensity: 'high' },
    autopilot: { minimumBackground: 0.03 },
    console: { template: 'busking-dj' },
  },

  'dj-fiesta': {
    style: 1,
    name: 'DJ y fiesta',
    extends: 'base',
    context: 'dj-fiesta',
    description:
      'Pads de mood y de color encima del piloto; un fondo que nunca deja la pista a oscuras; cegadoras y estrobo solo si el DJ los quiere; consola para tocar al lado del DJ.',
    sources: ['R-DJ-01', 'R-DJ-03', 'R-DJ-07', 'R-DJ-08', 'R-DJ-13', 'R-DJ-15', 'R-TES-06'],
    color: { bank: 'club' },
    positions: { set: ['audience', 'cross', 'fan', 'up', 'center', 'dj', 'floor'] },
    strobe: { blinders: false },
    show: { followspots: false },
    autopilot: { minimumBackground: 0.15 },
    console: { template: 'busking-dj' },
  },

  boda: {
    style: 1,
    name: 'Boda',
    extends: 'base',
    context: 'boda',
    description:
      'Las fases de la noche; pieles cálidas y un solo blanco para la cámara; primer baile y discursos iluminados para la sala y para el vídeo; sin estrobo; la pista nunca a oscuras. Sin fuentes propias: sale de los fundamentos y de la cámara.',
    sources: ['R-BAS-21', 'R-BAS-22', 'R-CAM-06', 'R-COL-11'],
    color: { bank: 'warm', faces: { maxSaturation: 0.2, banned: ['green', 'cyan', 'blue'] } },
    positions: { set: ['center', 'stage', 'floor', 'audience', 'up'] },
    strobe: { energy: [], blinders: false },
    transitions: { betweenLooks: { low: 8, mid: 4, high: 1 } },
    show: { revealInPhases: false, followspots: false, accentDensity: 'low' },
    autopilot: { minimumBackground: 0.3, hold: { look: { min: 16 } } },
    console: { template: 'trigger-only' },
    camera: { enabled: true },
  },

  corporativo: {
    style: 1,
    name: 'Corporativo',
    extends: 'base',
    context: 'corporativo',
    description:
      'El ponente con un key fijo y bien medido; cambios lentos; nada que distraiga de quien habla; cámara. Sin fuentes propias: sale de los fundamentos y de la cámara.',
    sources: ['R-BAS-20', 'R-CAM-06', 'R-CAM-07', 'R-GIRB-59', 'R-GIRB-60'],
    color: { bank: 'subtle', saturation: { low: 0.5, mid: 0.6, high: 0.8 } },
    positions: { set: ['center', 'stage', 'audience'] },
    strobe: { energy: [], blinders: false, fakeStrobe: false },
    transitions: { betweenLooks: { low: 8, mid: 4, high: 2 } },
    show: { revealInPhases: false, holdBackForFinale: false, accentDensity: 'low' },
    autopilot: { minimumBackground: 0.4 },
    console: { template: 'trigger-only' },
    camera: { enabled: true },
  },

  acustico: {
    style: 1,
    name: 'Acústico y cantautor',
    extends: 'base',
    context: 'acustico',
    description:
      'Luz fija y cálida; el artista es lo más brillante; sin beams por defecto; pocos acentos; transiciones lentas.',
    sources: ['R-GIRA-50', 'R-TES-10', 'R-TES-54', 'R-GIRA-08'],
    color: { bank: 'warm', saturation: { low: 0.5, mid: 0.6, high: 0.8 } },
    positions: { set: ['center', 'stage', 'singer'] },
    effects: { maxSize: { low: 10, mid: 20, high: 35 } },
    strobe: { energy: [], blinders: false },
    transitions: { betweenLooks: { low: 8, mid: 4, high: 2 } },
    show: { accentDensity: 'low' },
  },

  teatro: {
    style: 1,
    name: 'Teatro',
    extends: 'base',
    context: 'teatro',
    description:
      'Áreas, ángulos y cues: la luz cuenta la obra. Fundidos en segundos más que en beats; sin piloto ni estrobo por defecto.',
    sources: ['R-BAS-01', 'R-BAS-02', 'R-BAS-13'],
    color: { bank: 'natural', saturation: { low: 0.4, mid: 0.6, high: 0.8 } },
    chasers: { tempo: 'time' },
    strobe: { energy: [] },
    show: { revealInPhases: false, holdBackForFinale: false, accentDensity: 'low' },
    music: { playback: 'timecode' },
    console: { template: 'song' },
  },
}
