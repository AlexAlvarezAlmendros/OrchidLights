export const REPO = 'AlexAlvarezAlmendros/OrchidLights'
export const GITHUB = `https://github.com/${REPO}`
export const RELEASES = `${GITHUB}/releases`

/** The branch the site was built from: links into the repository point there. */
export const RAMA = process.env.RAMA || process.env.GITHUB_REF_NAME || 'main'

/** A path inside the site, with the base it is served under. */
export function url(ruta: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${base}${ruta.startsWith('/') ? ruta : `/${ruta}`}`
}

export function enRepo(ruta: string, tipo: 'blob' | 'tree' = 'blob'): string {
  return `${GITHUB}/${tipo}/${RAMA}/${ruta}`
}
