# WRESTLE MANIAC · SPIRE — Catálogo de assets

Inventario de todas las imágenes del juego: qué hace falta, dónde va y en qué estado está.
Todas siguen el [Style Lock](ART_DIRECTION.md).

## Cómo usar este catálogo

- **Estados:** ⬜ Pendiente · ✏️ En curso · 🔁 Revisar · ✅ Terminada (y metida en el juego).
- **Nombres de archivo:** el ID interno del juego en minúsculas (`kid_maniac.png`), PNG con transparencia.
- **Carpetas:** `assets/wrestlers/`, `assets/cards/`, `assets/relics/`, `assets/items/`, `assets/backgrounds/`, `assets/ui/`.
- Los IDs son los del código (`src/data/`). No los cambies: el juego carga la imagen por su ID.
- Mientras una imagen esté pendiente, el juego sigue usando lo actual (figura SVG o emoji).

## Tamaños

| Tipo | Proporción | Tamaño de entrega |
|---|---|---|
| Luchador | 2:3 vertical, cuerpo entero | 1024 × 1536 |
| Ilustración de carta | 1:1 | 1024 × 1024 |
| Reliquia / objeto | 1:1 | 512 × 512 (legible a 48 px) |
| Fondo | 16:9 | 1920 × 1080 |

## Orden de trabajo

1. **Kid Maniac**: referencia visual para todos los demás luchadores.
2. Resto de jugables: Titán Ortega, Ícaro Ruiz, Duque Malatesta.
3. El árbitro.
4. Cartas básicas del mazo inicial: Jab, Guardia, Uppercut, Irish Whip, Hook the Leg, Kick Out, Rope Break, Headlock, Body Slam, Patada Rápida, Al Poste, Springboard, Dedo al Ojo, Distraer al Árbitro, Pies en las Cuerdas, y los estados STUN y Lesión.
5. Rivales del acto 1 y su jefe, después los de los actos 2 y 3.
6. Resto de cartas, reliquias y objetos.
7. Fondos de acto y logo.

## Piezas únicas

| ID | Pieza | Archivo | Estado |
| --- | --- | --- | --- |
| `referee` | Árbitro (camisa a rayas blancas y negras) | `assets/wrestlers/referee.png` | ⬜ Pendiente |
| `logo` | Logo «WRESTLE MANIAC · SPIRE» (única pieza con texto) | `assets/ui/logo.png` | ⬜ Pendiente |
| `act1` | Fondo acto 1: Circuito Regional (local de pueblo) | `assets/backgrounds/act1.png` | ⬜ Pendiente |
| `act2` | Fondo acto 2: Liga Nacional (pabellón) | `assets/backgrounds/act2.png` | ⬜ Pendiente |
| `act3` | Fondo acto 3: Campeonato Mundial (estadio) | `assets/backgrounds/act3.png` | ⬜ Pendiente |
| `menu` | Fondo del menú principal (cartel del evento) | `assets/backgrounds/menu.png` | ⬜ Pendiente |

## Luchadores jugables

| ID | Nombre | Estilo | Archivo | Estado |
| --- | --- | --- | --- | --- |
| `kid_maniac` | Kid Maniac | STRIKER | `assets/wrestlers/kid_maniac.png` | ✅ Terminada (referencia) |
| `titan` | Titán Ortega | POWERHOUSE | `assets/wrestlers/titan.png` | ✅ Terminada |
| `icaro` | Ícaro Ruiz | HIGH FLYER | `assets/wrestlers/icaro.png` | ✅ Terminada |
| `duque` | Duque Malatesta | HEEL | `assets/wrestlers/duque.png` | ✅ Terminada |

## Rivales

