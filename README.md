# WRESTLE MANIAC · Spire

Deckbuilder roguelike de wrestling **inspirado en Slay the Spire**, con identidad propia gracias a la **cobertura (PIN)** y a los **tipos de combo de cada luchador**. Ver [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) para los pilares de diseño.

El proyecto anterior (duelo simétrico, «demasiado juego de lucha») está en `C:\Users\foxky\Wrestle Maniac`, en stand-by.

## Cómo jugar

Requisito: Node.js 20 o superior. Sin dependencias.

```bash
npm start              # http://localhost:5180
npm test               # pruebas de reglas (124)
npm run simulate       # combates del jugador automático contra cada encuentro (--char=titan, --test-deck)
npm run simulate:run   # giras completas del jugador automático (--char=titan)
node tools/simulateAct.js --act=3 --row=3 --char=duque --test-deck   # encuentros de un acto con su escalado real
```

Menú con aspecto de juego: **pantalla de título** (Continuar gira, Nueva gira, Exhibición, Compendio, Cómo se juega; sonido y consejos en la esquina) → **elección de luchador** al estilo de los juegos de lucha (combo, pasiva, complejidad, nivel de campeonato o mazo) → en exhibición, **elección de rival** por actos con panel «VS». Todo se maneja también con teclado: flechas, Enter, Tab (acto) y Esc (volver). El «mazo de pruebas» trae muchas cartas de combo para experimentar sin pasar por la progresión.

Atajos: `1`–`9` juegan cartas (y eligen rival al apuntar), `E` termina el turno, `Esc` cancela. Con varios rivales: clic en la carta y luego en el rival.

URL de depuración (`&char=kid_maniac|titan|icaro|duque`): `?enc=brutus|pixel|profesor|hermanos|venom|rocco|mascaras|dr_dolor|butcher|sargento|reyes|vile|goliat|kaiser|sombra|big_mama|iron_mike|la_parca|mercenarios|rex`, `?run`, `&char=titan|icaro`, `&deck=test`, `&seed=42`, `&speed=0.5`. En la consola: `__combat` (estado) y `__view.render()`; en la gira, `__run` y `__runView.show()`.

## Qué hay

### Combate (asimétrico, estilo Spire)
- **Rivales por patrones** que anuncian su intención sobre la cabeza (ataque con su STUN, guardia, preparación, recuperación, cobertura).
- **STUN = daño**: entra en tu mazo como cartas muertas. La **Guardia** lo bloquea y se pierde al empezar tu turno.
- **Pila de resistencia** de cada rival (🛟 escapes + 💫 STUN) y **% de cubrir** a la vista. Tu cobertura revela 3 cartas al azar: sin escape, rival eliminado. Si escapa, gana Momentum.
- **Momentum**: cuando se le llena a un rival, anuncia una **COBERTURA** para su turno. La cuenta roba de **tu** mazo (tu 🛟 muestra el riesgo). Si le bajas el Momentum antes, falla.
- **Heat** solo tuyo: requisito de coberturas y finishers, comprobado **antes** de jugar la carta. Nunca se reinicia solo.
- **Agotar**: algunos finishers quitan escapes de la pila del rival para siempre.
- **Varios rivales** (Hermanos Martillo): eliges objetivo, hay que cubrirlos a todos.
- **Estilos**: cartas de poder que duran todo el combate.

