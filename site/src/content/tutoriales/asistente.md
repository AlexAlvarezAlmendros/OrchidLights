---
title: "Montar un show hablando con el asistente"
description: "Tendrás el asistente configurado con tu proveedor de IA y un primer show creado a partir de lo que le escribas, revisado y guardado."
order: 8
duration: "15 min"
level: "Básico"
manual: ["09-asistente", "11-ajustes-y-atajos", "02-barra-del-show"]
cover: "img/10-asistente.png"
seoTitle: "Asistente de IA para iluminación DMX: monta un show hablando"
---

El Asistente es un chat con una inteligencia artificial (IA) que crea y cambia el proyecto por ti. Sirve para montar un show escribiendo lo que quieres con tus palabras, en lugar de hacerlo pantalla a pantalla: por ejemplo, escribes «añade seis focos PAR LED en el universo 1 y una escena azul», y el Asistente crea los focos y la escena.

## Qué necesitas

- OrchidLights instalado y abierto. Si aún no lo tienes, sigue [Instalar OrchidLights](/tutoriales/instalar/).
- Estar en el equipo donde está instalado OrchidLights. El Asistente solo se configura desde ese equipo.
- Una cuenta en un servicio de IA y la **clave** que te da ese servicio. La clave es un código que permite a OrchidLights usar el servicio en tu nombre. Vale *Anthropic* o cualquier servicio *Compatible con OpenAI*.
- O, en lugar de una cuenta, un programa de IA instalado en tu propio equipo, como Ollama o LM Studio. Estos no necesitan clave.
- Opcional: fotos de la sala o un plano.

## Paso 1: configura el proveedor y la clave

El **proveedor** es el servicio de IA que va a usar el Asistente. Se configura una sola vez.

1. En el equipo de OrchidLights, pulsa el botón de la rueda dentada de la barra superior. Se abren los *Ajustes*.
2. Baja hasta la sección **Asistente**.
3. En **Proveedor**, elige *Anthropic* o *Compatible con OpenAI*. Elige *Compatible con OpenAI* también para Ollama o LM Studio.
4. En **Clave**, pega la clave que te dio el servicio. Si usas un programa instalado en tu equipo, déjala vacía.
5. En **Modelo**, escribe el nombre del modelo de IA que quieres usar. El modelo es la versión concreta de la IA dentro del servicio. Con *Anthropic* ya viene uno escrito, y puedes dejarlo.
6. En **Dirección del servicio**, escribe la dirección web del servicio. Con *Anthropic* ya viene escrita. Para Ollama es `http://localhost:11434/v1`; para LM Studio, `http://localhost:1234/v1`. Con *Compatible con OpenAI*, debajo del campo aparecen estas direcciones y las de otros servicios.
7. En **Peticiones por dispositivo y día**, escribe cuántos mensajes al día puede enviar cada móvil emparejado (dado de alta para entrar en el programa). Sirve para limitar el gasto. El equipo de OrchidLights no tiene límite, y 0 significa «sin límite».
8. Pulsa **Probar**. Guarda lo que has escrito y comprueba que la clave y la dirección funcionan. Si aparece *Funciona*, ya está. Si aparece *No funciona*, lee el motivo que sale al lado.
9. Pulsa **Listo** para cerrar los ajustes.

![Los ajustes, con la sección Asistente: proveedor Anthropic, el campo de la clave, el modelo y la dirección del servicio](img/12-ajustes.png)

Debajo de los botones se muestra el uso del día: cuántas peticiones se han hecho. **Quitar la clave** la borra.

> **La clave se queda en el equipo de OrchidLights.** Un móvil conectado puede usar el Asistente, pero nunca ve la clave: el programa la añade él mismo a cada petición que envía al servicio.

## Paso 2: abre el Asistente

Pulsa **Asistente** en la barra lateral. También se abre con `Ctrl+K` desde cualquier pantalla.

Arriba ves el proveedor y el modelo que está usando. Si dice «Configura el proveedor y la clave en Ajustes para empezar», vuelve al paso 1.

## Paso 3: escribe lo que quieres

1. Escribe tu petición en el cuadro de texto («Qué quieres montar o cambiar…»).
2. Pulsa **Enviar** o la tecla `Intro`. Para hacer un salto de línea sin enviar, usa `Mayús+Intro`.
3. El Asistente responde y hace los cambios.

Una petición clara dice cuántos focos hay, de qué modelo, dónde están conectados y qué quieres que hagan. Dos palabras que conviene usar:

- Un **universo** es una línea DMX: por ella se envían hasta 512 canales a los focos conectados. **DMX** es el sistema estándar con el que se controlan los aparatos de iluminación, y cada **canal** es un número de 0 a 255 que controla una cosa del foco: su rojo, su intensidad, su giro.
- La **dirección** de un foco es el número del primer canal que ocupa. Es el mismo número que está configurado en el propio foco.

Un ejemplo para empezar desde cero: «Seis focos PAR LED en el universo 1 desde la dirección 1, dos cabezas móviles, y una escena azul y otra ámbar.»

