import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { CARDS } from '../src/data/cards.js';
import { REWARD_POOLS } from '../src/data/run.js';
import { RELIC_IDS } from '../src/data/modifiers.js';

// Rival con pila sin escapes: la cobertura siempre gana, así medimos el STUN que entra antes.
const NO_ESCAPE = { ...DUMMY, escapes: [] };
const BIG = { ...DUMMY, escapes: Array(30).fill('kick_out') };

test('Combo y Cuenta: mete 1 STUN por Cadena antes de la cuenta', () => {
  const c = makeCombat({ enemies: [BIG] });
  c.player.energy = 10; c.player.heat = 50;
  setHand(c, ['jab', 'jab', 'jab', 'chain_pin']);
  play(c, 'jab'); play(c, 'jab'); play(c, 'jab');
  const before = c.pileStun(c.enemies[0]);
  play(c, 'chain_pin');
  assert.equal(c.pileStun(c.enemies[0]) - before, 3);
});

test('Powerslam y Cuenta: STUN por Presa; Moonsault y Cuenta: STUN por Altura', () => {
  const t = makeCombat({ enemies: [BIG] });
  t.player.energy = 10; t.player.heat = 50;
  t.enemies[0].presa = 4;
  setHand(t, ['slam_pin']);
  play(t, 'slam_pin');
  assert.equal(t.pileStun(t.enemies[0]), 4);

  const i = makeCombat({ enemies: [BIG] });
  i.player.energy = 10; i.player.heat = 50; i.player.altura = 3;
  setHand(i, ['aerial_pin']);
  play(i, 'aerial_pin');
  assert.equal(i.pileStun(i.enemies[0]), 3);
});

test('las coberturas de combo exigen 45 Heat (35 mejoradas)', () => {
  for (const id of ['chain_pin', 'slam_pin', 'aerial_pin']) {
    assert.equal(CARDS[id].heatReq, 45);
    assert.equal(CARDS[id + '+'].heatReq, 35);
  }
  const c = makeCombat({ enemies: [NO_ESCAPE] });
  c.player.heat = 40;
  setHand(c, ['chain_pin']);
  assert.equal(c.canPlay(c.player.zones.hand[0].uid).ok, false);
});

test('Torture Rack mete STUN por Presa sin consumirla', () => {
  const c = makeCombat();
  c.enemies[0].presa = 1;
  setHand(c, ['torture_rack']);
  play(c, 'torture_rack');
  assert.equal(c.enemies[0].presa, 3);
  assert.equal(c.pileStun(c.enemies[0]), 2); // 1 + la Presa que había antes
});

test('Cinturonazo: 5 STUN y +6 Sospecha', () => {
  const c = makeCombat();
  setHand(c, ['belt_shot']);
  play(c, 'belt_shot');
  assert.equal(c.pileStun(c.enemies[0]), 5);
  assert.equal(c.player.sospecha, 6);
});

test('reliquias nuevas: Contrato por el Título baja el Heat de cobertura; Bolsa de Hielo quita STUN', () => {
  assert.ok(['foam_finger', 'ice_pack', 'title_contract'].every((id) => RELIC_IDS.includes(id)));
  const c = new Combat({ character: { ...CHARACTERS.kid_maniac, passives: [] }, deck: Array(10).fill('jab'), enemies: [DUMMY], seed: 1, relics: ['title_contract', 'ice_pack'] });
  c.start();
  c.player.heat = 30;
  setHand(c, ['hook_the_leg']);
  assert.equal(c.canPlay(c.player.zones.hand[0].uid).ok, true); // 40 − 10
  for (let n = 0; n < 6; n++) c.player.zones.drawPile.push(c.makeCard('stun'));
  const before = c.playerStun();
  c.endTurn();
  assert.equal(c.playerStun(), before - 1);
});

test('todas las cartas nuevas están en el pool de su luchador', () => {
  const pool = (ch) => Object.values(REWARD_POOLS[ch]).flat();
  for (const [ch, ids] of Object.entries({ kid_maniac: ['feint', 'knockout_punch', 'chain_pin'], titan: ['waist_lock', 'torture_rack', 'slam_pin'],
    icaro: ['missile_dropkick', 'cartwheel', 'aerial_pin'], duque: ['rake_back', 'fake_injury', 'belt_shot'] })) {
    for (const id of ids) assert.ok(pool(ch).includes(id), `${ch}: ${id}`);
  }
});
