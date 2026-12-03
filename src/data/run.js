// Configuración de la gira (progresión roguelike). Todos los números de la partida viven aquí.

// Actos de la gira. Cada uno tiene su mapa, sus encuentros, su curva de dificultad y su jefe.
// Escalado por fila: removeEscapes / addEscapes cambian la pila de resistencia; momentumMaxDelta el Momentum para cubrirte.
const ACTS = [
  {
    name: 'Circuito Regional',
    encounters: {
      normal: ['brutus', 'pixel', 'profesor', 'hermanos', 'venom', 'rocco'],
      elite: ['butcher', 'sargento', 'reyes'],
      boss: ['vile', 'goliat'],
    },
    enemyScaling: [
      { fromRow: 0, rank: 'Novato', normal: { removeEscapes: 1, momentumMaxDelta: 60 }, elite: { removeEscapes: 1, momentumMaxDelta: 40 } },
      { fromRow: 3, rank: 'Profesional', normal: { removeEscapes: 1, momentumMaxDelta: 40 }, elite: { removeEscapes: 1, momentumMaxDelta: 20 } },
      { fromRow: 6, rank: 'Estrella', normal: { momentumMaxDelta: 20 }, elite: { momentumMaxDelta: 20 } },
    ],
    bossScaling: { rank: 'Campeón Regional', momentumMaxDelta: 20 },
  },
  {
    name: 'Liga Nacional',
    encounters: {
      normal: ['mascaras', 'dr_dolor', 'brutus', 'profesor', 'venom', 'rocco', 'hermanos'],
      elite: ['butcher', 'sargento', 'reyes'],
      boss: ['kaiser'],
    },
    enemyScaling: [
      { fromRow: 0, rank: 'Estrella', normal: { momentumMaxDelta: 30 }, elite: { momentumMaxDelta: 20 } },
      { fromRow: 4, rank: 'Leyenda', normal: { momentumMaxDelta: 10 }, elite: { addEscapes: 1 } },
    ],
    bossScaling: { rank: 'Campeón Nacional', momentumMaxDelta: 10 },
  },
  {
    name: 'Campeonato Mundial',
    encounters: {
      normal: ['sombra', 'big_mama', 'iron_mike', 'mascaras', 'dr_dolor', 'venom'],
      elite: ['la_parca', 'mercenarios', 'reyes'],
      boss: ['rex'],
    },
    enemyScaling: [
      { fromRow: 0, rank: 'Leyenda', normal: { momentumMaxDelta: 20 }, elite: { momentumMaxDelta: 10 } },
      { fromRow: 4, rank: 'Ídolo', normal: { momentumMaxDelta: 10 }, elite: { addEscapes: 1 } },
    ],
    bossScaling: { rank: 'Campeón Mundial' },
  },
];

// Niveles de campeonato (dificultad acumulativa, como la Ascensión de Slay the Spire).
// Ganar una gira con un luchador desbloquea el siguiente nivel para ese luchador.
const LEVELS = [
  { name: 'Debut', desc: 'Las reglas normales.' },
  { name: 'Rivales motivados', desc: 'Los rivales normales y élite necesitan 10 Momentum menos para cubrirte.', mods: { momentumMaxDelta: -10 } },
  { name: 'Élites curtidos', desc: 'Las élites tienen un escape más en su pila.', mods: { eliteAddEscapes: 1 } },
  { name: 'Lesión de inicio', desc: 'Empiezas la gira con una Lesión.', mods: { startInjuries: 1 } },
  { name: 'Jefes de leyenda', desc: 'Los jefes tienen un escape más y empiezan con 15 Momentum.', mods: { bossAddEscapes: 1, bossStartMomentum: 15 } },
  { name: 'Bolsa recortada', desc: 'Ganas un 25 % menos de oro y la tienda es un 20 % más cara.', mods: { goldMult: 0.75, priceMult: 1.2 } },
];

