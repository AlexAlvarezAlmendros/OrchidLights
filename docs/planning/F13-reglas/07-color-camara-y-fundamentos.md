# Guía de estilo · Color, cámara y fundamentos (COL · CAM · BAS)

Destilado de `IA-OrchidLights/6-Color/` (sin la tesis Hidalgo/Coldplay), `7-Camara/` y
`9-Complementario-teatro-y-fundamentos/`. Solo se ha conservado lo que sirve para
conciertos, sesiones de DJ y eventos (bodas, fiestas, corporativo).

**Cómo se cita.** «p.» es la numeración impresa del documento salvo que se diga «PDF».
Las antologías de Mike Wood se citan por artículo, número de *Protocol* y página de la
revista. Los manuales de Avolites llevan la página del manual (PDF = página − 284).
Cuando un número no está en la fuente y lo propongo yo, va marcado como **(inferido)**.

**Bodas y eventos sociales.** Ninguna fuente trata bodas directamente: las reglas con
contexto `boda` derivan de los fundamentos de teatro y de los documentos de cámara, y
llevan la solidez rebajada en consecuencia.

---

## 1. Reglas

### Color

### R-COL-01 · Tintes delante, saturados detrás y de lado
- **Regla:** En las fuentes que iluminan caras (frontal, 45°) usa tintes o pasteles; reserva los colores saturados para contraluz, laterales, cenitales y fondos. El color «del momento» lo pone la contra: no toca la piel y el público la lee porque rebota del suelo hacia la sala.
- **Por qué:** los saturados en frontal restan visibilidad y estropean la piel; en contra no la tocan.
- **Aplica a:** Scene · Paleta · Piloto
- **Contexto:** todos (estricto en boda, corporativo y teatro; relajado en club).
- **Configurable:** saturación máxima de las fuentes frontales: defecto «tinte», ≈ 25 % de saturación HSV (inferido; las fuentes no dan cifra), rango 0–100 %.
- **En OrchidLights:** clasificar cada fixture por su posición en el plano respecto a la zona de actuación (frontal, lateral, contra, cenital). En las paletas `override` de rol `color`, aplicar el tono saturado a contra/lateral/cenital y a los frontales el mismo tono mezclado con blanco (subir W, o los tres canales). Aproximación.
- **Fuente:** "ETC - Stage Lighting Design guide", p. 12 y p. 32; "AACT - Lighting Angles", p. 6; "Strand - Using Strand Filters in Theatre", PDF p. 5; "Rosco - Guide to Color Filters 2022", p. 2.
- **Solidez:** alta.

### R-COL-02 · Pareja cálida/fría en la luz de caras
- **Regla:** Cubre cada zona con dos frontales a ~45° desde lados opuestos: uno con tinte cálido (Bastard Amber R02 / L162) y otro con tinte frío (Special Lavender R54 / L702). Juntos deben sumar casi blanco; moviendo el balance entre ambos cambias el tono emocional sin cambiar el foco. Contra de partida: Daylight Blue R65 / L196.
- **Por qué:** el contraste de color modela la cara y la suma sigue pareciendo natural.
- **Aplica a:** Scene · Paleta · Rig/patch
- **Contexto:** boda, corporativo, concierto-pop/acústico, teatro; poco útil en club.
- **Configurable:** pareja de tonos (defecto R02 + R54), balance cálido/frío (defecto 50/50, rango 0–100), lado cálido (defecto el lado de la fuente «motivada»).
- **En OrchidLights:** grupos «frontal izquierdo» y «frontal derecho»; escenas «Frente cálido» y «Frente frío»; un deslizador de consola que funda entre ambas.
- **Fuente:** "VLS - Lighting 101", p. 7; "VLS - Lighting 102", p. 6 y tabla de geles p. 7; "AACT - Lighting Angles", p. 4; "Strand…", PDF p. 2; "ERIC - A Guide to Dance Production…", p. 54.
- **Solidez:** alta.

### R-COL-03 · Análogos para calma, complementarios para tensión (y cómo domarlos)
- **Regla:** Para paletas tranquilas usa tonos vecinos, o un solo tono en varias luminosidades. Para energía usa complementarios: rojo–cian, azul–ámbar, verde–magenta, rosa intenso–turquesa. Si dos colores chocan (sobre todo rojo y verde), sepáralos con blanco, negro o gris, o baja la saturación de uno; desaturar el conjunto también armoniza.
- **Por qué:** los complementarios saturados «vibran» y parecen moverse; los análogos se leen como unidad.
- **Aplica a:** Paleta · RGBMatrix · Chaser · Piloto
- **Contexto:** análogos en energía baja/media; complementarios en energía alta, rock y electrónica.
- **Configurable:** armonía por energía (defecto: baja = análoga, ±30° de tono (inferido); media = análoga + un acento; alta = complementaria) y separador neutro (sí/no).
- **En OrchidLights:** generador de paletas que, a partir de un tono base, propone análogas (h ± 30°) o complementaria (h + 180°). En un RGBMatrix de dos colores complementarios, insertar blanco o negro entre ellos, o desaturar el segundo.
- **Fuente:** "UChile - Rospigliossi y Perez…", pp. 104–109; "ETC - Stage Lighting Design guide", pp. 13 y 31–32; "Rosco…", p. 15 (R342 con turquesa; cita de Al Crawford sobre colores que vibran a propósito).
- **Solidez:** media (el principio coincide en las fuentes; los ±30° son inferidos).

### R-COL-04 · Lo que un fixture RGB no sabe hacer
- **Regla:** Con fixtures solo RGB no uses ámbar o amarillo, cian o turquesa ni violeta profundo como color protagonista: salen lavados y grisáceos. Los únicos realmente saturados son R, G y B. Asigna esos tonos a fixtures con emisores ámbar, lima, cian o UV, o elige colores que el RGB sí da bien.
- **Por qué:** la gama RGB es un triángulo; lo que cae entre dos vértices sale desaturado.
- **Aplica a:** Paleta · RGBMatrix · Rig/patch
- **Contexto:** todos.
- **Configurable:** no (es física); sí la lista de tonos «pobres» por tipo de fixture.
- **En OrchidLights:** al generar paletas, leer los nombres de canal del perfil (Red, Green, Blue, White, Amber, Lime, Cyan, UV). Si un fixture solo tiene RGB, marcar ámbar/amarillo, cian y violeta como «pobres en este fixture».
- **Fuente:** "ETC - Selador White Paper (LED colour mixing)", PDF pp. 2–3; "Mike Wood - Out of the Wood - Colour Science CCT and Colour Rendering", «CRI—What does it really mean?», Protocol invierno 2010, p. 18 (hueco del RGB en los amarillos).
- **Solidez:** alta.

### R-COL-05 · Blancos en RGBW/RGBA: con el emisor blanco, no con RGB
- **Regla:** Para blancos, y sobre todo blancos cálidos sobre caras, usa el emisor blanco o ámbar del fixture y corrige con un poco de rojo o ámbar. No fabriques el blanco de caras con R = G = B. En el ejemplo, un RGBW a 3000 K pierde más de la mitad de su salida y da CRI 34; a 6500 K da CRI 73. El emisor blanco mejora pieles y blancos, pero no amplía los saturados.
- **Por qué:** un cálido mezclado con RGB(W) tiene huecos de espectro y muy poca salida.
- **Aplica a:** Scene · Paleta
- **Contexto:** todos; crítico en boda, corporativo y con cámara.
- **Configurable:** CCT del «blanco de la casa» (defecto 3200 K en boda y teatro, 5600 K en corporativo con cámara (inferido)).
- **En OrchidLights:** preset «Blanco cálido» por modelo: W al 100 %, R o A añadidos hasta el tono, G y B bajos. Nunca 255/255/255 como blanco de caras.
- **Fuente:** "Vari-Lite - SmartColor White Paper", PDF pp. 3–4; "ETC - Selador White Paper", PDF p. 4; "Mike Wood - Out of the Wood - Colour Perception", «It's not easy being green», Protocol invierno 2009, p. 21 (blanco RGB a 7–13,5 lm/W).
- **Solidez:** alta.

### R-COL-06 · El color saturado parece más brillante de lo que mide (efecto H-K)
- **Regla:** No esperes que el blanco o los secundarios mezclados den más golpe que un color saturado. Rojos, rosas, magentas y azules saturados parecen hasta 2–2,5 veces más brillantes que un blanco de igual luminancia; verdes y verde-amarillos son los que menos ganan. En el ejemplo de la fuente, un amarillo R+G con el doble de lux apenas parece más brillante que el rojo solo, y un blanco RGB con el triple, apenas más. Equilibra cada color a ojo, no con DMX iguales.
- **Por qué:** efecto Helmholtz-Kohlrausch, más fuerte cuanto más saturado y cuanto más oscura la sala.
- **Aplica a:** Chaser · Paleta · RGBMatrix · Piloto
- **Contexto:** todos; más visible en club y concierto.
- **Configurable:** tabla de ajuste de intensidad por tono (defecto 100 % en todos; la fuente no da tabla de compensación, la ajusta el diseñador a ojo).
- **En OrchidLights:** en chasers de color que deben mantener la energía, aplicar el ajuste por tono al dimmer de cada paso. Para un *drop* con impacto, saltar de oscuro a color saturado, no a blanco RGB.
- **Fuente:** "Mike Wood - Out of the Wood - Colour Perception", «Lightness—The Helmholtz-Kohlrausch effect», Protocol verano 2012, pp. 20–22 (PDF pp. 5–7).
- **Solidez:** media.

### R-COL-07 · Los primarios puros llaman la atención
- **Regla:** R, G y B puros, el rojo sobre todo, atraen la mirada y crean énfasis, más que cian, amarillo o magenta e incluso más que el blanco. Úsalos cuando quieras énfasis (acentos, *drops*). En energía baja, prefiere paletas cuyos colores tengan un brillo percibido parecido.
- **Por qué:** se perciben como los más brillantes y sesgan la lectura de la imagen.
- **Aplica a:** Paleta · Piloto · RGBMatrix
- **Contexto:** electrónica/club y rock en energía alta; boda y corporativo en energía baja.
- **Configurable:** permitir primarios puros en energía baja (defecto no).
- **En OrchidLights:** regla de piloto: paletas de primarios puros → `energy [high]`, `enter drop`; paletas pastel o análogas → `energy [low, mid]`.
- **Fuente:** "Mike Wood - … Colour Perception", «Color confusion», Protocol otoño 2021, pp. 17–18 (PDF pp. 18–19).
- **Solidez:** baja–media (el autor lo plantea como sospecha razonada).

