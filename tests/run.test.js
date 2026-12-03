import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../src/data/characters.js';
import { CARDS } from '../src/data/cards.js';
import { RUN, REWARD_POOLS } from '../src/data/run.js';
import { ENEMIES } from '../src/data/enemies.js';
import { RELIC_IDS } from '../src/data/modifiers.js';
import { Combat } from '../src/engine/combat.js';
import { allNodes, findNode } from '../src/run/map.js';
import * as R from '../src/run/run.js';

const kid = CHARACTERS.kid_maniac;
const newRun = (seed = 7, character = kid) => R.createRun({ character, seed });

function enterAs(run, type) {
  const node = R.availableNodes(run)[0];
  findNode(run.map, node.id).type = type;
  return R.enterNode(run, node.id);
}

function endedCombat(run, winner, { stun = 0 } = {}) {
  const c = new Combat(R.combatSetup(run, kid));
  c.start();
  for (let i = 0; i < stun; i++) c.player.zones.drawPile.push(c.makeCard('stun'));
  c.phase = 'over';
  c.winner = winner;
  return c;
}

test('mapa conectado que termina en el jefe', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const run = newRun(seed);
    const { rows, boss } = run.map;
    for (let r = 1; r < rows.length; r++) for (const n of rows[r]) assert.ok(rows[r - 1].some((p) => p.next.includes(n.id)));
    for (const n of rows.at(-1)) assert.deepEqual(n.next, [boss.id]);
    assert.ok(allNodes(run.map).every((n) => n.next.every((id) => findNode(run.map, id))));
  }
});

test('ganar un combate: oro y elegir 1 de 3 cartas del pool del luchador', () => {
  const run = newRun();
  enterAs(run, 'combat');
  const gold = run.gold;
  R.finishCombat(run, endedCombat(run, 'player'));
  assert.equal(run.status, 'reward');
  assert.ok(run.gold > gold);
  const pool = Object.values(REWARD_POOLS.kid_maniac).flat();
  assert.ok(run.rewards.cards.every((id) => pool.includes(id)));
  R.takeRewardCard(run, run.rewards.cards[0]);
  assert.throws(() => R.takeRewardCard(run, run.rewards.cards[1]));
});

test('Titán recibe recompensas de su propio pool', () => {
  const run = newRun(9, CHARACTERS.titan);
  enterAs(run, 'combat');
  R.finishCombat(run, endedCombat(run, 'player'));
  const pool = Object.values(REWARD_POOLS.titan).flat();
  assert.ok(run.rewards.cards.every((id) => pool.includes(id)));
});

test('los élites dan reliquia; el jefe del acto 1 abre el acto 2; el del acto 2 abre el 3; el jefe final gana la gira', () => {
  const run = newRun();
  enterAs(run, 'elite');
  R.finishCombat(run, endedCombat(run, 'player'));
  assert.ok(RELIC_IDS.includes(run.rewards.relic));
  R.takeRewardRelic(run);
  R.leaveNode(run);
  run.deck.push('injury');
  enterAs(run, 'boss');
  assert.equal(run.encounter.id, run.bossId);
  assert.ok(RUN.acts[0].encounters.boss.includes(run.bossId));
  R.finishCombat(run, endedCombat(run, 'player'));
  // Fin del acto 1: recompensa grande, curación y nuevo mapa.
  assert.equal(run.status, 'reward');
  assert.equal(run.rewards.actComplete, true);
  assert.ok(run.rewards.relic);
  assert.equal(R.injuryCount(run), 0);
  const oldMap = run.map;
  R.leaveNode(run);
  assert.equal(run.act, 1);
  assert.equal(run.status, 'map');
  assert.notDeepEqual(run.map, oldMap);
  assert.equal(run.bossId, 'kaiser');
  // Acto 2: los rivales salen de su propio pool.
  enterAs(run, 'combat');
  assert.ok(RUN.acts[1].encounters.normal.includes(run.encounter.id));
  run.status = 'map';
  enterAs(run, 'boss');
  R.finishCombat(run, endedCombat(run, 'player'));
  // Fin del acto 2: se abre el Campeonato Mundial (acto 3, jefe final Rex).
  assert.equal(run.rewards.actComplete, true);
  R.leaveNode(run);
  assert.equal(run.act, 2);
  assert.equal(run.bossId, 'rex');
  enterAs(run, 'elite');
  assert.ok(RUN.acts[2].encounters.elite.includes(run.encounter.id));
  run.status = 'map';
  enterAs(run, 'boss');
  R.finishCombat(run, endedCombat(run, 'player'));
  assert.equal(run.status, 'won');
});

