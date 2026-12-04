// Rewrites the links and pictures of the manual and the tutorials so the same
// Markdown reads right on GitHub and on the site.
//
// The manual lives in docs/manual and is written for GitHub: chapters link to
// each other as `03-patch.md`, pictures are `img/x.png`, and a few links point
// at files elsewhere in the repository. The site renders those very files, so
// it is the one that adapts, never the manual.
import { posix } from 'node:path'
import { visit, SKIP } from 'unist-util-visit'

const GITHUB = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/(blob|raw|tree)\/(?:main|integracion)\//

/**
 * @param {{ base: string, repo: string, rama: string }} options
 *   base: the site's base path ('/', or a folder such as '/web')
 *   repo: 'owner/name' on GitHub
 *   rama: the branch the site was built from, for links into the repository
 */
export function enlacesDelManual({ base, repo, rama }) {
  const raiz = base.replace(/\/$/, '')

  const imagen = (url) => {
    if (/^img\//.test(url)) return `${raiz}/manual/${url}`
    return url
  }

  const enlace = (url) => {
    if (!url) return url
    // Repository links written against a branch follow the branch the site
    // was built from, so a site built from main never links into a branch that
    // may be gone.
    const gh = url.match(GITHUB)
    if (gh && gh[1] === repo) return url.replace(GITHUB, `https://github.com/${repo}/$2/${rama}/`)
    if (/^[a-z]+:/i.test(url) || url.startsWith('#') || url.startsWith('//')) return url
    // Pages of the site, written as absolute paths.
    if (url.startsWith('/')) return url.startsWith(`${raiz}/`) ? url : `${raiz}${url}`

    const [ruta, ancla = ''] = url.split('#')
    const hash = ancla ? `#${ancla}` : ''
    const capitulo = ruta.match(/^(?:\.\/)?(\d\d-[a-z0-9-]+)\.md$/)
    if (capitulo) return `${raiz}/manual/${capitulo[1]}/${hash}`
    if (/^(?:\.\/)?README\.md$/.test(ruta)) return `${raiz}/manual/${hash}`
    if (/^img\//.test(ruta)) return imagen(ruta)
    // The demo show is served by the site itself: one click downloads it.
    if (ruta === 'sala-orquidea.qxw') return `${raiz}/manual/sala-orquidea.qxw`

    // Anything else is a file in the repository, relative to docs/manual.
    const enRepo = posix.normalize(posix.join('docs/manual', ruta))
    const tipo = ruta.endsWith('/') ? 'tree' : 'blob'
    return `https://github.com/${repo}/${tipo}/${rama}/${enRepo}${hash}`
  }

  // The chapters open and close with a line of arrows (« ← Índice · Patch → »).
  // The site draws its own navigation, so those lines go.
  const esNavegacion = (node) =>
    node.type === 'paragraph' &&
    node.children.some((c) => c.type === 'link') &&
    node.children.every(
      (c) => c.type === 'link' || (c.type === 'text' && /^[\s·|]*$/.test(c.value)),
    ) &&
    node.children.some((c) => c.type === 'link' && /[←→]/.test(textoDe(c)))

  return () => (tree) => {
    visit(tree, (node, index, parent) => {
      // The page draws the title; the chapter's own H1 would say it twice.
      if (parent && (esNavegacion(node) || (node.type === 'heading' && node.depth === 1))) {
        parent.children.splice(index, 1)
        return [SKIP, index]
      }
      if (node.type === 'image') node.url = imagen(node.url)
      else if (node.type === 'link' || node.type === 'definition') node.url = enlace(node.url)
      else if (node.type === 'html') {
        node.value = node.value.replace(/\b(src|href)="([^"]+)"/g, (_, attr, url) =>
          `${attr}="${attr === 'src' ? imagen(url) : enlace(url)}"`,
        )
      }
    })
  }
}

function textoDe(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value
  return (node.children ?? []).map(textoDe).join('')
}