### R-COL-08 · Azul profundo rinde más de lo que mide; rojo profundo, menos
- **Regla:** El azul profundo (Congo, ~450 nm) se ve mucho más de lo que dice el luxómetro: sirve como base oscura y como contra en rock y club, incluso a nivel moderado. El rojo profundo hace lo contrario: a 650 nm el ojo tiene un 10 % de su sensibilidad máxima y a 670 nm un 3 %. Los looks de rojo profundo necesitan más unidades o más nivel para leerse.
- **Por qué:** curva de sensibilidad del ojo; los luxómetros calibrados a CIE 1924 infravaloran el azul profundo (en la fuente, 8, 13 y 120 lux para el mismo Congo según el medidor).
- **Aplica a:** Paleta · Chaser · Piloto
- **Contexto:** concierto-rock, electrónica/club.
- **Configurable:** no (es fisiología); el nivel concreto, a ojo.
- **En OrchidLights:** paletas «Rock» y «Club» con azul profundo como fondo. En looks rojos profundos, usar todos los fixtures del grupo, y avisar si un chaser alterna rojo profundo con blanco (salto de brillo grande).
- **Fuente:** "Mike Wood - … Colour Science CCT…", «To CIE or not to CIE», Protocol invierno 2008, pp. 19–21; "Mike Wood - … Colour Perception", «Red, just red…», Protocol invierno 2021, p. 18; "Rosco…", pp. 11 y 14 (R382 Congo, «un gran color para rock and roll»).
- **Solidez:** media–alta.

### R-COL-09 · El blanco frío parece más brillante
- **Regla:** A igual flujo, un blanco más frío parece más brillante. La fórmula empírica de la fuente es brillo ≈ lúmenes × (borde/centro)^0,1 × (CCT/5600)^1,4: un 7200 K se veía un 42 % más brillante que el mismo fixture a 5600 K. Para golpes de blanco (*blinders*, *drops*), usa blancos fríos. En ambientes cálidos (cena, boda), compensa con nivel o acepta menos pegada.
- **Por qué:** percepción de brillo dependiente de la CCT.
- **Aplica a:** Paleta · Piloto (`accent`) · Scene
- **Contexto:** todos.
- **Configurable:** CCT del «blanco de impacto» (defecto 6500 K, rango 5600–8000 K (inferido)).
- **En OrchidLights:** preset «Blanco impacto» frío para el rol `accent`; «Blanco cálido» para energía baja.
- **Fuente:** "Mike Wood - Perceived Brightness", diapositivas 4, 23 y 25.
- **Solidez:** media (una fuente experta con datos de dos ejemplos).

### R-COL-10 · Un estrobo de color se ve blanco
- **Regla:** En destellos muy intensos el ojo se satura y pierde el color. Para estrobos cortos y fuertes usa blanco; si quieres que se lea el color, el destello debe ser menos intenso o más largo.
- **Por qué:** deslumbramiento: a más luminancia, menos sensibilidad.
- **Aplica a:** Scene · Chaser · Piloto (`accent`)
- **Contexto:** concierto, club.
- **Configurable:** color del estrobo de acento (defecto blanco).
- **En OrchidLights:** la escena de estrobo para `role: accent` en blanco por defecto; el color, como variante.
- **Fuente:** "Mike Wood - Perceived Brightness", diapositiva 20.
- **Solidez:** baja (una diapositiva, planteado como pregunta).

### R-COL-11 · Pieles: qué tintes sí y cuáles no
- **Regla:** Sobre caras, tintes pálidos de la familia ámbar bastardo, rosa y lavanda: R02, R302 (sirvió para todas las pieles en un mismo reparto), R05, R33, R333, R4815 y R3314 (¼ minus green). R4960 favorece las pieles oscuras; Lee 136, también, en el seguidor. Evita en caras: verdes (un desastre, sobre todo en pieles oscuras), azules con componente verde, amarillos saturados (R10, R12) y plus green («enfermizo»). Las lavandas son las más neutras: toman el carácter de las luces que las rodean.
- **Por qué:** la piel necesita espectro amplio; los filtros profundos la apagan.
- **Aplica a:** Scene · Paleta · Piloto
- **Contexto:** todos; obligatorio en boda y corporativo.
- **Configurable:** lista de tonos permitidos y vetados para caras (defecto, la de esta regla).
- **En OrchidLights:** comprobación que avisa si una escena de caras usa tonos verdes, cian o amarillo saturado. El selector de geles traduce estos nombres a mezcla por fixture.
- **Fuente:** "Rosco…", pp. 3 (Jennifer Tipton: lavanda, azul y claro hacen brillar cualquier piel), 7, 9, 10 y 16; "Strand…", PDF pp. 3–5; "ETC - Stage Lighting Design guide", p. 32; "Lee Filters - The Art of Light", p. 16.
- **Solidez:** alta.

### R-COL-12 · Ni rastro de verde en el blanco
- **Regla:** Un blanco con tinte verde no se admite sobre caras. Si un blanco LED tiene que desviarse, mejor hacia magenta. Corrige con ⅛–¼ de minus green, o con el control verde/magenta del fixture.
- **Por qué:** el ojo es muy sensible al verde y la piel verdosa parece enferma.
- **Aplica a:** Scene · Paleta · Rig/patch
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** en los presets de blanco por modelo, si el perfil tiene canal de tinte (*Green/Magenta*, *Tint*), dejarlo ligeramente hacia magenta; si no, bajar un poco G.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «When white light isn't white», Protocol primavera 2008, pp. 15 y 18; "Rosco…", p. 9 (R3318, R3314); "ARRI - Lighting Handbook (Espanol)", pp. 21–23.
- **Solidez:** alta.

### R-COL-13 · Igualar los blancos entre fixtures
- **Regla:** Los fixtures que se ven uno junto a otro, o que iluminan una superficie blanca (ciclorama, telón, vestido de novia), deben igualarse en blanco hasta que no se note la diferencia (~2 pasos de MacAdam). En escenas complejas y coloridas se tolera el doble (~4 pasos). Referencia: 3–5 mired es la diferencia mínima visible.
- **Por qué:** sobre blanco, o lado a lado, cualquier desajuste salta a la vista.
- **Aplica a:** Paleta · Rig/patch
- **Contexto:** todos; crítico en boda (vestido) y con cámara.
- **Configurable:** tolerancia (defecto 2 pasos sobre blanco o lado a lado, 4 pasos en escenas complejas).
- **En OrchidLights:** guardar por modelo, y por unidad si hace falta, una calibración de blanco: los valores que dan el blanco de la casa. Los presets de blanco leen esa tabla.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «When white light isn't white», pp. 16–17; «Mireds or mireks?», Protocol primavera 2016, p. 21.
- **Solidez:** alta.

### R-COL-14 · La temperatura de color, en mireds
- **Regla:** Expresa los cambios de temperatura en mireds (1.000.000 / K): CTO completo +167, ½ CTO +81, ¼ CTO +42, ½ CTB −68. Los valores se suman. Así, «calentar un cuarto» significa lo mismo sea cual sea el blanco de partida.
- **Por qué:** pasos iguales en mireds se ven iguales; pasos iguales en kelvin no.
- **Aplica a:** Paleta · Scene
- **Contexto:** todos.
- **Configurable:** pasos del control de calidez (defecto ¼, ½ y 1 CTO o CTB).
- **En OrchidLights:** control de «calidez» en mireds en el selector de color. «Calentar ¼» suma +42 mired a todos los blancos de la escena.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «Mireds or mireks?», pp. 21–22; "Rosco…", pp. 7–8 (conversiones CTO/CTB).
- **Solidez:** alta.

### R-COL-15 · Al atenuar, el color cambia… o no
- **Regla:** El tungsteno enrojece al atenuarse (3200 K al 100 % → 2700 K al 50 % → 2000 K al 30 %), y se acepta como natural. El LED no cambia por defecto. Un blanco RGB puede bajar de temperatura (≈ 6000 → 4000 K al 5 % con PWM) o irse hacia el verde con regulación por corriente. En rigs mixtos, una bajada general deja los halógenos rojizos y los LED fríos: activa la emulación de *red shift* del LED o calienta su mezcla al bajar. Prueba cada modelo con su regulación real.
- **Por qué:** fuentes distintas reaccionan distinto al dimmer y la escena «se inclina».
- **Aplica a:** Scene · Chaser · Rig/patch
- **Contexto:** todos los rigs mixtos (bodas en salones con halógeno, teatros).
- **Configurable:** *red shift* emulado (defecto activado si el rig mezcla tungsteno y LED sobre caras).
- **En OrchidLights:** en fundidos lentos a negro de escenas de caras con LED y halógeno, añadir un paso intermedio más cálido, o usar el canal de curva o *red shift* del perfil si existe.
- **Fuente:** "ETC - Stage Lighting Design guide", p. 34; "Mike Wood - … Colour Science CCT…", «When white light isn't white—Part 2», Protocol verano 2008, pp. 16–19; "Rosco…", p. 8 (R60, R62, R360 mantienen el blanco a nivel bajo).
- **Solidez:** alta.

### R-COL-16 · Los LED derivan al calentarse
- **Regla:** Los LED ámbar y rojos pierden salida al calentarse: a ~85 °C, el ámbar queda en ≈ 35 %, el rojo en ≈ 60 % y el verde en ≈ 92 %. Las mezclas con mucho ámbar se enfrían y verdean tras el calentamiento. Programa y revisa los tonos cálidos con los fixtures ya calientes.
- **Por qué:** dependencia térmica de cada química de LED.
- **Aplica a:** Paleta · Rig/patch
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** avisar al grabar una paleta con ámbar alto si la salida lleva poco tiempo activa (idea).
- **Fuente:** "Mike Wood - … Colour Perception", «It's not easy being green», Protocol invierno 2009, pp. 20–21.
- **Solidez:** media.