### Luchadores y sus combos
| Luchador | Estilo | Combo | Cómo se juega |
|---|---|---|---|
| **Kid Maniac** | Striker | **Cadena** | Cada Golpe suma Cadena; los Remates escalan con ella y la consumen; cualquier carta que no sea Golpe ni Fluida la rompe. Ráfagas dentro del turno: el orden importa. |
| **Titán Ortega** | Powerhouse | **Presa** | Los Agarres acumulan Presa en el rival (dura entre turnos, baja 1 cuando se zafa); los Slams meten STUN extra por cada punto y la consumen entera. Acumular varios turnos y estallar. |
| **Duque Malatesta** | Heel | **Trampa** | Sus Trampas (Dedo al Ojo, Puño Americano, Sillazo, Pies en las Cuerdas…) son baratas y potentes, pero suben la **Sospecha** 👁️ del árbitro. Baja 2 al final de cada turno; si llega a 10, **te pilla**: 3 STUN y −1 de energía el turno siguiente. Distraer al árbitro da margen y algunas cartas escalan con la Sospecha. Su pasiva Pico de Oro le libra la primera vez. |
| **Ícaro Ruiz** | High Flyer | **Impulso** | Las Subidas te dan Altura (máx. 3, dura entre turnos); los Aéreos escalan con ella y la consumen. Mientras estás arriba estás **expuesto**: cada ataque rival te mete +1 STUN. Riesgo y recompensa. |

### Rivales
| Tipo | Rival | Rasgo |
|---|---|---|
| Normal | Brutus Malone | Cuesta +10 Heat cubrirle |
| Normal | Pixel Vega | Rápido y frágil |
| Normal | El Profesor | Contrallaves que revierten tus golpes y agarres |
| Normal | Hermanos Martillo | Pareja que se anima mutuamente |
| Normal | Lady Venom | Te deja Dolorido y Mareado |
| Normal | Rocco «El Toro» | Embestida rompible; te deja Abierto |
| Élite | Butcher Bones | El STUN le da Momentum |
| Élite | Sargento Hierro | Guardia cada turno, te deja Abierto, ráfaga rompible |
| Élite | Los Reyes del Ring | Pareja de campeones con Doble Impacto rompible |
| Jefe | Count Vincent Vile | Te roba Heat; el árbitro anula tu primera cobertura |
| Jefe | Goliat | Furia creciente y Aplastamiento rompible |
| Normal (acto 2) | Los Enmascarados | Trío: hay que cubrir a los tres; Triple Plancha rompible |
| Normal (acto 2) | Doctor Dolor | Te deja Dolorido, Abierto y Mareado, y se cura el STUN |
| Jefe (acto 2) | Magnus «El Káiser» Kraus | Contrallave, te deja Dolorido, llave rompible; **Voluntad de Hierro**: la primera vez que escapa se quita 3 STUN y gana Guardia |
| Normal (acto 3) | Kenji Sombra | Te marea; se protege con humo; Golpe de las Sombras rompible |
| Normal (acto 3) | Big Mama Jones | Cuesta +10 Heat cubrirla; cada vez pega más fuerte; te deja Abierto |
| Normal (acto 3) | Iron Mike Steel | **Hombre de Hierro**: se quita 1 STUN al empezar cada turno |
| Élite (acto 3) | La Parca | **Silencio Sepulcral**: si tienes más de 25 Heat, pierdes 5 cada turno; Tumba rompible |
| Élite (acto 3) | Los Mercenarios | Pareja agresiva pero frágil (un escape cada uno) |
| Jefe final | Rex Royale | Campeón Mundial: contrallave, te roba Heat, golpe rompible y un Segundo Aire |

La gira tiene **tres actos**: el **Circuito Regional** (jefe: Vile o Goliat), la **Liga Nacional** (jefe: el Káiser) y el **Campeonato Mundial** (jefe final: Rex Royale). Al ganar al jefe de un acto recibes oro, reliquia y carta, te curan las Lesiones y viajas a un mapa nuevo con rivales más duros (rangos Estrella y Leyenda en el acto 2; Leyenda e Ídolo en el 3). El jefe de cada acto se ve en el mapa desde el principio.