Más ejemplos de lo que puedes pedir:

| Para | Ejemplo |
|---|---|
| Añadir algo | «Añade un regulador de cuatro canales para la luz de sala en la dirección 101.» |
| Cambiar algo | «Haz que la persecución vaya el doble de rápido.» |
| Comprobar | «Enciende la escena azul y dime si llega señal al Par 3.» |

Si sabes la marca y el modelo exactos de tus focos, escríbelos. El Asistente busca el modelo en la librería de focos del programa.

## Paso 4: adjunta fotos o un plano (opcional)

Una foto de la sala o un plano ayudan al Asistente a colocar los focos.

1. Pulsa **Adjuntar** y elige uno o varios archivos.
2. Los archivos aparecen junto al cuadro de texto; las fotos, en miniatura. Para quitar uno antes de enviar, púlsalo.
3. Escribe también el texto: sin texto, el mensaje no se envía. Por ejemplo: «Los focos PAR están en la barra de delante, a cuatro metros de altura.»
4. Pulsa **Enviar**.

Con *Anthropic* puedes adjuntar fotos y planos en PDF. Con *Compatible con OpenAI*, solo fotos: exporta el plano como imagen.

## Paso 5: revisa lo que ha hecho

El Asistente muestra cada cosa que hace, en el momento en que la hace:

- **Mirar el proyecto**: ha consultado lo que hay en el proyecto.
- **Aplicar · Ha aplicado +1 fixture, +1 función**: ha hecho cambios, y dice cuáles. Una *fixture* es un aparato de iluminación. Pulsa esa línea para ver el detalle.

![Una conversación con el asistente: la petición, la línea Mirar el proyecto y la línea Aplicar con los cambios hechos](img/10-asistente.png)

Antes de cambiar nada, el Asistente comprueba que se puede hacer. Si le pides algo imposible (un foco que no existe, una dirección ocupada), no cambia nada y te lo dice.

Comprueba el resultado tú también:

- Los focos nuevos están en *Montaje › Patch*.
- Las escenas nuevas están en *Montaje › Funciones*. Pulsa ▶ junto a una para encenderla y probarla.

Si la respuesta tarda o va por mal camino, pulsa **Parar**.

## Paso 6: deshaz lo que no te guste

Cada vez que aparece una línea **Aplicar**, un solo `Ctrl+Z` (o el botón **Deshacer** de la barra superior) anula todos esos cambios, aunque sean muchos.

También puedes pedirle el arreglo con palabras: «Cambia la escena ámbar para que sea más cálida».

Deshacer solo anula cambios del proyecto. Si el Asistente ha encendido una función para probarla, `Ctrl+Z` no la apaga: usa **STOP**.

## Paso 7: guarda

El Asistente no guarda el proyecto. Cuando estés conforme, pulsa **Guardar** en la barra superior. Si no lo haces, los cambios se pierden al cerrar el programa.

Para empezar otra conversación desde cero, pulsa **Nueva conversación**. Si cambias de proveedor o de modelo, también empieza una conversación nueva.

## Si algo no funciona

- **El Asistente dice «Configura el proveedor y la clave en Ajustes para empezar».** Causa: todavía no está configurado. Solución: sigue el paso 1.
- **En un móvil dice «El asistente no está configurado en esta mesa».** Causa: el Asistente se configura solo desde el equipo de OrchidLights. Solución: configúralo allí; después el móvil podrá usarlo.
- **En *Ajustes › Asistente* no hay campos, solo «Se configura desde el equipo de la mesa, con su llave maestra».** Causa: no estás en el equipo de OrchidLights. Solución: abre los ajustes en ese equipo.
- **Probar dice «No funciona».** Causa: la clave, la dirección o el modelo no son correctos, o el programa local (Ollama, LM Studio) no está abierto. Solución: revisa los tres campos y que el programa local esté en marcha, y pulsa **Probar** otra vez.
- **Aparece «Este proveedor no lee PDF: exporta el plano como imagen».** Causa: con *Compatible con OpenAI* no se pueden adjuntar PDF. Solución: guarda el plano como imagen (PNG o JPG) y adjunta esa imagen.
- **`Ctrl+Z` no apaga la luz que encendió el Asistente.** Causa: encender una función no es un cambio del proyecto. Solución: pulsa **STOP**.
- **Los cambios han desaparecido al abrir de nuevo el programa.** Causa: no se guardó el proyecto. Solución: pulsa **Guardar** después de cada sesión con el Asistente. Si el programa se cerró por un fallo, al abrirlo pulsa **Recuperar** en el aviso de copia de recuperación.

## Siguiente paso

- [Que las luces sigan la música: el piloto automático](/tutoriales/piloto/): con el Asistente configurado, la tabla de reglas ofrece **Proponer con IA**.
- [Manejar la mesa desde Claude Code u OpenCode](/tutoriales/agentes/): lo mismo que el Asistente, pero desde una terminal.
