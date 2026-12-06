// Structured data (JSON-LD) for search engines and the assistants that read
// them: what OrchidLights is, who makes it, and where a page sits in the site.
// It only says what the pages already say. No ratings: there are none yet,
// and inventing them is against Google's rules and against the project's.
import type { Idioma } from './idioma'
import { RUTAS } from './idioma'
import { type Version, conPaquete } from './release'
import { GITHUB, url } from './sitio'

type Nodo = Record<string, unknown>

const absoluta = (ruta: string, sitio: URL) => new URL(url(ruta), sitio).href

export const AUTOR = { '@type': 'Person', name: 'Alex Alvarez Almendros', url: 'https://alexalvarez.dev' }

const DESCRIPCION: Record<Idioma, string> = {
  es: 'Software DMX gratis y de código abierto para controlar focos, cabezas móviles y LED desde el ordenador, la tableta o el móvil. Basado en el motor de QLC+, con escenario 3D, piloto automático que sigue la música y asistente de IA.',
  en: 'Free, open-source DMX lighting software to control fixtures, moving heads and LED lights from a computer, tablet or phone. Built on the QLC+ engine, with a 3D stage, a music-following autopilot and an AI assistant.',
}

const FUNCIONES: Record<Idioma, string[]> = {
  es: [
    'Control DMX por Art-Net, sACN (E1.31) y adaptadores USB a DMX',
    'Interfaz web para ordenador, tableta y móvil',
    'Librería de más de 1.700 focos',
    'Escenario 3D y planta 2D',
    'Piloto automático que cambia looks al ritmo de la música',
    'Asistente de IA y servidor MCP',
    'Controladores MIDI, OSC y HID',
    'Abre y guarda proyectos de QLC+ (.qxw)',
  ],
  en: [
    'DMX control over Art-Net, sACN (E1.31) and USB-to-DMX interfaces',
    'Web interface for computer, tablet and phone',
    'Library of more than 1,700 fixtures',
    '3D stage view and 2D plan',
    'Autopilot that changes looks to the music',
    'AI assistant and MCP server',
    'MIDI, OSC and HID controllers',
    'Opens and saves QLC+ projects (.qxw)',
  ],
}

const SISTEMAS = { windows: 'Windows 10, Windows 11', macos: 'macOS 15', linux: 'Linux' } as const

export function organizacion(sitio: URL): Nodo {
  return {
    '@type': 'Organization',
    '@id': `${absoluta('/', sitio)}#organizacion`,
    name: 'OrchidLights',
    url: absoluta('/', sitio),
    logo: absoluta('/logo.png', sitio),
    sameAs: [GITHUB],
    founder: AUTOR,
  }
}

/** The site's name for search results. Google reads it on the home pages. */
export function sitioWeb(sitio: URL, idioma: Idioma): Nodo {
  return {
    '@type': 'WebSite',
    '@id': `${absoluta(RUTAS[idioma].inicio, sitio)}#sitio`,
    name: 'OrchidLights',
    alternateName: 'Orchid Lights',
    url: absoluta(RUTAS[idioma].inicio, sitio),
    inLanguage: idioma,
    publisher: { '@id': `${absoluta('/', sitio)}#organizacion` },
  }
}

export function aplicacion(sitio: URL, idioma: Idioma, version: Version): Nodo {
  const sistemas = conPaquete(version)
  return {
    '@type': 'SoftwareApplication',
    '@id': `${absoluta('/', sitio)}#aplicacion`,
    name: 'OrchidLights',
    description: DESCRIPCION[idioma],
    url: absoluta(RUTAS[idioma].inicio, sitio),
    applicationCategory: 'MultimediaApplication',
    applicationSubCategory: idioma === 'es' ? 'Control de iluminación DMX' : 'DMX lighting control',
    operatingSystem: (sistemas.length ? sistemas : (['linux'] as const)).map((s) => SISTEMAS[s]).join(', '),
    softwareVersion: version.numero,
    dateModified: version.fecha,
    downloadUrl: absoluta(RUTAS[idioma].descargas, sitio),
    installUrl: absoluta(RUTAS[idioma].descargas, sitio),
    releaseNotes: version.url,
    screenshot: [absoluta('/manual/img/08-escenario.png', sitio), absoluta('/manual/img/05-consola-tocar.png', sitio), absoluta('/manual/img/01-movil-consola.png', sitio)],
    image: absoluta('/capturas/compartir.png', sitio),
    featureList: FUNCIONES[idioma],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
    isAccessibleForFree: true,
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    isBasedOn: { '@type': 'SoftwareApplication', name: 'QLC+', url: 'https://www.qlcplus.org/' },
    sameAs: [GITHUB],
    author: AUTOR,
    publisher: { '@id': `${absoluta('/', sitio)}#organizacion` },
  }
}

export function migas(sitio: URL, pasos: { nombre: string; ruta: string }[]): Nodo {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: pasos.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.nombre,
      item: absoluta(p.ruta, sitio),
    })),
  }
}

export function articulo(
  sitio: URL,
  datos: { titulo: string; descripcion: string; ruta: string; idioma: Idioma; imagen?: string; seccion: string },
): Nodo {
  return {
    '@type': 'TechArticle',
    headline: datos.titulo,
    description: datos.descripcion,
    inLanguage: datos.idioma,
    url: absoluta(datos.ruta, sitio),
    mainEntityOfPage: absoluta(datos.ruta, sitio),
    articleSection: datos.seccion,
    image: absoluta(datos.imagen ?? '/capturas/compartir.png', sitio),
    author: AUTOR,
    publisher: { '@id': `${absoluta('/', sitio)}#organizacion` },
    about: { '@id': `${absoluta('/', sitio)}#aplicacion` },
  }
}

/** Questions and answers, as the page shows them. Google no longer draws
 *  them as rich results, but they are the page's text in a shape any reader
 *  of structured data understands. */
export function preguntas(lista: { p: string; r: string }[]): Nodo {
  return {
    '@type': 'FAQPage',
    mainEntity: lista.map((q) => ({
      '@type': 'Question',
      name: q.p,
      acceptedAnswer: { '@type': 'Answer', text: q.r },
    })),
  }
}

/** One <script type="application/ld+json"> for the page's nodes. */
export function jsonLd(nodos: Nodo[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodos }).replace(/</g, '\\u003c')
}
