/**
 * Las guías de estilo (F13): qué gusto sigue un proyecto al montarse y al
 * diseñar sus escenas, efectos, chasers y consola.
 *
 * El daemon guarda la guía de cada proyecto sin entenderla; quien la entiende
 * es esto, que corre igual en la web, en el CLI y en el servidor MCP.
 */

export { BUILTIN_STYLES } from './builtin.js'
export { BANKS, CONTEXTS, GROUP_ORDERS, KNOBS, KNOB_BY_PATH, POSITIONS } from './knobs.js'
export type { Energy, Knob, KnobKind } from './knobs.js'
export { checkStyle, explainKnob, resolveStyle } from './resolve.js'
export type { ResolvedStyle, Severity, StyleDoc } from './resolve.js'
