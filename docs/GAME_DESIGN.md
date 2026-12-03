# WRESTLE MANIAC — Diseño v2 («Spire»)

Deckbuilder roguelike de wrestling **inspirado en Slay the Spire**, con identidad propia gracias a la **cobertura (PIN)** y a los **tipos de combo de cada luchador**. El proyecto anterior (Wrestle Maniac, duelo simétrico) queda en stand-by.

## Pilares

1. **Combate asimétrico.** Tú construyes mazo, combos y Heat. Los rivales actúan por **patrones** y **anuncian su intención** (como en StS).
2. **STUN = daño.** Los ataques rivales meten cartas STUN reales en tu mazo. Tu **Guardia** las bloquea. Tu mazo es tu «vida»: cuanto más STUN, menos escapes en una cuenta.
3. **No matas: cubres.** Cada rival tiene una **pila de resistencia** visible (sus cartas de escape). Tus golpes le meten STUN ahí. Tú decides **cuándo arriesgarte a cubrir**, viendo la probabilidad.
4. **Combos con identidad.** Cada luchador jugable tiene su mecánica de combo (como cada personaje de StS). El primero, Kid Maniac, usa la **Cadena**.
5. **Combates contra uno o varios rivales** (tag team, hándicap). Hay que cubrirlos a todos.

## Reglas del combate

- Tu turno: **3 de energía**, robas **5**, la Guardia se reinicia, juegas cartas, descartas la mano.
- **Heat (0–100):** solo tuyo. Lo generan tus cartas, nunca se reinicia solo. Las coberturas y los finishers exigen un mínimo de Heat **comprobado antes de resolver la carta**.
- **Cobertura del jugador:** carta de PIN sobre un rival → se sacan 3 cartas al azar de su pila de resistencia. Si ninguna es de escape: **rival eliminado**. Si escapa, el rival gana Momentum por la rabia.
- **Momentum (rival):** sus movimientos lo llenan. Al llenarse, su siguiente intención es **COBERTURA**, anunciada con un turno de antelación. La cuenta roba 3 cartas de **tu** mazo: sin escape, pierdes. Tras escapar, su Momentum baja.
- **Agotar:** algunos finishers quitan una carta de escape de la pila del rival para siempre.
- Victoria: todos los rivales cubiertos. Derrota: te cubren.

## Drama: vender el golpe y la cuenta como decisión

- **Vender el golpe:** las cartas STUN se pueden jugar por 1 de energía. Dan +8 Heat, no rompen la Cadena y salen del combate. Duque no vende: se queja al árbitro (+3 Heat, −2 Sospecha).
- **Remontada:** cada STUN vendido suma un punto. Al tercero salta el «hulk-up»: +2 energía, robas 2 y +15 Heat.
- **La cuenta se anima carta a carta (ONE… TWO… THREE…).** Si el rival saca un escape en la tercera carta de tu cobertura, puedes **sujetarle la pierna** (25 Heat): se descarta el escape y se revela otra carta.
- **Último aliento:** si te cuentan tres sin escape, puedes pagar 30 Heat para robar una carta más; si es un escape, sales «a la de 2,9».
- Una sujeción y un último aliento por cuenta. El Heat es a la vez recurso de ataque y seguro para las cuentas.

## La Cadena (Kid Maniac, «striker»)

- Cada **Golpe** suma +1 a la Cadena del turno.
- Las cartas **Remate** escalan con la Cadena y la consumen.
- Jugar una carta que no sea Golpe **rompe la Cadena**, salvo que sea **Fluida**. El orden importa: defiéndete antes o después del combo.
- La Cadena se reinicia al final del turno.

## La Presa (Titán Ortega, «powerhouse»)

- Cada **Agarre** suma Presa al rival elegido. La Presa **dura entre turnos**, pero baja 1 al final del turno del rival (se zafa).
- Los **Slams** meten STUN extra por cada punto de Presa y la consumen entera.
- Contraste con la Cadena: la Cadena es una ráfaga dentro del turno; la Presa es una acumulación lenta entre turnos.

## El Impulso (Ícaro Ruiz, «high flyer»)

- Las **Subidas** dan Altura (máx. 3) y duran entre turnos.
- Los **Aéreos** escalan con la Altura y la consumen.
- Mientras tienes Altura estás **expuesto**: cada ataque rival te mete +1 STUN. Subir es arriesgado: lo ideal es subir y saltar en el mismo turno, o protegerte.

## La Trampa (Duque Malatesta, «heel»)

- Las **Trampas** son cartas baratas y fuertes que suben la **Sospecha** del árbitro.
- Al final de tu turno la Sospecha baja 2. Si llega al límite (10), el árbitro te pilla: 3 STUN y −1 de energía el turno siguiente, y la Sospecha vuelve a 0.
- Hay cartas para distraer al árbitro y otras que escalan con la Sospecha: jugar al límite.

## La gira

- Mapa por filas hasta el jefe. Una sola derrota termina la gira.
- Lo que persiste entre combates: mazo, mejoras, reliquias, oro y **Lesiones** (cartas muertas permanentes si acabas un combate con mucho STUN).
- Los rivales empiezan como Novatos y se endurecen por fila.
- Tres actos: Circuito Regional → Liga Nacional → Campeonato Mundial. Cada acto tiene sus rivales, su escalado y su jefe; ganar a un jefe cura las Lesiones y da una gran recompensa.
- Los rivales del acto 3 traen pasivas que obligan a cambiar el plan: uno se sacude el STUN cada turno (cubrir rápido), otra enfría el Heat alto (coberturas baratas), y el Káiser vuelve más fuerte si escapas de tu cobertura (no te precipites).