test('escalado del acto 2: leyendas con un escape extra en las élites', () => {
  const legend = R.scaledEnemy(ENEMIES.butcher, 'elite', 6, 1);
  assert.equal(legend.rank, 'Leyenda');
  assert.equal(legend.escapes.length, ENEMIES.butcher.escapes.length + 1);
});

test('una sola derrota termina la gira', () => {
  const run = newRun();
  enterAs(run, 'combat');
  R.finishCombat(run, endedCombat(run, 'enemy'));
  assert.equal(run.status, 'lost');
});

test('acabar con mucho STUN deja una Lesión; el médico la cura', () => {
  const run = newRun();
  enterAs(run, 'combat');
  R.finishCombat(run, endedCombat(run, 'player', { stun: RUN.injury.stunThreshold }));
  assert.equal(R.injuryCount(run), 1);
  R.leaveNode(run);
  enterAs(run, 'doctor');
  R.doctorHeal(run);
  assert.equal(R.injuryCount(run), 0);
});

test('los rivales novatos tienen menos escapes y más margen de Momentum', () => {
  const rookie = R.scaledEnemy(ENEMIES.brutus, 'normal', 0);
  const star = R.scaledEnemy(ENEMIES.brutus, 'normal', 7);
  assert.equal(rookie.rank, 'Novato');
  assert.ok(rookie.escapes.length < star.escapes.length);
  assert.ok(rookie.momentumMax > star.momentumMax);
  assert.equal(ENEMIES.brutus.escapes.length, 3); // el original no cambia
});

test('el descanso da Heat al siguiente combate', () => {
  const run = newRun();
  enterAs(run, 'rest');
  R.restHype(run);
  enterAs(run, 'combat');
  const c = new Combat(R.combatSetup(run, kid));
  c.start();
  assert.equal(c.player.heat, RUN.rest.nextCombatHeat);
});

test('las reliquias de la gira entran en el combate', () => {
  const c = new Combat({ character: kid, enemies: [ENEMIES.brutus], seed: 3, relics: ['protein_shake', 'knee_pads', 'championship_belt', 'energy_drink'] });
  c.start();
  assert.equal(c.player.heat, 10);
  assert.equal(c.player.guard, 3);
  assert.equal(c.player.energy, 4);
  const z = c.player.zones;
  assert.equal([...z.drawPile, ...z.hand].filter((x) => x.id === 'kick_out').length, 3);
});

test('tienda y entrenamiento', () => {
  const run = newRun();
  enterAs(run, 'shop');
  run.gold = 1000;
  const size = run.deck.length;
  R.buyCard(run, 0);
  R.buyRelic(run, 0);
  R.buyRemoval(run, 0);
  assert.equal(run.deck.length, size);
  assert.equal(run.relics.length, 1);
  R.leaveNode(run);
  enterAs(run, 'training');
  const i = run.deck.indexOf('jab');
  R.trainingUpgrade(run, i);
  assert.equal(run.deck[i], 'jab+');
  assert.ok(CARDS['jab+']);
});

test('eventos: aplican sus efectos', () => {
  const run = newRun();
  enterAs(run, 'event');
  run.event.id = 'promoter';
  const gold = run.gold;
  R.resolveEvent(run, 0);
  assert.equal(run.gold, gold + 75);
  assert.equal(R.injuryCount(run), 1);
});

test('Árbitro Comprado: anula tu primera cobertura y la carta vuelve a la mano', () => {
  const c = new Combat({ character: kid, enemies: [ENEMIES.vile], seed: 3 });
  c.start();
  c.player.heat = 60;
  c.player.zones.hand = [c.makeCard('hook_the_leg')];
  const ev = c.playCard(c.player.zones.hand[0].uid);
  assert.ok(ev.some((e) => e.type === 'pinCancelled'));
  assert.equal(c.player.zones.hand[0].id, 'hook_the_leg');
  assert.equal(c.player.energy, 2);
});
