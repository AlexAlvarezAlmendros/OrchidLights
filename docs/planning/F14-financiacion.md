# F14 — Financiación: las vías para que OrchidLights se pague

> Fecha: 2026-12-04. Estado: **documentos listos; altas y pagos pendientes**.
> Rama de partida: `integracion` @ `cc5c765e4`.
> Alcance: `SPONSORS.md`, `SUPPORT.md`, `.github/` (botón de patrocinio y
> plantillas de incidencias), el README, la página `/apoya/` de la web
> (`site/`, rama `apoya-web`) y, para la imagen de Raspberry Pi, CI y un
> servicio de entrega fuera del repositorio. **No se toca** nada de la mesa: ni
> `engine/`, ni `server/`, ni `web/`.

---

## 0. En una frase

F14 abre siete vías para que OrchidLights tenga ingresos sin dejar de ser
gratis: patrocinio en GitHub, donación con tarjeta, una imagen para Raspberry
Pi a 30 €, consultoría y formación, encargos de funciones, partners en hardware
y patrocinio de empresas.

Viene del análisis de cómo se financia QLC+ (2026-12-04). Lo que se copia de
QLC+ es la idea de fondo: **se cobra la comodidad y el tiempo, no el
software**. Su imagen para la Pi cuesta 20 € y su web dice «It is, and always
will be, free and open source». Lo que se corrige es su punto débil: allí la
imagen se entrega a mano por correo, y en el foro hay quejas de donantes sin
enlace desde 2018.

## 1. Principios

1. **La mesa entera es gratis.** Nada de la mesa se cierra tras un pago: ni
   funciones, ni temas, ni el asistente con la clave propia.
2. **Lo encargado es de todos.** Una función pagada entra en OrchidLights con
   licencia Apache 2.0, en la siguiente versión.
3. **El patrocinio no compra el ROADMAP.** Una empresa patrocinadora gana
   visibilidad, soporte y una conversación; no decide qué se hace.
4. **Sin publicidad ni telemetría**, ni en la mesa ni en la web.
5. **QLC+ va también en el botón.** El motor es suyo: `FUNDING.yml` lista a
   Massimo Callegari junto al autor de OrchidLights, y `SPONSORS.md` acaba
   pidiendo apoyo para QLC+.

## 2. Las vías y su estado

| Vía | Precio | Estado | Qué falta |
|---|---|---|---|
| Patrocinio en GitHub | 3, 10 o 25 $ al mes, o pago único | Texto listo | Alta en GitHub Sponsors (§3.1) |
| Donación con tarjeta | Libre | Texto listo | Cuenta de Stripe y enlace de pago (§3.2) |
| Imagen Raspberry Pi | 30 €, IVA incluido | **Por construir** | Todo §4 |
| Consultoría y formación | 60 € la hora; 240 € la media jornada; salas y shows a presupuesto | Texto listo | Reservas y cobro (§5) |
| Encargos de funciones | Presupuesto cerrado, 50 % al aceptar | Texto listo | Una plantilla de presupuesto (§6) |
| Partners en hardware | Una unidad de prueba | Texto listo | La lista de equipos probados y el primer contacto (§7) |
| Patrocinio de empresas | 25, 100 o 300 € al mes, más IVA | Texto listo | Un dossier de una página (§8) |

Los precios que no dio el usuario son una propuesta: 60 € la hora sale de los
90 AUD (unos 55 €) que cobra la consultoría de QLC+; la media jornada es esa
hora por cuatro. Cambiarlos es cambiar `SPONSORS.md` y la página `/apoya/`.

## 3. Lo que solo puede hacer el autor

Nada de esto se hace desde el código.

### 3.1 GitHub Sponsors

- [x] Darse de alta en <https://github.com/sponsors> con la cuenta
      `AlexAlvarezAlmendros`. España está entre los países que pueden cobrar.
      GitHub pide la autenticación en dos pasos, una cuenta de Stripe Connect
      para los pagos y el formulario fiscal W-8BEN.
- [ ] Niveles mensuales de 3, 10 y 25 $, y pagos únicos de importe libre.
- [ ] Texto del perfil, para pegar:

  > Desarrollo OrchidLights, una mesa de luces DMX gratuita y de código
  > abierto que se maneja desde el navegador, el móvil o la tableta. Lo uso
  > para iluminar conciertos, sesiones de DJ y bodas. Con tu patrocinio compro
  > equipo para probarlo y dedico más horas a que funcione en directo sin
  > sorpresas.

- [x] Con el alta aprobada, poner
      `https://github.com/sponsors/AlexAlvarezAlmendros` en
      `PAGOS.githubSponsors`, en `site/src/lib/sitio.ts` (rama `apoya-web`):
      mientras vale `null`, la página `/apoya/` dice «Muy pronto».

Hasta que el alta esté aprobada, el enlace de `FUNDING.yml` y de
`SPONSORS.md` a `github.com/sponsors/AlexAlvarezAlmendros` no lleva a ningún
sitio. **No fusionar F14 en `main` antes.** Publicado el 2026-12-04, todavía
sin niveles y con la descripción por defecto de GitHub.

