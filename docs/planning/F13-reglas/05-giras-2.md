# Giras, parte 2 (GIRB): reglas de diseño sacadas de conciertos y eventos de televisión

Fuentes: los 49 artículos de Lighting&Sound America y LSi de `lsa-part2.txt` y los cuatro documentos sueltos de `5-Conciertos-y-giras/`: los planos de Peter Gabriel, Siniscalco, la tesis del MIT y el capítulo de Kärki sobre Pink Floyd.

**Cómo leer las referencias**

- **LSA:** «p.» es la página del PDF. La p. 1 es la primera página del reprint, o la portada si el reprint la lleva.
- **LSi, Eurovisión (archivo Theatrecrafts):** «p. rev.» es el folio de la revista. No se pudo fijar la página del PDF.
- **Siniscalco:** página del PDF, que es el folio de la revista menos 42.
- **Kärki:** página del manuscrito, que coincide con la del PDF.
- **MIT:** numeración impresa.
- **Peter Gabriel:** la hoja es la página del PDF; hay 14.
- **Abreviaturas:** en «También» abrevio por artista y año; los nombres completos están en la sección 2. SB es Super Bowl, ESC es Eurovisión, TOP es Twenty One Pilots y WOTP es Will of the People.
- **Super Bowl y Eurovisión 2009:** SB2021, SB2023, SB2025 (con Cory FitzGerald), SB2026 y ESC2009 son de Al Gurdon. Que coincidan entre ellos no cuenta como varias fuentes.
- **Números:** los que no da la fuente van marcados como «inferido». Los valores DMX de las paletas son míos; las fuentes nombran colores, no valores.

---

## 1. Reglas

### Estructura del show

### R-GIRB-01 · Reserva de revelación: no gastes el rig entero al principio
- **Regla:** arranca con una parte del rig y guarda al menos un grupo y el efecto estrella para el último tercio del show. Pirotecnia, confeti y «todo encendido» no van en el primer golpe.
  - Las capacidades de un mismo foco también se sueltan por tramos. Lady A usó los multicelda como lavado en los teloneros y en los tres primeros temas, con efectos de píxel del tema 4 a la mitad del show. El efecto más vistoso (*flower*) solo salió a partir de la mitad.
- **Por qué:** «You can't blow up the Death Star halfway through the show» (Lorde). Si todo se ve al principio, no queda a dónde ir.
- **Aplica a:** Piloto | Consola | Rig/patch
- **Contexto:** todos los conciertos; boda o fiesta larga, en los bloques de baile.
- **Configurable:**
  - Qué se reserva y desde cuándo se libera: por defecto, el último tercio (M72, Muse WOTP).
  - Tramos: 3 por defecto. Los cortes 0-15 / 15-50 / 50-100 % los he convertido yo de los temas de Lady A.
  - Rango: 0-50 % del show en reserva.
- **En OrchidLights:**
  - Feature nueva: atributo «disponible desde» (en % del show o en número de sección) en la regla del piloto.
  - Hoy se puede aproximar con `weight` 0, o `auto: null`, hasta que el operador pulse «Fase 2» o «Final», que arranca un marco.
  - Linter: avisa si un grupo marcado *reveal* sale en una función del primer X % del show.
- **Fuente:** "LSA - Lorde Tour 2018 (reprint).pdf", p. 4; "LSA - Lady A Tour 2021 (reprint).pdf", p. 4.
  - También: Panic 2018 p. 3, Paramore 2023 p. 4, Shakira 2026 p. 2, Shawn Mendes 2019 p. 4 y 6, RHCP 2012 p. 1-2, Muse WOTP 2023 p. 7, Muse 2016 p. 5, Springsteen 2016 p. 6, Luke Bryan 2018 p. 2, Kärki p. 21.
- **Solidez:** alta, con más de diez diseñadores; los cortes de los tramos, media.

### R-GIRB-02 · Apertura reducida y revelado
- **Regla:** abre con el artista solo con key o seguidor, o con el rig «plano», sin vídeo ni efectos. Revela el rig entero de golpe al empezar el tema 2 o en el primer golpe grande del tema 1.
  - Luke Bryan pasa unos 3,5 min solo en el B-stage, «no distractions, no big video», y el kabuki cae al empezar el tema siguiente.
  - Variante: la apertura sale de un blanco cegador (SB2021).
- **Por qué:** el revelado es el primer gran momento del show.
- **Aplica a:** Piloto | Consola | Scene
- **Contexto:** concierto; boda (entrada de los novios); corporativo (apertura).
- **Configurable:**
  - Punto de revelado: inicio del tema 2 (por defecto), primer drop del tema 1 o tema N.
  - Capas apagadas en la apertura: por defecto, haz, píxel, estrobo y efectos.
- **En OrchidLights:** escena «Apertura» (key más lavado bajo) y botón «REVELAR» que arranca el primer look completo. Hasta el revelado, el piloto está desarmado o con la capa look en manual (`orchidctl auto layer look off`).
- **Fuente:** "LSA - Luke Bryan Tour 2018 (reprint).pdf", p. 2.
  - También: Lady A p. 2, Rascal Flatts 2014 p. 3, Shania 2015 p. 2, Phish 2018 p. 8, Rolling Stones 2024 p. 5, SB2021 p. 11.
- **Solidez:** alta.

### R-GIRB-03 · Efecto estrella con pocos usos, y un grupo que solo sale en un tema
- **Regla:** usa un efecto muy reconocible en 1-3 temas por show.
  - Springsteen: 10 MagicRing en solo 3 temas.
  - Luke Bryan: llamas en 2 temas.
  - Shania 2018: láser en 2 temas.
  - Mumford: efectos en 6-7 temas.
  - Además, reserva un grupo de focos que solo aparezca en un tema, normalmente el final. En Shawn Mendes, 26 Mole Spacelites salen solo en «In My Blood».
- **Por qué:** «We try not to overuse it, because it's a really recognizable effect.»
- **Aplica a:** Piloto | Rig/patch | Chaser
- **Contexto:** todos. En boda, el efecto del primer baile o del último tema.
- **Configurable:**
  - Usos máximos por show: 3 por defecto (rango 1-5).
  - Grupo «firma» por tema: ninguno por defecto.
- **En OrchidLights:**
  - Regla `role: accent`, `weight: 1`, `enter: drop`.
  - Feature nueva: límite de usos por sesión.
  - Linter: avisa si un grupo «firma» sale en más de una función.
- **Fuente:** "LSA - Springsteen Tour 2016 (reprint).pdf", p. 4; "LSA - Shawn Mendes Tour 2019 (reprint).pdf", p. 6.
  - También: Luke Bryan p. 5, Shania 2018 p. 5, Mumford 2019 p. 6, Rascal Flatts p. 4, Panic p. 4, TOP 2019 p. 9, Usher 2011 p. 6, M72 p. 7 (especiales concentrados en 3-4 momentos).
  - En contra: Rammstein 2012 p. 5 (efectos en todas las canciones menos 5).
- **Solidez:** alta.

### R-GIRB-04 · Arco del show: anclas fijas, picos repartidos, clímax al final
- **Regla:** fija qué abre y qué cierra cada noche, aunque el centro cambie. M72 tiene 4 canciones ancla. Reparte los números grandes de forma regular y construye hacia un clímax al final.
- **Por qué:** el arco se sostiene aunque cambie el setlist. «We wanted to give each show an emotional curve» (Phish 2024).
- **Aplica a:** Piloto | Consola
- **Contexto:** todos, incluidos DJ y boda.
- **Configurable:**
  - Anclas: 2 por defecto (apertura y cierre).
  - Picos por hora: la fuente no da número.
  - Clímax: al final, por defecto.
- **En OrchidLights:**
  - Feature nueva: curva de energía objetivo por fase del show en los ajustes del piloto. Hoy la energía se mide o se fija a mano.
  - En la consola, botones fijos de apertura y de cierre.
- **Fuente:** "LSA - Metallica M72 World Tour 2023.pdf", p. 6; "LSA - Rolling Stones Tour 2024 (reprint).pdf", p. 4 (rev. 40).
  - También: Phish 2024 p. 4, Muse Wow Signal 2026 p. 5, Springsteen p. 6, Rascal Flatts p. 5.
- **Solidez:** alta.

### R-GIRB-05 · El cierre: soltarlo todo o quitarlo todo
- **Regla:** el último bloque tiene que distinguirse, por uno de dos caminos:
  - **Máximo:** el bloque con más energía y más cues, donde sale todo lo guardado. Shakira lo planteó «like an all-out rave»: el último tema llevó unas 20 h de programación, frente a 4-6 h de un tema normal.
  - **Desnudo:** fuera todo menos la luz. McGraw apaga las pantallas en el último tema, «his way of saying goodnight».
- **Por qué:** un cierre igual al resto no se recuerda.
- **Aplica a:** Piloto | Chaser | Scene
- **Contexto:** concierto; boda (último baile); DJ (último tema).
- **Configurable:**
  - Tipo de cierre: máximo (por defecto) o desnudo.
  - Duración: 1-2 temas (inferido).
- **En OrchidLights:**
  - Máximo: en el tramo final, más peso a accent y estrobo, y chasers en Beats con hold de 1 beat o menos.
  - Desnudo: un look de cierre que elige el operador.
- **Fuente:** "LSA - Shakira Tour 2026 (reprint).pdf", p. 2; "LSA - Tim McGraw Standing Room Only Tour 2024.pdf", p. 5.
  - También: Lorde p. 4, Shawn Mendes p. 6, TOP 2019 p. 6, Springsteen p. 6, Rascal Flatts p. 5-6, SB2023 p. 8 (las luces de estadio solo para los golpes blancos y el destello del número final), Kärki p. 21-22.
- **Solidez:** alta.

### R-GIRB-06 · Momento íntimo: el rig se queda en un foco o cambia de familia de luz
- **Regla:** incluye 1-2 momentos en que el resto del rig se apaga. Queda un foco sobre el piano o el cantante, o una familia distinta de fuentes cálidas y cercanas a baja intensidad: tubos LED repartidos por el backline, bombillas de filamento, Skypans. La luz queda estable, con movimiento lento o sin movimiento.
- **Por qué:** contrasta con los temas densos. El salto de «huge, over-the-top production» a «she's just singing» da credibilidad al artista (Lady A).
- **Aplica a:** Scene | Piloto | Rig/patch
- **Contexto:** pop, country, folk, cantautor; boda (cena, primer baile). Energía baja.
- **Configurable:**
  - Momentos: 1-2 (inferido).
  - Grupo «íntimo».
  - Temperatura: la fuente dice tungsteno sin dar K; 2.700-3.200 K es inferido.
- **En OrchidLights:** escena «Íntimo» dentro del marco solo de looks, con el resto a 0. Regla `role: look`, `energy: [low]`, `enter: section` y peso alto.
- **Fuente:** "LSA - Twenty One Pilots Tour 2017 (reprint).pdf", p. 4 («I bring the rig down to a single spotlight on the piano»); "LSA - Lady A Tour 2021 (reprint).pdf", p. 4 (14 Titan Tube con «the rest of the rig off»).
  - También: Lainey Wilson 2025 p. 3, Shania 2015 p. 2, Weeknd 2017 p. 7, TOP 2019 p. 4, Shakira p. 2, ESC2018 p. rev. 35, Kärki p. 21 (bis acústico con luz estable y láser lento).
- **Solidez:** alta.

### R-GIRB-07 · Dentro del tema, el rig entra por capas
- **Regla:** empieza el tema con un grupo pequeño y suma el resto en un punto musical concreto (primer estribillo, drop). En MCR, los FR10 barren y se apagan detrás del cantante, y entonces entra todo lo demás.
- **Por qué:** el tema crece, «it starts, then builds and builds» (Shawn Mendes).
- **Aplica a:** Chaser | Piloto | Scene
- **Contexto:** rock y pop; de energía media a alta.
- **Configurable:**
  - Momento en que entra el rig completo: primer estribillo (inferido).
  - Niveles por tema: 2-3.
- **En OrchidLights:** 2-3 looks de densidad creciente para el mismo tema (`energy` low, mid y high), que el piloto sube con `enter: phrase` o `drop`. Alternativa: una cue list que va sumando grupos.
- **Fuente:** "LSA - My Chemical Romance Tour 2023 (reprint).pdf", p. 4.
  - También: Shawn Mendes p. 4, Lorde p. 3-4 («I want to wait until this specific musical cue»).
- **Solidez:** alta.

### R-GIRB-08 · Contraste dentro de la canción: base oscura, golpe, vuelta
- **Regla:** monta la canción sobre una base oscura y saturada a baja intensidad, mete golpes cortos a plena intensidad en un solo color o en blanco, y vuelve a la base. En Rammstein hay unos 10 s de base y luego el golpe.
  - Variante de color, para una balada que crece: azul en las partes tranquilas; rojo, naranja y amarillo en los picos («The Great Gig in the Sky»).
- **Por qué:** el impacto viene del contraste, no de mantener la intensidad.
- **Aplica a:** Scene | Piloto | Consola
- **Contexto:** rock y metal en energía alta. La variante de color, en cualquier balada que crece.
- **Configurable:**
  - Intensidad de la base: la fuente no da número.
  - Duración del golpe: 1-2 compases (inferido).
  - Color del golpe: blanco o el de la canción.
- **En OrchidLights:** el look base se queda; encima, un accent con `enter: drop` y `hold.min: 1`, sin tocar la capa look.
- **Fuente:** "LSA - Rammstein Tour 2012 (reprint).pdf", p. 8; "Uniarts Helsinki - Karki - Back to the UFO Pink Floyd Division Bell tour 2022.pdf", p. 18.
  - También: Slipknot 2015 p. 5, Muse Wow p. 3.
- **Solidez:** alta para la estructura; media para la variante de color (una sola descripción).

### R-GIRB-09 · En una sección larga, guarda luz para la segunda mitad
- **Regla:** en una sección larga (una jam de 17 min en Phish, un bloque de baile), no gastes todo al entrar. Cuando el contenido inicial «ha tenido su momento», saca luz nueva para mantener el interés hasta el final. Mete elementos nuevos con frecuencia.
- **Por qué:** el público se aburre cuando ya ha visto todo lo que va a pasar. Kuroda se contiene hasta «the latter parts of the jam sequences».
- **Aplica a:** Piloto
- **Contexto:** jam, DJ y club; boda en bloques de baile largos.
- **Configurable:**
  - Compases sin cambio antes de escalar: la fuente no da número; 32 es inferido.
  - Cuánto escala: una capa.