| ID | Nombre | Arquetipo | Jefe | Archivo | Estado |
| --- | --- | --- | --- | --- | --- |
| `brutus` | Brutus Malone | POWERHOUSE |  | `assets/wrestlers/brutus.png` | ✅ Terminada |
| `pixel` | Pixel Vega | HIGH FLYER |  | `assets/wrestlers/pixel.png` | ⬜ Pendiente |
| `profesor` | El Profesor | TÉCNICO |  | `assets/wrestlers/profesor.png` | ⬜ Pendiente |
| `martillo_rojo` | Martillo Rojo | TAG TEAM |  | `assets/wrestlers/martillo_rojo.png` | ⬜ Pendiente |
| `martillo_azul` | Martillo Azul | TAG TEAM |  | `assets/wrestlers/martillo_azul.png` | ⬜ Pendiente |
| `butcher` | Butcher Bones | HARDCORE |  | `assets/wrestlers/butcher.png` | ⬜ Pendiente |
| `vile` | Count Vincent Vile | HEEL | 👑 | `assets/wrestlers/vile.png` | ⬜ Pendiente |
| `venom` | Lady Venom | TÉCNICA |  | `assets/wrestlers/venom.png` | ⬜ Pendiente |
| `rocco` | Rocco «El Toro» | BRAWLER |  | `assets/wrestlers/rocco.png` | ⬜ Pendiente |
| `sargento` | Sargento Hierro | MILITAR |  | `assets/wrestlers/sargento.png` | ⬜ Pendiente |
| `rey_oro` | Rey de Oro | TAG TEAM |  | `assets/wrestlers/rey_oro.png` | ⬜ Pendiente |
| `rey_plata` | Rey de Plata | TAG TEAM |  | `assets/wrestlers/rey_plata.png` | ⬜ Pendiente |
| `goliat` | Goliat | MONSTRUO | 👑 | `assets/wrestlers/goliat.png` | ⬜ Pendiente |
| `mascara_roja` | Máscara Roja | TRÍO |  | `assets/wrestlers/mascara_roja.png` | ⬜ Pendiente |
| `mascara_azul` | Máscara Azul | TRÍO |  | `assets/wrestlers/mascara_azul.png` | ⬜ Pendiente |
| `mascara_dorada` | Máscara Dorada | TRÍO |  | `assets/wrestlers/mascara_dorada.png` | ⬜ Pendiente |
| `dr_dolor` | Doctor Dolor | HEEL |  | `assets/wrestlers/dr_dolor.png` | ⬜ Pendiente |
| `rex` | Rex Royale | CAMPEÓN | 👑 | `assets/wrestlers/rex.png` | ⬜ Pendiente |
| `kaiser` | Magnus Kraus | TÉCNICO | 👑 | `assets/wrestlers/kaiser.png` | ⬜ Pendiente |
| `sombra` | Kenji Sombra | SIGILO |  | `assets/wrestlers/sombra.png` | ⬜ Pendiente |
| `big_mama` | Big Mama Jones | POWERHOUSE |  | `assets/wrestlers/big_mama.png` | ⬜ Pendiente |
| `iron_mike` | Iron Mike Steel | RESISTENCIA |  | `assets/wrestlers/iron_mike.png` | ⬜ Pendiente |
| `la_parca` | La Parca | HARDCORE |  | `assets/wrestlers/la_parca.png` | ⬜ Pendiente |
| `merc_lobo` | Lobo | TAG TEAM |  | `assets/wrestlers/merc_lobo.png` | ⬜ Pendiente |
| `merc_cuervo` | Cuervo | TAG TEAM |  | `assets/wrestlers/merc_cuervo.png` | ⬜ Pendiente |

## Ilustraciones de cartas

Las versiones mejoradas (`+`) usan la misma ilustración.