### 3.2 Stripe

- [x] Abrir la cuenta y verificarla como persona física o autónomo.
- [x] **Donación:** un enlace de pago con «el cliente elige el importe»,
      sugerido 10 € y mínimo 3 €. Stripe solo admite el importe libre en pagos
      únicos; la donación mensual va por GitHub Sponsors.
- [x] Poner el enlace real en tres sitios: en lugar de
      `https://buy.stripe.com/PENDIENTE`, al final de `SPONSORS.md`; en
      `PAGOS.donacion`, en `site/src/lib/sitio.ts` (rama `apoya-web`); y en
      `custom:`, en `.github/FUNDING.yml`.
- [ ] **Imagen para la Pi:** un producto de 30 € con su enlace de pago, cuando
      §4 esté hecho.
- [ ] **Sesión remota:** un producto de 60 €, cuando §5 esté hecho.

### 3.3 Impuestos y avisos legales — con un gestor, antes del primer cobro

- [ ] **Alta.** Cobrar de forma habitual (servicios, la imagen, patrocinios
      con algo a cambio) es una actividad económica: alta en Hacienda y, en
      general, como autónomo.
- [ ] **Donaciones.** Una donación de un particular sin nada a cambio puede
      tributar en el Impuesto sobre Sucesiones y Donaciones, no en el IRPF.
      Preguntar cómo tratar GitHub Sponsors y Stripe.
- [ ] **IVA.** La imagen es un servicio prestado por vía electrónica. A
      consumidores de otros países de la UE, por debajo de 10.000 € al año se
      aplica el IVA español; por encima, el del país del comprador, por la
      ventanilla única (OSS). Stripe Tax puede calcularlo.
- [x] **Aviso legal** (2026-12-04, rama `apoya-web`). Al ofrecer servicios
      de pago, la web entra en el artículo 10 de la LSSI: nombre, NIF,
      domicilio y correo del titular, y si los precios llevan IVA. Los datos
      son los mismos que publica InmoCapt; el correo es por ahora
      `contacto@inmocapt.com`, hasta que OrchidLights tenga uno propio.
- [x] **Privacidad de los pagos** (2026-12-04, rama `apoya-web`): qué datos
      llegan por Stripe, GitHub Sponsors y el correo, para qué, con qué base
      legal, cuánto tiempo, quién más los trata, los derechos y la AEPD.
- [ ] **Privacidad de la entrega.** El servicio que entrega la imagen (§4.5)
      trata el identificador del pago y, si se recupera el enlace, el correo:
      añadirlo a la política cuando exista.
- [ ] **Condiciones de venta**, antes de vender la imagen o la sesión de
      consultoría: qué se compra, cómo se entrega, el derecho de desistimiento
      de catorce días y cuándo se pierde (un contenido digital que se descarga
      al momento, con el consentimiento expreso de quien compra), y cómo
      reclamar.

### 3.4 Dónde se aloja la web

Las condiciones de GitHub Pages no admiten un sitio «dirigido principalmente a
facilitar transacciones comerciales». La web de OrchidLights es la de un
proyecto libre con una página de apoyo, y los pagos se hacen en Stripe y en
GitHub, así que cabe. Si la parte de pago crece —una tienda, cuentas de
cliente—, la web se muda a un alojamiento propio.

## 4. La imagen para Raspberry Pi

Una imagen de sistema para grabar en una microSD, con OrchidLights instalado
como servicio, para Raspberry Pi 4 y 5. Al encender la placa, la mesa está en
la red y se maneja desde cualquier navegador; no hace falta pantalla.

Encaja mejor en OrchidLights que en QLC+: allí la Pi necesita pantalla o una
web que solo hace de mando a distancia; aquí el daemon y la interfaz web son
la mesa entera.

- [ ] **P1 — Compilar para arm64 en CI.** Un trabajo en el runner
      `ubuntu-24.04-arm` (gratuito en repositorios públicos) que produzca el
      `.deb` del daemon, los plugins, la librería y la interfaz web, sin la
      carcasa Tauri. Smoke: `api-smoke.sh` y `spec-smoke.sh` sobre ese build.
- [ ] **P2 — Elegir la base.** Decisión abierta:

  | Base | A favor | En contra |
  |---|---|---|
  | Ubuntu Server 24.04 para Raspberry Pi | El mismo Qt 6.4.2 que el CI: el `.deb` de P1 se instala tal cual | Imagen más grande; menos ajustes propios de la Pi |
  | Raspberry Pi OS Lite (Debian 13) | La oficial; la que conoce quien tiene una Pi; es la que usa QLC+ | Otro Qt (6.8): compilar en un contenedor Debian y comprobar el API de `QHttpServer` |

  Recomendado: empezar por Ubuntu Server, que no añade una plataforma de
  compilación, y medir el arranque y la latencia en una Pi 4.
