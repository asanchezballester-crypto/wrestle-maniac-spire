// Cartas y reliquias que se apoyan en vender el golpe, la Remontada y «a la de tres».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY } from './helpers.js';
import { RULES } from '../src/data/config.js';
import { RELIC_IDS } from '../src/data/modifiers.js';
import { REWARD_POOLS } from '../src/data/run.js';

const ESCAPER = { ...DUMMY, escapes: ['kick_out', 'kick_out', 'kick_out', 'kick_out'] };

test('Exagerar el Golpe: mete un STUN en tu mano que puedes vender', () => {
  const c = makeCombat();
  setHand(c, ['exaggerate']);
  play(c, 'exaggerate');
  assert.equal(c.player.zones.hand.filter((x) => x.id === 'stun').length, 1);
  assert.equal(c.player.heat, 5);
  play(c, 'stun');
  assert.equal(c.player.comeback, 1);
});

test('Hulk-Up suma Remontada y puede hacerla saltar', () => {
  const c = makeCombat({ deck: Array(20).fill('jab') });
  c.player.comeback = RULES.comebackThreshold - 1;
  c.player.energy = 5;
  setHand(c, ['hulk_up']);
  const ev = play(c, 'hulk_up');
  assert.ok(ev.some((e) => e.type === 'comeback'));
  assert.equal(c.player.guard, 3);
  assert.equal(c.player.comeback, 0);
});

test('Ni Me Ha Dolido: vender mete STUN al rival con más Momentum', () => {
  const c = makeCombat({ enemies: [DUMMY, { ...DUMMY, id: 'dummy2' }] });
  c.player.energy = 10;
  c.enemies[1].momentum = 40;
  setHand(c, ['no_sell', 'stun']);
  play(c, 'no_sell');
  play(c, 'stun');
  assert.equal(c.pileStun(c.enemies[1]), 2);
  assert.equal(c.pileStun(c.enemies[0]), 0);
});

test('Cuenta Lenta abarata sujetar y el último aliento', () => {
  const c = makeCombat();
  setHand(c, ['slow_count']);
  play(c, 'slow_count');
  assert.equal(c.holdCost(0), RULES.holdCost - 10);
  assert.equal(c.breathCost(0), RULES.breathCost - 10);
});

test('Silbato Roto: se puede sujetar la pierna a la de dos', () => {
  const c = makeCombat({ relics: ['broken_whistle'] });
  assert.equal(c.holdFromCount(), RULES.holdFromCount - 1);
  // Con 4 escapes el primero sale en la carta 1: aún no se ofrece.
  const counts = [];
  const d = makeCombat({ enemies: [ESCAPER], relics: ['broken_whistle'], decide: (p) => { counts.push(p.count); return true; } });
  d.player.heat = 100;
  setHand(d, ['hook_the_leg']);
  play(d, 'hook_the_leg');
  assert.ok(counts.every((n) => n >= 2));
});

test('Cinturón Hardcore: cada STUN recibido da Heat', () => {
  const c = makeCombat({ relics: ['hardcore_belt'], enemies: [{ ...DUMMY, ai: { cycle: ['hit'], start: 0 } }] });
  c.endTurn();
  assert.equal(c.player.heat, 3 * 2);
});

test('Megáfono: la Remontada salta con un STUN vendido menos', () => {
  const c = makeCombat({ relics: ['megaphone'], deck: Array(20).fill('jab') });
  c.player.energy = 10;
  setHand(c, ['stun', 'stun']);
  play(c, 'stun');
  const ev = play(c, 'stun');
  assert.equal(c.comebackThreshold(), RULES.comebackThreshold - 1);
  assert.ok(ev.some((e) => e.type === 'comeback'));
});

test('las piezas nuevas están en las recompensas y la lista de reliquias', () => {
  for (const id of ['broken_whistle', 'hardcore_belt', 'megaphone']) assert.ok(RELIC_IDS.includes(id));
  for (const pool of Object.values(REWARD_POOLS)) {
    const all = Object.values(pool).flat();
    for (const id of ['exaggerate', 'hulk_up', 'slow_count', 'no_sell']) assert.ok(all.includes(id), id);
  }
});
