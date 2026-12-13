// What visitors do on each page, sent to the site's own Umami
// (components/Analitica.astro loads its tracker, which already counts page
// views, where the visit came from and how fast the page was). Everything
// here is anonymous and counts what happens on the page, never who does it:
// no cookies, nothing kept in the browser, and no text anyone types.
//
// The privacy page (content/legal/privacidad.md) and the site's README list
// what is measured: an event added here is added there too.

type Valor = string | number | boolean
type Datos = Record<string, Valor | undefined>

interface Umami {
  track: (nombre: string, datos?: Record<string, Valor>) => unknown
  identify: (datos: Record<string, Valor>) => unknown
}

declare global {
  interface Window {
    umami?: Umami
  }
}

/** The repository's path on GitHub, as in lib/sitio.ts, which reads
 *  process.env and so can't be imported into the browser. */
const REPO = '/AlexAlvarezAlmendros/OrchidLights'
const PATROCINIO = '/sponsors/AlexAlvarezAlmendros'
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

// ─── Sending ────────────────────────────────────────────────────────────────

// The tracker loads with defer and may arrive after this module, or never
// (a blocker): calls wait for it a little while and are dropped after that.
const pendientes: ((u: Umami) => void)[] = []
let espera: number | undefined

function conUmami(llamada: (u: Umami) => void) {
  if (pendientes.length < 100) pendientes.push(llamada)
  if (vacia() || espera !== undefined) return
  let intentos = 0
  espera = window.setInterval(() => {
    if (vacia() || ++intentos > 50) {
      window.clearInterval(espera)
      espera = undefined
    }
  }, 200)
}

function vacia(): boolean {
  const u = window.umami
  if (!u) return false
  for (const llamada of pendientes.splice(0)) {
    try {
      llamada(u)
    } catch {
      // Statistics never get in the visitor's way.
    }
  }
  return true
}

function limpia(datos: Datos): Record<string, Valor> {
  const fuera: Record<string, Valor> = {}
  for (const [clave, valor] of Object.entries(datos)) {
    if (valor === undefined || valor === '' || Number.isNaN(valor)) continue
    fuera[clave] = typeof valor === 'string' ? valor.slice(0, 200) : valor
  }
  return fuera
}

/** One event, with the page it happened on. */
function envia(nombre: string, datos: Datos = {}) {
  const evento = limpia({ ...datos, pagina: ruta(location.pathname) })
  conUmami((u) => u.track(nombre, evento))
}

// ─── Describing an element ──────────────────────────────────────────────────

/** A path inside the site without the base it is served under. */
function ruta(camino: string): string {
  return BASE && camino.startsWith(BASE) ? camino.slice(BASE.length) || '/' : camino
}

function textoDe(el: Element): string {
  const propio =
    el.getAttribute('aria-label') ||
    (el instanceof HTMLImageElement ? el.alt : '') ||
    (el instanceof HTMLElement ? el.innerText : el.textContent) ||
    el.querySelector('img')?.alt ||
    ''
  return propio.replace(/\s+/g, ' ').trim().slice(0, 80)
}

/** The part of the page an element belongs to, by the nearest landmark
 *  that has a name: a data-zona, the header, a card's or section's id… */
function zonaDe(el: Element): string {
  for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
    const zona = nombreDe(n)
    if (zona) return zona
  }
  return 'pagina'
}

function nombreDe(n: Element): string | undefined {
  if (n instanceof HTMLElement && n.dataset.zona) return n.dataset.zona
  if (n.matches('header[data-cabecera]')) return 'cabecera'
  if (n.matches('details.menu-movil')) return 'menu-movil'
  if (n.matches('nav.legal')) return 'pie-legal'
  if (n.matches('footer')) return 'pie'
  if (n.matches('nav.indice')) return 'indice'
  if (n.matches('nav.pasar')) return 'anterior-siguiente'
  if (n.matches('aside, nav.capitulos')) return 'lateral'
  if (n.id && n.matches('section, article, h2')) return n.id
  const titulo = n.matches('section') && n.getAttribute('aria-labelledby')
  if (titulo) return titulo.replace(/^titulo-/, '')
  if (n.matches('header.encabezado')) return 'encabezado'
  if (n.matches('.prosa')) return 'texto'
  if (n.matches('main')) return 'contenido'
  return undefined
}

function etiquetaDe(el: Element): string {
  const clase = el.classList[0]
  return clase ? `${el.tagName.toLowerCase()}.${clase}` : el.tagName.toLowerCase()
}

// ─── Clicks ─────────────────────────────────────────────────────────────────