| ID | Nombre | Tipo | Rareza | Archivo | Estado |
| --- | --- | --- | --- | --- | --- |
| `on_the_edge` | Al Límite | Golpe | uncommon | `assets/cards/on_the_edge.png` | ⬜ Pendiente |
| `feint` | Amago | Golpe | common | `assets/cards/feint.png` | ⬜ Pendiente |
| `combo_jabs` | Combo de Jabs | Golpe | common | `assets/cards/combo_jabs.png` | ⬜ Pendiente |
| `counter_punch` | Contragolpe | Golpe | common | `assets/cards/counter_punch.png` | ⬜ Pendiente |
| `hurricanrana` | Hurricanrana | Golpe | common | `assets/cards/hurricanrana.png` | ⬜ Pendiente |
| `jab` | Jab | Golpe | starter | `assets/cards/jab.png` | ⬜ Pendiente |
| `chop` | Knife-Edge Chop | Golpe | common | `assets/cards/chop.png` | ⬜ Pendiente |
| `flurry` | Lluvia de Golpes | Golpe | uncommon | `assets/cards/flurry.png` | ⬜ Pendiente |
| `low_kick` | Patada Baja | Golpe | common | `assets/cards/low_kick.png` | ⬜ Pendiente |
| `quick_kick` | Patada Rápida | Golpe | starter | `assets/cards/quick_kick.png` | ⬜ Pendiente |
| `shoulder_block` | Placaje | Golpe | starter | `assets/cards/shoulder_block.png` | ⬜ Pendiente |
| `suicide_dive` | Suicide Dive | Golpe | uncommon | `assets/cards/suicide_dive.png` | ⬜ Pendiente |
| `rapid_fire` | Tormenta de Puños | Golpe | uncommon | `assets/cards/rapid_fire.png` | ⬜ Pendiente |
| `one_two` | Uno-Dos | Golpe | common | `assets/cards/one_two.png` | ⬜ Pendiente |
| `crowd_combo` | Combo para la Galería | Remate | uncommon | `assets/cards/crowd_combo.png` | ⬜ Pendiente |
| `discus_punch` | Discus Punch | Remate | uncommon | `assets/cards/discus_punch.png` | ⬜ Pendiente |
| `maniac_combo` | Maniac Combo | Remate | rare | `assets/cards/maniac_combo.png` | ⬜ Pendiente |
| `knockout_punch` | Puñetazo K.O. | Remate | uncommon | `assets/cards/knockout_punch.png` | ⬜ Pendiente |
| `superkick` | Superkick | Remate | common | `assets/cards/superkick.png` | ⬜ Pendiente |
| `uppercut` | Uppercut | Remate | starter | `assets/cards/uppercut.png` | ⬜ Pendiente |
| `crushing_grip` | Agarre Aplastante | Agarre | uncommon | `assets/cards/crushing_grip.png` | ⬜ Pendiente |
| `bear_hug` | Bear Hug | Agarre | common | `assets/cards/bear_hug.png` | ⬜ Pendiente |
| `chin_lock` | Chin Lock | Agarre | common | `assets/cards/chin_lock.png` | ⬜ Pendiente |
| `full_nelson` | Full Nelson | Agarre | common | `assets/cards/full_nelson.png` | ⬜ Pendiente |
| `headlock` | Headlock | Agarre | starter | `assets/cards/headlock.png` | ⬜ Pendiente |
| `iron_claw` | Iron Claw | Agarre | common | `assets/cards/iron_claw.png` | ⬜ Pendiente |
| `sleeper_hold` | Sleeper Hold | Agarre | uncommon | `assets/cards/sleeper_hold.png` | ⬜ Pendiente |
| `torture_rack` | Torture Rack | Agarre | uncommon | `assets/cards/torture_rack.png` | ⬜ Pendiente |
| `waist_lock` | Waist Lock | Agarre | common | `assets/cards/waist_lock.png` | ⬜ Pendiente |
| `rake_back` | Arañazo en la Espalda | Trampa | common | `assets/cards/rake_back.png` | ⬜ Pendiente |
| `belt_shot` | Cinturonazo | Trampa | rare | `assets/cards/belt_shot.png` | ⬜ Pendiente |
| `eye_poke` | Dedo al Ojo | Trampa | starter | `assets/cards/eye_poke.png` | ⬜ Pendiente |
| `low_blow` | Golpe Bajo | Trampa | common | `assets/cards/low_blow.png` | ⬜ Pendiente |
| `brass_knuckles` | Puño Americano | Trampa | common | `assets/cards/brass_knuckles.png` | ⬜ Pendiente |
| `steel_chair_card` | Sillazo | Trampa | rare | `assets/cards/steel_chair_card.png` | ⬜ Pendiente |
| `body_slam` | Body Slam | Slam | starter | `assets/cards/body_slam.png` | ⬜ Pendiente |
| `german_suplex` | German Suplex | Slam | uncommon | `assets/cards/german_suplex.png` | ⬜ Pendiente |
| `gorilla_press` | Gorilla Press | Slam | rare | `assets/cards/gorilla_press.png` | ⬜ Pendiente |
| `powerbomb` | Powerbomb | Slam | uncommon | `assets/cards/powerbomb.png` | ⬜ Pendiente |
| `spinebuster` | Spinebuster | Slam | common | `assets/cards/spinebuster.png` | ⬜ Pendiente |
| `suplex` | Suplex | Slam | common | `assets/cards/suplex.png` | ⬜ Pendiente |
| `climb` | Al Poste | Subida | starter | `assets/cards/climb.png` | ⬜ Pendiente |
| `rope_bounce` | Rebote en Cuerdas | Subida | common | `assets/cards/rope_bounce.png` | ⬜ Pendiente |
| `cartwheel` | Rueda Lateral | Subida | uncommon | `assets/cards/cartwheel.png` | ⬜ Pendiente |
| `leap` | Salto Mortal | Subida | common | `assets/cards/leap.png` | ⬜ Pendiente |
| `top_rope` | Tercera Cuerda | Subida | common | `assets/cards/top_rope.png` | ⬜ Pendiente |
| `splash_450` | 450 Splash | Aéreo | uncommon | `assets/cards/splash_450.png` | ⬜ Pendiente |
| `crossbody` | Crossbody | Aéreo | common | `assets/cards/crossbody.png` | ⬜ Pendiente |
| `missile_dropkick` | Dropkick desde el Poste | Aéreo | common | `assets/cards/missile_dropkick.png` | ⬜ Pendiente |
| `moonsault` | Moonsault | Aéreo | common | `assets/cards/moonsault.png` | ⬜ Pendiente |
| `phoenix_splash` | Phoenix Splash | Aéreo | rare | `assets/cards/phoenix_splash.png` | ⬜ Pendiente |
| `plancha` | Plancha Suicida | Aéreo | uncommon | `assets/cards/plancha.png` | ⬜ Pendiente |
| `shooting_star` | Shooting Star Press | Aéreo | uncommon | `assets/cards/shooting_star.png` | ⬜ Pendiente |
| `springboard` | Springboard | Aéreo | starter | `assets/cards/springboard.png` | ⬜ Pendiente |
| `momentum_shift` | Cambio de Ritmo | Técnica | uncommon | `assets/cards/momentum_shift.png` | ⬜ Pendiente |
| `argue_ref` | Discutir con el Árbitro | Técnica | common | `assets/cards/argue_ref.png` | ⬜ Pendiente |
| `distract_ref` | Distraer al Árbitro | Técnica | starter | `assets/cards/distract_ref.png` | ⬜ Pendiente |
| `exaggerate` | Exagerar el Golpe | Técnica | common | `assets/cards/exaggerate.png` | ⬜ Pendiente |
| `hulk_up` | Hulk-Up | Técnica | uncommon | `assets/cards/hulk_up.png` | ⬜ Pendiente |
| `irish_whip` | Irish Whip | Técnica | starter | `assets/cards/irish_whip.png` | ⬜ Pendiente |
| `fake_injury` | Lesión Fingida | Técnica | uncommon | `assets/cards/fake_injury.png` | ⬜ Pendiente |
| `heel_heat` | Lluvia de Abucheos | Técnica | uncommon | `assets/cards/heel_heat.png` | ⬜ Pendiente |
| `flex_pose` | Pose de Fuerza | Técnica | common | `assets/cards/flex_pose.png` | ⬜ Pendiente |
| `taunt` | Provocación | Técnica | common | `assets/cards/taunt.png` | ⬜ Pendiente |
| `shake_off` | Sacudirse | Técnica | common | `assets/cards/shake_off.png` | ⬜ Pendiente |
| `second_wind` | Segundo Aire | Técnica | common | `assets/cards/second_wind.png` | ⬜ Pendiente |
| `full_block` | Bloqueo Total | Defensa | common | `assets/cards/full_block.png` | ⬜ Pendiente |
| `contortion` | Contorsión | Defensa | common | `assets/cards/contortion.png` | ⬜ Pendiente |
| `sidestep` | Esquiva | Defensa | common | `assets/cards/sidestep.png` | ⬜ Pendiente |
| `guard` | Guardia | Defensa | starter | `assets/cards/guard.png` | ⬜ Pendiente |
| `reversal` | Reversal | Defensa | uncommon | `assets/cards/reversal.png` | ⬜ Pendiente |
| `chain_pin` | Combo y Cuenta | Cobertura | rare | `assets/cards/chain_pin.png` | ⬜ Pendiente |
| `finisher_pin` | Finisher Pin | Cobertura | uncommon | `assets/cards/finisher_pin.png` | ⬜ Pendiente |
| `hook_the_leg` | Hook the Leg | Cobertura | starter | `assets/cards/hook_the_leg.png` | ⬜ Pendiente |
| `aerial_pin` | Moonsault y Cuenta | Cobertura | rare | `assets/cards/aerial_pin.png` | ⬜ Pendiente |
| `feet_ropes` | Pies en las Cuerdas | Cobertura | starter | `assets/cards/feet_ropes.png` | ⬜ Pendiente |
| `slam_pin` | Powerslam y Cuenta | Cobertura | rare | `assets/cards/slam_pin.png` | ⬜ Pendiente |
| `tights_rollup` | Roll-Up Agarrando las Mallas | Cobertura | uncommon | `assets/cards/tights_rollup.png` | ⬜ Pendiente |
| `small_package` | Small Package | Cobertura | common | `assets/cards/small_package.png` | ⬜ Pendiente |
| `tornado_ddt` | Tornado DDT | Finisher | rare | `assets/cards/tornado_ddt.png` | ⬜ Pendiente |
| `kick_out` | Kick Out | Escape | starter | `assets/cards/kick_out.png` | ⬜ Pendiente |
| `rope_break` | Rope Break | Escape | starter | `assets/cards/rope_break.png` | ⬜ Pendiente |
| `aerial_ace` | As del Aire | Estilo | rare | `assets/cards/aerial_ace.png` | ⬜ Pendiente |
| `combo_infinito` | Combo Infinito | Estilo | rare | `assets/cards/combo_infinito.png` | ⬜ Pendiente |
| `slow_count` | Cuenta Lenta | Estilo | uncommon | `assets/cards/slow_count.png` | ⬜ Pendiente |
| `balance` | Equilibrio Perfecto | Estilo | uncommon | `assets/cards/balance.png` | ⬜ Pendiente |
| `brute_force` | Fuerza Bruta | Estilo | rare | `assets/cards/brute_force.png` | ⬜ Pendiente |
| `publico` | Ídolo del Público | Estilo | uncommon | `assets/cards/publico.png` | ⬜ Pendiente |
| `leyenda` | Leyenda del Ring | Estilo | rare | `assets/cards/leyenda.png` | ⬜ Pendiente |
| `lucha_libre` | Lucha Libre | Estilo | uncommon | `assets/cards/lucha_libre.png` | ⬜ Pendiente |
| `smooth_operator` | Maestro del Engaño | Estilo | uncommon | `assets/cards/smooth_operator.png` | ⬜ Pendiente |
| `no_sell` | Ni Me Ha Dolido | Estilo | rare | `assets/cards/no_sell.png` | ⬜ Pendiente |
| `iron_grip` | Presa de Hierro | Estilo | uncommon | `assets/cards/iron_grip.png` | ⬜ Pendiente |
| `ritmo` | Ritmo de Combate | Estilo | uncommon | `assets/cards/ritmo.png` | ⬜ Pendiente |
| `bribe` | Sobornar al Árbitro | Estilo | rare | `assets/cards/bribe.png` | ⬜ Pendiente |
| `injury` | Lesión | Estado | status | `assets/cards/injury.png` | ⬜ Pendiente |
| `stun` | STUN | Estado | status | `assets/cards/stun.png` | ⬜ Pendiente |

