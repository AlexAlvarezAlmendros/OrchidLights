/**
 * The rig at the top of the home page, drawn for real: moving heads hanging
 * from a truss, with beams that are cones of light through haze.
 *
 * Two canvases. The beams are WebGL: for every pixel, the ray from the eye is
 * intersected with each beam's cone and marched through it, adding the light
 * the haze scatters towards the eye (falling off with distance, stronger when
 * the beam points at you). The fixtures are a 2D canvas on top, sharp: base,
 * yoke turning in pan, head turning in tilt, the lens lit in the beam colour.
 *
 * The heads move through a cue list of positions with fades and a spread, the
 * way a programmer would build one, and the look, the grand master and
 * BLACKOUT come from the desk under the title.
 *
 * Without WebGL this returns null and the CSS beams stay.
 */

export interface Haces {
  cambia(cambio: { look?: string | null; negro?: boolean; gm?: number }): void
}

type Vec3 = [number, number, number]

const MAX = 6
const TAN_HAZ = Math.tan((4 * Math.PI) / 180)
const SUELO = -10 // metres below the truss
const RAD = Math.PI / 180

/* --- Shaders ---------------------------------------------------------------- */

const VERTICES = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAGMENTOS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define MAX ${MAX}

uniform vec2 uRes;
uniform float uEscala;
uniform float uS;
uniform float uAncho;
uniform float uSuelo;
uniform float uTiempo;
uniform float uTanA;
uniform float uDesvio;
uniform float uExpo;
uniform vec3 uOjo;
uniform int uN;
uniform vec3 uApice[MAX];
uniform vec3 uEje[MAX];
uniform vec3 uColor[MAX];
uniform sampler2D uNiebla;

vec3 rayo;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Henyey-Greenstein, relative to light seen side-on: haze scatters forwards,
// so a beam aimed at the eye glows more.
float fase(float mu) {
  const float g = 0.35;
  float d = (1.0 + g * g) / (1.0 + g * g - 2.0 * g * mu);
  return d * sqrt(d);
}

// Haze: two layers of a tiling noise texture drifting at different speeds and
// sizes. It is still air, so it is fixed in space: a sweeping beam reveals it.
float niebla(vec3 X) {
  vec2 p1 = vec2(X.x + X.z * 0.6, X.y - X.z * 0.25) * 0.11 + vec2(uTiempo * 0.008, uTiempo * 0.003);
  vec2 p2 = vec2(X.x - X.z * 0.4, X.y + X.z * 0.3) * 0.29 + vec2(-uTiempo * 0.012, uTiempo * 0.005);
  float n = texture2D(uNiebla, p1).r * 0.6 + texture2D(uNiebla, p2).r * 0.4;
  return 0.06 + 2.6 * n * n * n;
}

