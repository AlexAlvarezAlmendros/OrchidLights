# Guía de gusto · Tesis y TFG en español (slug `tesis-es`, área `TES`)

Fuentes: 13 tesis y TFG de `IA-OrchidLights/5-Conciertos-y-giras/Tesis-y-trabajos/`, más Hidalgo (US, TFM 2018, Coldplay) y Cuautle (UNAM, tesis 2006, cabezas móviles).
**Las páginas son siempre las del PDF** (no la numeración impresa). Abreviaturas de archivo:

| Abrev. | Archivo |
|---|---|
| Caulín | `UPV - Caulin - La iluminacion en la narrativa escenica espectaculos musicales (TFG 2025).pdf` |
| Mérida | `UPV - Martinez - Diseno de iluminacion para un concierto de musica electronica en el Teatro Romano de Merida (TFG 2025).pdf` |
| Motomami | `UPV - Jimenez - Analisis de la escenografia del Motomami Tour de Rosalia (TFG 2026).pdf` |
| Anela | `UCM - Bermejo - Analisis del concierto Anela de Belen Aguilera como dispositivo narrativo (TFG 2026).pdf` |
| Hidalgo | `US - Hidalgo - La influencia del color en las emociones a traves de Coldplay Live 2012 (TFM 2018).pdf` |
| Cuautle | `UNAM - Cuautle - Sistemas de iluminacion para espectaculos profesionales operacion y mantenimiento (tesis 2006).pdf` |
| Albelo | `ULL - Albelo - Proyecto de instalacion electrica iluminacion sonido y efectos para un concierto al aire libre (TFG 2025).pdf` |
| Bartroli | `UPV - Bartroli - Montaje sonorizacion e iluminacion de conciertos Rondalla Agredolc (TFG 2023).pdf` |
| UNAM-Wall | `UNAM - Los espacios escenograficos en los conciertos multitudinarios como detonantes de emociones (tesis 2018).pdf` |
| Gasca | `UNAM - Gasca - La produccion de conciertos (tesina).pdf` |
| Gómez | `UPN Colombia - Gomez - Guia de produccion tecnica de conciertos (2022).pdf` |
| Casani | `UPC Peru - Casani - Produccion tecnica integral inmersiva y portatil para shows en vivo (2025).pdf` |
| Zevallos | `UPC Peru - Zevallos - La teatralidad en los conciertos de rock psicodelico glam y progresivo 1970-2019 (2020).pdf` |
| Kanye | `UCM Mnemosine - Escenografia de grandes conciertos El regreso de Kanye West (2026).pdf` |
| Buxó | `UPC - Buxo - Disseny dels sistemes de projeccio audiovisual i d'illuminacio per un espectacle musical (PFC 2004).pdf` (catalán) |

El material más rico es el TFG de Caulín: programa una canción pop-rock entera en grandMA2, sección por sección, con posiciones, colores y efectos explícitos. Le siguen Mérida (rig y método para electrónica), Motomami y Anela (lenguaje de luz de dos giras pop españolas reales) y Hidalgo (color y emoción medidos sobre Coldplay).

---

## 1. Reglas

**A. Rig, patch y direcciones**

### R-TES-01 · Numera los focos por centenas según su tipo
- **Regla:** reserva una centena por tipo de foco y numera dentro de ella: spots 101-108, washes 201-208, beams 301-328, cegadoras 401-413. El número dice qué es el foco antes de mirar dónde está.
- **Por qué:** con decenas de cabezas, el número tiene que bastar para saber de qué foco se habla y para agrupar sin consultar la tabla.
- **Aplica a:** Rig/patch
- **Contexto:** todos (sobre todo a partir de unos 20 focos)
- **Configurable:** esquema de numeración: `centena-por-tipo` (por defecto), `centena-por-posición` o `ninguno`.
- **En OrchidLights:** como los ids los reparte el motor, el número va en el **nombre**: `Spot 101`, `Wash 205`, `Beam 312`, `Cegadora 404`. El asistente nombra así al patchear con `quantity`. Aproximación: añadir la posición al nombre (`Beam 312 · suelo izq`).
- **Fuente:** Caulín, p. 15
- **Solidez:** media

### R-TES-02 · Un universo por zona, sin pasar de 512 y con reserva para efectos
- **Regla:** reparte los universos por posición física (U1 suelo, U2 puente frontal, U3 puente medio, U4 puente trasero) y dentro de cada uno patchea **de izquierda a derecha**, estructura a estructura. Ningún universo pasa de 512 canales. Deja libre buena parte de un universo (en Caulín, U4 usa 160 de 512) para humo, chispas y otros efectos DMX que lleguen después.
- **Por qué:** un patch que sigue la geometría se lee en el plano. La reserva evita tener que repatchear el día del bolo.
- **Aplica a:** Rig/patch
- **Contexto:** concierto, festival, electrónica
- **Configurable:** criterio de reparto (`por-zona` por defecto, `por-tipo`) y reserva mínima por proyecto (por defecto 64 canales libres, rango 0-256; el número es mío, la fuente no lo fija).
- **En OrchidLights:** al patchear, el asistente ordena por coordenada X del plano dentro de cada estructura y propone un universo por altura o estructura. `universes/{n}/map` sirve para comprobar el uso. Advertir si ningún universo tiene hueco para efectos.
- **Fuente:** Caulín, p. 13-14 (universos 496/340/356/160 canales); Mérida, p. 35-36 (patch «de izquierda a derecha, organizado por truss y grupos»)
- **Solidez:** alta

### R-TES-03 · Direcciones contiguas; repite dirección solo para hacer espejo
- **Regla:** cada foco empieza en la dirección siguiente al último canal del anterior (uno de 8 canales en 001 deja el siguiente en 009). No repartas direcciones «de 16 en 16» a ciegas. Dos focos idénticos con la **misma** dirección se mueven igual; si además uno lleva el pan o el tilt invertido, hacen espejo. Úsalo solo a propósito.
- **Por qué:** una dirección pisada desfasa funciones sin dar error. El espejo deliberado, en cambio, da simetría barata.
- **Aplica a:** Rig/patch
- **Contexto:** todos
- **Configurable:** permitir direcciones compartidas (`no` por defecto; `sí` solo en grupos marcados como espejo).
- **En OrchidLights:** `POST /fixtures` con `quantity` y `gap: 0`. Un linter marca los solapamientos parciales como error y las direcciones idénticas como aviso. Para el espejo es mejor no compartir dirección y usar `invertPan` del plano, o el sentido invertido por fixture del EFX.
- **Fuente:** Cuautle, p. 62 («de 16 en 16, siendo esta opción poco recomendable»), p. 91-92, p. 94
- **Solidez:** media

### R-TES-04 · Pan y tilt a 16 bits para el movimiento lento
- **Regla:** si la librería ofrece un modo con pan fine y tilt fine, elígelo para las cabezas que harán EFX lentos o posiciones precisas. Con 8 bits, un escáner de 150° de tilt y 50 pasos por vuelta solo cambia de posición cada ~13 valores DMX.
- **Por qué:** 256 pasos bastan para un dimmer, no para 360°. A poca velocidad se ve el escalonado.
- **Aplica a:** Rig/patch · EFX
- **Contexto:** todos; crítico en energía baja (movimientos lentos)
- **Configurable:** preferencia de modo (`16-bit si existe` por defecto).
- **En OrchidLights:** al elegir el modo en `library/{fab}/{modelo}`, priorizar el que tenga `Pan fine` y `Tilt fine`. El motor EFX escribe los canales fine cuando existen.
- **Fuente:** Cuautle, p. 68 (8 bits insuficientes para 360°, se usan dos canales adyacentes), p. 91-92 (escáner: un cambio cada 13 valores; orden PAN, PAN fino, TILT, TILT fino)
- **Solidez:** media

### R-TES-05 · La cadena DMX física tiene límites
- **Regla:** como máximo 32 equipos por línea DMX y no más de 250 m de cable (el estándar admite 500 m). Termina el último equipo con 120 Ω entre los pines 2 y 3. Nada de cables en Y: para ramificar, splitter, mejor optoaislado. El refresco del universo completo tarda ~22 ms.
- **Por qué:** según Cuautle, una terminación mal hecha es la causa más frecuente de fallos en el sistema.
- **Aplica a:** Rig/patch
- **Contexto:** todos los que sacan DMX por cable (no los nodos ArtNet en sí)
- **Configurable:** no. Es norma RS-485.
- **En OrchidLights:** comprobación en el plano: si una salida DMX física alimenta más de 32 fixtures, aviso de «necesitas splitter». En la hoja de montaje exportada, recordar el terminador.
- **Fuente:** Cuautle, p. 66-67. Albelo dedica un apartado a la terminación de línea (índice, p. 7).
- **Solidez:** alta

### R-TES-06 · Plantilla «plaza o fiesta al aire libre» (unas 800 personas de pie)
- **Regla:** para una plaza de ~400 m² (0,5 m² por persona) bastan 6 beams (4 en el truss frontal y 2 en las esquinas delanteras del escenario), 6 estrobos (4 en el truss y 2 delante apuntando al público), 5 focos de blanco neutro a 3000 K (3 desde el truss al escenario y 2 detrás como contraluz), 4 barras LED RGB en la pared del fondo y 2 máquinas de humo detrás, con una consola compacta. Al aire libre, todo IP65.
- **Por qué:** cubre las cuatro funciones (luz de cara, contra, efecto aéreo e impacto) con el mínimo de equipos y de potencia.
- **Aplica a:** Rig/patch
- **Contexto:** dj-movil, boda o fiesta en exterior, verbena
- **Configurable:** escala (multiplicador de unidades por superficie), exterior sí/no (activa el aviso IP65), temperatura del blanco de cara (por defecto 3000 K, rango 2700-5600).
- **En OrchidLights:** plantilla de proyecto «Plaza/fiesta» con grupos ya hechos (`Beams truss`, `Beams suelo`, `Estrobos`, `Cara`, `Contra`, `Fondo LED`). Los perfiles de QLC+ no dicen el IP, así que el aviso irá con un campo propio (aprox.).
- **Fuente:** Albelo, p. 13 (aforo), p. 42 (IP65, humo detrás), p. 43 (rig), p. 45-47 (modelos, entre ellos ADJ Jolt 300, Varytec Theater Spot 3000K y ChamSys QuickQ 20)
- **Solidez:** media

