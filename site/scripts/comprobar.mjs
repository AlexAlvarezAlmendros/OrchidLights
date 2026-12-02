// Checks the built site: every internal link, picture and anchor has to land
// on something that exists in dist/. The manual is written for GitHub and the
// site rewrites its links; this is what says the rewrite worked, before a
// visitor finds the hole.
//
//   node scripts/comprobar.mjs            (after `pnpm build`)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const base = (process.env.BASE_PATH ?? '/OrchidLights').replace(/\/$/, '')

function paginas(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) return paginas(ruta)
    return nombre.endsWith('.html') ? [ruta] : []
  })
}

const html = new Map(paginas(dist).map((p) => [p, readFileSync(p, 'utf8')]))
const ids = new Map()
const idsDe = (archivo) => {
  if (!ids.has(archivo)) {
    const texto = html.get(archivo) ?? readFileSync(archivo, 'utf8')
    ids.set(archivo, new Set([...texto.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])))
  }
  return ids.get(archivo)
}

/** The file in dist/ a site path is served from, or null. */
function destino(ruta) {
  let limpia = decodeURIComponent(ruta.slice(base.length) || '/')
  if (limpia.endsWith('/')) limpia += 'index.html'
  const archivo = join(dist, limpia)
  if (existsSync(archivo) && statSync(archivo).isFile()) return archivo
  const indice = join(archivo, 'index.html')
  return existsSync(indice) ? indice : null
}

const fallos = []
for (const [pagina, texto] of html) {
  const desde = `/${relative(dist, pagina)}`
  const urls = [
    ...[...texto.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...texto.matchAll(/\bsrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])),
  ]
  for (const url of new Set(urls)) {
    if (url.startsWith('#')) {
      const ancla = decodeURIComponent(url.slice(1))
      if (ancla && !idsDe(pagina).has(ancla)) fallos.push(`${desde}: no hay #${ancla} en la página`)
      continue
    }
    if (!url.startsWith('/') || url.startsWith('//')) continue
    if (!url.startsWith(`${base}/`) && url !== base) {
      fallos.push(`${desde}: ${url} no lleva la base ${base}`)
      continue
    }
    const [ruta, ancla] = url.split('#')
    const archivo = destino(ruta.split('?')[0])
    if (!archivo) {
      fallos.push(`${desde}: ${url} no existe`)
      continue
    }
    if (ancla && archivo.endsWith('.html') && !idsDe(archivo).has(decodeURIComponent(ancla))) {
      fallos.push(`${desde}: ${url} apunta a un ancla que no existe`)
    }
  }
}

if (fallos.length > 0) {
  console.error(`${fallos.length} enlaces rotos:\n${fallos.map((f) => `  ${f}`).join('\n')}`)
  process.exit(1)
}
console.log(`${html.size} páginas, ningún enlace roto`)
