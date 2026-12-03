// Luchadores jugables. Cada uno tendrá su mecánica de combo (comboType).

export const CHARACTERS = Object.freeze({
  kid_maniac: {
    id: 'kid_maniac',
    name: 'Kid Maniac',
    nickname: 'El Torbellino',
    style: 'STRIKER',
    comboType: 'cadena',
    passives: ['crowd_favorite'],
    deck: [
      'jab', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'guard',
      'uppercut', 'irish_whip', 'hook_the_leg', 'hook_the_leg', 'kick_out', 'kick_out', 'rope_break',
    ],
    // Mazo de pruebas para experimentar con los combos sin pasar por la progresión.
    testDeck: [
      'jab', 'jab', 'jab', 'combo_jabs', 'chop', 'guard', 'guard', 'sidestep', 'uppercut', 'superkick',
      'discus_punch', 'irish_whip', 'small_package', 'hook_the_leg', 'momentum_shift', 'ritmo',
      'maniac_combo', 'kick_out', 'kick_out', 'rope_break',
    ],
    art: { skin: '#e2a277', hair: '#2b1a12', hairStyle: 'spiky', trunks: '#e63946', accent: '#ffd166', boots: '#f1faee', build: 'normal' },
  },
  titan: {
    id: 'titan',
    name: 'Titán Ortega',
    nickname: 'La Prensa Hidráulica',
    style: 'POWERHOUSE',
    comboType: 'presa',
    passives: ['rock_skin'],
    deck: [
      'headlock', 'headlock', 'headlock', 'headlock', 'guard', 'guard', 'guard', 'guard',
      'body_slam', 'shoulder_block', 'hook_the_leg', 'hook_the_leg', 'kick_out', 'kick_out', 'rope_break',
    ],
    testDeck: [
      'headlock', 'headlock', 'bear_hug', 'full_nelson', 'chin_lock', 'crushing_grip', 'guard', 'guard', 'flex_pose',
      'body_slam', 'suplex', 'powerbomb', 'german_suplex', 'iron_grip', 'gorilla_press', 'hook_the_leg', 'hook_the_leg',
      'kick_out', 'kick_out', 'rope_break',
    ],
    art: { skin: '#a0673f', hair: '#1a1a1a', hairStyle: 'short', beard: true, trunks: '#2b2d42', accent: '#ef233c', boots: '#2b2d42', build: 'big' },
  },
  duque: {
  id: 'duque',
  name: 'Duque Malatesta',
  nickname: 'El Sinvergüenza',
  style: 'HEEL',
  comboType: 'trampa',
  passives: ['silver_tongue'],
  deck: [
    'eye_poke', 'eye_poke', 'jab', 'jab', 'jab', 'guard', 'guard', 'guard', 'guard',
    'distract_ref', 'feet_ropes', 'hook_the_leg', 'kick_out', 'kick_out', 'rope_break',
  ],
  testDeck: [
    'eye_poke', 'eye_poke', 'brass_knuckles', 'low_blow', 'jab', 'guard', 'guard', 'argue_ref', 'distract_ref',
    'heel_heat', 'on_the_edge', 'steel_chair_card', 'smooth_operator', 'feet_ropes', 'tights_rollup', 'hook_the_leg',
    'kick_out', 'kick_out', 'rope_break', 'sidestep',
  ],
  art: { skin: '#e9c9a5', hair: '#3c1518', hairStyle: 'slick', beard: true, trunks: '#3c096c', accent: '#ffd60a', boots: '#3c096c', build: 'normal', cape: '#240046' },
  },
  icaro: {
  id: 'icaro',
  name: 'Ícaro Ruiz',
  nickname: 'El Ángel Caído',
  style: 'HIGH FLYER',
  comboType: 'impulso',
  passives: ['showman'],
  deck: [
    'quick_kick', 'quick_kick', 'quick_kick', 'guard', 'guard', 'guard',
    'climb', 'climb', 'springboard', 'springboard', 'hook_the_leg', 'hook_the_leg', 'kick_out', 'kick_out', 'rope_break',
  ],
  testDeck: [
    'quick_kick', 'quick_kick', 'hurricanrana', 'guard', 'contortion', 'climb', 'climb', 'rope_bounce', 'top_rope',
    'springboard', 'moonsault', 'plancha', 'shooting_star', 'balance', 'phoenix_splash', 'hook_the_leg', 'hook_the_leg',
    'kick_out', 'kick_out', 'rope_break',
  ],
  art: { skin: '#c68b59', hair: '#111', hairStyle: 'mask', mask: '#0077b6', maskAccent: '#ffd60a', trunks: '#0077b6', accent: '#ffd60a', boots: '#ffd60a', build: 'lean' },
  },
});

export const CHARACTER_ORDER = Object.freeze(['kid_maniac', 'titan', 'icaro', 'duque']);

export const COMBO_INFO = Object.freeze({
  trampa: {
    name: 'Trampa',
    desc: 'Tus Trampas son baratas y potentes, pero suben la Sospecha del árbitro. Al final de tu turno baja 2; si llega a 10, te pilla: recibes 3 STUN y pierdes 1 de energía el turno siguiente. Distráele para ganar margen.',
  },
  impulso: {
    name: 'Impulso',
    desc: 'Las Subidas te dan Altura (máx. 3, dura entre turnos). Los Aéreos escalan con tu Altura y la consumen. Mientras tienes Altura estás expuesto: cada ataque rival te mete +1 STUN.',
  },
  presa: {
    name: 'Presa',
    desc: 'Tus Agarres acumulan Presa en el rival y dura entre turnos (pierde 1 al final de su turno, cuando se zafa). Tus Slams escalan con su Presa y la consumen entera.',
  },
  cadena: {
    name: 'Cadena',
    desc: 'Cada Golpe suma +1 a la Cadena. Los Remates escalan con ella y la consumen. Cualquier carta que no sea Golpe ni Fluida la rompe. Se reinicia al final del turno.',
  },
});
