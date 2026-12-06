import { cpSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import { enlacesDelManual } from './src/lib/enlaces.mjs'
import { mapaDelSitio } from './src/lib/mapa-del-sitio.mjs'

const aqui = dirname(fileURLToPath(import.meta.url))
const repo = join(aqui, '..')

// Vercel serves the site at the root of www.orchidlights.org. SITE_URL and
// BASE_PATH move it elsewhere, for instance under a folder (BASE_PATH=/web);
// an empty BASE_PATH also means the root.
const site = process.env.SITE_URL || 'https://www.orchidlights.org'
const base = process.env.BASE_PATH || '/'
// The branch the "on GitHub" links point at. RAMA wins: a release build runs
// with GITHUB_REF_NAME set to the tag, but its links belong on main.
const rama = process.env.RAMA || process.env.GITHUB_REF_NAME || 'main'

/**
 * The manual's pictures, its demo show and the logo live in the repository
 * once. The site copies them into public/ when it starts, so a new screenshot
 * in docs/manual reaches the site without anyone touching site/.
 */
function materialDelRepo() {
  const copias = [
    ['docs/manual/img', 'public/manual/img'],
    ['docs/manual/sala-orquidea.qxw', 'public/manual/sala-orquidea.qxw'],
    ['resources/icons/svg/orchidlights.svg', 'public/orchidlights.svg'],
    // The desktop app's icon, as the site's raster logo (structured data,
    // search results) and the icon a phone keeps on its home screen.
    ['desktop/src-tauri/icons/icon.png', 'public/logo.png'],
    ['desktop/src-tauri/icons/128x128@2x.png', 'public/apple-touch-icon.png'],
  ]
  return {
    name: 'orchidlights:material-del-repo',
    hooks: {
      'astro:config:setup': ({ logger }) => {
        for (const [desde, hasta] of copias) {
          const destino = join(aqui, hasta)
          mkdirSync(dirname(destino), { recursive: true })
          cpSync(join(repo, desde), destino, { recursive: true, force: true })
        }
        logger.info('capturas del manual, show de demostración y logos copiados a public/')
      },
    },
  }
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  // Compression drops the line break between a word and the inline element on
  // the next line ("normalmente<em>"), gluing them together. The pages are
  // small; readable text matters more than the bytes.
  compressHTML: false,
  integrations: [materialDelRepo(), mapaDelSitio()],
  markdown: {
    remarkPlugins: [enlacesDelManual({ base, repo: 'AlexAlvarezAlmendros/OrchidLights', rama })],
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
  },
  vite: {
    // The manual is read from ../docs, outside the site's root.
    server: { fs: { allow: [repo] } },
  },
})