- **En OrchidLights:** usar `hold.max` en la capa look. Feature nueva: tras N compases en la misma energía, el piloto pasa a un look de esa energía con más grupos.
- **Fuente:** "LSA - Phish Tour 2024 (reprint).pdf", p. 5-6; "MIT - Making Musical Magic Live production technology for music performance 2020.pdf", p. 190.
- **Solidez:** media.

### R-GIRB-10 · Contención: deja respirar el look y cambia el color solo con motivo
- **Regla:** no cambies la luz solo porque puedes: «You don't have to have a lighting cue, even though it's written in.» Dentro de una canción, el color cambia en un punto fuerte (sección, drop, puente) o narrativo. Entre medias se varía la intensidad, la posición o la forma.
- **Por qué:** cambiar de color solo por «ringing the changes» se siente «ancillary and unmotivated» (Gurdon).
- **Aplica a:** Piloto | Paleta | Chaser
- **Contexto:** todos. Más estricto en rock clásico, con un único artista y en televisión; en club se relaja (ver la sección 4).
- **Configurable:**
  - Entrada mínima de la capa color: `section` por defecto; `phrase` o `bar` en club.
  - Hold de los looks en energía baja: largo, con `hold.max: 0`.
- **En OrchidLights:** capa color con `enter: section`. Looks de energía baja con `enter: section` y `hold.max: 0`.
- **Fuente:** "LSA - The Who Tour 2019 (reprint).pdf", p. 4; "LSA - Super Bowl 2025 production (reprint).pdf", p. 7.
  - También: RHCP 2012 p. 3 (lo dice de las pantallas, no de la luz).
- **Solidez:** media-alta. Choca con los shows de muchos cues (R-GIRB-53).

### Color

### R-GIRB-11 · Un color dominante por canción, más blanco
- **Regla:** cada canción tiene un color dominante (monocromo) o una pareja (bicromo), y se respeta todo el tema. El complemento es el blanco, no un tercer color.
  - Si el color significa algo, se repite cada noche: «"Car Radio" will always be blue».
  - Para cada canción, un color fijo y, si lo admite, una alternativa. En M72, «Creeping Death» es roja, pero pasa a verde si va al lado de «Fuel»; «No Leaf Clover» en rojo-ámbar «no funciona».
- **Por qué:** un color por canción le da identidad y hace legible el cambio de tema.
- **Aplica a:** Paleta | Scene | Piloto
- **Contexto:** pop, rock, R&B, country; DJ con temas recurrentes.
- **Configurable:**
  - Colores por canción: 1 más blanco (por defecto), 2 más blanco, o libre.
  - Tabla canción → paleta, con su alternativa.
- **En OrchidLights:**
  - Paleta por canción en el documento. Campos nuevos: color dominante, paleta alternativa y tipo.
  - La capa color del piloto no sale de la paleta del tema y solo cambia en `section`.
- **Fuente:** "LSA - Shawn Mendes Tour 2019 (reprint).pdf", p. 8 («each song having a color and being truthful to that color. We will complement that color with white»); "LSA - Twenty One Pilots Tour 2019 (reprint).pdf", p. 6; "LSA - Metallica M72 World Tour 2023.pdf", p. 6.
  - También: Weeknd 2017 p. 10, Lorde p. 5, Mötley 2014 p. 6, Rammstein p. 8, Lady A p. 4, Tim McGraw p. 3, Shania 2018 p. 5, SB2023 p. 7.
- **Solidez:** alta.

### R-GIRB-12 · Dos canciones seguidas, paletas distintas
- **Regla:** dos canciones seguidas no comparten paleta. M72 evita «four blue songs in a row» y solo de vez en cuando repite color en dos seguidas.
  - Alterna también el tipo de paleta: monocromo, pastel, saturado (Lady A).
  - Si hay dos familias de estilo de programación, no más de 3 temas seguidos de la misma (Twenty One Pilots).
- **Por qué:** el color es la forma más barata de que el show no se repita. Usher: «no two songs really look alike in the color spectrum».
- **Aplica a:** Paleta | Piloto
- **Contexto:** todos.
- **Configurable:**
  - Temas seguidos con el mismo tono: 1 por defecto (rango 1-4).
  - Distancia mínima de tono entre paletas seguidas: la fuente no da número; 60° es inferido.
  - Temas seguidos de la misma familia de estilo: 3 como máximo.
- **En OrchidLights:**
  - La capa color excluye las paletas usadas en las últimas N secciones.
  - Etiquetas de tipo de paleta (mono, pastel, saturado) y de familia de estilo.
  - Linter sobre el orden del setlist.
- **Fuente:** "LSA - Metallica M72 World Tour 2023.pdf", p. 6; "LSA - Usher Tour 2011 (reprint).pdf", p. 6; "LSA - Lady A Tour 2021 (reprint).pdf", p. 4; "LSA - Twenty One Pilots Tour 2017 (reprint).pdf", p. 4.
  - También: Khalid 2019 p. 6, Weeknd 2022 p. 9.
- **Solidez:** alta para no repetir; media para los números (M72, TOP).

### R-GIRB-13 · Paleta de proyecto corta, sacada del arte, el vestuario o la marca
- **Regla:** fija entre 2 y 6 tonos para todo el show y genera las escenas de color solo con ellos.
  - Paletas de ejemplo:
    - Muse WOTP: ámbar y teal, del arte del disco.
    - Khalid: rojo, ámbar, fucsia, azul suave y arena pálida, «nothing too harsh».
    - Paramore: rojos, dorados y naranjas quemados.
    - Mumford: tungsteno, ámbar quemado, azul oscuro y azul pálido.
  - Rompe la paleta en muy pocos temas. Khalid tiene un único tema en blanco y negro.
  - Decide el color junto con el vestuario y el decorado. Sobre vestuario blanco, ideas fuertes de un solo color. Con vestuario o decorado de color, paleta contenida que deje leerlo.
- **Por qué:** luz, vídeo y arte cuentan la misma historia. «The possibility of obtaining unlimited colors does not necessarily mean that this should be done» (Siniscalco).
- **Aplica a:** Paleta | RGBMatrix
- **Contexto:** todos. Boda: vestido blanco y colores de la decoración. Corporativo: colores de marca.
- **Configurable:**
  - Tonos del proyecto: 3 por defecto (rango 1-6).
  - Temas de excepción: 1 por defecto.
  - Colores de vestuario y de marca como datos de entrada.
- **En OrchidLights:** una paleta de proyecto que alimenta las escenas `override` de la capa color y los colores por defecto de las RGBMatrix. El asistente pregunta por vestuario y marca.
- **Fuente:** "LSA - Muse Will of the People Tour 2023.pdf", p. 8; "LSA - Khalid Tour 2019 (reprint).pdf", p. 5; "LSA - Super Bowl 2023 production (reprint).pdf", p. 4 y 8.
  - También: Paramore p. 2, Mumford p. 5, Mötley p. 6, Who 2016 p. 5, SB2025 p. 4, Siniscalco p. 6.
- **Solidez:** alta.

### R-GIRB-14 · Narración por bloques: la misma paleta en varias canciones
- **Regla:** agrupa el show en bloques narrativos de varias canciones con un color dominante común, que forma «periodos monocromáticos». El cambio de paleta marca el paso al bloque siguiente.
  - Un tono puede reservarse para un bloque. En M72 el amarillo es solo de las canciones nuevas, un color que Koenig «nunca» había usado con Metallica, y así quedan «punctuated a bit differently».
- **Por qué:** guía al público «emocionalmente a lo largo del show» y marca los actos.
- **Aplica a:** Paleta | Piloto
- **Contexto:** conciertos con actos; boda (cóctel, cena y baile como bloques); DJ (bloques de estilo).
- **Configurable:**
  - Canciones por bloque: la fuente no da número; 2-5 es inferido.
  - Tono reservado: sí o no, y para qué funciones.
- **En OrchidLights:** paleta por bloque en el documento. La capa color solo cambia de paleta al cambiar de bloque, con `enter: section` o con un botón de bloque. La paleta reservada lleva la marca *reserved*.
- **Fuente:** "CCSJ - Siniscalco - Lighting and Color Design in the Live Music Show 2021.pdf", p. 2 y 5-6; "LSA - Metallica M72 World Tour 2023.pdf", p. 7.
- **Solidez:** media. Viene de Pinna (contado por Siniscalco) y de Koenig, y es una alternativa a R-GIRB-11 (ver la sección 4).

### R-GIRB-15 · Un solo tono por look, o combinaciones contenidas
- **Regla:** cada estado lleva un solo color saturado, más blanco, sin mezclas multicolor. El color cambia entre bloques.
  - Si combinas: cálido con cálido, frío con frío, o complementarios. El contraste fuerte, solo para un giro de la historia.
  - Opción de estilo: monocromo total, con todos los grupos en el mismo tono. En WorldWired, sobre suelo blanco, dio «a lot more saturates».
- **Por qué:** «Strong, single-color ideas... I am not a fan of mixing up colors» (Gurdon).
- **Aplica a:** Scene | Paleta
- **Contexto:** pop, rock, televisión; energía media o alta.
- **Configurable:**
  - Tonos por look: 1 por defecto (rango 1-3); el blanco no cuenta.
  - Monocromo total: no por defecto.
- **En OrchidLights:** paletas `override` de un solo color, y un linter que cuenta los tonos de cada escena.
- **Fuente:** "LSA - Super Bowl 2023 production (reprint).pdf", p. 4 y 7; "CCSJ - Siniscalco - Lighting and Color Design in the Live Music Show 2021.pdf", p. 5; "LSA - Metallica WorldWired Tour 2018.pdf", p. 6.
  - También: SB2025 p. 7, Weeknd 2017 p. 10.
- **Solidez:** media-alta. En contra: la paleta «Dr. Seuss» de RHCP 2017 y el rojo con verde de Mötley (sección 4).

### R-GIRB-16 · El blanco es un color de la paleta
- **Regla:** el blanco abierto siempre es un estado propio. Mejor aún, ten una paleta de blancos (cálido, neutro y frío) y úsala como color.
  - Usos documentados:
    - Base con toques saturados (Metallica).
    - Golpe de «no-color» en los picos (Rammstein).
    - Apertura desde un blanco cegador (SB2021).
    - Color que une las canciones (Pinna).
    - Complemento de la paleta de cada canción (Shawn Mendes).
- **Por qué:** «being able to tell the story with various shades of white made it impactful» (SB2025).
- **Aplica a:** Paleta | Piloto
- **Contexto:** todos; sobre todo boda y corporativo con estilo sobrio.
- **Configurable:**
  - Blancos: 3 por defecto.
  - Peso del blanco en el sorteo: medio.
- **En OrchidLights:** preset «Blancos» con 3 escenas `override` (CTO, neutro y CTB) en la capa color. El blanco también sirve de golpe, con `energy: [high]` y `enter: drop`.
- **Fuente:** "LSA - Metallica WorldWired Tour 2018.pdf", p. 6; "LSA - Super Bowl 2025 production (reprint).pdf", p. 7.
  - También: Rammstein p. 8, Who 2016 p. 5 («a lot of white light»), Slipknot p. 6, Shawn Mendes p. 8, SB2021 p. 11, Siniscalco p. 5.
- **Solidez:** alta.

### R-GIRB-17 · Paletas de partida por género
- **Regla:** paletas de partida según el género:
  - **Rock y metal:** rojo, azul, verde, ámbar y blanco. Secundarios: lavandas sucias y teal. Sin rosa. Mötley tira de rojos, naranjas y ámbares que casan con las llamas.
  - **Rock clásico británico:** rojos, azules y verdes profundos, ámbar, oro y mucho blanco.
  - **Pop y R&B cálido:** rojo, ámbar, fucsia, azul suave y arena. Variante saturada: rojo profundo (Weeknd 2022), o amarillos, verdes y azules eléctricos (Usher).
  - **Folk y country:** tungsteno, ámbar quemado, azul oscuro y azul pálido, con el show equilibrado a tungsteno.
  - **Hip-hop, o un solo artista en televisión:** unas 2 temperaturas de color para todo el set.
- **Por qué:** son los colores que varios diseñadores asocian a cada género («strong rock colors»).
- **Aplica a:** Paleta
- **Contexto:** según el género.
- **Configurable:** cada preset entero es editable; el rosa se permite o no.
- **En OrchidLights:** presets de paleta como escenas `override` que solo tocan canales de color (RGB/CMY/CTO). Los valores DMX los pongo yo.
- **Fuente:** "LSA - Rammstein Tour 2012 (reprint).pdf", p. 8; "LSA - The Who Tour 2016 (reprint).pdf", p. 5; "LSA - Khalid Tour 2019 (reprint).pdf", p. 5; "LSA - Mumford And Sons Tour 2019 (reprint).pdf", p. 5; "LSA - Super Bowl 2025 production (reprint).pdf", p. 4 y 7.
  - También: Slipknot p. 6, Mötley p. 6, Weeknd 2022 p. 12, Usher p. 6, Springsteen p. 7.
- **Solidez:** media-alta. Cada preset sale de 1-3 diseñadores.

### R-GIRB-18 · La luz casa con el vídeo y el píxel
- **Regla:** acuerda con el contenido de vídeo la paleta de cada canción. El equipo de vídeo pasa fotogramas de referencia y la luz se programa con ellos delante, «in concert». Si la luz está casada con un color, el vídeo lo iguala o busca su complementario. Las RGBMatrix usan los mismos 1-2 colores que las escenas de color del tema.
- **Por qué:** «our palettes match and my lighting moves complement his graphics» (Usher).
- **Aplica a:** Paleta | RGBMatrix
- **Contexto:** todo show con pantalla LED o tiras de píxel; corporativo con contenido de marca.
- **Configurable:** igualar (por defecto) o complementar.
- **En OrchidLights:** la paleta del tema alimenta escenas y RGBMatrix. Un linter avisa si una matriz usa colores fuera de la paleta.
- **Fuente:** "LSA - Usher Tour 2011 (reprint).pdf", p. 6; "LSA - Rascal Flatts Tour 2014 (reprint).pdf", p. 5.
  - También: Madonna 2012 p. 5-6, TOP 2017 p. 4, Shakira p. 2, Rolling Stones p. 7, Shania 2023 p. 6, Phish 2024 p. 4 («painting the same picture»), Who 2016 p. 5, Siniscalco p. 6.
