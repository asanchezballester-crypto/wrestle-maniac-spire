// Cartas del jugador. Cada carta es DATOS: el motor interpreta sus efectos.
//
// type:    golpe | remate | agarre | slam | tecnica | defensa | pin | finisher | escape | estilo | status
// pool:    'titan' = solo para Titán; sin pool = cartas de Kid Maniac (recompensas)
// golpes:  cuántos Golpes cuenta (suma esa cifra a la Cadena)
// fluido:  no rompe la Cadena aunque no sea Golpe
// target:  'enemy' (eliges rival) | 'all' (todos los rivales) | 'none'
// bonus:   [{ minChain, effects }] efectos extra si la Cadena (antes de jugarla) es suficiente
// Efectos: stun, heat (admiten perChain), guard, momentum, status, drainEscape, purgeHand,
//          draw, recycleEscapes, reversal, power, pin, presa (añade Presa al rival; stun admite perPresa)
// Los «slam» consumen toda la Presa del rival al resolverse.
// Los «aereo» escalan con tu Altura (perAltura) y la consumen. Con Altura > 0 estás expuesto (+1 STUN por ataque rival).

export const STUN_ID = 'stun';
export const INJURY_ID = 'injury';
export const UPGRADE_SUFFIX = '+';

export const fx = {
  stun: (amount, perChain = 0, perPresa = 0, perAltura = 0) => ({ type: 'stun', amount, perChain, perPresa, perAltura }),
  altura: (amount) => ({ type: 'altura', amount }),
  sospecha: (amount) => ({ type: 'sospecha', amount }),
  stunPerSospecha: (amount, per) => ({ type: 'stun', amount, perSospecha: per }),
  presa: (amount) => ({ type: 'presa', amount }),
  heat: (amount, perChain = 0) => ({ type: 'heat', amount, perChain }),
  guard: (amount) => ({ type: 'guard', amount }),
  momentum: (amount) => ({ type: 'momentum', amount }),
  status: (status) => ({ type: 'status', status }),
  drainEscape: (amount) => ({ type: 'drainEscape', amount }),
  purgeHand: () => ({ type: 'purgeHand' }),
  draw: (amount) => ({ type: 'draw', amount }),
  recycleEscapes: () => ({ type: 'recycleEscapes' }),
  reversal: () => ({ type: 'reversal' }),
  power: (id) => ({ type: 'power', id }),
  pin: () => ({ type: 'pin' }),
};

