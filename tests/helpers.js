import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';

export const kid = CHARACTERS.kid_maniac;

export const DUMMY = {
  id: 'dummy', name: 'Dummy', escapes: ['kick_out', 'kick_out', 'kick_out'], momentumMax: 100, startMomentum: 0, passives: [],
  moves: { wait: { name: 'Esperar', intent: 'buff', momentum: 0 }, hit: { name: 'Golpe', intent: 'attack', stun: 3, momentum: 10 } },
  ai: { cycle: ['wait'], start: 0 },
};

export function makeCombat({ enemies = [DUMMY], deck, ...rest } = {}) {
  const c = new Combat({ character: { ...kid, passives: [] }, deck: deck ?? Array(10).fill('jab'), enemies, seed: 7, ...rest });
  c.start();
  return c;
}

export function setHand(c, ids) {
  c.player.zones.hand = ids.map(c.makeCard);
  return c.player.zones.hand.slice();
}

export const uid = (c, id) => c.player.zones.hand.find((x) => x.id === id).uid;
export const play = (c, id, target) => c.playCard(uid(c, id), target);
export const allPlayerCards = (c) => { const z = c.player.zones; return [...z.drawPile, ...z.hand, ...z.discard, ...z.removed]; };