### Vender el golpe, Remontada y «a la de tres» (nuevo)
Dos mecánicas para que recibir daño no deje manos muertas y para que la cuenta sea una decisión, no una tirada:
- **Vender el golpe:** las cartas STUN se pueden jugar por 1 de energía. Dan +8 Heat, no rompen la Cadena y se van del combate (también dejan de contar para las Lesiones). Duque, como buen heel, no vende: se queja al árbitro (+3 Heat y −2 Sospecha).
- **🔥 Remontada:** cada STUN vendido suma un punto. Al tercero, el público te lleva en volandas al momento: +2 energía, robas 2 y +15 Heat.
- **Sujetar la pierna:** si el rival saca un escape en la **tercera** carta de tu cobertura, puedes pagar 25 Heat para descartarlo y revelar otra carta.
- **Último aliento:** si te cuentan tres sin escape, puedes pagar 30 Heat para robar una carta más; si es un escape, sales a la de 2,9.
- Una sujeción y un último aliento por cuenta. El Heat pasa a ser también tu seguro para las cuentas.
- `node tools/simulateRun.js` acepta `--no-sell` y `--no-decide` para medir cada mecánica por separado.

**Piezas para construir alrededor (para todos los luchadores):** cartas Exagerar el Golpe (0: añade 1 STUN a tu mano y +5 Heat), Hulk-Up (+1 Remontada, Guardia 3), Cuenta Lenta (estilo: sujetar y último aliento cuestan 10 Heat menos) y Ni Me Ha Dolido (estilo raro: cada STUN que vendes mete 2 STUN al rival con más Momentum). Reliquias: 📯 Silbato Roto (puedes sujetar a la de dos), 🩸 Cinturón Hardcore (+2 Heat por cada STUN que recibes) y 📣 Megáfono (la Remontada salta con un STUN menos).

### Coberturas de combo y cartas nuevas
Cada luchador tiene una **cobertura rara que cobra su combo** antes de la cuenta (45 Heat, 35 mejorada): el combo y la cobertura dejan de competir y se alimentan.

| Luchador | Común | Poco común | Rara |
|---|---|---|---|
| Kid Maniac | **Amago** (0: Golpe que solo da Guardia 1; gasta contrallaves sin perder Cadena) | **Puñetazo K.O.** (Remate; con Cadena 4+ agota un escape) | **Combo y Cuenta** (1 STUN por Cadena y cobertura) |
| Titán Ortega | **Waist Lock** (+1 Presa, Guardia 3) | **Torture Rack** (1 STUN + 1 por Presa, +2 Presa; no la consume) | **Powerslam y Cuenta** (1 STUN por Presa y cobertura) |
| Ícaro Ruiz | **Dropkick desde el Poste** (Aéreo, −10 Momentum) | **Rueda Lateral** (+1 Altura con Guardia 3) | **Moonsault y Cuenta** (1 STUN por Altura y cobertura; no consume la Altura) |
| Duque Malatesta | **Arañazo en la Espalda** (0: 1 STUN, roba 1, +1 Sospecha) | **Lesión Fingida** (Guardia 3, −15 Momentum) | **Cinturonazo** (5 STUN, +10 Heat, +6 Sospecha) |

Reliquias nuevas: **☝️ Dedo de Espuma** (+20 Heat al escapar de una cobertura), **🧊 Bolsa de Hielo** (si tienes 5+ STUN, quitas 1 al empezar cada turno) y **📜 Contrato por el Título** (rara: coberturas −10 Heat).

### Estados y cargas
- Algunos rivales te aplican estados: **🤕 Dolorido** (tus efectos de STUN meten 1 menos), **😵‍💫 Mareado** (robas 1 carta menos) y **🎯 Abierto** (cada ataque rival mete +1 STUN).
- **Cargas rompibles 🛑**: ciertos ataques fuertes se cancelan si le metes al rival ese STUN durante tu turno. Premia los combos.
- **Furia**: Goliat mete +1 STUN por ataque cada 3 turnos suyos.

