// Simula giras completas con el jugador automático (elecciones sencillas).
// Uso: npm run simulate:run [-- N] [--char=titan]
import { Combat } from '../src/engine/combat.js';
import { CHARACTERS } from '../src/data/characters.js';
import { upgradedId, CARDS } from '../src/data/cards.js';
import * as R from '../src/run/run.js';
import { playTurn, botDecide } from './bot.js';

const RANK = { common: 0, uncommon: 1, rare: 2 };
const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 200;
const character = CHARACTERS[process.argv.find((a) => a.startsWith('--char='))?.slice(7) ?? 'kid_maniac'];

// --no-decide: sin sujetar/último aliento · --no-sell: los STUN no se pueden vender (para medir cada mecánica).
const NO_DECIDE = process.argv.includes('--no-decide');
const NO_SELL = process.argv.includes('--no-sell');
const cards = NO_SELL ? { ...CARDS, stun: { ...CARDS.stun, unplayable: true } } : CARDS;

function playCombat(setup) {
  const c = new Combat({ ...setup, cards, decide: NO_DECIDE ? null : botDecide });
  c.start();
  while (!c.isOver && c.turn < 40) { playTurn(c); if (!c.isOver) c.endTurn(); }
  if (!c.isOver) { c.phase = 'over'; c.winner = 'enemy'; }
  return c;
}

const t = { won: 0, floor: 0, act2: 0, act3: 0, deaths: {}, injuries: 0, relics: 0, deck: 0 };
for (let seed = 1; seed <= N; seed++) {
  const run = R.createRun({ character, seed });
  for (let steps = 0; steps < 250 && !['won', 'lost'].includes(run.status); steps++) {
    switch (run.status) {
      case 'map': {
        // Prefiere descansos, entrenamiento y tienda; evita élites si va justo de mazo.
        const pref = { rest: 0, training: 1, shop: 2, doctor: 3, event: 4, combat: 5, elite: run.deck.length > 18 ? 4 : 6, boss: 0 };
        const o = [...R.availableNodes(run)].sort((a, b) => pref[a.type] - pref[b.type]);
        R.enterNode(run, o[0].id);
        break;
      }
      case 'combat': R.finishCombat(run, playCombat(R.combatSetup(run, character))); break;
      case 'reward':
        if (run.rewards.relic) R.takeRewardRelic(run);
        R.takeRewardCard(run, [...run.rewards.cards].sort((a, b) => RANK[R.rarityOf(run, b)] - RANK[R.rarityOf(run, a)])[0]);
        R.leaveNode(run);
        break;
      case 'shop': { const i = run.shop.relics.findIndex((r) => r.price <= run.gold); if (i >= 0) R.buyRelic(run, i); R.leaveNode(run); break; }
      case 'event': {
        const ev = R.currentEvent(run);
        const i = ev.choices.findIndex((c) => R.choiceAvailable(run, c));
        const need = R.choiceNeedsCard(ev.choices[i]);
        R.resolveEvent(run, i, { cardIndex: need === 'upgrade' ? run.deck.findIndex((id) => upgradedId(id)) : 0 });
        R.leaveNode(run);
        break;
      }
      case 'training': { const i = run.deck.findIndex((id) => upgradedId(id)); if (i >= 0) R.trainingUpgrade(run, i); else R.leaveNode(run); break; }
      case 'doctor': if (R.injuryCount(run)) R.doctorHeal(run); else R.doctorRemove(run, Math.max(0, run.deck.indexOf('guard'))); break;
      case 'rest': if (R.injuryCount(run)) R.restHeal(run); else R.restHype(run); break;
      default: throw new Error(`Estado inesperado: ${run.status}`);
    }
  }
  if ((run.act ?? 0) >= 1) t.act2++;
  if ((run.act ?? 0) >= 2) t.act3++;
  if (run.status === 'won') t.won++;
  else t.deaths[run.defeatedBy ?? '?'] = (t.deaths[run.defeatedBy ?? '?'] ?? 0) + 1;
  t.floor += (run.node?.row ?? 0) + 1;
  t.injuries += run.stats.injuriesTaken;
  t.relics += run.relics.length;
  t.deck += run.deck.length;
}
console.log(`${character.name}: ${N} giras · ganadas ${Math.round((t.won / N) * 100)} % · piso medio ${(t.floor / N).toFixed(1)}`
  + ` · ${(t.injuries / N).toFixed(1)} lesiones · ${(t.relics / N).toFixed(1)} reliquias · mazo final ${(t.deck / N).toFixed(1)}`);
console.log(`Llegan al acto 2: ${Math.round((t.act2 / N) * 100)} % · al acto 3: ${Math.round((t.act3 / N) * 100)} %`);
console.log('Derrotas por encuentro:', t.deaths);
