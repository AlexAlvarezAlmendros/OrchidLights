// Checks the built site: every internal link, picture and anchor has to land
// on something that exists in dist/. The manual is written for GitHub and the
// site rewrites its links; this is what says the rewrite worked, before a
// visitor finds the hole.
//
// And what a search engine reads in each indexable page: a title of its own,
// a description, one h1, a canonical that names the page itself, structured
// data that parses, and translations that point back at each other (Google
// ignores an hreflang the other page doesn't return).
//
//   node scripts/comprobar.mjs            (after `pnpm build`)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { leePagina } from '../src/lib/mapa-del-sitio.mjs'

const dist = new URL('../dist/', import.meta.url).pathname
const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '')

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

// --- What search engines read ------------------------------------------------
const rutaDe = (archivo) => `/${relative(dist, archivo)}`.replace(/index\.html$/, '')
const indexables = new Map()
for (const [pagina, texto] of html) {
  if (pagina.endsWith('404.html')) continue
  const datos = leePagina(texto)
  if (datos) indexables.set(rutaDe(pagina), { texto, ...datos })
}

const avisosSeo = []
const titulos = new Map()
for (const [ruta, { texto, loc, alternativas }] of indexables) {
  const cabeza = texto.slice(0, texto.indexOf('</head>'))
  const titulo = cabeza.match(/<title>([^<]*)<\/title>/)?.[1]?.trim()
  if (!titulo) avisosSeo.push(`${ruta}: sin <title>`)
  else titulos.set(titulo, [...(titulos.get(titulo) ?? []), ruta])
  if (!/<meta name="description" content="[^"]{20,}"/.test(cabeza)) avisosSeo.push(`${ruta}: sin descripción`)
  const h1 = (texto.match(/<h1\b/g) ?? []).length
  if (h1 !== 1) avisosSeo.push(`${ruta}: ${h1} h1 (tiene que haber uno)`)
  if (new URL(loc).pathname !== base + ruta) avisosSeo.push(`${ruta}: el canonical apunta a ${loc}`)
  for (const [, json] of texto.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json)
    } catch {
      avisosSeo.push(`${ruta}: el JSON-LD no es JSON válido`)
    }
  }
  if (alternativas.length === 0) continue
  const lang = texto.match(/<html[^>]*\blang="([^"]+)"/)?.[1]
  const propia = alternativas.find((a) => a.href === loc)
  if (!propia) avisosSeo.push(`${ruta}: su hreflang no se incluye a sí misma`)
  else if (propia.idioma !== lang) avisosSeo.push(`${ruta}: hreflang ${propia.idioma} con <html lang="${lang}">`)
  for (const alt of alternativas) {
    if (alt.idioma === 'x-default' || alt.href === loc) continue
    const otra = indexables.get(new URL(alt.href).pathname.slice(base.length))
    if (!otra) avisosSeo.push(`${ruta}: hreflang ${alt.idioma} a ${alt.href}, que no es una página indexable`)
    else if (!otra.alternativas.some((a) => a.href === loc))
      avisosSeo.push(`${ruta}: ${alt.href} no la nombra en su hreflang`)
  }
}
for (const [titulo, rutas] of titulos) {
  if (rutas.length > 1) avisosSeo.push(`título repetido «${titulo}»: ${rutas.join(', ')}`)
}

if (fallos.length > 0) {
  console.error(`${fallos.length} enlaces rotos:\n${fallos.map((f) => `  ${f}`).join('\n')}`)
}
if (avisosSeo.length > 0) {
  console.error(`${avisosSeo.length} problemas de SEO:\n${avisosSeo.map((f) => `  ${f}`).join('\n')}`)
}
if (fallos.length > 0 || avisosSeo.length > 0) process.exit(1)
console.log(`${html.size} páginas, ningún enlace roto; ${indexables.size} indexables, con su SEO en orden`)