### Consejos (nuevo)
- **💡 Consejos contextuales**: cada concepto (intenciones, pila de resistencia, Heat, STUN, Cadena/Presa/Altura, coberturas, cargas rompibles, estados, contrallaves, varios rivales, objetos) se explica la primera vez que aparece en un combate. Uno a la vez, sin pausar la partida. Desde el menú se pueden desactivar o reiniciar (↺).

### Niveles de campeonato y Compendio
- **Niveles 0–5** (como la Ascensión de Spire), acumulativos: rivales que necesitan menos Momentum, élites con un escape más, empezar con una Lesión, jefes más duros, menos oro y tienda más cara. Ganar una gira en tu nivel más alto con un luchador desbloquea el siguiente para él. Se elige en el menú, bajo «Nueva gira». El progreso se guarda en el navegador.
- **📖 Compendio** en el menú: todas las cartas de cada luchador, cada rival con sus movimientos y patrón, reliquias, estilos, objetos y niveles.
- URL: `?run&level=3` empieza una gira en ese nivel.

### Objetos de esquina
Objetos de un solo uso que te pasa tu mánager (al estilo de las pociones de Spire). Tienes **3 huecos**; se usan en tu turno sin gastar energía (botones junto al orbe de energía). Caen tras ganar (40 % en normales, siempre en élites y jefes) y se venden en la tienda. Desde la barra de la gira puedes tirar uno para hacer sitio.

| Objeto | Efecto |
|---|---|
| 🪑 Silla de Acero | 4 STUN a un rival, ignorando su Guardia |
| 💧 Agua del Mánager | Quita 3 STUN de tu mazo |
| 🥫 Lata Energética | +2 de energía |
| 🧻 Toalla Mojada | Guardia 6 |
| 🎤 Micro del Público | +25 Heat |
| 📼 Cinta de Vídeo | Roba 3 |
| 📢 Grito del Mánager | Rival −30 Momentum (corta una cobertura anunciada) |
| 🪢 Cuerda Engrasada | Un Kick Out a tu mano y otro a tu mazo |

### Gira
Mapa por filas con combates, élites, eventos, tienda, entrenamiento (mejoras «+»), médico, descanso y jefe. Recompensas del pool de cada luchador, 15 reliquias, 10 eventos, **guardado automático** (botón «Continuar gira» en el menú; si cierras a mitad de combate, ese combate empieza de nuevo), **Lesiones** (si acabas un combate con 5+ STUN, te llevas una carta muerta permanente) y **una sola derrota termina la gira**. Los rivales tienen rango por fila (**Novato → Profesional → Estrella**): menos escapes y más margen de Momentum al principio.

## Estilo gráfico

Estética de **póster de lucha de los 80-90**: tinta gruesa, trama de puntos, papel crema y paleta de imprenta (rojo, azul, mostaza), con las fuentes Bowlby One SC y Oswald. Las figuras se dibujan en `src/ui/poster.js` a partir de articulaciones y cada luchador adopta una pose según su estilo o arquetipo: guardia de boxeador, doble bíceps, agachado para saltar, brazos cruzados (heels), posición de lucha y matón. Las hojas de estilo del tema son `styles/poster-menu.css`, `poster-game.css` y `poster-run.css`. Las pruebas de concepto de estilo están en `concepts/` (servidas en /concepts/estilos.html y /concepts/poster.html).

**Arte definitivo.** Las ilustraciones finales siguen [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md) y se registran en [docs/ASSET_CATALOG.md](docs/ASSET_CATALOG.md). Para meter una: `node tools/cutout.cjs <imagen> assets/wrestlers/<id>.png`, abre http://localhost:5182/ (quita el fondo blanco y guarda el PNG) y añade el ID al mapa `ART` de `src/ui/figures.js` con el recuadro de la cabeza para el retrato. Quien no tenga imagen sigue usando su figura SVG.

## Arquitectura

