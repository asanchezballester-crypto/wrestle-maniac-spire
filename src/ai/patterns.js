// IA de rivales por patrones (como en Slay the Spire): ciclo de movimientos + sustituciones condicionales.
// Si el Momentum está lleno, la intención es siempre la COBERTURA.

export function initAI(enemy, rng) {
  const { ai } = enemy.def;
  enemy.cycleIndex = ai.start === 'random' ? Math.floor(rng() * ai.cycle.length) : (ai.start ?? 0);
  enemy.cooldowns = {};
}

/** Decide y devuelve la próxima intención del rival (no la ejecuta). */
export function chooseIntent(combat, enemy) {
  for (const k of Object.keys(enemy.cooldowns)) if (enemy.cooldowns[k] > 0) enemy.cooldowns[k]--;
  if (enemy.momentum >= enemy.def.momentumMax) return makeIntent(enemy, 'pin');
  const { ai } = enemy.def;
  for (const o of ai.overrides ?? []) {
    if ((enemy.cooldowns[o.move] ?? 0) > 0) continue;
    if (o.when.pileStunAtLeast !== undefined && combat.pileStun(enemy) >= o.when.pileStunAtLeast) {
      enemy.cooldowns[o.move] = o.cooldown ?? 0;
      return makeIntent(enemy, o.move);
    }
  }
  const move = ai.cycle[enemy.cycleIndex % ai.cycle.length];
  enemy.cycleIndex++;
  return makeIntent(enemy, move);
}

function makeIntent(enemy, moveId) {
  if (moveId === 'pin') return { kind: 'pin', moveId: 'pin', name: 'Cobertura', intent: 'pin' };
  const m = enemy.def.moves[moveId];
  return { kind: 'move', moveId, ...m };
}
