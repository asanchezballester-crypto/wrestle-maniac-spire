// Simula combates con el jugador automático contra cada encuentro.
// Uso: npm run simulate [-- N] [--test-deck] [--char=titan]
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { playTurn, botDecide } from './bot.js';

const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 300;
const charId = process.argv.find((a) => a.startsWith('--char='))?.slice(7) ?? 'kid_maniac';
const kid = CHARACTERS[charId];
console.log(`Luchador: ${kid.name}`);
const deck = process.argv.includes('--test-deck') ? kid.testDeck : kid.deck;

for (const enc of Object.values(ENCOUNTERS)) {
  const t = { wins: 0, turns: 0, stunTaken: 0, pins: 0, maxChain: 0, timeouts: 0 };
  for (let seed = 1; seed <= N; seed++) {
    const c = new Combat({ decide: botDecide, character: kid, deck, enemies: enc.enemies.map((id) => ENEMIES[id]), seed });
    c.start();
    while (!c.isOver && c.turn < 40) { playTurn(c); if (!c.isOver) c.endTurn(); }
    if (!c.isOver) t.timeouts++;
    if (c.winner === 'player') t.wins++;
    t.turns += c.turn;
    t.stunTaken += c.stats.stunTaken;
    t.pins += c.stats.pinsTried;
    t.maxChain += c.stats.maxChain;
  }
  console.log(`${enc.name.padEnd(18)} victoria ${String(Math.round((t.wins / N) * 100)).padStart(3)}% | turnos ${(t.turns / N).toFixed(1)}`
    + ` | STUN recibido ${(t.stunTaken / N).toFixed(1)} | coberturas ${(t.pins / N).toFixed(1)} | Cadena máx ${(t.maxChain / N).toFixed(1)} | sin final ${t.timeouts}`);
}