const DEFS = [
  // ───────── Iniciales ─────────
  { id: 'jab', name: 'Jab', type: 'golpe', golpes: 1, cost: 1, rarity: 'starter', art: '👊', target: 'enemy',
    effects: [fx.stun(1), fx.heat(5)] },
  { id: 'guard', name: 'Guardia', type: 'defensa', cost: 1, rarity: 'starter', art: '🛡️', target: 'none',
    effects: [fx.guard(2)] },
  { id: 'uppercut', name: 'Uppercut', type: 'remate', cost: 1, rarity: 'starter', art: '⤴️', target: 'enemy',
    effects: [fx.stun(1, 1), fx.heat(5)], flavor: 'El broche de cualquier combinación.' },
  { id: 'irish_whip', name: 'Irish Whip', type: 'tecnica', fluido: true, cost: 1, rarity: 'starter', art: '↪️', target: 'enemy',
    effects: [fx.heat(10), fx.status('rebounding')] },
  { id: 'hook_the_leg', name: 'Hook the Leg', type: 'pin', cost: 1, heatReq: 40, rarity: 'starter', art: '🦵', target: 'enemy',
    effects: [fx.pin()] },
  { id: 'kick_out', name: 'Kick Out', type: 'escape', escape: true, fluido: true, cost: 0, rarity: 'starter', art: '🦿', target: 'none',
    effects: [fx.heat(5)] },
  { id: 'rope_break', name: 'Rope Break', type: 'escape', escape: true, cost: 1, rarity: 'starter', art: '🪢', target: 'none',
    effects: [fx.guard(2)] },

  // ───────── Comunes ─────────
  { id: 'combo_jabs', name: 'Combo de Jabs', type: 'golpe', golpes: 2, cost: 1, rarity: 'common', art: '🥊', target: 'enemy',
    effects: [fx.stun(1)] },
  { id: 'chop', name: 'Knife-Edge Chop', type: 'golpe', golpes: 1, cost: 1, rarity: 'common', art: '✋', target: 'enemy',
    effects: [fx.stun(1), fx.heat(12)], flavor: '¡WOOOO!' },
  { id: 'low_kick', name: 'Patada Baja', type: 'golpe', golpes: 1, cost: 1, rarity: 'common', art: '🦶', target: 'enemy',
    effects: [fx.stun(1), fx.momentum(-10)] },
  { id: 'sidestep', name: 'Esquiva', type: 'defensa', fluido: true, cost: 0, rarity: 'common', art: '💨', target: 'none',
    effects: [fx.guard(1)] },
  { id: 'taunt', name: 'Provocación', type: 'tecnica', fluido: true, cost: 1, rarity: 'common', art: '📣', target: 'none',
    effects: [fx.heat(15)] },
  { id: 'superkick', name: 'Superkick', type: 'remate', cost: 2, rarity: 'common', art: '🥾', target: 'enemy',
    effects: [fx.stun(2, 1)], bonus: [{ minChain: 3, effects: [fx.heat(20)] }] },
  { id: 'small_package', name: 'Small Package', type: 'pin', cost: 0, heatReq: 30, requires: { targetStatus: 'rebounding' },
    rarity: 'common', art: '🎳', target: 'enemy', effects: [fx.pin()], flavor: '¡De la nada!' },
  { id: 'second_wind', name: 'Segundo Aire', type: 'tecnica', fluido: true, cost: 1, rarity: 'common', art: '🫁', target: 'none',
    effects: [fx.recycleEscapes(), fx.draw(1)] },
  { id: 'shake_off', name: 'Sacudirse', type: 'tecnica', cost: 1, rarity: 'common', art: '😤', target: 'none',
    effects: [fx.purgeHand(), fx.heat(5)] },
  { id: 'full_block', name: 'Bloqueo Total', type: 'defensa', cost: 2, rarity: 'common', art: '🧱', target: 'none',
    effects: [fx.guard(5)] },

  // ───────── Poco comunes ─────────
  { id: 'flurry', name: 'Lluvia de Golpes', type: 'golpe', golpes: 4, cost: 2, rarity: 'uncommon', art: '🌧️', target: 'enemy',
    effects: [fx.stun(2)] },
  { id: 'discus_punch', name: 'Discus Punch', type: 'remate', cost: 2, rarity: 'uncommon', art: '🌀', target: 'enemy',
    effects: [fx.stun(0, 2)], flavor: 'Gira, gira, gira… ¡BAM!' },
  { id: 'momentum_shift', name: 'Cambio de Ritmo', type: 'tecnica', fluido: true, cost: 1, rarity: 'uncommon', art: '⏪', target: 'enemy',
    effects: [fx.momentum(-25), fx.heat(5)] },
  { id: 'reversal', name: 'Reversal', type: 'defensa', cost: 1, rarity: 'uncommon', art: '🔁', target: 'none',
    effects: [fx.reversal()] },
  { id: 'suicide_dive', name: 'Suicide Dive', type: 'golpe', golpes: 1, cost: 2, rarity: 'uncommon', art: '🛩️', target: 'all',
    effects: [fx.stun(2), fx.heat(10)], flavor: 'Por encima de la tercera cuerda, hacia todos.' },
  { id: 'finisher_pin', name: 'Finisher Pin', type: 'pin', cost: 2, heatReq: 60, rarity: 'uncommon', art: '🏆', target: 'enemy',
    effects: [fx.stun(2), fx.pin()] },
  { id: 'ritmo', name: 'Ritmo de Combate', type: 'estilo', cost: 1, rarity: 'uncommon', art: '🥁', target: 'none',
    effects: [fx.power('ritmo')] },
  { id: 'publico', name: 'Ídolo del Público', type: 'estilo', cost: 1, rarity: 'uncommon', art: '🙌', target: 'none',
    effects: [fx.power('publico')] },

  // ───────── Raras ─────────
  { id: 'maniac_combo', name: 'Maniac Combo', type: 'remate', cost: 3, heatReq: 50, rarity: 'rare', art: '☄️', target: 'enemy',
    effects: [fx.stun(3, 1), fx.drainEscape(1)], flavor: 'La firma de Kid Maniac.' },
  { id: 'tornado_ddt', name: 'Tornado DDT', type: 'finisher', cost: 2, heatReq: 40, rarity: 'rare', art: '🌪️', target: 'enemy',
    effects: [fx.stun(3), fx.drainEscape(1)] },
  { id: 'combo_infinito', name: 'Combo Infinito', type: 'estilo', cost: 2, rarity: 'rare', art: '♾️', target: 'none',
    effects: [fx.power('combo_infinito')] },
  { id: 'leyenda', name: 'Leyenda del Ring', type: 'estilo', cost: 1, rarity: 'rare', art: '👑', target: 'none',
    effects: [fx.power('leyenda')] },

  // ───────── Titán Ortega (Powerhouse · Presa) ─────────
  { id: 'headlock', name: 'Headlock', type: 'agarre', pool: 'titan', cost: 1, rarity: 'starter', art: '🤼', target: 'enemy',
    effects: [fx.presa(2), fx.heat(5)] },
  { id: 'body_slam', name: 'Body Slam', type: 'slam', pool: 'titan', cost: 2, rarity: 'starter', art: '💥', target: 'enemy',
    effects: [fx.stun(1, 0, 1), fx.heat(10)], flavor: 'Arriba… ¡y abajo!' },
  { id: 'bear_hug', name: 'Bear Hug', type: 'agarre', pool: 'titan', cost: 1, rarity: 'common', art: '🐻', target: 'enemy',
    effects: [fx.presa(1), fx.stun(1)] },
  { id: 'full_nelson', name: 'Full Nelson', type: 'agarre', pool: 'titan', cost: 1, rarity: 'common', art: '🔒', target: 'enemy',
    effects: [fx.presa(2), fx.guard(1)] },
  { id: 'chin_lock', name: 'Chin Lock', type: 'agarre', pool: 'titan', cost: 0, rarity: 'common', art: '✊', target: 'enemy',
    effects: [fx.presa(1)] },
  { id: 'suplex', name: 'Suplex', type: 'slam', pool: 'titan', cost: 1, rarity: 'common', art: '🔄', target: 'enemy',
    effects: [fx.stun(1, 0, 1)] },
  { id: 'shoulder_block', name: 'Placaje', type: 'golpe', golpes: 1, pool: 'titan', cost: 1, rarity: 'starter', art: '🦬', target: 'enemy',
    effects: [fx.stun(2), fx.momentum(-5)] },
  { id: 'flex_pose', name: 'Pose de Fuerza', type: 'tecnica', fluido: true, pool: 'titan', cost: 1, rarity: 'common', art: '💪', target: 'none',
    effects: [fx.heat(12), fx.guard(2)] },
  { id: 'powerbomb', name: 'Powerbomb', type: 'slam', pool: 'titan', cost: 3, rarity: 'uncommon', art: '💣', target: 'enemy',
    effects: [fx.stun(2, 0, 2), fx.heat(10)] },
  { id: 'german_suplex', name: 'German Suplex', type: 'slam', pool: 'titan', cost: 2, rarity: 'uncommon', art: '🌀', target: 'enemy',
    effects: [fx.stun(2, 0, 1)], bonus: [{ minPresa: 4, effects: [fx.drainEscape(1)] }] },
  { id: 'crushing_grip', name: 'Agarre Aplastante', type: 'agarre', pool: 'titan', cost: 2, rarity: 'uncommon', art: '🗜️', target: 'enemy',
    effects: [fx.presa(3), fx.momentum(-10)] },
  { id: 'iron_grip', name: 'Presa de Hierro', type: 'estilo', pool: 'titan', cost: 1, rarity: 'uncommon', art: '⛓️', target: 'none',
    effects: [fx.power('iron_grip')] },
  { id: 'gorilla_press', name: 'Gorilla Press', type: 'slam', pool: 'titan', cost: 3, heatReq: 50, rarity: 'rare', art: '🦍', target: 'enemy',
    effects: [fx.stun(3, 0, 2), fx.drainEscape(1)], flavor: 'La firma del Titán.' },
  { id: 'brute_force', name: 'Fuerza Bruta', type: 'estilo', pool: 'titan', cost: 2, rarity: 'rare', art: '🏋️', target: 'none',
    effects: [fx.power('brute_force')] },

  // ───────── Ícaro Ruiz (High Flyer · Impulso) ─────────
  { id: 'quick_kick', name: 'Patada Rápida', type: 'golpe', golpes: 1, pool: 'icaro', cost: 1, rarity: 'starter', art: '🦶', target: 'enemy',
    effects: [fx.stun(1), fx.heat(5)] },
  { id: 'climb', name: 'Al Poste', type: 'subida', fluido: true, pool: 'icaro', cost: 1, rarity: 'starter', art: '🧗', target: 'none',
    effects: [fx.altura(1), fx.guard(1), fx.heat(5)], flavor: 'El público ya sabe lo que viene.' },
  { id: 'springboard', name: 'Springboard', type: 'aereo', pool: 'icaro', cost: 1, rarity: 'starter', art: '🪽', target: 'enemy',
    effects: [fx.stun(1, 0, 0, 2), fx.heat(5)] },
  { id: 'rope_bounce', name: 'Rebote en Cuerdas', type: 'subida', fluido: true, pool: 'icaro', cost: 0, rarity: 'common', art: '↗️', target: 'none',
    effects: [fx.altura(1), fx.guard(1)] },
  { id: 'moonsault', name: 'Moonsault', type: 'aereo', pool: 'icaro', cost: 2, rarity: 'common', art: '🌙', target: 'enemy',
    effects: [fx.stun(2, 0, 0, 2)] },
  { id: 'hurricanrana', name: 'Hurricanrana', type: 'golpe', golpes: 1, pool: 'icaro', cost: 1, rarity: 'common', art: '🌪️', target: 'enemy',
    effects: [fx.stun(1), fx.momentum(-15)] },
  { id: 'contortion', name: 'Contorsión', type: 'defensa', fluido: true, pool: 'icaro', cost: 1, rarity: 'common', art: '🤸', target: 'none',
    effects: [fx.guard(3)] },
  { id: 'top_rope', name: 'Tercera Cuerda', type: 'subida', fluido: true, pool: 'icaro', cost: 2, rarity: 'common', art: '🏔️', target: 'none',
    effects: [fx.altura(2), fx.heat(10)] },
  { id: 'plancha', name: 'Plancha Suicida', type: 'aereo', pool: 'icaro', cost: 2, rarity: 'uncommon', art: '🛩️', target: 'all',
    effects: [fx.stun(1, 0, 0, 1), fx.heat(10)], flavor: 'Fuera del ring, sobre todos.' },
  { id: 'shooting_star', name: 'Shooting Star Press', type: 'aereo', pool: 'icaro', cost: 2, heatReq: 40, rarity: 'uncommon', art: '🌠', target: 'enemy',
    effects: [fx.stun(2, 0, 0, 2)], bonus: [{ minAltura: 3, effects: [fx.drainEscape(1)] }] },
  { id: 'balance', name: 'Equilibrio Perfecto', type: 'estilo', pool: 'icaro', cost: 1, rarity: 'uncommon', art: '🧘', target: 'none',
    effects: [fx.power('balance')] },
  { id: 'lucha_libre', name: 'Lucha Libre', type: 'estilo', pool: 'icaro', cost: 1, rarity: 'uncommon', art: '🎭', target: 'none',
    effects: [fx.power('lucha_libre')] },
  { id: 'phoenix_splash', name: 'Phoenix Splash', type: 'aereo', pool: 'icaro', cost: 3, heatReq: 50, rarity: 'rare', art: '🔥', target: 'enemy',
    effects: [fx.stun(3, 0, 0, 3), fx.drainEscape(1)], flavor: 'La firma de Ícaro.' },
  { id: 'aerial_ace', name: 'As del Aire', type: 'estilo', pool: 'icaro', cost: 2, rarity: 'rare', art: '🦅', target: 'none',
    effects: [fx.power('aerial_ace')] },

  // ───────── Ampliación: Kid Maniac (Cadena) ─────────
  { id: 'one_two', name: 'Uno-Dos', type: 'golpe', golpes: 2, cost: 0, rarity: 'common', art: '✌️', target: 'enemy',
    effects: [fx.stun(1)], flavor: 'Rápido como un parpadeo.' },
  { id: 'counter_punch', name: 'Contragolpe', type: 'golpe', golpes: 1, cost: 1, rarity: 'common', art: '🥋', target: 'enemy',
    effects: [fx.stun(1), fx.guard(2)], flavor: 'Defenderse sin romper el ritmo.' },
  { id: 'crowd_combo', name: 'Combo para la Galería', type: 'remate', cost: 1, rarity: 'uncommon', art: '🎉', target: 'enemy',
    effects: [fx.stun(1), fx.heat(0, 8)], flavor: 'El público cuenta cada golpe.' },
  { id: 'rapid_fire', name: 'Tormenta de Puños', type: 'golpe', golpes: 3, cost: 1, rarity: 'uncommon', art: '⛈️', target: 'enemy',
    effects: [fx.draw(1)] },

  // ───────── Ampliación: Titán Ortega (Presa) ─────────
  { id: 'spinebuster', name: 'Spinebuster', type: 'slam', pool: 'titan', cost: 2, rarity: 'common', art: '🧱', target: 'enemy',
    effects: [fx.stun(2, 0, 1), fx.guard(2)] },
  { id: 'iron_claw', name: 'Iron Claw', type: 'agarre', pool: 'titan', cost: 1, rarity: 'common', art: '🖐️', target: 'enemy',
    effects: [fx.presa(1), fx.heat(10)] },
  { id: 'sleeper_hold', name: 'Sleeper Hold', type: 'agarre', pool: 'titan', cost: 2, rarity: 'uncommon', art: '😴', target: 'enemy',
    effects: [fx.presa(2), fx.momentum(-20)], flavor: 'Dulces sueños… y menos ritmo.' },

  // ───────── Ampliación: Ícaro Ruiz (Impulso) ─────────
  { id: 'leap', name: 'Salto Mortal', type: 'subida', fluido: true, pool: 'icaro', cost: 1, rarity: 'common', art: '🤸', target: 'none',
    effects: [fx.altura(1), fx.draw(1)] },
  { id: 'crossbody', name: 'Crossbody', type: 'aereo', pool: 'icaro', cost: 1, rarity: 'common', art: '🛬', target: 'enemy',
    effects: [fx.stun(1, 0, 0, 1), fx.guard(2)], flavor: 'Aterriza encima… y a salvo.' },
  { id: 'splash_450', name: '450 Splash', type: 'aereo', pool: 'icaro', cost: 2, heatReq: 30, rarity: 'uncommon', art: '💫', target: 'enemy',
    effects: [fx.stun(1, 0, 0, 3)] },

  // ───────── Duque Malatesta (Heel · Trampa) ─────────
  { id: 'eye_poke', name: 'Dedo al Ojo', type: 'trampa', pool: 'duque', cost: 0, rarity: 'starter', art: '👁️', target: 'enemy',
    effects: [fx.stun(2), fx.sospecha(2)], flavor: '¿Árbitro? ¿Qué árbitro?' },
  { id: 'distract_ref', name: 'Distraer al Árbitro', type: 'tecnica', fluido: true, pool: 'duque', cost: 1, rarity: 'starter', art: '🙈', target: 'none',
    effects: [fx.sospecha(-4), fx.heat(10)] },
  { id: 'feet_ropes', name: 'Pies en las Cuerdas', type: 'pin', pool: 'duque', cost: 1, heatReq: 25, rarity: 'starter', art: '🦶', target: 'enemy',
    effects: [fx.sospecha(3), fx.pin()], flavor: 'Palanca ilegal… si nadie mira.' },
  { id: 'brass_knuckles', name: 'Puño Americano', type: 'trampa', pool: 'duque', cost: 1, rarity: 'common', art: '🥊', target: 'enemy',
    effects: [fx.stun(4), fx.sospecha(3)] },
  { id: 'low_blow', name: 'Golpe Bajo', type: 'trampa', pool: 'duque', cost: 1, rarity: 'common', art: '😵', target: 'enemy',
    effects: [fx.stun(2), fx.momentum(-15), fx.sospecha(2)] },
  { id: 'argue_ref', name: 'Discutir con el Árbitro', type: 'tecnica', fluido: true, pool: 'duque', cost: 0, rarity: 'common', art: '🗣️', target: 'none',
    effects: [fx.sospecha(-2), fx.guard(1)] },
  { id: 'heel_heat', name: 'Lluvia de Abucheos', type: 'tecnica', fluido: true, pool: 'duque', cost: 1, rarity: 'uncommon', art: '👎', target: 'none',
    effects: [{ type: 'heat', amount: 5, perChain: 0, perSospecha: 2 }], flavor: 'Cuanto más te odian, más te crecen.' },
  { id: 'on_the_edge', name: 'Al Límite', type: 'golpe', golpes: 1, pool: 'duque', cost: 2, rarity: 'uncommon', art: '⚠️', target: 'enemy',
    effects: [fx.stunPerSospecha(1, 0.5)], flavor: 'Medio STUN extra por cada punto de Sospecha.' },
  { id: 'tights_rollup', name: 'Roll-Up Agarrando las Mallas', type: 'pin', pool: 'duque', cost: 0, heatReq: 30, rarity: 'uncommon', art: '🩲', target: 'enemy',
    effects: [fx.sospecha(4), fx.pin()] },
  { id: 'smooth_operator', name: 'Maestro del Engaño', type: 'estilo', pool: 'duque', cost: 1, rarity: 'uncommon', art: '🎩', target: 'none',
    effects: [fx.power('smooth_operator')] },
  { id: 'steel_chair_card', name: 'Sillazo', type: 'trampa', pool: 'duque', cost: 2, rarity: 'rare', art: '🪑', target: 'enemy',
    effects: [fx.stun(4), fx.drainEscape(1), fx.sospecha(5)], flavor: 'El clásico de los clásicos.' },
  { id: 'bribe', name: 'Sobornar al Árbitro', type: 'estilo', pool: 'duque', cost: 2, rarity: 'rare', art: '💵', target: 'none',
    effects: [fx.power('bribe')] },

  // ───────── Ampliación 2: una cobertura por combo (raras) y más cartas ─────────
  // Kid Maniac
  { id: 'feint', name: 'Amago', type: 'golpe', golpes: 1, cost: 0, rarity: 'common', art: '🫥', target: 'enemy',
    effects: [fx.guard(1)], flavor: 'No pega, pero cuenta. Ideal para gastar una contrallave.' },
  { id: 'knockout_punch', name: 'Puñetazo K.O.', type: 'remate', cost: 2, rarity: 'uncommon', art: '😵', target: 'enemy',
    effects: [fx.stun(1, 1)], bonus: [{ minChain: 4, effects: [fx.drainEscape(1)] }] },
  { id: 'chain_pin', name: 'Combo y Cuenta', type: 'pin', cost: 1, heatReq: 45, rarity: 'rare', art: '🔢', target: 'enemy',
    effects: [fx.stun(0, 1), fx.pin()], flavor: 'Cada golpe de la combinación, una estrella más antes del uno-dos-tres.' },
  // Titán Ortega
  { id: 'waist_lock', name: 'Waist Lock', type: 'agarre', pool: 'titan', cost: 1, rarity: 'common', art: '🫂', target: 'enemy',
    effects: [fx.presa(1), fx.guard(3)] },
  { id: 'torture_rack', name: 'Torture Rack', type: 'agarre', pool: 'titan', cost: 2, rarity: 'uncommon', art: '🏋️', target: 'enemy',
    effects: [fx.stun(1, 0, 1), fx.presa(2)], flavor: 'Aprieta sin soltar: la Presa no se gasta.' },
  { id: 'slam_pin', name: 'Powerslam y Cuenta', type: 'pin', pool: 'titan', cost: 2, heatReq: 45, rarity: 'rare', art: '🛎️', target: 'enemy',
    effects: [fx.stun(0, 0, 1), fx.pin()], flavor: 'Lo aplasta y se tumba encima.' },
  // Ícaro Ruiz
  { id: 'missile_dropkick', name: 'Dropkick desde el Poste', type: 'aereo', pool: 'icaro', cost: 1, rarity: 'common', art: '🚀', target: 'enemy',
    effects: [fx.stun(1, 0, 0, 1), fx.momentum(-10)] },
  { id: 'cartwheel', name: 'Rueda Lateral', type: 'subida', fluido: true, pool: 'icaro', cost: 1, rarity: 'uncommon', art: '🤸', target: 'none',
    effects: [fx.altura(1), fx.guard(3)], flavor: 'Sube sin quedarse al descubierto.' },
  { id: 'aerial_pin', name: 'Moonsault y Cuenta', type: 'pin', pool: 'icaro', cost: 2, heatReq: 45, rarity: 'rare', art: '🌛', target: 'enemy',
    effects: [fx.stun(0, 0, 0, 1), fx.pin()], flavor: 'Cae desde arriba… y ya no se levanta.' },
  // Duque Malatesta
  { id: 'rake_back', name: 'Arañazo en la Espalda', type: 'trampa', pool: 'duque', cost: 0, rarity: 'common', art: '💅', target: 'enemy',
    effects: [fx.stun(1), fx.draw(1), fx.sospecha(1)] },
  { id: 'fake_injury', name: 'Lesión Fingida', type: 'tecnica', fluido: true, pool: 'duque', cost: 1, rarity: 'uncommon', art: '🤕', target: 'enemy',
    effects: [fx.guard(3), fx.momentum(-15)], flavor: 'El rival se confía. Error.' },
  { id: 'belt_shot', name: 'Cinturonazo', type: 'trampa', pool: 'duque', cost: 1, rarity: 'rare', art: '🥇', target: 'enemy',
    effects: [fx.stun(5), fx.heat(10), fx.sospecha(6)], flavor: 'Con el oro de otro.' },

  // ───────── Sinergias: vender el golpe, Remontada y «a la de tres» (para todos) ─────────
  { id: 'exaggerate', name: 'Exagerar el Golpe', type: 'tecnica', fluido: true, cost: 0, rarity: 'common', art: '🎭', target: 'none',
    effects: [{ type: 'stunToHand', amount: 1 }, fx.heat(5)], flavor: '¡Oooh! El público se lo ha creído.' },
  { id: 'hulk_up', name: 'Hulk-Up', type: 'tecnica', cost: 1, rarity: 'uncommon', art: '🫨', target: 'none',
    effects: [{ type: 'comeback', amount: 1 }, fx.guard(3)], flavor: 'Tiembla, señala al rival… y ya no le duele nada.' },
  { id: 'slow_count', name: 'Cuenta Lenta', type: 'estilo', cost: 1, rarity: 'uncommon', art: '🐢', target: 'none',
    effects: [fx.power('slow_count')] },
  { id: 'no_sell', name: 'Ni Me Ha Dolido', type: 'estilo', cost: 2, rarity: 'rare', art: '😤', target: 'none',
    effects: [fx.power('no_sell')] },

  // ───────── Estados ─────────
  { id: STUN_ID, name: 'STUN', type: 'status', cost: 1, rarity: 'status', art: '💫', target: 'none', fluido: true, exhaust: true,
    effects: [{ type: 'sell' }], flavor: 'Ves estrellitas… y el público se pone de tu parte.' },
  { id: INJURY_ID, name: 'Lesión', type: 'status', cost: 0, rarity: 'status', art: '🩹', unplayable: true, target: 'none',
    effects: [], flavor: 'Un recuerdo de un combate anterior.' },
];

