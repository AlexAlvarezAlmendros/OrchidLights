// The downloads come from the latest GitHub release, read when the site is
// built. The site is rebuilt when a release is published (see
// .github/workflows/site.yml), so the page never offers a file that is not
// there, and a Windows or macOS installer shows up on its own the day a
// release carries one.
import respaldo from './release-respaldo.json'
import { REPO } from './sitio'

export type Sistema = 'linux' | 'windows' | 'macos'

export interface Archivo {
  nombre: string
  url: string
  bytes: number
  sha256: string | null
  sistema: Sistema | null
  /** What the file is, in the words the downloads page uses. */
  clase: 'deb' | 'rpm' | 'appimage' | 'motor' | 'instalador' | 'dmg' | 'sumas' | 'otro'
  arquitectura: 'x86_64' | 'arm64' | null
}

export interface Version {
  etiqueta: string
  numero: string
  nombre: string
  fecha: string
  url: string
  archivos: Archivo[]
  /** True when the GitHub API could not be reached and this is the copy kept
   *  in the repository. The page says so rather than pretending. */
  deRespaldo: boolean
}

interface AssetApi {
  name: string
  browser_download_url: string
  size: number
  digest?: string | null
}

interface ReleaseApi {
  tag_name: string
  name: string | null
  published_at: string
  html_url: string
  assets: AssetApi[]
}

function clasifica(nombre: string): Pick<Archivo, 'sistema' | 'clase' | 'arquitectura'> {
  const arm = /(arm64|aarch64)/i.test(nombre)
  const x86 = /(amd64|x86_64|x64)/i.test(nombre)
  const arquitectura = arm ? 'arm64' : x86 ? 'x86_64' : null
  if (/^SHA256SUMS/i.test(nombre)) return { sistema: null, clase: 'sumas', arquitectura: null }
  if (/\.deb$/i.test(nombre)) return { sistema: 'linux', clase: 'deb', arquitectura }
  if (/\.rpm$/i.test(nombre)) return { sistema: 'linux', clase: 'rpm', arquitectura }
  if (/\.AppImage$/i.test(nombre)) {
    // The engine alone: no window, it serves the interface to a browser.
    const clase = /daemon/i.test(nombre) ? 'motor' : 'appimage'
    return { sistema: 'linux', clase, arquitectura }
  }
  if (/\.(msi|exe)$/i.test(nombre)) return { sistema: 'windows', clase: 'instalador', arquitectura }
  if (/\.dmg$/i.test(nombre)) return { sistema: 'macos', clase: 'dmg', arquitectura }
  return { sistema: null, clase: 'otro', arquitectura }
}

function convierte(r: ReleaseApi, deRespaldo: boolean): Version {
  return {
    etiqueta: r.tag_name,
    numero: r.tag_name.replace(/^v/, ''),
    nombre: r.name ?? r.tag_name,
    fecha: r.published_at,
    url: r.html_url,
    deRespaldo,
    archivos: r.assets.map((a) => ({
      nombre: a.name,
      url: a.browser_download_url,
      bytes: a.size,
      sha256: a.digest?.startsWith('sha256:') ? a.digest.slice(7) : null,
      ...clasifica(a.name),
    })),
  }
}

let pendiente: Promise<Version> | null = null

/** The latest release, fetched once per build and shared by every page. */
export function ultimaVersion(): Promise<Version> {
  pendiente ??= (async () => {
    const token = process.env.GITHUB_TOKEN
    try {
      const respuesta = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'orchidlights-site',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: AbortSignal.timeout(15000),
      })
      if (!respuesta.ok) throw new Error(`GitHub contesta ${respuesta.status}`)
      return convierte((await respuesta.json()) as ReleaseApi, false)
    } catch (error) {
      // A build without network still produces a site, but it says in the log
      // and on the page that the list may be old.
      console.warn(`[descargas] no se pudo leer la última release (${String(error)}); uso release-respaldo.json`)
      return convierte(respaldo as ReleaseApi, true)
    }
  })()
  return pendiente
}

export function tamano(bytes: number): string {
  return `${Math.round(bytes / 1e6)} MB`
}

export function fecha(iso: string, idioma: 'es' | 'en' = 'es'): string {
  return new Date(iso).toLocaleDateString(idioma === 'en' ? 'en-GB' : 'es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const NOMBRES: Record<Sistema, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux' }

/** The systems the release carries a package for, in the order the pages
 *  name them. */
export function conPaquete(version: Version): Sistema[] {
  return (['windows', 'macos', 'linux'] as const).filter((s) => para(version, s).length > 0)
}

/** Those systems for a sentence: "Windows, macOS y Linux", or "and". */
export function sistemas(version: Version, idioma: 'es' | 'en' = 'es'): string {
  const nombres = conPaquete(version).map((s) => NOMBRES[s])
  if (nombres.length === 0) return 'Linux'
  if (nombres.length === 1) return nombres[0]
  const y = idioma === 'en' ? 'and' : 'y'
  return `${nombres.slice(0, -1).join(', ')} ${y} ${nombres[nombres.length - 1]}`
}

/** The files for one system, in the order the page recommends them. */
export function para(version: Version, sistema: Sistema): Archivo[] {
  const orden: Archivo['clase'][] = ['deb', 'appimage', 'rpm', 'instalador', 'dmg', 'motor']
  return version.archivos
    .filter((a) => a.sistema === sistema)
    .sort((a, b) => orden.indexOf(a.clase) - orden.indexOf(b.clase))
}
