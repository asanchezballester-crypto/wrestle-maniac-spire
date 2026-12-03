import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES } from '../src/data/enemies.js';
import { RUN } from '../src/data/run.js';
import { findNode } from '../src/run/map.js';
import * as R from '../src/run/run.js';

const kid = CHARACTERS.kid_maniac;

test('los modificadores de nivel se acumulan', () => {
  assert.deepEqual(R.levelMods(0), { momentumMaxDelta: 0, eliteAddEscapes: 0, startInjuries: 0, bossAddEscapes: 0, bossStartMomentum: 0, goldMult: 1, priceMult: 1 });
  const m = R.levelMods(RUN.levels.length - 1);
  assert.equal(m.momentumMaxDelta, -10);
  assert.equal(m.eliteAddEscapes, 1);
  assert.equal(m.startInjuries, 1);
  assert.equal(m.bossAddEscapes, 1);
  assert.equal(m.goldMult, 0.75);
});

test('nivel 1: los rivales necesitan menos Momentum (los jefes no)', () => {
  const base = R.scaledEnemy(ENEMIES.brutus, 'normal', 7, 0);
  const lv1 = R.scaledEnemy(ENEMIES.brutus, 'normal', 7, 0, RUN, 1);
  assert.equal(lv1.momentumMax, base.momentumMax - 10);
  const boss = R.scaledEnemy(ENEMIES.vile, 'boss', 8, 0, RUN, 1);
  assert.equal(boss.momentumMax, R.scaledEnemy(ENEMIES.vile, 'boss', 8, 0).momentumMax);
});

test('nivel 2 y 4: escapes extra para élites y jefes; los jefes empiezan con Momentum', () => {
  assert.equal(R.scaledEnemy(ENEMIES.butcher, 'elite', 7, 0, RUN, 2).escapes.length, R.scaledEnemy(ENEMIES.butcher, 'elite', 7, 0).escapes.length + 1);
  const boss = R.scaledEnemy(ENEMIES.vile, 'boss', 8, 0, RUN, 4);
  assert.equal(boss.escapes.length, R.scaledEnemy(ENEMIES.vile, 'boss', 8, 0).escapes.length + 1);
  assert.equal(boss.startMomentum, ENEMIES.vile.startMomentum + 15);
});

test('nivel 3: empiezas con una Lesión', () => {
  assert.equal(R.injuryCount(R.createRun({ character: kid, seed: 1, level: 3 })), 1);
  assert.equal(R.injuryCount(R.createRun({ character: kid, seed: 1, level: 2 })), 0);
});

test('nivel 5: menos oro y tienda más cara', () => {
  const cheap = R.createRun({ character: kid, seed: 2, level: 0 });
  const dear = R.createRun({ character: kid, seed: 2, level: 5 });
  for (const run of [cheap, dear]) {
    const n = R.availableNodes(run)[0];
    findNode(run.map, n.id).type = 'shop';
    R.enterNode(run, n.id);
  }
  assert.ok(dear.shop.relics[0].price > cheap.shop.relics[0].price || dear.shop.cards[0].price > cheap.shop.cards[0].price);
});

test('el combate de la gira usa el nivel de la partida', () => {
  const run = R.createRun({ character: kid, seed: 3, level: 1 });
  R.enterNode(run, R.availableNodes(run)[0].id);
  const setup = R.combatSetup(run, kid);
  const foe = setup.enemies[0];
  const withoutLevel = R.scaledEnemy(ENEMIES[foe.id], 'normal', 0, 0);
  assert.equal(foe.momentumMax, withoutLevel.momentumMax - 10);
});