### R-TES-07 · Plantilla «festival mediano»
- **Regla:** 8 spots en el suelo al fondo del escenario, 8 washes (4 en el puente frontal y 4 en el medio), 28 beams (12 en el suelo y 4/6/6 en los puentes frontal, medio y trasero) y 13 cegadoras o strobe-wash (5/4/4 en los tres puentes). Los beams son el grueso de las cabezas.
- **Por qué:** con ese montaje caben ambientes muy distintos y sirve para un show entero.
- **Aplica a:** Rig/patch
- **Contexto:** concierto-pop, concierto-rock, festival
- **Configurable:** número de puentes (por defecto 3), proporción de beams.
- **En OrchidLights:** plantilla «Festival mediano»: tres puentes y suelo, un universo por zona (R-TES-02) y grupos tipo × posición (R-TES-56).
- **Fuente:** Caulín, p. 13-14
- **Solidez:** media

### R-TES-08 · Plantilla «electrónica en recinto singular»
- **Regla:** un beam centrado a contra justo detrás del DJ. Washes en el truss de contra para bañar el escenario y parte del público. Spots para el movimiento y para reforzar la luz sobre el DJ. Una fila de beams en el puente superior apuntando a la grada «para dar ritmo». PAR o cegadoras con humo hacia el público para los drops. 3 PC frontales cerrados a 6° sobre el DJ. Torres laterales que alternan pisos de spots y de cegadoras. Una fila de PAR LED bañando la arquitectura en vertical como base fija.
- **Por qué:** el DJ no se mueve. La cara se resuelve con una luz frontal estrecha y una contra, y todo lo demás trabaja para el ritmo y el espacio.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** electronica-club, festival al aire libre
- **Configurable:** con o sin capa arquitectónica; apertura del frontal al DJ (por defecto 6°, rango 4-15°).
- **En OrchidLights:** plantilla «DJ/electrónica»: grupos `Beam DJ`, `Beams público`, `Cegadoras drop`, `Frontal DJ` y `Arquitectura`. La capa de arquitectura es una Scene fija fuera del piloto, o con regla `role: look` de energía baja (aprox.).
- **Fuente:** Mérida, p. 29-30
- **Solidez:** media

### R-TES-09 · La mezcla de tipos de cabeza depende del género
- **Regla:** en electrónica y festival los beams son la mitad o más de las cabezas móviles (Mérida, ~27 de ~55; Caulín, 28 de 44). En pop narrativo de arena mandan los spots o perfiles (Anela: 91 Robe FORTE, 52 barras de píxel Colorado PXL Curve y 46 MAC One Beam, más o menos 2:1 sobre los beams).
- **Por qué:** el beam dibuja el aire y el ritmo; el perfil dibuja figuras, gobos y caras para contar algo.
- **Aplica a:** Rig/patch
- **Contexto:** electronica-club y festival frente a concierto-pop narrativo
- **Configurable:** proporción beam:spot:wash por género (por defecto: electrónica 2:1:0,5; pop narrativo 1:2:0,5). Las proporciones las he calculado yo a partir de los tres rigs.
- **En OrchidLights:** cuando el asistente proponga un rig desde la librería, que use la proporción del género declarado.
- **Fuente:** Mérida, p. 29-30; Caulín, p. 13; Anela, p. 19
- **Solidez:** baja (inferida de tres rigs; las fuentes no la formulan)

### R-TES-10 · Música tradicional o acústica: luz fija y cálida desde dos torres
- **Regla:** para un grupo acústico al aire libre, 8 PAR de descarga cálidos en dos torres a los lados del escenario (4 por torre), inclinados unos 50°. Se enfoca **cuando ya ha anochecido**, con una persona de referencia en el escenario: primero una torre y luego la otra en simetría. Sin mesa ni movimiento.
- **Por qué:** la función es dar calidez y que se vean las caras para que la letra llegue, no hacer efectos.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** folk, verbena, boda en ceremonia, teatro sencillo
- **Configurable:** temperatura (por defecto cálida, unos 3000 K) e inclinación (por defecto 50°, rango 35-60°).
- **En OrchidLights:** plantilla mínima «Acústico»: una sola Scene `Cálido general` y piloto apagado. El enfoque va al plano 3D con `rotation`/tilt.
- **Fuente:** Bartroli, p. 54-55
- **Solidez:** media

**B. Estructura del show y dramaturgia por canción**

### R-TES-11 · Antes de programar, saca el mapa de secciones del tema
- **Regla:** escribe primero el esquema temporal de la canción (en Caulín: intro 0:00-0:06, estrofa 1 0:06-0:33, pre-estribillo 0:33-0:48…) con el carácter musical de cada parte y su longitud en compases (por ejemplo, «estrofa 1: 8 compases; estrofa 2: 4»). Señala los puntos de cambio brusco. Los cues se derivan de ese mapa.
- **Por qué:** «toda la programación está construida en base a la acción»: cada efecto responde a lo que pasa en ese momento de la música.
- **Aplica a:** Chaser · Consola · Piloto
- **Contexto:** todos los shows con temas conocidos
- **Configurable:** granularidad del mapa (sección o compás).
- **En OrchidLights:** el asistente pide o construye una lista `{sección, inicio, compases, energía}` antes de crear funciones. Con ella genera un Show (timeline) o una cue list por tema. Para el piloto, el mapa da la `energy` y el `enter` de cada look.
- **Fuente:** Caulín, p. 11-12; Mérida, p. 38
- **Solidez:** alta

### R-TES-12 · Dentro de un tema, de menos a más
- **Regla:** empieza con luces fijas, planos cerrados, pocas unidades y colores suaves. Según avanza el tema, suma unidades, movimiento, intensidad y color. En los picos vale todo: haces cruzados, estrobo, colores más fríos y cambios más rápidos. Las pausas y los silencios se quedan casi vacíos.
- **Por qué:** sin margen para crecer, el pico no se nota.
- **Aplica a:** Scene · Chaser · EFX · Piloto
- **Contexto:** todos; especialmente electrónica, pop y rock. Energía baja → estático; alta → EFX y estrobo.
- **Configurable:** curva de crecimiento (lineal o en escalones por sección) y techo de unidades encendidas por nivel de energía (por defecto: baja ≤30 %, media ≤70 %, alta 100 %; los porcentajes son míos).
- **En OrchidLights:** en las reglas del piloto, los looks estáticos con pocos grupos llevan `energy: [low]` y los que llevan EFX y estrobo `energy: [high]`. El asistente no debería dar a un look de energía baja más de un tercio del rig (aprox.).
- **Fuente:** Mérida, p. 38; Caulín, p. 28 (estrofa 1 «muy sencilla») y p. 40 (estribillo 4, «el más luminoso de todos»); UNAM-Wall, p. 56 (temas lentos con luz baja, enérgicos con luz radiante)
- **Solidez:** alta

### R-TES-13 · Vacía la escena antes del golpe
- **Regla:** justo antes de una sección fuerte, baja la escena a casi negro. Que solo quede la luz de cara, cambiada de color, o nada. Caulín funde todo menos a las cantantes, que pasan a azul, antes del pre-estribillo 2, y deja el escenario «completamente a oscuras» antes del último estribillo.
- **Por qué:** cuanto menos luz hay antes, más pega la que entra después. «Vaciamos la escena de luz y así la iluminación del pre-estribillo 2 tiene más fuerza».
- **Aplica a:** Scene · Chaser · Piloto
- **Contexto:** todos; imprescindible en los drops de electrónica
- **Configurable:** duración del vacío (por defecto 1 compás, rango 1 tiempo-2 compases) y nivel que queda (por defecto solo cara al 30 %, rango 0-50 %).
- **En OrchidLights:** look de `role: look`, `enter: break`, con solo el grupo de cara. Con el piloto, el `break` previo al `drop` debería entrar siempre. En consola, un botón `flash` de «Vacío» encima de todo (aprox.: hoy no hay forma nativa de bajar todo menos un grupo; una Scene con dimmers a 0 en modo `override` sobre los grupos de efecto).
- **Fuente:** Caulín, p. 35 y p. 39; Motomami, p. 52 («compresión cromática»: sin luz difusa, solo un halo sobre la artista en fondo casi negro, y después «liberación lumínica»)
- **Solidez:** alta

### R-TES-14 · Pre-estribillo: tensión y resolución alternas
- **Regla:** en la **tensión**, los beams de suelo suben del frente al cenit, la escena se tiñe de rojo, el gobo de los spots corre del centro hacia los lados y a las cantantes las iluminan beams (luz dura). En la **resolución**, la escena se aclara, todo pasa a ámbar y los beams bajan 45° hacia el público (posición abierta). Cada cambio de atmósfera lleva un flash de cegadoras. Se alterna dos veces: T-R-T-R.
- **Por qué:** la música plantea y resuelve dos veces. Subir es tensión; abrir hacia el público es descarga.
- **Aplica a:** Scene · EFX · Consola
- **Contexto:** concierto-pop, concierto-rock; energía media que va subiendo
- **Configurable:** color de la tensión (por defecto rojo) y de la resolución (por defecto ámbar); ángulo de la resolución (por defecto 45° hacia el público).
- **En OrchidLights:** dos Collections (`Tensión`, `Resolución`), cada una con su posición, color y chase de gobo, dentro de un marco solo, más un botón `flash` de cegadoras. Con el piloto: dos looks `enter: phrase` y un `accent` en cada cambio de frase.
- **Fuente:** Caulín, p. 31-33
- **Solidez:** media

### R-TES-15 · Cada bloque de canción tiene su familia de color
- **Regla:** el estribillo hereda la paleta del pre-estribillo que lo prepara. En Caulín, al pre-estribillo 1 (rojizo y ámbar) le sigue el estribillo 1 en rojo, ámbar y blanco; al pre-estribillo 2 (turquesa y verde), el estribillo 2 en turquesa, verde y blanco. La familia cambia al empezar el bloque siguiente, no dentro del bloque.
- **Por qué:** la continuidad cromática se lee como un relato; cambiar de color a cada sección se lee como ruido.
- **Aplica a:** Paleta · Piloto
- **Contexto:** pop, rock; también sets de DJ (familia por tema)
- **Configurable:** alcance de la familia (`bloque` por defecto, `tema`, `sección`).
- **En OrchidLights:** en el piloto, la capa `color` cambia en `enter: section` y no en `bar` ni en `phrase`. El asistente crea las paletas en pares o tríos de la misma familia (`Rojo·Ámbar·Blanco`, `Turquesa·Verde·Blanco`).
- **Fuente:** Caulín, p. 33 y p. 36
- **Solidez:** media