// Keep the part of the ray where dot(n, X) >= h.
void recorta(vec3 n, float h, inout float t0, inout float t1) {
  float nr = dot(n, rayo);
  float ne = dot(n, uOjo);
  if (abs(nr) < 1e-5) {
    if (ne < h) t1 = -1.0;
    return;
  }
  float t = (h - ne) / nr;
  if (nr > 0.0) t0 = max(t0, t);
  else t1 = min(t1, t);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) * uEscala;
  vec3 P = vec3((css.x - 0.5 * uAncho) / uS, -css.y / uS, 0.0);
  rayo = normalize(P - uOjo);
  float jit = hash(gl_FragCoord.xy);
  float c2 = 1.0 / (1.0 + uTanA * uTanA);

  float tSuelo = rayo.y < 0.0 ? (uSuelo - uOjo.y) / rayo.y : 1e4;
  vec3 F = uOjo + tSuelo * rayo;

  vec3 luz = vec3(0.0);
  for (int i = 0; i < MAX; i++) {
    if (i >= uN) break;
    vec3 col = uColor[i];
    if (col.r + col.g + col.b < 1e-4) continue;
    vec3 A = uApice[i];
    vec3 d = uEje[i];
    vec3 co = uOjo - A;
    float rd = dot(rayo, d);
    float cod = dot(co, d);
    float rco = dot(rayo, co);

    // The haze just outside the beam catches a little of its light.
    float den = max(1.0 - rd * rd, 1e-4);
    float sc = (rd * cod - rco) / den;
    float tc = max((cod - rd * rco) / den, uDesvio);
    float delta = length(co + sc * rayo - tc * d);
    float radio = tc * uTanA;
    float halo = exp(-delta * delta / (radio * radio * 7.0 + 0.04)) / (tc + 1.5);
    halo *= smoothstep(uSuelo, uSuelo + 3.0, A.y + tc * d.y) * step(0.0, sc);
    luz += col * halo * 0.012;

    // Where the beam lands on the floor.
    if (rayo.y < 0.0) {
      vec3 v = F - A;
      float ax = dot(v, d);
      if (ax > uDesvio) {
        float s = length(v - ax * d) / (ax * uTanA);
        float borde = 1.0 - smoothstep(0.85, 1.05, s);
        luz += col * borde * max(-d.y, 0.0) / (ax * ax) * 1.1;
      }
    }

    // The beam itself: where the ray is inside the cone, in front of the
    // lens and above the floor.
    float a = rd * rd - c2;
    float b = 2.0 * (rd * cod - c2 * rco);
    float k = cod * cod - c2 * dot(co, co);
    float disc = b * b - 4.0 * a * k;
    float t0 = 0.0;
    float t1 = 1e4;
    if (a < 0.0) {
      if (disc <= 0.0) continue;
      float q = sqrt(disc);
      float ta = (-b + q) / (2.0 * a);
      float tb = (-b - q) / (2.0 * a);
      t0 = min(ta, tb);
      t1 = max(ta, tb);
    } else if (disc > 0.0) {
      float q = sqrt(disc);
      if (rd > 0.0) t0 = (-b + q) / (2.0 * a);
      else t1 = (-b - q) / (2.0 * a);
    }
    t0 = max(t0, 0.0);
    recorta(d, dot(d, A) + uDesvio, t0, t1);
    recorta(vec3(0.0, 1.0, 0.0), uSuelo, t0, t1);
    if (t1 <= t0) continue;

    float dt = (t1 - t0) / 10.0;
    float acc = 0.0;
    for (int j = 0; j < 10; j++) {
      float t = t0 + (float(j) + jit) * dt;
      vec3 X = uOjo + t * rayo;
      vec3 v = X - A;
      float ax = dot(v, d);
      float l2 = dot(v, v);
      float s = sqrt(max(l2 - ax * ax, 0.0)) / (ax * uTanA);
      float perfil = (1.0 - smoothstep(0.9, 1.0, s)) * (0.7 + 0.3 * exp(-5.0 * s * s));
      float mu = -dot(v, rayo) * inversesqrt(l2);
      float bruma = niebla(X) * smoothstep(uSuelo, uSuelo + 2.5, X.y);
      // The first metre out of the lens burns: what the eye (or a camera)
      // sees right at the source is far past what it can take in.
      float quema = 1.0 + 3.0 * exp(-1.4 * (ax - uDesvio));
      acc += perfil * fase(mu) * bruma * quema * exp(-0.07 * sqrt(l2)) / (l2 + 0.6);
    }
    luz += col * acc * dt;
  }

  vec3 c = 1.0 - exp(-luz * uExpo);
  c = pow(c, vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.yx + 3.7) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`

/* --- Small helpers ----------------------------------------------------------- */

function mulberry32(semilla: number) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const suave = (t: number) => t * t * (3 - 2 * t)
const limita = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Tiling fractal value noise, the haze the beams light up. */
function texturaNiebla(lado = 256): Uint8Array {
  const azar = mulberry32(7)
  const suma = new Float32Array(lado * lado)
  let amplitud = 1
  for (const periodo of [3, 6, 12, 24, 48]) {
    const red = Float32Array.from({ length: periodo * periodo }, azar)
    for (let y = 0; y < lado; y++) {
      const fy = (y / lado) * periodo
      const iy = Math.floor(fy)
      const ty = suave(fy - iy)
      const y0 = (iy % periodo) * periodo
      const y1 = ((iy + 1) % periodo) * periodo
      for (let x = 0; x < lado; x++) {
        const fx = (x / lado) * periodo
        const ix = Math.floor(fx)
        const tx = suave(fx - ix)
        const x0 = ix % periodo
        const x1 = (ix + 1) % periodo
        const a = red[y0 + x0]
        const b = red[y0 + x1]
        const c = red[y1 + x0]
        const d = red[y1 + x1]
        suma[y * lado + x] += amplitud * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty)
      }
    }
    amplitud *= 0.55
  }
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (const v of suma) {
    min = Math.min(min, v)
    max = Math.max(max, v)
  }
  return Uint8Array.from(suma, (v) => Math.round(((v - min) / (max - min)) * 255))
}

/** A CSS colour to linear RGB, 0 to 1. */
function lineal(css: string): Vec3 {
  let hex = css.trim()
  if (!/^#[0-9a-f]{3,8}$/i.test(hex)) {
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx) return [0.5, 0.4, 1]
    ctx.fillStyle = hex
    hex = ctx.fillStyle
  }
  if (hex.length === 4) hex = `#${[...hex.slice(1)].map((c) => c + c).join('')}`
  const canal = (i: number) => (Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) || 0) / 255
  return [canal(0), canal(1), canal(2)].map((c) => c ** 2.2) as Vec3
}

