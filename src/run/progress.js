// Progreso permanente entre partidas (en el navegador): nivel de campeonato desbloqueado por luchador.
import { RUN } from '../data/run.js';

const KEY = 'wms-progress-v1';

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

function write(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* sin almacenamiento */ }
}

/** Nivel máximo que se puede elegir con este luchador. */
export function maxLevel(characterId) {
  return Math.min(read()[characterId]?.maxLevel ?? 0, RUN.levels.length - 1);
}

/** Registra una victoria: desbloquea el siguiente nivel si se ganó en el nivel más alto disponible. */
export function recordWin(characterId, level) {
  const data = read();
  const cur = data[characterId] ?? { maxLevel: 0, wins: 0 };
  cur.wins = (cur.wins ?? 0) + 1;
  if (level >= cur.maxLevel) cur.maxLevel = Math.min(level + 1, RUN.levels.length - 1);
  data[characterId] = cur;
  write(data);
  return cur;
}

export function winsOf(characterId) { return read()[characterId]?.wins ?? 0; }