```
src/data/      cartas, rivales y encuentros, luchadores, modificadores (estilos, pasivas, reliquias), gira, eventos, textos
src/engine/    combat.js (motor y eventos), pin.js (coberturas y probabilidades), deck.js, rng.js
src/ai/        patterns.js: intenciones por patrón de los rivales
src/run/       run.js (estado JSON de la gira), map.js, random.js
src/ui/        menú, combate, cobertura animada, gira, cartas, ilustraciones SVG, sonido
tools/         bot.js (jugador automático) y simuladores
```

Reutilizado del proyecto anterior: servidor, ilustraciones SVG, sonido sintetizado, animaciones, mapa y lógica de la gira (adaptada).

## Equilibrio (simulado, jugador automático sencillo)

Exhibición con el mazo inicial (victorias del bot):

| Rival | Kid Maniac | Titán | Ícaro |
|---|---:|---:|---:|
| Brutus | 51 % | 55 % | 54 % |
| Pixel | 63 % | 67 % | 71 % |
| El Profesor | 36 % | 36 % | 55 % |
| Hermanos | 28 % | 23 % | 49 % |
| Butcher (élite) | 35 % | 45 % | 38 % |
| Vile (jefe) | 18 % | ~20 % | 15 % |

Combates de 6–10 turnos y 1–2 coberturas. Ícaro sale algo más fuerte contra los Hermanos (su Plancha golpea a todos).

Giras completas: el bot gana el **6–8 %** (coge siempre la primera carta y no elige ruta). Una persona debería ganar bastante más; hay que probarlo jugando.

## Decisiones provisionales y pendientes

- **Con las piezas de sinergia** el bot gana Kid 10 %, Titán 12 %, Ícaro 14 % y Duque 32 %.
- **Equilibrio tras «vender» y «a la de tres» (bot, 300 giras):** Kid 4 %, Titán 7 %, Ícaro 9 % y Duque 27 % de giras ganadas; llegan al acto 2 entre el 48 % y el 68 %. Antes era un 0–5 % de victorias. Sin límites, sujetar la pierna hacía casi seguras todas las coberturas (hasta un 76 % de victorias), por eso solo se puede a la de tres y una vez por cuenta. Duque sigue siendo el más fácil para el bot; hay que confirmarlo jugando.
- Duque empieza con dos Dedos al Ojo y tres Jabs (antes tres y dos).

- Tras escapar de su cobertura, el rival conserva el 30 % de su Momentum; tras escapar de la tuya, gana +25.
- El Profesor revierte también agarres (castiga a Titán).
- Las élites nuevas y Goliat salen duros para el bot con el mazo inicial (10–12 %); en la gira aparecen suavizadas y llegas con mejor mazo.
- Giras simuladas con un bot sencillo (ya usa objetos): llega al acto 2 el 12–15 % de las veces y gana el 1–2 %. Es una estimación muy pesimista (el bot juega mal los combates); el equilibrio real hay que ajustarlo jugando.
- Cartas nuevas en esta ronda: Uno-Dos, Contragolpe, Combo para la Galería y Tormenta de Puños (Kid); Spinebuster, Iron Claw y Sleeper Hold (Titán); Salto Mortal, Crossbody y 450 Splash (Ícaro).
- **Acto 3 (nuevo)**: con el mazo de pruebas el bot gana a los rivales normales del acto 3 un 6–84 %, a las élites un 1–63 % y a Rex un 10–37 % según luchador; es un escalón por encima del acto 2. Kid Maniac es el que más sufre (Iron Mike, Los Mercenarios). En giras completas el bot casi nunca llega al acto 3 (0–5 %), así que esa parte hay que probarla jugando.
- Silencio Sepulcral solo enfría el Heat por encima de 25: así castiga los finishers caros sin dejar a Duque (coberturas baratas) sin poder cubrir.
- Falta: arte definitivo, más cartas por luchador y equilibrio a mano.
- Las giras simuladas las gana el bot el 6–9 % según luchador: es un bot muy simple, pero conviene comprobar a mano que la gira no es demasiado dura.
