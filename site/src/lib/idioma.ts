// The site speaks Spanish at the root and English under /en/. Spanish is the
// source: every page exists in Spanish first, and the English ones say which
// Spanish page they translate, so a visitor (and a search engine, through
// hreflang) can go from one to the other.
//
// The English slugs are English words (/en/download/, not /en/descargas/):
// the address is part of what a search engine and a person read.

export type Idioma = 'es' | 'en'

export const IDIOMAS: Idioma[] = ['es', 'en']

/** What each language is called in its own language, for the switch. */
export const NOMBRE_IDIOMA: Record<Idioma, string> = { es: 'Español', en: 'English' }

/** og:locale and the like. */
export const LOCALE: Record<Idioma, string> = { es: 'es_ES', en: 'en_US' }

/** A path without the base the site is served under: «/en/download/». */
export function sinBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const ruta = pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  return ruta || '/'
}

/** The language of a page, from its path. */
export function idiomaDe(pathname: string): Idioma {
  const ruta = sinBase(pathname)
  return ruta === '/en' || ruta.startsWith('/en/') ? 'en' : 'es'
}

/**
 * The pages that exist in both languages, Spanish first. The tutorials are
 * not here: an English tutorial names its Spanish one in its own header
 * (`es:`), and its page passes the pair on.
 */
export const PARES: [string, string][] = [
  ['/', '/en/'],
  ['/como-funciona/', '/en/how-it-works/'],
  ['/descargas/', '/en/download/'],
  ['/luces-dj/', '/en/dj-lighting/'],
  ['/qlcplus/', '/en/qlc-plus/'],
  ['/tutoriales/', '/en/tutorials/'],
  ['/herramientas/calculadora-dmx/', '/en/tools/dmx-address-calculator/'],
]

export type Traducciones = Partial<Record<Idioma, string>>

/** The versions of a page in each language, as paths without the base. */
export function traduccionesDe(pathname: string): Traducciones {
  const ruta = sinBase(pathname).replace(/\/?$/, '/')
  const par = PARES.find(([es, en]) => es === ruta || en === ruta)
  return par ? { es: par[0], en: par[1] } : { [idiomaDe(pathname)]: ruta }
}

/** Where the site's main sections live in each language. */
export const RUTAS = {
  es: {
    inicio: '/',
    comoFunciona: '/como-funciona/',
    descargas: '/descargas/',
    tutoriales: '/tutoriales/',
    manual: '/manual/',
    dj: '/luces-dj/',
    qlcplus: '/qlcplus/',
    calculadora: '/herramientas/calculadora-dmx/',
    apoya: '/apoya/',
  },
  en: {
    inicio: '/en/',
    comoFunciona: '/en/how-it-works/',
    descargas: '/en/download/',
    tutoriales: '/en/tutorials/',
    // The manual is only in Spanish for now; the English pages say so where
    // they link to it.
    manual: '/manual/',
    dj: '/en/dj-lighting/',
    qlcplus: '/en/qlc-plus/',
    calculadora: '/en/tools/dmx-address-calculator/',
    apoya: '/apoya/',
  },
} as const satisfies Record<Idioma, Record<string, string>>

/** The English slug of each Spanish tutorial. The English files say the same
 *  in their `es` field; this is for pages that link to a tutorial by name. */
export const TUTORIALES_EN: Record<string, string> = {
  instalar: 'install',
  'primer-show': 'first-show',
  movil: 'control-from-phone',
  midi: 'midi-controller',
  escenario: '3d-stage',
  piloto: 'autopilot',
  qlcplus: 'qlc-plus-shows',
  asistente: 'ai-assistant',
  agentes: 'ai-agents',
}

/** A tutorial's page in a language, from its Spanish slug. */
export function tutorial(idioma: Idioma, slug: string): string {
  return idioma === 'en' ? `/en/tutorials/${TUTORIALES_EN[slug] ?? slug}/` : `/tutoriales/${slug}/`
}
