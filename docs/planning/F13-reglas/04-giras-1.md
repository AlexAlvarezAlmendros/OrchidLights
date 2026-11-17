# Guía de gusto · Giras y retransmisiones (LSA, parte 1)

Slug: `giras-1` · Área: `GIRA` · Fuentes: los 50 artículos de *Lighting&Sound America* de
`IA-OrchidLights/5-Conciertos-y-giras/Articulos-de-giras-LSA-LSi/` listados en `lsa-part1.txt`
(de AC/DC 2015 a Keith Urban 2018).

**Cómo citar.** «p. N» es la página del PDF, no la de la revista. En los artículos que empiezan
con portada (precio, «ALSO»), la página 1 es la portada. En los textos que caen junto a fotos
la página puede desviarse ±1.

**Qué son estas fuentes.** Son reportajes de producción, no manuales: diseñadores y operadores
explican qué hicieron y por qué. Los números de horas, cues o grados son raros. Por eso muchas
reglas son cualitativas o llevan el número que el diseñador dio de pasada (cues por canción,
canciones antes de un revelado, 4.000 K…). No hay ninguna regla con números inventados. Cuando
el valor por defecto lo propongo yo, va marcado como *(propuesta)*.

**Géneros.** En cada regla, *Contexto* usa las etiquetas del brief y añade el género musical
de las fuentes: rock, metal, pop, country, hip-hop/R&B, EDM, cantautor, TV/gala.

---

## 1. Reglas

### A · El arco del show: qué se enseña y cuándo

### R-GIRA-01 · Revela el rig por capas; no lo enseñes entero en las primeras canciones
- **Regla:** reparte los grupos de focos en 3 o 4 capas y desbloquéalas a lo largo del show.
  - **Capa 1, primeras 5–7 canciones:** un subconjunto del rig, por ejemplo sólo el suelo, o sólo luz sin pantallas ni píxeles.
  - **Capa 2:** entra el grupo aéreo o el elemento icónico, con un golpe propio.
  - **Capa 3:** suelo y aire juntos.
  - **Bis:** todo a la vez.
  - Un grupo que todavía no está desbloqueado no se usa, ni siquiera como relleno.
- **Por qué:** lo que se guarda se nota cuando aparece. Si todo sale en la canción 1, el show
  ya no tiene adónde crecer. En palabras de Ghost: «It held back when it needed to and struck
  when it mattered. That discipline makes the big moments feel earned».
- **Aplica a:** Piloto · Consola · Rig/patch.
- **Contexto:** todos. Es especialmente fuerte en concierto-rock (rock, metal, jam band). En
  boda o dj-movil, aplícalo a la noche: cena → primer baile → pista → cierre.
- **Configurable:**
  - número de capas: 4 por defecto, rango 2–5;
  - canciones (o minutos) hasta la capa 2: 5–7 por defecto, según DMB y Hozier; rango 2–10;
  - qué grupo forma cada capa;
  - si el bis desbloquea todo: sí por defecto.
- **En OrchidLights:**
  - Cada capa es un marco de la consola con un slider en modo *Submaster* que hace de
    «master inhibidor», como los *inhibitive masters* de DMB.
  - El piloto necesita saber qué capas están abiertas. Sus reglas `auto` solo deberían poder
    elegir funciones de capas abiertas. Hoy no existe; es una función nueva (ver Ideas).
  - Aproximación con lo que hay: dar `weight` bajo a las funciones de capas altas y `enter: section`.
- **Fuente:**
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 4–6. Acto I con el suelo; acto II arranca con un gran momento de la pieza central y añade el aire; acto III los casa; el bis es «one big fun show-off».
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 8: «inhibitive masters to restrict what is visually being used… through the first six or seven songs».
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6: sólo luz hasta la 5.ª–6.ª canción, luego cae el kabuki y aparece el vídeo.
  - "LSA - Foo Fighters Tour 2015 (reprint).pdf", p. 2 y 6: la pantalla se parte tras la 1.ª–2.ª canción; «progression of reveals… had to be respected regardless of the set list».
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4: las ventanas no se revelan hasta la canción 7.
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 6: «I don't like to be bombarded with everything at first… the whole show develops and grows».
- **Solidez:** alta.

### R-GIRA-02 · Guarda el golpe más grande para el final del set o el bis
- **Regla:** reserva para la última canción del set principal o para el bis:
  - el efecto más grande: todos los grupos, strobe masivo, todo el movimiento;
  - la paleta más rica, incluido el «todo color» si el show ha sido monocromo.
  - Ninguna canción anterior debe igualar ese nivel. La penúltima puede acercarse, pero sin el elemento final.
- **Por qué:** el público mide el show por cómo termina. Varios diseñadores lo dicen literalmente:
  - «We really saved the kitchen sink for the encore» (Bruno Mars 2013);
  - «we really get our money's worth out of the pods then» (Ed Sheeran 2017, última canción).
- **Aplica a:** Piloto · Chaser · Paleta.
- **Contexto:** todos. En boda, el equivalente es el último bloque de pista y el cierre.
- **Configurable:**
  - función o colección de «final», marcada a mano;
  - cuándo se permite: bis o última canción por defecto, o los últimos N minutos;
  - si el final rompe la regla de paleta (R-GIRA-18): sí por defecto, como el «cacophony of color» de AC/DC.
- **En OrchidLights:**
  - Una Collection «Final» con todos los grupos.
  - Regla de piloto `role: look, energy: [high], weight: 1`, que hoy no puede limitarse al final. Hace falta una marca «sólo en el cierre» (ver Ideas).
  - En la consola: un botón propio en un marco solo, con color distinto.
- **Fuente:**
  - "LSA - Bruno Mars Tour 2013 (reprint).pdf", p. 6.
  - "LSA - Ed Sheeran Tour 2017 (reprint).pdf", p. 6.
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 3 («end the show in a big disco inferno») y p. 6.
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 6: la última antes del bis es la más «over-the-top» de movimiento.
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 7.
  - "LSA - Backstreet Boys Tour 2019 (reprint).pdf", p. 5: el confeti grande sólo en el final.
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 7–8.
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 6.
  - "LSA - Justin Bieber Tour 2013 (reprint).pdf", p. 6: «Baby» cierra con «easily 200 pieces» de pirotecnia.
  - "LSA - Katy Perry Tour 2014 (reprint).pdf", p. 9, y "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 4: pirotecnia y confeti en el final, «Firework».
  - "LSA - Justin Bieber Tour 2022 (reprint).pdf", p. 6: «that song needs pyro… a great sign-off».
  - "LSA - Josh Groban Tour 2019 (reprint).pdf", p. 6: los láseres y las barras cinéticas vuelven en el final.
  - En contra: "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 7, que dispara confeti en la primera canción porque «Most shows don't see confetti until the second-to-last or last song». Ver Contradicciones.
- **Solidez:** alta.

### R-GIRA-03 · Abre ocultando al artista y revélalo con contraluz blanco
- **Regla:** la primera aparición del artista va así:
  - escenario a oscuras o tapado;
  - el artista se revela en silueta, con contraluz blanco intenso desde detrás y el frontal a 0;
  - el key light entra después, en el primer golpe de la canción.
  - Si el cierre puede repetir el mismo recurso (ocultar y revelar), el show queda enmarcado.
- **Por qué:** cinco producciones de géneros distintos abren igual:
  - Ghost: «a blinding wall of white backlight»;
  - Doja Cat: «shafts of stark white light»;
  - Céline Dion: silueta contra un muro de luz;
  - Ed Sheeran: el Halo baja para ocultar la llegada y vuelve a bajar en la última canción antes del bis;
  - Bruno Mars 2017: un telón blanco tapa al principio y tras el final.
- **Aplica a:** Scene · Chaser · Piloto.
- **Contexto:** todos (concierto-rock, concierto-pop, metal, hip-hop). En boda, la entrada de
  los novios. En corporativo, la salida del ponente.
- **Configurable:**
  - color del contraluz: blanco abierto por defecto, o CTO para cantautor y country;
  - duración del tramo en silueta: 4–8 compases por defecto *(propuesta; las fuentes no dan número)*;
  - si el cierre repite el recurso: sí por defecto.
- **En OrchidLights:**
  - Chaser «Apertura» de 3 pasos:
    1. todo a 0;
    2. Scene «Silueta»: contras y pixel del fondo al 100 % en blanco, frontal y key a 0;
    3. Scene «Key entra».
  - Chaser en Beats, `hold` del paso 2 = 16–32 beats.
  - El piloto no debe elegirlo nunca: va fuera del piloto (`auto: null`) y se lanza a mano.
- **Fuente:**
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 2;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 2;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 5;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 8;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4;
  - "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2: la artista entra «through a glowing portal in a thick cloud of billowing smoke».
- **Solidez:** alta.

### R-GIRA-04 · Cada canción es una idea: un grupo protagonista y un grupo de acento
- **Regla:** antes de programar una canción, decide qué posición la lleva y qué posición acentúa:
  - protagonista: pods de arriba, suelo, contras, laterales…;
  - acento: otra posición, que sólo interviene en los golpes;
  - el resto del rig queda bajo o apagado.
  - La canción siguiente cambia de protagonista. Lo que cambia entre canciones es sobre todo
    **qué posición manda**, no sólo el color.
- **Por qué:** así cada canción tiene identidad propia y el rig parece más grande de lo que es.
  Lo dicen así:
  - Doja Cat: «picking a concept for a song, say, let's use the pods overhead as our main fixture and accent it with the other clusters. Sometimes we use only the fixtures on the ground»;
  - Springsteen: «Each song really is its own little play»;
  - Ghost: «craft each song as its own chapter».
- **Aplica a:** Scene · Collection · Piloto.
- **Contexto:** todos. Con más fuerza en concierto-pop (pop, hip-hop) y en el rock teatral.
- **Configurable:**
  - número de grupos por canción: 1 protagonista + 1 acento por defecto, rango 1–3;
  - si dos canciones seguidas pueden compartir protagonista: no por defecto.
- **En OrchidLights:**
  - La función de cada canción es una Collection: Scene base del grupo protagonista, más un Chaser o flash del grupo de acento.
  - El asistente, al montar un set, debería rotar el grupo protagonista.
  - En el piloto, la capa `look` debería evitar dos looks seguidos con el mismo grupo dominante. Es una comprobación nueva (ver Ideas).
- **Fuente:**
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 3;
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 4;
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 4–5: «frame each of the songs… as a complete and individual piece»;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 5: «different lights on different performers song-to-song»;
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 7: un elemento icónico por canción;
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6: «find the visual signature or personality for the song and… pick a concept or idea within the rig and stick to it»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 6: para cambiar de protagonista hace falta instrumentación suficiente «so you can fade or snap out the 'A' group, while doing the reverse with the 'B' element» (intercambio A/B).
- **Solidez:** alta.

### R-GIRA-05 · Reserva focos y efectos para una sola canción
- **Regla:** marca como **especial** entre un 10 % y un 20 % de las funciones *(propuesta)*, por ejemplo:
  - un tipo de foco en un uso concreto, como los beams cerrados a baja intensidad;
  - láseres, el strobe masivo o una matriz concreta.
  - Cada especial se usa en **una** canción, o en unas pocas, nunca en todas.
  - Fuera de su canción, ese grupo hace de luz normal o se queda apagado.
- **Por qué:** lo que sale una sola vez se convierte en el recuerdo de esa canción. Ejemplos:
  - Coldplay: «The wristbands aren't present in every song… which… allows them to be special when they are utilized»;
  - Springsteen 2023: «We wait for the right moment».
- **Aplica a:** Piloto · RGBMatrix · EFX · Consola.
- **Contexto:** todos.
- **Configurable:**
  - usos máximos por show de cada especial: 1 por defecto, rango 1–4;
  - porcentaje de funciones especiales.
- **En OrchidLights:**
  - Hace falta un campo nuevo en la regla del piloto, `maxPerShow`, o un enfriamiento largo (ver Ideas).
  - Con lo que hay: `weight: 1` y `enter: drop` o `section`, para que salga poco.
  - En la consola, el botón del especial va aparte y con su color.
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 8: los 16 Sharpy sólo en «Skyfall», «They make that number stand out».
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 7: PXL a 6° y baja intensidad sólo en «Letter to You».
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 7.
  - "LSA - Backstreet Boys Tour 2019 (reprint).pdf", p. 5: láseres sólo en 4 canciones.
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4: los arcos sólo en «Versace».
  - "LSA - Bruno Mars Tour 2013 (reprint).pdf", p. 4: la pared chevron, a mitad del show y en 3 canciones.
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 5.
  - "LSA - Drake Tour 2016 (reprint).pdf", p. 5: las esferas aparecen por primera vez en «Hotline Bling».
  - "LSA - Josh Groban Tour 2019 (reprint).pdf", p. 6: barras cinéticas en 3 canciones y láseres en otras 3, «more as jewelry».
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 4: láseres sólo en «Power» y «Hey, Hey, Hey».
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 7–8: cada efecto con su lista de canciones.
  - "LSA - Justin Bieber Tour 2013 (reprint).pdf", p. 6: un look de láser distinto por canción.
- **Solidez:** alta.

### R-GIRA-06 · No repitas looks: varía color y textura y deja enfriar lo ya usado
- **Regla:** en un show largo, un look no vuelve a usarse tal cual hasta pasadas unas cuantas canciones. Si vuelve:
  - cambia el matiz o la saturación;
  - o cambia el gobo o la textura;
  - o cambia el grupo que lo lleva.
  - Tampoco pongas dos canciones seguidas con el mismo «tema»: dos amaneceres, dos cielos estrellados, dos blancos y negros.
- **Por qué:**
  - Springsteen 2023: «I hate to repeat looks too often, so I will sometimes search for a variation on a color».
  - Eurovisión 2017: «You just can't have 10 looks like that across the evening».
  - Foo Fighters: «I don't think that the rig has 80 looks of equal strength».
