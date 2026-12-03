// Simula los encuentros de un acto con su escalado real (rango por fila), para ajustar la curva.
// Uso: node tools/simulateAct.js [N] [--act=2] [--row=5] [--char=kid_maniac] [--test-deck]
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES, ENCOUNTERS } from '../src/data/enemies.js';
import { RUN } from '../src/data/run.js';
import { scaledEnemy } from '../src/run/run.js';
import { playTurn, botDecide } from './bot.js';

const arg = (name, def) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? def;
const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 200;
const act = Number(arg('act', 1)) - 1;
const row = Number(arg('row', 4));
const ch = CHARACTERS[arg('char', 'kid_maniac')];
const deck = process.argv.includes('--test-deck') ? ch.testDeck : ch.deck;
const cfg = RUN.acts[act];
console.log(`${ch.name} · Acto ${act + 1} (${cfg.name}) · fila ${row}`);

for (const [tier, ids] of Object.entries(cfg.encounters)) {
  for (const id of ids) {
    const enc = ENCOUNTERS[id];
    let wins = 0;
    for (let seed = 1; seed <= N; seed++) {
      const c = new Combat({ decide: botDecide, character: ch, deck, enemies: enc.enemies.map((e) => scaledEnemy(ENEMIES[e], tier, row, act)), seed });
      c.start();
      while (!c.isOver && c.turn < 40) { playTurn(c); if (!c.isOver) c.endTurn(); }
      if (c.winner === 'player') wins++;
    }
    console.log(`  ${tier.padEnd(6)} ${enc.name.padEnd(26)} ${String(Math.round((wins / N) * 100)).padStart(3)} %`);
  }
}
