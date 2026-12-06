// The sitemap, written after the build from the pages themselves: each page
// already says in its <head> what its address is (canonical), whether it wants
// to be indexed (robots) and which pages translate it (hreflang). Reading the
// built HTML instead of keeping a second list means the sitemap can't name a
// page that doesn't exist, or miss one that does.
//
// No changefreq and no priority: Google ignores both. A lastmod only where
// the page states a real date (article:modified_time), because a lastmod that
// is just the build date teaches Google to ignore it.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

function paginas(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) return paginas(ruta)
    return nombre.endsWith('.html') ? [ruta] : []
  })
}

const atributo = (etiqueta, nombre) => etiqueta.match(new RegExp(`\\b${nombre}="([^"]*)"`))?.[1]
const escapa = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** What the sitemap needs from one built page, or null if it stays out. */
export function leePagina(html) {
  const cabeza = html.slice(0, html.indexOf('</head>'))
  const enlaces = [...cabeza.matchAll(/<link\b[^>]*>/g)].map((m) => m[0])
  const metas = [...cabeza.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0])
  const robots = metas.find((m) => atributo(m, 'name') === 'robots')
  if (robots && /noindex/i.test(atributo(robots, 'content') ?? '')) return null
  const canonica = enlaces.find((l) => atributo(l, 'rel') === 'canonical')
  if (!canonica) return null
  const alternativas = enlaces
    .filter((l) => atributo(l, 'rel') === 'alternate' && atributo(l, 'hreflang'))
    .map((l) => ({ idioma: atributo(l, 'hreflang'), href: atributo(l, 'href') }))
  const fecha = metas.find((m) => atributo(m, 'property') === 'article:modified_time')
  return { loc: atributo(canonica, 'href'), alternativas, lastmod: fecha ? atributo(fecha, 'content') : undefined }
}

export function mapaDelSitio() {
  return {
    name: 'orchidlights:mapa-del-sitio',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const raiz = fileURLToPath(dir)
        const urls = paginas(raiz)
          .filter((p) => !p.endsWith('404.html'))
          .map((p) => leePagina(readFileSync(p, 'utf8')))
          .filter(Boolean)
          .sort((a, b) => a.loc.localeCompare(b.loc))
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
          ...urls.map((u) =>
            [
              '  <url>',
              `    <loc>${escapa(u.loc)}</loc>`,
              ...(u.lastmod ? [`    <lastmod>${escapa(u.lastmod)}</lastmod>`] : []),
              ...(u.alternativas.length > 1
                ? u.alternativas.map(
                    (a) => `    <xhtml:link rel="alternate" hreflang="${escapa(a.idioma)}" href="${escapa(a.href)}"/>`,
                  )
                : []),
              '  </url>',
            ].join('\n'),
          ),
          '</urlset>',
          '',
        ].join('\n')
        writeFileSync(join(raiz, 'sitemap.xml'), xml)
        logger.info(`sitemap.xml con ${urls.length} páginas`)
      },
    },
  }
}