- **Aplica a:** Piloto · Paleta · Scene.
- **Contexto:** todos. Crítico en shows de más de 2 h (rock, jam band) y en galas con muchos actos.
- **Configurable:**
  - enfriamiento de un look: 3 canciones por defecto, rango 1–10, o su equivalente en frases si el piloto no conoce canciones *(propuesta)*;
  - qué cuenta como «mismo look»: misma función por defecto, o mismo color dominante + mismo grupo.
- **En OrchidLights:**
  - El piloto ya sortea por `weight`. Le falta una penalización por uso reciente (ver Ideas).
  - El asistente, al crear variaciones, debería generar la misma Scene en 2–3 matices vecinos en lugar de copiarla.
- **Fuente:**
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 5;
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 5 y 9: alternar una actuación figurativa con una abstracta; 10 países pedían blanco y negro, «There needs to be distinction between them all»;
  - "LSA - Foo Fighters Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6;
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 5: en 360°, «it always looks like a ring of lights, so you have to do a little bit more thinking about how to make each song unique»;
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6: «With 28 potential songs in the set, the 'typical' random dimmer chase or circle ballyhoo gets old fast».
- **Solidez:** alta.

### R-GIRA-07 · Trabaja por «fases» que limitan qué elementos se usan, y rótalas
- **Regla:**
  - Define unas 6 fases. Cada una es una configuración de mesa que permite sólo ciertos
    elementos: sólo luz; luz + pantalla central; luz + pixel; contras + público…
  - Cada canción se toca en una fase.
  - No las recorras siempre en orden. Vuelve a una fase ya usada cuando hayan pasado unas 10 canciones, y cámbiale textura o color.
- **Por qué:** con un setlist que cambia cada noche, las fases sustituyen a una progresión
  fija. Así el show sigue variando sin programar cada canción en cada contexto: «Ten songs go
  by, and then you go back to a phase that you've used, and it's fresh again».
- **Aplica a:** Piloto · Consola.
- **Contexto:** concierto-rock (jam band, setlist abierto); dj-movil y boda, donde no hay setlist.
- **Configurable:**
  - número de fases: 6 por defecto, rango 3–8;
  - canciones antes de repetir una fase: unas 10 por defecto;
  - orden: fijo la primera noche, aleatorio después.
- **En OrchidLights:**
  - Una fase es un conjunto de marcos de consola habilitados, más el subconjunto de funciones que el piloto puede elegir.
  - Es la misma pieza que hace falta para R-GIRA-01. Ver Ideas: «fases del piloto».
- **Fuente:**
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 8, donde la progresión ad hoc se hace con masters inhibidores.
- **Solidez:** media. Es un solo equipo de diseño, aunque lo usa en dos giras.

### R-GIRA-08 · Separa lo íntimo de lo grande: la canción íntima es un cañón y oscuridad
- **Regla:**
  - En baladas y momentos solos (piano y voz, canción triste): deja al artista con su key o
    followspot y apaga o baja casi todo lo demás. Como mucho, un contra tenue o un uplight.
  - Los looks grandes, con la banda, van en otras canciones.
  - No mezcles las dos cosas en el mismo tramo. El contraste es el recurso.
- **Por qué:**
  - Céline Dion: «She wanted to be alone with the audience at certain points… big extravaganza looks with the band at other moments. But these needed to be separated».
  - Carrie Underwood: «from huge rock show down to Carrie on the central lift—sometimes that's all you need».
  - Billie Eilish: un solo cañón en las canciones tristes.
- **Aplica a:** Scene · Piloto.
- **Contexto:** todos. En boda, el primer baile o los discursos. En corporativo, el ponente.
  Energía baja.
- **Configurable:**
  - nivel del resto del rig en el look íntimo: 0–10 % por defecto *(propuesta)*;
  - si se permite un contra de color: sí por defecto.
- **En OrchidLights:**
  - Scene «Íntimo» con el key o followspot del artista al 100 % y el resto a 0.
  - Regla de piloto `role: look, energy: [low], enter: section, hold: {min: 16}`.
  - Con energía baja, el piloto no debería mezclar un look grande.
- **Fuente:**
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 3–5;
  - "LSA - Carrie Underwood Tour 2019 (reprint).pdf", p. 2–4;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 2;
  - "LSA - Adele Tour 2024 (reprint).pdf", p. 6: «isolate and build beautiful looks when it's just her and a piano»;
  - "LSA - Ed Sheeran Tour 2017 (reprint).pdf", p. 4: «You can make the show smaller just by bringing the pods in»;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 3;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 3: en las canciones dolorosas, «hiding in the shadows feels better to him»;
  - "LSA - Josh Groban Tour 2019 (reprint).pdf", p. 8: «Bring Him Home», «no fancy lights, no moving winches…just Josh's voice and a piano»;
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 3: «make it intimate simply by adjusting the way we're using the pieces»;
  - "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2: set acústico aparte, en el escenario B.
- **Solidez:** alta.

### R-GIRA-09 · Entre canciones o secciones, un remate de transición propio
- **Regla:** cambia de look a través de una transición corta y reconocible, no con un fundido genérico. Por ejemplo:
  - apagar todo un instante y barrer una línea de luz (barras LED o píxeles) que entra en el look nuevo;
  - o un «sting» propio del show, el mismo siempre, que hace de firma.
  - Dura entre 1 y 2 compases *(propuesta; las fuentes no dan duración)*.
- **Por qué:**
  - Doja Cat: «We turn everything else off and they execute a sweep as a way of getting into a different look».
  - Eurovisión 2023: «clever stings and transformational whooshes between each act».
- **Aplica a:** RGBMatrix · Chaser · Piloto.
- **Contexto:** concierto-pop (pop, hip-hop), TV/gala, corporativo; dj-movil en los cambios de tema.
- **Configurable:**
  - tipo de transición: barrido, oscuro o sting;
  - duración en compases: 1 por defecto, rango ½–4;
  - si el piloto la intercala en cambios de sección: sí en `section` y `drop`, no en `bar`.
- **En OrchidLights:**
  - RGBMatrix «Barrido» (*stripes* o *fill from centre*) sobre las barras, de un compás, en blanco.
  - Un Chaser `single` de 2 pasos: oscuro (½ compás) → barrido.
  - Haría falta que el piloto pudiera lanzar una «transición» antes del look nuevo (ver Ideas).
- **Fuente:**
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6;
  - "LSA - Eurovision 2023 production (reprint).pdf", p. 6;
  - "LSA - Carrie Underwood Tour 2022 (reprint).pdf", p. 3: «where we needed to add big transitions»;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 3: los pods delante de la pantalla «to cleanse the palette»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 2: «I hate dead air in a show»; «something happens between every song to lead us from one song to another».
- **Solidez:** alta en que haya transición entre canciones. Media en la forma concreta (oscuro + barrido), que es de Doja Cat.

### R-GIRA-51 · Divide el show en actos con estética propia
- **Regla:**
  - Agrupa las canciones en 3–6 actos o secciones temáticas.
  - Cada acto tiene su paleta, su grupo o posición dominante y, si hay, su elemento escénico.
  - El cambio de acto se marca con una transición grande (R-GIRA-09).
  - Dentro de un acto, las canciones varían sin salir de su estética.
  - Con setlist abierto, el acto sustituye a la canción como unidad de diseño.
- **Por qué:**
  - Katy Perry 2018: «Each planet has its own aesthetic, and that's what drives each of the individual acts».
  - Ghost: «acts, chapters, and transformations».
  - Bruno Mars 2017: cambiar la pared del fondo daba «enough of a different look to build us a whole new section».
  - Ariana Grande: la sección «años 20» se reescribió hasta acertar con su esquema de color.
- **Aplica a:** Paleta · Piloto · Collection · Consola.
- **Contexto:** concierto-pop (pop, R&B) y metal teatral. En boda y corporativo, los bloques de la noche: ceremonia, cóctel, cena, baile.
- **Configurable:**
  - número de actos: 4 por defecto, rango 2–8;
  - paleta y grupo dominante de cada acto.
- **En OrchidLights:**
  - Cada acto es una fase (R-GIRA-07): marcos y paletas habilitados, más un juego de reglas de piloto.
  - El asistente, al montar un show por actos, crea una Collection «Transición acto N».
- **Fuente:**
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 3;
  - "LSA - Katy Perry Tour 2014 (reprint).pdf", p. 3–4: escenas Egipto, gatos, años 90, acústico, «hyper-neon» y final;
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 3;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4;
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Carrie Underwood Tour 2022 (reprint).pdf", p. 3 y 6.
- **Solidez:** alta.

### B · Cuántos cues y cómo se relacionan con la música

### R-GIRA-10 · Estructura base: un look por sección y el mismo look en las secciones repetidas
- **Regla:**
  - La canción típica se programa con un look por sección: intro, estrofa, estribillo, solo, puente y final.
  - Las secciones repetidas reutilizan su look: la estrofa 2 = estrofa 1 y el estribillo 2 = estribillo 1.
  - Salen unos **10–12 cues** por canción sencilla.
  - Las canciones complejas o muy coreografiadas pueden llegar a decenas. Dierks Bentley llega a 80, pero porque cuenta los cues de los followspots.
- **Por qué:** «There are some songs where there are only 12 cues, because it's just intro,
  verse, chorus, verse, chorus, solo, so it's the same looks, only copied» (Dierks Bentley).
  Repetir el look del estribillo hace que el público reconozca la estructura. Bad Bunny: «What
  makes any show of that size look good is the consistency and clear structure of the cues».
- **Aplica a:** Chaser · Piloto · Consola.
- **Contexto:** todos. Las cifras vienen de country (Dierks Bentley) y TV (Eurovisión).
- **Configurable:**
  - cues por canción: 10–12 por defecto, rango 4–80;
  - si las secciones repetidas reutilizan el look: sí por defecto.
- **En OrchidLights:**
  - Una canción es una cue list (Chaser `single`) con un paso por sección.
  - En el piloto: cuando vuelve un estribillo, debería volver el look del estribillo anterior, no sortear otro. Hoy el piloto no recuerda qué sonó en cada sección (ver Ideas).
- **Fuente:**
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 7;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5: «Some songs are super-easy and have ten cues. Some have 80 cues because there are so many followspot cues»;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 7;
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 6–7: unas canciones con mucho cue sincopado, otras que «simply paint a surround»;
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 5: entre 25 y 300 cues por canción de 3 min.
- **Solidez:** alta.

### R-GIRA-11 · No subrayes cada golpe: acentúa lo que importa y deja respirar
- **Regla:**
  - Por defecto, los acentos van en los cambios de sección y en los golpes grandes (paradas, entradas de batería, drops), no en cada tiempo.
  - En canciones donde manda la coreografía o la voz, acentúa todavía menos: «this song is about the choreography, so it's okay not to hit every accent».
  - Buena parte del show son looks estáticos bien hechos.
- **Por qué:**
  - Adele: «not following every little beat of the music… you can distract… and you can lose the impact of your looks».
  - Doja Cat: «It can be easy to over-program, hitting every single bit… You don't want it to look too crazy or too busy».
  - Eric Church: «for the most part I let it be about the music».
- **Aplica a:** Piloto · Chaser.
- **Contexto:**
  - por defecto: concierto-pop, cantautor, country, boda y corporativo;
  - en EDM, metal y algunas giras pop (Billie Eilish, Bruno Mars) la densidad sube. Ver Contradicciones.
- **Configurable:** densidad de acentos, con 4 niveles: sólo secciones / secciones + golpes grandes
  (por defecto) / cada compás / cada tiempo. Se ajusta por género y por canción.
- **En OrchidLights:**
  - Capa `accent` del piloto con `enter: phrase` o `section` por defecto, no `bar`.
  - Los chasers de acento en Beats con `hold` de 1 compás como mínimo, salvo en EDM.
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 6;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 8;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 3: «it's not about the flashing lights»;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 7–8: «we pride ourselves on our use of negative space»;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2: «not complex or cue-heavy. It's all about the atmosphere and getting the feeling right»;
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 7: «For this show, from a cueing perspective, simpler is better»;
  - "LSA - Justin Bieber Tour 2022 (reprint).pdf", p. 4: «we are still hitting accents, but it's not as obvious».
  - En contra: "LSA - Justin Bieber Tour 2013 (reprint).pdf", p. 5, con tiempos ajustados «to the 1,000th of a second». Ver Contradicciones.
- **Solidez:** alta.

### R-GIRA-12 · Los acentos los da un grupo dedicado, no el look
- **Regla:** reserva un grupo para puntuar y no lo uses para el look de fondo. Puede ser:
  - strobes o blinders;
  - una línea de barras;
  - beams en el suelo.
  - El acento se dispara encima del look (flash) y desaparece.
  - Al final de una canción rápida, un remate corto del grupo de acento cierra la canción.
- **Por qué:** si el look y el acento son los mismos focos, cada golpe rompe el look. Lo dicen así:
  - Hozier usa las barras Hexaline «as a punctuation marker to the beat», y «they never once become tiresome»;
  - Springsteen reserva los WildSun «to emphasize heavy musical crashes and hits»;
  - AC/DC usa 8 BMFL en el suelo «to silhouette the stage on large-hit moments».
- **Aplica a:** Consola · Piloto · Rig/patch.
- **Contexto:** todos.
- **Configurable:**
  - qué grupo acentúa: strobes por defecto;
  - duración del flash: mientras se pulsa o ½ beat;
  - remate final: sí por defecto en energía alta.
- **En OrchidLights:**
  - Botones `flash` en un marco «Acentos». Capa `accent` del piloto.
  - Remate: Chaser de 4–8 pasos, 1 beat cada uno, sobre el grupo de acento, como el «aggressive burst chase to wrap the song» de Carrie Underwood.
- **Fuente:**
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 6–7;
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 3: fly-ins de Sharpy «for hits that are more than just temporary intensity shots»;
  - "LSA - Carrie Underwood Tour 2019 (reprint).pdf", p. 6–7;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 8: «a few shutter bumps or color bumps».
- **Solidez:** alta.