function alPulsar(e: MouseEvent) {
  // A left click, or the wheel opening a link in another tab.
  if (e.button > 1 || !(e.target instanceof Element)) return
  const el = e.target
  const enlace = el.closest('a[href]')
  if (enlace instanceof HTMLAnchorElement) return enlaceSeguido(enlace)
  if (e.button !== 0) return
  const resumen = el.closest('summary')
  if (resumen) return desplegable(resumen)
  const boton = el.closest('button, [role="button"]')
  if (boton) return botonPulsado(boton)
  if (el.closest('input, select, textarea, label')) return
  sinAccion(el, e.timeStamp)
}

function enlaceSeguido(a: HTMLAnchorElement) {
  const comun = { zona: zonaDe(a), texto: textoDe(a) }
  if (a.protocol === 'mailto:') return envia('correo', comun)
  let destino: URL
  try {
    destino = new URL(a.href)
  } catch {
    return
  }
  if (destino.origin === location.origin) return interno(a, destino, comun)
  externo(a, destino, comun)
}

function interno(a: HTMLAnchorElement, destino: URL, comun: Datos) {
  const camino = ruta(destino.pathname)
  const hash = destino.hash.slice(1) || undefined
  const idioma = document.documentElement.lang
  if (a.lang && a.hreflang && a.lang !== idioma) {
    return envia('cambio-idioma', { ...comun, de: idioma, a: a.lang, destino: camino })
  }
  if (camino === ruta(location.pathname) && hash) return envia('ancla', { ...comun, seccion: hash })

  const archivo = camino.match(/\/([^/]+\.([a-z0-9]+))$/i)
  if (archivo) {
    const nombre = archivo[1]
    return envia(archivo[2].toLowerCase() === 'qxw' ? 'descarga-demo' : 'abre-archivo', { ...comun, archivo: nombre })
  }

  const datos = { ...comun, destino: camino + destino.hash }
  if (/^\/(descargas|en\/download)\/?$/.test(camino)) return envia('ir-a-descargas', { ...datos, sistema: hash })
  let m = camino.match(/^\/manual(?:\/([^/]+))?\/?$/)
  if (m) return envia('ir-al-manual', { ...datos, capitulo: m[1] ?? 'indice' })
  m = camino.match(/^\/(?:tutoriales|en\/tutorials)(?:\/([^/]+))?\/?$/)
  if (m) return envia('ir-a-tutorial', { ...datos, tutorial: m[1] ?? 'lista' })
  if (/^\/apoya\/?$/.test(camino)) return envia('ir-a-apoya', { ...datos, via: hash })
  m = camino.match(/^\/(?:herramientas|en\/tools)\/([^/]+)\/?$/)
  if (m) return envia('ir-a-herramienta', { ...datos, herramienta: m[1] })
  envia('navegacion', datos)
}

function externo(a: HTMLAnchorElement, destino: URL, comun: Datos) {
  const { hostname, pathname } = destino
  if (hostname === 'github.com') {
    if (pathname.includes('/releases/download/')) return descarga(a, destino, comun)
    if (pathname.startsWith(PATROCINIO)) return envia('apoyo-pago', { ...comun, via: 'github-sponsors' })
    if (pathname === REPO || pathname.startsWith(`${REPO}/`)) {
      const resto = pathname.slice(REPO.length)
      return envia('ir-a-github', {
        ...comun,
        seccion: resto.split('/')[1] || 'repositorio',
        destino: resto + destino.hash,
      })
    }
  }
  // The card around a payment link names what is paid for: donacion,
  // raspberry-pi…
  if (hostname === 'buy.stripe.com') return envia('apoyo-pago', { ...comun, via: comun.zona })
  envia('enlace-externo', {
    ...comun,
    dominio: hostname.replace(/^www\./, ''),
    destino: destino.origin + pathname,
  })
}

const SISTEMA_POR_EXTENSION: Record<string, string> = {
  deb: 'linux',
  rpm: 'linux',
  appimage: 'linux',
  exe: 'windows',
  msi: 'windows',
  dmg: 'macos',
}

function descarga(a: HTMLAnchorElement, destino: URL, comun: Datos) {
  // …/releases/download/<tag>/<file>
  const partes = destino.pathname.split('/')
  const archivo = decodeURIComponent(partes.at(-1) ?? '')
  const extension = archivo.split('.').at(-1)?.toLowerCase() ?? ''
  const arm = /(arm64|aarch64)/i.test(archivo)
  const x86 = /(amd64|x86_64|x64)/i.test(archivo)
  envia('descarga', {
    ...comun,
    archivo,
    // Descargas.astro names it as the downloads page does (deb, motor…).
    formato: a.dataset.descarga ?? (/^SHA256SUMS/i.test(archivo) ? 'sumas' : extension),
    sistema: SISTEMA_POR_EXTENSION[extension],
    arquitectura: arm ? 'arm64' : x86 ? 'x86_64' : undefined,
    version: partes.at(-2),
    principal: a.classList.contains('ol-btn--primary'),
  })
}