### R-COL-17 · Fundidos entre colores opuestos
- **Regla:** Un fundido largo entre dos saturados opuestos (rojo ↔ cian, azul ↔ ámbar) pasa por intermedios «poco sutiles»: en RGB, blancos sucios o grises. Entre complementarios usa corte (`fadeIn` 0), pasa por negro o recorre tonos vecinos. Reserva los fundidos largos para colores cercanos.
- **Por qué:** la mezcla aditiva tiende al blanco a mitad de camino.
- **Aplica a:** Chaser · Paleta · Piloto
- **Contexto:** todos.
- **Configurable:** salto de tono a partir del cual se fuerza corte o paso por negro (defecto 120° (inferido)).
- **En OrchidLights:** si dos pasos consecutivos de un chaser de color difieren más del umbral, `fadeIn` 0 o un paso negro intermedio.
- **Fuente:** "Strand…", PDF p. 2; "ETC - Stage Lighting Design guide", p. 30.
- **Solidez:** media (la fuente habla de filtros; su traslado a fundidos LED es inferido).

### R-COL-18 · No mezclar modelos distintos sobre la misma cara sin probarlo
- **Regla:** Dos modelos con el mismo índice de reproducción (CRI 85, por ejemplo) pueden pintar distinto. Usados juntos (wash de una marca y key de otra), los colores cambian según cuál domine. Para caras, usa un solo modelo o compruébalo antes. En la fuente, un RGB y un RGBA ajustados ambos a 3300 K tienen un TLMF de 7: «una combinación pésima».
- **Por qué:** cada espectro falla en zonas distintas.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** todos; crítico con cámara.
- **Configurable:** no.
- **En OrchidLights:** comprobación que avisa si una escena de caras mezcla fixtures de fabricantes o tipos de emisor distintos.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «Color Rendering – Where are we?», Protocol invierno 2014, p. 26; «Television Lighting Consistency Index – TLCI», Protocol otoño 2013, p. 28.
- **Solidez:** alta.

### R-COL-19 · Sobresaturación: sí en rock, no en caras naturales
- **Regla:** Los LED de banda estrecha pueden hipersaturar: colores de dibujo animado, piel rojiza o verdosa. Evítalo en looks naturales (caras de boda o corporativo, teatro). En rock, musical o parque temático puede estar bien.
- **Por qué:** sobresaturar también desplaza los tonos.
- **Aplica a:** Paleta · Rig/patch
- **Contexto:** natural en boda y corporativo; libre en rock y club.
- **Configurable:** «saturación de render» por contexto (defecto natural en boda y corporativo, libre en rock y club).
- **En OrchidLights:** en contexto natural, preferir fixtures con W/A/L para las caras.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «Could TM-30-15 be it?», Protocol otoño 2015, pp. 25–26; "ETC - Selador White Paper", PDF p. 3.
- **Solidez:** media.

### R-COL-20 · Vocabulario de emoción por color
- **Regla:** Como mapa por defecto: cálidos = alegría y confort; fríos = tristeza, calma o noche; rojo = pasión o ira; rosa = amor o romance; púrpura = opulencia; ámbar = confort o fuego; verde = lo antinatural o inquietante; blanco = pureza. Es un punto de partida, no una ley: los significados cambian con la cultura (en China el rojo es el color de las bodas).
- **Por qué:** convención compartida por el público.
- **Aplica a:** Paleta · Piloto
- **Contexto:** todos.
- **Configurable:** diccionario emoción → tono, editable por el diseñador.
- **En OrchidLights:** el asistente usa el mapa al proponer y nombrar paletas. Si se añade un campo `mood` a las reglas del piloto, sirve para filtrar.
- **Fuente:** "ETC - Stage Lighting Design guide", p. 13; "UChile - Rospigliossi y Perez…", pp. 110–112; "VLS - Lighting 101", p. 8; "Rosco…", p. 3 (Tharon Musser: «no hay reglas»).
- **Solidez:** media.

### R-COL-21 · Paletas de género a partir de geles
- **Regla:** Punto de partida para rock y club: la familia de colores que los fabricantes etiquetan para concierto. Azul Congo (R382 / L181), rosas intensos (R342, R343 neón, R344, L328), magentas (R346, L113), púrpuras (R39, R358, R348 «club», L797), cereza (R332), teal (R395, L116) y naranja o ámbar intensos (L158, L020). Los packs de Lee: DJ 1 (015, 020, 024, 026, 048, 068, 116, 181, 323, 325, 328, 343), DJ 2 (027, 089, 105, 113, 141, 180, 197, 328, 735, 744, 781, 797), Rock n' Roll 1 (116, 128, 158, 181) y Rock n' Roll 2 (048, 132, 327, 341).
- **Por qué:** son las paletas que el oficio ha ido consolidando para música en vivo.
- **Aplica a:** Paleta · RGBMatrix · Piloto
- **Contexto:** concierto-rock, electrónica/club, dj-móvil.
- **Configurable:** paletas predefinidas editables.
- **En OrchidLights:** paletas «Rock», «DJ 1» y «DJ 2» traducidas a RGB mediante las coordenadas cromáticas x,y del catálogo de Lee.
- **Fuente:** "Rosco…", pp. 10, 11 y 15; "Lee Filters - The Art of Light", pp. 13 y 16.
- **Solidez:** media (catálogos de fabricante).

### R-COL-22 · Fondos y cielos con degradado, no planos
- **Regla:** Un ciclorama o pantalla de fondo no debe ser un solo color plano. Degrada: un azul algo más pálido abajo que arriba, o capas de dos o tres colores. Da profundidad y horizonte.
- **Por qué:** «un cielo de un solo azul es una pared de color, no un cielo».
- **Aplica a:** RGBMatrix · Scene
- **Contexto:** todos.
- **Configurable:** número de colores del degradado (defecto 2, análogos).
- **En OrchidLights:** RGBMatrix *gradient* vertical en barras o cyc, con dos colores análogos.
- **Fuente:** "Strand…", PDF p. 5; "Rosco…", p. 14 (Tom Weaver).
- **Solidez:** media.

### R-COL-23 · La luz solo saca el color que el objeto tiene
- **Regla:** Un objeto solo devuelve los colores que recibe: un vestido rojo bajo luz verde se ve negro o marrón, y un azul profundo vuelve negros los rojos y amarillos. Antes de elegir paleta, mira los colores de vestuario, decorado, marca o flores, y no les pongas encima colores que no contengan su componente.
- **Por qué:** reflexión selectiva.
- **Aplica a:** Paleta · Scene
- **Contexto:** todos; boda (vestidos, flores) y corporativo (colores de marca).
- **Configurable:** «colores a respetar» del proyecto.
- **En OrchidLights:** campo de proyecto con los colores protegidos; la comprobación avisa si la paleta activa no contiene su componente.
- **Fuente:** "ETC - Stage Lighting Design guide", pp. 30–31 y 33; "UNAM - Luminotecnia escenica basica…", p. 87; "Strand…", PDF p. 2.
- **Solidez:** alta.

### R-COL-24 · Un fixture RGB rinde en color, no en blanco
- **Regla:** Un fixture RGB es eficiente en colores saturados: en rojo conserva ≈ 48 % de su eficacia, frente al 25 % de una lámpara con filtro. En blanco es muy ineficiente. Diseña los rigs solo RGB alrededor del color, y usa fixtures blancos o multiemisor para blancos potentes.
- **Por qué:** en saturado el LED apaga emisores; el filtro tira la luz.
- **Aplica a:** Rig/patch · Piloto
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** al sugerir roles por fixture, preferir los RGB para paletas de color y los W/multiemisor para blancos y acentos blancos.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «Those nice bright colors», Protocol primavera 2011, p. 24; "Mike Wood - … Colour Perception", «It's not easy being green», pp. 21–22.
- **Solidez:** media.

### Cámara (eventos filmados, streaming, fotos)

### R-CAM-01 · Refresco/PWM lo más alto posible cuando hay cámaras
- **Regla:** Si hay vídeo, streaming o móviles grabando, pon los fixtures en su modo de refresco o PWM más alto. Referencias: por encima de 400 Hz suele bastar para sensores CCD de obturador global. Los CMOS de obturador rodante (móviles, réflex, casi todas las cámaras actuales) pueden mostrar bandas incluso por encima de 1 kHz. La norma europea SVM ≤ 0,4 equivale en el peor caso a ≈ 1,5 kHz, y no se llega a «sin efecto observable» hasta ≈ 3 kHz. Entre 300 Hz y 1 kHz, lo habitual en espectáculo, es zona de riesgo.
- **Por qué:** el obturador rodante capta el apagado del PWM como bandas móviles y zonas sobreexpuestas.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** boda, corporativo, cualquier concierto filmado o en streaming.
- **Configurable:** «modo cámara» (defecto activado en boda y corporativo) y frecuencia objetivo (defecto la máxima del fixture).
- **En OrchidLights:** si el perfil tiene un canal de refresco, PWM, *camera* o *flicker-free*, fijarlo en una escena base de mantenimiento que arranque con el show. Listar los fixtures sin ese canal como «riesgo de bandas».
- **Fuente:** "Mike Wood - Out of the Wood - Flicker Cameras and Atmospherics", «Rolling, rolling, rolling…», Protocol verano 2011, p. 22; «Flicker, stroboscopic effect, and SVM», Protocol primavera 2021, pp. 15–16.
- **Solidez:** alta.

### R-CAM-02 · Las bandas empeoran con LED atenuado y con mezclas
- **Regla:** Las bandas aparecen sobre todo con LED atenuados y con mezclas de varios colores. La luz que la cámara ve de lleno (caras, primer baile, atril) debe estar a niveles altos y estables. Si aun así aparecen bandas: cambia el nivel del LED, desfasa unidades, ajusta el obturador de la cámara a un ángulo o velocidad que no coincida con el PWM, o usa una cámara de obturador global.
- **Por qué:** a bajo nivel el ciclo de PWM está casi siempre apagado y el sensor lo capta.
- **Aplica a:** Scene · Rig/patch
- **Contexto:** boda, corporativo, filmado.
- **Configurable:** nivel mínimo para fixtures LED sin modo de alta frecuencia en escenas de caras (defecto 30 % (inferido)).
- **En OrchidLights:** aviso si una escena de caras tiene el dimmer por debajo del mínimo en LED sin canal de refresco alto.
- **Fuente:** "Mike Wood - … Flicker…", «Flicker», Protocol verano 2016, p. 22; «Rolling…», p. 22.
- **Solidez:** media–alta.

