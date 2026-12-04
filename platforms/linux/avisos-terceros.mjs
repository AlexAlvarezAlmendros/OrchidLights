#!/usr/bin/env node
//
// The third-party notices of an OrchidLights bundle.
//
//   node platforms/linux/avisos-terceros.mjs --salida DIR
//        [--elf PATH]...    ELF files, or directories searched for them: the
//                           bundle being assembled
//        [--con LIB]...     system libraries a later bundler adds on its own
//                           (the desktop AppImage's GTK and WebKit): a soname,
//                           or a file or directory of the system
//        [--npm DIR]...     a pnpm project whose production dependencies ship
//        [--cargo FILE]...  a Cargo.toml whose normal dependencies ship
//        [--fuente URL]     where this build's own source code is (default:
//                           the GitHub tree of the commit being built)
//        [--deb DIR]        where the .deb installs DIR, when the notice is
//                           also copied on its own to /usr/share/doc
//
// Writes DIR/THIRD-PARTY-NOTICES.txt and DIR/third-party-licenses/.
//
// A bundle carries Qt, ICU, FFTW and the rest of what the daemon links, and
// every one of those licences asks for its text and its copyright to travel
// with the binary; some (Qt HTTP Server, FFTW) are GPL, which also asks for
// the source to be offered. Nothing here is written by hand: the list comes
// from the bundle itself, so a new dependency brings its notice along instead
// of waiting for someone to remember it.
//
// The system libraries are identified through dpkg, so this runs on the
// Debian or Ubuntu machine that assembles the bundle, which is where the
// libraries are copied from.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const ISSUES = 'https://github.com/AlexAlvarezAlmendros/OrchidLights/issues'
const GITHUB = 'https://github.com/AlexAlvarezAlmendros/OrchidLights'

function falla(mensaje) {
  console.error(`avisos-terceros: ${mensaje}`)
  process.exit(1)
}

function opciones(argv) {
  const o = { salida: null, fuente: null, deb: null, elf: [], con: [], npm: [], cargo: [] }
  for (let i = 0; i < argv.length; i += 2) {
    const [clave, valor] = [argv[i], argv[i + 1]]
    if (valor === undefined) falla(`a ${clave} le falta el valor`)
    if (clave === '--salida') o.salida = path.resolve(valor)
    else if (clave === '--fuente') o.fuente = valor
    else if (clave === '--deb') o.deb = valor
    else if (clave === '--elf') o.elf.push(path.resolve(valor))
    else if (clave === '--con') o.con.push(valor)
    else if (clave === '--npm') o.npm.push(path.resolve(valor))
    else if (clave === '--cargo') o.cargo.push(path.resolve(valor))
    else falla(`opción desconocida: ${clave}`)
  }
  if (!o.salida) falla('falta --salida DIR')
  return o
}

function corre(orden, argv, extra = {}) {
  const r = spawnSync(orden, argv, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, ...extra })
  if (r.error) return { ok: false, out: '', err: String(r.error.message) }
  return { ok: r.status === 0, out: r.stdout ?? '', err: r.stderr ?? '' }
}

const o = opciones(process.argv.slice(2))

// --- System libraries ---------------------------------------------------------

function esElf(fichero) {
  const fd = fs.openSync(fichero, 'r')
  const b = Buffer.alloc(4)
  const n = fs.readSync(fd, b, 0, 4, 0)
  fs.closeSync(fd)
  return n === 4 && b[0] === 0x7f && b.toString('latin1', 1, 4) === 'ELF'
}

function* elfs(ruta) {
  const st = fs.lstatSync(ruta)
  if (st.isSymbolicLink()) return
  if (st.isDirectory()) {
    for (const e of fs.readdirSync(ruta).sort()) yield* elfs(path.join(ruta, e))
  } else if (st.isFile() && esElf(ruta)) {
    yield ruta
  }
}

