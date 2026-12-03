// Vender el daño, Remontada y cuentas con decisión (sujetar la pierna / último aliento).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCombat, setHand, play, DUMMY } from './helpers.js';
import { RULES } from '../src/data/config.js';
import { CARDS } from '../src/data/cards.js';

const ESCAPER = { ...DUMMY, escapes: ['kick_out', 'kick_out', 'kick_out', 'kick_out'] };
// Rival que te cubre en su primer turno.
const PINNER = { ...DUMMY, id: 'pinner', momentumMax: 50, startMomentum: 50, ai: { cycle: ['wait'], start: 0 } };

test('vender un STUN: cuesta 1 de energía, da Heat, no rompe la Cadena y se va del combate', () => {
  const c = makeCombat();
  c.player.chain = 2;
  for (let i = 0; i < 3; i++) c.player.zones.drawPile.push(c.makeCard('stun'));
  const before = c.playerStun();
  setHand(c, ['stun']);
  const energy = c.player.energy;
  play(c, 'stun');
  assert.equal(c.player.energy, energy - 1);
  assert.equal(c.player.heat, RULES.sellHeat);
  assert.equal(c.player.chain, 2);
  assert.equal(c.player.comeback, 1);
  assert.equal(c.playerStun(), before);          // la vendida ya no cuenta; las del mazo siguen
  assert.ok(c.player.zones.removed.some((x) => x.id === 'stun'));
  assert.ok(!CARDS.stun.unplayable);
});

test('la Remontada salta al vender el tercer STUN: energía, cartas y Heat', () => {
  const c = makeCombat({ deck: Array(20).fill('jab') });
  c.player.energy = 10;
  setHand(c, ['stun', 'stun', 'stun']);
  play(c, 'stun'); play(c, 'stun');
  const hand = c.player.zones.hand.length;
  const ev = play(c, 'stun');
  assert.ok(ev.some((e) => e.type === 'comeback'));
  assert.equal(c.player.comeback, 0);
  assert.equal(c.player.energy, 10 - 3 + RULES.comeback.energy);
  assert.equal(c.player.zones.hand.length, hand - 1 + RULES.comeback.draw);
  assert.equal(c.player.heat, 3 * RULES.sellHeat + RULES.comeback.heat);
  assert.equal(c.stats.comebacks, 1);
});

test('sin modo interactivo ni política, las cuentas funcionan como siempre (no hay pausa)', () => {
  const c = makeCombat({ enemies: [ESCAPER] });
  c.player.heat = 90;
  setHand(c, ['hook_the_leg']);
  const ev = play(c, 'hook_the_leg');
  assert.ok(ev.some((e) => e.type === 'pinEscape'));
  assert.equal(c.phase, 'player');
  assert.equal(c.player.heat, 90);
});

test('sujetar la pierna: la cuenta se pausa en el escape y, si pagas, se revela otra carta', () => {
  const c = makeCombat({ enemies: [{ ...DUMMY, escapes: ['kick_out'] }], interactive: true });
  const e = c.enemies[0];
  for (let i = 0; i < 6; i++) e.pile.push(c.makeCard('stun'));
  c.player.heat = 60;
  // Forzamos que el escape salga primero: lo ponemos solo en la pila delante (el orden es aleatorio, así que repetimos hasta ver la pausa).
  let paused = false;
  for (let seed = 1; seed < 60 && !paused; seed++) {
    const d = makeCombat({ enemies: [{ ...DUMMY, escapes: ['kick_out'] }], interactive: true, seed });
    for (let i = 0; i < 6; i++) d.enemies[0].pile.push(d.makeCard('stun'));
    d.player.heat = 60;
    setHand(d, ['hook_the_leg']);
    const ev = play(d, 'hook_the_leg');
    if (d.phase !== 'decision') continue;
    paused = true;
    const choice = ev.find((x) => x.type === 'pinChoice');
    assert.equal(choice.cost, RULES.holdCost);
    assert.throws(() => d.endTurn());                       // nada más se puede hacer mientras decides
    const more = d.decidePin(true);
    assert.ok(more.some((x) => x.type === 'pinHold'));
    assert.equal(d.player.heat, 60 - RULES.holdCost);
    // Ya no quedan escapes: la cuenta llega a tres.
    assert.ok(more.some((x) => x.type === 'pinfall'));
    assert.equal(d.winner, 'player');
  }
  assert.ok(paused, 'en alguna semilla el escape sale en la cuenta');
});

