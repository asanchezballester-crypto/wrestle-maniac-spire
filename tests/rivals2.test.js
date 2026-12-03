import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY, kid } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { CHARACTERS } from '../src/data/characters.js';
import { RUN } from '../src/data/run.js';
import * as R from '../src/run/run.js';

const withMove = (move) => ({ ...DUMMY, moves: { ...DUMMY.moves, m: move }, ai: { cycle: ['m'], start: 0 } });

test('Dolorido: cada efecto de STUN de tus cartas mete 1 menos, y se pasa', () => {
  const c = makeCombat({ enemies: [withMove({ name: 'x', intent: 'attack', applyStatus: { dolorido: 1 } })] });
  c.endTurn();
  assert.equal(c.player.statuses.dolorido, 1);
  setHand(c, ['jab']);
  play(c, 'jab');
  assert.equal(c.pileStun(c.enemies[0]), 0);
  c.endTurn();
  assert.equal(c.player.statuses.dolorido, 1); // vuelve a aplicarlo
});

test('Mareado: robas una carta menos', () => {
  const c = makeCombat({ enemies: [withMove({ name: 'x', intent: 'buff', applyStatus: { mareado: 1 } })] });
  c.endTurn();
  assert.equal(c.player.zones.hand.length, 4);
});

test('Abierto: cada ataque rival mete +1 STUN', () => {
  const c = makeCombat({ enemies: [withMove({ name: 'x', intent: 'attack', stun: 2, applyStatus: { abierto: 2 } })] });
  c.endTurn(); // 2 STUN (aún no estaba abierto)
  assert.equal(c.playerStun(), 2);
  c.endTurn(); // 2 + 1
  assert.equal(c.playerStun(), 5);
});

test('carga rompible: meterle suficiente STUN este turno cancela su ataque', () => {
  const c = makeCombat({ enemies: [ENEMIES.rocco] });
  c.enemies[0].intent = { kind: 'move', ...ENEMIES.rocco.moves.charge };
  c.player.energy = 10;
  setHand(c, ['flurry', 'jab', 'jab', 'uppercut']);
  play(c, 'flurry'); play(c, 'jab');                       // 3 STUN, Cadena 5
  assert.equal(c.enemies[0].intent.broken, undefined);
  const ev = play(c, 'jab');                               // 4 → rota
  assert.ok(ev.some((e) => e.type === 'intentBroken'));
  const before = c.playerStun();
  c.endTurn();
  assert.equal(c.playerStun(), before);                    // no ataca
});

test('Furia de Goliat: sus ataques crecen cada 3 turnos', () => {
  const c = new Combat({ character: kid, enemies: [ENEMIES.goliat], seed: 1 });
  c.start();
  for (let i = 0; i < 6; i++) c.endTurn();
  assert.equal(c.enemies[0].strength, 2);
});

test('Disciplina: el Sargento empieza cada turno con Guardia 1', () => {
  const c = new Combat({ character: kid, enemies: [ENEMIES.sargento], seed: 1 });
  c.start();
  c.endTurn(); // Instrucción: 1 + 2
  assert.equal(c.enemies[0].guard, 3);
});

test('reliquias: Pañuelo, Protector, Pancarta, Vídeo y Mandíbula', () => {
  const c = new Combat({ character: { ...kid, passives: [] }, enemies: [withMove({ name: 'x', intent: 'attack', stun: 2 })], seed: 2,
    relics: ['lucky_bandana', 'turnbuckle_pad', 'cheer_sign', 'old_tape', 'iron_jaw'] });
  c.start();
  assert.equal(c.player.zones.hand.length, 7);
  assert.equal(c.player.guard, 1);
  const hook = c.makeCard('hook_the_leg');
  assert.equal(c.heatRequirement(c.def(hook), c.enemies[0]), 25);
  c.enemies[0].pile = [c.makeCard('stun'), c.makeCard('stun'), c.makeCard('stun')];
  c.player.heat = 30;
  c.player.zones.hand.push(hook);
  c.playCard(hook.uid);
  assert.equal(c.winner, 'player');
  assert.equal(c.player.heat, 45);
});

test('Mandíbula de Hierro: el primer ataque del turno mete 1 menos', () => {
  const c = new Combat({ character: { ...kid, passives: [] }, enemies: [withMove({ name: 'x', intent: 'attack', stun: 2 })], seed: 2, relics: ['iron_jaw'] });
  c.start();
  c.endTurn();
  assert.equal(c.playerStun(), 1);
});

test('todos los encuentros nuevos se juegan sin errores', () => {
  for (const id of ['venom', 'rocco', 'sargento', 'reyes', 'goliat']) {
    for (const ch of Object.values(CHARACTERS)) {
      const c = new Combat({ character: ch, enemies: ENCOUNTERS[id].enemies.map((e) => ENEMIES[e]), seed: 3 });
      c.start();
      for (let t = 0; t < 20 && !c.isOver; t++) c.endTurn();
      assert.ok(c.turn > 1);
    }
  }
});

test('la gira elige su jefe al empezar y lo usa en el nodo final', () => {
  const run = R.createRun({ character: kid, seed: 12 });
  assert.ok(RUN.encounters.boss.includes(run.bossId));
  const node = R.availableNodes(run)[0];
  node.type = 'boss';
  R.enterNode(run, node.id);
  assert.equal(run.encounter.id, run.bossId);
});

test('la gira se puede guardar y recuperar como JSON', () => {
  const run = R.createRun({ character: kid, seed: 5 });
  R.enterNode(run, R.availableNodes(run)[0].id);
  const copy = JSON.parse(JSON.stringify(run));
  assert.deepEqual(copy, run);
  assert.equal(R.combatSetup(copy, kid).enemies.length > 0, true);
});