### R-CAM-03 · Fotosensibilidad: estrobos y alternancias
- **Regla:** El parpadeo visible (≈ 3–80 Hz) es la banda que puede agravar epilepsia y migrañas, y todos los estrobos caen en ella. Lo peor es la luz que se apaga del todo, la luz intensa, el rojo (peor que el azul) y la alternancia rojo–azul. Limita los estrobos de apagado total a ráfagas cortas, evita alternancias rápidas rojo/azul en público general y avisa si va a haber estrobos.
- **Por qué:** riesgo para personas sensibles; cerrar los ojos lo empeora (el párpado difunde la luz sobre toda la retina).
- **Aplica a:** Chaser · Piloto (`accent`) · Scene
- **Contexto:** todos; muy estricto en boda y corporativo (niños, mayores).
- **Configurable:** duración máxima de un estrobo continuo (defecto 2 compases (inferido)) y alternancia rojo/azul (defecto no permitida en boda y corporativo).
- **En OrchidLights:** `hold.max` corto en las reglas `accent` de estrobo; comprobación que marca los chasers rojo ↔ azul con pasos rápidos.
- **Fuente:** "Mike Wood - … Flicker…", «Flicker», Protocol verano 2016, pp. 23–24; «… SVM», Protocol primavera 2021, p. 14.
- **Solidez:** media–alta (los factores son de la fuente; los límites de uso, inferidos).

### R-CAM-04 · Para cámara, mirar el TLCI, no el CRI
- **Regla:** Para la luz que va a cámara, elige fixtures por TLCI: con 85 o más se usan casi sin corregir la cámara; entre 50 y 85 hay que corregir; por debajo de 50 pueden no servir, sobre todo en pieles. El CRI no predice el TLCI: fixtures con CRI ≈ 80 van de TLCI 45 a 95. En la fuente, un RGB a 3200 K dio TLCI 48; una mezcla multiemisor optimizada, 97.
- **Por qué:** la cámara ve con curvas distintas del ojo.
- **Aplica a:** Rig/patch
- **Contexto:** boda, corporativo, filmado.
- **Configurable:** TLCI mínimo para el rol «caras/cámara» (defecto 85).
- **En OrchidLights:** campo opcional TLCI en el inventario de fixtures. Solo los que llegan al mínimo pueden tener el rol de caras; los RGB, para fondo y color.
- **Fuente:** "Mike Wood - … Colour Science CCT…", «TLCI», Protocol otoño 2013, pp. 26–27.
- **Solidez:** alta.

### R-CAM-05 · La cámara no ve como el ojo
- **Regla:** La cámara no tiene el efecto Helmholtz-Kohlrausch: en el vídeo, los saturados salen más apagados y los blancos más brillantes que en sala. En eventos filmados, baja blancos y *blinders* respecto a los colores (o sube los colores) y juzga con el monitor, no a ojo.
- **Por qué:** es al revés que en R-COL-06; quien ilumina para cámara mira a través del monitor.
- **Aplica a:** Paleta · Piloto · Scene
- **Contexto:** filmado.
- **Configurable:** reducción de blancos en «modo cámara» (defecto −20 % (inferido); la fuente no da cifra).
- **En OrchidLights:** en «modo cámara», aplicar la reducción a las escenas de blanco de impacto y de *blinder*.
- **Fuente:** "Mike Wood - … Colour Perception", «Lightness—The Helmholtz-Kohlrausch effect», Protocol verano 2012, p. 22; "Mike Wood - … Colour Science CCT…", «TLCI», p. 28.
- **Solidez:** media.

### R-CAM-06 · Un solo blanco para todas las caras
- **Regla:** Elige una temperatura para la luz de caras (3200 K «tungsteno» o 5600 K «día» son las de referencia) y haz que todas las fuentes que tocan caras la compartan; balancea la cámara a ella. Si hay luz ambiente distinta (ventanas, lámparas del salón), iguala tus fuentes a esa luz o corrígela. Un CTB completo cuesta hasta un 85 % de salida en tungsteno; un LED ajustable de 2800 a 10000 K corrige sin pérdida.
- **Por qué:** el balance de blancos solo es correcto para una temperatura, y de él dependen los tonos de piel.
- **Aplica a:** Paleta · Rig/patch
- **Contexto:** boda, corporativo, filmado.
- **Configurable:** «blanco de cámara» del proyecto (defecto 3200 K).
- **En OrchidLights:** ajuste de proyecto que leen los presets de caras.
- **Fuente:** "ARRI - Lighting Handbook (Espanol)", pp. 10–11; "Mike Wood - … Colour Science CCT…", «Mireds or mireks?», p. 21; "Rosco…", p. 4 (fuentes de distinta temperatura en la misma escena).
- **Solidez:** alta.

### R-CAM-07 · Key, fill y contra con proporciones
- **Regla:** Para un sujeto filmado (atril, discurso, entrevista): key a 45° del eje de cámara y 45° por encima de ella; fill al lado contrario, más bajo y suave; contra detrás, a 60–75° sobre la horizontal. Niveles de partida: fill 50, key 150, contra 100 (key:fill 3:1). Con varias cámaras, o si el sujeto se mueve, cuatro fuentes en cuadrado alrededor de él.
- **Por qué:** esquema de tres puntos de televisión, con sombras de la contra fuera de cuadro.
- **Aplica a:** Scene · Rig/patch
- **Contexto:** corporativo, boda (discursos), entrevistas.
- **Configurable:** relación key:fill (defecto 3:1, rango 1,5:1–8:1) y nivel de contra (defecto 2× el fill).
- **En OrchidLights:** plantilla «Atril/discurso» que, con fixtures en esas posiciones del plano, crea la escena con dimmers 100 / 33 / 67 %.
- **Fuente:** "VLS - TV Studio Lighting Fundamentals", pp. 4–5; "ARRI - Lighting Handbook (Espanol)", pp. 12–14.
- **Solidez:** alta.

### R-CAM-08 · Separar al sujeto del fondo
- **Regla:** Sin contra o luz de separación, el sujeto se funde con el fondo; su nivel puede llegar a igualar al del key. Coloca al sujeto a 1 m (3 ft) o más del fondo, no dejes que la luz de cara manche el fondo e ilumina el fondo aparte.
- **Por qué:** profundidad y lectura de la figura.
- **Aplica a:** Scene · Rig/patch
- **Contexto:** todos.
- **Configurable:** distancia mínima sujeto–fondo (defecto 1 m).
- **En OrchidLights:** en la plantilla de atril, comprobar en el plano la distancia al fondo y que haya fixture de contra.
- **Fuente:** "VLS - TV Studio Lighting Fundamentals", p. 5; "ARRI - Lighting Handbook (Espanol)", pp. 14–15.
- **Solidez:** media–alta.

### R-CAM-09 · Relleno suave y sin doble sombra
- **Regla:** El fill debe ser grande y suave (rebote o difusor) para no crear una segunda sombra. Cuanto menos fill, más dramatismo. Un fill duro da dobles sombras poco naturales.
- **Por qué:** el fill «es la luz ambiente» de la toma.
- **Aplica a:** Scene · Rig/patch
- **Contexto:** todos.
- **Configurable:** no.
- **En OrchidLights:** en las plantillas, el fill usa un wash o un fixture de haz ancho (zoom abierto), siempre por debajo del key.
- **Fuente:** "ARRI - Lighting Handbook (Espanol)", p. 13; "VLS - TV Studio Lighting Fundamentals", p. 3.
- **Solidez:** media–alta.

### R-CAM-10 · Más luz no es mejor
- **Regla:** Las cámaras actuales son muy sensibles. Demasiada luz obliga a cerrar el diafragma, alarga la profundidad de campo y aplana la imagen. Trabaja con niveles moderados y estables, y regula con el dimmer del LED.
- **Por qué:** exposición y estética de la imagen.
- **Aplica a:** Scene
- **Contexto:** filmado.
- **Configurable:** no.
- **En OrchidLights:** en «modo cámara», que el asistente no proponga escenas de caras a plena intensidad por defecto.
- **Fuente:** "ARRI - Lighting Handbook (Espanol)", p. 9.
- **Solidez:** media.

### R-CAM-11 · Controlar el derrame sobre fondos y pantallas
- **Regla:** La luz que se escapa a los fondos (paredes, pantallas LED, proyecciones) quita impacto y dirección a la imagen. Córtala con viseras, rejillas o zoom, y apunta los móviles de concierto hacia el público, no a las paredes.
- **Por qué:** la iluminación consiste en dirigir el ojo; el derrame lo dispersa y ensucia el vídeo.
- **Aplica a:** EFX · Scene · Rig/patch
- **Contexto:** todos; especialmente con pantallas o proyección.
- **Configurable:** zonas protegidas del plano (defecto: pantallas y paredes de fondo).
- **En OrchidLights:** marcar en el plano las superficies protegidas y avisar si una posición o un EFX lleva los haces hacia ellas.
- **Fuente:** "ARRI - Lighting Handbook (Espanol)", pp. 8 y 27; "UMD - Henrriquez - The Prom…", p. 52 (*truss* de concierto que empuja la luz hacia el público y la saca de las paredes).
- **Solidez:** media.

### R-CAM-12 · Unidades del mismo modelo no siempre coinciden
- **Regla:** Los LED se fabrican por lotes (*binning*), y dos unidades del mismo modelo pueden diferir. Para cámara, o para filas de fixtures a la vista, usa fixtures calibrados o comprueba y corrige unidad a unidad.
- **Por qué:** los lotes dejan una variación visible.
- **Aplica a:** Rig/patch · Paleta
- **Contexto:** todos; crítico con cámara y en filas a la vista.
- **Configurable:** corrección por unidad.
- **En OrchidLights:** además de la calibración por modelo (R-COL-13), un ajuste RGBW por unidad.
- **Fuente:** "ETC - Uphoff 2023 Color clinic presentation", diapositivas de *binning*, elipses de MacAdam y calibración (≈ pp. 10–20, aprox.); "Mike Wood - … Colour Science CCT…", «When white light isn't white», pp. 15–17.
- **Solidez:** media–alta.

### R-CAM-13 · Bruma fina para que se vean los haces
- **Regla:** Para que se vean los haces, usa bruma fina y uniforme: la de un hazer, que se deja crecer durante minutos, con un ventilador para repartirla. El humo denso echado a chorro solo da nubes locales. Avisa al recinto: dispara los detectores de humo.
- **Por qué:** una niebla fina y residual define los haces sin tapar caras.
- **Aplica a:** Scene · Consola · Rig/patch
- **Contexto:** concierto, club, dj-móvil; boda solo en la pista y avisando.
- **Configurable:** nivel base del hazer (defecto bajo y constante).
- **En OrchidLights:** canal del hazer en la escena base; la máquina de humo, en botones `flash`.
- **Fuente:** "Mike Wood - … Flicker Cameras and Atmospherics", «Smoke without fire», pp. 2–4; "WPI - Lighting Design Handbook Little Theatre 2007", p. 4 (protocolo de alarma de incendio).
- **Solidez:** media.