### R-GIRA-13 · El movimiento tiene que servir a la canción: se mueve en el estribillo y para en la estrofa
- **Regla:**
  - Mueve focos o trusses durante la canción, no en los oscuros entre canciones, y sólo cuando la canción lo pide.
  - Patrón típico: movimiento en el estribillo y posiciones quietas, que pueden variar, en la estrofa.
  - En energía alta, los barridos hacia el público abren el escenario.
  - El círculo genérico (el «circle ballyhoo») no es un movimiento por defecto para todas las canciones. Si sale en todas, cansa enseguida.
- **Por qué:** «It's never movement for sake of movement. It's movement for that song… moving
  during the chorus and then it stops during the verses» (Dierks Bentley). Los barridos y
  abanicos sobre el público «help to open up the stage a lot» (Bad Bunny).
- **Aplica a:** EFX · Piloto.
- **Contexto:** concierto-rock y concierto-pop, country y latino urbano; dj-movil en energía alta.
- **Configurable:**
  - secciones con movimiento: estribillo y drop por defecto;
  - en la estrofa: estático por defecto, o EFX lento al 25 % de velocidad.
- **En OrchidLights:**
  - EFX con regla de piloto `role: position`, `enter: phrase`, y una posición estática como alternativa para energía baja.
  - EFX *line* o *eight* de anchura amplia hacia el público, con propagación *serial*, en los estribillos de energía alta.
  - El autor no da velocidades. Aproximación *(propuesta)*: 1 ciclo cada 2 compases.
- **Fuente:**
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 6;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 8–9;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 6: «a bounce-like effect over all the fixtures… to sweep the crowd into the song»;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 3: canciones que empiezan bajas y explotan, «opportunities for cues, for intensity and angle changes»;
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6: el «circle ballyhoo» que «gets old fast».
- **Solidez:** media. La regla estrofa/estribillo es de un diseñador; los barridos aparecen en varios.

### R-GIRA-14 · Elige una geometría de haces por look y no la mezcles
- **Regla:** dentro de un look, todos los haces del mismo grupo comparten geometría:
  - todos verticales, o todos horizontales;
  - un abanico simétrico, o líneas que se cruzan;
  - o aleatorio a propósito.
  - Cambia de geometría entre looks, no dentro de uno.
- **Por qué:**
  - Springsteen 2023: «we usually pick one position, all vertical, all horizontal, or all random, when we're not letting them go crazy in a wild move».
  - DMB usa grupos de 4 Spikies para «visual fan positions» que enmarcan el arco.
  - Una geometría limpia lee como arquitectura (R-GIRA-34).
- **Aplica a:** Scene (posiciones) · EFX · Paleta de posiciones.
- **Contexto:** todos.
- **Configurable:** biblioteca de posiciones por grupo: vertical, abanico abierto, abanico
  cerrado, cruzado, al público, aleatorio.
- **En OrchidLights:**
  - Scenes de sólo pan/tilt con `role: position` en el piloto, una por geometría.
  - El asistente debería generar un «abanico» repartiendo el pan simétricamente según la posición de cada foco en el plano.
- **Fuente:**
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 7;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 4;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 9: beams «aimed straight up to showcase the unique shape of the… stage»;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 5: «intersecting lines to define it».
- **Solidez:** media.

### R-GIRA-15 · Strobe con medida: no todo blanco a fondo todo el rato
- **Regla:**
  - El strobe blanco a plena intensidad es un acento con duración limitada, no un estado.
  - Para textura, usa los strobes LED con color, gradientes y barridos de intensidad y sin llegar al 100 %.
  - Cuando dispara la pirotecnia u otro efecto de luz, baja el resto del rig para que se lea.
- **Por qué:**
  - Deadmau5: «I find it pretty unappealing when everyone is using white strobes, and everything is on all the time».
  - Doja Cat: «You don't have to turn the units up to 100, and they still provide enough excitement».
  - Carrie Underwood: «we back off a bit on the lighting to enhance the effect».
- **Aplica a:** Chaser · RGBMatrix · Piloto.
- **Contexto:**
  - todos; energía alta;
  - en country y rock de estadio el strobe «aggressive» al público es seña del artista (Eric Church, Carrie Underwood);
  - en boda conviene el mínimo.
- **Configurable:**
  - intensidad máxima del strobe en looks: 60–80 % por defecto *(propuesta)*;
  - duración máxima de un strobe continuo: 1 compás por defecto *(propuesta)*;
  - modo «aggressive» permitido: no por defecto.
- **En OrchidLights:**
  - RGBMatrix *strobe* con colores, más un slider de intensidad del grupo strobe en la consola.
  - En el piloto, `role: accent` con `hold.min` en compases cortos.
  - Linter: avisar si un strobe blanco al 100 % se mantiene más de N compases.
- **Fuente:**
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 7–8;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 4–5;
  - "LSA - Carrie Underwood Tour 2019 (reprint).pdf", p. 4 y 6;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 6;
  - "LSA - Keith Urban Tour 2018 (reprint).pdf", p. 5: el strobe masivo como especial de la canción pico, «a ton of strobes. It's heavy, but it's perfect for this song».
- **Solidez:** media. Hay acuerdo en «no siempre», pero no en cuánto.

### R-GIRA-16 · Usa strobes y blinders LED también como luz de color
- **Regla:** las unidades de strobe o blinder LED con color no sólo flashean. Úsalas también:
  - como lavado de color detrás de la banda;
  - como luz lateral o contra;
  - como «luz de dios» cenital;
  - para dar color al público.
  - En esos usos, a intensidad moderada y sin parpadeo.
- **Por qué:** cuatro diseños distintos lo hacen así:
  - Aerosmith: «a color wash behind the band… accents and hits… big shadows»;
  - Ariana Grande: Flares como lateral, «an LED block source that can strobe»;
  - Billie Eilish: «god light» al subir en el cubo;
  - Hozier: JDC1 «for wash».
- **Aplica a:** Scene · Rig/patch.
- **Contexto:** todos.
- **Configurable:** no. Es un uso por defecto del tipo de foco.
- **En OrchidLights:** al patchear un strobe RGB, el asistente debería crear dos funciones:
  una Scene de color fijo, que es un look, y un efecto de strobe, que es un acento.
- **Fuente:**
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 4;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 5;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 5: el muro de strobes Paladin, «variable-angle, so can be used a wash».
- **Solidez:** alta.

### R-GIRA-17 · Los efectos de píxel, sólo cuando la canción los pide; el resto del tiempo, barra como luz
- **Regla:**
  - Las barras y paneles pixelables pasan la mayor parte del show como luz lisa: un color y una intensidad.
  - Los efectos de píxel (ondas, chases, barridos) se reservan para las canciones o momentos que los piden.
  - Si quieres un aspecto más limpio en el aire, apaga los píxeles exteriores.
- **Por qué:**
  - Ariana Grande: efectos de píxel «when they were called for», y quitar el anillo exterior da «a much smaller, cleaner look in the air».
  - Hozier: las barras Hexaline funcionan porque «isn't too overpowering».
  - El píxel constante se convierte en ruido.
- **Aplica a:** RGBMatrix · Scene.
- **Contexto:** todos. En EDM y club el umbral es más bajo: el píxel puede ser protagonista (Deadmau5).
- **Configurable:**
  - porcentaje de canciones con efecto de píxel: 30 % por defecto *(propuesta)*;
  - modo del grupo: «barra» o «matriz».
- **En OrchidLights:**
  - Para cada grupo de barras, el asistente crea una Scene de color liso como función base y unas pocas RGBMatrix (no una por canción).
  - Las RGBMatrix se marcan como especiales (R-GIRA-05).
- **Fuente:**
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 4;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 6–7: barras como elemento escénico unas veces y como píxel otras;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 8;
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6: «The show contains no pixel-mapping»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 6: no quiere que se vean los píxeles, «like a dinner plate with marbles on it».
  - En contra: "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2, donde los gradientes lineales de color en barras de píxel «carry a lot of the show».
- **Solidez:** media.

### C · Paleta

### R-GIRA-18 · Un color dominante por canción, con variaciones de tono y no un segundo color
- **Regla:**
  - Cada canción tiene un color dominante.
  - Los distintos grupos llevan ese mismo color con pequeñas diferencias de matiz o saturación, por ejemplo un azul algo más verdoso en los contras.
  - No metas un segundo color contrastado.
  - El blanco (o CTO) en key y contras no rompe la regla.
  - Varios colores a la vez son un recurso especial para el final o para canciones de época.
- **Por qué:**
  - AC/DC: «If it's the red song, it's the red song; the blue song is the blue song».
  - Springsteen 2023: «I prefer to offset these looks with slight differences of shade and hue… At a glance, it's one color».
  - Deadmau5: «we use every color we can, but not at the same time».
- **Aplica a:** Paleta · Scene · Piloto (capa `color`).
- **Contexto:** concierto-rock (rock, metal) y country, sobre todo. En pop y hip-hop también se ve
  como color-firma por canción (Billie Eilish, Doja Cat), con más permisividad.
- **Configurable:**
  - colores simultáneos por look: 1 + blanco por defecto, rango 1–3;
  - desviación de matiz entre grupos: pequeña *(propuesta: ±10–20° de matiz; la fuente no da número)*;
  - excepciones: final y canciones marcadas.
- **En OrchidLights:**
  - Las paletas `override` de color deberían generarse como un matiz base más variantes por grupo.
  - Linter: avisar si un look tiene dos colores saturados distantes, más de 60° de matiz *(propuesta)*, en un proyecto con preset rock o country.
- **Fuente:**
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 7;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 5;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 8;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 2: rojo en «Oxytocin», verde en «Guess»;
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 6: «Honey Bee», «as hot yellow as we could get»;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 7: «We also begin fairly monochromatically».
- **Solidez:** alta.

### R-GIRA-19 · Los blancos son una paleta en sí misma
- **Regla:** trata la familia de blancos como una paleta más, no como la ausencia de paleta:
  - blanco abierto;
  - CTO (cálido) y medio CTO;
  - acero (steel blue, frío);
  - «tono carne»;
  - lavanda clara.
  - Úsala para la apertura, para los momentos de honestidad o emoción, para dejar mandar al vídeo o los píxeles, y para los momentos que levantan.
- **Por qué:**
  - Elton John: «We use a lot of white light… There is an intrinsic honesty about the lack of color in many scenes».
  - Dierks Bentley: «I like color temperature looks, whether steel blue or CTO or flesh tone or a light lav—basically, variations of white».
  - Chainsmokers: más blanco «to support the more uplifting moments».
- **Aplica a:** Paleta · Scene.
- **Contexto:** todos. Es el núcleo de la paleta en country y cantautor.
- **Configurable:** qué blancos tiene la paleta. Por defecto: blanco, ½ CTO, CTO, acero y lavanda
  clara; en RGBW o CMY, aproximados.
- **En OrchidLights:** el asistente debería crear siempre un juego de paletas `override` de
  blancos junto al de colores, con su color de botón propio.
- **Fuente:**
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 7;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5;
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 9: «open white, CTO, steel blue, a bastard amber»;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 7;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 4: un blanco muy cálido de 4.000 K «Bruce likes».
- **Solidez:** alta.

### R-GIRA-20 · Haz que la paleta tenga un arco: contenida al principio y el color pleno, más tarde
- **Regla:**
  - El color pleno y multicolor no está disponible desde el principio.
  - El show empieza con una paleta restringida: monocromo, blancos, o una sola familia cálida.
  - El color pleno se abre más tarde o se guarda como efecto especial.
  - Un arco posible: cálido y agresivo (rojo/naranja) → tonos pastel → blancos para el final emotivo.
- **Por qué:**
  - Adele: «We save the full-color image as a special effect».
  - Chainsmokers: «The show starts with an aggressive, warm palette of red and orange, which broadens into more pastel tones».
- **Aplica a:** Paleta · Piloto.
- **Contexto:** todos. Se ve en pop (Adele), EDM (Chainsmokers) y rock (AC/DC, final multicolor).
- **Configurable:**
  - curva de paleta del show, con tramos;
  - cuándo se habilita el multicolor: último tercio por defecto.
- **En OrchidLights:** el piloto debería tener una «paleta habilitada» que cambia con el progreso
  del show. Es el mismo mecanismo de fases de R-GIRA-01/07, aplicado a la capa `color`.
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 5: el IMAG pasa de monocromo a color sólo en «Sweetest Devotion»;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 7;
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 7.
- **Solidez:** media.

### R-GIRA-21 · Cada proyecto tiene una lista de colores vetados
- **Regla:** antes de crear paletas, fija con el artista o el cliente qué colores no salen nunca.
  El asistente no los propone y el piloto no los usa. Valores por defecto según el preset:
  - country: sin magenta, rosa ni verde;
  - rock oscuro o electro: sin pasteles.
- **Por qué:**
  - Dierks Bentley: «I don't use magenta and green at all… they don't fit the vibe. Green is a great color for metal, but not for this».
  - Blake Shelton: «You don't put pink or magenta on Blake's songs»; probaron magenta como limpiador de paleta y «it's just too girly».
  - Depeche Mode: «we never really go into the pastel world».
- **Aplica a:** Paleta · Piloto.
- **Contexto:** todos. Los valores por defecto los dan sus géneros.
- **Configurable:**
  - lista de colores vetados, como rangos de matiz o colores con nombre;
  - por defecto vacía, salvo preset.
- **En OrchidLights:**
  - Un campo `palette.banned` en el documento del proyecto.
  - Linter que marca las Scenes que lo violan.
  - El piloto descarta las funciones de color que lo violan.
- **Fuente:**
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 9;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5;
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 5–6;
  - "LSA - Depeche Mode Tour 2017 (reprint).pdf", p. 8;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 6: «I'm not really a fan of the magentas and the pinks… so I restrict myself».
  - Ojo: con el mismo artista, otro diseñador usa «really pure magenta» ("LSA - Josh Groban Tour 2019 (reprint).pdf", p. 5). El veto es del diseñador o del artista, no del género.
- **Solidez:** alta.