const srgb = (c: Vec3, mezcla = 0) =>
  c.map((v) => Math.round(255 * (v + (1 - v) * mezcla) ** (1 / 2.2))).join(',')

/** Pan and tilt, in degrees, that aim a head along a direction. Pan stays in
 *  [0, 180) and tilt takes the sign, the way a fixture with half a turn of
 *  pan and a tilt either side of straight down reaches everything. */
function apunta(dx: number, dy: number, dz: number) {
  let tilt = Math.atan2(Math.hypot(dx, dz), -dy) / RAD
  let pan = Math.atan2(dx, dz) / RAD
  if (pan < 0) {
    pan += 180
    tilt = -tilt
  } else if (pan >= 180) {
    pan -= 180
    tilt = -tilt
  }
  return { pan, tilt }
}

function direccion(pan: number, tilt: number): Vec3 {
  const p = pan * RAD
  const t = tilt * RAD
  return [Math.sin(t) * Math.sin(p), -Math.cos(t), Math.sin(t) * Math.cos(p)]
}

/* --- The cue list ------------------------------------------------------------ */

interface Cabeza {
  x: number // css px from the left
  mx: number // metres from the centre
  orden: number // 0..n-1, for the spread
  color: 0 | 1
  pan: number
  tilt: number
  desde: { pan: number; tilt: number }
  luz: number
  rgb: Vec3
}

interface Contexto {
  ojo: Vec3
  mitad: number // half the width, in metres
  pivote: number // the tilt axis, metres below the truss (negative)
}

type Objetivo = (h: Cabeza, c: Contexto, t: number) => Vec3

interface Cue {
  fundido: number
  espera: number
  apunta: Objetivo
}

const haciaSuelo = (x: number, z: number): Vec3 => [x, SUELO, z]

/** Positions as a programmer would store them: where each head aims. */
const CUES: Cue[] = [
  // Fan out.
  { fundido: 2.6, espera: 2.2, apunta: (h) => haciaSuelo(h.mx * 1.95, 2.2) },
  // Cross: the left heads to the right and the other way round.
  { fundido: 2.6, espera: 1.8, apunta: (h) => haciaSuelo(-h.mx * 0.85, 1.6) },
  // All on one spot, centre stage.
  { fundido: 2.2, espera: 1.4, apunta: () => haciaSuelo(0, 3.2) },
  // A circle effect, each head a sixth of a turn behind the last.
  {
    fundido: 2.0,
    espera: 7.0,
    apunta: (h, c, t) => {
      const fase = (t / 3.2) * Math.PI * 2 + h.orden * (Math.PI / 3)
      const r = c.mitad * 0.32
      return haciaSuelo(h.mx * 0.45 + r * Math.cos(fase), 2.6 + r * Math.sin(fase))
    },
  },
  // Out towards the audience, onto the lip of the stage: the lenses face you.
  { fundido: 2.4, espera: 1.8, apunta: (h) => haciaSuelo(h.mx * 0.7, 9) },
  // Straight down, parallel.
  { fundido: 2.4, espera: 1.8, apunta: (h) => haciaSuelo(h.mx, 1.0) },
]
const ESCALONADO = 0.09 // seconds between one head and the next

