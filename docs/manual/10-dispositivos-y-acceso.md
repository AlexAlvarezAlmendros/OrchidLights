# 10 · Dispositivos y acceso

[← Asistente](09-asistente.md) · [Índice](README.md) · [Ajustes y atajos →](11-ajustes-y-atajos.md)

La mesa es una página web, así que cualquier móvil de la red puede ser una
consola. Este capítulo es sobre **quién entra** y **qué puede hacer**.

## Quién puede entrar

| Desde | Qué pide |
|---|---|
| **El propio equipo de la mesa** | Nada. El sistema operativo ya es la frontera. |
| **Otro equipo de la red** | La mesa tiene que haberse arrancado con `--listen-all`, y cada dispositivo entra con **su propia llave**. |

Por defecto la mesa **solo escucha en su propio equipo**. Abrirla a la red es
una decisión: una mesa alcanzable desde el wifi de la sala es una mesa que
cualquiera en ese wifi podría dejar a oscuras.

```bash
orchidlightsd --listen-all mi-show.qxw
```

## Emparejar un móvil

*Ajustes › Dispositivos*, desde el equipo de la mesa:

![La pantalla de dispositivos](img/11-dispositivos.png)

1. **Acceso desde la red**: la dirección de la mesa, con su código QR. *(En la
   captura la mesa solo escucha en su equipo, y lo avisa.)*
2. **Dispositivos**: escribe un **nombre** («Truss izquierdo», «iPad de
   diseño»), elige el **rol** y pulsa **Emparejar**.
3. Aparece **la llave de ese dispositivo**. Con la mesa abierta a la red viene
   dentro de un QR, listo para escanear con el móvil; con la mesa cerrada, como
   en la captura, se enseña escrita y la mesa te recuerda que el móvil no
   llegará hasta arrancarla con `--listen-all`.

![Un dispositivo recién emparejado](img/11-emparejar.png)

> **La llave solo se enseña una vez.** Escanéala antes de pulsar *Hecho*: la
> mesa no la guarda, solo su huella. Si se pierde, revoca el dispositivo y
> emparéjalo de nuevo.

### Los dos roles

| Rol | Puede | No puede |
|---|---|---|
| **Operar** | La consola, la Mesa, BLACKOUT, Grand Master, STOP y el piloto | Crear ni editar nada, cargar ni guardar proyectos, deshacer |
| **Diseñar** | Toda la mesa | Tocar el disco, apagar la mesa, emparejar a otros |

Un móvil que se presta para pasar cues es **Operar**. La tableta del diseñador,
**Diseñar**.

### Revocar y desconectar

- Cada dispositivo de la lista dice cuándo se le vio por última vez (*sin
  estrenar*, *visto a las…*, *conectado*), deja cambiarle el rol y tiene su
  botón **Revocar**: la llave deja de valer y, si estaba dentro, **se le echa en
  el acto**.
- **Conectados** enseña quién hay ahora mismo, y **Desconectar** lo saca.

## La llave maestra

El equipo de la mesa tiene una llave que lo abre todo —el disco y el apagado
incluidos—: está en `~/.orchidlights/api-token` y **no sale de ese equipo**.

Si abres la mesa desde otro equipo sin llave, te la pide:

> *Conectar con la mesa — Este daemon pide un token. Está en el archivo
> `~/.orchidlights/api-token`.*

Para un móvil, no la uses: emparéjalo. Rotarla es borrar ese archivo y volver a
arrancar.

## Modo operador

El botón **Operador** de la barra deja la pantalla **solo con la consola**: sin
barra lateral, sin Ordenar ni Editar, sin ajustes de montaje.

![El modo operador](img/11-operador.png)

Para salir, **mantén pulsado** el botón *Operador*. Es para la pantalla que va a
tocar otra persona durante la función: nada de lo que pulse puede desmontar el
show.

## Kiosko

En la aplicación de escritorio, arrancar con `--kiosk` (o `--operate`) va un
paso más allá: cierra la **máscara de acceso en el motor**, de modo que los
móviles de la misma mesa obedecen la misma jaula, y la ventana entra con una
llave de operador propia. Salir del kiosko pide un PIN.

[← Asistente](09-asistente.md) · [Índice](README.md) · [Ajustes y atajos →](11-ajustes-y-atajos.md)