### Fundamentos aplicados a conciertos y eventos

### R-BAS-01 · Cada look cumple cinco objetivos
- **Regla:** Comprueba cada look contra cinco objetivos: visibilidad selectiva (se ven las caras, sobre todo los ojos, de quien importa), revelación de la forma (sombras que dan volumen), composición, ánimo e información (lugar y momento). Dejar caras en sombra o en silueta es una decisión puntual y consciente, no un descuido.
- **Por qué:** es el marco común de las fuentes de iniciación.
- **Aplica a:** Scene · Piloto
- **Contexto:** todos.
- **Configurable:** permitir silueta (defecto solo en escenas marcadas así).
- **En OrchidLights:** el asistente revisa que cada escena de rol `look` tenga luz frontal o lateral sobre la zona de actuación; si no, avisa, salvo que la escena esté marcada como «silueta».
- **Fuente:** "ETC - Stage Lighting Design guide", pp. 6–9; "VLS - Lighting 102", p. 3; "LibreTexts - Sanders - … 1.11 Diseno de iluminacion", p. 2.
- **Solidez:** alta.

### R-BAS-02 · Qué hace cada ángulo
- **Regla:**
  - **Frontal plano** (a la altura de los ojos): visibilidad sin sombras, pero aplana y proyecta sombras grandes en el fondo.
  - **Frontal a 45° de elevación:** lo natural, como el sol. Con 45°/45° desde dos lados, la cara queda visible y modelada.
  - **Lateral:** esculpe (la luz del baile); su sombra cae hacia el lado contrario.
  - **Contra:** halo, separación y profundidad; admite saturado.
  - **Cenital:** aísla, pero hunde ojos y boca.
  - **Contrapicado** (desde el suelo): antinatural e inquietante; útil a nivel bajo para quitar sombras de sombreros o para hacer de fuego.
  - **Ángulos más verticales:** más dramáticos. **Más bajos:** atardecer o intimidad.
- **Por qué:** la dirección decide forma, ánimo e información.
- **Aplica a:** Rig/patch · Scene · EFX
- **Contexto:** todos.
- **Configurable:** umbrales de clasificación (defecto: frontal si la elevación está entre 30° y 60° (inferido) y el fixture está delante; contra si está detrás; lateral si el acimut supera unos 60° desde el eje).
- **En OrchidLights:** clasificar automáticamente cada fixture del plano 3D por elevación y acimut respecto al centro de la zona de actuación, y usar esa clase para asignar roles y comprobar escenas.
- **Fuente:** "AACT - Lighting Angles", pp. 2–10; "ETC - Stage Lighting Design guide", pp. 27–28; "LibreTexts - Sanders - … 1.11", p. 4; "UDistrital Calle14 - La luz escenica y sus efectos", p. 209.
- **Solidez:** alta.

### R-BAS-03 · Contraluz: ángulo, nivel y público
- **Regla:** Coloca la contra entre unos 45° (espejo del frontal) y 60–75° por detrás, y por debajo del nivel del frontal salvo efecto. Cuida que no deslumbre a las primeras filas. Una contra muy intensa borra la cara: úsala a propósito para siluetas.
- **Por qué:** separa al artista sin quitarle la cara; el deslumbramiento molesta al público.
- **Aplica a:** Scene · EFX · Rig/patch
- **Contexto:** todos.
- **Configurable:** permitir haces hacia el público (defecto solo en escenas de rol `accent` o *blinder*).
- **En OrchidLights:** comprobar en las posiciones y EFX de móviles traseros si el vector del haz cruza la zona de público a la altura de los ojos; avisar salvo rol `accent`.
- **Fuente:** "AACT - Lighting Angles", p. 6; "VLS - TV Studio Lighting Fundamentals", p. 5; "VLS - Lighting 101", p. 6; "UDistrital Calle14…", pp. 210 y 213.
- **Solidez:** alta.

### R-BAS-04 · Laterales a la altura del cuerpo para baile y pista
- **Regla:** Para lucir cuerpos en movimiento, laterales bajos: «cabeza» a 1,5–1,8 m, «media» a 0,9–1,2 m y «espinilla» a 0,3–0,6 m, siempre por debajo de 2,4 m para que no pierdan pegada. Corta el haz para que no toque el suelo si quieres un cuerpo flotando. Con color saturado, los laterales exageran el movimiento y el vestuario. En baile, prioriza lateral y contra sobre frontal.
- **Por qué:** sombras y brillos sobre tronco y extremidades dan volumen; la luz frontal o cenital fuerte aplana.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** shows de baile, coreografías de boda, actuaciones en eventos.
- **Configurable:** alturas (defecto las de la regla).
- **En OrchidLights:** reconocer en el plano los fixtures de suelo o de torre por su altura `y` y etiquetarlos «lateral cabeza/media/espinilla».
- **Fuente:** "LibreTexts - Sanders - … 1.11", p. 4; "ERIC - A Guide to Dance Production…", pp. 53–54; "AACT - Lighting Angles", p. 5; "UMD - Sophisticated Ladies…", p. 21; "ETC - Stage Lighting Design guide", p. 45.
- **Solidez:** alta.

### R-BAS-05 · Key y fill: nunca simétricos del todo
- **Regla:** De las dos fuentes frontales, la más brillante es el key y la que «motiva» la escena (el sol, la ventana, el escenario); la otra es el fill, a menos nivel. Una pequeña diferencia de color entre izquierda y derecha también modela. En televisión, key:fill 3:1; en sala, la fuente no da cifra.
- **Por qué:** la asimetría crea volumen.
- **Aplica a:** Scene
- **Contexto:** todos.
- **Configurable:** relación key:fill en sala (defecto 2:1 (inferido); 3:1 con cámara, véase R-CAM-07).
- **En OrchidLights:** en escenas frontales de dos lados, que el asistente ponga un lado al 100 % y el otro a la relación configurada.
- **Fuente:** "LibreTexts - Sanders - … 1.11", p. 2; "ETC - Stage Lighting Design guide", p. 11; "Strand…", PDF p. 5.
- **Solidez:** alta.

### R-BAS-06 · Cobertura por zonas con solape
- **Regla:** Divide el escenario o la pista en zonas de unos 3 × 3 m (entre 1,8 y 3,7 m, según la fuente), con número impar de zonas de izquierda a derecha para que haya una central. Solapa los haces: en el cruce, la suma debe quedar en ≈ 60 % del pico, y en el borde de la zona, ≈ 40 %. Superpón los ángulos de campo, no los de haz.
- **Por qué:** sin solape hay agujeros al moverse; con zona central se puede aislar el centro sin un *special*.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** todos.
- **Configurable:** tamaño de zona (defecto 3 m) e intensidades de cruce y borde (defecto 0,6 y 0,4).
- **En OrchidLights:** con el plano 3D y el ángulo de haz del perfil, calcular el diámetro a la altura del artista y avisar si hay huecos entre fixtures de un mismo wash.
- **Fuente:** "ETC - Stage Lighting Design guide", pp. 44–45; "VLS - Lighting 101", p. 6; "VLS - Lighting 102", p. 6; "MIT - iPlot an Intelligent Lighting Design Assistant 2005", p. 66; "LibreTexts - Sanders - … 1.12", p. 2.
- **Solidez:** alta (las cifras de cruce y borde, de una fuente).

### R-BAS-07 · Un sistema, una dirección
- **Regla:** Los fixtures que funcionan como un mismo wash (por ejemplo, una fila de móviles haciendo de frontal) deben llegar con la misma dirección, con unos ±5° de tolerancia, aunque el rango aceptable para el conjunto sea mayor. Los abanicos y cruces son un efecto, no un wash.
- **Por qué:** direcciones dispares dan sombras múltiples y un look sucio.
- **Aplica a:** Scene · EFX · Rig/patch
- **Contexto:** todos.
- **Configurable:** tolerancia de dirección (defecto 5°).
- **En OrchidLights:** al crear posiciones de wash con móviles, calcular pan/tilt para que los haces sean paralelos (o converjan) en vez de abrirse en abanico.
- **Fuente:** "MIT - iPlot…", p. 68.
- **Solidez:** media (opinión de un diseñador recogida en la tesis).

### R-BAS-08 · Jerarquía de brillo: la mirada va a lo más brillante
- **Regla:** El ojo va al punto más brillante o de más contraste. Cada look debe tener una zona focal claramente más brillante que su entorno. «Todo a tope» hace perder el control de la atención: resérvalo para momentos puntuales. Un centro más brillante que se apaga hacia los bordes compone bien.
- **Por qué:** la visibilidad selectiva se consigue con contraste.
- **Aplica a:** Scene · Piloto
- **Contexto:** todos.
- **Configurable:** relación foco:entorno (defecto 2:1 (inferido), rango 1:1–10:1).
- **En OrchidLights:** el asistente marca las escenas de rol `look` donde todos los fixtures están al 100 % y no son un `accent` deliberado.
- **Fuente:** "ETC - Stage Lighting Design guide", p. 11; "LibreTexts - Sanders - … 1.11", p. 3; "VLS - Lighting 101", p. 3.
- **Solidez:** alta (la relación numérica es inferida).

### R-BAS-09 · Para que se vea el color, baja luz
- **Regla:** Si un look de color no lee, en vez de añadir fixtures, baja intensidad general (sobre todo los blancos): el color aparece y los seguidores destacan más.
- **Por qué:** el contraste hace visible el color y la figura.
- **Aplica a:** Scene · Piloto
- **Contexto:** concierto, musical, club.
- **Configurable:** no.
- **En OrchidLights:** en los *drops* de color, bajar el nivel de los washes blancos o frontales en lugar de subir todo.
- **Fuente:** "UMD - Sophisticated Ladies a Theatrical Lighting Design MFA thesis 2003", p. 38.
- **Solidez:** media.