- **Solidez:** alta.

### R-GIRB-19 · En exterior con luz de día: blanco y humo hasta que oscurece
- **Regla:** si el show empieza con luz natural, usa blanco neutro con bastante humo hasta que se pone el sol, y solo entonces mete el primer color.
  - Mide la luz ambiente antes de empezar y diseña sobre ella. En SB2026 midieron 150 fc y diseñaron con 100 fc más, 250 fc en total. La luz natural pasó de 300 fc a menos de 100 durante el show, así que subieron la base en el último tercio.
  - Sin humo (por viento o de día) los haces no se ven: wash, áreas y key.
- **Por qué:** el primer color después de la puesta de sol separa con claridad el arranque del resto del show (Siniscalco).
- **Aplica a:** Scene | Consola | Piloto
- **Contexto:** boda en exterior, festival, corporativo al aire libre.
- **Configurable:**
  - Hora de la puesta de sol, o un botón «ya es de noche».
  - Duración de la rampa y niveles base.
- **En OrchidLights:** feature nueva: ajuste del piloto «solo blancos hasta el ocaso». Además, un submaster «Base» con rampa.
- **Fuente:** "CCSJ - Siniscalco - Lighting and Color Design in the Live Music Show 2021.pdf", p. 6; "LSA - Super Bowl 2026 production (reprint).pdf", p. 7, 9 y 10.
- **Solidez:** media-alta (dos fuentes independientes).

### Personas, luz clave y cámara

### R-GIRB-20 · La luz clave del protagonista va en una capa aparte y protegida
- **Regla:** la luz clave (key) del protagonista va en su propia capa: seguidores, cabezas en modo seguidor o perfiles fijos desde la truss frontal, más contraluz.
  - No entra en chasers ni en el piloto, y se queda encendida cuando cambia el look o hay apagón de look.
  - Para el key, perfiles con cuchillas o iris ajustados a la persona.
  - Cifras de las fuentes:
    - Phish: 2 especiales por músico, 8 para 4 músicos.
    - Metallica WorldWired: unos 5 móviles por miembro de la banda.
    - Muse WOTP: 12 frontales y 3 contras para 3 objetivos.
    - MCR: 4 contras emparejadas con 4 frontales.
    - Shania 2015: 2 seguidores en truss y 6 de sala.
- **Por qué:** «my first priority was to look after the star» (Gurdon, en Madonna).
- **Aplica a:** Rig/patch | Consola | Scene | Piloto
- **Contexto:** todos. Boda: los novios. Corporativo: quien habla.
- **Configurable:**
  - Focos por protagonista: 2 por defecto (1 frontal y 1 contra); rango 1-6.
  - Tipo: fijos, seguidor o XY pad.
- **En OrchidLights:** grupo «Key <nombre>» con fader propio, fuera del piloto y fuera del apagón de look. Un XY pad para seguir a mano.
- **Fuente:** "LSA - Madonna Tour 2012 (reprint).pdf", p. 6; "LSA - Phish Tour 2018 (reprint).pdf", p. 6; "LSA - Metallica WorldWired Tour 2018.pdf", p. 6.
  - También: MCR p. 6, Muse WOTP p. 8-9, Shania 2015 p. 4-5, Shania 2018 p. 4, Luke Bryan p. 4, Lainey p. 3, Lorde p. 4-5, TOP 2019 p. 6, Shakira p. 3, Springsteen p. 6-7, Lumineers 2020 p. 4, ESC2009 p. rev. 61, ESC2011 p. rev. 33, ESC2013 p. rev. 40 y 42, SB2021 p. 11.
- **Solidez:** alta.

### R-GIRB-21 · Temperatura del key fija, medida e igualada, y paleta de seguidores
- **Regla:** toda la luz frontal sobre personas va a una sola temperatura de color durante todo el show, igualada cada día con luxómetro (Shania 2018: 5.000 K). La paleta del tema no la tiñe.
  - La temperatura se elige igualando la fuente dominante que no controlas:
    - 3.600 K, para que el tungsteno no amarillee (SB2021).
    - 5.200 K, por la luz del estadio (SB2026).
    - Tungsteno (Springsteen).
    - Unos 4.900 K (McGraw).
  - Los seguidores van en el mismo color que el key.
  - Los marcos de color de los seguidores de Peter Gabriel son casi todo correcciones de temperatura, más un rojo y un azul. Seguidores FOH: Lee 248, 205, 106 y 202. Seguidores de truss: Lee 248, 204, 106, 201 y 195. Identificación del catálogo Lee, mía: 248 medio menos verde, 205 ½ CTO, 204 CTO, 202 ½ CTB, 201 CTB, 106 rojo primario, 195 azul cenit.
- **Por qué:** cámara y fotos exageran cualquier dominante. El key va «always pristine» (Who 2016).
- **Aplica a:** Paleta | Scene | Rig/patch
- **Contexto:** todo lo que tenga cámara o fotos; sobre todo boda y corporativo.
- **Configurable:**
  - Temperatura del key: por defecto la de la fuente dominante; rango 2.700-6.500 K.
  - Paleta de seguidor: 5 correcciones y 2 colores saturados.
- **En OrchidLights:**
  - El grupo key solo admite blanco, CTO o CTB.
  - Un linter avisa si una paleta `override` toca canales del key, o si el key cambia de temperatura entre escenas.
  - Preset «Paleta de seguidor» con las correcciones.
- **Fuente:** "LSA - Shania Twain Tour 2018 (reprint).pdf", p. 5; "LSA - Super Bowl 2021 production (reprint).pdf", p. 11; "LSA - Super Bowl 2026 production (reprint).pdf", p. 10; "Theatrecrafts - Peter Gabriel New Blood Tour Lighting Plots v4.1 2012.pdf", p. 13.
  - También: Springsteen p. 7, Tim McGraw p. 5, Lumineers p. 4, Who 2016 p. 5, Muse 2016 p. 7, M72 p. 6.
- **Solidez:** alta. El valor en K es cuestión de gusto (sección 4).

### R-GIRB-22 · Luz clave lateral antes que frontal; con LED detrás, siempre lateral
- **Regla:** la luz que da volumen a la cara viene de los lados o de spots en la truss. El frontal bajo aplana y deja «the circle on the amp line... high-school-tacky».
  - Con pantalla LED o decorado detrás, ilumina a artistas y bailarines desde los laterales y el suelo, con torres a 2' o con *shin kickers*, para no lavar la pantalla.
  - En los momentos grandes con mucho contraluz, añade un toque de frontal para que el contraluz no se coma las caras.
- **Por qué:** el lateral modela y ensucia menos el vídeo. Madonna: «light the cast from the sides, and that gave us less spillage».
- **Aplica a:** Rig/patch | Scene
- **Contexto:** conciertos; corporativo con pantalla.
- **Configurable:**
  - Proporción lateral/frontal: la fuente no da número.
  - Frontal extra en los looks de energía alta.
- **En OrchidLights:**
  - Grupo «Lateral» en todos los looks de baile.
  - Los looks de energía alta suben el frontal.
  - Con pantalla en el plano, el asistente de patch propone laterales.
- **Fuente:** "LSA - RHCP Tour 2017 (reprint).pdf", p. 7; "LSA - Madonna Tour 2012 (reprint).pdf", p. 6-7.
  - También: RHCP 2012 p. 4, NIN 2013 p. 4, Khalid p. 4-5, Panic p. 4, Usher p. 5, MCR p. 4.
- **Solidez:** alta.

### R-GIRB-23 · Cuanto más brillante el fondo, más key
- **Regla:** delante de una pantalla LED o un fondo brillante, sube el key: McGraw pasa de unos 70 fc a 115-120 fc. A la vez, baja el brillo del fondo hasta equilibrar. Con mucha superficie de vídeo, elige aparatos que puedan competir con ella.
- **Por qué:** si no, el artista se recorta oscuro contra el fondo («to compete with the video... crank it up», Shania 2023).
- **Aplica a:** Scene | Rig/patch
- **Contexto:** concierto con LED; corporativo con pantalla; boda con photocall o pantalla LED.
- **Configurable:** multiplicador del key con pantalla. Por defecto ×1,6-1,7 (sale de 70 → 115-120 fc; inferido).
- **En OrchidLights:**
  - Preset «con pantalla» que escala el dimmer del grupo key.
  - Aviso en el patch si junto a una pantalla grande solo hay washes de poca potencia.
- **Fuente:** "LSA - Tim McGraw Standing Room Only Tour 2024.pdf", p. 5.
  - También: Shania 2023 p. 6, Rolling Stones p. 6-7, Madonna p. 7, Weeknd 2022 p. 9.
- **Solidez:** alta para el patrón; los números son de una sola fuente.

### R-GIRB-24 · Modo cámara: comprimir el contraste y evitar paredes de píxel
- **Regla:** si el evento se graba, sube el fondo y el público y limita el pico del key. El ojo ve unos 2000:1; una cámara de directo, unos 450:1. Evita las paredes de píxel con contenido muy contrastado: mejor píxel difuso o degradados lentos.
- **Por qué:** si no, «one thing is going to be way too dark and another... way too blown-out». Eurovisión 2013 quitó las paredes LED por «the impact of all those pixels in the TV image».
- **Aplica a:** Scene | RGBMatrix | Rig/patch
- **Contexto:** corporativo y televisión, boda con vídeo, streaming.
- **Configurable:**
  - Modo cámara: sí o no.
  - Nivel mínimo de fondo y público: la fuente no da niveles; 30-40 % con el key al 100 % es inferido.
- **En OrchidLights:** ajuste de proyecto «cámara» que impone un nivel mínimo a los grupos de fondo y de público y da preferencia a las RGBMatrix de degradado lento.
- **Fuente:** "LSA - Super Bowl 2017 production (reprint).pdf", p. 12; "LSi - Eurovision 2013 Malmo (Theatrecrafts archive).pdf", p. rev. 37 y 46.
  - También: ESC2018 p. rev. 35-36 («99% lit as a TV show»), ESC2011 p. rev. 41.
- **Solidez:** media. SB2025 busca lo contrario (R-GIRB-25).

### R-GIRB-25 · Belleza, drama o silueta: se decide por intérprete
- **Regla:** por defecto, la cara lleva luz convencional: blanco, frontal o lateral suave.
  - **Drama**, si el artista prefiere ambiente: cenital más una sola dirección (lateral, contra o suelo), ángulos empinados y sin key frontal desde el público. Nunca todas las direcciones a la vez.
  - **Silueta**: sin frontal, un color sólido desde atrás y mucho humo. Lorde la usa delante de «a big chunk of color»; Tommy Lee, en Mötley, prefiere «dark and smoky».
- **Por qué:** algunos artistas no quieren «to be perfectly glamorously lit all the time. Mood is more important» (SB2021). Otros necesitan un IMAG limpio.
- **Aplica a:** Scene | Paleta | Rig/patch
- **Contexto:** boda y corporativo, belleza. Concierto, configurable.
- **Configurable:** belleza (por defecto), drama o silueta, por intérprete.
- **En OrchidLights:** una marca por intérprete. En drama, el generador enciende cenital más una dirección, rotándola por canción. En silueta, deja fuera el grupo frontal de esa persona.
- **Fuente:** "LSA - Super Bowl 2025 production (reprint).pdf", p. 6 y 8; "LSA - Lorde Tour 2018 (reprint).pdf", p. 5; "LSA - Motley Crue Tour 2014 (reprint).pdf", p. 6.
  - También: SB2021 p. 4 y 10, NIN p. 4.
- **Solidez:** media.

### R-GIRB-26 · Luz baja contra la sombra del sombrero
- **Regla:** si el artista lleva sombrero o gorra, añade relleno desde abajo: footlights de color mezclado en el borde del escenario y de la pasarela. Lainey Wilson usa 37 KL CYC L y 2 CYC S. Recorta bien con el key, porque un sombrero negro «will disappear».
- **Por qué:** el ala tapa los ojos a la luz de truss.
- **Aplica a:** Rig/patch | Scene
- **Contexto:** country, y cualquier artista con gorra.
- **Configurable:** no.
- **En OrchidLights:** grupo «Footlights» con un nivel en las escenas que llevan key.
- **Fuente:** "LSA - Lainey Wilson Tour 2025 (reprint).pdf", p. 3.
  - También: Tim McGraw p. 6-7.
- **Solidez:** alta.

### R-GIRB-27 · Nunca negro total: una capa de resplandor
- **Regla:** deja una capa mínima que siga encendida en el negro. Dos ejemplos:
  - Luces prácticas a poca intensidad. Mötley pone tarros con gel rojo sobre un Source Four: «whenever I do go to black, they're not lost».
  - Un pasillo de luz cálida al 25 % con dos perfiles con cuchillas, para que los músicos que corren no se pierdan (MCR).
- **Por qué:** seguridad, y el escenario sigue ahí.
- **Aplica a:** Consola | Scene | Piloto
- **Contexto:** rock y punk; boda y fiesta (pista, escaleras).
- **Configurable:**
  - Nivel residual: 25 % en MCR; rango 0-30 %.
  - Grupo y color: cálido.
- **En OrchidLights:** escena «Glow» fuera de los looks, con botón propio, que no apagan ni el apagón de look ni el piloto. Excluir funciones del apagón y de STOP ALL es una feature nueva.
- **Fuente:** "LSA - My Chemical Romance Tour 2023 (reprint).pdf", p. 6-7; "LSA - Motley Crue Tour 2014 (reprint).pdf", p. 4.
- **Solidez:** media (dos diseñadores).

### Papeles de los focos y el rig

### R-GIRB-28 · Un lavado fijo de banda, aparte de los focos de efecto
- **Regla:** ten un grupo cuyo único trabajo es que la banda esté siempre iluminada: lavados laterales y de suelo.
  - Luke Bryan usa 10: 4 por lado en las calles y 2 en el suelo.
  - Lainey Wilson, 32 FORTE en lateral.
  - Así las cabezas quedan libres para looks y efectos. Puede ir en neutro o saturado (Kuroda: «saturated side washes»).
