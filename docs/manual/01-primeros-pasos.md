# 1 · Primeros pasos

[← Índice](README.md) · [La barra del show →](02-barra-del-show.md)

## Abrir la mesa

OrchidLights es un programa (el *daemon*) que lleva dentro el motor de luces y
sirve su propia interfaz. Hay tres formas de tenerla delante:

| Cómo | Qué haces | Dónde se ve |
|---|---|---|
| **Aplicación de escritorio** | Instalas el `.deb` o abres el AppImage | En su propia ventana |
| **Desde una terminal** | `orchidlightsd mi-show.qxw` | En el navegador, en `http://127.0.0.1:9998` |
| **Como servicio** | `systemctl --user enable --now orchidlights` | En el navegador, y sigue viva al cerrar el portátil |

La ventana de la aplicación y la pestaña del navegador enseñan **exactamente lo
mismo**: la ventana es un cliente más. Un móvil de la misma red también puede
entrar; eso está en [Dispositivos y acceso](10-dispositivos-y-acceso.md).

Opciones útiles al arrancar desde una terminal:

| Opción | Para qué |
|---|---|
| `--no-output` | El motor funciona pero no sale DMX. Para aprender y probar sin encender la sala. |
| `--port 9998` | Cambiar el puerto. |
| `--listen-all` | Abrir la mesa a la red (activa el token de acceso). |
| `--check show.qxw` | Cargar el show, decir qué tiene y salir. |
| `--zero-on-exit` | Al cerrar, mandar todo a cero en vez de dejar el último look. |

## La ventana

![La ventana, con sus zonas numeradas](img/01-ventana.png)

1. **Directo** — lo que usas durante la función: la **Consola** (tus botones y
   faders), la **Mesa** (los canales a pelo) y la **Planta** (el rig desde
   arriba, encendido).
2. **Montaje** — lo que usas para construir el show: **Funciones**, **Patch** y
   **Escenario** (el 3D).
3. **Asistente** — le cuentas qué quieres y lo monta. `Ctrl+K` lo abre desde
   cualquier pantalla.
4. **El show** — el nombre del proyecto (ábrelo para Nuevo, Abrir, Guardar…),
   el punto verde de conexión y los **Ajustes**.
5. **Qué hace esta pantalla** — en la Consola, el conmutador *Tocar / Ordenar /
   Editar*. Cambia según dónde estés.
6. **El directo** — tempo, piloto automático, STOP, Grand Master y BLACKOUT.
   **Este grupo no se mueve nunca.**
7. **El área de trabajo** — aquí, la consola: secciones con sus botones.
8. **Niveles** — los faders de la consola, juntos en su columna.

El botón que hay en lo alto de la barra lateral la pliega a iconos, para ganar
sitio.

### En el móvil

La misma mesa, con otra forma: cinco pestañas abajo, bajo el pulgar, y la tira
del directo justo encima. BLACKOUT sigue arriba a la derecha.

<table>
<tr>
<td><img src="img/01-movil-consola.png" width="250" alt="La consola en un móvil"></td>
<td><img src="img/01-movil-montaje.png" width="250" alt="La pestaña Montaje en un móvil"></td>
<td><img src="img/01-movil-planta.png" width="250" alt="La planta en un móvil"></td>
</tr>
<tr>
<td align="center"><b>Consola</b><br>Los botones refluyen a dos columnas; los faders se abren con <i>Niveles</i>.</td>
<td align="center"><b>Montaje</b><br>Una pestaña que da paso a Funciones, Patch y Escenario.</td>
<td align="center"><b>Planta</b><br>El rig con la luz que da ahora.</td>
</tr>
</table>

Todo control mide 44 px como mínimo: está pensado para tocarse sin mirar. En
pantalla táctil los faders son **relativos** —el valor sigue lo que se mueve el
dedo desde donde estaba—, así que un toque a mitad de recorrido no manda la sala
al máximo.

## Cuatro ideas y ya sabes cómo funciona

![Patch, Funciones, Consola y Directo](img/d-flujo.svg)

| Palabra | Qué es | Ejemplo |
|---|---|---|
| **Fixture** | Un aparato: un foco, una cabeza móvil, un dímer | «Par 1», un LED PAR56 en la dirección 1 |
| **Función** | Algo que la mesa sabe hacer con los fixtures | La escena «Azul noche», el chaser «Persecución» |
| **Widget** | Un control de la consola que dispara o gradúa una función | El botón «Azul noche», el fader «Sala» |
| **Universo** | Un cable DMX: 512 canales que salen por una salida | «Escenario», por ArtNet |

Y así viaja la señal desde que pulsas hasta que se enciende el foco:

![El camino de la señal: funciones, submaster, grand master, universo y salida](img/d-senal.svg)

## Tu primer show en diez minutos

Una mesa recién creada te lo dice ella misma:

![Una mesa vacía: tres pasos](img/01-mesa-vacia.png)

**1. Patchea tus focos.** *Montaje › Patch › Fixtures › Añadir fixtures*. Elige
fabricante, modelo y modo, pon la dirección DMX y pulsa **Añadir**. Después, en
*Universos*, elige por dónde sale el universo 1.
→ [Patch](03-patch.md)

**2. Crea una escena.** *Montaje › Funciones › Nueva función › Escena*. Añade
los canales que quieras mover (el rojo de un par, el dímer de un wash) y dales
valor. Pulsa ▶ en la lista para verla.
→ [Funciones](04-funciones.md)

**3. Ponla en un botón.** *Directo › Consola › Editar › + Botón*, y en el panel
elige la escena en *Función*. Vuelve a **Tocar** y púlsalo.
→ [Consola](05-consola.md)

**4. Guarda.** El botón **Guardar** de la barra aparece en cuanto hay cambios.

> **¿Más rápido?** Abre el [Asistente](09-asistente.md) y díselo: «seis PAR LED
> en el universo 1 y una escena azul».

> **¿Vienes de QLC+?** Abre tu `.qxw` directamente. Si es de QLC+ 4, la consola
> te pedirá **Asignar identificadores** antes de dejarte editarla: es un clic y
> no cambia nada más.

[← Índice](README.md) · [La barra del show →](02-barra-del-show.md)
