# 9 · Asistente

[← Piloto automático](08-piloto-automatico.md) · [Índice](README.md) · [Dispositivos y acceso →](10-dispositivos-y-acceso.md)

El Asistente es un chat con una inteligencia artificial que puede crear y
cambiar el proyecto por ti. Sirve para montar un show escribiendo lo que
quieres con tus palabras, en lugar de hacerlo paso a paso en las pantallas.

Por ejemplo, puedes escribir «añade seis focos PAR LED en el universo 1 y una
escena azul», y el Asistente crea los focos y la escena.

Está en la barra lateral, y también se abre con `Ctrl+K` desde cualquier
pantalla. Para usarlo hay que configurarlo antes (ver
[Configurar el Asistente](#configurar-el-asistente)).

![El asistente, recién abierto](img/10-asistente-vacio.png)

## Cómo se usa

1. Escribe lo que quieres en el cuadro de texto.
2. Pulsa **Enviar** o la tecla `Intro`. (`Mayús+Intro` hace un salto de línea.)
3. El Asistente responde y hace los cambios.

![Una conversación con el asistente](img/10-asistente.png)

El Asistente muestra cada cosa que hace, en el momento en que la hace:

- **«Mirar el proyecto»**: ha consultado lo que hay en el proyecto.
- **«Aplicar · Ha aplicado +1 fixture, +1 función»**: ha hecho cambios, y dice
  cuáles. Al pulsar esa línea se ve el detalle.

Otros controles de la pantalla:

| Control | Para qué sirve |
|---|---|
| **Adjuntar** | Enviar fotos de la sala o un plano, para que el Asistente los tenga en cuenta. |
| **Parar** | Interrumpir la respuesta. |
| **Nueva conversación** | Empezar de cero. |

### Ejemplos de lo que puedes pedir

| Para | Ejemplo |
|---|---|
| Crear un show desde cero | «Seis focos PAR LED en el universo 1 desde la dirección 1, dos cabezas móviles, y una escena azul y otra ámbar.» |
| Añadir algo | «Añade un regulador de cuatro canales para la luz de sala en la dirección 101.» |
| Cambiar algo | «Haz que la persecución vaya el doble de rápido.» |
| Colocar los focos | Adjunta una foto o el plano y escribe: «Los focos PAR están en la barra de delante, a cuatro metros de altura.» |
| Comprobar | «Enciende la escena azul y dime si llega señal al Par 3.» |

### Lo que el Asistente puede hacer

| Acción | Qué significa |
|---|---|
| **Mirar el proyecto** | Leer los focos, funciones y controles que hay. |
| **Buscar en la librería** | Buscar el modelo exacto de un foco. |
| **Mapa del universo** | Ver qué direcciones DMX están libres. |
| **Entradas y salidas** | Ver qué conexiones tiene el equipo. |
| **Proponer** | Mostrar lo que haría, sin hacerlo. |
| **Aplicar** | Hacer los cambios. |
| **Probar con luz** | Encender una función. |
| **Leer el DMX** | Comprobar qué señal está saliendo. |

### Tres cosas que debes saber

1. **Todo lo que hace se puede deshacer.** Cada vez que el Asistente aplica
   cambios, un solo `Ctrl+Z` los anula todos, aunque sean muchos.
2. **Comprueba antes de cambiar.** Si le pides algo que no se puede hacer (un
   foco que no existe, una dirección ocupada), no hace ningún cambio y te lo
   dice.
3. **No guarda el proyecto.** Después de sus cambios, tienes que pulsar
   **Guardar** tú.

## Configurar el Asistente

El Asistente necesita conectarse a un servicio de inteligencia artificial. Se
configura en *Ajustes › Asistente*, y solo desde el equipo donde está instalado
el programa.

<img src="img/12-ajustes.png" width="430" alt="Los ajustes, con la sección del asistente">

| Campo | Qué poner |
|---|---|
| **Proveedor** | El servicio que vas a usar: *Anthropic*, o *Compatible con OpenAI* (que sirve también para programas de IA instalados en tu propio equipo, como Ollama o LM Studio). |
| **Clave** | La clave que te da ese servicio al crear una cuenta. Un programa instalado en tu equipo no la necesita. |
| **Modelo** | El nombre del modelo de IA que quieres usar. |
| **Dirección del servicio** | La dirección web del servicio. Para Ollama es `http://localhost:11434/v1`; para LM Studio, `http://localhost:1234/v1`. |
| **Peticiones por dispositivo y día** | El máximo de mensajes al día que puede enviar cada móvil. Sirve para limitar el gasto. |

- **Probar** comprueba que la clave y la dirección funcionan.
- **Quitar la clave** la borra.
- Debajo se muestra el uso del día: cuántas peticiones se han hecho.

**La clave se guarda solo en el equipo del programa.** Un móvil conectado puede
usar el Asistente, pero nunca ve la clave.

[← Piloto automático](08-piloto-automatico.md) · [Índice](README.md) · [Dispositivos y acceso →](10-dispositivos-y-acceso.md)
