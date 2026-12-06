// The licences of what the site serves and did not write: the three typefaces
// (SIL OFL 1.1, which asks for its text and the copyright to travel with the
// font) and Feather's GitHub icon (MIT). Read from the font packages at build
// time, so a new version brings its own notice instead of a stale copy.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)

const FUENTES = [
  { nombre: 'Inter', paquete: '@fontsource-variable/inter' },
  { nombre: 'JetBrains Mono', paquete: '@fontsource-variable/jetbrains-mono' },
  { nombre: 'Meie Script', paquete: '@fontsource/meie-script' },
]

// Feather is not a dependency: one icon's path was copied into Icono.astro.
// Its licence, verbatim from github.com/feathericons/feather.
const FEATHER = `The MIT License (MIT)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`

const raya = '='.repeat(78)

function licenciaDe(paquete: string): { version: string; texto: string } {
  const manifiesto = require.resolve(`${paquete}/package.json`)
  const { version } = JSON.parse(readFileSync(manifiesto, 'utf8'))
  const texto = readFileSync(join(dirname(manifiesto), 'LICENSE'), 'utf8').trim()
  return { version, texto }
}

export function GET() {
  const partes = [
    `OrchidLights: licencias de las fuentes y los iconos de este sitio

Los textos, las capturas y el código del sitio se publican con la licencia
Apache 2.0, como el resto de OrchidLights. Lo que sigue es de otros autores y
viaja con sus licencias.`,
    ...FUENTES.map(({ nombre, paquete }) => {
      const { version, texto } = licenciaDe(paquete)
      return `${raya}\n${nombre} (${paquete} ${version})\n${raya}\n\n${texto}`
    }),
    `${raya}\nIcono de GitHub, de Feather (https://github.com/feathericons/feather)\n${raya}\n\n${FEATHER}`,
  ]
  return new Response(`${partes.join('\n\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