## Reliquias

| ID | Nombre | Archivo | Estado |
| --- | --- | --- | --- |
| `protein_shake` | Batido de Proteínas | `assets/relics/protein_shake.png` | ⬜ Pendiente |
| `knee_pads` | Rodilleras | `assets/relics/knee_pads.png` | ⬜ Pendiente |
| `championship_belt` | Cinturón de Campeón | `assets/relics/championship_belt.png` | ⬜ Pendiente |
| `energy_drink` | Bebida Energética | `assets/relics/energy_drink.png` | ⬜ Pendiente |
| `loud_manager` | Mánager Gritón | `assets/relics/loud_manager.png` | ⬜ Pendiente |
| `hand_tape` | Vendas de Boxeo | `assets/relics/hand_tape.png` | ⬜ Pendiente |
| `lucky_bandana` | Pañuelo de la Suerte | `assets/relics/lucky_bandana.png` | ⬜ Pendiente |
| `turnbuckle_pad` | Protector de Esquina | `assets/relics/turnbuckle_pad.png` | ⬜ Pendiente |
| `cheer_sign` | Pancarta del Público | `assets/relics/cheer_sign.png` | ⬜ Pendiente |
| `old_tape` | Vídeo del Rival | `assets/relics/old_tape.png` | ⬜ Pendiente |
| `smelling_salts` | Sales Aromáticas | `assets/relics/smelling_salts.png` | ⬜ Pendiente |
| `iron_jaw` | Mandíbula de Hierro | `assets/relics/iron_jaw.png` | ⬜ Pendiente |
| `foam_finger` | Dedo de Espuma | `assets/relics/foam_finger.png` | ⬜ Pendiente |
| `ice_pack` | Bolsa de Hielo | `assets/relics/ice_pack.png` | ⬜ Pendiente |
| `title_contract` | Contrato por el Título | `assets/relics/title_contract.png` | ⬜ Pendiente |
| `broken_whistle` | Silbato Roto | `assets/relics/broken_whistle.png` | ⬜ Pendiente |
| `hardcore_belt` | Cinturón Hardcore | `assets/relics/hardcore_belt.png` | ⬜ Pendiente |
| `megaphone` | Megáfono | `assets/relics/megaphone.png` | ⬜ Pendiente |

## Objetos de esquina

| ID | Nombre | Archivo | Estado |
| --- | --- | --- | --- |
| `steel_chair` | Silla de Acero | `assets/items/steel_chair.png` | ⬜ Pendiente |
| `manager_water` | Agua del Mánager | `assets/items/manager_water.png` | ⬜ Pendiente |
| `energy_drink_can` | Lata Energética | `assets/items/energy_drink_can.png` | ⬜ Pendiente |
| `wet_towel` | Toalla Mojada | `assets/items/wet_towel.png` | ⬜ Pendiente |
| `hype_mic` | Micro del Público | `assets/items/hype_mic.png` | ⬜ Pendiente |
| `game_tape` | Cinta de Vídeo | `assets/items/game_tape.png` | ⬜ Pendiente |
| `manager_shout` | Grito del Mánager | `assets/items/manager_shout.png` | ⬜ Pendiente |
| `greased_rope` | Cuerda Engrasada | `assets/items/greased_rope.png` | ⬜ Pendiente |
