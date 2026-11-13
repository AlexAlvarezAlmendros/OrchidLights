/**
 * El piloto automático, contado en prosa.
 *
 * Lo comparten el CLI y el servidor MCP porque dicen lo mismo a dos lectores
 * que quieren lo mismo: de un vistazo, si está armado, qué suena en cada capa
 * y dónde va la música. El JSON entero está en `GET /api/v1/auto` para quien
 * quiera calcular con él.
 */

import type { Autopilot } from './client.js'

const LAYER_NAMES: Record<string, string> = {
  look: 'look',
  color: 'color',
  position: 'posición',
  accent: 'acento',
  tempo: 'tempo',
}

const LEVEL_NAMES: Record<string, string> = { low: 'baja', mid: 'media', high: 'alta' }

export function describePilot(auto: Autopilot, functionName: Map<number, string>): string {
  const { state, clock, rules } = auto
  const lines: string[] = []

  const armed = state.armed
    ? state.parked
      ? 'ARMADO, en espera: no suena música'
      : 'ARMADO'
    : 'desarmado'
  lines.push(`Piloto automático: ${armed} · ${rules.length} funciones con regla`)

  const level = LEVEL_NAMES[String(clock.level)] ?? String(clock.level)
  const manual = clock.manualLevel === undefined ? '' : ' (fijada a mano)'
  const source =
    clock.source === 'audio'
      ? clock.hearing
        ? 'audio'
        : 'audio, sin entrada'
      : clock.source === 'internal'
        ? 'metrónomo'
        : 'sin pulso'
  lines.push(
    `Música: ${String(clock.bpm)} BPM (${source}) · beat ${String(clock.beat)}/${String(clock.beatsPerBar)} · compás ${String(clock.bar)}/${String(clock.barsPerPhrase)} · energía ${level}${manual}`,
  )
  if (typeof clock.unavailable === 'string') {
    lines.push('  La mesa no tiene entrada de audio: la energía se fija a mano.')
  }

  for (const [key, label] of Object.entries(LAYER_NAMES)) {
    const layer = state.layers[key]
    if (layer === undefined) continue

    const parts: string[] = [layer.enabled ? 'encendida' : 'apagada']
    if (typeof layer.current === 'number') {
      const name = functionName.get(layer.current) ?? `función ${layer.current}`
      parts.push(`«${name}», ${layer.bars ?? 0} compases`)
    }
    if (layer.held > 0) parts.push(`en manos del operador ${layer.held} compases más`)
    lines.push(`  ${label.padEnd(9)} ${parts.join(' · ')}`)
  }

  if (rules.length === 0) {
    lines.push(
      'Ninguna función tiene regla: el piloto no tiene entre qué elegir. Las reglas van en el documento, en `auto:` de cada función.',
    )
  }

  return lines.join('\n')
}