- **Por qué:** «We use them to ensure we always have a proper wash on stage, and the band is always properly lit.»
- **Aplica a:** Rig/patch | Scene | Piloto
- **Contexto:** todo show con banda, también la boda con banda en directo.
- **Configurable:** número de focos y color.
- **En OrchidLights:** grupo «Lavado banda» con un nivel mínimo en todos los looks. El piloto no lo apaga salvo en un apagón o en el momento íntimo.
- **Fuente:** "LSA - Luke Bryan Tour 2018 (reprint).pdf", p. 3.
  - También: Lainey p. 3, Shania 2018 p. 4 («The Unicos do all the hard work of lighting people»), Phish 2024 p. 6.
- **Solidez:** alta.

### R-GIRB-29 · Cada look en tres capas; un tipo de foco lleva el tema y otro los acentos
- **Regla:** un look tiene tres capas:
  1. Washes que dan una base de color, como antes los PAR.
  2. Spots que recortan a las personas, con la mezcla de contra, lateral y frontal que pida el momento.
  3. Haces como textura, solo a ratos.
  - En cada tema, un tipo de foco hace de base y otro se guarda para los acentos y la musicalidad. En los golpes grandes se enciende el tipo entero a la vez: Petrus (Shania 2023) enciende las 117 unidades.
- **Por qué:** en un show de 4 horas siempre hay «somewhere to go at any given moment» (Springsteen).
- **Aplica a:** Scene | Piloto | Rig/patch
- **Contexto:** todos.
- **Configurable:**
  - Grupos de cada capa.
  - Haces solo en energía alta (por defecto).
- **En OrchidLights:**
  - Plantilla de escena: grupo wash para el color, grupo spot con posiciones sobre los músicos y haces opcionales.
  - El accent va sobre el grupo de acento.
- **Fuente:** "LSA - Springsteen Tour 2016 (reprint).pdf", p. 3 y 5; "LSA - Shania Twain Tour 2023 (reprint).pdf", p. 6 («one fixture type be the meat and potatoes of a song and... another fixture type just for the musicality»).
  - También: Phish 2018 p. 5.
- **Solidez:** media-alta.

### R-GIRB-30 · Pocos tipos de aparato, muchas unidades iguales, repartidas por igual
- **Regla:** usa 2-5 tipos de aparato con un papel cada uno: key/área, wash, haz, golpe/blinder, píxel, público. Van en grupos del mismo tamaño, repartidos por igual.
  - Ejemplos:
    - Muse WOTP: 152 Xtylos y 120 Color STRIKE M.
    - M72: 8 grupos de 9 Excalibur.
    - NIN: 14 pods de 9.
    - Weeknd 2017: tres móviles (90 Spikie, 49 BMFL WashBeam, 48 Mythos) más barras.
  - Con 12-15 tipos, «it's sometimes difficult to make big, clean looks»: el *yard sale*.
- **Por qué:** la repetición se lee como un solo instrumento grande, «to make sure the system looked massive».
- **Aplica a:** Rig/patch | RGBMatrix | EFX
- **Contexto:** todos.
- **Configurable:**
  - Tipos de aparato: 3-5 por defecto. Pasarse da un aviso, no un error.
  - Familias con haz abierto por look: 3 por defecto (inferido).
- **En OrchidLights:**
  - Patch con `quantity` y `gap`.
  - Cada grupo lleva su papel como metadato.
  - Dos linters: uno de patch (más de 5 tipos) y otro de escena (familias con haz abierto).
- **Fuente:** "LSA - Muse Will of the People Tour 2023.pdf", p. 8; "LSA - The Weeknd Tour 2017 (reprint).pdf", p. 7; "LSA - Shania Twain Tour 2023 (reprint).pdf", p. 6.
  - También: M72 p. 6, NIN p. 3, Who 2016 p. 5, Khalid p. 5, Phish 2018 p. 5 («really only five fixture types»), Rolling Stones p. 6, SB2023 p. 8, ESC2013 p. rev. 46-47.
  - En contra: MCR p. 6 (rig ecléctico).
- **Solidez:** alta.

### R-GIRB-31 · Programa por papel, no por modelo, para que los looks escalen
- **Regla:** programa sobre grupos con papel (wash, haz, píxel, estrobo) y simétricos, no sobre lo que hace un modelo concreto. Así el show se clona a un festival, a un rig B o al material de un proveedor, y se puede quitar una truss sin que se note.
- **Por qué:** «If you base your programming on what one light does, you'll get screwed when you get to a festival.»
- **Aplica a:** Rig/patch | Scene | Chaser
- **Contexto:** todos; sobre todo DJ móvil y bolos con material alquilado.
- **Configurable:** no.
- **En OrchidLights:**
  - Los looks apuntan a grupos con papel, no a modelos.
  - Herramienta para reasignar un show a otro rig.
  - Comprobación de que un look sigue funcionando con N−k focos.
