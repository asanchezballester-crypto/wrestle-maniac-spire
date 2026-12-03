// Coberturas y probabilidades.
import { drawOne } from './deck.js';

function comb(n, k) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return r;
}

/** Probabilidad de NO sacar ningún escape al revelar k cartas de n (e son escapes). */
export function missChance(n, e, k) {
  if (n === 0) return 1;
  const kk = Math.min(k, n);
  return comb(n - e, kk) / comb(n, kk);
}

// ───── Tu cobertura sobre un rival: se revelan cartas al azar de su pila de resistencia ─────

/** Probabilidad de ganar una cobertura contra esta pila. */
export function pinWinChance(pile, draws, isEscape) {
  const e = pile.filter(isEscape).length;
  if (e === 0) return 1;
  return missChance(pile.length, e, draws);
}

/** Revela `draws` cartas distintas al azar (la pila no cambia). */
export function revealFromPile(pile, draws, rng) {
  const idx = pile.map((_, i) => i);
  const out = [];
  for (let i = 0; i < Math.min(draws, pile.length); i++) {
    const j = i + Math.floor(rng() * (idx.length - i));
    [idx[i], idx[j]] = [idx[j], idx[i]];
    out.push(pile[idx[i]]);
  }
  return out;
}

// ───── Cobertura del rival sobre ti: la cuenta roba de TU mazo ─────

/**
 * Roba hasta `draws` cartas del mazo (si se agota, baraja el descarte sin las ya reveladas).
 * Al terminar, todas las reveladas pasan al descarte: no se pierden ni se duplican.
 */
export function resolvePlayerCount(zones, { draws, rng, isEscape, onReshuffle }) {
  const revealed = [];
  const results = [];
  let escapedAt = 0;
  for (let count = 1; count <= draws; count++) {
    const card = drawOne(zones, rng, onReshuffle);
    if (!card) { results.push({ count, card: null, escaped: false }); continue; }
    revealed.push(card);
    const escaped = isEscape(card);
    results.push({ count, card, escaped });
    if (escaped) { escapedAt = count; break; }
  }
  zones.discard.push(...revealed);
  return { escaped: escapedAt > 0, escapedAt, results };
}

/** Probabilidad de escapar si te cubrieran ahora. */
export function playerEscapeChance(zones, draws, isEscape) {
  const pile = zones.drawPile;
  const inPile = pile.filter(isEscape).length;
  if (pile.length >= draws) return 1 - missChance(pile.length, inPile, draws);
  if (inPile > 0) return 1;
  const d = zones.discard;
  return 1 - missChance(d.length, d.filter(isEscape).length, draws - pile.length);
}
