import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, uid, DUMMY, allPlayerCards, kid } from './helpers.js';
import { Combat } from '../src/engine/combat.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { CARDS } from '../src/data/cards.js';

const pileStun = (c, i = 0) => c.pileStun(c.enemies[i]);

// ───── Turnos y energía ─────

test('turno: 3 de energía, 5 cartas, la mano se descarta al terminar', () => {
  const c = makeCombat();
  assert.equal(c.player.energy, 3);
  assert.equal(c.player.zones.hand.length, 5);
  c.endTurn();
  assert.equal(c.turn, 2);
  assert.equal(c.player.zones.hand.length, 5);
  assert.equal(c.player.energy, 3);
});

test('no se puede gastar más energía de la que tienes', () => {
  const c = makeCombat();
  setHand(c, ['flurry', 'flurry']);
  play(c, 'flurry');
  assert.equal(c.canPlay(uid(c, 'flurry')).ok, false);
});

// ───── Cadena ─────

test('los Golpes suman Cadena y el Remate escala con ella y la consume', () => {
  const c = makeCombat();
  setHand(c, ['jab', 'combo_jabs', 'uppercut']);
  play(c, 'jab');          // Cadena 1, 1 STUN
  play(c, 'combo_jabs');   // Cadena 3, 1 STUN
  assert.equal(c.player.chain, 3);
  play(c, 'uppercut');     // 1 + 3 = 4 STUN
  assert.equal(c.player.chain, 0);
  assert.equal(pileStun(c), 6);
});

test('una carta que no es Golpe rompe la Cadena; una Fluida no', () => {
  const c = makeCombat();
  setHand(c, ['jab', 'kick_out', 'jab', 'guard']);
  play(c, 'jab');
  play(c, 'kick_out');
  assert.equal(c.player.chain, 1);
  play(c, 'jab');
  assert.equal(c.player.chain, 2);
  play(c, 'guard');
  assert.equal(c.player.chain, 0);
});

test('la Cadena se reinicia al final del turno', () => {
  const c = makeCombat();
  setHand(c, ['jab', 'jab']);
  play(c, 'jab'); play(c, 'jab');
  c.endTurn();
  assert.equal(c.player.chain, 0);
});

test('bonus por Cadena: Superkick da Heat con Cadena 3+', () => {
  const c = makeCombat();
  setHand(c, ['combo_jabs', 'jab', 'superkick']);
  c.player.energy = 10;
  play(c, 'combo_jabs'); play(c, 'jab');
  const heat = c.player.heat;
  play(c, 'superkick');
  assert.equal(c.player.heat, heat + 20);
  assert.equal(pileStun(c), 2 + 2 + 3);
});

test('Irish Whip: el siguiente Golpe mete +1 STUN', () => {
  const c = makeCombat();
  setHand(c, ['irish_whip', 'jab', 'jab']);
  play(c, 'irish_whip');
  play(c, 'jab');
  assert.equal(pileStun(c), 2);
  play(c, 'jab');
  assert.equal(pileStun(c), 3); // el rebote se consume
});

// ───── STUN y Guardia ─────

test('los ataques rivales meten STUN reales en tu mazo y la Guardia los bloquea', () => {
  const c = makeCombat({ enemies: [{ ...DUMMY, ai: { cycle: ['hit'], start: 0 } }] });
  setHand(c, ['guard']);
  play(c, 'guard');               // Guardia 2
  const before = allPlayerCards(c).length;
  c.endTurn();                    // golpe de 3 STUN: 2 bloqueados, 1 entra
  assert.equal(c.playerStun(), 1);
  assert.equal(allPlayerCards(c).length, before + 1);
  assert.equal(c.player.guard, 0); // la Guardia se reinicia en tu turno
});

test('la Guardia del rival bloquea tu STUN', () => {
  const c = makeCombat();
  c.enemies[0].guard = 2;
  setHand(c, ['flurry']);
  play(c, 'flurry'); // 2 STUN, ambos bloqueados
  assert.equal(pileStun(c), 0);
});

test('Reversal anula el siguiente ataque y da Heat', () => {
  const c = makeCombat({ enemies: [{ ...DUMMY, ai: { cycle: ['hit'], start: 0 } }] });
  setHand(c, ['reversal']);
  play(c, 'reversal');
  c.endTurn();
  assert.equal(c.playerStun(), 0);
  assert.equal(c.player.heat, 15);
});

