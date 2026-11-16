# Cómo se sacan las capturas del manual

Las imágenes de `docs/manual/img/` no están hechas a mano: salen de estos
guiones, que abren la mesa en un Chromium sin ventana, la llevan a cada
pantalla, dibujan las llamadas numeradas y recortan. Cuando la interfaz cambie,
se vuelven a sacar.

## Qué hace falta

- Un `orchidlightsd` compilado y la web construida (`cd web && pnpm build`).
- Node 18 o posterior.
- Las dependencias de esta carpeta y un Chromium:

```bash
cd docs/manual/capturas
npm install
npx playwright-core install chromium     # o CHROME=/usr/bin/google-chrome
```

## Arrancar una mesa de pruebas

Las capturas **editan y guardan** el proyecto, emparejan dispositivos de prueba
y configuran el asistente. Por eso se hacen contra una mesa aparte, con su
propio `HOME` y una **copia** del show de demostración:

```bash
TMP=$(mktemp -d)
cp docs/manual/sala-orquidea.qxw "$TMP/"

HOME="$TMP/home" ORCHID_NO_AUDIO_INPUT=1 QT_QPA_PLATFORM=offscreen \
  build/server/src/orchidlightsd --port 19998 --projects "$TMP" "$TMP/sala-orquidea.qxw" &
```

Dos cosas a propósito:

- **No lleva `--no-output`**, porque sin plugins la pantalla de Patch no tiene
  salidas que enseñar. El show de demostración saca su universo por ArtNet en
  `127.0.0.1`: no sale del equipo. Si en tu máquina hay adaptadores DMX
  enchufados, apunta `--plugins` a una carpeta que solo tenga los de red.
- **`ORCHID_NO_AUDIO_INPUT=1`**, para que el piloto se comporte igual en todas
  partes: sin micrófono, la energía se fija a mano.

## Sacarlas

```bash
export DESK=http://127.0.0.1:19998
export TOKEN=$(cat "$TMP/home/.orchidlights/api-token")

node cap-01-ventana.mjs      # la ventana, la barra y el móvil
node cap-03-patch.mjs        # Patch
node cap-04-funciones.mjs    # Funciones y sus editores
node cap-05-consola.mjs      # Consola
node cap-06-escenario.mjs    # el 3D
node cap-07-directo.mjs      # Mesa, Planta, edición del 3D y reglas del piloto
node cap-10-ajustes.mjs      # temas, ajustes, operador, dispositivos y asistente
node cap-11-ultimas.mjs      # ajustes, panel del piloto y la mesa vacía
```

Las imágenes caen en `../img`; `OUT=/otra/carpeta` las manda a otro sitio. Casi
todos los guiones admiten un argumento para repetir solo un paso:
`node cap-04-funciones.mjs palettes`.

Para las capturas del asistente hace falta el proveedor falso de las pruebas,
que hace de modelo sin gastar un token:

```bash
python3 server/test/ai-fake-provider.py 19989 "$TMP/fake.log" &
```

## Cómo están hechos

| Archivo | Qué es |
|---|---|
| `lib.mjs` | Lo común: abrir la mesa, llamar al API, `mark()` para las llamadas numeradas, `shot()` para guardar. |
| `cap-*.mjs` | Un guion por grupo de capítulos. |
| `../sala-orquidea.qxw` | El show de demostración que aparece en todo el manual. |

Unas pocas reglas, por si añades una captura:

- **La ventana es de 1600 × 900.** Con ese ancho la barra lateral se ve
  desplegada (por debajo de 1440 px se pliega sola) y la barra superior cabe
  entera. `comprobar-barra.mjs` no saca ninguna captura: mide, en una docena de
  anchos, que en la barra no se pisa nada y que BLACKOUT no se sale.
- **Cada página empieza guardando el proyecto**, para que no salgan ni el botón
  *Guardar* ni el aviso de recuperación.
- **Las llamadas se dibujan sobre la página**, no sobre la imagen: `mark(page,
  [{n: 1, text: 'Salida'}])`. Dentro de una hoja modal no se ven —el navegador
  la pinta por encima de todo—, así que esas capturas van sin números.
- **Se guardan con paleta de 256 colores**: una interfaz oscura pesa un tercio
  y se ve igual. Las 72 capturas suman menos de 2 MB.
- **Nada de lo que hay en pantalla debe ser de tu máquina**: ni nombres de
  tarjetas de sonido, ni direcciones IP de tu red.
