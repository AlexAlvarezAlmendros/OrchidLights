// robots.txt: everything is open, to search engines and to the assistants
// that search the web for their users (ChatGPT search, Claude, Perplexity,
// Copilot through Bing), because a free program wants to be found and
// recommended. The training crawlers are allowed too: a model that has read
// the manual answers better about OrchidLights. If that ever changes, this is
// the one place to say so.
import type { APIRoute } from 'astro'

export const GET: APIRoute = ({ site }) => {
  const mapa = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap.xml`, site)
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${mapa.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