### R-BAS-10 · Momento protagonista: aislar
- **Regla:** Para un solo, una balada o el momento emocional clave, aísla: colores profundos, una sola fuente, contraste alto, el entorno retirándose. Empieza aislando al cantante y abre después hacia la banda o el fondo cuando la música crece.
- **Por qué:** «la energía de protagonista enfatiza la emoción»; quitar el entorno hace *zoom* sobre el momento.
- **Aplica a:** Scene · Piloto · Consola
- **Contexto:** concierto-pop/rock (baladas, solos), boda (primer baile, véase R-BAS-22), corporativo (premios).
- **Configurable:** profundidad del aislamiento (nivel del entorno; defecto 20 % (inferido)).
- **En OrchidLights:** botón de consola «Protagonista» (Collection: seguidor o *special* + entorno bajado), y regla de piloto `role look`, `energy [low]`, `enter phrase`.
- **Fuente:** "UMD - Henrriquez - The Prom…", pp. 14 y 54; "UMD - Sophisticated Ladies…", p. 36; "WPI - Lighting Design Handbook…", p. 17.
- **Solidez:** media.

### R-BAS-11 · Construir con la música
- **Regla:** La densidad de luz sigue a la densidad musical:
  - Textura simple → luz simple.
  - Cada nuevo instrumento o capa que entra → más fixtures o una capa nueva.
  - La intensidad sigue los crescendos: el pico de la frase es el punto más brillante.
  - Figuras más rápidas → movimiento más rápido.
  - El clímax lleva el máximo de brillo y los colores más pálidos.
  - Una entrada que perfora la textura (un metal, un *riff*) pide un golpe de luz.

  La energía visual debe igualar a la musical.
- **Por qué:** luz y música se refuerzan; si la luz va por debajo, «falta energía visual».
- **Aplica a:** Piloto · Chaser · EFX · Consola
- **Contexto:** concierto, electrónica/club, dj-móvil.
- **Configurable:** cuánto acompaña la luz a la música (defecto: completo).
- **En OrchidLights:** el piloto asigna más capas activas cuanto más alta la energía, con la velocidad de los EFX ligada al BPM (`speed` 1–2 en energía alta). El acento blanco va en `enter drop`.
- **Fuente:** "U Oregon - Lightmotifs…", pp. 7, 10, 12 y 14; "UMD - Sophisticated Ladies…", pp. 36 y 40.
- **Solidez:** media.

### R-BAS-12 · Dónde cambiar: en los giros de la canción y en el final
- **Regla:** Pon los cambios en los giros musicales y de actitud (cambio de sección, entrada del baile, el primer salto del cantante), no solo en los movimientos de escena. Remata cada canción con un *button*: un cambio en el último golpe, sea de color, de textura, de intensidad o de composición. Un golpe de luz (*bump*) subraya y pide el aplauso.
- **Por qué:** así se lee la estructura de la música.
- **Aplica a:** Piloto · Chaser · Consola
- **Contexto:** concierto, musical, actuaciones en eventos.
- **Configurable:** *button* de final (sí o no; tipo por defecto, cambio de color).
- **En OrchidLights:** reglas `enter section` y `enter drop` para los giros; botón `flash` «Button» en la consola junto a cada look.
- **Fuente:** "UMD - Sophisticated Ladies…", pp. 37–38; "LibreTexts - Sanders - … 1.11", p. 4.
- **Solidez:** media.

### R-BAS-13 · Tiempo de las transiciones
- **Regla:** Los cambios rápidos transmiten agresividad, pasión o ritmo; los lentos, calma o paso del tiempo. Demasiados cambios rápidos cansan la vista. A mitad de un fundido lento puede faltar luz para ver: comprueba el punto medio. El ritmo de los cambios debe seguir el de lo que ocurre en escena. Las fuentes no dan segundos concretos.
- **Por qué:** el tiempo es una propiedad expresiva de la luz.
- **Aplica a:** Chaser · Piloto · Scene
- **Contexto:** todos.
- **Configurable:** fundidos por energía (defecto, en compases o *beats*: baja, 1–2 compases; media, 1 beat a 1 compás; alta, corte o ≤ ½ beat (inferido)).
- **En OrchidLights:** chasers en modo Beats con `fadeIn` y `fadeOut` según la energía; el `hold.min` del piloto evita cambios demasiado frecuentes.
- **Fuente:** "ETC - Stage Lighting Design guide", p. 15; "LibreTexts - Sanders - … 1.11", p. 4.
- **Solidez:** media (cualitativa; los valores son inferidos).

### R-BAS-14 · Contención: no convertirlo en un «light show»
- **Regla:** No cambies de color sin motivo musical o dramático. No uses el estrobo como recurso constante, ni el cenital blanco como look de baile por defecto. No pongas texturas que roben el foco. Con pocos cambios bien colocados se evita el efecto «cutre».
- **Por qué:** los cambios gratuitos distraen y se leen como pobreza de diseño.
- **Aplica a:** Chaser · Piloto · RGBMatrix
- **Contexto:** todos (relajado en club).
- **Configurable:** densidad de cambios (defecto: como mínimo una frase entre cambios de color salvo en `drop` (inferido)).
- **En OrchidLights:** aviso para chasers de color cuyo ciclo es más rápido que la frase y no tienen regla de energía alta; el `hold.min` del piloto actúa de freno.
- **Fuente:** "UDistrital - Diseno de la iluminacion como elemento de la dramaturgia del movimiento danzado", pp. 45 y 48; "ERIC - A Guide to Dance Production…", p. 65; "WPI - Lighting Design Handbook…", p. 15; "UMD - Sophisticated Ladies…", p. 40.
- **Solidez:** media.

### R-BAS-15 · Para improvisar, estados completos
- **Regla:** Si los looks se disparan en cualquier orden (*busking*, piloto automático), cada uno debe ser un estado completo de su capa: todos los canales que su capa controla, no solo «lo que cambia respecto al anterior». Disparar fuera de orden cambios parciales deja niveles incorrectos. Las capas encima (paletas) llevan solo sus canales.
- **Por qué:** el *tracking* supone un orden lineal; el *busking* no lo tiene.
- **Aplica a:** Scene · Paleta · Piloto · Consola
- **Contexto:** concierto, club, dj-móvil, eventos.
- **Configurable:** no.
- **En OrchidLights:** las escenas de rol `look` incluyen dimmer, color y posición de todos los fixtures que usan. Las paletas `override` llevan solo color. Avisar si una escena `look` deja fixtures de su grupo sin valores.
- **Fuente:** "Theatrecrafts - On Inertia History of Tracking vs Presetting", pp. 7–8; "Avolites - Titan Cues incl timing (manual v19.2)", p. 287 (grabar por canal para hacer capas) y p. 301 (atributos en Off).
- **Solidez:** alta.

### R-BAS-16 · Prioridades entre capas
- **Regla:**
  - El *special* o seguidor sobre el cantante tiene más prioridad que los washes de color.
  - Un estrobo «solo» (*swap*) no debe detener el movimiento que corre debajo: la forma va en una prioridad mayor que el estrobo.
  - Los botones de color se agrupan para que solo quede activo el último.
- **Por qué:** sin prioridades, encender una cosa rompe otra al soltarla.
- **Aplica a:** Consola · Piloto · Paleta
- **Contexto:** concierto, club, eventos.
- **Configurable:** no.
- **En OrchidLights:** marco solo para los colores; paleta `override` para el color sobre el look; el EFX de posición en su propia capa (`position`), que sigue mientras dura el acento.
- **Fuente:** "Avolites - Titan Cues…", p. 290 (prioridad del *spot*), p. 296 (grupos de playbacks) y pp. 311–312 (prioridad en *swap* de estrobo).
- **Solidez:** media.

### R-BAS-17 · Mover en negro y tiempos por atributo
- **Regla:**
  - Prepara posición, color y gobo de los fixtures que van a entrar antes de subir su intensidad (*preload*). Al salir, no cambies esos atributos hasta que el dimmer haya llegado a cero.
  - Usa tiempos distintos por atributo cuando convenga: por ejemplo, la intensidad rápida y la posición más lenta.
  - Para efectos en cascada (*peel*, *roll*), solapa los fixtures: 100 % = todos a la vez; 50 % = el siguiente empieza a medio fundido del anterior; 0 % = uno tras otro.
- **Por qué:** se evita que el público vea los focos «colocarse».
- **Aplica a:** Scene · Chaser · EFX
- **Contexto:** todos.
- **Configurable:** solape por defecto de las cascadas (defecto 50 %).
- **En OrchidLights:** en chasers que cambian la posición de móviles, un paso de posición con dimmer a 0 antes del paso visible. Las cascadas, con EFX `serial` y desfase, o con chaser de un fixture por paso.
- **Fuente:** "Avolites - Titan Cues…", p. 290 (*preload*), pp. 302–306 (retardo, fundido, solape, tiempos por atributo) y p. 315 (*kill point* al terminar el fundido).
- **Solidez:** media.

### R-BAS-18 · Consola estable y manejable a oscuras
- **Regla:** Mantén la misma disposición de controles de un show a otro: frontales en un sitio, washes fríos en otro, laterales en otro… para encontrarlos a oscuras y de memoria. Diseña solo lo que el operador puede ejecutar. Para improvisar, deja los efectos en controles de tamaño (en fader) y de velocidad (con un máster de velocidad), en vez de grabar muchas variantes.
- **Por qué:** la improvisación en vivo depende de la memoria muscular.
- **Aplica a:** Consola
- **Contexto:** todos; esencial en dj-móvil y eventos con operador único.
- **Configurable:** plantilla de consola (defecto: looks arriba a la izquierda; colores, posiciones, efectos, *speed dials* y máster fijos).
- **En OrchidLights:** plantilla de consola con zonas fijas; EFX con un deslizador de tamaño y un *SpeedDial* con tap.
- **Fuente:** "ERIC - A Guide to Dance Production…", p. 55; "ETC - Stage Lighting Design guide", p. 39; "Avolites - Titan Cues…", p. 316.
- **Solidez:** media.

### R-BAS-19 · Estructura de un evento: entrada, arranque, transiciones, saludo
- **Regla:**
  - Ten un look «de casa» o base para lo que no es show (entrada de público, discursos sueltos, avisos).
  - Para arrancar, baja la sala a la mitad y sube a la vez los *specials* del escenario (en la fuente, de 30 a 50 %): la atención pasa del público al escenario.
  - En transiciones con gente moviéndose, un azul muy tenue en lugar de negro total.
  - Al final, todo arriba para el saludo.
