import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { RULES } from '../src/data/config.js';

test('las Trampas suben la Sospecha y baja 2 al final del turno', () => {
  const c = makeCombat();
  setHand(c, ['eye_poke', 'eye_poke']);
  play(c, 'eye_poke'); play(c, 'eye_poke');
  assert.equal(c.player.sospecha, 4);
  assert.equal(c.pileStun(c.enemies[0]), 4);
  c.endTurn();
  assert.equal(c.player.sospecha, 4 - RULES.sospechaDecay);
});

test('si la Sospecha llega al límite, el árbitro te pilla: STUN y −1 energía el turno siguiente', () => {
  const c = makeCombat();
  c.player.sospecha = 9;
  setHand(c, ['eye_poke']);
  play(c, 'eye_poke');
  const ev = c.endTurn();
  assert.ok(ev.some((e) => e.type === 'caught'));
  assert.equal(c.player.sospecha, 0);
  assert.equal(c.playerStun(), RULES.caughtStun);
  assert.equal(c.player.energy, RULES.energyPerTurn - RULES.caughtEnergyLoss);
  c.endTurn();
  assert.equal(c.player.energy, RULES.energyPerTurn); // solo un turno
});

test('Distraer al Árbitro baja la Sospecha', () => {
  const c = makeCombat();
  c.player.sospecha = 8;
  setHand(c, ['distract_ref']);
  play(c, 'distract_ref');
  assert.equal(c.player.sospecha, 4);
});

test('Pies en las Cuerdas: cobertura barata (25 Heat) que sube la Sospecha', () => {
  const c = makeCombat();
  c.player.heat = 25;
  c.enemies[0].pile = [c.makeCard('stun'), c.makeCard('stun'), c.makeCard('stun')];
  setHand(c, ['feet_ropes']);
  play(c, 'feet_ropes');
  assert.equal(c.winner, 'player');
  assert.equal(c.player.sospecha, 3);
});

test('Al Límite escala con la Sospecha; Lluvia de Abucheos da Heat por Sospecha', () => {
  const c = makeCombat();
  c.player.energy = 10;
  c.player.sospecha = 6;
  setHand(c, ['on_the_edge', 'heel_heat']);
  play(c, 'on_the_edge');
  assert.equal(c.pileStun(c.enemies[0]), 4); // 1 + 6/2
  play(c, 'heel_heat');
  assert.equal(c.player.heat, 5 + 12);
});

test('Pico de Oro: te libras la primera vez que te pillan', () => {
  const c = new Combat({ character: CHARACTERS.duque, enemies: [DUMMY], seed: 2 });
  c.start();
  c.player.sospecha = 10;
  let ev = c.endTurn();
  assert.ok(!ev.some((e) => e.type === 'caught'));
  assert.equal(c.playerStun(), 0);
  c.player.sospecha = 10;
  ev = c.endTurn();
  assert.ok(ev.some((e) => e.type === 'caught'));
});

test('Árbitro Sobornado sube el límite; Maestro del Engaño baja más rápido', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['bribe', 'smooth_operator']);
  play(c, 'bribe'); play(c, 'smooth_operator');
  assert.equal(c.sospechaLimit(), 15);
  c.player.sospecha = 12;
  c.endTurn();
  assert.equal(c.player.sospecha, 8);
});

test('la Contrallave también revierte trampas (y no suben la Sospecha)', () => {
  const c = makeCombat({ enemies: [ENEMIES.profesor] });
  c.enemies[0].statuses.add('counter');
  setHand(c, ['brass_knuckles']);
  play(c, 'brass_knuckles');
  assert.equal(c.pileStun(c.enemies[0]), 0);
  assert.equal(c.player.sospecha, 0);
});

test('Duque: combates completos contra todos los encuentros sin errores', () => {
  for (const enc of Object.values(ENCOUNTERS)) {
    const c = new Combat({ character: CHARACTERS.duque, deck: CHARACTERS.duque.testDeck, enemies: enc.enemies.map((id) => ENEMIES[id]), seed: 6 });
    c.start();
    for (let t = 0; t < 20 && !c.isOver; t++) c.endTurn();
    assert.ok(c.turn > 1);
  }
});