### R-GIRA-22 · Asocia el color al carácter de la canción
- **Regla:** mapa de partida entre carácter y color, cuando la canción no trae su propio color:
  - oscura o de mal rollo: rojos profundos con azul congo, o lavanda profunda;
  - suave o desenfadada: tonos más claros, menos saturados;
  - emotiva o que levanta: blancos (R-GIRA-19);
  - festiva o de fiesta final: multicolor.
- **Por qué:**
  - Carrie Underwood: «Two Black Cadillacs» es «a moody song with reds and congos».
  - Dierks Bentley: la lavanda Lee 170 «adds a cool feel to a dark, vibey song».
  - Springsteen 2023, en las canciones «softer, sometimes whimsical»: «a break from the super-pure colors».
- **Aplica a:** Paleta · Piloto (energía ↔ color).
- **Contexto:** concierto-rock, country y concierto-pop; boda y dj-movil como referencia.
- **Configurable:** la tabla carácter → paleta. Por defecto, la de arriba.
- **En OrchidLights:**
  - Etiqueta de «carácter» en las paletas de color.
  - El piloto ya mide energía. El carácter oscuro/claro no se puede medir hoy: se fija a mano por canción o tramo.
- **Fuente:**
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 6;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 5;
  - "LSA - Carrie Underwood Tour 2019 (reprint).pdf", p. 8: final «Love Wins», «colorful party scene».
- **Solidez:** media.

### R-GIRA-23 · Saca la paleta del arte del disco o de la identidad del artista
- **Regla:** antes de inventar colores, mira la portada, los vídeos y la imagen de campaña. Saca de ahí:
  - el color-firma del show;
  - si el show es monocromo o de color;
  - las formas.
  - Si la identidad es blanco y negro, el color pleno se convierte en el especial.
- **Por qué:** muchas giras parten de ahí:
  - Adele trabaja «within this palette as well as black and white»;
  - Bad Bunny dice que «The correlation between the performance art and recording art is becoming one and the same»;
  - Doja Cat construye el show alrededor del rojo de *Scarlet*.
- **Aplica a:** Paleta.
- **Contexto:** concierto-pop y concierto-rock. En boda, la paleta de la decoración. En corporativo, la marca.
- **Configurable:** color-firma del proyecto (1–2 colores), opcional.
- **En OrchidLights:**
  - Campo «color-firma» en el proyecto.
  - El asistente lo usa como paleta del primer y el último tramo, y para el sting de transición (R-GIRA-09).
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 5;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 4–5 y 11;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 2–3;
  - "LSA - Bruno Mars Tour 2013 (reprint).pdf", p. 3: negro y oro todo el show;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4: el diseño parte de la portada;
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 9;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 4.
- **Solidez:** alta.

### R-GIRA-24 · Luz y LED o píxeles no compiten: o se complementan, o uno se retira
- **Regla:** cuando una superficie LED (matriz, barras, pantalla) lleva color o imagen, la luz:
  - pasa al color opuesto, para que el contenido se lea;
  - o va en blanco, para que el contenido mande;
  - o el LED baja mucho de intensidad.
  - Si hay pantalla, no hace falta usarla entera ni siempre: el espacio negro deja respirar a la luz.
- **Por qué:**
  - Depeche Mode: «whenever we used red and there was red content on the screen, the content disappeared a bit, so we went to the opposite color».
  - Foo Fighters usa el suelo LED como luz al 30–40 %, «letting it enhance the performance instead of taking it over».
  - DMB: «Use the negative space to let lighting breathe».
- **Aplica a:** Paleta · RGBMatrix · Scene.
- **Contexto:** todos los que tengan matrices LED o pantallas, incluidos dj-movil (paneles) y club.
- **Configurable:**
  - modo de convivencia: complementario / blanco / LED bajo;
  - techo de intensidad del LED cuando no protagoniza: 30–40 % por defecto, según Foo Fighters.
- **En OrchidLights:** cuando el piloto lanza una RGBMatrix como look, la capa `color` debería
  evitar el mismo matiz en los washes, o pasar a blanco. Es una regla nueva de coordinación entre capas.
- **Fuente:**
  - "LSA - Depeche Mode Tour 2017 (reprint).pdf", p. 8;
  - "LSA - Foo Fighters Tour 2011 (reprint).pdf", p. 4;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 4;
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 7;
  - "LSA - Eurovision 2023 production (reprint).pdf", p. 10: en el plano general, las pantallas a negro «to avoid affecting the impact of the lighting»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 6: «if you unite palettes across different elements of the show, you lose the depth. So I like to offset things»;
  - "LSA - Keith Urban Tour 2018 (reprint).pdf", p. 4: el IMAG desaparece en algunas canciones para que el público vuelva a mirar al escenario.
- **Solidez:** alta.

### D · Las personas: key, contra, suelo

### R-GIRA-25 · Diseña desde el key de cada músico hacia fuera
- **Regla:** el orden de diseño y de patch es este:
  1. key, relleno y contra para cada intérprete (1–2 focos por persona, desde ángulos distintos);
  2. lavados que dan la base de color;
  3. perfiles para textura y movimiento;
  4. público;
  5. efectos;
  6. toning de escenografía y truss.
  - Ningún look deja a un intérprete principal sin luz útil, salvo que la oscuridad sea intencionada.
- **Por qué:**
  - Springsteen 2023: «Each band member gets a full treatment of key, fill, and back lights… I start with those lights and work out from there».
  - Adele: el 70 % del uso de los Viper era key de los músicos.
- **Aplica a:** Rig/patch · Scene.
- **Contexto:** concierto con banda (rock, country, pop). Boda y corporativo: novios u orador.
- **Configurable:**
  - número de intérpretes;
  - focos de key por intérprete: 1–2 por defecto;
  - si cada look debe incluir key: sí por defecto.
- **En OrchidLights:**
  - Al montar un proyecto, el asistente crea primero un grupo y una Scene «Key ‹nombre›» por intérprete, y un marco «Key» con un slider por persona.
  - Linter: avisar si un look de energía media o alta no contiene ningún key.
- **Fuente:**
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 3;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 4: «one or two VL1100s assigned to them from different angles»;
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 7;
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 4: un followspot trasero por músico;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4: 7 contras para 8 músicos;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 6.
- **Solidez:** alta.

### R-GIRA-26 · Key lateral o a ¾, con algo de sombra, no plano de televisión
- **Regla:**
  - Pon el key del intérprete desde un lado o a ¾, con un lado más fuerte que el otro.
  - El frontal plano y simétrico queda para cuando hay cámara de TV que lo exige.
  - Para «tallar» músicos, laterales saturados más luz de pie (footlights).
  - Para bailarines, lateral alto desde los extremos.
  - Si el artista lleva sombrero o canta mirando abajo, añade un key bajo desde el borde del escenario. Que no sea una línea continua: deja huecos para que pueda entrar y salir de la luz.
- **Por qué:**
  - Adele: «A TV guy always tries to make it perfect from each side and even… We played a lot with key lighting more from one side than the other… it adds a little bit of shade».
  - DMB: «The key light is positioned off to the sides as much as possible… visual depth».
- **Aplica a:** Rig/patch · Scene.
- **Contexto:** concierto (cantautor, pop, rock). En corporativo y TV, más plano (R-GIRA-43).
- **Configurable:** relación entre lado fuerte y lado débil del key: por defecto «un lado
  dominante» *(propuesta: lado débil al 50–70 %; las fuentes no dan número)*.
- **En OrchidLights:** al crear las Scenes de key, el asistente asigna el foco del lado
  dominante a más intensidad que el opuesto, según la posición en el plano.
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 8;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 6;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 5: «several units from the direct side and three-quarter back angles»;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 4: «carve them out of the darkness»;
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 5: lateral alto sobre el piano;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 4: «I'm more a side light person for the modeling»;
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 4: los Unico de los extremos, «the workhorse fixtures for our high dance light»;
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 5: «There are no profiles in the center… They're all on sides»;
  - "LSA - Jason Aldean Tour 2013 (reprint).pdf", p. 5: «Jason wears that hat nice and low, and spotlights are usually at a higher angle»; los huecos le dejan «find the hole and be in front of one when he wants to».
- **Solidez:** alta.

### R-GIRA-27 · El key de cada persona tiene una temperatura de color fija y fiel
- **Regla:**
  - Todos los focos que hacen key sobre una misma persona dan la misma temperatura de color y la misma calidad (CRI alto).
  - No mezcles modelos con blancos distintos en el key.
  - El color del show va en lavados, contras y público, no en la cara del cantante.
  - Si el suelo LED o los paneles tiñen la cara (normalmente de verde), compénsalo con un toque de magenta o rosa en el uplight.
- **Por qué:** varias giras eligieron focos sólo por esto:
  - Adele 2024: «because we wanted the consistency of color temperature»;
  - Carrie Underwood: «consistent color temperature and intensity»;
  - Coldplay mantuvo followspots de lámpara por «the proper color temperature».
  - Ed Sheeran: «you can even put a pink in there to take out green off the video tiles—just perfect for the TV cameras».
- **Aplica a:** Scene · Rig/patch.
- **Contexto:** todos. Imprescindible si hay cámara o streaming (boda grabada, corporativo).
- **Configurable:**
  - temperatura del key: 4.000 K por defecto para un artista «cálido», como el blanco de Springsteen y el 4.000 K del teclista de DMB; rango 3.200–6.000 K;
  - compensación de verde: no por defecto.
- **En OrchidLights:**
  - Scene «Key ‹nombre›» con el blanco calibrado una sola vez (CTO o CCT del foco).
  - Las paletas `override` de color no deben incluir los canales de los focos de key (ya pasa si la paleta lleva sólo los canales que pisa).
  - Linter: key con dos modelos o dos CCT distintos.
- **Fuente:**
  - "LSA - Adele Tour 2024 (reprint).pdf", p. 5–6;
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 5;
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 7;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 7;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 5–6: «high CRI filters»; uplight de 4.000 K;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6: «strong CRI»;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 6–7;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 4.
- **Solidez:** alta.

### R-GIRA-28 · Contraluz siempre; silueta como momento
- **Regla:**
  - Cada look tiene una capa de contra, que suele ser donde están los gobos y la potencia.
  - Contra al 100 % con el frontal a 0 da la silueta. Es un momento fuerte para golpes grandes, aperturas y entradas, no un look de fondo.
- **Por qué:**
  - AC/DC: BMFL en el suelo «to silhouette the stage on large-hit moments» y en el arco trasero «for big backlight gobo looks».
  - Adele: los BMFL «for creating strong backlighting looks».
  - Chainsmokers: VL4000 en el suelo «backlight and silhouette the riser».
- **Aplica a:** Scene · Piloto.
- **Contexto:** todos.
- **Configurable:** si la silueta entra en el sorteo del piloto (`role: accent`) o sólo a mano:
  a mano por defecto.
- **En OrchidLights:**
  - Scene «Silueta» (contras 100 %, resto 0).
  - En la consola, como `flash` en el marco de acentos.
  - Todo look creado por el asistente incluye un contra.
- **Fuente:**
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 6;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 6;
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 2;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 5.
- **Solidez:** alta.

### R-GIRA-29 · El uplight desde el suelo da un cambio de perspectiva
- **Regla:**
  - Ten una capa de luz desde abajo: uplights junto al micro, bajo tarimas, footlights en el borde o contras bajos.
  - Úsala como cambio de perspectiva puntual, en una estrofa, en una frase o en una canción oscura. No como luz de fondo continua.
- **Por qué:**
  - Springsteen 2012: «a perfect way to flip your perspective… by suddenly going to an uplight look… a unique interpretation to a lyric».
  - Hozier: el cantante «lit in stark relief by the iW Blasts».
- **Aplica a:** Scene · Rig/patch.
- **Contexto:** todos. Fuerte en cantautor, rock y metal teatral (Ghost lleva mucho uplight).
- **Configurable:** sí/no; qué posiciones de suelo existen.
- **En OrchidLights:**
  - Grupo «Suelo» y Scene «Uplight» con `role: look, energy: [low, mid]`.
  - El asistente debería proponerlo en energía baja.
- **Fuente:**
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 6;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4–5;
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 6;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 6;
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 8;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 6: «footlights, is relied on heavily»;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 3.
- **Solidez:** alta.

### R-GIRA-30 · Un «followspot» por artista principal, y el rig puede sumarse a él
- **Regla:**
  - El cantante o protagonista tiene 1–2 cabezas móviles como followspot propio, con posiciones guardadas por marca del escenario.
  - En momentos clave (un solo, una frase), «roba» media docena de focos del rig y ponlos todos sobre esa persona.
  - Cambia el color del followspot entre canciones, nunca a mitad.
  - Programa los followspots dentro de la pila de cues de la canción: color, iris, zoom y oscuros. No los dejes a voluntad del operador.
  - Al músico que no se mueve (teclado, batería) basta con un key fijo, no un followspot.
  - En las baladas, el followspot no se mueve de golpe: funde, baja al 20 % y vuelve.
- **Por qué:**
  - Aerosmith: «at key moments… we select a half dozen lights and put them on him».
  - Carrie Underwood: «we put them all on Carrie, to draw the whole focus down to just her».
  - Dierks Bentley: «Color changes happen between songs, so there's nothing abrupt».
  - Whitehouse: «I prefer to light with followspots, rather than with a big wash; it always looks better».
- **Aplica a:** Consola · Scene · EFX (no).
- **Contexto:** concierto-rock, concierto-pop y country; boda (novios), corporativo (orador).
  En EDM no: «Spotlights aren't really prevalent in EDM».
- **Configurable:**
  - número de followspots por artista: 1 por defecto;
  - marcas del escenario (posiciones guardadas);
  - colores del followspot: blanco, ½ CTO, CTO y lavanda profunda, según Dierks Bentley.
- **En OrchidLights:**
  - Pad XY sobre el grupo «Spot ‹artista›» más botones de posición por marca.
  - Botón `flash` «Todos al artista»: Scene con los beams apuntados a la marca actual.
  - Linter: el color del followspot no cambia dentro de una canción.