// What the dynamic linker knows: soname -> path, for this machine's own
// architecture, and the directories it looks in.
const nativa = { x64: 'x86-64', arm64: 'AArch64' }[process.arch]
const porSoname = new Map()
const dirsDeLibs = new Set()
for (const linea of corre('ldconfig', ['-p']).out.split('\n')) {
  const m = linea.match(/^\s+(\S+) \(([^)]*)\) => (\S+)$/)
  if (!m) continue
  if (nativa && !m[2].includes(nativa)) continue
  if (!porSoname.has(m[1])) porSoname.set(m[1], m[3])
  dirsDeLibs.add(path.dirname(m[3]))
}

const dentro = (p) => o.elf.some((r) => p === r || p.startsWith(r + path.sep))

// A library copied into the bundle is identified by the system file it was
// copied from: same name and same size. A file of ours, or one built
// elsewhere, matches nothing and is reported instead of being misattributed.
function origenEnSistema(fichero) {
  const nombre = path.basename(fichero)
  const tam = fs.statSync(fichero).size
  // Qt's plugins keep their kind's folder (platforms/, tls/) in both places.
  const tipo = path.basename(path.dirname(fichero))
  const opciones = [
    porSoname.get(nombre),
    ...[...dirsDeLibs].flatMap((d) => [path.join(d, nombre), path.join(d, 'qt6/plugins', tipo, nombre)]),
  ]
  for (const c of opciones) {
    if (c && fs.existsSync(c) && fs.statSync(c).size === tam) return c
  }
  return null
}