### R-TES-16 · Si la sección se repite, repite las posiciones y cambia solo el color
- **Regla:** en la segunda vuelta de una sección, conserva posiciones y movimientos y cambia la paleta. Según Caulín, eso basta para que se perciba «completamente distinta».
- **Por qué:** se programa la mitad y se ahorra al público un cambio de geometría gratuito.
- **Aplica a:** Paleta · EFX · Consola · Piloto
- **Contexto:** todos
- **Configurable:** qué se conserva en la repetición (`posición+movimiento` por defecto).
- **En OrchidLights:** es justo el reparto de capas: la posición y el EFX siguen y se cambia la paleta en `override`. El asistente debería crear la variante de color en lugar de duplicar la Collection.
- **Fuente:** Caulín, p. 36
- **Solidez:** media (una fuente, pero encaja exactamente con la arquitectura de capas)

### R-TES-17 · El último estribillo es el más luminoso
- **Regla:** en el estribillo final, todos los beams en blanco, alternando pares e impares al ritmo. Los washes iluminan las caras con un blanco «un poco dorado» para que destaquen entre tanto blanco. Cada spot lleva un color distinto hacia el público (un arcoíris), con gobo, y hace una ola de tilt secuencial con un chase de dimmer a la misma frecuencia.
- **Por qué:** el clímax suma a la vez brillo, variedad y movimiento.
- **Aplica a:** Scene · EFX · Chaser
- **Contexto:** concierto-pop, concierto-rock; energía alta
- **Configurable:** permitir o no el arcoíris en el clímax (por defecto sí, solo en el último estribillo o el último drop); tono de la luz de cara (por defecto blanco cálido o dorado).
- **En OrchidLights:** Collection `Clímax` = Scene de beams en blanco + chaser par/impar en Beats (R-TES-41) + EFX de ola en spots (R-TES-42) + Scene de cara en blanco dorado. Regla de piloto: `role: look, energy: [high], enter: drop, weight: 1` (rara).
- **Fuente:** Caulín, p. 40
- **Solidez:** media

### R-TES-18 · Estrobo que se acumula en el clímax
- **Regla:** al final del estribillo, suma capas de estrobo una tras otra: primero los washes sobre las cantantes, luego las cegadoras y después los beams hacia el público. En una intro de pulsos marcados, cuatro estrobos distintos que cambian cada 8 pulsos (32 en total), cada uno en un grupo y una posición diferentes.
- **Por qué:** la tensión crece por acumulación, no por un único golpe.
- **Aplica a:** Chaser · Piloto · Consola
- **Contexto:** concierto-pop, concierto-rock, electronica-club; energía alta
- **Configurable:** pulsos por capa (por defecto 8, rango 4-16) y número de capas (por defecto 3, rango 2-4).
- **En OrchidLights:** un chaser en Beats con pasos de `hold` 8 tiempos, cada uno arrancando la Scene de estrobo de un grupo y sin parar la anterior (en QLC+, Collections acumulativas como pasos). En consola, flashes por grupo de estrobo en un mismo marco no solo.
- **Fuente:** Caulín, p. 27 y p. 35
- **Solidez:** media