- **Fuente:**
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 3;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5;
  - "LSA - Carrie Underwood Tour 2022 (reprint).pdf", p. 5;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 6: cualquier foco del rig como followspot;
  - "LSA - Drake Tour 2016 (reprint).pdf", p. 8: los followspots pasan a móviles y vuelven;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 7;
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 6: «All of the blackouts and color changes are built into the cue stack»; MAC III fijos para teclista y batería «because the musicians don't move»;
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 5: followspots remotos «just as accurate and on point as the rest of the show»;
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6: «front and back spots the entire time»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 7: «it's not a pretty sight having a spot swinging during a ballad»; «fading in and out, dropping to 20%, then going back in».
- **Solidez:** alta.

### E · El público

### R-GIRA-31 · Ilumina al público en las canciones rápidas y en los coros
- **Regla:** sube la luz de público en tres momentos:
  - en las canciones rápidas;
  - cuando el público canta (coros, sing-alongs);
  - en los momentos en que el artista interactúa con él.
  - En las canciones íntimas, apágala.
- **Por qué:**
  - Elton John: trusses de público «for up-tempo numbers but also for Elton to see, and interact with, the audience».
  - Foo Fighters: «the band loves to see the crowd».
  - Hozier calienta al público con los JDC1 «when a sing-along ensues».
  - Eric Church: «Audience light for Eric Church is very important».
- **Aplica a:** Piloto · Consola.
- **Contexto:** todos. En boda y dj-movil es la luz de pista en los temas que se corean.
- **Configurable:**
  - nivel de público por energía *(propuesta: baja 0 %, media 20–40 %, alta 60–100 %)*;
  - botón «coro».
- **En OrchidLights:**
  - Grupo «Público» con su slider.
  - Scene «Público» con `role: look` o `accent`, `energy: [high]`.
  - Botón `toggle` «Coro» en la consola.
- **Fuente:**
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 5;
  - "LSA - Foo Fighters Tour 2011 (reprint).pdf", p. 6;
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 6;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6: «we swing them out to wash the audience for some extra excitement»;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 6: «a large club vibe… fixtures into the house to create energy».
- **Solidez:** alta.

### R-GIRA-32 · El público es el decorado: báñalo de color y textura, sin deslumbrar
- **Regla:** la luz de público no es un lavado plano a la cara:
  - llega de lado o desde arriba, como luz incidental;
  - en color, con gobos que repiten los del escenario y con barridos;
  - por zonas, cada una iluminada en su momento.
  - Sin escenografía, el público iluminado es el mejor fondo para la banda.
- **Por qué:**
  - Blake Shelton: «light the people behind, you suddenly have the best backdrop possible: the audience».
  - Billie Eilish: «We did not want to take a crowd wash approach; we wanted to make the crowd feel part of the show».
  - Ed Sheeran: la luz «tends to be incidental rather than face-on dazzling».
- **Aplica a:** Scene · EFX · Rig/patch.
- **Contexto:** todos, sobre todo en 360° y en recintos sin decorado.
- **Configurable:** zonas de público (izquierda, centro, derecha, fondo); si se usan gobos: sí por defecto.
- **En OrchidLights:**
  - Grupos por zona de público, más Scenes con gobo y color de la canción.
  - EFX *line* lento hacia el público con `role: position`.
  - El asistente propone al público el mismo gobo que el escenario.
- **Fuente:**
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 4–5;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 4;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 8;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 4 y 7: «We light the audience as a backdrop… especially since we don't have any real scenery»; gobos al público «echo gobos used over the stage»;
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 5: «to paint the audience in light»;
  - "LSA - Adele Tour 2024 (reprint).pdf", p. 6.
- **Solidez:** alta.

### F · El rig

### R-GIRA-33 · Pocas referencias de foco, muchas unidades, y un tipo por posición
- **Regla:**
  - Construye el rig con 3–5 modelos, no con 15.
  - Cada posición (pods, suelo, contras, laterales) lleva un solo modelo, para que el color, la intensidad y la frecuencia de strobe casen entre unidades.
  - El asistente agrupa por modelo y posición y trata cada grupo como un instrumento.
- **Por qué:**
  - Doja Cat: «bulk amounts of very few fixture types… It's awesome to have a single fixture across the stage because it's easier to match colors, strobe rates, and intensities».
  - Ariana Grande: «I like to have four or five instruments… and stick to that».
- **Aplica a:** Rig/patch.
- **Contexto:** todos. Para dj-movil y boda, donde se mezcla material, el criterio es al menos
  no mezclar modelos dentro de un mismo grupo.
- **Configurable:** no como regla; sí como aviso.
- **En OrchidLights:** linter que avisa si un grupo usado en un look mezcla modelos con color o
  strobe distintos.
- **Fuente:**
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 4–5;
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 4;
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 5: «we wanted to keep the variety of fixtures as minimal as possible»;
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 4: tres tipos base;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4: «all the same type of light»;
  - "LSA - Adele Tour 2024 (reprint).pdf", p. 5.
  - "LSA - Josh Groban Tour 2019 (reprint).pdf", p. 3: «I get very bored with Noah's ark lighting rigs, with 12 of these, 16 of those».
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 4 y 7: «lots and lots of the same thing next to each other; there are no cluttered trusses»; «they had two paintbrushes».
  - En contra: Carrie Underwood 2019 mezcla tipos dentro de cada pod, cada uno con su rol (p. 4).
- **Solidez:** alta.

### R-GIRA-34 · Sin escenografía, la luz es la escenografía
- **Regla:** si no hay decorado, programa looks estáticos en los que los propios haces y fuentes dibujan una arquitectura:
  - abanicos;
  - líneas que enmarcan;
  - columnas de luz;
  - una «pared» de contras.
  - Estos looks se sostienen sin movimiento.
- **Por qué:**
  - Eurovisión 2017: «use my lighting as architecture».
  - Depeche Mode: sin decorado, focos con los que sacar muchos cues y que «give us the feel of a little bit of scenic».
  - Springsteen: «The band members very much become my scenery».
- **Aplica a:** Scene · Paleta de posiciones.
- **Contexto:** todos. Muy útil en dj-movil y boda, donde no hay decorado.
- **Configurable:** no.
- **En OrchidLights:** Scenes de posición «arquitectura» (R-GIRA-14) con `role: position` y
  `hold` largo en el piloto.
- **Fuente:**
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 5;
  - "LSA - Depeche Mode Tour 2017 (reprint).pdf", p. 7;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 3;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 7: «what I use for the architecture of the lighting»;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 4;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 5;
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 5: barras entre columnas como «sheets of light spilling out between the video elements… It pushes perspective»;
  - "LSA - Josh Groban Tour 2011 (reprint).pdf", p. 5–6: una lámina de luz de 40' × 2' «between the orchestra and Josh, almost like a wall»;
  - "LSA - Keith Urban Tour 2018 (reprint).pdf", p. 5: pods y strobes «create more architecture on top of what's happening with video».
- **Solidez:** alta.

### R-GIRA-35 · Rellena los agujeros negros del escenario
- **Regla:** revisa en el plano si quedan zonas negras grandes que se ven desde el público:
  - laterales vacíos;
  - el hueco entre el techo de luces y el escenario;
  - columnas del PA.
  - Ponles una fuente visible o un toning de color.
- **Por qué:**
  - Céline Dion: «Over the years, the PA has created visual black holes, but we have now solved that with Sceptrons».
  - Springsteen 2023 coloca focos en «an area that, normally, is a dark hole» y cuelga fuentes bajas para llenar el espacio.
- **Aplica a:** Rig/patch.
- **Contexto:** todos los recintos grandes; también salones de boda con columnas o laterales vacíos.
- **Configurable:** no.
- **En OrchidLights:** comprobación en el plano 3D: zonas del escenario sin ninguna fuente
  visible. Es una idea, no una regla de función.
- **Fuente:**
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 7;
  - "LSA - Bruce Springsteen Tour 2023 (reprint).pdf", p. 5–6;
  - "LSA - Eurovision 2021 production (reprint).pdf", p. 11–12: evitar «negative space» vacío en cámara.
- **Solidez:** media.

### R-GIRA-52 · Cada declaración, en grande: usa el grupo entero
- **Regla:**
  - Cuando un look usa una posición (un truss, una línea de barras, los contras), usa todas las unidades de esa posición, no un puñado. «You can't just take four lights… it has to be all 38 lights on that truss».
  - Si quieres menos, usa otra posición entera más pequeña o baja la intensidad del grupo entero.
  - Excepción: los efectos de píxel o de reparto, como alternos o barridos, que recorren el grupo completo.
- **Por qué:** las unidades repetidas en fila dan escala. Un subconjunto suelto parece un error
  o un fallo de foco. «If you wanted a nice little backlight, you needed 85 of them» (Adele 2024).
- **Aplica a:** Scene · Rig/patch.
- **Contexto:** concierto-pop y concierto-rock en recintos grandes. En dj-movil y boda, con
  pocos focos, aplícalo a pares o grupos simétricos: nunca un foco suelto de un par.
- **Configurable:** sí/no, por proyecto. Activo por defecto en rigs de 8 o más unidades por posición *(propuesta)*.
- **En OrchidLights:** el asistente crea las Scenes por grupos de posición completos. Linter:
  avisar si una Scene enciende sólo parte de un grupo de posición sin patrón (alterno o simétrico).
- **Fuente:**
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 4: «Every statement has to be a grand statement»;
  - "LSA - Adele Tour 2024 (reprint).pdf", p. 5;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4: pods todos del mismo foco.
- **Solidez:** media.

### G · Operación y consola

### R-GIRA-36 · Busking o timecode: decide según cómo toca el artista
- **Regla:**
  - **Busking**, en directo a mano, cuando el artista cambia el setlist, alarga canciones, cambia tempos o no toca con click.
  - **Timecode**, cuando hay click o pista, la sincronía con vídeo, pirotecnia o automatización es crítica, o el operador está desbordado (muchos followspots que llamar).
  - **Híbrido**, lo más común: una franja de timecode por canción que se usa o no; las canciones «vivas» van a mano.
- **Por qué:**
  - Adele: «Because we're dealing with an artist who is playing 100% live… there is no time code».
  - Aerosmith: «They're really not a time-code band»; de algunas canciones en timecode, la banda dijo «It's just not us».
  - Drake: «If it's time-coded, it will never be able to change».
  - Backstreet Boys: «calling the five followspots… the more I can time-code the better».
  - EDM (Deadmau5): pista SMPTE por canción.
- **Aplica a:** Consola · Piloto · Show.
- **Contexto:** todos. Busking: rock, country, jam band, cantautor. Timecode: EDM, pop muy
  coreografiado, TV. dj-movil y boda: busking y piloto.
- **Configurable:** modo por canción (`busk`, `timecode` o `auto`). Por defecto, `busk` para bandas y `auto` para DJ.
- **En OrchidLights:**
  - Busking: consola con páginas por canción (R-GIRA-37) más el piloto.
  - Timecode: una función Show por canción.
  - Híbrido: el piloto con reglas, más un Show para las canciones fijas.
- **Fuente:**
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 8;
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 4 y 9;
  - "LSA - Drake Tour 2016 (reprint).pdf", p. 9;
  - "LSA - Backstreet Boys Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 5;
  - "LSA - Elton John Tour 2019 (reprint).pdf", p. 6: «Stick is our human time code»;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4: «Some songs have time code, but some don't»;
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 4;
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 7;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 8;
  - "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2: «98% of the show is run on time code»;
  - "LSA - Katy Perry Tour 2014 (reprint).pdf", p. 7–8: luz y vídeo en timecode, en pilas separadas;
  - "LSA - Keith Urban Tour 2018 (reprint).pdf", p. 6: timecode, pero con momentos en que «they just stop time code and just jam».
- **Solidez:** alta.

### R-GIRA-37 · La página de busking de una canción: look base, key y bumps
- **Regla:** cada canción tiene una página con:
  1. **el look base** en un color: un `toggle` en un marco solo de looks;
  2. **el key** del artista en un fader;
  3. **bumps de color**: `flash` u `override` de 2–4 colores de la canción;
  4. **bumps de obturador o strobe**: `flash`;
  5. **un chase con tap tempo** para mantener el pulso;
  6. **una acción «siguiente»** que cambia según la canción. Foo Fighters la dispara con un pedal: un cue de vídeo, un golpe de strobe o un tempo de chase.
  - Con esto se monta el look al principio y luego «let it be about the music».
- **Por qué:** «My busk page is very, very simple. I get a static look up in a color, I get key
  light up… After that, once the song is rolling, I may do a few shutter bumps or color bumps»
  (Eric Church). Bad Bunny, sin timecode, mantiene los chases four-on-the-floor con «different
  sets of button presses and macros that trigger chases».
- **Aplica a:** Consola.
- **Contexto:** todos los shows en directo. Es la plantilla de consola por defecto para banda,
  boda y dj-movil.
- **Configurable:**
  - número de bumps de color: 3 por defecto, rango 2–6;
  - si hay chase con tap: sí por defecto;
  - qué hace el botón o pedal «siguiente» en cada canción.
- **En OrchidLights:**
  - Marco por canción (o una página de marco multipágina) con un submarco solo de looks.
  - Un slider de key.
  - Botones `override` de color con la paleta de la canción y botones `flash` de strobe.
  - Un speed dial con tap y una cue list cuyo «next» se puede mapear a un pedal MIDI.
- **Fuente:**
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 8;
  - "LSA - Foo Fighters Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 9;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 7: «emulate cool chases while calling cues and maintaining the cue structure».
- **Solidez:** alta.

### R-GIRA-38 · Ten páginas de reserva para la canción que no está programada
- **Regla:**
  - Además de las canciones programadas, deja 2–3 páginas genéricas por energía: baja, media y alta.
  - Si suena algo no previsto, usa una de ellas o toma prestada la página de una canción que esa noche no suena.
  - Nunca te quedes sin nada que lanzar.