function dependencias(fichero) {
  const r = corre('ldd', [fichero])
  const libs = []
  for (const linea of r.out.split('\n')) {
    const m = linea.match(/=>\s+(\/\S+)\s+\(/) ?? linea.match(/^\s+(\/\S+)\s+\(/)
    if (m) libs.push(m[1])
    const falta = linea.match(/^\s+(\S+) => not found/)
    if (falta && porSoname.has(falta[1])) libs.push(porSoname.get(falta[1]))
  }
  return libs
}

// Three kinds of system file: the ones the bundle carries (copied in from
// the system), the ones only the later bundler adds (the desktop AppImage;
// the .deb leaves them to its dependencies), and the ones its programs link
// from the system they run on without carrying them. Telling them apart is
// the difference between a notice and a guess: the headless AppImage carries
// Qt and ICU, not the 160 packages its programs end up linking.
const llevadas = new Set()
const deAppImage = new Set()
const enlazadas = new Set()
const sinOrigen = []
const nuestros = new Set()
for (const raiz of o.elf) {
  if (!fs.existsSync(raiz)) falla(`no existe: ${raiz}`)
  for (const f of elfs(raiz)) {
    nuestros.add(f)
    for (const d of dependencias(f)) {
      if (!dentro(d)) enlazadas.add(fs.realpathSync(d))
    }
  }
}
for (const f of nuestros) {
  const origen = origenEnSistema(f)
  if (origen) llevadas.add(fs.realpathSync(origen))
  else sinOrigen.push(f)
}
for (const lib of o.con) {
  const raiz = lib.includes('/') ? lib : porSoname.get(lib)
  if (!raiz || !fs.existsSync(raiz)) {
    console.error(`avisos-terceros: AVISO: ${lib} no está instalada; sus avisos no se incluyen`)
    continue
  }
  for (const f of elfs(fs.realpathSync(raiz))) {
    deAppImage.add(fs.realpathSync(f))
    for (const d of dependencias(f)) enlazadas.add(fs.realpathSync(d))
  }
}
for (const f of llevadas) {
  deAppImage.delete(f)
  enlazadas.delete(f)
}
for (const f of deAppImage) enlazadas.delete(f)

// Which package owns each library. dpkg records one spelling of a path, and on
// a merged-/usr system the linker may report the other one.
function variantes(p) {
  const v = [p]
  if (p.startsWith('/usr/lib/')) v.push(p.slice(4))
  else if (p.startsWith('/lib/')) v.push(`/usr${p}`)
  return v
}
const dueno = new Map()
const todas = [...llevadas, ...deAppImage, ...enlazadas]
const rutas = [...new Set(todas.flatMap(variantes))]
for (let i = 0; i < rutas.length; i += 200) {
  for (const linea of corre('dpkg', ['-S', ...rutas.slice(i, i + 200)]).out.split('\n')) {
    if (!linea || linea.startsWith('diversion')) continue
    const corte = linea.lastIndexOf(': ')
    if (corte < 0) continue
    dueno.set(linea.slice(corte + 2), linea.slice(0, corte).split(', ')[0])
  }
}
const libsPorPaquete = new Map()
const tipoDePaquete = new Map()
const RANGO = { lleva: 0, appimage: 1, enlaza: 2 }
const sinPaquete = []
for (const lib of todas) {
  const paquete = variantes(lib).map((v) => dueno.get(v)).find(Boolean)
  if (!paquete) {
    sinPaquete.push(lib)
    continue
  }
  if (!libsPorPaquete.has(paquete)) libsPorPaquete.set(paquete, new Set())
  libsPorPaquete.get(paquete).add(path.basename(lib))
  // A package is what its most-carried file is.
  const tipo = llevadas.has(lib) ? 'lleva' : deAppImage.has(lib) ? 'appimage' : 'enlaza'
  const antes = tipoDePaquete.get(paquete)
  if (!antes || RANGO[tipo] < RANGO[antes]) tipoDePaquete.set(paquete, tipo)
}

const paquetes = []
if (libsPorPaquete.size > 0) {
  const formato = '${binary:Package}\\t${Package}\\t${Version}\\t${source:Package}\\t${source:Version}\\n'
  const r = corre('dpkg-query', ['-W', `-f=${formato}`, ...libsPorPaquete.keys()])
  for (const linea of r.out.split('\n')) {
    const [binario, nombre, version, fuente, versionFuente] = linea.split('\t')
    if (!binario) continue
    const clave = libsPorPaquete.has(binario) ? binario : nombre
    const libs = libsPorPaquete.get(clave)
    if (!libs) continue
    const copyright = `/usr/share/doc/${nombre}/copyright`
    const texto = fs.existsSync(copyright) ? fs.readFileSync(copyright, 'utf8') : null
    paquetes.push({
      nombre,
      version,
      fuente,
      versionFuente,
      libs: [...libs].sort(),
      texto,
      tipo: tipoDePaquete.get(clave),
    })
  }
}
paquetes.sort((a, b) => a.nombre.localeCompare(b.nombre))

// Every licence a Debian copyright file declares, the one for the package as
// a whole first. A source package often holds parts under different licences
// (util-linux is GPL as a whole and its libblkid is LGPL), so naming only the
// first would be wrong as often as right.
function licenciasDe(texto) {
  if (!texto) return 'unknown (no copyright file)'
  const todas = [...texto.matchAll(/^License:[ \t]*(\S.*)$/gm)].map((m) => m[1].trim())
  const principal = texto.match(/^Files:\s*\*\s*$[\s\S]*?^License:[ \t]*(\S.*)$/m)?.[1].trim()
  const distintas = [...new Set([principal, ...todas].filter(Boolean))]
  if (distintas.length === 0) return 'see its copyright file'
  const MAX = 6
  return distintas.length > MAX
    ? `${distintas.slice(0, MAX).join('; ')}; and ${distintas.length - MAX} more`
    : distintas.join('; ')
}

// The GPL components that decide how the programs are distributed, named on
// purpose rather than guessed from copyright files: Qt offers its HTTP Server
// module under the GPL or a commercial licence only, and FFTW is GPL-2+.
const GPL = [
  { paquete: /^libqt6httpserver/, nombre: 'Qt HTTP Server', licencia: 'GPL-3', quien: 'the daemon' },
  { paquete: /^libfftw3-double/, nombre: 'FFTW', licencia: 'GPL-2 or later', quien: 'the engine' },
].filter((g) => paquetes.some((p) => g.paquete.test(p.nombre)))

const distro = Object.fromEntries(
  (fs.existsSync('/etc/os-release') ? fs.readFileSync('/etc/os-release', 'utf8') : '')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^"|"$/g, '')]),
)
function dondeEstaElFuente(fuente, version) {
  if (distro.ID === 'ubuntu') return `https://launchpad.net/ubuntu/+source/${fuente}/${version}`
  if (distro.ID === 'debian') return `https://snapshot.debian.org/package/${fuente}/${version}/`
  return `apt-get source ${fuente}=${version}`
}

