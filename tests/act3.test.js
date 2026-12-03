import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { RUN } from '../src/data/run.js';
import * as R from '../src/run/run.js';

const quiet = (def) => ({ ...def, ai: { cycle: [Object.keys(def.moves).find((m) => !def.moves[m].stun) ?? Object.keys(def.moves)[0]], start: 0 } });

test('la gira tiene tres actos y el Campeonato Mundial termina con Rex', () => {
  assert.equal(RUN.acts.length, 3);
  assert.deepEqual(RUN.acts[2].encounters.boss, ['rex']);
  assert.deepEqual(RUN.acts[1].encounters.boss, ['kaiser']);
  for (const act of RUN.acts) for (const ids of Object.values(act.encounters)) for (const id of ids) assert.ok(ENCOUNTERS[id], id);
});

test('escalado del acto 3: rango Ídolo y un escape extra en las élites', () => {
  const e = R.scaledEnemy(ENEMIES.la_parca, 'elite', 6, 2);
  assert.equal(e.rank, 'Ídolo');
  assert.equal(e.escapes.length, ENEMIES.la_parca.escapes.length + 1);
});

test('Hombre de Hierro: Iron Mike se quita 1 STUN al empezar su turno', () => {
  const c = makeCombat({ enemies: [quiet(ENEMIES.iron_mike)] });
  c.player.energy = 10;
  setHand(c, ['jab', 'jab', 'jab']);
  play(c, 'jab'); play(c, 'jab'); play(c, 'jab');
  const before = c.pileStun(c.enemies[0]);
  assert.ok(before > 0);
  c.endTurn();
  assert.equal(c.pileStun(c.enemies[0]), before - 1);
});

test('Silencio Sepulcral: La Parca te quita 5 Heat si pasas de 25, nunca por debajo', () => {
  const c = makeCombat({ enemies: [quiet(ENEMIES.la_parca)] });
  c.player.heat = 40;
  c.endTurn();
  assert.equal(c.player.heat, 35);
  c.player.heat = 27;
  c.endTurn();
  assert.equal(c.player.heat, 25);
  c.endTurn();
  assert.equal(c.player.heat, 25);
});

test('Voluntad de Hierro: el Káiser se recupera la primera vez que escapa', () => {
  const c = makeCombat({ enemies: [quiet(ENEMIES.kaiser)] });
  const k = c.enemies[0];
  for (let n = 0; n < 6; n++) k.pile.push(c.makeCard('stun'));
  const ev = [];
  c._enemyHooks(k, 'onEnemyEscaped', ev);
  assert.equal(c.pileStun(k), 3);
  assert.equal(k.guard, 3);
  c._enemyHooks(k, 'onEnemyEscaped', ev);
  assert.equal(c.pileStun(k), 3); // solo una vez
});

test('rivales nuevos: combates completos con los cuatro luchadores sin errores', () => {
  const ids = ['kaiser', 'sombra', 'big_mama', 'iron_mike', 'la_parca', 'mercenarios'];
  for (const ch of Object.values(CHARACTERS)) for (const id of ids) {
    const c = new Combat({ character: ch, deck: ch.testDeck, enemies: ENCOUNTERS[id].enemies.map((e) => ENEMIES[e]), seed: 3 });
    c.start();
    for (let t = 0; t < 20 && !c.isOver; t++) c.endTurn();
    assert.ok(c.turn > 1);
  }
});

test('los eventos de las pasivas rivales identifican al rival por su uid (la interfaz lo busca así)', () => {
  const c = makeCombat({ enemies: [ENEMIES.pixel] });
  const e = c.enemies[0];
  const ev = [];
  c._enemyHooks(e, 'onEnemyEscaped', ev);
  const g = ev.find((x) => x.type === 'enemyGuard');
  assert.equal(g.enemyId, e.uid);
  assert.ok(c.enemy(g.enemyId));
});