- **Por qué:**
  - Ed Sheeran: «I do have some safety looks for when he throws in the unexpected new one».
  - Foo Fighters: «Dan and I will sometimes borrow programming from another song not being played that night».
  - DMB tiene más de 30 canciones sin programar por gira: «I'll find something that works for them».
- **Aplica a:** Consola · Piloto.
- **Contexto:** todos. En dj-movil y boda es el caso normal: el piloto es la página de reserva.
- **Configurable:** número de páginas de reserva: 3 por defecto (baja, media, alta).
- **En OrchidLights:**
  - Tres marcos «Reserva baja/media/alta».
  - Con el piloto armado, esa es su función: elige entre las funciones con regla.
- **Fuente:**
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 8;
  - "LSA - Foo Fighters Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 8: la página de busking mínima sirve para cualquier «audible».
- **Solidez:** alta.

### R-GIRA-39 · Una función por canción, independiente del orden; la biblioteca es mayor que el setlist
- **Regla:**
  - Cada canción es un bloque autónomo (Collection, cue list o Show) que no depende de la anterior.
  - Se puede reordenar o saltar, y el arranque de una canción no supone qué había antes.
  - Programa más canciones de las que se tocan en una noche.
- **Por qué:** en muchas giras el setlist cambia cada noche:
  - Foo Fighters: 45 programadas de más de 80 posibles;
  - Ed Sheeran: más de 30;
  - DMB: más de 110;
  - Céline Dion: unas 40 para la primera tanda.
  - Coldplay hizo lo mismo en timecode: «a large library of songs… flexibility to easily deal with set list changes».
- **Aplica a:** Collection · Show · Consola.
- **Contexto:** todos. En boda y dj-movil, la biblioteca son los «momentos» (entrada, primer baile, tarta, pista, cierre).
- **Configurable:** no.
- **En OrchidLights:**
  - El asistente crea por canción una Collection con nombre de canción y sus funciones dentro.
  - Ninguna canción deja «colgados» valores de la anterior: cada una arranca su propio look base.
- **Fuente:**
  - "LSA - Foo Fighters Tour 2015 (reprint).pdf", p. 6;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 8;
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6;
  - "LSA - Coldplay Music of the Spheres Tour 2022.pdf", p. 7;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 8;
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 5 y 8: una pista SMPTE por canción y reordenación automática.
- **Solidez:** alta.

### R-GIRA-40 · Masters de intensidad por capa en faders: key, público, show y efectos
- **Regla:** la consola tiene siempre unos faders de nivel por capa, para equilibrar en directo
  sin tocar los looks:
  - key de artistas;
  - público;
  - show (looks);
  - acentos o efectos;
  - humo, si lo hay.
  - En shows grandes, cada capa puede llevarla una persona distinta.
- **Por qué:**
  - Springsteen 2012: la grandMA lleva color y posición, y la Avo lleva la intensidad a mano, porque «the Avo allows for the human connection».
  - Eurovisión 2017: el diseñador tiene fader wings para controlar la intensidad de todo «for TV balance», incluso los hazers.
  - Grammys: «When you're crunched for time, a division of labor can make all the difference».
- **Aplica a:** Consola.
- **Contexto:** todos.
- **Configurable:** qué capas; por defecto key, público, looks, acentos y humo.
- **En OrchidLights:**
  - Marco «Masters» con sliders en modo *Submaster* (uno por marco de capa) o en modo *Level* sobre los dimmers de cada grupo.
  - El asistente lo crea siempre.
- **Fuente:**
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 6;
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 7: «show lights—as opposed to the audience lights, key lights», con operadores separados;
  - "LSA - Grammys 2023 production (reprint).pdf", p. 4: cuatro programadores (público; escenario y set; actuaciones) y uno de media server;
  - "LSA - Eurovision 2023 production (reprint).pdf", p. 6: un programador sólo para el key;
  - "LSA - Dave Matthews Tour 2025 (reprint).pdf", p. 8.
- **Solidez:** alta.

### R-GIRA-41 · Prepara un esqueleto de cues a partir de las marcas de la música
- **Regla:**
  - Antes de diseñar una canción, márcala: compases, secciones, golpes de bombo, paradas.
  - Crea una pila de cues vacía con un paso por marca relevante. Luego se rellenan sólo los que hagan falta.
  - Aunque no se usen todos, ordena el trabajo canción a canción.
- **Por qué:** en Eurovisión 2017, Huwig escuchaba cada canción y preguntaba «What is this
  marker—maybe a kick drum beat?» para construir «a cue stack that can be imported… even if you
  don't use them all, it makes the programming song-to-song more organized and rational».
- **Aplica a:** Chaser · Show · Piloto.
- **Contexto:** TV/gala, pop coreografiado, corporativo con música fija; boda (primer baile).
- **Configurable:** granularidad de las marcas: secciones / compases / golpes.
- **En OrchidLights:** el analizador del piloto ya detecta compás y secciones. Podría exportar
  un esqueleto de Show o cue list por canción con un paso por sección (ver Ideas).
- **Fuente:** "LSA - Eurovision 2017 production (reprint).pdf", p. 5.
- **Solidez:** media.

### H · Televisión, galas y eventos con muchos actos

### R-GIRA-42 · Un look base sencillo y limpio; cada acto se construye encima
- **Regla:**
  - En un evento con muchos actos cortos, el look de base del recinto es sencillo y contenido.
  - Cada acto añade su identidad (color, grupo protagonista, efecto) encima, distinta de la del anterior.
  - No subas el nivel acto tras acto para «superar» al anterior.
  - El evento se queda con 3–4 colores propios que se repiten en las partes comunes: presentaciones, votaciones, discursos.
- **Por qué:**
  - Eurovisión 2021: «There is a danger to allow a continually huge, overblown look for every performance as every delegate wants to outdo everyone else; beginning with such a simple, pure look enables each artist to create an individual visual rather than a 'bigger' one».
  - Grammys: el set se quedó en «three or four [colors] that repeated during the ceremony».
- **Aplica a:** Scene · Paleta · Piloto.
- **Contexto:** TV/gala, corporativo (entregas de premios, galas), boda (actuaciones, discursos), festivales.
- **Configurable:**
  - colores del evento: 3–4 por defecto;
  - si cada acto debe diferir del anterior en color y protagonista: sí por defecto.
- **En OrchidLights:**
  - Scene «Base evento» fuera del piloto.
  - Cada acto es una Collection propia. El asistente comprueba que dos actos seguidos no compartan color dominante.
- **Fuente:**
  - "LSA - Eurovision 2021 production (reprint).pdf", p. 6;
  - "LSA - Grammys 2023 production (reprint).pdf", p. 10;
  - "LSA - Eurovision 2017 production (reprint).pdf", p. 5 y 9.
- **Solidez:** alta.

### R-GIRA-43 · Para cámara, menos nivel, el blanco equilibrado y el color del key variando entre actuaciones
- **Regla:** si hay cámara (TV, streaming, vídeo de boda):
  - el nivel general es más bajo que el de un concierto;
  - el blanco del key se equilibra una vez para la cámara;
  - el color y la intensidad se varían ligeramente entre actuaciones, para dar contraste al espectador y descanso a la sala, sin llegar a obligar a rebalancear la cámara;
  - en los planos generales, las superficies LED bajan para que se vea la luz.
- **Por qué:**
  - Grammys: «Our lighting levels are a fraction of what you might see at a concert… But on the video monitor it'll look fantastic».
  - Grammys: «We balance color temperature for the camera… once that's dialed in, we have some flexibility in terms of color and intensity».
- **Aplica a:** Scene · Rig/patch.
- **Contexto:** TV/gala, corporativo grabado, boda con vídeo, streaming.
- **Configurable:**
  - modo cámara: sí/no;
  - techo de intensidad general en modo cámara *(propuesta: 60–70 %; la fuente no da número)*.
- **En OrchidLights:**
  - Un preset «cámara» que limita el grand master y bloquea el CCT de los keys.
  - El piloto puede alternar entre 2–3 variantes de key cálido o frío por canción o acto.
- **Fuente:**
  - "LSA - Grammys 2023 production (reprint).pdf", p. 4;
  - "LSA - Eurovision 2023 production (reprint).pdf", p. 10;
  - "LSA - Ed Sheeran Mathematics Tour 2022.pdf", p. 6–8: el público en plano necesita luz.
- **Solidez:** media.

### I · Presets por género

Estos presets resumen las reglas anteriores por género. Cada uno es una combinación de valores
por defecto, no una regla nueva, salvo donde se indica.

### R-GIRA-44 · Preset rock (clásico y de estadio)
- **Regla:**
  - **Paleta:** monocromo por canción (rojo, azul, ámbar, blanco), saturado, sin pasteles; el multicolor sólo en el final.
  - **Fixtures:** «PAR-can» y ACL, es decir, haces gruesos y wash en grupos de 3. Pocos gobos y nada de «winky, flashy lights» en el rock más clásico.
  - **Personas:** un key y un uplight por músico; el followspot salta a quien hace un solo.
  - **Operación:** mucho busking y poco timecode.
  - **Público:** luz de público en las canciones rápidas.
  - **Arco:** revelado por capas (R-GIRA-01).
- **Por qué:**
  - AC/DC: «You wouldn't dare to use gobos or have any little winky, flashy lights. It's very ballsy; we loved doing shows with PAR cans».
  - Aerosmith: «we put them in groups of three and treated them like old ACLs… that gritty Aerosmith look».
- **Aplica a:** Paleta · Rig/patch · Piloto · Consola.
- **Contexto:** concierto-rock (rock, hard rock, jam band).
- **Configurable:** gobos permitidos (no en «clásico», sí en «estadio moderno»); densidad de
  acentos media.
- **En OrchidLights:** preset de proyecto con:
  - paleta de un color por look más blancos;
  - EFX lentos;
  - acentos en `phrase`;
  - una página de busking por canción.
- **Fuente:**
  - "LSA - ACDC Tour 2015 (reprint).pdf", p. 6–7;
  - "LSA - Aerosmith Tour 2019 (reprint).pdf", p. 4;
  - "LSA - Bruce Springsteen Tour 2012 (reprint).pdf", p. 3–6;
  - "LSA - Foo Fighters Tour 2011 (reprint).pdf", p. 6;
  - "LSA - Dave Matthews Tour 2018 (reprint).pdf", p. 6.
  - "LSA - Imagine Dragons Tour 2018 (reprint).pdf", p. 5–6: perfiles en los laterales para contras-laterales de la banda; beams con prisma y frost como lavado; «a very consistent rock-and-roll key lighting».
- **Solidez:** alta para monocromo, key y busking. Media para «sin gobos», porque el propio AC/DC usa gobos en los contras (p. 6).

### R-GIRA-45 · Preset metal y rock teatral
- **Regla:**
  - **Estructura:** el show en actos o capítulos, cada uno con su capa del rig (R-GIRA-01).
  - **Apertura:** con silueta de contraluz blanco.
  - **Color:** saturado y oscuro. El verde es aceptable aquí («Green is a great color for metal»).
  - **Fixtures:** pods de PAR estáticos de aspecto clásico que enmarcan una pieza central de focos modernos (beam, strobe, wash), y mucho uplight y humo.
  - **Operación:** timecode con cue lists por capas cuando el setlist está cerrado.
- **Por qué:**
  - Ghost: «approached the show much like a theatre piece with acts, chapters, and transformations».
  - Ghost: «The static PARs were a clear visual representation of Ghost… staying true to classic metal».
- **Aplica a:** Paleta · Rig/patch · Piloto · Show.
- **Contexto:** concierto-rock (metal, rock teatral).
- **Configurable:** número de actos: 3 + bis por defecto.
- **En OrchidLights:** preset con:
  - fases por acto;
  - Scene «muro blanco» de apertura;
  - paleta saturada que admite verde;
  - un grupo «PAR» de looks estáticos.
- **Fuente:**
  - "LSA - Ghost Tour 2026 (reprint).pdf", p. 2–6;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5 (la cita sobre el verde).
- **Solidez:** media. Ghost es la única fuente metal de este lote.

### R-GIRA-46 · Preset country
- **Regla:**
  - **Paleta:** base de blancos (abierto, CTO, acero, lavanda clara, ámbar «bastard») y de azul, rojo, ámbar y congo. Sin magenta, rosa ni verde. Algún color pleno puntual, como un amarillo intenso en una canción alegre.
  - **Followspots:** forman parte del show, con cambio de color entre canciones.
  - **Público:** strobes al público en las canciones fuertes.
  - **Movimiento:** en los estribillos.
  - **Operación:** el mismo diseñador programa y opera.
- **Por qué:**
  - Dierks Bentley: «the standard blue-red-amber-congo»; «I don't see magenta and I don't see green».
  - Blake Shelton: «You don't put pink or magenta on Blake's songs».
  - Dierks Bentley: «You design it, you program it, and you run it».
- **Aplica a:** Paleta · Piloto · Consola.
- **Contexto:** concierto-pop · country.
- **Configurable:**
  - veto de magenta y verde: sí por defecto;
  - strobe «aggressive» al público: opcional.
- **En OrchidLights:** preset con:
  - `palette.banned` = magenta, rosa y verde;
  - juego de blancos;
  - EFX con `enter: phrase` sólo en estribillos;
  - botón «Público strobe».
