# 9 · Asistente

[← Piloto automático](08-piloto-automatico.md) · [Índice](README.md) · [Dispositivos y acceso →](10-dispositivos-y-acceso.md)

Quien ilumina una boda no tiene una terminal: tiene la mesa, un móvil, cuatro
fotos de la sala y un plano en PDF. El **Asistente** mete un agente dentro de la
mesa: le cuentas qué hay, y monta el proyecto delante de ti.

`Ctrl+K` lo abre desde cualquier pantalla.

![El asistente, recién abierto](img/10-asistente-vacio.png)

## Hablar con él

Escribe qué quieres montar o cambiar y pulsa **Enviar** (o `Intro`;
`Mayús+Intro` hace un salto de línea).

![Una conversación con el asistente](img/10-asistente.png)

Lo que hace lo va enseñando **paso a paso, según ocurre**:

- *Mirar el proyecto · Ha mirado el proyecto* — primero mira lo que hay.
- *Aplicar · Ha aplicado +1 fixture, +1 función* — y dice qué ha cambiado. Un
  toque en el paso enseña exactamente lo que mandó.

Arriba, junto al nombre, están el proveedor, el modelo y los tokens gastados en
la conversación. **Nueva conversación** empieza de cero; **Parar** corta un
turno a medias (y deja de gastar en el acto).

### Qué pedirle

| Para | Ejemplo |
|---|---|
| Montar un show de cero | «Seis PAR LED en el universo 1 desde la dirección 1, dos cabezas móviles detrás, y una escena azul y otra ámbar.» |
| Añadir | «Añade un dímer de cuatro canales para la luz de sala en la dirección 101.» |
| Retocar | «Haz la persecución el doble de rápida.» · «Pon los botones de color en rojo, azul y verde.» |
| Colocar el rig | Adjunta una foto o el plano: «Los pares están en el truss frontal, a cuatro metros.» |
| Comprobar | «Enciende la escena azul y dime si llega señal al Par 3.» |

**Adjuntar** admite fotos y planos. Si el proveedor que has elegido no lee PDF,
la mesa te lo dice: exporta el plano como imagen.

### Qué sabe hacer

| Herramienta | Para qué la usa |
|---|---|
| **Mirar el proyecto** | Leer lo que hay montado |
| **Buscar en la librería** | Encontrar el modelo y el modo exactos de un foco |
| **Mapa del universo** | Ver qué direcciones están libres |
| **Entradas y salidas** | Saber qué plugins y líneas tiene esta máquina |
| **Proponer** | Enseñar lo que haría, sin hacerlo |
| **Aplicar** | Hacerlo |
| **Probar con luz** | Arrancar una función |
| **Leer el DMX** | Comprobar que la luz ha llegado |

### Tres garantías

1. **Cada aplicación es un solo paso de deshacer.** Si no te gusta lo que ha
   hecho, `Ctrl+Z` lo devuelve entero, aunque fueran cien cambios.
2. **Valida antes de tocar.** Un foco que no existe en la librería o una
   dirección ocupada se rechazan completos; no deja el show a medias.
3. **No guarda.** Guardar sigue siendo cosa tuya.

## Configurarlo

*Ajustes › Asistente*, **desde el equipo de la mesa** (hace falta su llave
maestra):

<img src="img/12-ajustes.png" width="430" alt="Los ajustes, con la sección del asistente">

| Campo | Qué poner |
|---|---|
| **Proveedor** | *Anthropic* o *Compatible con OpenAI* (que incluye modelos locales). |
| **Clave** | La de tu cuenta con ese proveedor. Un modelo local no la pide. |
| **Modelo** | El que quieras usar. |
| **Dirección del servicio** | La del proveedor. Para uno local: Ollama `http://localhost:11434/v1`, LM Studio `http://localhost:1234/v1`. |
| **Peticiones por dispositivo y día** | Un tope para los móviles emparejados. La mesa misma no tiene tope. |

**Probar** comprueba que la clave y la dirección funcionan. **Quitar la clave**
la borra. Debajo se ve el gasto de hoy: peticiones y tokens.

> **La clave se queda en la mesa.** Se guarda en el equipo
> (`~/.orchidlights/ai.json`, solo legible por ti) y el motor hace de
> intermediario: un móvil emparejado usa el asistente **sin ver nunca la
> clave**.

Si el asistente no está configurado, su pantalla lo dice: *«El asistente no está
configurado en esta mesa. Se hace desde su equipo, con la llave maestra.»*

[← Piloto automático](08-piloto-automatico.md) · [Índice](README.md) · [Dispositivos y acceso →](10-dispositivos-y-acceso.md)
