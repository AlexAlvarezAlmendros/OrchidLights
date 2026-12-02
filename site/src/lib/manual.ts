// What the site needs to know about the manual's chapters, read from the
// chapters themselves and from the manual's own index, so nothing about the
// manual is written twice.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type CollectionEntry, getCollection } from 'astro:content'

export interface Capitulo {
  id: string
  numero: number
  nombre: string
  descripcion: string
  entrada: CollectionEntry<'manual'>
}

/** «| 3 | [Patch](03-patch.md) | Cómo decirle… |» rows of docs/manual/README.md. */
function descripcionesDelIndice(): Map<string, string> {
  const mapa = new Map<string, string>()
  try {
    const indice = readFileSync(join(process.cwd(), '..', 'docs', 'manual', 'README.md'), 'utf8')
    for (const fila of indice.matchAll(/^\|\s*\d+\s*\|\s*\[[^\]]+\]\(([\w-]+)\.md\)\s*\|\s*(.+?)\s*\|\s*$/gm)) {
      mapa.set(fila[1], fila[2])
    }
  } catch {
    // Without the index each chapter falls back to its first paragraph.
  }
  return mapa
}

function primerParrafo(cuerpo: string): string {
  const parrafos = cuerpo
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith('#') && !p.startsWith('[') && !p.startsWith('!') && !p.startsWith('|'))
  return (parrafos[0] ?? '').replace(/\s+/g, ' ').replace(/[*_`]/g, '')
}

let cache: Promise<Capitulo[]> | null = null

export function capitulos(): Promise<Capitulo[]> {
  cache ??= (async () => {
    const descripciones = descripcionesDelIndice()
    const entradas = await getCollection('manual')
    return entradas
      .map((entrada) => {
        const cuerpo = entrada.body ?? ''
        const h1 = cuerpo.match(/^#\s+(.+)$/m)?.[1] ?? entrada.id
        const [, numero = '0', nombre = h1] = h1.match(/^(\d+)\s*·\s*(.+)$/) ?? []
        return {
          id: entrada.id,
          numero: Number(numero),
          nombre,
          descripcion: descripciones.get(entrada.id) ?? primerParrafo(cuerpo),
          entrada,
        }
      })
      .sort((a, b) => a.numero - b.numero)
  })()
  return cache
}