test('Sacudirse elimina los STUN de la mano', () => {
  const c = makeCombat();
  setHand(c, ['shake_off', 'stun', 'stun', 'jab']);
  play(c, 'shake_off');
  assert.deepEqual(c.player.zones.hand.map((x) => x.id), ['jab']);
  assert.equal(c.playerStun(), 0);
});

// ───── Tu cobertura ─────

test('una cobertura sin Heat suficiente no se puede jugar (se comprueba antes de resolver)', () => {
  const c = makeCombat();
  c.player.heat = 39;
  setHand(c, ['hook_the_leg']);
  const r = c.canPlay(uid(c, 'hook_the_leg'));
  assert.equal(r.ok, false);
  assert.equal(r.heatShort, true);
});

test('Finisher Pin: el STUN que mete no le habilita su propio requisito de Heat', () => {
  const c = makeCombat();
  c.player.heat = 55;
  setHand(c, ['finisher_pin']);
  assert.equal(c.canPlay(uid(c, 'finisher_pin')).ok, false);
});

test('cubrir a un rival sin escapes en su pila lo elimina y gana el combate', () => {
  const c = makeCombat();
  c.enemies[0].pile = [c.makeCard('stun'), c.makeCard('stun'), c.makeCard('stun')];
  c.player.heat = 40;
  setHand(c, ['hook_the_leg']);
  const ev = play(c, 'hook_the_leg');
  assert.ok(ev.some((e) => e.type === 'pinfall'));
  assert.equal(c.winner, 'player');
});

test('si el rival saca un escape, sigue el combate, gana Momentum y tu Heat no se reinicia', () => {
  const c = makeCombat();
  c.player.heat = 60;
  setHand(c, ['hook_the_leg']);
  play(c, 'hook_the_leg'); // pila solo de escapes: escapa seguro
  assert.equal(c.isOver, false);
  assert.equal(c.player.heat, 60);
  assert.equal(c.enemies[0].momentum, 25);
  assert.equal(c.enemies[0].pile.length, 3); // revelar no quita cartas
});

test('Agotar quita escapes de la pila del rival para siempre', () => {
  const c = makeCombat();
  c.player.heat = 50;
  setHand(c, ['tornado_ddt']);
  play(c, 'tornado_ddt');
  assert.equal(c.pileInfo(c.enemies[0]).escapes, 2);
});

test('Inamovible: cubrir a Brutus exige +10 Heat', () => {
  const c = makeCombat({ enemies: [ENEMIES.brutus] });
  c.player.heat = 45;
  setHand(c, ['hook_the_leg']);
  assert.equal(c.canPlay(uid(c, 'hook_the_leg')).ok, false);
  c.player.heat = 50;
  assert.equal(c.canPlay(uid(c, 'hook_the_leg')).ok, true);
});

test('la probabilidad de cubrir sube al meter STUN', () => {
  const c = makeCombat();
  const p0 = c.pileInfo(c.enemies[0]).chance;
  c.player.energy = 4;
  setHand(c, ['flurry', 'flurry']);
  play(c, 'flurry');
  assert.equal(c.pileInfo(c.enemies[0]).chance, 0); // 3 escapes + 2 STUN: imposible no sacar escape
  play(c, 'flurry');
  assert.equal(p0, 0);
  assert.ok(c.pileInfo(c.enemies[0]).chance > 0);
});

// ───── Cobertura del rival ─────

test('con el Momentum lleno, el rival anuncia la cobertura y la ejecuta el turno siguiente', () => {
  const c = makeCombat();
  c.enemies[0].momentum = 100;
  c.endTurn();                         // elige intenciones al final de su turno
  assert.equal(c.enemies[0].intent.kind, 'pin');
  c.player.zones.hand = [];
  c.player.zones.drawPile = [c.makeCard('stun'), c.makeCard('stun'), c.makeCard('stun')];
  c.player.zones.discard = [];
  c.endTurn();
  assert.equal(c.winner, 'enemy');
});

test('si le bajas el Momentum antes de que actúe, su cobertura falla', () => {
  const c = makeCombat();
  c.enemies[0].momentum = 100;
  c.endTurn();
  setHand(c, ['momentum_shift']);
  play(c, 'momentum_shift');
  const ev = c.endTurn();
  assert.ok(ev.some((e) => e.type === 'pinFizzle'));
  assert.equal(c.isOver, false);
});

