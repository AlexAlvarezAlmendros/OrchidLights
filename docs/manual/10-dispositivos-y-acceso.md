# 10 · Dispositivos y acceso

[← Asistente](09-asistente.md) · [Índice](README.md) · [Ajustes y atajos →](11-ajustes-y-atajos.md)

Este capítulo explica cómo usar el programa desde otros dispositivos, como un
móvil o una tableta, y cómo decidir qué puede hacer cada uno. Sirve para que
otra persona pueda manejar las luces desde su móvil sin poder borrar ni
cambiar el show.

## Quién puede entrar en el programa

| Desde dónde | Qué hace falta |
|---|---|
| **El mismo equipo donde está el programa** | Nada. Se entra directamente. |
| **Otro equipo de la misma red** (un móvil, una tableta) | Dos cosas: arrancar el programa con la opción `--listen-all`, y dar de alta ese dispositivo (se llama *emparejarlo*). |

Si no usas `--listen-all`, el programa solo se puede usar desde su propio
equipo. Es así por seguridad: de lo contrario, cualquiera conectado al mismo
wifi podría apagar las luces.

```bash
orchidlightsd --listen-all mi-show.qxw
```

## Emparejar un móvil o una tableta

Emparejar es dar de alta un dispositivo para que pueda entrar en el programa.
Al emparejarlo, el programa le da una **llave**: un código propio de ese
dispositivo que le permite entrar.

Se hace en *Ajustes › Dispositivos*, desde el equipo del programa.

![La pantalla de dispositivos](img/11-dispositivos.png)

1. En **Nombre**, escribe un nombre para reconocer el dispositivo, por ejemplo
   «Móvil de Ana».
2. En **Rol**, elige qué podrá hacer (ver la tabla de roles).
3. Pulsa **Emparejar**.
4. Aparece la llave del dispositivo, en forma de código QR. Escanéalo con la
   cámara del móvil: se abrirá el programa en su navegador.

![Un dispositivo recién emparejado](img/11-emparejar.png)

En la imagen, el programa no está abierto a la red (no se usó `--listen-all`).
Por eso avisa de que el móvil no podrá entrar, y muestra la llave como texto en
lugar de como código QR.

> **La llave solo se muestra una vez.** Escanéala antes de pulsar *Hecho*. Si
> la pierdes, borra el dispositivo con *Revocar* y emparéjalo otra vez.

### Los dos roles

El rol decide qué puede hacer un dispositivo.

| Rol | Puede | No puede |
|---|---|---|
| **Operar** | Usar la consola y la Mesa, apagar todo (BLACKOUT), parar (STOP), regular el Grand Master y encender el piloto automático. | Crear, cambiar ni borrar nada. Abrir ni guardar proyectos. Deshacer. |
| **Diseñar** | Todo lo anterior, y además crear y cambiar focos, funciones y controles. | Abrir archivos del disco, apagar el programa y emparejar otros dispositivos. |

Usa **Operar** para quien solo va a manejar las luces durante el show. Usa
**Diseñar** para quien va a preparar el show.

### Quitar el acceso a un dispositivo

La lista de dispositivos sirve para ver quién tiene acceso y quitárselo.

- Junto a cada dispositivo se indica su estado: *sin estrenar* (nunca ha
  entrado), *visto a las…* (la última vez que entró) o *conectado*.
- **Revocar** le quita el acceso. Su llave deja de funcionar y, si estaba
  dentro, se le desconecta al momento.
- En la sección **Conectados** aparecen los dispositivos que están dentro en
  ese momento. **Desconectar** expulsa a uno.

## La llave maestra

La llave maestra es el código que da acceso completo al programa, incluido
abrir archivos y apagarlo. Sirve para entrar con todos los permisos desde otro
equipo.

Está guardada en el archivo `~/.orchidlights/api-token` del equipo del
programa.

Si entras desde otro equipo sin haber sido emparejado, el programa te pide este
código con el mensaje «Este daemon pide un token».

**No des la llave maestra a un móvil.** Para un móvil, usa siempre el
emparejamiento, que permite limitar lo que puede hacer y quitarle el acceso.

Para cambiar la llave maestra, borra ese archivo y vuelve a arrancar el
programa.

## Modo operador

El modo operador oculta todo lo que sirve para editar y deja en pantalla solo
la consola. Sirve para dejar la pantalla a otra persona sin riesgo de que
cambie o borre algo.

![El modo operador](img/11-operador.png)

- **Para activarlo**, pulsa el botón **Operador** de la barra superior: es el del candado, y en ventanas anchas lleva además su nombre.
- **Para salir**, mantén pulsado ese mismo botón.

En este modo desaparecen la barra lateral, los modos Ordenar y Editar y los
ajustes.

## Modo kiosko

El modo kiosko es una versión más estricta del modo operador: pantalla
completa, solo la consola y un PIN para salir. Sirve para un equipo que va a
estar a la vista del público o en manos de otras personas.

- **Para activarlo**, entra primero en el modo operador y pulsa **Kiosko** en
  la barra superior. Te pide el PIN que hará falta para salir; si lo dejas
  vacío, puede salir cualquiera.
- **Para salir**, pulsa **Salir del kiosko** y escribe ese PIN. Vuelves al
  modo operador.
- **Para que el equipo arranque ya en kiosko**, abre la aplicación de
  escritorio con la opción `--kiosk`, y con `--kiosk-pin 1234` para fijar el
  PIN. En una tableta con el navegador, guarda como marcador la dirección con
  `?kiosk=1`: al reiniciar vuelve a abrirse como kiosko.

En la aplicación de escritorio, el kiosko limita también a los móviles
conectados al mismo programa, no solo a esta pantalla. En un navegador solo
protege esa pantalla: quien pueda editar la dirección o borrar los datos del
sitio puede salir.

[← Asistente](09-asistente.md) · [Índice](README.md) · [Ajustes y atajos →](11-ajustes-y-atajos.md)
