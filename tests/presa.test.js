import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';

test('los Agarres acumulan Presa y el Slam la consume escalando el STUN', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['headlock', 'headlock', 'body_slam']);
  play(c, 'headlock');
  play(c, 'headlock');
  assert.equal(c.enemies[0].presa, 4);
  play(c, 'body_slam'); // 1 + 4 = 5 STUN
  assert.equal(c.pileStun(c.enemies[0]), 5);
  assert.equal(c.enemies[0].presa, 0);
});

test('la Presa dura entre turnos pero baja 1 al final del turno del rival', () => {
  const c = makeCombat();
  setHand(c, ['headlock']);
  play(c, 'headlock');
  c.endTurn();
  assert.equal(c.enemies[0].presa, 1);
});

test('Presa de Hierro: el rival ya no se zafa', () => {
  const c = makeCombat();
  setHand(c, ['iron_grip', 'headlock']);
  play(c, 'iron_grip');
  play(c, 'headlock');
  c.endTurn();
  assert.equal(c.enemies[0].presa, 2);
});

test('German Suplex agota un escape con Presa 4+', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['headlock', 'headlock', 'german_suplex']);
  play(c, 'headlock'); play(c, 'headlock');
  play(c, 'german_suplex');
  assert.equal(c.pileInfo(c.enemies[0]).escapes, 2);
});

test('Fuerza Bruta: los Slams meten +1 STUN', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['brute_force', 'suplex']);
  play(c, 'brute_force');
  play(c, 'suplex'); // 1 + 0 Presa + 1
  assert.equal(c.pileStun(c.enemies[0]), 2);
});

test('la Contrallave del Profesor también revierte agarres', () => {
  const c = makeCombat({ enemies: [ENEMIES.profesor] });
  c.enemies[0].statuses.add('counter');
  setHand(c, ['headlock']);
  play(c, 'headlock');
  assert.equal(c.enemies[0].presa, 0);
});

test('Piel de Roca: Titán empieza con Guardia 3', () => {
  const c = new Combat({ character: CHARACTERS.titan, enemies: [ENEMIES.brutus], seed: 2 });
  c.start();
  assert.equal(c.player.guard, 3);
});

test('Titán: combates completos contra todos los encuentros sin errores', () => {
  for (const enc of Object.values(ENCOUNTERS)) {
    const c = new Combat({ character: CHARACTERS.titan, deck: CHARACTERS.titan.testDeck, enemies: enc.enemies.map((id) => ENEMIES[id]), seed: 4 });
    c.start();
    for (let t = 0; t < 25 && !c.isOver; t++) c.endTurn();
    assert.ok(c.turn > 1);
  }
});