function objetivo(cue: Cue, h: Cabeza, c: Contexto, t: number) {
  const [x, y, z] = cue.apunta(h, c, t)
  return apunta(x - h.mx, y - c.pivote, z)
}

/* --- The scene ----------------------------------------------------------------- */

export function montaHaces(sala: HTMLElement): Haces | null {
  const techo = sala.querySelector<HTMLElement>('.techo')
  if (!techo) return null

  const lienzo = document.createElement('canvas')
  lienzo.className = 'lienzo-haces'
  const gl = lienzo.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null

  const compila = (tipo: number, fuente: string) => {
    const s = gl.createShader(tipo)
    if (!s) return null
    gl.shaderSource(s, fuente)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('[haces]', gl.getShaderInfoLog(s))
      return null
    }
    return s
  }
  const vs = compila(gl.VERTEX_SHADER, VERTICES)
  const fs = compila(gl.FRAGMENT_SHADER, FRAGMENTOS)
  const programa = gl.createProgram()
  if (!vs || !fs || !programa) return null
  gl.attachShader(programa, vs)
  gl.attachShader(programa, fs)
  gl.linkProgram(programa)
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
    console.warn('[haces]', gl.getProgramInfoLog(programa))
    return null
  }
  gl.useProgram(programa)

  // One triangle that covers the screen.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(programa, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const textura = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, textura)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, texturaNiebla())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const u = (nombre: string) => gl.getUniformLocation(programa, nombre)
  const U = {
    res: u('uRes'),
    escala: u('uEscala'),
    s: u('uS'),
    ancho: u('uAncho'),
    suelo: u('uSuelo'),
    tiempo: u('uTiempo'),
    tanA: u('uTanA'),
    desvio: u('uDesvio'),
    expo: u('uExpo'),
    ojo: u('uOjo'),
    n: u('uN'),
    apice: u('uApice'),
    eje: u('uEje'),
    color: u('uColor'),
    niebla: u('uNiebla'),
  }
  gl.uniform1i(U.niebla, 0)

  const lienzo2d = document.createElement('canvas')
  lienzo2d.className = 'lienzo-aparatos'
  const ctx = lienzo2d.getContext('2d')
  if (!ctx) return null

  techo.append(lienzo, lienzo2d)
  sala.dataset.haces = 'webgl'

  /* -- Layout ------------------------------------------------------------------ */
  let W = 0
  let S = 100 // css px per metre
  let f = 1 // size of the fixtures
  let dpr = 1
  let cabezas: Cabeza[] = []
  const ctxEscena: Contexto = { ojo: [0, SUELO * 0.62, 16], mitad: 7, pivote: -1 }

  const medidas = () => ({
    cordonArriba: 26 * f,
    cordonAbajo: 46 * f,
    base: 52 * f,
    placa: 67 * f,
    pivote: 99 * f,
    radio: 14 * f,
    largo: 20 * f,
    lente: 10 * f,
    horquilla: 21 * f,
  })

  const coloca = () => {
    const anterior = cabezas
    W = sala.clientWidth
    const H = sala.clientHeight
    const movil = W < 640
    f = movil ? 0.62 : limita(W / 1440, 0.82, 1.1)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    // The floor sits near the bottom of the stage, where the desk covers it.
    const sueloPx = limita(H * 0.84, 300, 980)
    S = sueloPx / -SUELO
    ctxEscena.mitad = W / (2 * S)
    ctxEscena.pivote = -medidas().pivote / S

    const xs = movil ? [7, 38, 62, 93] : [7, 22, 38, 62, 78, 93]
    cabezas = xs.map((p, i) => {
      const x = (p / 100) * W
      const previa = anterior[i]
      return {
        x,
        mx: (x - W / 2) / S,
        orden: i,
        color: (i % 2) as 0 | 1,
        pan: previa?.pan ?? 90,
        tilt: previa?.tilt ?? 0,
        desde: previa?.desde ?? { pan: 90, tilt: 0 },
        luz: previa?.luz ?? 0,
        rgb: previa?.rgb ?? [0, 0, 0],
      }
    })

    // The beams are soft: half resolution is plenty, and a quarter of the work.
    const escala = W < 800 ? 0.6 : 0.5
    const alto = Math.min(H, sueloPx * 1.45)
    lienzo.width = Math.round(W * escala)
    lienzo.height = Math.round(alto * escala)
    lienzo.style.height = `${alto}px`

    const alto2d = Math.ceil(250 * f)
    lienzo2d.width = Math.round(W * dpr)
    lienzo2d.height = Math.round(alto2d * dpr)
    lienzo2d.style.height = `${alto2d}px`
    pide()
  }

  /* -- State from the desk ------------------------------------------------------- */
  let look: string | null = 'orquidea'
  let negro = false
  let gm = 1
  let colores: [Vec3, Vec3] = [lineal('#7c5cff'), lineal('#d24bff')]
  let primera = true

  // The look's colours are custom properties of the room the rig hangs in.
  const leeColores = () => {
    const estilo = getComputedStyle(sala)
    colores = [lineal(estilo.getPropertyValue('--haz-1')), lineal(estilo.getPropertyValue('--haz-2'))]
  }

  /* -- Movement -------------------------------------------------------------------- */
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)')
  let cue = 0
  let inicioCue = 0
  let reloj = 0
  let ultimo = 0

  const mueve = (t: number) => {
    if (quieto.matches) {
      for (const h of cabezas) Object.assign(h, objetivo(CUES[0], h, ctxEscena, 0))
      return
    }
    const actual = CUES[cue]
    const dentro = t - inicioCue
    if (dentro > actual.fundido + actual.espera + ESCALONADO * cabezas.length) {
      cue = (cue + 1) % CUES.length
      inicioCue = t
      for (const h of cabezas) h.desde = { pan: h.pan, tilt: h.tilt }
      return mueve(t)
    }
    for (const h of cabezas) {
      const p = suave(limita((dentro - h.orden * ESCALONADO) / actual.fundido, 0, 1))
      const meta = objetivo(actual, h, ctxEscena, t)
      h.pan = h.desde.pan + (meta.pan - h.desde.pan) * p
      h.tilt = h.desde.tilt + (meta.tilt - h.desde.tilt) * p
    }
  }

  // Start straight down and fade into the first position.
  const arranca = () => {
    for (const h of cabezas) {
      const recto = objetivo(CUES[CUES.length - 1], h, ctxEscena, 0)
      Object.assign(h, recto)
      h.desde = recto
    }
    cue = 0
    inicioCue = reloj
  }

  /** Dimmer and colour follow the desk, the dimmer at once (LED), the colour
   *  in a short fade. Says whether everything has arrived. */
  const ilumina = (t: number, dt: number) => {
    const n = cabezas.length
    const paso = Math.floor(t / 0.3) % n
    const kLuz = primera ? 1 : 1 - Math.exp(-dt / 0.05)
    const kColor = primera ? 1 : 1 - Math.exp(-dt / 0.25)
    let asentado = look !== 'persecucion'
    for (const h of cabezas) {
      let meta = negro || look === null ? 0 : gm
      if (look === 'persecucion' && h.orden !== paso) meta *= 0.03
      h.luz += (meta - h.luz) * kLuz
      const c = colores[h.color]
      h.rgb = h.rgb.map((v, i) => v + (c[i] - v) * kColor) as Vec3
      if (Math.abs(meta - h.luz) > 0.002 || h.rgb.some((v, i) => Math.abs(c[i] - v) > 0.002)) asentado = false
    }
    primera = false
    return asentado
  }

  /* -- Drawing ----------------------------------------------------------------------- */
  const apices = new Float32Array(MAX * 3)
  const ejes = new Float32Array(MAX * 3)
  const tintes = new Float32Array(MAX * 3)

  const pintaHaces = (t: number) => {
    const m = medidas()
    const desvio = m.lente / S / TAN_HAZ
    cabezas.forEach((h, i) => {
      const d = direccion(h.pan, h.tilt)
      // The lens, at the front of the head; the cone's apex sits behind it so
      // the beam leaves the lens as wide as the lens.
      const lente: Vec3 = [h.mx + (d[0] * m.largo) / S, -m.pivote / S + (d[1] * m.largo) / S, (d[2] * m.largo) / S]
      apices.set([lente[0] - d[0] * desvio, lente[1] - d[1] * desvio, lente[2] - d[2] * desvio], i * 3)
      ejes.set(d, i * 3)
      tintes.set(
        h.rgb.map((v) => v * h.luz),
        i * 3,
      )
    })
    gl.viewport(0, 0, lienzo.width, lienzo.height)
    gl.uniform2f(U.res, lienzo.width, lienzo.height)
    gl.uniform1f(U.escala, W / lienzo.width)
    gl.uniform1f(U.s, S)
    gl.uniform1f(U.ancho, W)
    gl.uniform1f(U.suelo, SUELO)
    gl.uniform1f(U.tiempo, quieto.matches ? 0 : t)
    gl.uniform1f(U.tanA, TAN_HAZ)
    gl.uniform1f(U.desvio, desvio)
    gl.uniform1f(U.expo, 30)
    gl.uniform3fv(U.ojo, ctxEscena.ojo)
    gl.uniform1i(U.n, cabezas.length)
    gl.uniform3fv(U.apice, apices)
    gl.uniform3fv(U.eje, ejes)
    gl.uniform3fv(U.color, tintes)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const pintaTruss = (m: ReturnType<typeof medidas>) => {
    // The lacing between the two chords.
    ctx.strokeStyle = '#2b2739'
    ctx.lineWidth = 1.6 * f
    ctx.beginPath()
    const paso = 18 * f
    for (let x = -paso; x < W + paso; x += paso) {
      ctx.moveTo(x, m.cordonArriba)
      ctx.lineTo(x + paso / 2, m.cordonAbajo)
      ctx.lineTo(x + paso, m.cordonArriba)
    }
    ctx.stroke()
    for (const y of [m.cordonArriba, m.cordonAbajo]) {
      const g = ctx.createLinearGradient(0, y - 2.6 * f, 0, y + 2.6 * f)
      g.addColorStop(0, '#565170')
      g.addColorStop(0.45, '#2a2639')
      g.addColorStop(1, '#0c0a11')
      ctx.fillStyle = g
      ctx.fillRect(0, y - 2.6 * f, W, 5.2 * f)
    }
    // Light spilling back onto the truss from each lit head.
    ctx.globalCompositeOperation = 'lighter'
    for (const h of cabezas) {
      if (h.luz < 0.02) continue
      const g = ctx.createRadialGradient(h.x, m.cordonAbajo, 0, h.x, m.cordonAbajo, 90 * f)
      g.addColorStop(0, `rgba(${srgb(h.rgb)},${0.22 * h.luz})`)
      g.addColorStop(1, `rgba(${srgb(h.rgb)},0)`)
      ctx.fillStyle = g
      ctx.fillRect(h.x - 90 * f, m.cordonArriba - 10 * f, 180 * f, 60 * f)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  const caja = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
  }

  const pintaCabeza = (h: Cabeza, m: ReturnType<typeof medidas>) => {
    const x = h.x
    const d = direccion(h.pan, h.tilt)
    const cp = Math.cos(h.pan * RAD)

    // Clamp and base, fixed to the truss.
    ctx.fillStyle = '#16131e'
    ctx.fillRect(x - 3 * f, m.cordonAbajo, 6 * f, m.base - m.cordonAbajo)
    const gb = ctx.createLinearGradient(0, m.base, 0, m.placa)
    gb.addColorStop(0, '#2e2a3d')
    gb.addColorStop(1, '#0f0d15')
    ctx.fillStyle = gb
    caja(x - 24 * f, m.base, 48 * f, m.placa - m.base, 4 * f)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = 'rgba(56,217,169,0.45)'
    ctx.fillRect(x + 8 * f, m.base + 4.5 * f, 9 * f, 4 * f)

    // The yoke turns with pan: seen from the front its arms close up as the
    // tilt axis turns towards you.
    const abierta = m.horquilla * cp
    const ancho = Math.abs(abierta) + 5 * f
    ctx.fillStyle = '#1b1826'
    caja(x - ancho, m.placa, ancho * 2, 6 * f, 3 * f)
    ctx.fill()
    // The arm nearer the eye is the one on the -axis side when pan is in (0, 180).
    const brazo = (lado: number, tono: string) => {
      ctx.fillStyle = tono
      caja(x + lado * abierta - 3.5 * f, m.placa + 2 * f, 7 * f, m.pivote - m.placa + 4 * f, 3.5 * f)
      ctx.fill()
    }
    brazo(1, '#110f17')

    // The head, a cylinder along the beam.
    const ux = d[0]
    const uy = -d[1]
    const dz = d[2]
    const largoPantalla = Math.hypot(ux, uy)
    const ex = largoPantalla > 1e-3 ? ux / largoPantalla : 0
    const ey = largoPantalla > 1e-3 ? uy / largoPantalla : 1
    const nx = -ey
    const ny = ex
    const fx = x + ux * m.largo
    const fy = m.pivote + uy * m.largo
    const bx = x - ux * m.largo
    const by = m.pivote - uy * m.largo
    const menor = Math.max(m.radio * Math.abs(dz), 0.6)
    const giro = Math.atan2(ey, ex)

    const gc = ctx.createLinearGradient(x + nx * m.radio, m.pivote + ny * m.radio, x - nx * m.radio, m.pivote - ny * m.radio)
    gc.addColorStop(0, '#0b0a10')
    gc.addColorStop(0.35, '#3b3650')
    gc.addColorStop(0.6, '#1d1a28')
    gc.addColorStop(1, '#09080d')
    const cuerpo = () => {
      ctx.fillStyle = gc
      ctx.beginPath()
      ctx.moveTo(bx + nx * m.radio, by + ny * m.radio)
      ctx.lineTo(fx + nx * m.radio, fy + ny * m.radio)
      ctx.lineTo(fx - nx * m.radio, fy - ny * m.radio)
      ctx.lineTo(bx - nx * m.radio, by - ny * m.radio)
      ctx.closePath()
      ctx.fill()
    }
    const cara = (cx: number, cy: number, tono: string | CanvasGradient) => {
      ctx.fillStyle = tono
      ctx.beginPath()
      ctx.ellipse(cx, cy, menor, m.radio, giro, 0, Math.PI * 2)
      ctx.fill()
    }

    if (dz >= 0) {
      cara(bx, by, gc)
      cuerpo()
      cara(fx, fy, '#141119')
      // The lens.
      const rl = 0.74
      if (h.luz > 0.01) {
        const gl2 = ctx.createRadialGradient(fx, fy, 0, fx, fy, m.radio * rl)
        gl2.addColorStop(0, `rgba(${srgb(h.rgb, 0.85)},${Math.min(1, 0.35 + h.luz)})`)
        gl2.addColorStop(0.55, `rgba(${srgb(h.rgb, 0.3)},${Math.min(1, 0.25 + h.luz)})`)
        gl2.addColorStop(1, `rgba(${srgb(h.rgb)},${0.5 * h.luz})`)
        ctx.fillStyle = '#07060a'
        ctx.beginPath()
        ctx.ellipse(fx, fy, menor * rl, m.radio * rl, giro, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = gl2
        ctx.fill()
      } else {
        ctx.fillStyle = '#07060a'
        ctx.beginPath()
        ctx.ellipse(fx, fy, menor * rl, m.radio * rl, giro, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.beginPath()
        ctx.ellipse(fx - nx * m.radio * 0.3, fy - ny * m.radio * 0.3, menor * 0.18, m.radio * 0.18, giro, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      cuerpo()
      cara(bx, by, '#100e16')
    }

    brazo(-1, '#24202f')
    ctx.fillStyle = '#2f2a3f'
    ctx.beginPath()
    ctx.arc(x - abierta, m.pivote, 4.5 * f, 0, Math.PI * 2)
    ctx.fill()

    // The glare of the lens, much stronger when it faces you.
    if (h.luz > 0.01 && dz > -0.2) {
      const frente = Math.max(dz, 0)
      const r = (16 + 70 * frente * frente) * f
      ctx.globalCompositeOperation = 'lighter'
      const gg = ctx.createRadialGradient(fx, fy, 0, fx, fy, r)
      gg.addColorStop(0, `rgba(${srgb(h.rgb, 0.7)},${h.luz * (0.3 + 0.7 * frente)})`)
      gg.addColorStop(0.3, `rgba(${srgb(h.rgb)},${h.luz * (0.12 + 0.3 * frente)})`)
      gg.addColorStop(1, `rgba(${srgb(h.rgb)},0)`)
      ctx.fillStyle = gg
      ctx.fillRect(fx - r, fy - r, r * 2, r * 2)
      if (frente > 0.6) {
        const raya = ((frente - 0.6) / 0.4) ** 2 * h.luz
        const gr = ctx.createLinearGradient(fx - 130 * f, 0, fx + 130 * f, 0)
        gr.addColorStop(0, `rgba(${srgb(h.rgb, 0.5)},0)`)
        gr.addColorStop(0.5, `rgba(${srgb(h.rgb, 0.5)},${0.45 * raya})`)
        gr.addColorStop(1, `rgba(${srgb(h.rgb, 0.5)},0)`)
        ctx.fillStyle = gr
        ctx.fillRect(fx - 130 * f, fy - 1.2 * f, 260 * f, 2.4 * f)
      }
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  const pintaAparatos = () => {
    const m = medidas()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, lienzo2d.height / dpr)
    pintaTruss(m)
    for (const h of cabezas) pintaCabeza(h, m)
  }

  /* -- The loop ----------------------------------------------------------------------- */
  let visible = true
  let pedido = 0
  const cuadro = (ahora: number) => {
    pedido = 0
    const dt = ultimo ? Math.min((ahora - ultimo) / 1000, 0.25) : 0
    ultimo = ahora
    reloj += dt
    mueve(reloj)
    const asentado = ilumina(reloj, dt)
    pintaHaces(reloj)
    pintaAparatos()
    // With reduced motion the heads stand still, so it only draws until the
    // light has settled after a change; otherwise every frame.
    if (visible && !(quieto.matches && asentado)) pide()
  }
  function pide() {
    if (!pedido) pedido = requestAnimationFrame(cuadro)
  }
  const despierta = () => {
    ultimo = 0
    pide()
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) despierta()
  }).observe(sala)
  new ResizeObserver(() => coloca()).observe(sala)
  quieto.addEventListener('change', despierta)

  lienzo.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    cancelAnimationFrame(pedido)
    lienzo.remove()
    lienzo2d.remove()
    delete sala.dataset.haces
  })

  coloca()
  arranca()

  return {
    cambia(cambio) {
      if ('look' in cambio) {
        look = cambio.look ?? null
        leeColores()
      }
      if (cambio.negro !== undefined) negro = cambio.negro
      if (cambio.gm !== undefined) gm = cambio.gm
      despierta()
    },
  }
}