function desplegable(resumen: Element) {
  const detalles = resumen.parentElement
  if (!(detalles instanceof HTMLDetailsElement)) return
  // The click comes before the toggle: open now means it is closing.
  envia('desplegable', {
    accion: detalles.open ? 'cierra' : 'abre',
    texto: textoDe(resumen),
    zona: zonaDe(detalles),
  })
}

function botonPulsado(boton: Element) {
  const pulsado = boton.getAttribute('aria-pressed') === 'true'
  if (boton instanceof HTMLElement && boton.closest('[data-sala]')) {
    if (boton.dataset.look) return envia('demo-mesa', { accion: 'look', valor: boton.dataset.look })
    if (boton.hasAttribute('data-blackout')) {
      return envia('demo-mesa', { accion: 'blackout', valor: pulsado ? 'quita' : 'pone' })
    }
  }
  if (boton instanceof HTMLElement && boton.closest('[data-calculadora]') && boton.dataset.valor) {
    return envia('calculadora', {
      campo: 'interruptor',
      valor: Number(boton.dataset.valor),
      accion: pulsado ? 'apaga' : 'enciende',
    })
  }
  envia('boton', { texto: textoDe(boton), zona: zonaDe(boton) })
}

// Clicks on something that does nothing: a picture, a card, a heading. The
// first says what people expect to be a link; three in a row on the same
// spot, that they are getting frustrated.
const SIN_ACCION = 'img, video, picture, figure, canvas, .tarjeta, h1, h2, h3'
let anterior: { el: Element; cuando: number; veces: number } | undefined
let sinAccionEnviados = 0

function sinAccion(el: Element, cuando: number) {
  if (getSelection()?.toString()) return
  if (anterior && anterior.el === el && cuando - anterior.cuando < 700) {
    anterior.veces++
    anterior.cuando = cuando
  } else {
    anterior = { el, cuando, veces: 1 }
  }
  if (anterior.veces === 3) {
    envia('clics-repetidos', { elemento: etiquetaDe(el), texto: textoDe(el), zona: zonaDe(el) })
  }
  const objetivo = el.closest(SIN_ACCION)
  if (!objetivo || anterior.veces > 1 || sinAccionEnviados >= 10) return
  sinAccionEnviados++
  envia('clic-sin-accion', { elemento: etiquetaDe(objetivo), texto: textoDe(objetivo), zona: zonaDe(objetivo) })
}

// ─── Fields: the calculator and the demo desk ───────────────────────────────

function alCambiar(e: Event) {
  const campo = e.target
  if (!(campo instanceof HTMLInputElement)) return
  // Only the controls below are measured, and only numbers and switches:
  // the site has nowhere to type text, and if it ever does, it stays out.
  if (campo.closest('[data-sala]') && campo.hasAttribute('data-gm')) {
    return envia('demo-mesa', { accion: 'grand-master', valor: Number(campo.value) })
  }
  if (campo.closest('[data-calculadora]') && (campo.type === 'number' || campo.type === 'checkbox')) {
    envia('calculadora', {
      campo: Object.keys(campo.dataset)[0] ?? campo.name,
      valor: campo.type === 'checkbox' ? campo.checked : Number(campo.value),
    })
  }
}

// ─── Reading: scroll, sections seen, active time ────────────────────────────

const PROFUNDIDADES = [25, 50, 75, 100]
const alcanzadas = new Set<number>()

function midaScroll() {
  const alto = document.documentElement.scrollHeight
  // A page that hardly scrolls says nothing by being scrolled.
  if (alto < innerHeight * 1.3) return
  const visto = (scrollY + innerHeight) / alto
  for (const p of PROFUNDIDADES) {
    if (alcanzadas.has(p) || visto < (p === 100 ? 0.98 : p / 100)) continue
    alcanzadas.add(p)
    envia('scroll', { profundidad: p })
  }
}

/** A section counts as seen once half of it, or half the screen, has shown
 *  it for a second: scrolling past doesn't count. */