- **Por qué:** guía la atención y da seguridad.
- **Aplica a:** Scene · Consola · Piloto
- **Contexto:** boda, corporativo, conciertos.
- **Configurable:** looks «Casa», «Arranque», «Transición» y «Saludo» (defecto, crearlos siempre).
- **En OrchidLights:** el asistente crea esas cuatro escenas al montar un proyecto de evento y las coloca en la consola fuera del marco de looks.
- **Fuente:** "WPI - Lighting Design Handbook Little Theatre 2007", pp. 7–8 y 15–18.
- **Solidez:** baja–media (un manual de estudiantes; coincide con la práctica teatral).

### R-BAS-20 · Controla los prácticos y la banda
- **Regla:** Mete en la mesa los atriles iluminados de los músicos, los letreros, las tiras LED y las lámparas de escena, para equilibrarlos con el resto: una banda puede ir en silueta a propósito. Los prácticos pueden ser personajes (un letrero que parpadea).
- **Por qué:** un práctico sin control rompe siluetas y el equilibrio del look.
- **Aplica a:** Rig/patch · Scene
- **Contexto:** concierto, boda (guirnaldas, lámparas del salón), corporativo (marca luminosa).
- **Configurable:** no.
- **En OrchidLights:** patchear los prácticos como dimmers genéricos e incluirlos en las escenas de look.
- **Fuente:** "UMD - Sophisticated Ladies…", p. 41; "UMD - Henrriquez - The Prom…", pp. 52–54.
- **Solidez:** media.

### R-BAS-21 · Boda: las fases de la noche
- **Regla:**
  - **Cena y discursos:** luz cálida, nivel moderado y caras con tintes favorecedores (R-COL-11), con esquema key/fill/contra si hay cámara (R-CAM-07).
  - **Baile:** saturados sobre todo en contra, cenital y laterales de la pista; las mesas, en tintes cálidos bajos.
  - **Picos de fiesta:** primarios y estrobo blanco, sin perder las caras de la pista.

  El paso de la cena al baile es un cambio de sección, no un corte brusco.
- **Por qué:** por la noche, la luz cálida y baja no activa; las caras son lo que se fotografía; la pista admite color fuerte porque las caras no son el objetivo allí.
- **Aplica a:** Piloto · Paleta · Scene
- **Contexto:** boda (también fiestas privadas y cenas de gala).
- **Configurable:** CCT y nivel de la cena (defecto 2700–3200 K, moderado), saturación permitida en pista (defecto libre en contra y cenital, tinte en frontal).
- **En OrchidLights:** reglas de piloto: cena = `energy [low]` con paletas cálidas análogas; baile = `[mid, high]` con paletas de género. Zonas «mesas» y «pista» como grupos separados.
- **Fuente:** inferido de "licht.de - licht.wissen 19 Impact of Light on Human Beings", p. 19 (tarde y noche: tonos cálidos y menos iluminancia); "ETC - Stage Lighting Design guide", pp. 12–13; "Rosco…", pp. 7 y 9; "VLS - TV Studio Lighting Fundamentals", pp. 4–5.
- **Solidez:** baja (inferido por mí: no hay fuente de bodas).

### R-BAS-22 · Boda: primer baile y discursos, para la sala y para la cámara
- **Regla:**
  - **Primer baile:** «momento protagonista» (R-BAS-10), con un *special* o seguidor sobre la pareja, el entorno retirado y caras con tinte cálido o lavanda a nivel estable y alto (R-CAM-02). Nada de verde ni cian en caras. Cuidado con el vestido blanco: R-COL-13 y R-COL-23.
  - **Discursos:** esquema de atril (R-CAM-07), un solo blanco para todas las caras (R-CAM-06), PWM alto (R-CAM-01).
- **Por qué:** son los momentos que se filman y fotografían; un vestido blanco delata cualquier desajuste de blanco o de color.
- **Aplica a:** Scene · Consola · Rig/patch
- **Contexto:** boda.
- **Configurable:** color del *special* (defecto blanco cálido de la casa) y nivel del entorno (defecto 20 % (inferido)).
- **En OrchidLights:** botones de consola «Primer baile» y «Discurso» (Collections) fuera del piloto; armarlos desarma o retiene el piloto (`manualHold`).
- **Fuente:** inferido de "UMD - Henrriquez - The Prom…", p. 14; "VLS - TV Studio Lighting Fundamentals", pp. 4–5; "ARRI - Lighting Handbook (Espanol)", pp. 10–13; "Mike Wood - … Colour Science CCT…", «TLCI», pp. 26–27; "Rosco…", pp. 7 y 9.
- **Solidez:** baja (inferido; las piezas son sólidas, su aplicación a bodas no tiene fuente).

### R-BAS-23 · Líneas de composición en posiciones y EFX
- **Regla:**
  - **Composición horizontal:** calma y equilibrio (también se asocia a lo frío).
  - **Vertical:** acción, fuerza y tensión.
  - **Diagonal:** desequilibrio, originalidad y energía.
  - **Curva:** movimiento y emoción intensa.

  Elige la figura de las posiciones (haces en paralelo vertical, abanico, cruces en diagonal) y las formas de EFX según la energía.
- **Por qué:** la dirección visual de las líneas tiene una lectura emocional.
- **Aplica a:** EFX · Scene (posiciones) · Piloto (`position`)
- **Contexto:** concierto, club, eventos.
- **Configurable:** mapa línea → energía (defecto: baja = verticales o paralelas quietas; media = abanicos; alta = diagonales y cruces; curvas en EFX de círculo y ocho en energía alta).
- **En OrchidLights:** escenas de posición con `auto: role position` etiquetadas por figura; el piloto elige figura según la energía.
- **Fuente:** "UChile - Rospigliossi y Perez…", p. 69.
- **Solidez:** baja–media (principio de composición pictórica trasladado a haces; el traslado es inferido).

---

## 2. Valoración de las fuentes

| Documento | Utilidad | Qué aporta / por qué no |
|---|---|---|
| ETC - Selador White Paper (LED colour mixing) | alta | Límites del RGB (ámbar, cian y violeta lavados; piel hiperreal) y valor del multiemisor. Texto de fabricante, pero coincide con Wood. |
| ETC - Uphoff 2023 Color clinic presentation | baja–media | Diapositivas casi sin texto: *binning*, elipses de MacAdam y calibración para cámara. Sirve para justificar la corrección por unidad. |
| Mike Wood - Colour Perception (antología) | alta | Efecto H-K con cifras (2–2,5×), deriva térmica del ámbar, sensibilidad al rojo profundo y sesgo de los primarios. |
| Mike Wood - Colour Science, CCT and Colour Rendering (antología) | alta | Verde frente a magenta, MacAdam, mireds, cambio de color al atenuar, CRI, CQS, TLCI (umbrales 85/50), TLMF y TM-30. La base técnica de la parte de cámara. |
| Mike Wood - Perceived Brightness | media | La fórmula brillo ∝ (CCT/5600)^1,4 con dos ejemplos; un estrobo de color se ve blanco. Son diapositivas: poco texto. |
| Vari-Lite - SmartColor White Paper | media | Datos de RGBW en blanco cálido (menos del 50 % de salida, CRI 34) y la idea de controlar con CCT + CMY. |
| ARRI - Lighting Handbook (Español) | media–alta | Key, fill, separación y fondo; balance de blancos; CTB con −85 %; derrame; verde/magenta. Pocas cifras. |
| Mike Wood - Flicker, Cameras and Atmospherics (antología) | alta | PWM frente a obturador rodante, umbrales IEEE y SVM (400 Hz, 1 kHz, 1,5 kHz, 3 kHz), factores de riesgo del parpadeo y bruma. |
| VLS - TV Studio Lighting Fundamentals | alta | Ángulos (45/45, contra a 60–75°), proporciones 50:150:100, 1 m al fondo y cuatro puntos para varias cámaras. |
| AACT - Lighting Angles | alta | Qué hace cada ángulo, con ventajas y riesgos. Fuente principal de BAS-02 y BAS-03. |
| Avolites - Titan Cues incl timing | media | Mecánica de consola útil para improvisar: prioridades, grupos, *preload*, *kill point*, solape, tiempos por atributo, tamaño y velocidad en fader. No da criterio estético. |
| CNCA Chile - El diseño teatral (vol. 1) | baja | Proceso creativo general; solo aporta que la luz puede dar ritmo y segmentar el relato, como la música (p. 22). |
| ERIC - A Guide to Dance Production (1981) | media | Iluminar baile (laterales bajos por debajo de 2,4 m, washes cálido/frío, consola coherente entre teatros); aviso contra el «light show». |
| ETC - Stage Lighting Design guide | alta | Objetivos, propiedades, tintes delante y saturados detrás, complementarios, significado del color, tempo de transiciones, zonas de 3 m y *red shift*. |
| INAEM - La luz a escena (2015) | nula | Programa de unas jornadas; sin contenido técnico. |
| Lee Filters - The Art of Light | media | Packs de geles para DJ y rock, pack cosmético, y coordenadas x,y de cada filtro (útiles para traducir geles a RGB). |
| LibreTexts - Boltz - 1.07 | baja | Proceso de plano, enfoque y desglose; define cue como dónde, qué y cuánto tarda. |
| LibreTexts - Sanders - 1.11 Diseño de iluminación | media | Key motivado frente a fill, el ojo va al mayor contraste, *bump cues*, alturas de laterales para baile. |
| LibreTexts - Sanders - 1.12 Equipos | baja | Ángulo de haz frente a ángulo de campo (solapar los de campo). |
| licht.de - Impact of Light on Human Beings | baja | Luz cálida y baja por la noche, fría y alta de día (solo apoyo indirecto para la cena de boda). |
| MIT - iPlot (2005) | media | Objetivos «zona + dirección», cruce 0,6 y borde 0,4, dirección coherente ±5°, reutilizar el estilo del diseñador: ideas de producto. |
| MIT - Light Dance (1989) | nula | Ensayo filosófico-artístico sin práctica aplicable. |
| Rosco - Guide to Color Filters 2022 | alta | Vocabulario de geles por uso: caras, acentos, cielos, efectos y colores «de concierto», con recomendaciones de diseñadores. |
| Strand - Using Strand Filters in Theatre | alta | Criterio de color sobre piel, cruces entre saturados, color en contra, degradado de cielo y diferencia izquierda/derecha. |
| Theatrecrafts - On Inertia (tracking vs presetting) | media | Por qué improvisar exige estados completos (*block*) y no cambios parciales. |
| U Oregon - Lightmotifs (Wagner) | media | Construir la luz con la densidad y los crescendos de la música: aplicable al piloto. |
| UChile - Rospigliossi y Pérez | media | Armonías (análoga, complementaria, por desaturación), separadores neutros, significado del color y lectura emocional de las líneas. |
| UDistrital - Diseño de la iluminación… movimiento danzado | baja–media | Diferencias por género (ballet blanco y lleno, contemporáneo oscuro y contrastado) y críticas al estrobo y al color sin sentido. |
| UDistrital Calle14 - La luz escénica y sus efectos | baja | Luz desde el suelo como inquietante; natural = calma, antinatural = tensión; una contra intensa borra la cara. |
| UM - Dibujo con luz (unidad didáctica) | baja | Física básica en diapositivas (ley del cuadrado inverso, complementarios, CCT). |
| UMD - Henrriquez - The Prom (2024) | media | «Momentos protagonista», *truss* de concierto (luz al público y fuera de las paredes), RGBWW para cielos cálidos y prácticos con carácter. |
| UMD - Jane Eyre (2005) | baja | Solo he revisado el índice: proceso de un drama musical sin parte de conciertos. |
| UMD - Sophisticated Ladies (2003) | media–alta | Revista musical casi concierto: aislar y luego construir, *buttons*, bajar luz para que se vea el color, energía visual igual a la musical, silueta de la banda. |
| UNAM - Luminotecnia escénica básica | baja | Percepción de brillo relativa, adaptación del ojo y objeto rojo bajo luz verde. Sin cifras propias. |
| UNAM - Páez Ramírez - Iluminación teatral (1992) | baja | Solo he revisado el índice: teatro de tungsteno básico, ya cubierto por fuentes mejores. |
| Uniarts Helsinki - 360 Degrees | baja | Solo he revisado el índice y la introducción: ensayos sobre autoría y oficio, sin reglas. |
| VLS - Lighting 101 | media | Sistema McCandless (zonas, 45°), par cálido/frío y color según el ánimo. |
| VLS - Lighting 102 | alta | Funciones de la luz, tres puntos, contra que «colorea las sombras» o halo cálido, zonas de 8 ft y tabla de geles de partida. |
| WPI - Lighting Design Handbook Little Theatre | baja–media | Look base de la sala, estructura sala → arranque → *blue-out* → saludo, protocolo de bruma y alarma. |

