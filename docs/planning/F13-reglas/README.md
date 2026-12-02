# Las reglas de F13

Reglas de diseño de iluminación sacadas de las fuentes de la biblioteca local
(`~/Documentos/Biblioteca-Iluminacion/IA-OrchidLights`), para construir las
guías de estilo de [F13](../F13-guias-de-estilo.md). Cada fichero es un bloque
de fuentes y tiene cuatro secciones: las reglas, la valoración de sus fuentes,
las ideas para la app que sugieren y lo que es cuestión de gusto (los mandos
que tienen que ser configurables).

| Fichero | Fuentes | Reglas |
|---|---|---:|
| [`00-motor.md`](00-motor.md) | El código: motor, API y documento, con `ruta:línea` | — |
| [`01-moviles-y-efectos.md`](01-moviles-y-efectos.md) | Cabezas móviles, efectos, abanicos y píxeles | 52 |
| [`02-diseno-de-la-mesa.md`](02-diseno-de-la-mesa.md) | Configuración de la mesa para directo, busking y controladores MIDI | 78 |
| [`03-musica-y-dj.md`](03-musica-y-dj.md) | Música, tempo, DJ, patentes e investigación sobre luz a partir de música | 51 |
| [`04-giras-1.md`](04-giras-1.md) | 50 reportajes de giras (*Lighting&Sound America*), de AC/DC a Khalid | 52 |
| [`05-giras-2.md`](05-giras-2.md) | 49 reportajes de giras más los planos de Peter Gabriel y otros tres documentos | 60 |
| [`06-tesis-en-espanol.md`](06-tesis-en-espanol.md) | 15 TFG y tesis, casi todos en español | 62 |
| [`07-color-camara-y-fundamentos.md`](07-color-camara-y-fundamentos.md) | Color, cámara y fundamentos que valen para conciertos y eventos | 60 |

## Cómo se lee una regla

```
### R-<BLOQUE>-<NN> · título
- Regla: qué hacer, con números cuando la fuente los da.
- Por qué: una línea.
- Aplica a: Scene | Chaser | EFX | RGBMatrix | Paleta | Consola | Piloto | Rig/patch
- Contexto: todos | concierto-rock | concierto-pop | electronica-club |
  dj-movil | boda | corporativo | teatro, y la energía si importa.
- Configurable: el mando, con valor por defecto y rango, o «no».
- En OrchidLights: cómo se traduce a funciones, consola o piloto.
- Fuente: documento y página.
- Solidez: alta (varias fuentes, o fabricante o norma) | media (una fuente
  experta) | baja (inferida, y se dice).
```

Los prefijos: `MOV` posiciones y cabezas móviles, `EFX` efectos y píxeles,
`MESA` consola, `MUS` música y tempo, `DJ` trabajo con DJ, `GIRA` y `GIRB`
giras, `TES` tesis, `COL` color, `CAM` cámara, `BAS` fundamentos.

## Con qué cuidado se usan

- **Las páginas** son las del PDF o las impresas en el documento, según cada
  fichero lo indique al principio; pueden ir desplazadas una página.
- **Bodas y eventos corporativos** no tienen fuentes propias: sus reglas se
  deducen de los fundamentos y de cámara, y llevan solidez baja.
- **Las reglas color → emoción** dependen de la cultura y de quien mira. Son
  valores por defecto, nunca fijos.
- **Las reglas se contradicen a veces**, y está bien: la sección 4 de cada
  fichero recoge esas contradicciones, y de ahí salen los mandos de la guía.
- Los ficheros los escribieron agentes que leyeron las fuentes por partes. Las
  citas se comprobaron por muestreo, no una a una.
