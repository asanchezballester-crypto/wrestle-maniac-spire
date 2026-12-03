# Wrestle Maniac · Spire — Briefing para asistente de arte y prompts

> Documento pensado para pegarlo en ChatGPT (u otra IA) como contexto. Explica el juego, su tono, su dirección artística actual y qué piezas de arte necesitamos, para que me ayudes a **escribir prompts de generación de imágenes** y a **definir el arte**.

---

## 1. Qué es el juego (en una frase)

Un **roguelike de construcción de mazos** (deckbuilder por turnos, del estilo de *Slay the Spire* en mecánicas) ambientado en la **lucha libre profesional**: eliges un luchador, recorres una gira de 3 actos por un mapa ramificado, ganas combates jugando cartas y mejoras tu mazo con cartas y reliquias. El juego está en **español** y corre en el navegador (HTML/CSS/JS sin motor; los gráficos son SVG y CSS).

**Importante:** el juego es original. No debe copiar personajes, logotipos, nombres ni estética reconocible de juegos o empresas reales (WWE, AAA, Slay the Spire, WrestleQuest…). Inspiración de género sí; copia no.

## 2. Tono

- Espectáculo, exageración, humor y drama de la lucha libre: el público, el árbitro, las trampas del villano, la remontada heroica, la cuenta de tres.
- Colorido, enérgico y "de cartel": se tiene que sentir como un **evento**, no como un juego flash ni como una app.
- Apto para todos los públicos: golpes cómicos y teatrales, sin sangre realista.

## 3. Cómo se juega (lo necesario para entender el arte)

- **Combate por turnos.** Tienes energía y una mano de cartas. Las cartas meten **STUN** (aturdimiento) en el mazo del rival, suben tu **Heat** (el favor del público, se gasta en acciones especiales) y te protegen con **Guardia**.
- **El rival** muestra su **intención** (atacar, defender, prepararse) en un bocadillo y acumula **Momentum**; si lo llena, intenta cubrirte.
- **Se gana por cobertura (pin):** cuando cubres al rival, el **árbitro cuenta ONE… TWO… THREE…** y se revelan cartas de su mazo: si sale una carta de **Escape** (Kick Out, Rope Break) se libra. Lo mismo te pasa a ti. Es el momento cumbre del juego: escena a pantalla completa con el árbitro golpeando la lona.
- **Decisiones dramáticas en la cuenta:** "¡Sujétale la pierna!" (pagas Heat para anular su escape) o "¡Último aliento!" (pagas Heat para robar otra carta y salir a la de 2,9).
- **Vender el golpe / Remontada:** recibir golpes llena un contador de *Remontada* que, al dispararse, te da energía, cartas y Heat (el clásico "hulk-up").
- **La gira:** mapa con nodos — Combate 🥊, Élite 💀, Campeón 👑, Evento ❔, Tienda 🛒, Entrenamiento 🏋️, Médico 🩺, Descanso 🛏️.
  - Acto 1: *Circuito Regional* · Acto 2: *Liga Nacional* · Acto 3: *Campeonato Mundial*.

## 4. Dirección artística actual: «póster de lucha»

Tras probar pixel art (descartado), figuras de juguete (descartado, "parecía un juego flash") y otras pruebas, el estilo elegido es el de un **cartel impreso de lucha libre vintage / cómic**:

- **Papel crema** de fondo con **rayos** radiales y **trama de puntos** (halftone / Ben-Day dots).
- **Tinta negra gruesa** en todos los contornos; **sombras duras** desplazadas (sin difuminado).
- **Colores planos** de imprenta, pocos y saturados, con sombra en trama de puntos y un brillo plano.
- Paneles y botones como **recortes de papel** ligeramente torcidos, con sombra sólida negra.
- Tipografía: **Bowlby One SC** (títulos, nombres, rótulos estampados) y **Oswald** (texto). Bangers en algún detalle.
- **Animación "a golpes"** (pocos fotogramas, como viñetas que se alternan), no suave.
- Ring: lona **azul** con trama, faldón **rojo**, cuerdas con tinta gruesa, postes.

### Paleta

| Uso | Color |
|---|---|
| Tinta | `#151012` |
| Papel | `#f3e4c4` |
| Papel claro | `#fffaf0` |
| Rojo | `#d7263d` |
| Azul | `#1b4fbf` |
| Amarillo | `#f2c12e` |
| Naranja | `#e8781e` |
| Morado | `#7b2cbf` |
| Gris texto | `#6b5d4f` |

### Figuras

Los luchadores son figuras de cuerpo entero dibujadas con formas simples (estilo cartel/cómic), proporciones heroicas, cabeza grande expresiva. Cada uno tiene una **pose según su estilo**:

| Estilo / arquetipo | Pose |
|---|---|
| Striker | Guardia de boxeo |
| Powerhouse / Monstruo / Resistencia | Doble bíceps |
| High Flyer / Trío / Sigilo | Agachado, a punto de saltar |
| Técnico / Militar | Postura de lucha olímpica |
| Heel / Campeón | Brazos cruzados, arrogante |
| Hardcore / Brawler / Tag Team | Pose de matón, puño en alto |

Expresiones: apretando los dientes, rugiendo, sonrisa chulesca, concentrado, sonrisa de lado.

> Nota: la pose con un brazo detrás de la espalda **no gustó**. Evitarla.

## 5. Personajes jugables

| Luchador | Apodo | Estilo | Mecánica | Aspecto (colores) |
|---|---|---|---|---|
| **Kid Maniac** | El Torbellino | Striker | *Cadena*: encadena golpes y remata | Piel clara-morena, pelo negro de punta, mallas **rojas** con detalles **amarillos**, botas blancas, complexión media. Héroe joven y eléctrico. |
| **Titán Ortega** | La Prensa Hidráulica | Powerhouse | *Presa*: agarra y estampa | Piel morena, pelo corto negro y **barba**, mallas **azul marino** con **rojo**, enorme. Fuerza bruta noble. |
| **Ícaro Ruiz** | El Ángel Caído | High Flyer | *Impulso*: sube al poste y vuela | **Máscara** azul con detalles amarillos (luchador enmascarado), mallas **azules**, botas **amarillas**, delgado y ágil. |
| **Duque Malatesta** | El Sinvergüenza | Heel | *Trampa*: hace trampas sin que le pille el árbitro | Piel clara, pelo engominado, **barba**, mallas **moradas** con **dorado**, **capa** morada oscura. Villano teatral y tramposo. |

## 6. Rivales

**Acto 1 – Circuito Regional**
- **Brutus Malone** "The Wall" — powerhouse calvo con barba, mallas verde azulado.
- **Pixel Vega** "El Cometa" — enmascarado volador, morado y turquesa.
- **El Profesor** "Doctor en Llaves" — técnico veterano canoso con barba, azul marino.
- **Hermanos Martillo** (Rojo y Azul) — pareja de pelo de punta, uno rojo y otro azul.
- **Lady Venom** "La Serpiente" — técnica, verde, niebla venenosa.
- **Rocco «El Toro»** — brawler con cresta y barba, rojo y naranja, embiste.
- **Butcher Bones** "Sin Dolor" (élite) — hardcore con cresta, cicatrices, silla y mesa.
- **Sargento Hierro** "El Instructor" (élite) — militar, verde oliva.
- **Los Reyes del Ring** (Rey de Oro y Rey de Plata, élite) — pareja dorada/plateada, corona.
- **Count Vincent Vile** "El Conde" (jefe) — heel vampírico con capa morada y mánager.
- **Goliat** "La Bestia" (jefe alternativo) — monstruo calvo, cicatrices, negro y rojo.

**Acto 2 – Liga Nacional** (repite rivales del acto 1 y añade)
- **Los Enmascarados** (Máscara Roja, Azul y Dorada) — trío pequeño y rapidísimo.
- **Doctor Dolor** "El Cirujano" — heel de bata blanca, bisturí y anestesia.
- **Magnus Kraus** "El Káiser" (jefe) — técnico rubio, negro y rojo, capa negra, suplex alemán.

**Acto 3 – Campeonato Mundial** (añade)
- **Kenji Sombra** "El Ninja" — enmascarado negro con rojo, humo y shuriken.
- **Big Mama Jones** "La Matriarca" — powerhouse, fucsia y rosa.
- **Iron Mike Steel** "El Hombre de Hierro" — resistencia, gris acero, barba.
- **La Parca** "La Muerte del Ring" (élite) — hardcore, máscara de calavera blanca, capa negra, guadaña.
- **Los Mercenarios** (Lobo y Cuervo, élite) — pareja militar/oscura.
- **Rex Royale** "El Campeón Mundial" (jefe final) — rubio, mallas doradas, capa roja, cinturón de campeón.

Además: **el árbitro** (camisa a rayas blancas y negras), presente en cada cuenta.

## 7. Cartas

- Formato vertical, como **tarjeta impresa**: marco de tinta, nombre arriba, coste en círculo, ilustración en la mitad superior sobre el **color de su tipo con trama**, texto abajo.
- **Ahora mismo la ilustración de cada carta es un emoji** (👊, 🛡️, ⤴️…) → **es la mayor necesidad de arte.**
- Tipos y su color:

| Tipo | Color | Tipo | Color |
|---|---|---|---|
| Golpe | `#e63946` | Aéreo | `#0096c7` |
| Remate | `#f77f00` | Técnica | `#e9c46a` |
| Agarre | `#a1887f` | Defensa | `#4895ef` |
| Trampa | `#7209b7` | Cobertura | `#2ec4b6` |
| Slam | `#d00000` | Finisher | `#ffd60a` |
| Subida | `#48cae4` | Escape | `#00f5d4` |
| Estilo (poder permanente) | `#b5179e` | Estado (STUN, Lesión) | `#6c757d` |

- Ejemplos de cartas: Jab, Guardia, Uppercut, Irish Whip, Hook the Leg, Kick Out, Rope Break, Superkick, Small Package, Discus Punch, Tornado DDT, Headlock, Body Slam, Bear Hug, Suplex, Powerbomb, German Suplex, Gorilla Press, Torture Rack, Al Poste, Springboard, Moonsault, Hurricanrana, Plancha Suicida, Shooting Star Press, Phoenix Splash, Dedo al Ojo, Distraer al Árbitro, Pies en las Cuerdas, Puño Americano, Golpe Bajo, Sillazo, Sobornar al Árbitro, Lesión Fingida, Cinturonazo, Exagerar el Golpe, Hulk-Up, Cuenta Lenta, Ni Me Ha Dolido, STUN, Lesión. (≈95 cartas en total.)

## 8. Reliquias y objetos

Iconos pequeños (en círculo amarillo con borde de tinta). Ejemplos: Batido de Proteínas, Rodilleras, Cinturón de Campeón, Bebida Energética, Mánager Gritón, Vendas de Boxeo, Pañuelo de la Suerte, Protector de Esquina, Pancarta del Público, Vídeo del Rival, Sales Aromáticas, Mandíbula de Hierro, Dedo de Espuma, Bolsa de Hielo, Contrato por el Título, Silbato Roto, Cinturón Hardcore, Megáfono.

## 9. Pantallas existentes

1. **Menú principal:** logo "WRESTLE MANIAC · SPIRE" estampado, cartel con los luchadores, selección de personaje y "rivales".
2. **Mapa de la gira:** tablero impreso en papel con fichas redondas por nodo; el jefe es una ficha grande.
3. **Combate:** fondo de papel con rayos, ring en el centro, tu luchador a la izquierda, rivales a la derecha con bocadillo de intención, barras de Heat (rayas rojas) y Momentum (rayas azules), mano de cartas abajo.
4. **Cuenta (pin):** pantalla completa, "¡COBERTURA!", el atacante sobre el defensor, el árbitro, tres huecos ONE/TWO/THREE donde se revelan cartas, palabras grandes estampadas ("¡KICK OUT!", "¡PINFALL!", "¡SUJETA LA PIERNA!").
5. **Recompensas, tienda, eventos, entrenamiento, médico, descanso:** paneles de papel.
6. **Pantalla final:** victoria con cinturón o derrota.

## 10. Restricciones técnicas para el arte

- El juego es web: el arte final será **PNG con transparencia** o **SVG**. Preferible **fondo transparente** para figuras, cartas e iconos.
- Tamaños orientativos: ilustración de carta 1:1 o 4:3 (≈512 px), figura de luchador vertical 2:3 (≈768×1152), icono de reliquia 1:1 (≈256 px), fondos 16:9 (≈1920×1080).
- **Coherencia** por encima de todo: misma línea, misma paleta, misma trama de puntos en todas las piezas. Sin degradados suaves ni render 3D ni fotorrealismo.
- Nada de texto dentro de las imágenes (los nombres los pone el juego), salvo el logo.

## 11. Qué necesito de ti (ChatGPT)

1. **Una plantilla de prompt maestro** de estilo (el "style lock") que pueda reutilizar en todas las imágenes para que salgan coherentes.
2. **Prompts concretos** para:
   - Los 4 luchadores jugables (pose de su estilo, cuerpo entero, fondo transparente).
   - Los rivales y jefes.
   - Las ilustraciones de cartas (empezando por las básicas: Jab, Guardia, Uppercut, Irish Whip, Hook the Leg, Kick Out, Rope Break, Headlock, Body Slam, Al Poste, Springboard, Dedo al Ojo, Distraer al Árbitro, STUN).
   - Iconos de reliquias.
   - Fondos de cada acto (local de pueblo → pabellón nacional → estadio mundial).
   - El logo del juego.
3. **Propuestas de mejora artística** dentro del estilo póster (ideas para la pantalla de la cuenta, el mapa, el menú).
4. Sugerencias de **negative prompts** (lo que hay que evitar: 3D, fotorrealismo, degradados, texto ilegible, marcas reales, brazo detrás de la espalda…).

Responde en español.