// --- JavaScript and Rust -----------------------------------------------------------

const ficherosDeLicencia = (dir) =>
  dir && fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((n) => /^(licen[cs]e|copying|notice|unlicense)([-._].*)?$/i.test(n))
        .filter((n) => fs.statSync(path.join(dir, n)).isFile())
        .sort()
        .map((n) => ({ nombre: n, texto: fs.readFileSync(path.join(dir, n), 'utf8') }))
    : []

function deNpm(dir) {
  const r = corre('pnpm', ['licenses', 'list', '--prod', '--json'], { cwd: dir })
  if (!r.ok) falla(`pnpm licenses list falló en ${dir} (¿pnpm install?): ${r.err.trim()}`)
  const lista = []
  for (const [licencia, entradas] of Object.entries(JSON.parse(r.out || '{}'))) {
    for (const e of entradas) {
      e.versions.forEach((version, i) => {
        lista.push({
          nombre: e.name,
          version,
          licencia,
          dir: e.paths?.[i] ?? e.paths?.[0],
          web: e.homepage,
          autores: e.author,
        })
      })
    }
  }
  return lista.sort((a, b) => a.nombre.localeCompare(b.nombre))
}

function deCargo(manifiesto) {
  const host = corre('rustc', ['-vV']).out.match(/^host: (\S+)$/m)?.[1]
  const r = corre('cargo', [
    'metadata',
    '--format-version',
    '1',
    '--locked',
    '--manifest-path',
    manifiesto,
    ...(host ? ['--filter-platform', host] : []),
  ])
  if (!r.ok) falla(`cargo metadata falló para ${manifiesto}: ${r.err.trim()}`)
  const m = JSON.parse(r.out)
  const porId = new Map(m.packages.map((p) => [p.id, p]))
  const nodos = new Map(m.resolve.nodes.map((n) => [n.id, n]))
  // Only what is compiled into the program: normal dependencies, followed
  // from the root, not the build scripts' and the tests'.
  const vistos = new Set()
  const pendientes = [m.resolve.root]
  while (pendientes.length > 0) {
    for (const d of nodos.get(pendientes.pop())?.deps ?? []) {
      if (!d.dep_kinds.some((k) => k.kind === null) || vistos.has(d.pkg)) continue
      vistos.add(d.pkg)
      pendientes.push(d.pkg)
    }
  }
  return [...vistos]
    .map((id) => porId.get(id))
    .filter(Boolean)
    .map((p) => ({
      nombre: p.name,
      version: p.version,
      licencia: p.license ?? 'see its licence file',
      dir: path.dirname(p.manifest_path),
      web: p.repository ?? p.homepage,
      autores: p.authors?.join(', '),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
}

const grupos = [
  ...o.npm.map((dir) => ({
    titulo: `JavaScript packages in ${path.relative(REPO, dir) || dir}/`,
    fichero: `npm-${path.basename(dir)}.txt`,
    lista: deNpm(dir),
  })),
  ...o.cargo.map((manifiesto) => ({
    titulo: `Rust crates in ${path.relative(REPO, path.dirname(manifiesto))}/`,
    fichero: `rust-${path.basename(path.dirname(path.dirname(manifiesto)))}.txt`,
    lista: deCargo(manifiesto),
  })),
]

// --- Writing ---------------------------------------------------------------------------

const fuentePropia =
  o.fuente ??
  (() => {
    const r = corre('git', ['-C', REPO, 'rev-parse', 'HEAD'])
    return r.ok ? `${GITHUB}/tree/${r.out.trim()}` : GITHUB
  })()

const LIC = path.join(o.salida, 'third-party-licenses')
fs.rmSync(LIC, { recursive: true, force: true })
fs.mkdirSync(path.join(LIC, 'debian'), { recursive: true })
fs.mkdirSync(path.join(LIC, 'common-licenses'), { recursive: true })

const comunes = new Set()
for (const p of paquetes) {
  if (!p.texto) continue
  fs.writeFileSync(path.join(LIC, 'debian', `${p.nombre}.txt`), p.texto)
  for (const m of p.texto.matchAll(/\/usr\/share\/common-licenses\/([A-Za-z0-9.+_-]+)/g)) {
    comunes.add(m[1].replace(/\.+$/, ''))
  }
}
// A few packages publish no licence file. For those the notice is the standard
// text of the licence they declare, with the authors their metadata names,
// and it says so: it is the best copy of their notice there is.
const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy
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
const BSD3 = `Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.`

function textoEstandar(p) {
  const opciones = p.licencia.split(/\s+OR\s+|\//).map((l) => l.replace(/[()]/g, '').trim())
  const autores = p.autores ? `Copyright (c) ${p.autores}\n\n` : ''
  const nota = `The package carries no licence file. Below is the licence it
declares (${p.licencia}), with the authors its metadata names.\n\n`
  for (const l of opciones) {
    if (l === 'MIT') return nota + autores + MIT
    if (l === 'BSD-3-Clause') return nota + autores + BSD3
    if (l === 'Apache-2.0' || l === 'MPL-2.0') {
      comunes.add(l)
      return `${nota}${autores}Licensed under the ${l === 'MPL-2.0' ? 'Mozilla Public License 2.0' : 'Apache License 2.0'}: its full text is in
third-party-licenses/common-licenses/${l}.`
    }
  }
  return `The package carries no licence file; its declared licence is ${p.licencia}.`
}

for (const g of grupos) {
  const partes = g.lista.map((p) => {
    const textos = ficherosDeLicencia(p.dir)
    const cabecera = `${'='.repeat(78)}\n${p.nombre} ${p.version} (${p.licencia})${p.web ? `\n${p.web}` : ''}\n${'='.repeat(78)}\n`
    if (textos.length === 0) return `${cabecera}\n${textoEstandar(p)}\n`
    return cabecera + textos.map((t) => `\n--- ${t.nombre}\n\n${t.texto.trim()}\n`).join('')
  })
  fs.writeFileSync(path.join(LIC, g.fichero), `${partes.join('\n')}\n`)
}

for (const nombre of [...comunes].sort()) {
  const origen = `/usr/share/common-licenses/${nombre}`
  if (fs.existsSync(origen)) fs.copyFileSync(origen, path.join(LIC, 'common-licenses', nombre))
}

// Plain paragraphs, wrapped the way the rest of the file is.
function parrafo(texto, ancho = 78) {
  const lineas = []
  let actual = ''
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    if (actual && actual.length + 1 + palabra.length > ancho) {
      lineas.push(actual)
      actual = palabra
    } else {
      actual = actual ? `${actual} ${palabra}` : palabra
    }
  }
  if (actual) lineas.push(actual)
  return `${lineas.join('\n')}\n`
}
const titulo = (t) => `\n${t}\n${'-'.repeat(t.length)}\n\n`
const llevados = paquetes.filter((p) => p.tipo !== 'enlaza')
const enlazados = paquetes.filter((p) => p.tipo === 'enlaza')
const hayAppImage = llevados.some((p) => p.tipo === 'appimage')
const entrada = (p) => `
${p.nombre} ${p.version}${p.tipo === 'appimage' ? ' (desktop AppImage only)' : ''}
  Licences:  ${licenciasDe(p.texto)}
  Libraries: ${p.libs.join(', ')}
  Source:    ${p.fuente} ${p.versionFuente}, ${dondeEstaElFuente(p.fuente, p.versionFuente)}
  Copyright: third-party-licenses/debian/${p.nombre}.txt
`

let txt = `OrchidLights: third-party notices\n${'='.repeat(33)}\n\n`
txt += parrafo(`OrchidLights is licensed under the Apache License, Version 2.0: see COPYING
  and NOTICE, next to this file. This package also carries software written by
  other people, and its programs link more from the system they run on. Both are
  listed below with their licences; the full text of every licence and every
  copyright statement is in the third-party-licenses directory next to this
  file${o.deb ? ` (the .deb installs it as ${o.deb}/third-party-licenses)` : ''}.`)
if (GPL.length > 0) {
  const nombres = GPL.map((g) => `${g.nombre} (${g.licencia}, linked by ${g.quien})`)
  txt += `\n${parrafo(`Some of these libraries are licensed under the GNU General Public License,
    among them ${nombres.join(' and ')}. The programs in this package are
    therefore distributed, as a whole, under the terms of the GNU General Public
    License, version 3 (third-party-licenses/common-licenses/GPL-3). The source
    code of OrchidLights itself stays under the Apache License 2.0, which is
    compatible with it.`)}`
}
txt += titulo('Source code')
txt += `The complete source code this package was built from is at:\n  ${fuentePropia}\n\n`
txt += parrafo(`The source code of every system library listed below is published by
  ${distro.NAME ?? 'the distribution'} at the address given with it. If any of it
  stops being available there, ask at ${ISSUES} and it will be provided at no
  charge, for at least three years after this package was last distributed.`)
txt += titulo(`Libraries carried in this package (${llevados.length})`)
if (hayAppImage) {
  txt += parrafo(`The ones marked "desktop AppImage only" are carried by the desktop
    AppImage; the .deb takes them from the packages it depends on.`)
}
txt += llevados.map(entrada).join('')
if (enlazados.length > 0) {
  txt += titulo(`Libraries linked from the system (${enlazados.length})`)
  txt += parrafo(`The programs in this package link these libraries${hayAppImage ? '' : ' too'},
    ${hayAppImage
      ? `which the .deb takes from the system it is installed on. The desktop
        AppImage carries most of them, each with its copyright file under
        usr/share/doc.`
      : 'which the package takes from the system it runs on instead of carrying them.'}`)
  txt += enlazados.map(entrada).join('')
}
txt += titulo('Code carried in the source tree')
txt += parrafo(`HIDAPI (plugins/hid/linux/hidapi.cpp), Copyright 2009 Alan Ott, Signal 11
  Software. Used under the original HIDAPI licence, one of the three its authors
  offer: "This software may be used by anyone for any reason so long as the
  copyright notice in the source files remains intact."`)
for (const g of grupos) {
  txt += titulo(`${g.titulo} (${g.lista.length})`)
  txt += `${g.lista.map((p) => `  ${p.nombre} ${p.version}: ${p.licencia}`).join('\n')}\n\n`
  txt += `Their licence texts: third-party-licenses/${g.fichero}\n`
}
fs.writeFileSync(path.join(o.salida, 'THIRD-PARTY-NOTICES.txt'), txt)

// What the person assembling the bundle should look at.
const resumen = [
  `avisos-terceros: ${llevados.length} paquetes llevados y ${enlazados.length} enlazados`,
  ...grupos.map((g) => `${g.lista.length} en ${g.fichero}`),
]
console.log(`${resumen.join(', ')} -> ${path.join(o.salida, 'THIRD-PARTY-NOTICES.txt')}`)
console.log(`avisos-terceros: GPL nombradas: ${GPL.map((g) => g.nombre).join(', ') || 'ninguna'}`)
if (sinPaquete.length > 0) {
  console.error(`avisos-terceros: AVISO: bibliotecas del sistema sin paquete conocido:\n  ${sinPaquete.join('\n  ')}`)
}
if (sinOrigen.length > 0) {
  // Ours, or built elsewhere: whoever assembles the bundle should recognise
  // every name here.
  console.log(`avisos-terceros: binarios propios, sin origen en el sistema:\n  ${sinOrigen.map((f) => path.basename(f)).join(' ')}`)
}