function normalize(def) {
  return Object.freeze({
    golpes: 0, fluido: false, heatReq: 0, requires: null, bonus: [], escape: false, unplayable: false,
    exhaust: false, flavor: '', baseId: def.id, upgraded: false, ...def,
  });
}

// ───────── Mejoras («+») ─────────
// Regla automática: +1 STUN al primer efecto de STUN; si no hay, +5 Heat; si no, +1 Guardia;
// las coberturas exigen 10 Heat menos; los estilos cuestan 1 menos.
function autoUpgrade(def) {
  const bump = (type, n, key = 'amount') => {
    let done = false;
    return def.effects.map((e) => {
      if (done || e.type !== type) return e;
      done = true;
      return { ...e, [key]: e[key] + n };
    });
  };
  if (def.type === 'pin') return { heatReq: Math.max(0, def.heatReq - 10) };
  if (def.type === 'estilo') return { cost: Math.max(0, def.cost - 1) };
  if (def.effects.some((e) => e.type === 'stun')) return { effects: bump('stun', 1) };
  if (def.effects.some((e) => e.type === 'heat')) return { effects: bump('heat', 5) };
  if (def.effects.some((e) => e.type === 'guard')) return { effects: bump('guard', 1) };
  return { cost: Math.max(0, def.cost - 1) };
}