function observaSecciones() {
  if (!('IntersectionObserver' in window)) return
  const espera = new Map<Element, number>()
  const io = new IntersectionObserver(
    (entradas) => {
      for (const en of entradas) {
        const el = en.target
        const basta = Math.max(1, Math.min(en.boundingClientRect.height, innerHeight) * 0.5)
        const visible = en.isIntersecting && en.intersectionRect.height >= basta
        if (visible && !espera.has(el)) {
          espera.set(
            el,
            window.setTimeout(() => {
              io.unobserve(el)
              envia('seccion-vista', { seccion: nombreDe(el) ?? etiquetaDe(el) })
            }, 1000),
          )
        } else if (!visible && espera.has(el)) {
          window.clearTimeout(espera.get(el))
          espera.delete(el)
        }
      }
    },
    { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.75, 1] },
  )
  const secciones = document.querySelectorAll(
    'main section[id], main section[aria-labelledby], main article[id], main [data-zona], .prosa h2[id]',
  )
  for (const s of secciones) io.observe(s)
}

/** Seconds with the page in front and someone doing something on it in
 *  the last minute: reading, not a tab left open. */
const HITOS = [10, 30, 60, 120, 300, 600]

function cuentaTiempo() {
  let activo = 0
  let ultimaAccion = performance.now()
  const marca = () => {
    ultimaAccion = performance.now()
  }
  for (const tipo of ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart']) {
    addEventListener(tipo, marca, { passive: true, capture: true })
  }
  window.setInterval(() => {
    if (document.visibilityState !== 'visible' || performance.now() - ultimaAccion > 60_000) return
    activo++
    if (HITOS.includes(activo)) envia('tiempo-activo', { segundos: activo })
  }, 1000)
}

// ─── Copying, printing, errors ──────────────────────────────────────────────

function alCopiar() {
  const seleccion = getSelection()
  const texto = seleccion?.toString().trim() ?? ''
  if (!seleccion || !texto) return
  const nodo = seleccion.anchorNode
  const el = nodo instanceof Element ? nodo : nodo?.parentElement
  if (!el) return
  // A command from a code block is the site's own text and says which
  // step people follow; for prose, only how much.
  const codigo = el.closest('pre, code')
  envia(
    'copiar',
    codigo
      ? { tipo: 'codigo', codigo: texto.slice(0, 120), zona: zonaDe(el) }
      : { tipo: 'texto', caracteres: texto.length, zona: zonaDe(el) },
  )
}

let errores = 0

function alFallar(e: Event) {
  if (errores >= 5) return
  if (e instanceof ErrorEvent) {
    errores++
    const archivo = e.filename ? e.filename.split('/').at(-1) : ''
    return envia('error-js', { mensaje: e.message, fuente: archivo ? `${archivo}:${e.lineno}` : undefined })
  }
  // A picture, video or script that did not load.
  const el = e.target
  if (!(el instanceof HTMLElement)) return
  const recurso =
    (el as HTMLImageElement).currentSrc || el.getAttribute('src') || el.getAttribute('href') || ''
  errores++
  envia('recurso-fallido', { elemento: el.tagName.toLowerCase(), recurso: recurso.replace(location.origin, '') })
}

function alRechazar(e: PromiseRejectionEvent) {
  if (errores >= 5) return
  errores++
  const motivo = e.reason instanceof Error ? e.reason.message : String(e.reason)
  envia('error-js', { mensaje: motivo, fuente: 'promesa' })
}

function referente(): string {
  if (!document.referrer) return 'directo'
  try {
    const r = new URL(document.referrer)
    return r.origin === location.origin ? ruta(r.pathname) : r.hostname
  } catch {
    return 'desconocido'
  }
}

// ─── Start ──────────────────────────────────────────────────────────────────

export function arranca() {
  document.addEventListener('click', alPulsar, true)
  document.addEventListener('auxclick', alPulsar, true)
  document.addEventListener('change', alCambiar, true)
  document.addEventListener('copy', alCopiar)
  addEventListener('scroll', midaScroll, { passive: true })
  addEventListener('beforeprint', () => envia('imprimir'))
  addEventListener('error', alFallar, true)
  addEventListener('unhandledrejection', alRechazar)
  observaSecciones()
  cuentaTiempo()

  // The page that doesn't exist, and where the broken link was.
  if (document.querySelector('[data-error="404"]')) {
    envia('error-404', { ruta: location.pathname + location.search, referente: referente() })
  }

  // Three yes-or-no facts about the device, for the whole visit: whether
  // to design for touch, for the dark and for less movement.
  const pide = (consulta: string) => matchMedia(consulta).matches
  conUmami((u) =>
    u.identify({
      tactil: pide('(pointer: coarse)'),
      'tema-oscuro': pide('(prefers-color-scheme: dark)'),
      'menos-movimiento': pide('(prefers-reduced-motion: reduce)'),
    }),
  )
}