test('si escapas de su cobertura, su Momentum baja y la partida sigue', () => {
  const c = makeCombat();
  c.enemies[0].momentum = 100;
  c.endTurn();
  c.player.zones.hand = [];
  c.player.zones.drawPile = [c.makeCard('kick_out')];
  c.player.zones.discard = [];
  c.endTurn();
  assert.equal(c.isOver, false);
  assert.equal(c.enemies[0].momentum, 30);
});

test('la cuenta contra ti recicla el descarte sin duplicar ni perder cartas', () => {
  const c = makeCombat();
  c.enemies[0].momentum = 100;
  c.endTurn();
  c.player.zones.hand = [];
  c.player.zones.drawPile = [c.makeCard('jab')];
  c.player.zones.discard = [c.makeCard('stun'), c.makeCard('stun')];
  const before = allPlayerCards(c).map((x) => x.uid).sort();
  c.endTurn();
  assert.equal(c.winner, 'enemy');
  assert.deepEqual(allPlayerCards(c).map((x) => x.uid).sort(), before);
});

// ───── Varios rivales ─────

test('con varios rivales hay que elegir objetivo y cubrirlos a todos', () => {
  const c = makeCombat({ enemies: ENCOUNTERS.hermanos.enemies.map((id) => ENEMIES[id]) });
  setHand(c, ['jab', 'hook_the_leg']);
  assert.equal(c.canPlay(uid(c, 'jab')).needsTarget, true);
  play(c, 'jab', 'e1');
  assert.equal(c.pileStun(c.enemies[1]), 1);
  c.enemies[0].pile = [c.makeCard('stun'), c.makeCard('stun'), c.makeCard('stun')];
  c.player.heat = 40;
  play(c, 'hook_the_leg', 'e0');
  assert.equal(c.enemies[0].pinned, true);
  assert.equal(c.isOver, false);
  assert.equal(c.enemies[1].momentum, 20); // pasiva Hermanos
});

test('Suicide Dive golpea a todos los rivales', () => {
  const c = makeCombat({ enemies: ENCOUNTERS.hermanos.enemies.map((id) => ENEMIES[id]) });
  setHand(c, ['suicide_dive']);
  play(c, 'suicide_dive');
  assert.equal(c.pileStun(c.enemies[0]), 2);
  assert.equal(c.pileStun(c.enemies[1]), 2);
});

test('Contrallave del Profesor revierte tu Golpe y rompe la Cadena', () => {
  const c = makeCombat({ enemies: [ENEMIES.profesor] });
  c.enemies[0].statuses.add('counter');
  setHand(c, ['jab', 'jab']);
  play(c, 'jab');
  assert.equal(c.pileStun(c.enemies[0]), 0);
  assert.equal(c.player.chain, 0);
  play(c, 'jab');
  assert.equal(c.pileStun(c.enemies[0]), 1);
});

test('Estilo Ritmo de Combate: +10 Heat al llegar a Cadena 3', () => {
  const c = makeCombat();
  c.player.energy = 10;
  setHand(c, ['ritmo', 'jab', 'combo_jabs', 'jab']);
  play(c, 'ritmo');
  const h = c.player.heat;
  play(c, 'jab'); play(c, 'combo_jabs');
  assert.equal(c.player.heat, h + 5 + 10);
  play(c, 'jab');
  assert.equal(c.player.heat, h + 5 + 10 + 5); // una vez por turno
});

test('las mejoras: Jab+ mete 2 STUN y Hook the Leg+ exige 10 Heat menos', () => {
  assert.equal(CARDS['jab+'].effects[0].amount, 2);
  assert.equal(CARDS['hook_the_leg+'].heatReq, 30);
});

test('combates completos de patrones contra todos los encuentros terminan sin errores', () => {
  for (const enc of Object.values(ENCOUNTERS)) {
    for (let seed = 1; seed <= 10; seed++) {
      const c = new Combat({ character: kid, enemies: enc.enemies.map((id) => ENEMIES[id]), seed });
      c.start();
      for (let t = 0; t < 30 && !c.isOver; t++) c.endTurn();
      const nonStun = allPlayerCards(c).filter((x) => x.id !== 'stun').length;
      assert.equal(nonStun, kid.deck.length);
    }
  }
});