- **Fuente:**
  - "LSA - Dierks Bentley Tour 2016 (reprint).pdf", p. 6–9;
  - "LSA - Dierks Bentley Tour 2018 (reprint).pdf", p. 5;
  - "LSA - Blake Shelton Tour 2016 (reprint).pdf", p. 5–6;
  - "LSA - Carrie Underwood Tour 2016 (reprint).pdf", p. 6;
  - "LSA - Eric Church Tour 2019 (reprint).pdf", p. 6–8.
  - "LSA - Jason Aldean Tour 2013 (reprint).pdf", p. 5: el beam fino «cutting through the wash»; blinders «for texture and crowd blinders»; key bajo para el sombrero.
  - Matiz: el country más reciente es más atmosférico y lleva más vídeo. Kacey Musgraves busca «elegance, mood» con gradientes y humo ("LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 2–3). Keith Urban busca algo «moody, and brooding» con la luz «somewhat subservient to video» ("LSA - Keith Urban Tour 2018 (reprint).pdf", p. 2 y 5). Para ese country conviene una variante «country atmosférico» con menos strobe y más gradiente.
- **Solidez:** alta.

### R-GIRA-47 · Preset pop (con coreografía)
- **Regla:**
  - **Paleta:** color-firma del show (R-GIRA-23), saturada, con secciones temáticas que tienen su propio esquema de color.
  - **Personas:** cenitales y key de alto CRI para los bailarines, además del artista.
  - **Acentos:** en las canciones de coreografía, no acentúes cada golpe (R-GIRA-11).
  - **Efectos:** racionados por canción (R-GIRA-05).
  - **Contraste:** canciones íntimas con un solo cañón (R-GIRA-08).
  - **Operación:** timecode o híbrido, con muchos cues.
- **Por qué:**
  - Doja Cat: «12 over the stage as top lights for the dancers and 12 as key lights».
  - Ariana Grande: efectos «placed and utilized in a very classy way, instead of over-the-top».
  - Bruno Mars 2017: «Everything is very specific with the music, so there are lots and lots of cues».
- **Aplica a:** Paleta · Rig/patch · Piloto.
- **Contexto:** concierto-pop (pop, boy bands, pop-R&B); también para fiestas con baile organizado.
- **Configurable:** densidad de acentos alta o media según la canción; si hay bailarines.
- **En OrchidLights:** preset con:
  - grupo «Cenital bailarines»;
  - paleta firma más secciones;
  - acentos `bar` en canciones marcadas y `phrase` en las de coreografía.
- **Fuente:**
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 6;
  - "LSA - Ariana Grande Tour 2015 (reprint).pdf", p. 4–6;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4;
  - "LSA - Backstreet Boys Tour 2019 (reprint).pdf", p. 4–5;
  - "LSA - Billie Eilish Hit Me Hard and Soft Tour 2025.pdf", p. 2–6;
  - "LSA - Celine Tour 2020 (reprint).pdf", p. 3–7.
  - "LSA - Katy Perry Tour 2018 (reprint).pdf", p. 3–4: actos con estética propia; «the whole show is lit extremely brightly on purpose… to pull the dancers away from the back wall»; lateral alto para el baile.
  - "LSA - Jonas Brothers Tour 2019 (reprint).pdf", p. 6.
  - "LSA - Justin Bieber Tour 2013 (reprint).pdf", p. 5–6: transiciones de tiempos muy finos, «We don't just throw up a look and then throw up another look».
- **Solidez:** alta.

### R-GIRA-48 · Preset hip-hop, R&B y urbano
- **Regla:**
  - **Paleta:** sin miedo, intensa y «drástica», con un color-firma muy marcado (el rojo de Doja Cat, el magenta y naranja de Drake).
  - **Efectos:** muchos, pero cada 2–3 canciones uno distinto.
  - **Movimiento:** looks con mucho movimiento y luz de público.
  - **Pulso:** cuando no hay timecode, los chases four-on-the-floor se mantienen con botones y macros.
  - **Contraste:** lavados densos de color saturado contra chases eléctricos y parpadeos «noir».
- **Por qué:**
  - Drake: «When we do something with Drake, we don't just do a little bit of it, we go overkill with it».
  - Bad Bunny: «We're very intentional, even drastic, in how colors are used»; «we had to re-engineer how to keep these four-on-the-floor chases going without time code».
- **Aplica a:** Paleta · Chaser · Consola.
- **Contexto:** concierto-pop · hip-hop/R&B, latino urbano; dj-movil de urbano y reguetón.
- **Configurable:** densidad de efectos; color-firma.
- **En OrchidLights:** preset con:
  - chases en Beats (`hold` 1 beat) disparados desde botones;
  - speed dial con tap;
  - paleta saturada con un color dominante del show.
- **Fuente:**
  - "LSA - Drake Tour 2016 (reprint).pdf", p. 6–9;
  - "LSA - Bad Bunny Tour 2022 (reprint).pdf", p. 7–9;
  - "LSA - Doja Cat Tour 2024 (reprint).pdf", p. 2–7;
  - "LSA - Bruno Mars Tour 2017 (reprint).pdf", p. 4.
- **Solidez:** alta.

### R-GIRA-49 · Preset EDM y electrónica
- **Regla:**
  - **Sincronía:** la luz va sincronizada con el set, con una pista de timecode por tema que permite reordenar.
  - **Sin followspots.** Todos los grupos pesan igual.
  - **Espacio negativo:** nada encendido todo el tiempo y nada de strobe blanco continuo.
  - **Píxel:** barras y paneles de píxel como protagonistas.
  - **Color:** todos los colores, pero de uno en uno.
  - **Momentos:** pirotecnia o CO₂ en el drop de los temas grandes; llamas en los oscuros; humo bajo en los emotivos; confeti al final.
  - **Sala:** focos en la sala para dar «club vibe».
- **Por qué:**
  - Deadmau5: «Other acts only have a VJ and an LD… and there is no synchronization»; «Spotlights aren't really prevalent in EDM»; «our use of negative space».
  - Chainsmokers: «Pyro is typically fired on the drop of the biggest songs».
- **Aplica a:** Piloto · RGBMatrix · Show.
- **Contexto:** electronica-club · EDM; dj-movil en la parte de pista.
- **Configurable:**
  - sincronía: timecode o piloto;
  - densidad de píxel alta;
  - acentos en `bar` o `drop`.
- **En OrchidLights:**
  - Reglas de piloto con `enter: drop` para los looks y acentos más grandes.
  - RGBMatrix como looks.
  - Capa `color` monocroma que cambia por frase.
- **Fuente:**
  - "LSA - Deadmau5 Tour 2019 (reprint).pdf", p. 2–8;
  - "LSA - Chainsmokers Tour 2019 (reprint).pdf", p. 6–8.
- **Solidez:** media. Son dos fuentes, aunque coinciden.

### R-GIRA-50 · Preset cantautor y artista solo
- **Regla:**
  - **Rig mínimo:** unas 6 cabezas móviles y unos cuantos PAR bastan.
  - **Sin beams.** Los movimientos son sutiles (rueda de animación, no gobos evidentes).
  - **Personas:** uplight junto al micro y contras para la banda; el key lateral con sombra.
  - **Paleta:** blancos cálidos y colores desaturados.
  - **Barras LED:** de brillo tungsteno como puntuación.
  - **Tono general:** todo más tenue que el artista: «a delicate, considered touch that doesn't slap you in the face».
  - **Operación:** a mano.
- **Por qué:**
  - Hozier: «Andrew is the sort of artist you can light with very little—I've done shows with just six moving fixtures and a bunch of PARs»; «I don't use beam lights».
  - Ed Sheeran: «It's all about him, and the visual impact of the show is how we present Ed and in what setting we present him».
- **Aplica a:** Rig/patch · Paleta · Piloto.
- **Contexto:** concierto-pop · cantautor; boda (ceremonia, cóctel); corporativo íntimo.
- **Configurable:** beams permitidos: no por defecto. Densidad de acentos baja.
- **En OrchidLights:** preset con:
  - EFX desactivados en energía baja;
  - paleta de blancos cálidos;
  - Scene «Uplight micro»;
  - densidad de acentos «sólo secciones».
- **Fuente:**
  - "LSA - Hozier Tour 2019 (reprint).pdf", p. 4–5;
  - "LSA - Ed Sheeran Tour 2017 (reprint).pdf", p. 3;
  - "LSA - Adele Tour 2016 (reprint).pdf", p. 5–8.
  - "LSA - Kacey Musgraves Tour 2024 (reprint).pdf", p. 3: «Everything we're using is super-intentional and a bit understated… Each element has a purpose».
  - "LSA - Josh Groban Tour 2019 (reprint).pdf", p. 2: «Simplicity was the overriding theme… so that the shining stars were Josh and the guys in the band».
- **Solidez:** alta.

---

## 2. Valoración de las fuentes

Utilidad para estas guías, no calidad del artículo. Muchos reportajes dedican más espacio a
vídeo, sonido y escenografía que a la luz.

| Documento | Utilidad | Qué aporta (o por qué no) |
|---|---|---|
| LSA - ACDC Tour 2015 | alta | Monocromo por canción; «sin gobos ni winky lights»; silueta en los golpes; final multicolor. |
| LSA - Adele Tour 2016 | alta | Contención: no seguir cada golpe; el color pleno como especial; key lateral con sombra; todo a mano; un foco reservado para una canción. |
| LSA - Adele Tour 2024 | media | Escala (85 contras); misma temperatura de color en el key; público muy iluminado. Poco sobre la construcción por canción. |
| LSA - Aerosmith Tour 2019 | alta | Estética PAR/ACL en grupos de 3; followspot por músico y «robar» focos en un solo; timecode opcional por canción. |
| LSA - Ariana Grande Tour 2015 | media | Crecer a lo largo del show; 4–5 tipos de foco; píxel sólo cuando toca; la artista decide el color. |
| LSA - Backstreet Boys Tour 2019 | media | Timecode para liberar al operador; láser sólo en 4 canciones; show caller por secciones. |
| LSA - Bad Bunny Tour 2022 | alta | Busking sin timecode con macros four-on-the-floor; cues claros y consistentes; color «drástico»; barridos al público. |
| LSA - Billie Eilish Hit Me Hard and Soft Tour 2025 | alta | Color por canción; un solo cañón en las baladas; público como parte del show; acentos finísimos (contrapunto a la contención). |
| LSA - Blake Shelton Tour 2016 | alta | Paleta country y colores vetados; el público como decorado; riesgo de que todo se repita en 360°. |
| LSA - Bruce Springsteen Tour 2012 | alta | Cada canción, una obra; key escultórico por músico; uplight como cambio de perspectiva; intensidad a mano. |
| LSA - Bruce Springsteen Tour 2023 | alta | Diseñar desde el key; monocromo con matices; no repetir looks; un foco reservado para una canción; público como fondo. |
| LSA - Bruno Mars Tour 2013 | media | «Kitchen sink» para el bis; elemento que aparece a mitad; negro y oro. Poca luz en detalle. |
| LSA - Bruno Mars Tour 2017 | media | Muchos cues; híbrido timecode/directo; color de época; elementos de una sola canción; secciones. |
| LSA - Carrie Underwood Tour 2016 | media | Todos los focos sobre la artista para concentrar; strobes para dar impulso; temperatura de color constante en el key. |
| LSA - Carrie Underwood Tour 2019 | media | «Reveal and then a hide»; del show grande al ascensor central; bajar la luz cuando salta la pirotecnia. |
| LSA - Carrie Underwood Tour 2022 | baja | Residencia: followspot frente a wash, transiciones entre secciones. El resto es escenografía y Unreal. |
| LSA - Celine Tour 2020 | alta | Separar lo íntimo del espectáculo; entrada en silueta; followspots remotos; tapar agujeros negros. |
| LSA - Chainsmokers Tour 2019 | alta | Arco de paleta; un efecto por emoción; pirotecnia en el drop; «club vibe» con focos en la sala. |
| LSA - Coldplay Music of the Spheres Tour 2022 | media | Biblioteca en timecode para un setlist cambiante; pulseras guardadas; looks que ocurren una vez. |
| LSA - Dave Matthews Tour 2018 | alta | Fases intercambiables; revelado en la canción 5–6; canciones sin programar. |
| LSA - Dave Matthews Tour 2025 | alta | Masters inhibidores para la progresión; key lateral; espacio negativo en pantalla; 4.000 K y CRI alto. |
| LSA - Deadmau5 Tour 2019 | alta | La referencia EDM: sincronía por tema, sin followspots, espacio negativo, los colores de uno en uno. |
| LSA - Depeche Mode Tour 2017 | media | Saturado sin pasteles; color opuesto al contenido; rig asimétrico; la luz como escenografía. |
| LSA - Dierks Bentley Tour 2016 | alta | 12 cues por canción; movimiento en los estribillos; paleta country y vetos. |
| LSA - Dierks Bentley Tour 2018 | alta | Los blancos como paleta; followspot que cambia de color entre canciones; de 10 a 80 cues. |
| LSA - Doja Cat Tour 2024 | alta | Un concepto por canción; no sobreprogramar; barrido de transición; pocos tipos de foco; recipes de MA3. |
| LSA - Drake Tour 2016 | media | El exceso intencionado del hip-hop; sin timecode; revelado de las esferas. Mucho texto sobre tecnología. |
| LSA - Ed Sheeran Mathematics Tour 2022 | alta | 360°: doblar la luz; público iluminado de forma incidental; uplight y corrección del verde; looks de reserva. |
| LSA - Ed Sheeran Tour 2017 | media | Artista solo; escala ajustable; focos escondidos que se revelan; el final como festín. |
| LSA - Elton John Tour 2019 | alta | Blancos que dejan mandar al vídeo; el operador como «timecode humano»; revelado de una línea de luz. |
| LSA - Eric Church Tour 2019 | alta | Página de busking mínima; luz de público; distintos programadores por canción. |
| LSA - Eurovision 2017 production | alta (TV) | 25–300 cues por canción; esqueleto de cues a partir de marcas; no repetir temas entre actos; un operador por capa. |
| LSA - Eurovision 2021 production | media | Base sencilla para que cada acto sea distinto; movimiento de truss para pasar de íntimo a gigante. |
| LSA - Eurovision 2023 production | media | Stings entre actos; capas del rig; pantallas a negro en los planos generales; un programador sólo para el key. |
| LSA - Foo Fighters Tour 2011 | media | Show manual que «crece»; LED al 30–40 %; luz de público. |
| LSA - Foo Fighters Tour 2015 | alta | Progresión de revelados; páginas con varias opciones; pedal «siguiente»; tomar prestada la programación. |
| LSA - Ghost Tour 2026 | alta | Actos con capas del rig; contención que «gana» los grandes momentos; PAR clásico; apertura en blanco. |
| LSA - Grammys 2023 production | media (TV) | Reparto entre programadores; niveles para cámara; variar el key entre actuaciones; 3–4 colores de evento. |
| LSA - Hozier Tour 2019 | alta | Cantautor con poco rig; sin beams; barras como puntuación; uplight; revelado en la canción 7. |
| LSA - Imagine Dragons Tour 2018 | media | Contraste de formas (alto/ancho); efectos por canción; followspots dentro de la pila; confeti en la canción 1. |
| LSA - Jason Aldean Tour 2013 | baja | Key bajo para el sombrero; blinders como textura; el resto es vídeo y logística. |
| LSA - Jonas Brothers Tour 2019 | media | Firma visual por canción; el «circle ballyhoo» cansa; humo «como el procesado del sonido». |
| LSA - Josh Groban Tour 2011 | alta | Nada de «aire muerto» entre canciones; intercambio A/B; lateral para modelar; paletas desfasadas del vídeo. |
| LSA - Josh Groban Tour 2019 | media | Sencillez; efectos como «joyería» en 3 canciones; paleta PAR saturada; balada sin efectos. |
| LSA - Justin Bieber Tour 2013 | media | Tiempos al milímetro (contrapunto); láser con un color por canción; final con 200 piezas de pirotecnia. |
| LSA - Justin Bieber Tour 2022 | media | La luz como extensión del vídeo; ángulos inclinados «menos perfectos»; la comodidad del artista. |
| LSA - Kacey Musgraves Tour 2024 | media | Contención («each element has a purpose»); gradientes lineales; 98 % en timecode. |
| LSA - Katy Perry Tour 2014 | media | Actos temáticos; todo en timecode; seguimiento automático por PSN. |
| LSA - Katy Perry Tour 2018 | alta | «Every statement has to be a grand statement»; dos pinceles; posiciones en XYZ; menos cues a propósito. |
| LSA - Keith Urban Tour 2018 | media | Luz subordinada al vídeo; pausas de IMAG; canción pico con strobes; timecode con huecos para improvisar. |

Lo que no está en estas fuentes: tiempos de fundido concretos, velocidades de EFX, BPM, porcentajes
de intensidad (salvo el LED al 30–40 % y el followspot al 20 %) y nada de bodas ni DJ. Las
reglas para dj-movil y boda son traslados razonados, y van marcados en *Contexto*.

## 3. Ideas para la app

1. **Fases o capas de revelado en el piloto.** Una fase es un conjunto de marcos, funciones y paletas habilitados.
   - Las fases se desbloquean a mano o tras N canciones o minutos. Así se resuelven a la vez el revelado por capas, la rotación de fases, el arco de paleta y los actos.
   - Equivale al «inhibitive master» de las mesas grandes.
   - Fuentes: Dave Matthews 2018 p. 6 y 2025 p. 8; Ghost p. 5–6; Foo Fighters 2015 p. 6. (R-GIRA-01, 07, 20, 51)
2. **Campos nuevos en la regla `auto`.**
   - `maxPerShow` (especiales);
   - `cooldown` en canciones o frases (no repetir);
   - `finaleOnly` (el golpe final);
   - un `dominantGroup`, para que la capa `look` no repita protagonista en dos looks seguidos.
   - Fuentes: Coldplay p. 7; Springsteen 2023 p. 5 y 7; Jonas p. 6; Bruno Mars 2013 p. 6. (R-GIRA-02, 04, 05, 06)
3. **Memoria de sección.** Cuando vuelve un estribillo, el piloto repite el look del estribillo anterior en lugar de sortear otro. Fuente: Dierks Bentley 2016 p. 7. (R-GIRA-10)
4. **Transición automática.** El piloto lanza una función de transición (oscuro + barrido de matriz de un compás, o el «sting» del show) antes de un look nuevo en `section` o `drop`. Fuentes: Doja Cat p. 6; Eurovisión 2023 p. 6; Groban 2011 p. 2. (R-GIRA-09)
5. **Plantilla de consola para busking.** Por canción:
   - un marco solo de looks;
   - un fader de key;
   - de 2 a 4 bumps de color y un bump de strobe;
   - un chase con tap;
   - una acción «siguiente» que se puede mapear a un pedal MIDI.
   - Además, un marco de masters por capa (key, público, looks, acentos, humo) y tres páginas de reserva por energía.
   - Fuentes: Eric Church p. 8; Foo Fighters 2015 p. 6; Bad Bunny p. 9; Springsteen 2012 p. 6. (R-GIRA-37, 38, 40)
6. **Presets de proyecto por género.** Rock, metal y teatral, country (clásico o atmosférico), pop, hip-hop y urbano, EDM, cantautor, TV y gala. Cada uno fija:
   - paleta y colores vetados;
   - densidad de acentos;
   - modo de operación (busking o timecode);
   - si hay followspot;
   - si se permiten beams y gobos.
   - Fuentes: R-GIRA-44…50.
7. **Linter de diseño**, que avisa de:
   - colores vetados;
   - dos colores saturados lejanos en un mismo look (presets rock y country);
   - un look de energía media o alta sin key;
   - key con modelos o temperaturas de color distintos;
   - strobe blanco al 100 % durante más de N compases;
   - grupos que mezclan modelos;
   - el mismo protagonista en dos looks seguidos;
   - todo el rig usado en las primeras N canciones;
   - un followspot que cambia de color dentro de una canción;
   - grupos de posición encendidos a medias sin patrón.
   - Fuentes: R-GIRA-15, 18, 21, 25, 27, 30, 33, 52.
8. **Esqueleto de cues a partir del audio.** El analizador del piloto ya cuenta compases y detecta secciones. Podría exportar un Show o una cue list por canción con un paso por sección, para rellenar. Fuente: Eurovisión 2017 p. 5. (R-GIRA-41)
9. **Posiciones como puntos del escenario.** Usar el plano 3D para que el asistente apunte por coordenadas («al artista en la marca 2», «abanico al público», «todos al centro») y calcule pan y tilt.
   - Recalibración apuntando a 4 marcas del suelo.
   - Katy Perry 2018 actualiza 60 posiciones en 20 minutos así (p. 7–8).
   - Fuentes adicionales: Eric Church p. 6 y Ed Sheeran 2022 p. 6 (seguimiento con cualquier foco). (R-GIRA-14, 30)
10. **Followspot virtual.**
    - Un pad XY sobre el grupo «Spot ‹artista›», con botones de marca.
    - Un botón «todos al artista» que dirige los beams a la marca actual.
    - Su color sólo cambia entre canciones.
    - Fuentes: Aerosmith p. 4; Carrie Underwood 2016 p. 3; Dierks Bentley 2018 p. 5. (R-GIRA-30)
11. **Generador de variantes de matiz.** Duplica una Scene en 2–3 matices vecinos (y en su versión «blancos»), en lugar de copiarla tal cual. Fuentes: Springsteen 2023 p. 5. (R-GIRA-06, 18, 19)
12. **Coordinación entre capas del piloto.** Si la capa `look` lanza una matriz de color X, la capa `color` evita X o pasa a blanco. Fuente: Depeche Mode p. 8. (R-GIRA-24)
13. **Modo cámara.** Limita el grand master, bloquea la temperatura de color de los keys y alterna variantes de key entre actuaciones. Fuente: Grammys p. 4. (R-GIRA-43)
14. **Comprobación de «agujeros negros» en el plano 3D:** zonas visibles del escenario sin ninguna fuente. Fuentes: Céline Dion p. 7; Springsteen 2023 p. 5–6. (R-GIRA-35)
15. **Biblioteca de canciones (o momentos) reordenable.** Cada canción es una Collection autónoma, con etiqueta de energía, acto y especiales, y un setlist que se arrastra y suelta. Fuentes: Foo Fighters 2015 p. 6; Dave Matthews 2018 p. 6; Coldplay p. 7. (R-GIRA-39)

## 4. Contradicciones y gusto

Son los mandos que tienen que ser configurables, no reglas fijas.

- **Busking o timecode.**
  - A mano: Adele 2016, Aerosmith, Drake, Elton John, Bad Bunny, Eric Church, Foo Fighters y Dave Matthews.
  - En timecode: Depeche Mode, Coldplay, Chainsmokers, Kacey Musgraves (98 %), Katy Perry y Backstreet Boys.
  - Keith Urban sale del timecode para improvisar.
  - Mando: modo por canción (`busk`, `timecode` o `auto`). (R-GIRA-36)
- **Cuántos acentos.**
  - Contención: Adele, Doja Cat, Eric Church, Springsteen, Kacey Musgraves y Katy Perry 2018 («simpler is better»).
  - Acentuarlo todo: Billie Eilish («drum rim shots»), Bieber 2013 («to the 1,000th of a second»), Bruno Mars 2017 («lots and lots of cues») y Eurovisión («beat-perfect», hasta 300 cues).
  - Mando: densidad de acentos por proyecto y por canción. (R-GIRA-11)
- **Dónde va el primer gran golpe.**
  - La mayoría lo guarda: Ghost, Ariana Grande, Bruno Mars 2013 y Dave Matthews.
  - Imagine Dragons dispara confeti en la canción 1 «because people don't expect it»; Bieber 2013 «go[es] pretty hard in the beginning».
  - Mando: perfil de arco, creciente o golpe inicial + crecimiento. (R-GIRA-01, 02)
- **Gobos y «luces que parpadean».**
  - AC/DC no los quiere («you wouldn't dare»).
  - Springsteen y Dave Matthews los usan sobre el escenario y sobre el público.
  - Mando: gobos permitidos. (R-GIRA-44)
- **Beams o luz suave.**
  - Hozier sin beams; Groban 2011 «100 % soft-edge»; Dierks Bentley no se atreve con un rig 100 % beam.
  - Aldean ama el «pencil look»; Imagine Dragons y Coldplay basan mucho en beams.
  - Mando: proporción de beams. (R-GIRA-50)
- **Monocromo o multicolor.**
  - Monocromo: AC/DC y Springsteen.
  - Multicolor: Bruno Mars 2017 mezcla primarios («something I wouldn't necessarily do»), Drake «overkill», Bad Bunny «drastic».
  - Mando: colores simultáneos por look. (R-GIRA-18)
- **Magenta y rosa.**
  - Vetados por Dierks Bentley, Blake Shelton y Groban 2011.
  - Groban 2019, con el mismo artista y otro diseñador, usa «really pure magenta».
  - El veto es gusto del diseñador o del artista, no ley del género. Mando: lista de vetos. (R-GIRA-21)
- **Luz frente a vídeo o LED.**
  - Complementar o desfasar: Depeche Mode, Groban 2011 («you lose the depth»).
  - Subordinarse: Bieber 2022 («an extension of the video»), Keith Urban («subservient»).
  - Ganarle en brillo: Katy Perry 2018 («lit extremely brightly on purpose»).
  - Retirar el LED: Foo Fighters al 30–40 %, Elton John en blanco.
  - Mando: modo de convivencia. (R-GIRA-24)
- **Enseñar el rig o esconderlo.**
  - Esconderlo: Bennett, en Bruno Mars 2013 («I hate seeing lighting gear»); Elton John; Ed Sheeran 2017, que esconde el 30–40 % de cada foco.
  - Enseñarlo: Ravitz cuelga fuentes visibles; Bruno Mars 2017 y Katy Perry 2018 hacen del rig la declaración.
  - Mando: si los focos parados quedan apagados y fuera de vista.
- **Variedad de focos.**
  - Pocos tipos: Doja Cat, Ariana Grande, Elton John, Katy Perry y Groban 2019.
  - Pods mezclados con roles: Carrie Underwood 2019.
  - Mando: sólo un aviso, no una regla. (R-GIRA-33)
- **Simetría.**
  - Asimetría deliberada: Depeche Mode y Groban 2011.
  - Filas idénticas: Katy Perry 2018; cuadrantes idénticos: Blake Shelton.
  - Mando: plantilla de grupos simétrica o libre.
- **Ángulo y tipo de key.**
  - Plano de TV contra lateral con sombra (Adele 2016).
  - Inclinado y «menos perfecto», por comodidad del artista (Bieber 2022), contra bajo para el sombrero (Aldean).
  - Followspot como key: Whitehouse lo prefiere; a la banda de Dave Matthews no le gustan; en EDM no se usan.
  - Mando: estilo de key por proyecto. (R-GIRA-26, 30)
- **Humo.**
  - Springsteen se precia de no depender de él y usa muy poco.
  - Jonas: «to light what processing is to sound». Billie Eilish, Kacey Musgraves y Ghost usan mucho.
  - Mando: nivel de humo por preset.
- **Strobe.**
  - A Deadmau5 le parece feo el strobe blanco siempre encendido.
  - Eric Church y Carrie Underwood lo usan en modo «aggressive»; Keith Urban, «a ton of strobes» en la canción pico.
  - Mando: intensidad, duración y modo agresivo. (R-GIRA-15)
- **Píxel visible.**
  - Groban 2011 lo detesta; Jonas no hace pixel-mapping.
  - Kacey Musgraves y Deadmau5 hacen del píxel el protagonista.
  - Mando: modo barra o matriz. (R-GIRA-17)
- **Toning de truss.**
  - Dierks Bentley usa SixPar como «truss toners» y Springsteen tiñe escenografía y truss.
  - Groban 2011: «I generally don't tone trusses».
  - Mando: sí/no.
- **Continuidad o reinvención.**
  - Springsteen depura el mismo sistema gira tras gira; Dierks Bentley no cambia de colores en 6–7 años.
  - Backstreet Boys busca «a unique identity» en cada gira.
  - Para OrchidLights, esto es la diferencia entre un preset fijo del cliente y uno que cambia por evento.
- **Quién decide el color.**
  - El diseñador, en la mayoría de los casos.
  - La artista, en Ariana Grande: «not what I would normally do».
  - El asistente debería preguntar antes de aplicar un preset de paleta.