- **Fuente:** "LSA - My Chemical Romance Tour 2023 (reprint).pdf", p. 6; "LSA - Lainey Wilson Tour 2025 (reprint).pdf", p. 3 (planes A, B y C).
  - También: Paramore p. 2, Shakira p. 3, Shania 2023 p. 5 («very symmetrical rig so it's easy to pull a truss»), Luke Bryan p. 2.
- **Solidez:** alta.

### R-GIRB-32 · Reparte el rig en posiciones y alturas: plantilla de gira
- **Regla:** con pocos focos, repártelos en muchas posiciones y ángulos (diagonales, torres, trusses de público, suelo) en vez de en una sola barra. Usher llevaba unos 30 perfiles y 50 washes, y todos lo veían como un rig grande. Cuelga parte de los haces a distintas alturas y esconde la estructura.
  - Plantilla documentada: Peter Gabriel, *New Blood* 2010, escenario de 60'.
    - 4 trusses paralelas a lo ancho, con washes a la misma distancia: frontal 11, *mother truss* 8 más 4 perfiles, intermedia 11, trasera 12.
    - 4 escaleras laterales de 5 perfiles (2 por lado, 20 en total) para luz lateral.
    - Una fila de suelo al fondo de 13 unidades (MAC 2000 sobre cajas, «approx 1' below stage level») y 11 GLP de suelo cuya posición depende de la orquesta.
    - 4 washes de suelo delante y un especial bajo el riser del artista.
    - 4 seguidores en FOH y 3 en truss.
    - Alturas de truss entre 31' y 50'.
- **Por qué:** más ángulos con los mismos aparatos; una rejilla regular da una posición para iluminar a cada músico.
- **Aplica a:** Rig/patch
- **Contexto:** todos; sobre todo DJ móvil y boda con pocos focos.
- **Configurable:** plantilla: barra única, dos barras más suelo, o gira completa.
- **En OrchidLights:** el asistente de patch propone posiciones en el plano 3D por capas (frontal, intermedia, contra, laterales, suelo) y 2-3 alturas para las cabezas de haz.
- **Fuente:** "LSA - Usher Tour 2011 (reprint).pdf", p. 5; "Theatrecrafts - Peter Gabriel New Blood Tour Lighting Plots v4.1 2012.pdf", p. 7, 9, 13 y 14.
  - También: Panic p. 6 («to make the show look wider, broader, and bolder»), ESC2013 p. rev. 46, SB2025 p. 7, ESC2018 p. rev. 41.
- **Solidez:** alta para repartir. La plantilla es un caso documentado: media.

### R-GIRB-33 · Numera y documenta por posición
- **Regla:** numera los focos en bloques según su posición, dejando huecos, para que el número diga dónde está. En Peter Gabriel:

  | Unidades | Posición |
  |---|---|
  | 1-11 | truss frontal |
  | 21-28 | mother truss |
  | 31-41 | truss intermedia |
  | 51-62 | truss trasera |
  | 71-83 | suelo del fondo |
  | 84-87 | suelo delantero |
  | 101-111 | GLP de suelo |
  | 201-220 | escaleras laterales, de arriba abajo |
  | 221-224 | perfiles de la mother truss |

  El plot va en hojas separadas: vista de arena, alzado, construcción del escenario, rigging con cotas, trusses móviles, alturas, PA, vídeo, cámaras, luz colgada y luz de suelo.
- **Por qué:** con el número basta para encontrar el foco en el plano y en la consola.
- **Aplica a:** Rig/patch
- **Contexto:** todos.
- **Configurable:** tamaño de bloque: 10 o 20.
- **En OrchidLights:**
  - Al patchear, nombre con número por posición («Truss F 1…11», «Suelo 71…83») y grupos por posición.
  - Exportar el plano en hojas por capa: colgado, suelo, alturas.
- **Fuente:** "Theatrecrafts - Peter Gabriel New Blood Tour Lighting Plots v4.1 2012.pdf", p. 1-14 (numeración en p. 13-14).
- **Solidez:** media. Es un solo documento, aunque así se hacen los plots.

### R-GIRB-34 · Un aparato de suelo por músico
- **Regla:** pon un aparato de suelo por micro o por músico, para golpes localizados y luz desde abajo.
  - WorldWired: un Q-7 por posición de micro.
  - Muse Wow: 6 bajo el riser de batería, «for cue hits».
  - Muse WOTP: 44 bajo el suelo transparente.
- **Por qué:** golpes localizados y luz desde abajo sin llenar el aire.
- **Aplica a:** Rig/patch | Consola
- **Contexto:** rock y pop; boda con banda.
- **Configurable:** aparatos por posición: 1 por defecto.
- **En OrchidLights:** grupo «Suelo <músico>» y un flash «Golpe <músico>».
- **Fuente:** "LSA - Metallica WorldWired Tour 2018.pdf", p. 5.
  - También: Muse WOTP p. 8, Muse Wow p. 6, Who 2016 p. 5, Rammstein p. 3, RHCP 2017 p. 7, Panic p. 4.
- **Solidez:** alta.

### R-GIRB-35 · Sin humo no hay haces
- **Regla:** un look de haz aéreo necesita haze.
  - Sin atmósfera (alergia del artista, viento, día, sala sin máquina): perfiles, gobos sobre superficies como cortinas, wash, áreas y key. Ni barridos ni gobos girando.
  - Lleva siempre máquina. Lumineers lleva 4 MDG y con 2 llena una arena; Shania 2018, 8 hazers y 8 máquinas de humo.
  - Si los haces estrechos caen sobre paredes cercanas, se ven como puntitos: ahí no los uses.
  - Los haces más potentes, desde el suelo hacia arriba, para que nunca crucen al público.
- **Por qué:** «There's nothing over the stage; it's a waste of time without smoke» (RHCP 2017).
- **Aplica a:** Scene | EFX | Rig/patch | Piloto
- **Contexto:** todos; sobre todo boda y corporativo en salas sin haze.
- **Configurable:**
  - Haze: sí o no por proyecto; sí por defecto en rock y club.
  - Haces permitidos, según la sala.
- **En OrchidLights:**
  - Sin hazer en el patch, el piloto baja el peso de los looks de haz y el linter avisa.
  - Límite de tilt en el grupo de haces potentes.
- **Fuente:** "LSA - RHCP Tour 2017 (reprint).pdf", p. 6; "LSA - The Who Tour 2019 (reprint).pdf", p. 3-4; "LSA - Super Bowl 2021 production (reprint).pdf", p. 11.
  - También: SB2017 p. 4, SB2026 p. 7 («no carts and no smoke»), Shakira p. 2, Lorde p. 4, Lumineers p. 4-5, Shania 2018 p. 4, Springsteen p. 6, Phish 2024 p. 6, Tim McGraw p. 6.
- **Solidez:** alta.

### R-GIRB-36 · Haces: aéreos en el cambio de frase, y por encima del público
- **Regla:** usa el grupo de haces para los golpes que separan frases, o para haces que se persiguen en aéreos grandes, y vuelve después al look de perfil o de wash. Lanza haces cerrados por encima del público para meter en el show al fondo de la sala.
- **Por qué:** los haces «cut through everything» y marcan la estructura. El alcance «pulls the audience in the back of the room into the show».
- **Aplica a:** Piloto | Chaser | EFX | Scene
- **Contexto:** rock, pop, club; energía media o alta.
- **Configurable:**
  - Grupo de haces y frecuencia.
  - Tilt máximo hacia la sala.
- **En OrchidLights:**
  - Regla `role: look` o `accent` con `enter: phrase`.
  - Chaser de posiciones en Beats.
  - Posiciones «al público» con zoom al mínimo.
- **Fuente:** "LSA - Slipknot Tour 2015 (reprint).pdf", p. 4-5; "LSA - Twenty One Pilots Tour 2019 (reprint).pdf", p. 5-6.
  - También: M72 p. 6 («big aerial effects… chasing beams»), Muse WOTP p. 7, Mötley p. 4, TOP 2017 p. 4, Weeknd 2022 p. 10.
- **Solidez:** alta para el uso aéreo; media para lo del cambio de frase.

### R-GIRB-37 · El estrobo es una capa de acento, no un fondo
- **Regla:** estrobos y blinders marcan transiciones y golpes con destellos cortos; el resto del rig ilumina.
  - Clasifica las canciones. Las de baile llevan mucho estrobo, «an extreme number of strobes to make everyone feel like dancing»; las que deben sentirse cálidas, ninguno.
  - Estrobo blanco por defecto; RGBW si quieres saltar de color en color.
  - Todos los rigs de rock y pop del corpus llevan un grupo de estrobos:
    - Who 2016: 46 Atomic.
    - TOP 2017: 83 Nitro 510C.
    - Shakira: 28 estrobos y 28 blinders.
    - Weeknd 2022: 91 Thunderbolt.
- **Por qué:** «Strobes were used for accenting and the rest was really there to light the dancers» (SB2023).
- **Aplica a:** Piloto | Consola | Chaser | Rig/patch
- **Contexto:** pop, rock, hip-hop, club; energía alta. En boda, solo en los bloques de baile.
- **Configurable:**
  - Energías con estrobo: solo `high` por defecto.
  - Canciones marcadas como «cálidas», sin estrobo.
  - Color: blanco.
- **En OrchidLights:**
  - Grupo «Estrobos» con `role: accent`, `energy: [high]`, `enter: drop|section` y `hold.min: 1`, más botones flash.
  - La marca «cálida» deja fuera el accent de estrobo.
- **Fuente:** "LSA - Shakira Tour 2026 (reprint).pdf", p. 2; "LSA - Super Bowl 2023 production (reprint).pdf", p. 7-8.
  - También: TOP 2017 p. 4, MCR p. 6, Weeknd 2022 p. 10, Who 2016 p. 5, Mötley p. 4, Muse 2016 p. 7, Slipknot p. 5, Muse Wow p. 6, SB2025 p. 7, SB2021 p. 11, ESC2011 p. rev. 33, Kärki p. 22.
- **Solidez:** alta.

### R-GIRB-38 · Blinder: entra en seco y sale con fundido
- **Regla:** el golpe de blinder entra de golpe y se apaga con fundido, imitando el resplandor del tungsteno: «bump on and fade out». Ten dos versiones: golpe seco y caída cálida.
- **Por qué:** la caída es parte del efecto. Las curvas de dímer de los blinders LED de Slipknot imitan a la halógena.
- **Aplica a:** Consola | Chaser | Piloto
- **Contexto:** rock, country, pop; energía alta; boda (momentos de pista).
- **Configurable:** fadeOut. Las fuentes no dan número; 500-2000 ms es inferido.
- **En OrchidLights:**
  - Dos botones flash: «Blinder golpe» (fades a 0) y «Blinder resplandor» (fadeIn 0, hold de 1 beat, fadeOut de unos 1000 ms).
  - En el piloto, accent con `hold.min: 1`.
- **Fuente:** "LSA - Luke Bryan Tour 2018 (reprint).pdf", p. 4; "LSA - Slipknot Tour 2015 (reprint).pdf", p. 5.
  - También: Muse Wow p. 6, Muse 2016 p. 8, Rammstein p. 7.
- **Solidez:** alta para el uso; media para la curva.

### R-GIRB-39 · Luz de público: grupo propio, oblicua o desde atrás, y con medida
- **Regla:** ilumina al público con un grupo dedicado en su propio fader: blinders, molefays o washes ámbar con el CTO metido en el fader.
  - Viene de los lados en ángulo oblicuo, o de detrás y por encima de la audiencia.
  - Nunca toda la noche: «If you pound lighting up their noses all night long, it's not comfortable.» Súbelo en los momentos de conexión con la sala.
  - Momento opcional «solo público»: escenario a 0 durante 5-10 s y solo luz sobre la gente.
  - En rock clásico para público adulto, sin barridos al público.
- **Por qué:** el público es parte del show y el artista necesita verlo. En metal el show es «50% audience» (Braun).
- **Aplica a:** Rig/patch | Consola | Piloto
- **Contexto:** conciertos; boda y fiesta (pista); corporativo (participación).
- **Configurable:**
  - Color: ámbar más CTO por defecto.
  - Nivel máximo y energías permitidas.
  - Barridos al público: no por defecto en rock clásico, boda y corporativo.
- **En OrchidLights:**
  - Grupo «Público» con slider y botón flash.
  - Regla `role: accent`, `energy: [high]`, `enter: phrase|drop`.
  - Una Collection «Solo público» (escenario a 0 más público) como accent de 2-4 compases.
- **Fuente:** "LSA - Metallica M72 World Tour 2023.pdf", p. 6; "LSA - My Chemical Romance Tour 2023 (reprint).pdf", p. 6; "LSA - Rolling Stones Tour 2024 (reprint).pdf", p. 7 (144 molefays «at the push of a fader»); "LSA - Shawn Mendes Tour 2019 (reprint).pdf", p. 6; "LSi - Eurovision 2011 Dusseldorf (Theatrecrafts archive).pdf", p. rev. 31.
  - También: WorldWired p. 5 (44 Solaris Flare), Muse WOTP p. 8, Who 2019 p. 3-4, Weeknd 2022 p. 9, TOP 2017 p. 4, Usher p. 5, Springsteen p. 4-5, Lainey p. 3, Mumford p. 5, Luke Bryan p. 4, ESC2013 p. rev. 47, SB2025 p. 7, SB2017 p. 12, Kärki p. 15.
- **Solidez:** alta.

### R-GIRB-40 · La matriz de píxeles solo pinta color; la mesa manda
- **Regla:** un pixel map o efecto de píxel escribe solo los canales de color. La intensidad, el pan y el tilt se quedan en los cues, y la mesa puede retomar el control al momento.
  - En los focos de varias celdas, programa cada celda como un píxel desde la propia mesa. Phish lleva 60 Spiider de 19 píxeles.
  - Tiras y escenografía LED se tratan como fixtures de la misma mesa.
  - Una tira se puede partir en 2 o más subgrupos con efectos distintos a la vez.
- **Por qué:** el operador nunca pierde el control del rig y el LED decorativo forma «part of the same sky».
- **Aplica a:** RGBMatrix | Rig/patch
- **Contexto:** todos.
- **Configurable:**
  - Canales que escribe la matriz: solo color por defecto.
  - Subgrupos: 2 (pares/impares o arriba/abajo).
- **En OrchidLights:**
  - RGBMatrix limitada a los canales de color, con el dimmer en una escena.
  - Botón `override` para volver a la paleta.
  - Varias RGBMatrix sobre subgrupos dentro de una Collection.
- **Fuente:** "LSA - NIN Tour 2013 (reprint).pdf", p. 4; "LSA - Phish Tour 2018 (reprint).pdf", p. 4-5.
  - También: Mötley p. 6, RHCP 2017 p. 4, Lady A p. 3, Shania 2015 p. 2, Muse Wow p. 6, ESC2013 p. rev. 38 y 48, SB2023 p. 5.
- **Solidez:** alta.

### R-GIRB-41 · Una parte del rig hace de arquitectura
- **Regla:** un grupo hace de arquitectura buena parte del show (en RHCP 2017, el 80 %). Suele ser LED lineal o barras de píxel a lo largo de trusses y decorado.
  - Dibuja el contorno, enmarca la pantalla o da un resplandor indirecto.
  - No persigue el ritmo; en energía alta puede llevar chases de color.
- **Por qué:** da una estructura estable bajo los looks que cambian. «You see the entire outline of the rig» (Usher).
- **Aplica a:** Scene | RGBMatrix | Piloto | Rig/patch
- **Contexto:** concierto, club; boda (decoración luminosa).
- **Configurable:**
  - Grupo y porcentaje del show (80 % por defecto).
  - Estático o con chase.
- **En OrchidLights:**
  - Escena estática de contorno, debajo del look, en la paleta del tema.
  - RGBMatrix de chase solo con `energy: [high]`.
- **Fuente:** "LSA - RHCP Tour 2017 (reprint).pdf", p. 6; "LSA - Usher Tour 2011 (reprint).pdf", p. 6.
  - También: Who 2016 p. 5 («I frame the whole show with the Nexus»), Muse WOTP p. 8, Weeknd 2017 p. 8 (Sceptron como extensión de la proyección), Paramore p. 4, MCR p. 4.
- **Solidez:** alta.

### R-GIRB-42 · En cada sección manda uno: luz, vídeo o láser
- **Regla:** decide quién lleva cada sección.
  - Cuando el láser o el vídeo mandan, la luz baja a colores oscuros y solo acompaña: «drop into dark colors, allowing them headroom to play».
  - Cuando ese elemento se agota, la luz vuelve.
  - Todo a la vez solo en los picos.
  - Caso extremo: un tema con láser y vídeo y «no lighting whatsoever» (Luke Bryan, «Drink a Beer»).
- **Por qué:** «The last thing you want is a show where everything is going on at once» (McGraw).
- **Aplica a:** Piloto | Scene | RGBMatrix
- **Contexto:** todo show con vídeo, láser o un píxel protagonista.
- **Configurable:**
  - Quién manda en cada sección.
  - Intensidad de los que no mandan: la fuente no da número; 30-50 % es inferido.
- **En OrchidLights:**
  - Si el look activo es una RGBMatrix, o hay un accent protagonista, la capa color impone una paleta oscura y baja el resto.
  - La Collection «todo» solo entra con energía alta y `enter: drop`.
- **Fuente:** "LSA - Shakira Tour 2026 (reprint).pdf", p. 2-3; "LSA - Tim McGraw Standing Room Only Tour 2024.pdf", p. 4.
  - También: Weeknd 2022 p. 9 («deciding where the lights pull out and we pop in with video»), Weeknd 2017 p. 9, Madonna p. 6, Khalid p. 6, Phish 2024 p. 5-6, Luke Bryan p. 5.
- **Solidez:** alta.

### R-GIRB-43 · Una forma sacada de cada canción
- **Regla:** saca de la canción una forma para las posiciones, el píxel o el decorado.
  - Muse: una estrella en «Starlight», chevrones en «Uprising», un cubo en «Plug in Baby».
  - Mötley: cruces rojas de hospital en «Dr. Feelgood».
- **Por qué:** el look queda unido a la canción en la memoria.
- **Aplica a:** EFX | RGBMatrix | Paleta (de posición)
- **Contexto:** rock, pop. Extensión mía para bodas: iniciales o corazón.
- **Configurable:** forma por canción.
- **En OrchidLights:** biblioteca de formas (estrella, chevrón, cruz, cubo, abanico) como posiciones o como patrones de RGBMatrix.
- **Fuente:** "LSA - Muse Will of the People Tour 2023.pdf", p. 5.
  - También: Mötley p. 6.
- **Solidez:** media-alta.

### R-GIRB-44 · Simetría o asimetría, y cómo se reparte el movimiento
- **Regla:** el reparto del movimiento depende del estilo:
  - **Pop:** chases y movimientos simétricos, en espejo izquierda/derecha y del centro hacia fuera, «so that when a person takes a picture it always looks good».
  - **Rock duro y caos:** trusses, escaleras y haces asimétricos, «not on the same plane».
  - **Fila de cabezas iguales:** invierte la mitad (pares giradas 180°, tilt invertido). Así gobos y movimientos se juntan o se separan entre vecinas, «much more organic».
  - **Espacios grandes:** gestos grandes con grupos enteros a la vez, en vez de muchos efectos pequeños.
- **Por qué:** cada reparto da una lectura distinta: orden para la foto, caos o gesto grande (SB2026: «broad paintbrushes»).
- **Aplica a:** EFX | Chaser | RGBMatrix | Rig/patch
- **Contexto:**
  - Pop, boda y corporativo: espejo.
  - Metal y rock duro: asimétrico.
  - Estadio y festival: gesto en paralelo.
- **Configurable:**
  - Reparto: espejo (por defecto en pop), paralelo o asimétrico.
  - Patrón de inversión: pares/impares o mitades.
- **En OrchidLights:**
  - EFX con la mitad izquierda en sentido inverso, o propagación asymmetric.
  - Propagación parallel con offset 0 para el gesto grande.
  - `invertTilt` en el plano.
- **Fuente:** "LSA - Paramore Tour 2023 (reprint).pdf", p. 4; "LSA - Slipknot Tour 2015 (reprint).pdf", p. 4; "LSA - Phish Tour 2018 (reprint).pdf", p. 3-4; "LSA - Super Bowl 2026 production (reprint).pdf", p. 8.
  - También: Shawn Mendes p. 4, Muse WOTP p. 7, MCR p. 4, Usher p. 5, SB2025 p. 7.
- **Solidez:** media. Cada variante tiene 2-3 fuentes, y es cuestión de gusto según el género.

### R-GIRB-45 · El movimiento según el género
- **Regla:** cada género tiene su forma de mover el rig:
  - **Pop y R&B de energía alta:** aparatos rápidos y el look siempre en marcha, «always on and always going». Madonna eligió 156 Sharpy por su pan/tilt rápido para «complex chases».
  - **Hip-hop:** monolítico. Golpes de todo el rig en los beats pesados, sin destellos aleatorios: «without the 'sparkle'».
  - **Rock clásico para adultos:** nada «flash, trash, or in your face». Sin barridos al público ni gobos girando; los looks rockeros solo en las canciones rockeras.
- **Por qué:** el movimiento es tan de género como el color.
- **Aplica a:** EFX | Chaser | RGBMatrix | Piloto
- **Contexto:** según el género.
- **Configurable:** preset de movimiento por género: velocidad de EFX, destellos sí/no, EFX al público sí/no.
- **En OrchidLights:**
  - Pop en energía alta: EFX y chasers con `energy: [high]`, speed 1-2 y hold corto.
  - Hip-hop: chasers en Beats sobre grupos enteros, sin RGBMatrix aleatoria, accent con `enter: bar`.
  - Rock clásico: sin EFX de barrido y con el giro de gobo a 0.
- **Fuente:** "LSA - The Weeknd After Hours Til Dawn Tour 2022.pdf", p. 10 y 12; "LSA - Super Bowl 2025 production (reprint).pdf", p. 6; "LSA - The Who Tour 2019 (reprint).pdf", p. 4; "LSA - Tim McGraw Standing Room Only Tour 2024.pdf", p. 5-6.
  - También: TOP 2017 p. 4, Madonna p. 7, Who 2016 p. 1, Mumford p. 4.
- **Solidez:** media. Cada preset sale de 1-2 diseñadores.

### R-GIRB-46 · Looks casi vacíos y texturas mínimas
- **Regla:** ten en el repertorio looks casi vacíos:
  - La parrilla apagada y solo pinspots al suelo.
  - Las cortinas iluminadas más el key.
  - El resplandor de una luz indirecta.
  - En los temas oscuros, en vez de apagarlo todo, deja 1-2 celdas al azar brillando muy bajo. Springsteen probó un 0,1 %.
- **Por qué:** el vacío hace que lo lleno pegue más.
- **Aplica a:** Scene | RGBMatrix | Piloto
- **Contexto:** todos; energía baja; boda (cena).
- **Configurable:** intensidad mínima. Un 0,1 % exige dimmer de 16 bits; en 8 bits el mínimo es 1/255, un 0,4 %.
- **En OrchidLights:**
  - Escenas mínimas con `role: look`, `energy: [low]`.
  - RGBMatrix aleatoria a nivel muy bajo.
- **Fuente:** "LSA - RHCP Tour 2017 (reprint).pdf", p. 3; "LSA - Springsteen Tour 2016 (reprint).pdf", p. 6.
  - También: Who 2019 p. 4, Muse WOTP p. 8.
- **Solidez:** alta para los looks vacíos; media para el 0,1 %.

### R-GIRB-47 · Zonas: la luz va donde está el protagonista
- **Regla:** si la acción recorre varias zonas, defínelas en el plano. La zona activa se enciende y se aísla; las demás bajan.
  - Sin seguidores: puntos de key fijos que el artista conoce. Si se sale de ellos, no lo persigas abriendo zonas que no quieres enseñar.
  - Con tracking, no lo tengas en la cara todo el rato.
  - Las posiciones se apuntan a marcas del escenario, no foco a foco. WorldWired enfoca marcas y el haz cae igual cambie lo que cambie la altura.
- **Por qué:** «Our cueing was helping advance the story by pulling focus» (SB2026).
- **Aplica a:** Scene | Consola
- **Contexto:** boda (ceremonia, tarta, primer baile, discursos); corporativo; concierto con pasarela o B-stage.
- **Configurable:** zonas: por defecto 3 (centro, izquierda, derecha; inferido).
- **En OrchidLights:**
  - Una escena por zona en un marco solo «Zonas».
  - Feature nueva: marcas en el plano 3D con el pan/tilt de cada foco calculado.
  - XY pad opcional.
- **Fuente:** "LSA - Super Bowl 2026 production (reprint).pdf", p. 9; "LSA - Shawn Mendes Tour 2019 (reprint).pdf", p. 6; "LSA - Muse Tour 2016 (reprint).pdf", p. 7; "LSA - Metallica WorldWired Tour 2018.pdf", p. 5.
  - También: SB2025 p. 6-7, Lorde p. 5, ESC2011 p. rev. 32.
- **Solidez:** media-alta.

### R-GIRB-48 · Solos: el rig se vuelve al solista y baja el resto
- **Regla:** en un solo, la luz se vuelve hacia el solista y el resto se calma.
  - McGraw reorganiza el rig: 3 pods a los lados y uno sobre él.
  - En Pink Floyd, los solos de «Money» llevan luz más modesta «to highlight the players». En «Comfortably Numb», Gilmour queda bañado por los spots que rodean la pantalla.
- **Por qué:** el solo es el momento del músico.
- **Aplica a:** Scene | Piloto (position) | Consola
- **Contexto:** rock, country, jam; boda con banda.
- **Configurable:** posición «solista» por músico.
- **En OrchidLights:** posición «Solista <músico>» en la capa position y un botón por músico. El piloto no puede detectar un solo: lo lanza el operador.
- **Fuente:** "LSA - Tim McGraw Standing Room Only Tour 2024.pdf", p. 5-6; "Uniarts Helsinki - Karki - Back to the UFO Pink Floyd Division Bell tour 2022.pdf", p. 18-19 y 21.
- **Solidez:** media.

### Operación: timecode, busking, consola

### R-GIRB-49 · El modo de ejecución depende de si hay click o pistas
- **Regla:** el modo de ejecución lo decide el click:
  - **Con playback o click y set fijo:** timecode por canción. Shawn Mendes va a timecode en un 90 %; Twenty One Pilots llega a 1.000 cues por tema.
  - **Con click pero banda viva:** modo mixto.
    - Lady A: mitad SMPTE, mitad cue a cue.
    - Lainey Wilson: 90 % timecode, con bucles cuando la banda alarga y finales a mano.
    - Luke Bryan: solo graba los golpes.
  - **Sin pistas o con improvisación:** una pila de cues por tema con golpes a mano, o busking total. Así trabajan MCR, Lumineers, RHCP y Phish; Mumford, a la pregunta de si usa timecode: «No. Absolutely not».
  - **Por qué funciona cada uno (MIT):**
    - El timecode da sincronía exacta y rigidez; los cues dan flexibilidad.
    - En DJ, el busking a gran escala funciona porque la música es predecible en timbre, estructura, ritmo y tempo.
    - En una banda de jam la luz suele ser básica, y el operador sigue a la banda como un miembro más.
- **Por qué:** el timecode solo vale si la música se repite igual cada noche.
- **Aplica a:** Consola | Show | Piloto
- **Contexto:**
  - Pop con pistas: timecode.
  - Country o rock de arena: mixto.
  - Folk, jam, punk, DJ y boda: busking o piloto.
- **Configurable:** modo por show y por canción: timeline, mixto, busking o piloto.
- **En OrchidLights:**
  - Timeline: una función Show por canción.
  - Mixto: cue list con algunos pasos en bucle, más flashes.
  - Busking: marcos solo de looks y paletas, más flashes.
  - Piloto: busking asistido por el beat.
- **Fuente:** "LSA - Lumineers Tour 2020 (reprint).pdf", p. 4; "LSA - Lainey Wilson Tour 2025 (reprint).pdf", p. 3; "LSA - Shawn Mendes Tour 2019 (reprint).pdf", p. 7; "MIT - Making Musical Magic Live production technology for music performance 2020.pdf", p. 24-25 y 39-45.
  - También: Mumford p. 5, Lady A p. 4, Luke Bryan p. 4-5, Shania 2015 p. 4, Shania 2018 p. 5, Mötley p. 6, RHCP 2012 p. 3, MCR p. 7, TOP 2017 p. 4, Weeknd 2017 p. 9, Panic p. 6, Paramore p. 4, Phish 2018 p. 2 y 8, ESC2018 p. rev. 36, ESC2009 p. rev. 62.
- **Solidez:** alta.

### R-GIRB-50 · Plantilla de consola para tocar en directo
- **Regla:** aunque el show vaya a timecode, el operador tiene botones para golpear.
  - Por canción, una cue list (verso, estribillo, puente; el último paso en bucle hasta Go). Encima, una fila de botones de acento: estrobo, blinder en golpe y en resplandor, suelo por músico, público y blanco total. «Not next, next, next.»
  - Aparte, una zona «de festival» fija con blinders, estrobos y luz de público, para responder al momento sin tocar la secuencia. Appelt (Eurovisión 2011) la tenía en la Wing para poder seguir al realizador.
  - Separa la intensidad (faders por grupo) de los atributos (marcos de color, posición y EFX). Springsteen lo hace con dos mesas desde 1988.
  - La velocidad de los EFX va en un fader o speed dial, para acelerar o frenar con la música.
  - La misma disposición cada noche.
- **Por qué:**
  - Los golpes caen a tiempo sin desordenar la pila.
  - La costumbre con una sola mesa da mejor resultado que una mesa mejor cada noche (MIT).
- **Aplica a:** Consola
- **Contexto:** todos. DJ móvil y boda, con el mismo esquema en pequeño.
- **Configurable:**
  - Botones de acento por canción: 4-8 (inferido).
  - Qué grupos van a la zona de festival.
- **En OrchidLights:** plantilla de consola con:
  - Un marco por canción con cue list y flashes.
  - Un marco fijo «Mano»: flash de blinder y de estrobo, sliders de público y de key, Glow.
  - Un marco solo de paletas `override`.
  - Un speed dial para los EFX.
  - Sliders de intensidad por grupo.
- **Fuente:** "LSA - RHCP Tour 2012 (reprint).pdf", p. 4; "LSA - Paramore Tour 2023 (reprint).pdf", p. 4 («I still give myself a few buttons to smash»); "LSA - My Chemical Romance Tour 2023 (reprint).pdf", p. 7; "LSi - Eurovision 2011 Dusseldorf (Theatrecrafts archive).pdf", p. rev. 32-33; "LSA - Springsteen Tour 2016 (reprint).pdf", p. 7; "LSA - Phish Tour 2018 (reprint).pdf", p. 7.
  - También: Who 2019 p. 4, Muse Wow p. 6, Usher p. 6, Panic p. 6, Luke Bryan p. 4-5, Lainey p. 3, Mumford p. 5, Muse 2016 p. 7 («operate… with my eyes shut»), MIT p. 190.
- **Solidez:** alta.

### R-GIRB-51 · Busking sin setlist: una biblioteca de looks y capas que se suman
- **Regla:** sin setlist, monta una biblioteca de looks numerados que se lanzan en cualquier orden y capas que se suman encima: «look 72 to look five and then adding a rise on top».
  - Cue completo solo para los temas imposibles de improvisar, por su timing o sus compases raros. En Phish son 16 de más de 500, elegidos por difíciles, no por ser los éxitos.
  - Con setlist variable, programa alrededor de 1,5 veces las canciones que suenan:
    - M72: 46 números para 2 noches de 16.
    - RHCP 2017: 49 canciones.
    - Rolling Stones: unas 80-100.
- **Por qué:** el orden lo decide la banda en el momento.
- **Aplica a:** Consola | Piloto
- **Contexto:** jam, DJ, club, boda con setlist abierto, rock con set variable.
- **Configurable:**
  - Tamaño de la biblioteca: 1,5 veces el set por defecto.
  - Qué temas llevan cue fijo.
- **En OrchidLights:**
  - Un marco solo con N looks.
  - Un marco de capas superpuestas, como flash o toggle.
  - Paletas `override`.
  - El piloto elige de la misma biblioteca.
- **Fuente:** "LSA - Phish Tour 2018 (reprint).pdf", p. 8; "LSA - Metallica M72 World Tour 2023.pdf", p. 5-6.
  - También: Phish 2024 p. 4, RHCP 2017 p. 7, Rolling Stones p. 6-7, Muse Wow p. 5, Springsteen p. 1.
- **Solidez:** alta.

### R-GIRB-52 · Cada look funciona viniendo de cualquier otro
- **Regla:** en busking o con el piloto, el orden es impredecible.
  - Cada look fija todo lo que necesita: intensidad, color, posición y gobo de los grupos que enciende.
  - Arranca desde un estado completo.
  - Las transiciones son fundidos limpios: pan/tilt fundido, gobos que funden de cualquiera a cualquiera.
  - En NIN, un cambio de set a última hora rompió las transiciones encadenadas y hubo que rehacerlas de noche.
- **Por qué:** un look que depende del anterior se ve mal en otro orden.
- **Aplica a:** Scene | Consola | Piloto
- **Contexto:** busking, piloto, setlist variable.
- **Configurable:** fundido por defecto entre looks; la fuente no da número.
- **En OrchidLights:**
  - Un linter, idea mía, que avisa si una escena de look no fija pan/tilt o color de los grupos que enciende.
  - fadeIn mayor que 0 en los cambios de posición.
- **Fuente:** "LSA - Phish Tour 2018 (reprint).pdf", p. 3 y 7-8; "LSA - NIN Tour 2013 (reprint).pdf", p. 4-5.
- **Solidez:** media-alta.

### R-GIRB-53 · La densidad de cues es la firma del género
- **Regla:** cifras de referencia:
  - **Glam o industrial con timecode:** más de 100 cues por canción. Mötley: 1.695 en total, más de 100 en «Wild Side» y en «Primal Scream», unos 30 en «Dr. Feelgood».
  - **Pop muy cueado:** 40-50 por tema en un show de 28-30 (Usher), y hasta 1.000 en algún tema a timecode (TOP).
  - **Rock clásico:** «just a few looks» por canción (Who 2019).
  - Dentro de un mismo show varía: hay temas con pocos cues y temas muy detallados.
- **Por qué:** la densidad se nota tanto como la paleta.
- **Aplica a:** Chaser | Consola | Piloto
- **Contexto:** según el género y la energía.
- **Configurable:**
  - Densidad por preset, propuesta mía: clásico 1-5, rock 10-30, pop 40-50, glam o industrial más de 100.
  - En el piloto, `hold.min` más largo en energía baja.
- **En OrchidLights:**
  - Pasos de cue list por canción.
  - `hold.min` y `hold.max` del piloto por energía: en baja, un cambio por sección; en alta, uno por frase más acentos.
- **Fuente:** "LSA - Motley Crue Tour 2014 (reprint).pdf", p. 4 y 6; "LSA - Usher Tour 2011 (reprint).pdf", p. 6; "LSA - Twenty One Pilots Tour 2017 (reprint).pdf", p. 4; "LSA - The Who Tour 2019 (reprint).pdf", p. 4.
  - También: Rammstein p. 8, NIN p. 4, Muse Wow p. 5, Weeknd 2017 p. 9, Shakira p. 2.
- **Solidez:** alta.

### R-GIRB-54 · Que ninguna canción parezca otra, en la medida que pida el formato
- **Regla:** cada canción tiene un look base propio: paleta, grupo protagonista y posición o decorado. Dos canciones no comparten las tres cosas.
  - Metallica: «because we have no musical repeats, we have no visual repeats».
  - Eurovisión: «Each of the 43 songs needs to look and feel different».
  - El grado depende del formato. Con muchos artistas o estilos, mucha variación. Con un solo artista, un estilo firme y unas 2 temperaturas: «let's commit to a couple of color temperatures versus every song having an identity» (SB2025).
- **Por qué:** con decenas de actuaciones, lo que las distingue es lo visual. Con un solo artista, demasiada variación tapa el vestuario y la coreografía.
- **Aplica a:** Scene | Consola | Piloto
- **Contexto:**
  - Gala, concurso o boda con varias actuaciones: variación alta.
  - Un solo artista: baja o media.
- **Configurable:** variación entre canciones de 0 a 1. Por defecto 0,8 en gala y 0,3 con un solo artista (inferido).
- **En OrchidLights:**
  - Una Collection por canción (look, paleta y posición) dentro de un marco solo.
  - Un linter avisa si dos canciones comparten paleta y grupo protagonista, o si una misma función sale en dos canciones.
- **Fuente:** "LSi - Eurovision 2018 Lisbon (Theatrecrafts archive).pdf", p. rev. 35 y la apertura sin folio (hacia la 33); "LSA - Metallica M72 World Tour 2023.pdf", p. 5-6; "LSA - Super Bowl 2025 production (reprint).pdf", p. 4 y 7.
  - También: ESC2011 p. rev. 32 («42 acts and it's quite hard to get different looks for them all»), ESC2009 p. rev. 60, ESC2013 p. rev. 44.
- **Solidez:** alta.

### R-GIRB-55 · Marca los puntos de cue de cada canción antes de programar
- **Regla:**
  - Para cada canción, escribe todos los puntos de cue posibles (intro, estrofa, estribillo, puente, golpes) en una lista que compartan diseño, programación y operación.
  - Twenty One Pilots marca, etiqueta y colorea los cues sobre la forma de onda en Reaper y los importa a la mesa.
  - Llega con el show programado en previsualización:
    - Eurovisión 2011 llevaba 37 de 42 actuaciones.
    - SB2021: «we pretty well had the show in the desk before we got to Tampa».
  - Empieza por la «pintura sin colores»: posiciones, orientación de los spots y rellenos de wash. El color se decide en el montaje, cuando se ve el haz de verdad.
- **Por qué:**
  - La lista común «speeds things up enormously».
  - Lo simulado «often does not have enough visual correspondence with the result» (Siniscalco).
- **Aplica a:** Show | Piloto | Consola
- **Contexto:** todo show con setlist conocido; boda y corporativo con poco tiempo de montaje.
- **Configurable:** granularidad: compás o frase.
- **En OrchidLights:**
  - Marcadores por canción que alimentan el Show y el reloj del piloto. Importarlos desde un editor de audio es una feature nueva.
  - Construir con `--no-output` sobre el plano 3D.
- **Fuente:** "LSi - Eurovision 2013 Malmo (Theatrecrafts archive).pdf", p. rev. 47; "LSA - Twenty One Pilots Tour 2017 (reprint).pdf", p. 4; "LSi - Eurovision 2011 Dusseldorf (Theatrecrafts archive).pdf", p. rev. 32; "CCSJ - Siniscalco - Lighting and Color Design in the Live Music Show 2021.pdf", p. 4.
  - También: TOP 2019 p. 6-7, SB2021 p. 13, ESC2009 p. rev. 60, SB2023 p. 9, WorldWired p. 6, Muse Wow p. 5-6, MIT p. 40 y 171.
- **Solidez:** alta.

### Piloto automático y eventos

### R-GIRB-56 · Cuantiza al compás y dispara un beat antes
- **Regla:**
  - Si el sistema dispara cosas musicales, cuantiza al compás (o al medio compás) y lanza el disparo un beat antes para absorber la latencia.
  - Define las secciones por número de compases.
  - Deja algunas partes a disparo manual dentro del mismo esquema.
- **Por qué:** así lo automático cae en el compás y lo manual sigue cabiendo. Es el sistema que usó el MIT para los loopers del show de Jacob Collier.
- **Aplica a:** Piloto | Chaser | Show
- **Contexto:** piloto, DJ, show mixto.
- **Configurable:**
  - Cuantización: compás o medio compás.
  - Anticipación: 1 beat.
- **En OrchidLights:**
  - El piloto ya cambia en línea de compás.
  - Feature nueva: anticipación configurable.
  - Secciones por compases con `barsPerPhrase`.
- **Fuente:** "MIT - Making Musical Magic Live production technology for music performance 2020.pdf", p. 170.
- **Solidez:** media.

### R-GIRB-57 · Que el vínculo entre música y luz no sea ni invisible ni obvio
- **Regla:**
  - Evita la correspondencia 1 a 1 evidente, como cada golpe de bombo con el mismo flash: «the blue button makes sound A, the red button makes sound B». El público la entiende en segundos y deja de mirar.
  - Evita también lo contrario: luz sin relación visible con la música.
  - Busca una relación clara pero con matices: varía qué responde a qué y deja respirar.
- **Por qué:** «Meaningful experiences are found in between these extremes.»
- **Aplica a:** Piloto | Chaser
- **Contexto:** piloto automático, sonido a luz, DJ.
- **Configurable:** proporción de beats que generan reacción; la fuente no da número.
- **En OrchidLights:**
  - El accent no responde a todos los beats.
  - El grupo que reacciona cambia por frase.
  - `hold.min` de los looks mayor que 1 compás.
- **Fuente:** "MIT - Making Musical Magic Live production technology for music performance 2020.pdf", p. 160-161.
  - También: Siniscalco p. 7, que ve el control automático por emoción musical aún «far from» el trabajo del diseñador.
- **Solidez:** media.

### R-GIRB-58 · Un look para el cambio entre actuaciones y un motivo para la sala
- **Regla:**
  - Ten un look bajo de ambiente para los cambios entre actuaciones. Eurovisión los hace en 32 s (2009), 45 s (2011) y 35 s como máximo (2018).
  - Ten también un motivo lento de sala, que corre desde que entra el público y entre actuaciones: pulsos suaves de color pálido (malva) que nacen en el centro y se propagan hacia fuera.
- **Por qué:** el cambio no deja la sala a oscuras ni enseña el montaje.
- **Aplica a:** Scene | RGBMatrix | Consola | Piloto
- **Contexto:** gala, boda con actuaciones (cóctel, entradas), corporativo; club en el *warm-up*.
- **Configurable:**
  - Color: malva pálido por defecto.
  - Velocidad: la fuente dice «gentle»; un pulso cada 2-4 compases es inferido.
  - Duración del cambio: 30-45 s.
- **En OrchidLights:**
  - Botón «Entre canciones».
  - Una RGBMatrix «fill from centre» lenta como lo que deja el piloto en el silencio.
- **Fuente:** "LSi - Eurovision 2011 Dusseldorf (Theatrecrafts archive).pdf", p. rev. 31 y 37; "LSi - Eurovision 2009 Moscow (Theatrecrafts archive).pdf", p. rev. 59; "LSi - Eurovision 2018 Lisbon (Theatrecrafts archive).pdf", apertura sin folio (hacia la p. rev. 33).
- **Solidez:** alta para el look de cambio; media para el motivo de sala (una sola fuente).

### R-GIRB-59 · Lo hablado lleva otra familia de ángulos
- **Regla:** presentadores, entrevistas, discursos e intermedios llevan una familia de ángulos distinta de la de las actuaciones. Landare (Eurovisión 2013) usa luz lateral.
- **Por qué:** separa a simple vista lo que se habla de lo que se actúa.
- **Aplica a:** Scene | Consola
- **Contexto:** boda (discursos frente al baile), corporativo, gala.
- **Configurable:** ángulo de lo hablado: lateral por defecto.
- **En OrchidLights:** escenas «Hablado» en un marco propio, fuera del piloto.
- **Fuente:** "LSi - Eurovision 2013 Malmo (Theatrecrafts archive).pdf", p. rev. 48.
  - También: SB2021 p. 11 (laterales con cuchillas para el key).
- **Solidez:** media.

### R-GIRB-60 · La luz sostiene el evento, no es un «show de luces»
- **Regla:** si hay una historia o un protagonista, la mayoría de cues son funcionales (key, áreas, seguimiento) y los efectos son acentos: «We were supporting the show with light, not just putting on a light show, which is an easy trap to fall into».
- **Por qué:** «We are not the star—the star is the star» (Usher). Mumford no usa los efectos nunca «as a gimmick».
- **Aplica a:** Piloto | Scene
- **Contexto:** boda, corporativo, concierto con historia. No en club.
- **Configurable:** densidad de efectos: baja en boda y corporativo, alta en club.
- **En OrchidLights:** preset de piloto «evento» que da más peso a los looks funcionales y menos al accent.
- **Fuente:** "LSA - Super Bowl 2026 production (reprint).pdf", p. 8; "LSA - Super Bowl 2023 production (reprint).pdf", p. 8 («All of my lighting was basically functional»).
  - También: SB2025 p. 7, Usher p. 7, Mumford p. 6.
- **Solidez:** media-alta. Los tres Super Bowl son sobre todo de Gurdon; Usher y Mumford son independientes.

---

## 2. Valoración de las fuentes

| Documento | Utilidad | Qué aporta o por qué no |
|---|---|---|
| LSA - Khalid Tour 2019 (reprint).pdf | media | Paleta de gira cálida con un único tema en blanco y negro, luz lateral con suelo LED, rig de tres familias. Casi nada sobre cues. |
| LSA - Lady A Tour 2021 (reprint).pdf | alta | Capacidades que se sueltan por tramos, paletas que alternan entre mono, pastel y saturado, acústico con el resto apagado, mitad en SMPTE. |
| LSA - Lainey Wilson Tour 2025 (reprint).pdf | alta | Una página por tema con secuencias encima, 90 % timecode con bucles, focos por función, footlights contra el sombrero, rig que se recorta (planes A, B y C). |
| LSA - Lorde Tour 2018 (reprint).pdf | alta | El arco de la «Death Star», revelado con píxel, silueta con humo, paleta por tema, key sin machacar la cara. La mitad trata de audio L-ISA. |
| LSA - Luke Bryan Tour 2018 (reprint).pdf | alta | Apertura reducida con revelado en el tema 2, lavado de banda fijo, blinder que se apaga con fundido, timecode solo para los golpes, un tema sin luz. |
| LSA - Lumineers Tour 2020 (reprint).pdf | media | Sin click no hay timecode, seguidores del mismo color que el key, cantidades de haze. Mucho vídeo y audio. |
| LSA - Madonna Tour 2012 (reprint).pdf | media | «Look after the star», laterales para no lavar el LED, potencia frente a la pantalla, 156 Sharpy para chases. Sin cues ni color. |
| LSA - Metallica M72 World Tour 2023.pdf | alta | Color por canción con alternativas, amarillo reservado, 4 anclas, 46 números para 32 canciones, público en oblicuo, sin repetir looks. |
| LSA - Metallica WorldWired Tour 2018.pdf | alta | Blancos con complementos frente a monocromo, un foco de suelo por micro, 5 focos por músico, marcas del escenario, objetivo por canción con un rig pequeño. |
| LSA - Motley Crue Tour 2014 (reprint).pdf | alta | Cifras de cues (1.695; más de 100 por canción), timecode por el click, silueta, capa de resplandor, pixel map que la mesa puede recuperar. |
| LSA - Mumford And Sons Tour 2019 (reprint).pdf | alta | Paleta propia (tungsteno, ámbar, azules) con excepciones, el «No. Absolutely not» al timecode, golpes en directo, efectos en 6-7 temas. |
| LSA - Muse Tour 2016 (reprint).pdf | media | Key por zonas con tracking, estrobos y blinders, Hog frente a MA. Casi todo es tracking y vídeo. |
| LSA - Muse Will of the People Tour 2023.pdf | alta | Dos colores del arte del disco, tipos repetidos y repartidos por igual, función de cada grupo, revelado en el último tercio, formas por canción. |
| LSA - Muse Wow Signal Tour 2026.pdf | media | Papeles de cada aparato (blinder, estrobo, golpes desde el riser), píxel partido en sistemas, MA3, arco estable. Tiene texto de relleno en la p. 3. |
| LSA - My Chemical Romance Tour 2023 (reprint).pdf | alta | Show sin timecode (Go más flashes), público en ámbar con CTO, pasillo al 25 %, asimetría, programar por papel, rig que entra por capas. |
| LSA - NIN Tour 2013 (reprint).pdf | media | Sin seguidores, pixel map solo en RGB, muchos cues, un cambio de set que rompe las transiciones. Artículo corto. |
| LSA - Panic At The Disco Tour 2018 (reprint).pdf | alta | No quemar lo gordo al principio, láser en pocos temas, modo mixto, laterales desde torres, rig repartido. |
| LSA - Paramore Tour 2023 (reprint).pdf | alta | Simetría pensada para las fotos, timecode con botones para golpear, paleta de rojos y dorados, cues que se clonan a un rig B. |
| LSA - Phish Tour 2018 (reprint).pdf | alta | El busking total: biblioteca de looks con capas encima, 16 de más de 500 temas con cue fijo, looks que no dependen del orden, filas en espejo, píxel desde la mesa. |
| LSA - Phish Tour 2024 (reprint).pdf | media | La luz cede al vídeo y entra al final de las jams, híbridos antes que haces, una curva emocional por noche. Mucho vídeo (Sphere). |
| LSA - Rammstein Tour 2012 (reprint).pdf | alta | Paleta rock sin rosa, ciclo de oscuro a golpe y vuelta, muchos cues, muros de PAR y estrobos. |
| LSA - Rascal Flatts Tour 2014 (reprint).pdf | media | Revelado con ascensor, un rack que solo sale una vez, cues separados por familia de focos, paleta pactada con vídeo. Mucha pirotecnia y vídeo. |
| LSA - RHCP Tour 2012 (reprint).pdf | alta | Pila de cues con acentos aparte, sin SMPTE porque improvisan, pantallas guardadas para después, laterales que modelan la cara. |
| LSA - RHCP Tour 2017 (reprint).pdf | alta | Nada sobre el escenario sin humo, un toque de frontal en los picos, arquitectura el 80 % del show, look de pinspots, 49 canciones programadas. |
| LSA - Rolling Stones Tour 2024 (reprint).pdf | media | Arco del setlist, 80-100 temas preparados, molefays de público en un fader, vídeo que iguala el color. Media revista son créditos y audio. |
| LSA - Shakira Tour 2026 (reprint).pdf | alta | Tensión y revelado, temas cálidos frente a temas de estrobo, colores oscuros cuando entra el láser, cierre de rave, horas de programación por tema. |
| LSA - Shania Twain Tour 2015 (reprint).pdf | media | B-EYE en varios papeles y por píxel, acústico con Skypans, timecode total, seguidores dedicados. |
| LSA - Shania Twain Tour 2018 (reprint).pdf | alta | Key a 5.000 K medido cada día, un look coherente por tema, la estrella siempre como primer objetivo, focos repartidos por papel. |
| LSA - Shania Twain Tour 2023 (reprint).pdf | media | 4-5 tipos de foco, uno de base y otro de acento por tema, todas las unidades a la vez, competir con el vídeo. |
| LSA - Shawn Mendes Tour 2019 (reprint).pdf | alta | Un color por tema más blanco, grupo solo para el final, key sin seguidores, momento solo de público, 90 % timecode. |
| LSA - Slipknot Tour 2015 (reprint).pdf | media-alta | Asimetría para el caos, haces en el cambio de frase, curvas de blinder LED, estrobo RGBW. |
| LSA - Springsteen Tour 2016 (reprint).pdf | alta | Tres capas por look, efecto estrella usado poco, trucos guardados para el final, tungsteno por IMAG, intensidad y atributos en dos mesas. |
| LSA - Super Bowl 2017 production (reprint).pdf | media | Contraste para cámara (2000:1 frente a 450:1), luz de público, momento lento con móviles. Poco sobre looks. |
| LSA - Super Bowl 2021 production (reprint).pdf | alta | Equilibrado a 3.600 K, apertura en blanco, laterales con cuchillas, sin haces cuando hay viento, previsualización con cámara, reveal guardado. |
| LSA - Super Bowl 2023 production (reprint).pdf | alta | Ideas de un solo color, estrobos que marcan el paso, luz funcional, familia corta de focos, blancos de estadio solo en el final. |
| LSA - Super Bowl 2025 production (reprint).pdf | alta | La filosofía de color más explícita (cambio con motivo, 2 temperaturas, blancos), drama con cenital más una dirección, hip-hop monolítico. |
| LSA - Super Bowl 2026 production (reprint).pdf | media-alta | Ocaso medido en fc, 5.200 K, «no es un show de luces», la luz sigue al protagonista, gestos grandes. |
| LSA - The Weeknd After Hours Til Dawn Tour 2022.pdf | alta | «Always on», luz de público, rojo saturado, key en color mezclado, quién manda entre luz y vídeo. |
| LSA - The Weeknd Tour 2017 (reprint).pdf | alta | Pocos tipos (el *yard sale*), mono y bicromo, la luz se retira ante la proyección, píxel como extensión del vídeo. |
| LSA - The Who Tour 2016 (reprint).pdf | media | Paleta británica profunda con mucho blanco, key impecable para IMAG, estrobo blanco, sin humo. |
| LSA - The Who Tour 2019 (reprint).pdf | alta | Contención (dejar quieto el rig), pocos looks, pila de cues con botones, sin barridos al público, sin humo: perfiles y cortinas. |
| LSA - Tim McGraw Standing Room Only Tour 2024.pdf | alta | Key de 70 a 115-120 fc delante del LED, un solo protagonista por momento, cierre sin pantallas, sombrero, solos, haces desde el suelo. |
| LSA - Twenty One Pilots Tour 2017 (reprint).pdf | alta | Hasta 1.000 cues por tema, marcadores de Reaper a la mesa, máximo 3 temas seguidos del mismo estilo, un solo foco en el piano. |
| LSA - Twenty One Pilots Tour 2019 (reprint).pdf | alta | Color fijo y con significado por tema, preproducción larga, haces hacia el público, efectos repartidos por tema. |
| LSA - Usher Tour 2011 (reprint).pdf | alta | 40-50 cues por tema, ningún tema igual en color, paleta casada con el vídeo, rig repartido, contorno de píxel. |
| LSi - Eurovision 2009 Moscow (Theatrecrafts archive).pdf | media | Variedad de la balada al rock, flujo de timecode por canción, 17 seguidores, cambio en 32 s, un mes de preprogramación. |
| LSi - Eurovision 2011 Dusseldorf (Theatrecrafts archive).pdf | alta | Base creativa por canción, 37 de 42 preprogramadas, el tirador de festival, público desde atrás, motivo de sala en malva. |
| LSi - Eurovision 2013 Malmo (Theatrecrafts archive).pdf | alta | Lista común de cues, revelados, laterales para lo hablado, sin paredes de píxel para la cámara, LED del decorado desde la mesa. |
| LSi - Eurovision 2018 Lisbon (Theatrecrafts archive).pdf | alta | 43 canciones distintas, rock abierto frente a íntimo, «99 % TV», timecode al beat, estrobos en la sala. |
| Theatrecrafts - Peter Gabriel New Blood Tour Lighting Plots v4.1 2012.pdf | media | El único plot real: 14 hojas con posiciones, recuentos por truss, numeración por bloques, alturas, cámaras y marcos de seguidor. No trae cues ni color de looks. |
| CCSJ - Siniscalco - Lighting and Color Design in the Live Music Show 2021.pdf | media | Narración por bloques, combinaciones contenidas, blanco que une, exterior a la luz del día, «pintura sin colores» antes que color. La mitad es historia. |
| MIT - Making Musical Magic Live production technology for music performance 2020.pdf | media | Tipos de ejecución por clase de show (p. 24-45), mixto por compases, la «trinidad de malas experiencias», consistencia nocturna. Casi todo es audio. |
| Uniarts Helsinki - Karki - Back to the UFO Pink Floyd Division Bell tour 2022.pdf | baja | Lectura de un show desde el vídeo: energía y color en una canción, solos más sobrios, bola de espejos guardada para el bis. Poco técnico. |

---

## 3. Ideas para la app

1. **Fases del show en el piloto.** Cada regla tendría «disponible desde» (en % del show o por número de sección) y algunas funciones irían marcadas *reveal* o *finale*. Un linter avisa si lo reservado sale antes de tiempo. (R-GIRB-01, 03, 05; Lorde p. 4, Lady A p. 4, SB2023 p. 8.)
2. **Límite de usos por sesión** para los efectos estrella (accent con `maxUses`). (R-GIRB-03; Springsteen p. 4.)
3. **Curva de energía por fase** en los ajustes del piloto: apertura, desarrollo, picos repartidos y clímax. (R-GIRB-04; M72 p. 6, Rolling Stones p. 4.)
4. **Tabla canción → paleta** en el documento: color dominante, alternativa y tipo de paleta. Linter de setlist: dos seguidas iguales, distancia de tono, tres seguidas del mismo estilo. (R-GIRB-11, 12; M72 p. 6, Usher p. 6, TOP 2017 p. 4.)
5. **Paleta de proyecto** de 2 a 6 tonos que alimenta las escenas de color, los `override` y las RGBMatrix. El asistente pregunta por vestuario y marca. (R-GIRB-13, 18; Muse WOTP p. 8, SB2023 p. 8.)
6. **Presets por género**, cada uno con paleta, movimiento, densidad de cues, política de estrobo y luz de público: rock/metal, rock clásico, pop/R&B, country/folk, hip-hop, club, boda y corporativo. (R-GIRB-17, 37, 45, 53.)
7. **Modo cámara del proyecto**: una sola temperatura, nivel mínimo de fondo y público, aviso si hay color saturado en el key, matrices suaves. (R-GIRB-21, 24; SB2017 p. 12, SB2021 p. 11, ESC2013 p. rev. 46.)
8. **Grupos protegidos**: Key, Lavado de banda, Público y Glow quedan fuera del piloto, y Glow además fuera de STOP ALL y del apagón de look. (R-GIRB-20, 27, 28, 39.)
9. **Plantilla de consola en directo**: marco por canción con cue list y flashes, marco fijo «Mano», paletas en solo, speed dial de EFX, faders de intensidad por grupo. Hay una variante reducida para DJ y boda. (R-GIRB-50; RHCP 2012 p. 4, ESC2011 p. rev. 32-33, Springsteen p. 7.)
10. **Plantilla de busking sin setlist**: marco solo de looks numerados, marco de capas superpuestas y paletas. (R-GIRB-51; Phish 2018 p. 8.)
11. **Linters de diseño**:
    - Look que no fija pan/tilt o color de lo que enciende (R-GIRB-52).
    - Más de 5 tipos de foco, o más de 3 familias con haz abierto en un look (R-GIRB-30).
    - Haces sin hazer en el patch (R-GIRB-35).
    - Matriz con colores fuera de la paleta (R-GIRB-18).
    - Grupo «firma» usado dos veces (R-GIRB-03).
    - La misma función en dos canciones (R-GIRB-54).
12. **Reasignar por papel**: clonar looks a otro rig según el papel de cada grupo, y comprobar que siguen funcionando con N−k focos. (R-GIRB-31; MCR p. 6, Lainey p. 3.)
13. **Asistente de patch por posiciones**, con la plantilla de gira de Peter Gabriel como opción. Numera por bloques de posición y exporta hojas del plano: colgado, suelo y alturas. (R-GIRB-32, 33.)
14. **Marcas y zonas en el plano 3D**, con el pan/tilt de cada foco calculado y zonas por protagonista. (R-GIRB-47; WorldWired p. 5, SB2026 p. 9.)
15. **Importar marcadores de audio** (por ejemplo, de Reaper) como pasos de un Show o como estructura de canción para el piloto. (R-GIRB-55; TOP 2017 p. 4, TOP 2019 p. 6-7.)
16. **Selector de quién manda** (luz, píxel o láser) por sección: cuando no manda la luz, la paleta de los looks pasa a oscura. (R-GIRB-42; Shakira p. 2-3.)
17. **Rampa de ocaso para exteriores**: solo blancos hasta la puesta de sol y una base que sube con el tiempo. (R-GIRB-19; Siniscalco p. 6, SB2026 p. 10.)
18. **Nuevos guiones de RGBMatrix**:
    - Cortina: de lleno a vacío desde el centro (Lorde p. 4).
    - Roto: aleatorio y sucio sobre barras (Weeknd 2017 p. 7-8).
    - Textura mínima: celdas sueltas a nivel muy bajo (Springsteen p. 6).
    - Motivo de sala: pulsos lentos del centro hacia fuera (ESC2011 p. rev. 31).
19. **Biblioteca de formas** para posiciones y matrices: estrella, chevrón, cruz, cubo y abanico. (R-GIRB-43.)
20. **Escalado en secciones largas**: si no hay cambio en N compases, el piloto sube un grupo dentro de la misma energía. (R-GIRB-09.)
21. **Anticipación de disparo** configurable, de un beat. (R-GIRB-56; MIT p. 170.)
22. **Fader de cuánto manda el piloto**, como el canal DMX que daba a BlackTrax un porcentaje del control. (Muse 2016 p. 7.)
23. **Salida MIDI/OSC desde los cues**, para disparar otros sistemas. (WorldWired p. 9: la mesa dispara los subgraves; ESC2009 p. rev. 62.)

---

## 4. Contradicciones y gusto (lo que debe ser un ajuste, no una regla fija)

1. **Timecode, modo mixto o busking.** Shania 2015/2018, Shawn Mendes y TOP lo graban todo («couldn't do this level of complexity manually»). Mumford dice «No. Absolutely not»; Lumineers no puede porque no hay click; Phish improvisa entero; Luke Bryan, Lainey, Lady A, Panic y Paramore mezclan. Decide si hay pistas o click. **Ajuste:** modo por show y por canción (R-GIRB-49).
2. **Cuántos cues, y si moverse o no.** Mötley, Rammstein, Usher y TOP llegan a 40-1.000 cues por tema. The Who 2019 deja el rig quieto y Gurdon solo cambia el color con motivo. **Ajuste:** densidad por preset y entrada mínima de la capa color (R-GIRB-10, 53).
3. **Identidad de color por canción, por bloque o estilo único.** Shawn Mendes, Usher, TOP y M72 dan un color a cada canción. Siniscalco (Pinna) mantiene el color en bloques de varias canciones. SB2025 fija 2 temperaturas para todo el set. Eurovisión exige que cada actuación se vea distinta. **Ajuste:** variación entre canciones y número de canciones por bloque (R-GIRB-11, 14, 54).
4. **Un tono o muchos.** Gurdon: «not a fan of mixing up colors»; Pinna: combinaciones contenidas; WorldWired: monocromo. En contra, la paleta «Dr. Seuss» de RHCP 2017 y el rojo con verde de Mötley, que los programadores temían («only at Christmas») y funcionó. Rammstein prohíbe el rosa. Khalid busca «nothing too harsh» frente al rojo muy saturado de The Weeknd. **Ajuste:** tonos por look y saturación del preset (R-GIRB-15, 17).
5. **El key.** Blanco impecable para IMAG (Who 2016, Shania) frente al color mezclado y doblado sobre The Weeknd (Weeknd 2022 p. 12). Lateral (RHCP) frente a frontal; NIN sin seguidores; silueta por gusto del artista (Mötley, Lorde). La temperatura va de tungsteno a 3.600, 4.900, 5.000 y 5.200 K, siempre igualada a la fuente dominante. **Ajuste:** modo por intérprete y temperatura del proyecto (R-GIRB-21, 25).
6. **Contraste.** Comprimirlo para la cámara (SB2017) frente a «always aim for contrast» con sombras (SB2025). **Ajuste:** modo cámara (R-GIRB-24).
7. **Simetría o asimetría.** Paramore, Shawn Mendes y Muse WOTP, simétricos; Slipknot, MCR y Usher, asimétricos a propósito. **Ajuste:** reparto del movimiento por preset (R-GIRB-44).
8. **Rig homogéneo o ecléctico.** The Weeknd 2017 (el *yard sale*), Phish y Shania 2023 prefieren pocos tipos; MCR defiende un rig ecléctico que se pueda traducir; Lainey y los Stones llevan 9-10 modelos. **Ajuste:** el aviso del linter es consejo, no error (R-GIRB-30).
9. **Haces sí o no.** Eurovisión: «burn-your-retinas» y «plenty of beams»; McGraw: «big, fat, white beams» en los temas rockeros. Phish 2024 los evita en la Sphere; SB2026: «I didn't want a show with beams» de día. Depende del haze, de la sala y del género (R-GIRB-35, 36).
10. **Luz de público.** Mucha en metal, porque la banda quiere ver a la gente (WorldWired, M72), aunque «not all night». The Who 2019, ningún barrido. **Ajuste:** nivel, frecuencia y barridos (R-GIRB-39).
11. **Efectos concentrados o repartidos.** M72 concentra los especiales en 3-4 momentos; Rammstein los pone en todas las canciones menos 5. Equivale a la frecuencia y al límite de usos de la capa accent (R-GIRB-03).
12. **Cuándo revelar y cómo cerrar.** Shania 2015 revela dentro del tema 1, Luke Bryan en el tema 2, Lady A en el primer golpe grande. Springsteen y Rascal Flatts cierran al máximo; McGraw cierra desnudo. **Ajuste:** punto de revelado y tipo de cierre (R-GIRB-02, 05).
13. **Quién manda, la luz o el vídeo.** En Madonna, a veces el vídeo cambió para encajar con la luz; en The Weeknd 2017 la luz se retira ante la proyección; en Phish 2024 manda el vídeo; en Eurovisión 2018 «the camera leads the process». **Ajuste:** quién manda por sección (R-GIRB-42).
14. **Apagones.** Como recurso de revelado (Usher, Lorde) frente a nunca del todo (MCR, con el pasillo al 25 %). **Ajuste:** nivel residual de Glow (R-GIRB-27).
15. **Tipo de fuente.** Pinna quiere LED para los washes y descarga para los spots: el blanco LED le parece menos brillante, y el Congo y el UV le salen mejor con lámpara (Siniscalco p. 7). Metcalfe rechaza los estrobos LED de cara plana por su «digital feel» (Muse 2016 p. 7-8). Rammstein lleva 520 PAR halógenos. Para OrchidLights esto pesa en la elección de presets, no en las reglas.
16. **Show fijo o cambiante.** Shakira lo quiere «similar day to day»; para Panic, «the show should always evolve a little bit»; Paramore rota temas. **Ajuste:** cuánta aleatoriedad tiene el piloto entre noches.
17. **Automatizar o no.** Siniscalco (p. 7) y el MIT (p. 160-161, 250) desconfían de la luz automática guiada por la emoción musical y piden que el operador pueda imponerse siempre. Ya pasa con `manualHold`. La consecuencia: el piloto debe aprender de las reglas del diseñador y no inventarse nada, que es como ya funciona.