test('dejarle escapar resuelve la cuenta como antes', () => {
  for (let seed = 1; seed < 40; seed++) {
    const c = makeCombat({ enemies: [ESCAPER], interactive: true, seed, rules: { holdFromCount: 1 } });
    c.player.heat = 60;
    setHand(c, ['hook_the_leg']);
    play(c, 'hook_the_leg');
    assert.equal(c.phase, 'decision');
    const ev = c.decidePin(false);
    assert.ok(ev.some((x) => x.type === 'pinEscape'));
    assert.equal(c.phase, 'player');
    assert.equal(c.player.heat, 60);
    return;
  }
});

test('cada sujeción extra en la misma cuenta cuesta más; sin Heat suficiente no se ofrece', () => {
  const costs = [];
  const c = makeCombat({ enemies: [ESCAPER], decide: (p) => { costs.push(p.cost); return true; }, rules: { holdFromCount: 1, holdMax: 5 } });
  c.player.heat = RULES.holdCost * 2 + RULES.holdCostStep;
  setHand(c, ['hook_the_leg']);
  const ev = play(c, 'hook_the_leg');
  assert.deepEqual(costs, [RULES.holdCost, RULES.holdCost + RULES.holdCostStep]);
  assert.ok(ev.some((x) => x.type === 'pinEscape'));    // a la tercera ya no llega el Heat
  assert.equal(c.player.heat, 0);
});

test('último aliento: si te cubren sin escape, pagas Heat para revelar otra carta y el turno sigue', () => {
  const c = makeCombat({ enemies: [PINNER], deck: [...Array(12).fill('jab'), 'kick_out'], interactive: true, rules: { breathMax: 2 } });
  // Mazo sin escapes en lo alto, con un Kick Out debajo de todo.
  const z = c.player.zones;
  z.drawPile = [c.makeCard('kick_out'), ...Array(8).fill(0).map(() => c.makeCard('jab'))];
  z.hand = [];
  c.player.heat = 80;
  c.enemies[0].intent = { kind: 'pin' };
  const ev = c.endTurn();
  assert.equal(c.phase, 'decision');
  const choice = ev.find((x) => x.type === 'pinChoice');
  assert.equal(choice.kind, 'breath');
  assert.equal(choice.cost, RULES.breathCost);
  // Paga: revela otra jab. Se vuelve a ofrecer más caro.
  let more = c.decidePin(true);
  assert.ok(more.some((x) => x.type === 'pinBreath'));
  assert.equal(c.phase, 'decision');
  assert.equal(c.pending.cost, RULES.breathCost + RULES.breathCostStep);
  more = c.decidePin(false);
  assert.equal(c.winner, 'enemy');
});

test('por defecto solo se sujeta «a la de tres» y una vez por cuenta', () => {
  let offers = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const c = makeCombat({ enemies: [ESCAPER], seed, decide: (p) => { offers++; assert.equal(p.count, 3); return true; } });
    c.player.heat = 100;
    setHand(c, ['hook_the_leg']);
    play(c, 'hook_the_leg');
    assert.ok(c.stats.holds <= RULES.holdMax);
  }
  assert.equal(offers, 0); // con 4 escapes en 4 cartas, el escape siempre sale en la primera
});

test('último aliento con escape: sales a la de 2,9 y empieza tu turno', () => {
  const c = makeCombat({ enemies: [PINNER], interactive: true });
  const z = c.player.zones;
  const jab = () => c.makeCard('jab');
  // drawOne saca del final: jab, jab, jab y luego el Kick Out.
  z.drawPile = [jab(), jab(), jab(), jab(), jab(), c.makeCard('kick_out'), jab(), jab(), jab()];
  z.hand = [];
  c.player.heat = 50;
  c.enemies[0].intent = { kind: 'pin' };
  c.endTurn();
  assert.equal(c.phase, 'decision');
  const more = c.decidePin(true);
  const esc = more.find((x) => x.type === 'pinEscape');
  assert.ok(esc);
  assert.equal(esc.count, 3);
  assert.equal(c.phase, 'player');
  assert.equal(c.turn, 2);
  assert.equal(c.player.heat, 50 - RULES.breathCost);
  assert.equal(c.stats.escapes, 1);
});

test('el bot puede jugar con una política de decisión sin quedarse atascado', () => {
  const c = makeCombat({ enemies: [ESCAPER], decide: () => true });
  c.player.heat = 100;
  setHand(c, ['hook_the_leg']);
  play(c, 'hook_the_leg');
  assert.notEqual(c.phase, 'decision');
});
