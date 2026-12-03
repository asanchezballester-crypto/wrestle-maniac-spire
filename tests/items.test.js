import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY, kid } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { RUN } from '../src/data/run.js';
import { ITEM_IDS } from '../src/data/items.js';
import { findNode } from '../src/run/map.js';
import * as R from '../src/run/run.js';

const withItems = (items, extra = {}) => {
  const c = new Combat({ character: { ...kid, passives: [] }, enemies: [DUMMY], seed: 3, items, ...extra });
  c.start();
  return c;
};

test('Silla de Acero: 4 STUN ignorando la Guardia, sin gastar energía, y se gasta', () => {
  const c = withItems(['steel_chair']);
  c.enemies[0].guard = 5;
  c.useItem(0);
  assert.equal(c.pileStun(c.enemies[0]), 4);
  assert.equal(c.player.energy, 3);
  assert.deepEqual(c.items, []);
  assert.throws(() => c.useItem(0));
});

test('Agua del Mánager quita STUN del mazo; Lata Energética da energía', () => {
  const c = withItems(['manager_water', 'energy_drink_can']);
  c.player.zones.drawPile.push(c.makeCard('stun'), c.makeCard('stun'));
  c.player.zones.discard.push(c.makeCard('stun'), c.makeCard('stun'));
  c.useItem(0);
  assert.equal(c.playerStun(), 1);
  c.useItem(0);
  assert.equal(c.player.energy, 5);
});

test('Grito del Mánager corta una cobertura anunciada', () => {
  const c = withItems(['manager_shout']);
  c.enemies[0].momentum = 100;
  c.endTurn();
  assert.equal(c.enemies[0].intent.kind, 'pin');
  c.useItem(0);
  const ev = c.endTurn();
  assert.ok(ev.some((e) => e.type === 'pinFizzle'));
});

test('Cuerda Engrasada añade Kick Out a la mano y al mazo', () => {
  const c = withItems(['greased_rope']);
  const before = c.player.zones.hand.length;
  c.useItem(0);
  assert.equal(c.player.zones.hand.length, before + 1);
  assert.ok(c.player.zones.drawPile.some((x) => x.id === 'kick_out'));
});

test('con varios rivales, los objetos con objetivo piden elegirlo', () => {
  const c = withItems(['steel_chair'], { enemies: [DUMMY, DUMMY] });
  assert.equal(c.canUseItem(0).needsTarget, true);
  c.useItem(0, 'e1');
  assert.equal(c.pileStun(c.enemies[1]), 4);
});

test('gira: los objetos caen tras ganar, ocupan huecos y los usados se gastan', () => {
  const run = R.createRun({ character: kid, seed: 4 });
  const node = R.availableNodes(run)[0];
  findNode(run.map, node.id).type = 'elite';
  R.enterNode(run, node.id);
  const c = new Combat(R.combatSetup(run, kid));
  c.start();
  c.phase = 'over'; c.winner = 'player';
  R.finishCombat(run, c);
  assert.ok(ITEM_IDS.includes(run.rewards.item)); // las élites siempre dan objeto
  R.takeRewardItem(run);
  assert.equal(run.items.length, 1);
  run.items.push('hype_mic', 'wet_towel');
  assert.equal(R.itemsFull(run), true);
  assert.throws(() => R.addItem(run, 'steel_chair'));
  R.discardItem(run, 0);
  assert.equal(run.items.length, RUN.items.slots - 1);
});

test('gira: los objetos entran en el combate y lo usado no vuelve', () => {
  const run = R.createRun({ character: kid, seed: 4 });
  run.items = ['hype_mic', 'wet_towel'];
  R.enterNode(run, R.availableNodes(run)[0].id);
  run.status = 'combat';
  run.encounter = { id: 'brutus', tier: 'normal' };
  const c = new Combat(R.combatSetup(run, kid));
  c.start();
  c.useItem(0);
  c.phase = 'over'; c.winner = 'player';
  R.finishCombat(run, c);
  assert.deepEqual(run.items, ['wet_towel']);
});

test('tienda: vende objetos', () => {
  const run = R.createRun({ character: kid, seed: 4 });
  const node = R.availableNodes(run)[0];
  findNode(run.map, node.id).type = 'shop';
  R.enterNode(run, node.id);
  run.gold = 500;
  assert.equal(run.shop.items.length, RUN.items.inShop);
  R.buyItem(run, 0);
  assert.equal(run.items.length, 1);
});

test('cartas nuevas: Contragolpe defiende sin romper la Cadena; Combo para la Galería da Heat por Cadena', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['jab', 'counter_punch', 'crowd_combo']);
  play(c, 'jab'); play(c, 'counter_punch');
  assert.equal(c.player.chain, 2);
  assert.equal(c.player.guard, 2);
  const heat = c.player.heat;
  play(c, 'crowd_combo');
  assert.equal(c.player.heat, heat + 16);
});

test('cartas nuevas: 450 Splash escala ×3 con la Altura', () => {
  const c = makeCombat();
  c.player.energy = 10;
  c.player.heat = 30;
  setHand(c, ['top_rope', 'splash_450']);
  play(c, 'top_rope');
  play(c, 'splash_450');
  assert.equal(c.pileStun(c.enemies[0]), 7);
});
