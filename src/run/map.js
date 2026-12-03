// Generación del mapa de la gira: filas de nodos conectadas, de abajo arriba, terminando en el jefe.
import { randInt, nextRandom, pickWeighted } from './random.js';

/**
 * Devuelve { rows: Node[][], boss: Node }.
 * Node = { id, row, col, x (0..1), type, next: id[] }
 */
export function generateMap(h, cfg) {
  const rows = [];
  for (let r = 0; r < cfg.rows; r++) {
    const width = randInt(h, cfg.minWidth, cfg.maxWidth);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id: `r${r}c${i}`, row: r, col: i, x: (i + 0.5) / width, type: nodeType(h, r, cfg), next: [] });
    }
    rows.push(row);
  }

  for (let r = 0; r < cfg.rows - 1; r++) {
    const cur = rows[r];
    const nxt = rows[r + 1];
    const nearest = (x) => nxt.reduce((best, n) => (Math.abs(n.x - x) < Math.abs(best.x - x) ? n : best), nxt[0]);
    for (const node of cur) {
      const main = nearest(node.x);
      node.next.push(main.id);
      if (nextRandom(h) < cfg.branchChance) {
        const side = nxt[main.col + (nextRandom(h) < 0.5 ? -1 : 1)];
        if (side && !node.next.includes(side.id)) node.next.push(side.id);
      }
    }
    // Todo nodo debe ser alcanzable.
    for (const n of nxt) {
      if (cur.some((c) => c.next.includes(n.id))) continue;
      const from = cur.reduce((best, c) => (Math.abs(c.x - n.x) < Math.abs(best.x - n.x) ? c : best), cur[0]);
      from.next.push(n.id);
    }
  }

  const boss = { id: 'boss', row: cfg.rows, col: 0, x: 0.5, type: 'boss', next: [] };
  for (const n of rows[cfg.rows - 1]) n.next.push(boss.id);
  return { rows, boss };
}

function nodeType(h, r, cfg) {
  if (r === 0) return cfg.firstRow;
  if (r === cfg.rows - 1) return cfg.lastRow;
  const weights = { ...cfg.weights };
  if (r < cfg.eliteFromRow) weights.elite = 0;
  return pickWeighted(h, weights);
}

export function allNodes(map) {
  return [...map.rows.flat(), map.boss];
}

export function findNode(map, id) {
  return allNodes(map).find((n) => n.id === id) ?? null;
}