export const isUpgradable = (def) => !def.unplayable && !def.upgraded && def.type !== 'status';
const BASE = DEFS.map(normalize);
export const CARDS = Object.freeze(Object.fromEntries([
  ...BASE.map((d) => [d.id, d]),
  ...BASE.filter(isUpgradable).map((d) => {
    const { upgrade, ...rest } = d;
    return [d.id + UPGRADE_SUFFIX, normalize({ ...rest, ...(upgrade ?? autoUpgrade(d)), id: d.id + UPGRADE_SUFFIX,
      name: d.name + UPGRADE_SUFFIX, baseId: d.id, upgraded: true })];
  }),
]));

export const upgradedId = (id) => (CARDS[id] && isUpgradable(CARDS[id]) ? id + UPGRADE_SUFFIX : null);
export const isPin = (def) => def.effects.some((e) => e.type === 'pin');
export const isAttack = (def) => ['golpe', 'remate', 'finisher', 'agarre', 'slam', 'aereo', 'trampa'].includes(def.type);
export function defineCard(def) { return normalize(def); }

export const TYPE_INFO = Object.freeze({
  golpe: { label: 'Golpe', color: '#e63946' },
  remate: { label: 'Remate', color: '#f77f00' },
  agarre: { label: 'Agarre', color: '#a1887f' },
  trampa: { label: 'Trampa', color: '#7209b7' },
  slam: { label: 'Slam', color: '#d00000' },
  subida: { label: 'Subida', color: '#48cae4' },
  aereo: { label: 'Aéreo', color: '#0096c7' },
  tecnica: { label: 'Técnica', color: '#e9c46a' },
  defensa: { label: 'Defensa', color: '#4895ef' },
  pin: { label: 'Cobertura', color: '#2ec4b6' },
  finisher: { label: 'Finisher', color: '#ffd60a' },
  escape: { label: 'Escape', color: '#00f5d4' },
  estilo: { label: 'Estilo', color: '#b5179e' },
  status: { label: 'Estado', color: '#6c757d' },
});