### R-TES-19 · Una entrada muy intensa, en blanco
- **Regla:** si el tema arranca a tope, hazlo en blanco y deja el color para después. Un golpe de blanco intenso sobre el público al final de un tema también funciona como impacto.
- **Por qué:** en blanco las luminarias dan todo lo que tienen, y así el color queda libre para más adelante.
- **Aplica a:** Scene · Paleta
- **Contexto:** concierto-pop, concierto-rock, electrónica
- **Configurable:** color de apertura (por defecto `blanco`).
- **En OrchidLights:** el asistente no aplica paleta de color a los looks de `enter: drop` de la primera sección; la capa `color` queda vacía hasta la sección siguiente.
- **Fuente:** Caulín, p. 27; Buxó, p. 4 («una llum blanca i de molta intensitat projectada sobre el públic el final d'un tema … pot provocar una sensació impactant»)
- **Solidez:** media

### R-TES-20 · El final de un tema: lleno, solo la cara, negro
- **Regla:** en el último tramo, enciende casi todo parpadeando al ritmo: spots 30° hacia el cielo sin gobo, beams del techo al público y beams de suelo 45° hacia fuera. En el penúltimo golpe apágalo todo menos la luz de cara (ya posicionada) sobre los artistas. En el último golpe, **negro total** en escenario y público. Motomami cierra *De plata* con un «pleno» de todos los laterales y estrobos y después cierra el frontal hasta aislar a la artista.
- **Por qué:** el contraste entre el máximo y el negro remata el tema y da el «fin» al público.
- **Aplica a:** Consola · Scene
- **Contexto:** pop, rock, show con banda; en sets de DJ, al final del set
- **Configurable:** pasos del final (`pleno→cara→negro` por defecto, o `pleno→negro`).
- **En OrchidLights:** cue list `Final` de tres pasos disparada a mano (el piloto no puede predecir el final de un tema), más un botón `flash` de Blackout. Al terminar, el piloto vuelve a `energy: low`.
- **Fuente:** Caulín, p. 41-42; Motomami, p. 47
- **Solidez:** alta

### R-TES-21 · Puente o sección de contraste: luz que conmuta, no que se mueve
- **Regla:** en el puente, las luces funcionan «como interruptores»: sin movimiento visible, golpes secos de beams laterales que dejan sombras muy marcadas, contraluces y un único foco frontal en las cantantes. Todas las posiciones van preparadas en negro.
- **Por qué:** el puente crea contraste y deja un hueco para que el último estribillo tenga más fuerza.
- **Aplica a:** Scene · Chaser · Piloto
- **Contexto:** pop, rock; secciones `break`
- **Configurable:** permitir movimiento en el break (por defecto `no`).
- **En OrchidLights:** los looks con `enter: break` no deberían contener EFX. Si no hay operador, serán Scenes de luz lateral con fades de 0 ms. Si lo hay, botones `flash` por grupo lateral.
- **Fuente:** Caulín, p. 38-39
- **Solidez:** media

### R-TES-22 · Golpes de la banda: flashes por grupo, de izquierda a derecha
- **Regla:** marca los golpes concretos (platillos, entradas del bajo) con flashes de grupos ordenados en el espacio. Caulín usa tres flashes turquesa de los beams frontales, de izquierda a derecha y de dos en dos, y para tres golpes de bajo los beams del techo, puente a puente, en magenta, turquesa y blanco.
- **Por qué:** recorrer el espacio dirige la mirada y hace visible el ritmo concreto del tema.
- **Aplica a:** Consola · Chaser
- **Contexto:** con banda en directo; DJ con acentos fijos
- **Configurable:** orden del recorrido (`izq→der` por defecto, `centro→fuera`, `fondo→frente`) y tamaño del grupo (por defecto 2).
- **En OrchidLights:** botones `flash` por subgrupo de posición en un marco «Acentos». Para un recorrido fijo, un chaser `single` de 3 pasos con hold de 1 tiempo.
- **Fuente:** Caulín, p. 28
- **Solidez:** media

### R-TES-23 · Mover en negro («ajustes invisibles»)
- **Regla:** cualquier cambio de posición, de enfoque o de color de rueda que no deba verse se hace **antes** de encender el foco, con el dimmer a 0.
- **Por qué:** una cabeza que barre hasta su sitio delante del público estropea el golpe. En el puente de Caulín, todas las posiciones se preparan antes de que los focos se enciendan.
- **Aplica a:** Chaser · Scene · Consola
- **Contexto:** todos
- **Configurable:** antelación del pre-movimiento (por defecto 1 tiempo, rango 0,5 tiempos-1 compás).
- **En OrchidLights:** QLC+ no tiene «move in black» nativo. El asistente crea los cues de golpe como un chaser de 2 pasos (dimmer 0 con la posición nueva, y después los dimmers). Un linter avisa cuando una Scene con dimmer > 0 cambia pan o tilt respecto a la anterior en un look de `enter: drop` (aprox.).
- **Fuente:** Caulín, p. 26 y p. 38
- **Solidez:** alta

### R-TES-24 · El arco del evento: apertura, cresta, descanso y cierre
- **Regla:** planifica el evento entero como una curva. **Apertura** con la entrada del público. **Cresta**, que va «de menos a más» hasta el punto más alto. Un **descanso** programado entre la cresta y el cierre, en el que un artista o un cambio de repertorio rebaja la exaltación por seguridad. **Cierre** con un bis de 2-3 temas. Los cambios de set no deben pasar de 15 minutos y se cubren con música adecuada. En la fiesta de Albelo, el orden es DJ, monólogo, rock, DJ, artista principal y DJ de cierre: «progresión en la intensidad».
- **Por qué:** mantiene al público y evita que la masa se descontrole.
- **Aplica a:** Piloto · Consola
- **Contexto:** festival, boda, fiesta, corporativo con varios actos
- **Configurable:** fases y su techo de energía (por defecto: apertura ≤ mid, cresta high, descanso ≤ mid, cierre high).
- **En OrchidLights:** un «techo de energía» por fase del evento en `autopilot` (hoy hay energía fijada a mano; habría que añadir un techo temporal, aprox.). Una Scene `Entreacto` con energía baja para los cambios de set.
- **Fuente:** Gasca, p. 57 (cambios ≤15 min), p. 58-59 (arco y bis); Albelo, p. 11
- **Solidez:** alta

### R-TES-25 · La intensidad global sigue la tensión dramática
- **Regla:** dibuja la curva de luminosidad de todo el show según el argumento. En *The Wall Live*, la luz baja a medida que sube el muro, hasta dejar solo a Waters bajo un seguidor antes de los últimos ladrillos. El segundo acto empieza en penumbra y la luz vuelve a subir hacia *The Trial*, que es totalmente rojo. El punto más oscuro va justo antes del clímax final.
- **Por qué:** las «subidas y bajadas en los niveles de iluminación» dan dinamismo y emoción.
- **Aplica a:** Piloto · Consola
- **Contexto:** conciertos conceptuales, pop narrativo, teatro musical
- **Configurable:** curva global (`libre` por defecto, `en V` o `ascendente`).
- **En OrchidLights:** para un show conceptual, un grand master o un techo de energía por tema según la setlist. Herramienta propuesta: curva de energía por tema en la setlist (ver Ideas).
- **Fuente:** UNAM-Wall, p. 56-57 y p. 68-70
- **Solidez:** media

### R-TES-26 · En pop narrativo, transiciones lentas y encadenadas
- **Regla:** date tiempo en las transiciones: actos instrumentales, coreografías, un telón que sube muy despacio y transiciones de pantalla encadenadas, nunca cortes secos.
- **Por qué:** el concierto se vive como un relato continuo y no como una sucesión de canciones.
- **Aplica a:** Chaser · Consola
- **Contexto:** concierto-pop narrativo, teatro musical, boda (ceremonia)
- **Configurable:** fade de transición entre temas (por defecto 3 s, rango 0-20 s; la fuente no da cifra).
- **En OrchidLights:** en contexto «narrativo», el asistente pone fades largos entre looks de tema y no usa `enter: bar` para la capa `look`.
- **Fuente:** Anela, p. 12 y p. 17
- **Solidez:** media

### R-TES-27 · Diseña la primera imagen
- **Regla:** la entrada del artista es un cue en sí misma: de la oscuridad o de un telón a la revelación. Motomami abre con una luz difusa baja en la que solo destacan los cascos iluminados; Anela, con el telón translúcido bajado y luz posterior; Ye, con el telón que cae y el escenario que se enciende «como un globo terráqueo en rotación».
- **Por qué:** el público fija la primera impresión del artista. Alan Freed creía que los intérpretes «olvidaban la importancia de hacer una entrada».
- **Aplica a:** Consola · Scene
- **Contexto:** concierto, boda (entrada de los novios), corporativo (entrada del ponente)
- **Configurable:** tipo de entrada (`revelación desde negro` por defecto, `contraluz/silueta` o `pleno`).
- **En OrchidLights:** un botón «Entrada» en su propio marco, como cue list de 2-3 pasos (negro, contraluz, frente). En plantillas de boda, «Entrada novios».
- **Fuente:** Zevallos, p. 52-53; Motomami, p. 35; Anela, p. 34; Kanye, p. 15 (nota 20)
- **Solidez:** media

**C. Color**

### R-TES-28 · Un color dominante por tema
- **Regla:** cada tema tiene un color que domina el escenario (en Coldplay Live 2012: *In My Place* azul, *Yellow* amarillo, *Viva la Vida* violeta, *Clocks* rojo), acompañado de blanco o neutros. Un show conceptual puede tener un color de firma: en *The Wall*, el rojo está en «más de un 85 % del concierto», con negro, blanco y gris. Desde su segunda gira, Coldplay usa «luz cromática para cada tipo de canción».
- **Por qué:** un color dominante se recuerda y se asocia al tema; muchos colores a la vez no dicen nada.
- **Aplica a:** Paleta · Piloto
- **Contexto:** concierto-pop, concierto-rock; en sets de DJ, por tema o por bloque
- **Configurable:** número de tonos por look (por defecto 1 dominante + 1 acento + blanco, rango 1-4) y color de firma del show (opcional).
- **En OrchidLights:** el asistente crea las paletas como pares «dominante + acento». El piloto mantiene la capa `color` al menos una sección (`hold.min` ≥ 8 compases, valor mío).
- **Fuente:** Hidalgo, p. 55 y p. 58; UNAM-Wall, p. 57-58 y p. 70
- **Solidez:** alta

### R-TES-29 · Tabla color → emoción por defecto, editable y occidental
- **Regla:** usa como punto de partida, nunca como ley: **azul** = paz, reflexión, serenidad, introspección, amplitud, aunque también melancolía; **rojo** = amor, pasión, fuerza, vitalidad, pero también violencia y excitación (sube el pulso); **violeta** = madurez, poder, magia y ambivalencia entre furia y calma; **amarillo** = alegría, optimismo, diversión, calidez solar, pero también celos o enfermedad; **naranja** = sociabilidad, extroversión; **rosa** = ternura; **gris** = ánimo bajo, calma, espera. Fríos para lo triste, misterioso o nostálgico; cálidos para lo alegre y pasional; neutros para la calma o la espera.
- **Por qué:** es la convención con la que la mayoría del público occidental leerá la luz.
- **Aplica a:** Paleta · Piloto
- **Contexto:** todos
- **Configurable:** **sí, la tabla entera**, con presets culturales (`occidental` por defecto). El blanco es luto en China o Japón y pureza en Occidente.
- **En OrchidLights:** cada paleta lleva etiquetas de emoción; el asistente elige por la emoción declarada del tema y el piloto puede sesgar `weight` por emoción. La tabla vive en los ajustes del proyecto.
- **Fuente:** Hidalgo, p. 34-36 (Heller; García; el blanco en China), p. 48 (Tornquist: efectos psicofisiológicos de la luz de color), p. 80 (el blanco en Japón)
- **Solidez:** media (literatura secundaria de psicología del color)

### R-TES-30 · Lo medido en Coldplay, como orientación
- **Regla:** 100 universitarios de Sevilla (20-35 años) asociaron: **azul** → nostalgia 28 %, alegría 19 %, diversión 11 %; **amarillo** → nostalgia 26 %, alegría 17 %, felicidad 8 %; **violeta** → alegría 26 %, diversión 20 %, felicidad 15 %, orgullo 9 %; **rojo** → amor 18 %, placer 13 %, diversión 10 %; **blanco y negro** → nostalgia 32 %, tristeza 27 %. En el grupo de discusión, el rojo dio pasión 30 % y fuerza 20 %, y el violeta fuerza y motivación 30 % cada una, sin ninguna emoción negativa. Para himnos de energía alta y emoción positiva, prioriza **rojo** o **violeta**; azul y amarillo son ambiguos y los decide la música.
- **Por qué:** es el único dato empírico del lote que pone en relación luz de concierto y emoción.
- **Aplica a:** Paleta · Piloto
- **Contexto:** concierto-pop, concierto-rock
- **Configurable:** sí: son pesos por defecto, no reglas.
- **En OrchidLights:** pesos de partida para el sorteo de la capa `color` según la emoción objetivo (por ejemplo, `himno` → rojo y violeta `weight: 3`, azul y amarillo `weight: 1`; los pesos son míos).
- **Fuente:** Hidalgo, p. 60 (muestra), p. 65-67 (encuesta), p. 69-77 (grupo de discusión)
- **Solidez:** baja-media (muestra local y pequeña, música y letra mezcladas con el color)

### R-TES-31 · La música manda: el color refuerza y el contrapunto va a propósito
- **Regla:** elige un color congruente con la energía del tema. Ante un violeta en un tema muy potente, un participante dijo «yo hubiese puesto un color más cálido, porque a mí ese color me tranquiliza». Música, letra, recuerdos y confeti pesan más que el color, y un color que contradice la música desorienta. El contrapunto (luz que va contra la música) es un recurso legítimo pero **deliberado**.
- **Por qué:** el público no aísla el color, lo lee junto con la música.
- **Aplica a:** Paleta · Piloto
- **Contexto:** todos
- **Configurable:** modo de relación luz-música: `refuerzo` (por defecto), `paralelismo` o `contrapunto`.
- **En OrchidLights:** en `refuerzo`, el piloto no elige paletas frías y calmas en `energy: high` salvo que el diseñador lo marque. En `contrapunto`, invierte el sesgo.
- **Fuente:** Hidalgo, p. 76, p. 81-82 y p. 86; Zevallos, p. 82 (reforzamiento, paralelismo y contrapunto entre música y corporalidad o visualidad)
- **Solidez:** media

### R-TES-32 · Desatura para la tristeza y devuelve el color para la liberación
- **Regla:** el momento más triste puede ir casi en monocromo (blanco, gris, ciclorama blanco o gris oscuro). El color vuelve con la liberación. El mismo vídeo en blanco y negro produjo emociones mayoritariamente negativas; en color, más emociones y más positivas (en *Yellow*, la tristeza pasó del 37 % al 10 %).
- **Por qué:** la ausencia de color se lee como ánimo bajo o abatimiento, y el color «te abre la mente».
- **Aplica a:** Paleta · Scene · Piloto
- **Contexto:** pop, rock, baladas; boda (momento emotivo)
- **Configurable:** saturación mínima en energía baja (por defecto libre; preset `balada` = desaturado).
- **En OrchidLights:** paletas `Blanco frío`, `Gris` y `Blanco cálido` como color de los looks `energy: [low]` con emoción triste; la paleta saturada entra en `enter: section` al subir de energía.
- **Fuente:** Hidalgo, p. 68, p. 70, p. 72-73 y p. 84; Motomami, p. 46-47 (*De plata*: color constante en el blanco del ciclorama, que acaba gris oscuro)
- **Solidez:** media

### R-TES-33 · Rock: primarios fuertes en el tema potente, haces quietos en el solo melancólico
- **Regla:** en rock, colores primarios fuertes. Para el carácter melancólico, azul (las giras de Springsteen y Jackson Browne). En un número potente, focos rojos y dorados en vaivén sobre la banda. En un solo melancólico, se corta a «unos cuantos haces de luz muy quietos».
- **Por qué:** el movimiento y la saturación siguen a la dinámica; la quietud subraya al solista.
- **Aplica a:** Paleta · EFX · Scene
- **Contexto:** concierto-rock
- **Configurable:** amplitud del vaivén (por defecto pequeña; la fuente no da cifra).
- **En OrchidLights:** look `Vaivén rojo-oro` = EFX `Line` horizontal lento (aprox. 1 vaivén cada 2 compases) en washes con paleta rojo y ámbar, `energy: [high]`. Look `Solo` = Scene de 2-4 beams fijos sobre el solista, `energy: [low]`, sin EFX.
- **Fuente:** Hidalgo, p. 46 (cita de Forman et al., 1982)
- **Solidez:** media

### R-TES-34 · Caras: nunca en verde saturado
- **Regla:** la luz de cara es blanca, blanca cálida o dorada, o melocotón (el tono que más favorece a la piel). Un verde intenso o pálido da «aspecto enfermizo» y vuelve grises los colores; el azul oscuro también los apaga, y el rojo «destruye el color» (por eso se ve tanto en discotecas). En un look saturado, conserva una luz de cara neutra o ligeramente teñida: Caulín ilumina a cada cantante con dos washes, uno blanco y otro «levemente tintado» de verde o azul desaturado. En el clímax, ilumina las caras con wash para que se vean los gestos.
- **Por qué:** el público mira caras; una cara verde o invisible arruina cualquier look.
- **Aplica a:** Scene · Paleta · Consola
- **Contexto:** todos con artista (no tanto en DJ de club)
- **Configurable:** tono de cara (por defecto blanco cálido; rango 2700-5600 K o melocotón) y máximo de saturación en el grupo de cara (por defecto 30 %).
- **En OrchidLights:** el grupo `Cara` queda **fuera** de las paletas en `override` (la paleta solo lleva canales de color de los grupos de efecto). Un linter avisa si una Scene pone el grupo de cara en verde o azul saturados.
- **Fuente:** Hidalgo, p. 47; Caulín, p. 28 y p. 40
- **Solidez:** alta

### R-TES-35 · Contraste de temperatura entre figura y fondo
- **Regla:** en un look cálido, la figura con luz fría, y al revés. En *Bulerías*, luz difusa cálida en contraste con un «foco de búsqueda» blanco frío que sigue a la artista. En Anela, los cálidos en movimiento sugieren energía y la luz fría concentrada en el centro, introspección y revelación.
- **Por qué:** la diferencia de temperatura separa la figura del fondo aunque el color del fondo sea intenso.
- **Aplica a:** Paleta · Scene
- **Contexto:** pop, rock, teatro musical
- **Configurable:** activar el contraste automático (por defecto sí con artista y no en DJ).
- **En OrchidLights:** cuando la capa `color` aplica una paleta cálida a los grupos de efecto, el asistente propone para `Cara` la variante fría, y al revés.
- **Fuente:** Motomami, p. 53; Anela, p. 22
- **Solidez:** media

### R-TES-36 · El color sólido aplana y el degradado da profundidad
- **Regla:** un solo color saturado en todo el rig anula la profundidad y convierte al artista en una silueta recortada sobre el vacío (la lectura «gráfica» o bidimensional). Un degradado da perspectiva atmosférica: degradado radial cálido para centrar la mirada, degradado frío con transiciones duras para un fondo de alto contraste. Con grupos por puente, los beams de los tres puentes en tres colores distintos forman un degradado.
- **Por qué:** la misma paleta produce dos espacios distintos según cómo se reparte.
- **Aplica a:** Paleta · RGBMatrix · Scene
- **Contexto:** pop, electrónica
- **Configurable:** reparto (`sólido` o `degradado por profundidad` o `degradado radial`).
- **En OrchidLights:** RGBMatrix `Gradient` en barras y píxel; para cabezas, una Scene con el tono escalonado por grupo de puente (frontal, medio y trasero). El asistente debería ofrecer las dos variantes de cada paleta.
- **Fuente:** Motomami, p. 36-37; Caulín, p. 23
- **Solidez:** media

### R-TES-37 · No avises solo con el color
- **Regla:** cualquier cambio que el público u operador deba percibir (cambio de sección, aviso, botón) no puede depender únicamente del color: acompáñalo de un cambio de intensidad, de posición, de ritmo o de un texto.
- **Por qué:** cada receptor tiene filtros, y el daltónico no ve determinados colores, así que un mensaje solo cromático se le altera o se le anula.
- **Aplica a:** Paleta · Consola · Piloto
- **Contexto:** todos
- **Configurable:** no.
- **En OrchidLights:** el asistente no crea dos looks consecutivos que solo se diferencian en el color dentro de un cambio de `section` (exige además intensidad o posición). Los botones de consola llevan siempre `caption` además de `background`.
- **Fuente:** UNAM-Wall, p. 28-29 (los «filtros» de Munari)
- **Solidez:** media

### R-TES-38 · Picos fríos en techno, cálidos en lo ritual
- **Regla:** en techno o electrónica, los momentos más potentes llevan colores **más fríos**, blanco y cambios rápidos. En pop ritual o místico, el pico de energía es **cálido**: rojos, ámbares y naranjas («fuego, energía primitiva»), con la luz lateral alta abriéndose hacia el público. Lo íntimo y litúrgico va en blancos fríos y cremas.
- **Por qué:** el código del género pesa más que la psicología del color genérica.
- **Aplica a:** Paleta · Piloto
- **Contexto:** electronica-club frente a concierto-pop o ritual
- **Configurable:** temperatura del pico por género (por defecto: electrónica → frío o blanco; pop o rock → cálido).
- **En OrchidLights:** preset de paletas por género; el piloto pondera la capa `color` con `energy: [high]` hacia frío o cálido según el género del proyecto.
- **Fuente:** Mérida, p. 38; Anela, p. 20 y p. 22
- **Solidez:** media

**D. Posiciones, movimiento y EFX**

### R-TES-39 · Antes de programar canciones, una paleta de posiciones e intensidades por tipo de foco
- **Regla:** graba posiciones base por grupo antes de diseñar ningún tema. **Spots**: 4 inclinaciones de tilt, de la vertical a la horizontal hacia el público. **Washes**: 3 posiciones (público, línea de cantantes, cenital). **Beams de suelo**: vertical, abanico de 45° hacia fuera y varias inclinadas hacia el centro («casa» o tienda de campaña). **Beams aéreos**: vertical y hacia el público. **Haz**: abierto, intermedio y cerrado. **Intensidad**: 5 niveles (0, 25, 50, 75 y 100 %). Después, los efectos van encima de esas posiciones.
- **Por qué:** con una paleta pequeña y nombrada, cada tema se monta combinando y la consola se maneja a ciegas.
- **Aplica a:** Scene · EFX · Consola · Piloto
- **Contexto:** todos con cabezas móviles
- **Configurable:** juego de posiciones por tipo (este por defecto); niveles de intensidad (por defecto 5).
- **En OrchidLights:** el asistente genera Scenes de posición (`role: position`) por grupo con los nombres `Vertical`, `Público`, `Cantantes`, `Cenital`, `Casa`, `Abanico 45°`, calculadas desde el plano 3D (posición e `invertTilt`). En consola, un marco solo de posiciones por tipo de foco.
- **Fuente:** Caulín, p. 23-24; Mérida, p. 37 (primero posiciones por grupo, después efectos)
- **Solidez:** alta

### R-TES-40 · El movimiento rítmico se queda cerca de su posición base
- **Regla:** sobre beams apuntando al público, usa un efecto de pan y tilt «modificado para que no se desvíen mucho» de la posición `Público`, con un parpadeo de dimmer al ritmo encima.
- **Por qué:** el efecto anima sin que el look pierda su forma ni ciegue en sitios no previstos.
- **Aplica a:** EFX
- **Contexto:** pop, rock, electrónica; energía media-alta
- **Configurable:** amplitud del EFX alrededor de la base (por defecto pequeña: `width`/`height` 10-25 sobre 127, valor mío; la fuente no da cifra).
- **En OrchidLights:** EFX `Circle` o `Eight` centrado (offset) en la posición `Público`, con width y height pequeños, propagación `Parallel` o `Serial`, y velocidad en Beats (aprox. 1 ciclo por compás).
- **Fuente:** Caulín, p. 33
- **Solidez:** media

### R-TES-41 · Alternancia par/impar al ritmo
- **Regla:** en los estribillos, encendido intermitente al ritmo de los fixtures pares contra los impares: en los beams del techo, en los spots de contra y en los beams de suelo verticales.
- **Por qué:** es la forma más barata de convertir un look estático en un look con pulso.
- **Aplica a:** Chaser · RGBMatrix
- **Contexto:** pop, rock, electrónica; energía alta
- **Configurable:** reparto (`par/impar` por defecto, `mitades` o `aleatorio`) y subdivisión (por defecto 1 tiempo, rango ½-2 tiempos).
- **En OrchidLights:** chaser `loop` en Beats de 2 pasos (Scene pares / Scene impares) con `hold` de 1 tiempo y fades de 0. En barras de píxel, RGBMatrix con un script alterno (aprox.).
- **Fuente:** Caulín, p. 33 y p. 40
- **Solidez:** media

### R-TES-42 · La ola: tilt secuencial más chase sincronizado
- **Regla:** cada spot sube y baja un poco el tilt, uno tras otro, formando una ola, con un chase de dimmer que enciende y apaga **a la misma frecuencia** que la ola.
- **Por qué:** el desfase espacial convierte una fila de cabezas en un único gesto.
- **Aplica a:** EFX · Chaser
- **Contexto:** pop, rock, electrónica; energía alta
- **Configurable:** amplitud del tilt (pequeña por defecto) y desfase entre cabezas (por defecto 360/n).
- **En OrchidLights:** EFX `Line` vertical, propagación `Serial`, desfase 360/n y velocidad en Beats, más un chaser de dimmer de n pasos con el mismo periodo total.
- **Fuente:** Caulín, p. 40
- **Solidez:** media

### R-TES-43 · El fondo de estrofa: gobo con textura y un chase lento
- **Regla:** en la estrofa tranquila, los spots proyectan en la pared trasera un gobo con textura en un color suave (naranja) y encima un chase de dimmer que los va subiendo uno a uno al ritmo. Para crear tensión, el chase pasa a ir **del centro hacia los lados**.
- **Por qué:** da «un fondo tranquilo pero con cierto movimiento» sin robar la atención a las voces.
- **Aplica a:** Chaser · Scene
- **Contexto:** pop, rock; energía baja-media
- **Configurable:** dirección del chase (`izq→der` o `centro→fuera` para la tensión) y velocidad (por defecto 1 paso por tiempo).
- **En OrchidLights:** Scene de posición `Fondo` con gobo y color, más un chaser en Beats sobre los dimmers; look `energy: [low]`.
- **Fuente:** Caulín, p. 28 y p. 31
- **Solidez:** media

### R-TES-44 · Prisma y gobo girando: cilindro o estrella
- **Regla:** gobo de línea recta con un prisma de 6 caras girando a ~30 rpm, y el gobo girando a 30 rpm o menos **en el mismo sentido**: sale un cilindro que gira. En **sentido contrario**, una estrella de 6 puntas.
- **Por qué:** es una receta concreta y reproducible con spots de gama media.
- **Aplica a:** Scene
- **Contexto:** dj-movil, club, fiesta
- **Configurable:** velocidades (por defecto 30 rpm).
- **En OrchidLights:** Scene con los canales de rotación de prisma y de gobo. Los valores DMX que corresponden a 30 rpm dependen de cada perfil (aprox.: buscar en `fixtures/{id}` los rangos de rotación).
- **Fuente:** Cuautle, p. 60
- **Solidez:** media

### R-TES-45 · Simetría en espejo
- **Regla:** las cabezas de posiciones simétricas (izquierda y derecha) se mueven en espejo invirtiendo el pan de un lado. Con 12 cabezas controladas en espejo, Cuautle afirma que «un escenario con por lo menos 50 equipos de iluminación queda muy bien ambientado».
- **Por qué:** la simetría lee como intención y multiplica el efecto con poco control.
- **Aplica a:** EFX · Rig/patch
- **Contexto:** todos
- **Configurable:** espejo `izq/der` (por defecto sí), `frente/fondo` (no).
- **En OrchidLights:** `invertPan` en `plan/fixtures/{id}` para las cabezas del lado opuesto, o el sentido invertido por fixture en el EFX. El asistente lo activa al patchear pares simétricos.
- **Fuente:** Cuautle, p. 61 (invertir PAN y TILT desde el menú del foco), p. 91 y p. 94
- **Solidez:** media

### R-TES-46 · Movimiento y cambios en la jerarquía métrica: compás, frase, sección
- **Regla:** los cambios de movimiento se articulan como mínimo **en el compás**; las frases de movimiento siguen las frases musicales y los cambios grandes, la macroforma.
- **Por qué:** en danza, «el nivel métrico mínimo que se articula en los pasos del movimiento coreografiado es el nivel del compás». La luz en movimiento es coreografía.
- **Aplica a:** Piloto · EFX
- **Contexto:** todos
- **Configurable:** nivel mínimo por capa (por defecto: `position` en compás, `look` en frase, `color` en sección).
- **En OrchidLights:** valores por defecto de `enter` por rol: `position: bar`, `look: phrase`, `color: section`, `accent: bar`.
- **Fuente:** Zevallos, p. 83 (cita de Martínez y Epele sobre danza; aplicarlo a la luz es inferencia mía)
- **Solidez:** baja-media

### R-TES-47 · Geometrías de elevación y la «cortina descendente»
- **Regla:** para momentos de elevación o epifanía: haces radiales, abanicos simétricos, composiciones circulares, haces ascendentes y diagonales que forman una «cúpula» de luz. Para marcar transiciones del relato, la «cortina de luz descendente»: haces perfectamente alineados, ligeramente hacia abajo y hacia el público, como lluvia, en el color de la escena. Con humo.
- **Por qué:** la geometría simétrica se asocia a lo sagrado y la cortina al paso de un estado a otro.
- **Aplica a:** Scene · EFX
- **Contexto:** pop narrativo, boda (primer baile), corporativo (revelación)
- **Configurable:** color de la cortina (por defecto el de la escena) e inclinación (ligera hacia el público; la fuente no da grados).
- **En OrchidLights:** posiciones `Abanico`, `Cúpula` (tilt hacia el centro alto) y `Cortina` (todos paralelos, tilt ~10-20° hacia el público; grados míos) calculadas desde el plano. Regla de piloto: `role: position, enter: section`.
- **Fuente:** Anela, p. 21-23
- **Solidez:** media

### R-TES-48 · Seguidor que se abre: de lo individual a lo colectivo
- **Regla:** un haz estrecho de contornos definidos persigue a la artista sobre un fondo casi negro. Hacia el final, el haz se abre hasta cubrir a todo el cuerpo de baile con contorno difuminado.
- **Por qué:** el tamaño del haz cuenta el paso de la soledad a la comunidad.
- **Aplica a:** Scene · Chaser
- **Contexto:** pop con baile, boda (primer baile), corporativo
- **Configurable:** zoom inicial y final (por defecto el mínimo y el máximo del foco).
- **En OrchidLights:** dos Scenes del mismo spot (zoom o iris cerrado y abierto, foco nítido y difuso) en un chaser con un fade largo (aprox. 4-8 s). La posición del artista la marca el operador (XY pad).
- **Fuente:** Motomami, p. 52-53
- **Solidez:** media

**E. Estrobo, cegadoras y humo**

### R-TES-49 · Cegadoras: solo en los picos, y también como luz de servicio
- **Regla:** las cegadoras apuntan al público y se reservan para «los momentos más álgidos» (drops, finales de estribillo) y para dar fuerza a los cambios de atmósfera. Combinadas con humo, «crean haces de luz muy limpios hacia el público» para reforzar los drops. Sirven también para **iluminar al público** si hay que parar el evento por seguridad o para hacer fotos.
- **Por qué:** pierden fuerza si se gastan y son la luz más rápida para ver la sala en una emergencia.
- **Aplica a:** Piloto · Consola
- **Contexto:** pop, rock, electrónica, fiesta; energía alta
- **Configurable:** frecuencia máxima de uso (por defecto: solo en `drop` y en el final de sección) y nivel de la luz de público (por defecto 100 %).
- **En OrchidLights:** regla `role: accent, energy: [high], enter: drop, hold: {min: 1, max: 2}`. En consola, un botón `flash` «Cegadoras» y un botón `toggle` «Luz de sala/seguridad» fuera de cualquier marco solo y no afectado por el piloto.
- **Fuente:** Caulín, p. 7 y p. 33; Mérida, p. 30; Albelo, p. 43
- **Solidez:** alta

### R-TES-50 · Estrobo real para la ruptura, «falso estrobo» para dinamizar
- **Regla:** las ráfagas de luz blanca intensa fragmentan el espacio, generan tensión y funcionan como **transición y ruptura** (efecto glitch), en los momentos álgidos. Para dar dinamismo suave durante casi todo un tema, un **falso estrobo**: una intermitencia de la luz difusa al ritmo mientras otras unidades mantienen iluminado el escenario. Hacia el final se pueden invertir los papeles (la difusa queda fija y las cabezas parpadean).
- **Por qué:** el estrobo real cansa y pierde efecto; el pulso rítmico mantiene la energía sin agotar la vista.
- **Aplica a:** Chaser · Piloto
- **Contexto:** pop, electrónica; el falso estrobo en energía media y el real en alta
- **Configurable:** permitir estrobo real (por defecto solo en `energy: high`) y frecuencia del falso estrobo (por defecto 1 por tiempo).
- **En OrchidLights:** falso estrobo = chaser en Beats de 2 pasos (100 % / 30 %) sobre washes o barras, look `energy: [mid]`. El estrobo real (canal de shutter o strobe) solo en `accent`.
- **Fuente:** Motomami, p. 37 y p. 53; Zevallos, p. 25 (el *Exploding Plastic Inevitable* de Warhol ya usaba cuatro estrobos de velocidad variable)
- **Solidez:** media

### R-TES-51 · Humo para ver los haces, pero sin tragarse al artista
- **Regla:** todo look de beams necesita humo: sin él, el haz no se ve. Las máquinas van detrás del escenario y ayudan además a disimular cables y estructura. La niebla no debe llegar a ocultar al artista. En el regreso de Ye, a veces costaba saber si rapeaba en directo, «pues la niebla engullía el escenario y lo envolvía en la oscuridad».
- **Por qué:** el humo es lo que da volumen a la luz; si se pasa, se pierde la figura.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** todos con beams
- **Configurable:** nivel de humo por energía (por defecto: baja 20 %, alta 40 %; cifras mías).
- **En OrchidLights:** un linter avisa si el proyecto tiene looks de beams y ninguna máquina de humo patcheada. El canal de humo va en una Scene de base, no en los looks de efecto.
- **Fuente:** Caulín, p. 7; Albelo, p. 42-43; Anela, p. 22-23; Kanye, p. 15 (nota 27)
- **Solidez:** alta

**F. La luz sobre el artista**

### R-TES-52 · Contraluz en cada posición de artista
- **Regla:** todo artista lleva contraluz. En el estribillo, spots abiertos a contra perfilan el contorno y lanzan luz al público, como si los cantantes emitieran la energía. Un spot desde la diagonal opuesta crea un halo y lo separa del fondo. Para el DJ, un beam centrado detrás.
- **Por qué:** «la mayoría de las estrellas del rock no quieren prescindir de la contraluz, porque la contraluz las hace parecer heroicas» (Es Devlin).
- **Aplica a:** Rig/patch · Scene
- **Contexto:** concierto-rock, concierto-pop, electrónica, boda y corporativo (con más mesura)
- **Configurable:** presencia de contraluz (por defecto sí) e intensidad relativa a la cara (por defecto ≥ cara en energía alta).
- **En OrchidLights:** al colocar un «punto de artista» en el plano, el asistente asigna o propone una cabeza a contra. Las plantillas incluyen el grupo `Contra`.
- **Fuente:** Kanye, p. 11 (nota 13); Caulín, p. 33; Albelo, p. 43; Motomami, p. 46; Mérida, p. 29
- **Solidez:** alta

### R-TES-53 · Luz difusa o luz viva según lo que cuenta el tema
- **Regla:** los temas de **grupo** van con luz difusa plana, que neutraliza las sombras para que se vea al conjunto (idea de comunidad). Los temas **íntimos** van con difusa tenue y una «luz viva» fuerte y direccional: cenital focalizada sobre la artista, frontal como luz principal, contraluz desde la diagonal opuesta y un lateral del lado contrario a la cámara para el claroscuro. Como referencia de ángulos: luz principal a 30-45° del eje, relleno a 90° de la principal y contraluz detrás.
- **Por qué:** según Appia, el drama está en la proporción entre las dos: «las sombras construyen el plano emocional».
- **Aplica a:** Scene · Paleta
- **Contexto:** pop, rock, teatro musical, boda, corporativo
- **Configurable:** proporción entre luz principal y relleno por tipo de tema (`comunidad` ≈ plano; `íntimo` = principal muy por encima del relleno).
- **En OrchidLights:** dos plantillas de look de artista: `Comunidad` (washes abiertos y homogéneos) e `Íntimo` (cenital + frontal + contra + lateral, y el resto bajo). El asistente pregunta qué tipo de tema es.
- **Fuente:** Motomami, p. 34-35 y p. 46; Hidalgo, p. 42-43 (iluminación de tres y cuatro puntos)
- **Solidez:** alta

### R-TES-54 · En lo íntimo, lo más brillante es el artista
- **Regla:** en un tema íntimo, la zona del artista es la más luminosa del escenario: cenital de intensidad alta en su lado y difusa media en el resto. Una luz puntual de baja intensidad sobre un fondo totalmente negro crea «un punto de atención permanente».
- **Por qué:** la jerarquía de luz es la jerarquía de la mirada.
- **Aplica a:** Scene
- **Contexto:** pop, rock (baladas), boda, corporativo; energía baja
- **Configurable:** diferencia mínima entre el artista y el resto (por defecto ≥ +30 % de intensidad; cifra mía).
- **En OrchidLights:** comprobación de look: en `energy: [low]`, ningún grupo de efecto debería superar en dimmer al grupo `Cara`/`Cenital artista` (aprox.).
- **Fuente:** Motomami, p. 35 y p. 46; Buxó, p. 4; Anela, p. 20
- **Solidez:** media

**G. Consola y operación**

### R-TES-55 · Grupos por tipo y por posición
- **Regla:** crea grupos por tipo (spots, washes, beams, cegadoras) y, dentro de cada tipo, por posición: centro, izquierda y derecha; suelo, puente frontal, medio y trasero. Mérida usa 14-15 grupos por ubicación, incluido uno para un único beam sobre el DJ y otro para una sola estatua.
- **Por qué:** los grupos permiten repartir colores (degradados por puente), posiciones (izquierda contra derecha) y acentos espaciales.
- **Aplica a:** Consola · Rig/patch · RGBMatrix
- **Contexto:** todos
- **Configurable:** ejes de agrupación (`tipo×posición` por defecto).
- **En OrchidLights:** generación automática de grupos de fixtures desde el plano (X → izq/centro/der; Y y Z → suelo o puente). Los grupos alimentan las RGBMatrix y los marcos de la consola.
- **Fuente:** Caulín, p. 21 y p. 23; Mérida, p. 37
- **Solidez:** alta

### R-TES-56 · Una página o marco de programación por tipo de foco
- **Regla:** organiza la superficie de trabajo con una vista por tipología (spots, beams, washes), cada una con los mismos paneles: grupos, dimmer, posición, haz, foco, color y efectos. Varía el tamaño y la disposición según lo que más se use en cada tipo.
- **Por qué:** saca todo el partido de cada luminaria sin cambiar de pantalla; la playback queda aparte (GO, pausa, velocidad, master).
- **Aplica a:** Consola
- **Contexto:** todos con cabezas móviles; busking
- **Configurable:** disposición (`por tipo` por defecto o `por función`).
- **En OrchidLights:** plantilla de consola virtual: un marco por tipo de foco con sub-marcos solos de posición, color y haz, y un marco de efectos; aparte, un marco de playback con master, speed dial y blackout.
- **Fuente:** Caulín, p. 20-26; Buxó, p. 23-24 (secciones de una mesa: setup, editor, playback, master y gran master, efectos)
- **Solidez:** media

### R-TES-57 · Orden de trabajo: posiciones, efectos y, al final, playbacks
- **Regla:** primero los grupos; después se graban posiciones para cada grupo; luego efectos de intensidad, posición, color, haz y píxel encima de esas posiciones, ajustando velocidad, transición, tamaño y dirección. Lo que funcione se guarda en una de las 10 playbacks para dispararlo directamente.
- **Por qué:** los efectos sin posiciones base no se pueden reutilizar.
- **Aplica a:** Consola · EFX · Piloto
- **Contexto:** todos
- **Configurable:** número de playbacks en la superficie principal (por defecto 10, rango 8-20).
- **En OrchidLights:** es el orden en que el asistente construye un proyecto: grupos → Scenes de posición → paletas → EFX/RGBMatrix → Collections de look → consola con unos 10 botones de look en un marco solo.
- **Fuente:** Mérida, p. 37
- **Solidez:** media

### R-TES-58 · Timecode para lo fijo y busking para lo demás
- **Regla:** un tema fijo y con estructura conocida se puede programar cue a cue y colocar sobre la línea de tiempo (timecode), con un trabajo previo largo que lo deja «perfectamente coordinado». En Perú, para Armonía 10 se sincronizaron luz y vídeo con playback en un show de **45 temas** con poco tiempo, y el de Libido se llevó a otras ciudades. Cuando el artista viene sin técnico, el de la sala se acomoda al grupo, «pero no en el mismo detalle»: eso es busking.
- **Por qué:** el timecode garantiza la repetibilidad en gira; el busking da flexibilidad cuando no hay ensayo.
- **Aplica a:** Consola · Piloto
- **Contexto:** concierto con playback o secuencias (timecode); DJ, boda y festival sin ensayo (busking más piloto)
- **Configurable:** modo por tema (`timecode`, `cue list manual` o `busking/piloto`).
- **En OrchidLights:** Show (timeline) para los temas fijos; consola con looks más piloto para el resto. El asistente pregunta si hay playback o claqueta para decidir.
- **Fuente:** Mérida, p. 38-39; Casani, p. 15 y p. 39; Gómez, p. 80
- **Solidez:** alta

### R-TES-59 · Un guion por canción para quien opera
- **Regla:** quien opera tiene un guion para cada parte de cada canción y opera según el tema que suena, igual que sonido y vídeo. Si hay secuencias, las claquetas y los «cues» de voz que anuncian los cambios de sección y el tema siguiente sirven también a la luz.
- **Por qué:** sin guion, el operador reacciona tarde; con él, anticipa.
- **Aplica a:** Consola
- **Contexto:** concierto con banda, corporativo con escaleta, boda con protocolo
- **Configurable:** formato (`hoja por tema` por defecto).
- **En OrchidLights:** exportar por tema una hoja con secciones, looks y botones (desde el mapa de R-TES-11) y una cue list por tema en la consola.
- **Fuente:** Gómez, p. 80; Casani, p. 17
- **Solidez:** media

### R-TES-60 · Mesa sencilla: tap, rangos de tiempo y modo audio de reserva
- **Regla:** aun en un controlador sencillo hace falta: velocidad de cambio de escena de 0,1 s a 10 min, fade de los motores hasta 30 s y un botón de **tap** que fija el tiempo pulsando al ritmo cuando no se pueden poner tiempos iguales. Sin consola, el modo **audio-rítmico** del foco (micrófono con sensibilidad ajustable) es «la mejor opción».
- **Por qué:** para tocar la luz a mano hace falta tempo; sin tempo ni operador, el audio salva la noche.
- **Aplica a:** Consola · Piloto
- **Contexto:** dj-movil, boda, fiesta
- **Configurable:** rangos de velocidad y fade (estos por defecto).
- **En OrchidLights:** speed dial con tap en la plantilla de consola; el piloto con entrada de audio es la versión moderna del modo audio-rítmico.
- **Fuente:** Cuautle, p. 62 y p. 93-94
- **Solidez:** media

### R-TES-61 · Para enfocar, una cabeza cada vez y empezando por el shutter
- **Regla:** al posicionar, por cada cabeza: abrir el shutter (comprobar que emite), llevar pan y tilt a su sitio, ajustar zoom y foco y poner efectos (color, gobo, prisma, iris). Después la siguiente, y al final se guardan todas a la vez como escena. Si el foco tiene dos ruedas de gobos, foco intermedio entre ambas. Enfocar desde el escenario con un mando inalámbrico agiliza el trabajo.
- **Por qué:** en orden, ninguna cabeza se queda sin comprobar y el foco sirve para todo el show.
- **Aplica a:** Consola · Scene
- **Contexto:** todos en el montaje
- **Configurable:** no.
- **En OrchidLights:** un modo «Enfocar» en la app: resalta un fixture (shutter abierto, blanco, el resto en negro), ofrece pan, tilt, zoom y foco y pasa al siguiente; al terminar, vuelca con `/dump` una Scene de posición. Pensado para el móvil del técnico en el escenario.
- **Fuente:** Cuautle, p. 59 y p. 92; Buxó, p. 23
- **Solidez:** media

**H. Espacio y contexto**

### R-TES-62 · En un espacio singular, la luz dialoga con la arquitectura y no la tapa
- **Regla:** en espacios patrimoniales o con arquitectura potente, deja un baño arquitectónico constante (PAR LED en vertical sobre columnas y fachada) como base y monta los efectos encima con mesura: «con tantos efectos, colores y demás es muy probable» que se sobrecargue el espacio y se le quite valor. Respeta las restricciones del recinto (en Mérida: ningún elemento de más de 1,80 m sobre el escenario y pantallas que no tapen el monumento).
- **Por qué:** el espacio forma parte del show. Si se tapa, se pierde lo que lo hace único.
- **Aplica a:** Rig/patch · Scene · Piloto
- **Contexto:** electrónica en recintos históricos, bodas en fincas o iglesias, corporativo en espacios singulares
- **Configurable:** perfil `espacio singular` (por defecto no): base arquitectónica siempre encendida y techo de estrobo y beams al público.
- **En OrchidLights:** capa arquitectónica como Scene base fuera del piloto. Con el perfil activo, el piloto limita `accent` a `drop`.
- **Fuente:** Mérida, p. 12 y p. 29-30
- **Solidez:** media

---

## 2. Valoración de las fuentes

| Documento | Utilidad | Qué aporta o por qué no |
|---|---|---|
| Caulín (UPV, TFG 2025, grandMA2) | **alta** | El más útil: una canción programada sección a sección (posiciones, colores, chases, estrobos, cues), rig de festival, universos, numeración, grupos y vistas. Casi un manual de busking por secciones. |
| Mérida (UPV, TFG 2025, electrónica) | **alta** | Rig completo para DJ en recinto monumental con funciones por posición, patch y grupos, método «posiciones → efectos → playbacks», progresión dentro del tema y timecode. |
| Motomami (UPV, TFG 2026) | **alta** | Lenguaje de luz de una gira real: difusa frente a viva, tres usos del color (sólido, degradado, estrobo), análisis acto a acto de *De plata* y *De aquí no sales/Bulerías*, «falso estrobo» y foco de búsqueda que se abre. |
| Hidalgo (US, TFM 2018, Coldplay) | **alta** para color | Tabla de Heller, efectos de la luz sobre piel y colores, giras de Coldplay y el único dato empírico (n=100 + grupo de 7) sobre color de luz y emoción. Muestra pequeña y local. |
| Anela (UCM, TFG 2026) | media-alta | Rig de arena (91 FORTE, 52 Colorado PXL Curve, 46 MAC One Beam, grandMA3) y repertorio de looks narrativos: cortina descendente, cúpula, abanicos, blancos fríos frente a cálidos rituales, transiciones lentas. Descriptivo, sin valores. |
| Cuautle (UNAM, tesis 2006) | media | Práctica de cabezas móviles: direccionamiento, 16 bits, cadena DMX, receta de prisma y gobo, espejo por inversión, procedimiento de enfoque, controlador sencillo con tap. Equipos de 2006 y mucho mantenimiento electrónico que no sirve aquí. |
| UNAM-Wall (tesis 2018, *The Wall Live*) | media | Curva de intensidad ligada a la tensión dramática, el rojo como color de firma (>85 %) y el filtro del daltonismo. Muy teórico (Appia, semiótica). |
| Albelo (ULL, TFG 2025) | media | Rig mínimo y concreto para una fiesta en plaza (6 beams, 6 estrobos, 5 blancos 3000 K, 4 barras, humo, efectos especiales) e IP65 al aire libre. El resto es instalación eléctrica. |
| Gasca (UNAM, tesina) | media-baja | Arco del evento (apertura, cresta, descanso y cierre con bis), cambios de set ≤15 min, orden de pruebas y tiempos de montaje. Producción, no diseño. |
| Bartroli (UPV, TFG 2023) | baja | Un caso mínimo de luz fija cálida para un grupo tradicional; casi todo es sonido. |
| Zevallos (UPC Perú, 2020) | baja | Historia de la teatralidad en el rock. Lo útil: los modos refuerzo, paralelismo y contrapunto; el compás como unidad mínima del movimiento; la importancia de la entrada. |
| Kanye (UCM Mnemosine, 2026) | baja | Sobre todo semiótica y cultura de la cancelación. Dos frases útiles: Devlin sobre la contraluz «heroica» y la niebla que se traga al artista. |
| Gómez (UPN Colombia, 2022) | baja | Guía de producción centrada en audio. Para luz: light plot en el rider y guion por canción para quien opera. |
| Casani (UPC Perú, 2025) | baja | Plan de negocio. Ejemplos de shows sincronizados por timecode en Perú (45 temas, show que gira por varias ciudades). |
| Buxó (UPC, PFC 2004, catalán) | nula-baja | Infraestructura de una sala (dimmers, patch de líneas, redes, vídeo). Solo la intro (impacto del blanco y punto de atención sobre negro) y el enfoque remoto. |

---

## 3. Ideas para la app

1. **Plantillas de rig por contexto**: «Plaza/fiesta» (Albelo, p. 43), «Festival mediano» (Caulín, p. 13), «DJ/electrónica en recinto singular» (Mérida, p. 29-30) y «Acústico/folk» (Bartroli, p. 54-55), con grupos, universos y nombres ya hechos.
2. **Generador de paleta de posiciones desde el plano 3D**: `Vertical`, `Público`, `Cantantes`, `Cenital`, `Casa`, `Abanico 45°`, `Cúpula`, `Cortina`, calculadas desde la posición y la orientación de cada cabeza (Caulín, p. 23-24; Anela, p. 21-23).
3. **Agrupación automática tipo × posición** y nombres por centenas (Caulín, p. 15 y p. 21; Mérida, p. 37).
4. **Mapa del tema → esqueleto de cues**: introducir secciones y tiempos (o detectarlos) y obtener una cue list o un Show con un look por sección, el vacío previo al golpe (R-TES-13), la alternancia tensión/resolución, el clímax y el final (Caulín, p. 11-42; Mérida, p. 38).
5. **Plantilla de consola «canción»**: marcos Estrofa / Pre (Tensión ↔ Resolución) / Estribillo / Puente / Clímax / Final más los botones «Vacío», «Cegadoras», «Pleno», «Luz de sala» y «Blackout» (Caulín; Motomami, p. 47).
6. **Botón «variante de color»**: duplica una sección repetida conservando posición y EFX y cambia solo la paleta (Caulín, p. 36).
7. **Linter de diseño**:
   - direcciones solapadas o repetidas, salvo espejo marcado (Cuautle, p. 62 y p. 92);
   - más de 32 fixtures en una línea DMX física (Cuautle, p. 66);
   - beams sin máquina de humo (Caulín, p. 7);
   - caras en verde o azul saturados (Hidalgo, p. 47);
   - cambio de pan o tilt con el dimmer encendido en un golpe (Caulín, p. 26);
   - looks que solo se distinguen por el color (UNAM-Wall, p. 28-29);
   - artista menos iluminado que el fondo en energía baja (Motomami, p. 46).
8. **Tabla color → emoción editable con presets culturales** (`occidental`, `Asia oriental`, `personalizada`); la de Heller y los datos de Coldplay como pesos por defecto (Hidalgo, p. 34-36, 65-67 y 80).
9. **Selector de relación luz-música** (`refuerzo`, `paralelismo`, `contrapunto`) que sesga el piloto (Zevallos, p. 82; Hidalgo, p. 81-82).
10. **Curva de energía del evento y de la setlist**: fases apertura, cresta, descanso y cierre con techo de energía para el piloto, más un modo «Entreacto» para los cambios de set ≤15 min (Gasca, p. 57-59; UNAM-Wall, p. 57).
11. **Modo «Enfocar» desde el móvil**: una cabeza cada vez, shutter abierto y vuelco de la Scene al terminar (Cuautle, p. 92; Buxó, p. 23).
12. **Hoja de operación por tema** exportable (Gómez, p. 80; Casani, p. 17).
13. **Perfil «espacio singular»**: capa arquitectónica fija y límites de estrobo y beams al público (Mérida, p. 12 y p. 29-30).
14. **Asistente de entrada**: cue de 2-3 pasos (negro → contraluz → frente) para artista, novios o ponente (Zevallos, p. 52-53; Anela, p. 34).
15. **Receta de prisma más gobo** como preset (cilindro o estrella) para spots con prisma rotatorio (Cuautle, p. 60).

---

## 4. Contradicciones y gusto (lo que tiene que ser configurable)

- **¿El pico es frío o cálido?** Mérida pone los momentos más potentes del techno en colores **más fríos** (p. 38) y Caulín acaba el último estribillo en **blanco** (p. 40). Anela lleva la energía ritual al **cálido** (rojos, ámbares, naranjas; p. 22), Forman quiere **rojo y dorado** para el número potente de rock (Hidalgo, p. 46) y en Coldplay el **rojo** se asocia a pasión y fuerza (Hidalgo, p. 77). → Temperatura del pico **por género**.
- **¿Qué significa cada color?** El azul «debería» ser calma o tristeza (Heller), pero en la encuesta dio nostalgia **y** alegría (Hidalgo, p. 65); el violeta es ambivalente y a un participante le pareció demasiado calmante para un tema potente (p. 76). El blanco es pureza en Occidente y luto en China y Japón (p. 34 y p. 80). → Tabla **editable**, con presets culturales; nunca fija.
- **Un color por tema o arcoíris.** Coldplay y *The Wall* se apoyan en **un color dominante** (Hidalgo, p. 58; UNAM-Wall, p. 70); Caulín reserva el **arcoíris** por cabeza para el último estribillo (p. 40). → Variedad cromática por look, con el arcoíris como excepción del clímax.
- **Saturación.** Motomami usa color **sólido saturado** para aplanar el espacio y recortar siluetas (p. 37); Caulín usa tintes **desaturados** para las caras (p. 28). Es lo mismo según la capa: sólido en el fondo, desaturado en la cara. → Saturación separada por grupo (efecto frente a cara).
- **Contraluz heroica o geometría.** Devlin dice que la mayoría de las estrellas del rock no renuncian a la contraluz porque las hace heroicas, y que Ye sí se atrevió y prefirió la geometría (Kanye, p. 11); Caulín y Albelo la usan siempre. → Presencia y peso de la contraluz.
- **Refuerzo o contrapunto.** Hidalgo trata la contradicción entre color y música como confusión (p. 81-82), pero un participante la leyó como algo «hecho queriendo» para que la canción no parezca tan triste (p. 81); Zevallos legitima el contrapunto (p. 82). → Modo luz-música.
- **Timecode o busking.** Mérida y Casani programan todo sobre la línea de tiempo; Gómez y la realidad del festival (Gasca: la luz se prueba después del sonido, con ~4 h para tres artistas, p. 51) obligan a improvisar. → Modo por tema, no por proyecto.
- **Velocidad de las transiciones.** Anela pide transiciones lentas y encadenadas (p. 12 y p. 17); la electrónica de Mérida pide «cambios más rápidos» en los picos (p. 38). → Fade entre looks por género y energía.
- **Cuánto estrobo.** Motomami lo usa como recurso dramático frecuente (glitch, transición; p. 37) y añade el falso estrobo durante casi todo un tema (p. 53). Caulín lo concentra en la intro y en el final del estribillo (p. 27 y p. 35). Mérida lo reserva para los momentos potentes (p. 38). → Frecuencia máxima de estrobo y uso del falso estrobo.
- **Humo.** Imprescindible para los beams (Caulín, p. 7; Albelo, p. 43), pero puede tragarse al artista (Kanye, p. 15). → Nivel por energía, con un aviso si hay artista.
- **Espectáculo o respeto al espacio.** Mérida limita efectos y pantallas para no quitar protagonismo al monumento (p. 12 y p. 29); Ye y Pink Floyd apuestan por láser, pirotecnia y escenografía total (Kanye, p. 15; Zevallos, p. 48-49). → Perfil «espacio singular».
- **El arco del evento.** Gasca mete un **descanso** de energía entre la cresta y el cierre por seguridad (p. 59); un set de DJ y la fiesta de Albelo construyen de forma continua hacia el cierre (p. 11). → Forma de la curva del evento.
- **Densidad del rig.** Caulín y Mérida reparten decenas de beams; Bartroli resuelve un concierto con 8 PAR fijos y cálidos (p. 54-55). El rig mínimo no es un rig peor, sino otro género. → Plantilla por contexto en vez de un único «rig bueno».
