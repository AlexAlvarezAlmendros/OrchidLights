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

/**
 * Where the money comes in, for the support page (/apoya/). A null link is a
 * way that is not open yet: the page says so instead of linking to nothing.
 * The prices live in the page and in SPONSORS.md, which say the same.
 */
export const PAGOS: {
  githubSponsors: string | null
  donacion: string | null
  imagenPi: string | null
} = {
  githubSponsors: 'https://github.com/sponsors/AlexAlvarezAlmendros',
  // A Stripe payment link where the customer chooses the amount.
  donacion: 'https://buy.stripe.com/6oU00j1oY2eR4ch7dSb3q00',
  // The Stripe payment link for the Raspberry Pi image, once it is on sale.
  imagenPi: null,
}

/** Consulting, training, commissions, partners and company sponsors. */
export const CONTACTO = 'https://alexalvarez.dev'
