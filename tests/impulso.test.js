import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';

const hitter = { ...DUMMY, ai: { cycle: ['hit'], start: 0 } }; // ataca con 3 STUN

test('las Subidas dan Altura (máx. 3) y duran entre turnos', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['climb', 'top_rope', 'climb']);
  play(c, 'climb'); play(c, 'top_rope');
  assert.equal(c.player.altura, 3);
  play(c, 'climb');
  assert.equal(c.player.altura, 3);
  c.endTurn();
  assert.equal(c.player.altura, 3);
});

test('los Aéreos escalan con la Altura y la consumen', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['climb', 'climb', 'moonsault']);
  play(c, 'climb'); play(c, 'climb');
  play(c, 'moonsault'); // 2 + 2×2 = 6
  assert.equal(c.pileStun(c.enemies[0]), 6);
  assert.equal(c.player.altura, 0);
});

test('con Altura estás expuesto: cada ataque rival mete +1 STUN', () => {
  const c = makeCombat({ enemies: [hitter] });
  setHand(c, ['climb']);
  play(c, 'climb');
  c.endTurn();
  assert.equal(c.playerStun(), 3); // 3 + 1 por estar expuesto − 1 de la Guardia de Al Poste
});

test('Equilibrio Perfecto: ya no estás expuesto', () => {
  const c = makeCombat({ enemies: [hitter] });
  setHand(c, ['balance', 'climb']);
  play(c, 'balance'); play(c, 'climb');
  c.endTurn();
  assert.equal(c.playerStun(), 2); // 3 − 1 de Guardia, sin penalización
});

test('Shooting Star Press agota un escape desde la tercera cuerda', () => {
  const c = makeCombat();
  c.player.energy = 10;
  c.player.heat = 40;
  setHand(c, ['top_rope', 'climb', 'shooting_star']);
  play(c, 'top_rope'); play(c, 'climb');
  play(c, 'shooting_star');
  assert.equal(c.pileInfo(c.enemies[0]).escapes, 2);
  assert.equal(c.pileStun(c.enemies[0]), 8);
});

test('Showman: +10 Heat al llegar a Altura 3', () => {
  const c = new Combat({ character: CHARACTERS.icaro, enemies: [DUMMY], seed: 1 });
  c.start();
  c.player.energy = 10;
  c.player.zones.hand = ['top_rope', 'climb'].map(c.makeCard);
  const heat = c.player.heat;
  c.playCard(c.player.zones.hand[0].uid);
  c.playCard(c.player.zones.hand[0].uid);
  assert.equal(c.player.heat, heat + 10 + 5 + 10);
});

test('Ícaro: combates completos contra todos los encuentros sin errores', () => {
  for (const enc of Object.values(ENCOUNTERS)) {
    const c = new Combat({ character: CHARACTERS.icaro, deck: CHARACTERS.icaro.testDeck, enemies: enc.enemies.map((id) => ENEMIES[id]), seed: 5 });
    c.start();
    for (let t = 0; t < 25 && !c.isOver; t++) c.endTurn();
    assert.ok(c.turn > 1);
  }
});
