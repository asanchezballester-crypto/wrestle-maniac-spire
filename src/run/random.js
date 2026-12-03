// Aleatoriedad de la partida con estado serializable (cabe en el JSON de la partida para el futuro guardado).

/** Devuelve un número en [0,1) y avanza holder.rngState. */
export function nextRandom(holder) {
  holder.rngState = (holder.rngState + 0x6d2b79f5) >>> 0;
  let t = holder.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const randInt = (h, min, max) => min + Math.floor(nextRandom(h) * (max - min + 1));
export const pickOne = (h, arr) => arr[Math.floor(nextRandom(h) * arr.length)];

export function pickWeighted(h, weights) {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  let r = nextRandom(h) * entries.reduce((s, [, w]) => s + w, 0);
  for (const [key, w] of entries) {
    if ((r -= w) < 0) return key;
  }
  return entries[entries.length - 1][0];
}

/** Elige `n` elementos distintos. */
export function pickDistinct(h, arr, n) {
  const pool = [...arr];
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(nextRandom(h) * pool.length), 1)[0]);
  return out;
}