---

## 3. Ideas para la app

1. **Selector de color por nombre de gel.** Rosco y Lee → coordenadas x,y → mezcla por fixture según sus emisores. Pensar en geles es como trabajan los diseñadores, y las consolas ya traen bibliotecas de color. Fuentes: Lee p. 16 (x,y de cada filtro); Selador PDF p. 4; ETC Stage Lighting Design guide p. 34.
2. **Control de calidez en mireds** en el selector de color, y un desplazamiento en mireds aplicable a toda una escena para «calentar ¼». Fuente: Wood, «Mireds or mireks?», p. 22, que propone justo esto para consolas.
3. **Control tipo SmartColor (CCT + CMY)** para fixtures multiemisor, que oculte cuántos emisores hay. Fuente: Vari-Lite, PDF p. 5.
4. **Comprobación de caras:** avisa si una escena de rol frontal o caras usa verde, cian o amarillo saturado, tiene un blanco con tinte verde o mezcla modelos distintos. Fuentes: Rosco pp. 9–16; Strand PDF pp. 3–5; Wood «When white light isn't white» y «Where are we?».
5. **«Modo evento filmado».** Fija los canales de refresco y PWM al máximo; avisa de LED a nivel bajo en caras, de fixtures sin TLCI suficiente en caras y de mezclas RGB con RGBA; aplica la reducción de blancos para cámara. Fuentes: Wood, «Rolling…», «Flicker», «SVM», «TLCI»; ARRI.
6. **Comprobación de fotosensibilidad:** alternancias rojo/azul, estrobos de apagado total demasiado largos y chasers en la banda de 3–80 Hz. Fuente: Wood, «Flicker» y «SVM».
7. **Tabla de ajuste de brillo por tono** (efecto H-K), editable por el diseñador y aplicada en chasers y paletas. Fuente: Wood, «Lightness», pp. 20–22.
8. **Calibración de blanco por modelo y por unidad,** guardada en el proyecto: «el blanco de la casa». Fuentes: Uphoff (calibración); Wood (MacAdam y *binning*).
9. **Emulación de *red shift*** al atenuar LED que conviven con tungsteno. Fuentes: ETC Stage Lighting Design guide p. 34; Wood «Part 2».
10. **Clasificación automática de ángulos** a partir del plano 3D (frontal, 45°, lateral, contra, cenital, suelo), con comprobación de cobertura (zonas de 3 m, cruce 0,6 y borde 0,4, dirección coherente ±5°, haces hacia el público o hacia pantallas). Fuentes: iPlot pp. 12, 66 y 68; ETC pp. 44–45; AACT.
11. **Plantillas de escena:** «Atril/discurso» (key/fill/contra 100/33/67), «Protagonista/primer baile», y los looks de evento «Casa», «Arranque», «Transición» y «Saludo». Fuentes: VLS TV pp. 4–5; Prom p. 14; WPI pp. 7 y 15–18.
12. **Desglose por canción o momento:** hoja con hora, lugar, acción, palabras clave de luz y seguidores, que genera reglas del piloto y botones. Fuentes: The Prom pp. 25–44 (desglose de escenas); ETC p. 42 (lectura del guion).
13. **Botón *Button*** de final de canción y botón de *bump* en la plantilla de consola. Fuentes: Sophisticated Ladies p. 38; Sanders p. 4.
14. **Plantilla de consola estable entre shows:** zonas fijas, colores en marco solo, posiciones en su capa, EFX con tamaño en fader y máster de velocidad. Fuentes: ERIC p. 55; Avolites pp. 296, 311 y 316.
15. **Paletas de género precargadas** (Rock, DJ 1, DJ 2, «Concierto Rosco»), traducidas desde los packs de geles. Fuentes: Lee p. 13; Rosco pp. 10–15.
16. **Generador de paletas por armonía** (análoga, complementaria, monocromática) con separador neutro opcional y avisos de tonos «pobres» según los emisores del fixture. Fuentes: UChile pp. 104–109; Selador PDF pp. 2–3.
17. **Guías de estilo guardadas como «casos»:** el diseñador reutiliza la combinación de preferencias de un show anterior. Fuente: iPlot pp. 76–77 (razonamiento basado en casos).
18. **Aviso de calentamiento:** paletas con mucho ámbar grabadas en frío. Fuente: Wood, «It's not easy being green», pp. 20–21.
19. **Degradado de cielo o cyc** como plantilla de RGBMatrix. Fuentes: Strand PDF p. 5; Rosco p. 14.

---

## 4. Contradicciones y gusto (lo que debe ser configurable)

- **¿Gustan los complementarios?** ETC (pp. 13 y 32) y Rosco (p. 15: rosa intenso + turquesa, «dinámico») los recomiendan, y un diseñador de eventos busca a propósito que los colores «vibren» (Rosco p. 15). UChile (pp. 108–109) sostiene que colores muy distantes rara vez agradan sin un blanco o un gris entre ellos. → Control «contraste cromático» (análogo ↔ complementario) por energía y contexto.
- **Saturación y sobresaturación.** Wood prefiere el render natural y considera que sobresaturar es tan malo como quedarse corto (TM-30, p. 26), y el Selador ve el aspecto hiperreal como defecto. Pero el propio Wood lo acepta en rock, musical o parque temático; The Prom trabaja con paletas atrevidas, y Tipton se queda con lavanda, azul y claro. → Control de saturación máxima por contexto y por posición (frontal o contra).
- **Significado de los colores.** Azul = tristeza (ETC p. 13), azul = color «feliz y brillante» (Wood, «Feeling blue») y azul = imagen icónica de concierto (Rosco p. 8, Tom Kenny). Rojo = peligro o pasión en Occidente y color de boda en China (UChile p. 111). Musser: «no hay reglas» (Rosco p. 3). → Diccionario emoción → color editable; nunca fijo.
- **¿Cuántos cambios?** Sophisticated Ladies pone cambios en cada giro y *buttons* al final de cada número. WPI pide pocos cambios para no resultar cutre; UDistrital y ERIC critican el color sin sentido y el «light show». → Control «densidad de cambios» (y `hold.min` del piloto) por contexto: alto en club, medio en concierto, bajo en boda y corporativo.
- **Cantidad de luz frontal.** El teatro de texto y los eventos necesitan caras visibles (ETC, AACT); el baile y la revista bajan el frontal y suben laterales y contra (ERIC p. 53, Sophisticated Ladies p. 20); el ballet quiere luz blanca y llena, el contemporáneo oscuridad y contraste (UDistrital p. 47). → Proporción frontal/lateral/contra por estilo.
- **Color de la contra.** «Colorear las sombras» frente a «halo cálido intenso» (VLS 102 p. 6), frente a «aquí va el saturado» (AACT p. 6). → Preferencia del diseñador.
- **Cambio de color al atenuar.** El tungsteno, que enrojece al bajar, resulta natural y cómodo (Wood, «Part 2»); el LED que no cambia evita sorpresas (ETC p. 34). → *Red shift* emulado sí/no.
- **¿Ojo o instrumento?** Para público en sala, «si el ojo y el luxómetro discrepan, manda el ojo» (Wood, «To CIE», p. 21). Para cámara, quien ilumina «no puede juzgar a ojo» y mira el monitor (Wood, «TLCI», p. 28). → El modo «sala» y el modo «cámara» cambian qué valor se toma por bueno (blancos, saturados y métricas).
- **Umbrales de parpadeo.** IEEE 1789: sin riesgo por encima de 1250 Hz. Hay quien sostiene que por encima de 160 Hz no hay problema. El reglamento europeo SVM equivale a ≈ 900 Hz o 1,5 kHz, y el DoE habla de efectos hasta 5 kHz (Wood, «Flicker» y «SVM»). → Frecuencia mínima exigida en modo cámara, configurable.
- **Métrica de color.** CRI frente a CQS, TM-30 o TLCI (Wood): ningún índice basta por sí solo, y para mezclar dos modelos hace falta además el TLMF. → La app no debe imponer una métrica: campos opcionales y criterio del diseñador.
- **Visibilidad frente a aislamiento.** La visibilidad es el objetivo primario (ETC p. 6); los «momentos protagonista» de aislamiento y alto contraste (The Prom p. 14, Calle14) la sacrifican a propósito. → Marca «silueta / aislamiento» por escena, que desactiva la comprobación de caras.

