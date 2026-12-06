// llms.txt (llmstxt.org): the site in one Markdown page, for the assistants
// that read a site on their users' behalf. No search engine ranks on it, and
// it costs nothing: it is written from the same collections and the same
// routes as the pages, so it can't list a page that doesn't exist.
import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { RUTAS } from '../lib/idioma'
import { capitulos } from '../lib/manual'
import { GITHUB, url } from '../lib/sitio'

export const GET: APIRoute = async ({ site }) => {
  const abs = (ruta: string) => new URL(url(ruta), site).href
  const en = RUTAS.en
  const es = RUTAS.es
  const porOrden = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order
  const tutorials = (await getCollection('tutorials')).sort(porOrden)
  const tutoriales = (await getCollection('tutoriales')).sort(porOrden)
  const manual = await capitulos()

  const texto = [
    '# OrchidLights',
    '',
    '> Free, open-source DMX lighting control software for Windows, macOS and Linux. A fork of QLC+ with a new interface that runs on any screen (computer, tablet, phone) with nothing to install on the phones, a 3D stage, an autopilot that changes looks on the bars of the music, and an AI assistant and MCP server.',
    '',
    '- Licence: Apache 2.0 (the packaged programs as a whole: GPL-3). No account or subscription needed.',
    '- Opens and saves QLC+ .qxw shows; uses the QLC+ engine, outputs (Art-Net, sACN, USB-to-DMX such as ENTTEC, MIDI, OSC, HID, OS2L) and its library of more than 1,700 fixtures. Not affiliated with or endorsed by the QLC+ project.',
    '- The interface is in Spanish, with English partly translated. The user manual is in Spanish; the tutorials are in English and Spanish.',
    '- The site is in Spanish at the root and in English under /en/.',
    '',
    '## Start here',
    '',
    `- [OrchidLights](${abs(en.inicio)}): what it is and who it is for`,
    `- [How it works](${abs(en.comoFunciona)}): the four steps, the screens, and questions answered`,
    `- [Download](${abs(en.descargas)}): installers for Windows, macOS (Apple Silicon) and Linux`,
    `- [DJ lighting](${abs(en.dj)}): the sound-to-light autopilot, and what it never does on its own`,
    `- [OrchidLights and QLC+](${abs(en.qlcplus)}): what is the same, what it adds, and when QLC+ is still the better choice`,
    `- [DMX address calculator](${abs(en.calculadora)}): DIP switches to address and back, and an address planner`,
    '',
    '## Tutorials',
    '',
    ...tutorials.map((t) => `- [${t.data.title}](${abs(`/en/tutorials/${t.id}/`)}): ${t.data.description}`),
    '',
    '## En español',
    '',
    `- [Inicio](${abs(es.inicio)})`,
    `- [Cómo funciona](${abs(es.comoFunciona)})`,
    `- [Descargas](${abs(es.descargas)})`,
    `- [Luces para DJ](${abs(es.dj)})`,
    `- [OrchidLights y QLC+](${abs(es.qlcplus)})`,
    `- [Calculadora de direcciones DMX](${abs(es.calculadora)})`,
    ...tutoriales.map((t) => `- [${t.data.title}](${abs(`/tutoriales/${t.id}/`)}): ${t.data.description}`),
    '',
    '## User manual (Spanish)',
    '',
    ...manual.map((c) => `- [${c.nombre}](${abs(`/manual/${c.id}/`)})${c.descripcion ? `: ${c.descripcion}` : ''}`),
    '',
    '## Optional',
    '',
    `- [Source code](${GITHUB}): the repository, with the API contract (docs/api/openapi.yaml) and AGENTS.md, the guide for agents that build and run shows`,
    `- [Releases](${GITHUB}/releases): every version and its files`,
    '',
  ].join('\n')

  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
