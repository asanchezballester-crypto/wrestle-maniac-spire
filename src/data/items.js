// Objetos de esquina: de un solo uso, te los pasa tu mánager durante la gira (como las pociones de Slay the Spire).
// Se usan en tu turno sin gastar energía. target: 'enemy' | 'none'.
// Efectos: stun (ignoreGuard), heat, guard, energy, draw, momentum, cleanse (quita STUN de tu mazo), addHand (carta a la mano).

export const ITEMS = Object.freeze({
  steel_chair: {
    id: 'steel_chair', name: 'Silla de Acero', icon: '🪑', rarity: 'common', target: 'enemy',
    desc: 'Mete 4 STUN a un rival, ignorando su Guardia.',
    effects: [{ type: 'stun', amount: 4, ignoreGuard: true }],
  },
  manager_water: {
    id: 'manager_water', name: 'Agua del Mánager', icon: '💧', rarity: 'common', target: 'none',
    desc: 'Quita 3 STUN de tu mazo, mano y descarte.',
    effects: [{ type: 'cleanse', amount: 3 }],
  },
  energy_drink_can: {
    id: 'energy_drink_can', name: 'Lata Energética', icon: '🥫', rarity: 'common', target: 'none',
    desc: '+2 de energía este turno.',
    effects: [{ type: 'energy', amount: 2 }],
  },
  wet_towel: {
    id: 'wet_towel', name: 'Toalla Mojada', icon: '🧻', rarity: 'common', target: 'none',
    desc: 'Guardia 6.',
    effects: [{ type: 'guard', amount: 6 }],
  },
  hype_mic: {
    id: 'hype_mic', name: 'Micro del Público', icon: '🎤', rarity: 'uncommon', target: 'none',
    desc: '+25 Heat.',
    effects: [{ type: 'heat', amount: 25 }],
  },
  game_tape: {
    id: 'game_tape', name: 'Cinta de Vídeo', icon: '📼', rarity: 'common', target: 'none',
    desc: 'Roba 3 cartas.',
    effects: [{ type: 'draw', amount: 3 }],
  },
  manager_shout: {
    id: 'manager_shout', name: 'Grito del Mánager', icon: '📢', rarity: 'uncommon', target: 'enemy',
    desc: 'El rival pierde 30 Momentum.',
    effects: [{ type: 'momentum', amount: -30 }],
  },
  greased_rope: {
    id: 'greased_rope', name: 'Cuerda Engrasada', icon: '🪢', rarity: 'uncommon', target: 'none',
    desc: 'Añade un Kick Out a tu mano y otro a tu mazo.',
    effects: [{ type: 'addHand', cardId: 'kick_out' }, { type: 'addDeck', cardId: 'kick_out' }],
  },
});

export const ITEM_IDS = Object.freeze(Object.keys(ITEMS));