- [ ] **P3 — Generar la imagen en CI**, reproducible, con `rpi-image-gen` o
      `pi-gen` si la base es Raspberry Pi OS, o con la imagen oficial de
      Ubuntu y `cloud-init` si es Ubuntu:
  - el daemon como servicio de systemd, arrancado con `--listen-all`;
  - nombre `orchidlights.local` por mDNS;
  - la carpeta de proyectos en una partición que sobreviva a un apagón
    —desenchufar es la forma normal de apagar en una sala—, con el sistema en
    solo lectura si la medida lo justifica;
  - sin escritorio y sin SSH abierto por defecto.
- [ ] **P4 — Emparejar sin pantalla.** Decisión abierta: el primer
      dispositivo tiene que conseguir una llave sin teclado ni monitor en la
      Pi.
  - *a)* En el primer arranque, durante diez minutos, el primer navegador que
    entra se empareja con rol de diseño. Simple; vale si la red es la de la
    sala.
  - *b)* El primer arranque escribe la URL de emparejamiento en la partición
    de arranque, que se lee desde cualquier ordenador.
  - *c)* La Pi crea su propia red wifi la primera vez, como un router nuevo.

  Recomendado: *a)*, con *c)* como modo para salas sin red.
- [ ] **P5 — Venta y entrega automática**, en un servicio pequeño fuera del
      repositorio: un Worker de Cloudflare, en la misma cuenta que el
      almacenamiento (el plan gratuito de Vercel no admite uso comercial).
      Funciona así:
  1. El enlace de pago de Stripe, al terminar, redirige a
     `…/imagen?session_id={CHECKOUT_SESSION_ID}`.
  2. El Worker pregunta a Stripe, con una clave restringida de solo lectura
     de Checkout Sessions, si esa sesión está pagada y es de la imagen, y
     responde con un enlace firmado de una hora a la última imagen.
  3. La imagen vive en un almacenamiento sin coste de salida (Cloudflare R2):
     una imagen pesa cerca de un gigabyte y se descarga muchas veces.
  4. La misma dirección sirve siempre la última imagen: las actualizaciones
     son gratis sin hacer nada más.
  5. Después: recuperar el enlace escribiendo el correo de la compra.
- [ ] **P6 — Probarla en un bolo** con el rig de la P62 o el de la casa antes
      de ponerla a la venta, y una página del manual: grabar la tarjeta,
      conectar la interfaz y emparejar el primer móvil.
- [ ] **P7 — Ponerla a la venta**: quitar «en preparación» de `SPONSORS.md`,
      poner el enlace de pago en `PAGOS.imagenPi` (la página cambia sola el
      aviso por el botón) y quitar de Descargas la frase de «en preparación».

## 5. Consultoría y formación

- [ ] Reservas: un calendario de citas (Cal.com o el de Google Calendar) con
      el cobro de la sesión de 60 € por Stripe al reservar.
- [ ] Un guion de formación de media jornada a partir del manual y los
      tutoriales: patch, escenas, consola, directo con el móvil.

## 6. Encargos de funciones

- [ ] Una plantilla de presupuesto: qué se hace, qué queda fuera, plazo,
      precio, pago 50/50, y que el resultado entra en OrchidLights con
      licencia Apache 2.0.
- El punto de entrada ya está: la plantilla de incidencias enlaza «Encargar una
  función» a `SPONSORS.md`, y de ahí al contacto.

## 7. Partners en hardware

- [ ] Una página «Equipos probados» en el manual: equipo, versión de
      OrchidLights, fecha y qué se probó. Es lo que se le enseña a un
      fabricante.
- [ ] Primeros contactos, por cuánto lo usa la gente que ilumina bolos y
      bodas: interfaces DMX USB (ENTTEC, DMXking, Eurolite), y los
      distribuidores de las marcas del rig habitual (Thomann por Varytec y
      Stairville; Adam Hall por Cameo).
- ENTTEC ya patrocina QLC+ y Steinigke (Eurolite) le ha enviado equipo: el
  mensaje es «el mismo motor, en el móvil».

## 8. Patrocinio de empresas

- [ ] Un dossier de una página: qué es OrchidLights, los tres niveles y un
      caso de uso con fotos.
- [ ] Primeros candidatos: las productoras y salas con las que ya se trabaja.
- Las cuotas se facturan mensual o anualmente; GitHub Sponsors vale también
  para la empresa que ya paga por ahí (con un 6 % de comisión desde una
  cuenta de organización).

## 9. Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| 1 | Cualquiera puede redistribuir la imagen: la licencia lo permite | Aceptado, como en QLC+. Lo que se vende es la imagen al día y probada, no la exclusiva |
| 2 | Los servicios se comen el tiempo de desarrollo | Precio por hora que lo compense; encargos solo con presupuesto cerrado |
| 3 | Vender la imagen de la Pi compite con la principal fuente de ingresos de QLC+, con su motor | `FUNDING.yml` y `SPONSORS.md` piden apoyo para QLC+; nunca se presenta como «QLC+ más barato» |
| 4 | Cobrar sin estar de alta | §3.3 antes del primer cobro |
| 5 | Patrocinios que esperan funciones | El principio 3, escrito en `SPONSORS.md` |
| 6 | Esperar ingresos de patrocinio pronto | QLC+, con más de diez años y una comunidad grande, tiene 20 patrocinadores en GitHub. El primer ingreso vendrá de servicios y de la imagen |