export const RUN = Object.freeze({
  levels: LEVELS,
  acts: ACTS,
  // Al ganar al jefe de un acto: oro extra, reliquia, carta (rarezas de élite) y curación de todas las Lesiones.
  actReward: { gold: 60, healInjuries: true },
  startGold: 60,
  // Objetos de esquina: huecos, probabilidad de que caiga uno tras ganar, y precios en la tienda.
  items: { slots: 3, dropChance: { normal: 0.4, elite: 1, boss: 1 }, prices: { common: 50, uncommon: 75 }, inShop: 2 },
  // Derrotas que aguanta la gira. Con 1, perder un combate termina la partida (decisión de diseño).
  defeatsAllowed: 1,
  map: {
    rows: 8,
    minWidth: 2,
    maxWidth: 4,
    branchChance: 0.4,
    eliteFromRow: 2,
    firstRow: 'combat',
    lastRow: 'rest',
    weights: { combat: 38, elite: 10, event: 18, shop: 9, training: 10, doctor: 7, rest: 8 },
  },
  // Atajos al primer acto (compatibilidad).
  encounters: ACTS[0].encounters,
  enemyScaling: ACTS[0].enemyScaling,
  bossScaling: ACTS[0].bossScaling,
  gold: { normal: [20, 35], elite: [45, 65], boss: [100, 100] },
  cardChoices: 3,
  rarityWeights: { common: 60, uncommon: 30, rare: 10 },
  eliteRarityWeights: { common: 25, uncommon: 50, rare: 25 },
  prices: {
    card: { common: 45, uncommon: 70, rare: 110 },
    relic: { common: 120, uncommon: 160, rare: 210 },
    removal: 70,
    upgradedMarkup: 30,
  },
  shop: { cards: 5, relics: 2, upgradedChance: 0.2 },
  // Lesiones: si terminas un combate con al menos `stunThreshold` STUN en tu mazo, te llevas una Lesión permanente.
  injury: { stunThreshold: 5, perCombat: 1 },
  rest: { healInjuries: 1, nextCombatHeat: 15 },
});

export const NODE_INFO = Object.freeze({
  combat: { name: 'Combate', icon: '🥊', desc: 'Un rival normal. Recompensa: oro y una carta.' },
  elite: { name: 'Élite', icon: '💀', desc: 'Un rival duro. Más oro, una carta mejor y una reliquia.' },
  boss: { name: 'Campeón', icon: '👑', desc: 'El combate por el título.' },
  event: { name: 'Evento', icon: '❔', desc: 'Algo pasa entre bastidores…' },
  shop: { name: 'Tienda', icon: '🛒', desc: 'Compra cartas y reliquias, o quita cartas de tu mazo.' },
  training: { name: 'Entrenamiento', icon: '🏋️', desc: 'Mejora una carta de tu mazo.' },
  doctor: { name: 'Médico', icon: '🩺', desc: 'Cura todas tus Lesiones o quita una carta de tu mazo.' },
  rest: { name: 'Descanso', icon: '🛏️', desc: 'Cura una Lesión o sal al siguiente combate con Heat extra.' },
});

// Cartas que pueden salir como recompensa, por luchador.
const SHARED = {
  common: ['sidestep', 'taunt', 'second_wind', 'shake_off', 'full_block', 'kick_out', 'rope_break', 'exaggerate'],
  uncommon: ['momentum_shift', 'reversal', 'finisher_pin', 'publico', 'hulk_up', 'slow_count'],
  rare: ['leyenda', 'no_sell'],
};
export const REWARD_POOLS = Object.freeze({
  kid_maniac: {
    common: [...SHARED.common, 'combo_jabs', 'chop', 'low_kick', 'superkick', 'small_package', 'irish_whip', 'one_two', 'counter_punch', 'feint'],
    uncommon: [...SHARED.uncommon, 'flurry', 'discus_punch', 'suicide_dive', 'ritmo', 'uppercut', 'crowd_combo', 'rapid_fire', 'knockout_punch'],
    rare: [...SHARED.rare, 'maniac_combo', 'tornado_ddt', 'combo_infinito', 'chain_pin'],
  },
  duque: {
    common: [...SHARED.common, 'brass_knuckles', 'low_blow', 'argue_ref', 'eye_poke', 'distract_ref', 'chop', 'rake_back'],
    uncommon: [...SHARED.uncommon, 'heel_heat', 'on_the_edge', 'tights_rollup', 'smooth_operator', 'feet_ropes', 'fake_injury'],
    rare: [...SHARED.rare, 'steel_chair_card', 'bribe', 'tornado_ddt', 'belt_shot'],
  },
  icaro: {
    common: [...SHARED.common, 'quick_kick', 'rope_bounce', 'moonsault', 'hurricanrana', 'contortion', 'top_rope', 'leap', 'crossbody', 'missile_dropkick'],
    uncommon: [...SHARED.uncommon, 'plancha', 'shooting_star', 'balance', 'lucha_libre', 'climb', 'springboard', 'splash_450', 'cartwheel'],
    rare: [...SHARED.rare, 'phoenix_splash', 'aerial_ace', 'tornado_ddt', 'aerial_pin'],
  },
  titan: {
    common: [...SHARED.common, 'bear_hug', 'full_nelson', 'chin_lock', 'suplex', 'shoulder_block', 'flex_pose', 'spinebuster', 'iron_claw', 'waist_lock'],
    uncommon: [...SHARED.uncommon, 'powerbomb', 'german_suplex', 'crushing_grip', 'iron_grip', 'headlock', 'sleeper_hold', 'torture_rack'],
    rare: [...SHARED.rare, 'gorilla_press', 'brute_force', 'tornado_ddt', 'slam_pin'],
  },
});
