// Estado y reglas de una gira. Funciones puras sobre un objeto JSON serializable; la UI solo dibuja `run`.
// run.status: 'map' | 'combat' | 'reward' | 'shop' | 'event' | 'training' | 'doctor' | 'rest' | 'won' | 'lost'
// run.act: índice del acto actual (config.acts).
import { RUN, REWARD_POOLS } from '../data/run.js';
import { EVENTS } from '../data/events.js';
import { CARDS, INJURY_ID, STUN_ID, upgradedId } from '../data/cards.js';
import { ENEMIES, ENCOUNTERS } from '../data/enemies.js';
import { MODIFIERS, RELIC_IDS } from '../data/modifiers.js';
import { ITEMS, ITEM_IDS } from '../data/items.js';
import { generateMap, findNode } from './map.js';
import { nextRandom, randInt, pickOne, pickWeighted, pickDistinct } from './random.js';

const COMBAT_TYPES = ['combat', 'elite', 'boss'];

/** Modificadores acumulados hasta el nivel de campeonato indicado. */
export function levelMods(level = 0, config = RUN) {
  const m = { momentumMaxDelta: 0, eliteAddEscapes: 0, startInjuries: 0, bossAddEscapes: 0, bossStartMomentum: 0, goldMult: 1, priceMult: 1 };
  for (const lv of config.levels.slice(1, level + 1)) {
    for (const [k, v] of Object.entries(lv.mods ?? {})) {
      if (k === 'goldMult' || k === 'priceMult') m[k] *= v;
      else m[k] += v;
    }
  }
  return m;
}

export function createRun({ character, seed = Date.now(), level = 0, config = RUN }) {
  const run = {
    version: 2, seed, rngState: seed >>> 0,
    characterId: character.id,
    level,
    deck: [...character.deck, ...Array(levelMods(level, config).startInjuries).fill(INJURY_ID)],
    relics: [],
    items: [],
    gold: config.startGold,
    pending: { heat: 0 },
    position: null, visited: [],
    status: 'map', node: null, encounter: null, rewards: null, shop: null, event: null, lastEncounter: null,
    stats: { combatsWon: 0, elitesWon: 0, defeats: 0, injuriesTaken: 0, cardsAdded: 0, goldEarned: 0 },
    log: [],
  };
  startAct(run, 0, config);
  return run;
}

export const RUN_ACTS = RUN.acts;
export const actOf = (run, config = RUN) => config.acts[run.act ?? 0];
export const isFinalAct = (run, config = RUN) => (run.act ?? 0) >= config.acts.length - 1;

/** Prepara el mapa y el jefe (visible desde el principio) de un acto. */
function startAct(run, index, config) {
  run.act = index;
  run.position = null;
  run.visited = [];
  run.lastEncounter = null;
  run.map = generateMap(run, config.map);
  run.bossId = pickOne(run, config.acts[index].encounters.boss);
}

// ───────────────────────── Mapa ─────────────────────────

export function availableNodes(run) {
  if (run.status !== 'map') return [];
  if (!run.position) return run.map.rows[0];
  return findNode(run.map, run.position).next.map((id) => findNode(run.map, id));
}

export function enterNode(run, nodeId, config = RUN) {
  const node = availableNodes(run).find((n) => n.id === nodeId);
  if (!node) throw new Error('Ese nodo no es accesible.');
  run.position = node.id;
  run.visited.push(node.id);
  run.node = { id: node.id, type: node.type, row: node.row };
  if (COMBAT_TYPES.includes(node.type)) {
    const tier = node.type === 'combat' ? 'normal' : node.type;
    const pool = tier === 'boss' ? [run.bossId] : actOf(run, config).encounters[tier];
    const options = pool.length > 1 ? pool.filter((id) => id !== run.lastEncounter) : pool;
    run.encounter = { id: pickOne(run, options), tier };
    run.status = 'combat';
  } else if (node.type === 'shop') {
    run.shop = generateShop(run, config);
    run.status = 'shop';
  } else if (node.type === 'event') {
    const unseen = EVENTS.filter((e) => !run.log.includes(`event:${e.id}`));
    run.event = { id: pickOne(run, unseen.length ? unseen : EVENTS).id, result: null };
    run.log.push(`event:${run.event.id}`);
    run.status = 'event';
  } else {
    run.status = node.type;
  }
  return run;
}

/** Versión del rival ajustada a la fila del mapa (novato → estrella). */
export function scaledEnemy(def, tier, row, act = 0, config = RUN, level = 0) {
  const scaled = scaleByAct(def, tier, row, act, config);
  if (!level) return scaled;
  const m = levelMods(level, config);
  const escapes = [...scaled.escapes];
  const extra = tier === 'elite' ? m.eliteAddEscapes : tier === 'boss' ? m.bossAddEscapes : 0;
  for (let i = 0; i < extra; i++) escapes.push('rope_break');
  return {
    ...scaled, escapes,
    momentumMax: Math.max(40, scaled.momentumMax + (tier === 'boss' ? 0 : m.momentumMaxDelta)),
    startMomentum: (scaled.startMomentum ?? 0) + (tier === 'boss' ? m.bossStartMomentum : 0),
  };
}

function scaleByAct(def, tier, row, act, config) {
  const actCfg = config.acts[act];
  let scale;
  if (tier === 'boss') scale = actCfg.bossScaling;
  else {
    const band = [...actCfg.enemyScaling].reverse().find((b) => row >= b.fromRow);
    scale = band ? { rank: band.rank, ...band[tier] } : null;
  }
  if (!scale) return def;
  const escapes = [...def.escapes];
  for (let i = 0; i < (scale.removeEscapes ?? 0) && escapes.length > 1; i++) escapes.pop();
  for (let i = 0; i < (scale.addEscapes ?? 0); i++) escapes.push('kick_out');
  return { ...def, escapes, rank: scale.rank, momentumMax: def.momentumMax + (scale.momentumMaxDelta ?? 0) };
}

/** Opciones para el motor de combate de este encuentro. */
export function combatSetup(run, character) {
  if (run.status !== 'combat') throw new Error('No hay combate pendiente.');
  const enc = ENCOUNTERS[run.encounter.id];
  const row = run.node?.row ?? 0;
  return {
    character,
    deck: [...run.deck],
    relics: [...run.relics],
    items: [...(run.items ?? [])],
    startHeat: run.pending.heat,
    encounter: enc,
    enemies: enc.enemies.map((id) => scaledEnemy(ENEMIES[id], run.encounter.tier, row, run.act ?? 0, RUN, run.level ?? 0)),
    seed: Math.floor(nextRandom(run) * 2 ** 31),
  };
}

/** Aplica el resultado de un combate terminado. */
export function finishCombat(run, combat, config = RUN) {
  if (run.status !== 'combat' || !combat.isOver) throw new Error('El combate no ha terminado.');
  const { tier, id } = run.encounter;
  run.lastEncounter = id;
  run.pending.heat = 0;
  if (combat.items) run.items = [...combat.items]; // los objetos usados se gastan
  if (combat.winner !== 'player') {
    run.stats.defeats++;
    run.defeatedBy = id;
    if (run.stats.defeats >= config.defeatsAllowed) { run.status = 'lost'; return run; }
  }
  run.stats.combatsWon++;
  if (tier === 'elite') run.stats.elitesWon++;
  const z = combat.player.zones;
  const stunLeft = [...z.drawPile, ...z.hand, ...z.discard].filter((c) => c.id === STUN_ID).length;
  const injuries = stunLeft >= config.injury.stunThreshold ? config.injury.perCombat : 0;
  for (let i = 0; i < injuries; i++) run.deck.push(INJURY_ID);
  run.stats.injuriesTaken += injuries;
  const [gmin, gmax] = config.gold[tier];
  const gold = Math.round(randInt(run, gmin, gmax) * levelMods(run.level ?? 0, config).goldMult);
  addGold(run, gold);
  if (tier === 'boss') {
    if (isFinalAct(run, config)) {
      run.status = 'won';
      run.rewards = { gold, injuries, stunLeft, cards: [], relic: null };
      return run;
    }
    // Fin de acto: gran recompensa y descanso antes del siguiente mapa.
    addGold(run, config.actReward.gold);
    const healed = config.actReward.healInjuries ? healInjuries(run, Infinity) : 0;
    run.rewards = {
      actComplete: true, gold: gold + config.actReward.gold, injuries, stunLeft, healed,
      cards: rollCards(run, config.cardChoices, config.eliteRarityWeights),
      relic: rollRelic(run), cardTaken: false, relicTaken: false,
      item: rollItem(run, 'boss', config), itemTaken: false,
    };
    run.status = 'reward';
    return run;
  }
  run.rewards = {
    gold, injuries, stunLeft,
    cards: rollCards(run, config.cardChoices, tier === 'elite' ? config.eliteRarityWeights : config.rarityWeights),
    relic: tier === 'elite' ? rollRelic(run) : null,
    item: rollItem(run, tier, config),
    cardTaken: false, relicTaken: false, itemTaken: false,
  };
  run.status = 'reward';
  return run;
}

export function takeRewardCard(run, cardId) {
  const r = run.rewards;
  if (run.status !== 'reward' || r.cardTaken || !r.cards.includes(cardId)) throw new Error('Recompensa no disponible.');
  addCard(run, cardId);
  r.cardTaken = true;
}

export function takeRewardRelic(run) {
  const r = run.rewards;
  if (run.status !== 'reward' || !r.relic || r.relicTaken) throw new Error('Reliquia no disponible.');
  addRelic(run, r.relic);
  r.relicTaken = true;
}

// ───────────────────────── Objetos de esquina ─────────────────────────

function rollItem(run, tier, config) {
  return nextRandom(run) < config.items.dropChance[tier] ? pickOne(run, ITEM_IDS) : null;
}

export const itemsFull = (run, config = RUN) => (run.items?.length ?? 0) >= config.items.slots;

export function addItem(run, id, config = RUN) {
  if (!ITEMS[id]) throw new Error(`Objeto desconocido: ${id}`);
  if (itemsFull(run, config)) throw new Error('No te quedan huecos para objetos.');
  run.items = [...(run.items ?? []), id];
}

export function discardItem(run, index) {
  if (!run.items?.[index]) throw new Error('No tienes ese objeto.');
  run.items.splice(index, 1);
}

export function takeRewardItem(run, config = RUN) {
  const r = run.rewards;
  if (run.status !== 'reward' || !r.item || r.itemTaken) throw new Error('Objeto no disponible.');
  addItem(run, r.item, config);
  r.itemTaken = true;
}

export function buyItem(run, i, config = RUN) {
  const it = run.shop?.items?.[i];
  if (run.status !== 'shop' || !it || it.sold) throw new Error('No disponible.');
  if (itemsFull(run, config)) throw new Error('No te quedan huecos para objetos.');
  pay(run, it.price);
  it.sold = true;
  addItem(run, it.id, config);
}

export function leaveNode(run, config = RUN) {
  if (['map', 'combat', 'won', 'lost'].includes(run.status)) throw new Error('No se puede salir ahora.');
  if (run.rewards?.actComplete) {
    Object.assign(run, { status: 'map', node: null, rewards: null, shop: null, event: null, encounter: null });
    startAct(run, (run.act ?? 0) + 1, config);
    return;
  }
  Object.assign(run, { status: 'map', node: null, rewards: null, shop: null, event: null, encounter: null });
}

// ───────────────────────── Mazo, oro y reliquias ─────────────────────────

export function addCard(run, id) {
  if (!CARDS[id]) throw new Error(`Carta desconocida: ${id}`);
  run.deck.push(id);
  if (id !== INJURY_ID) run.stats.cardsAdded++;
}
export function addGold(run, n) { run.gold = Math.max(0, run.gold + n); if (n > 0) run.stats.goldEarned += n; }
export function addRelic(run, id) {
  if (MODIFIERS[id]?.kind !== 'relic') throw new Error(`Reliquia desconocida: ${id}`);
  if (!run.relics.includes(id)) run.relics.push(id);
}
export const injuryCount = (run) => run.deck.filter((id) => id === INJURY_ID).length;
export function upgradeCardAt(run, i) {
  const up = upgradedId(run.deck[i]);
  if (!up) throw new Error('Esa carta no se puede mejorar.');
  run.deck[i] = up;
  return up;
}
export function removeCardAt(run, i) {
  if (i < 0 || i >= run.deck.length) throw new Error('Carta no válida.');
  return run.deck.splice(i, 1)[0];
}
export function healInjuries(run, n) {
  let healed = 0;
  for (let i = run.deck.length - 1; i >= 0 && healed < n; i--) if (run.deck[i] === INJURY_ID) { run.deck.splice(i, 1); healed++; }
  return healed;
}

// ───────────────────────── Recompensas y tienda ─────────────────────────

const poolOf = (run) => REWARD_POOLS[run.characterId] ?? REWARD_POOLS.kid_maniac;

function rollCards(run, n, weights) {
  const pool = poolOf(run);
  const out = [];
  for (let g = 0; out.length < n && g < 60; g++) {
    const id = pickOne(run, pool[pickWeighted(run, weights)]);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

function rollRelic(run) {
  const options = RELIC_IDS.filter((id) => !run.relics.includes(id));
  return options.length ? pickOne(run, options) : null;
}

export function rarityOf(run, id) {
  const base = CARDS[id].baseId;
  const pool = poolOf(run);
  return Object.keys(pool).find((r) => pool[r].includes(base)) ?? 'common';
}

function generateShop(run, config) {
  const cards = rollCards(run, config.shop.cards, config.rarityWeights).map((id) => {
    const up = nextRandom(run) < config.shop.upgradedChance && upgradedId(id);
    return { id: up || id, price: Math.round((config.prices.card[rarityOf(run, id)] + (up ? config.prices.upgradedMarkup : 0)) * levelMods(run.level ?? 0, config).priceMult), sold: false };
  });
  const relics = pickDistinct(run, RELIC_IDS.filter((id) => !run.relics.includes(id)), config.shop.relics)
    .map((id) => ({ id, price: Math.round(config.prices.relic[MODIFIERS[id].rarity ?? 'common'] * levelMods(run.level ?? 0, config).priceMult), sold: false }));
  const items = pickDistinct(run, ITEM_IDS, config.items.inShop)
    .map((id) => ({ id, price: config.items.prices[ITEMS[id].rarity] ?? 60, sold: false }));
  return { cards, relics, items, removalPrice: config.prices.removal, removalUsed: false };
}

function pay(run, price) { if (run.gold < price) throw new Error('No tienes oro suficiente.'); run.gold -= price; }
export function buyCard(run, i) {
  const it = run.shop?.cards[i];
  if (run.status !== 'shop' || !it || it.sold) throw new Error('No disponible.');
  pay(run, it.price); it.sold = true; addCard(run, it.id);
}
export function buyRelic(run, i) {
  const it = run.shop?.relics[i];
  if (run.status !== 'shop' || !it || it.sold) throw new Error('No disponible.');
  pay(run, it.price); it.sold = true; addRelic(run, it.id);
}
export function buyRemoval(run, deckIndex) {
  if (run.status !== 'shop' || run.shop.removalUsed) throw new Error('No disponible.');
  pay(run, run.shop.removalPrice); run.shop.removalUsed = true;
  return removeCardAt(run, deckIndex);
}

// ───────────────────────── Nodos de servicio ─────────────────────────

const requireStatus = (run, s) => { if (run.status !== s) throw new Error('Acción no disponible aquí.'); };
export function trainingUpgrade(run, i) { requireStatus(run, 'training'); const up = upgradeCardAt(run, i); leaveNode(run); return up; }
export function doctorHeal(run) { requireStatus(run, 'doctor'); const n = healInjuries(run, Infinity); leaveNode(run); return n; }
export function doctorRemove(run, i) { requireStatus(run, 'doctor'); const id = removeCardAt(run, i); leaveNode(run); return id; }
export function restHeal(run, config = RUN) { requireStatus(run, 'rest'); const n = healInjuries(run, config.rest.healInjuries); leaveNode(run); return n; }
export function restHype(run, config = RUN) { requireStatus(run, 'rest'); run.pending.heat += config.rest.nextCombatHeat; leaveNode(run); }

// ───────────────────────── Eventos ─────────────────────────

export const currentEvent = (run) => (run.event ? EVENTS.find((e) => e.id === run.event.id) : null);
export const choiceAvailable = (run, choice) => !(choice.requires?.gold && run.gold < choice.requires.gold);

export function choiceNeedsCard(choice) {
  const flat = (ops) => ops.flatMap((o) => (o.chance !== undefined ? [...o.success, ...o.fail] : [o]));
  const ops = flat(choice.ops);
  if (ops.some((o) => o.upgradeChosen)) return 'upgrade';
  if (ops.some((o) => o.removeChosen)) return 'remove';
  return null;
}

export function resolveEvent(run, choiceIndex, { cardIndex } = {}) {
  const ev = currentEvent(run);
  if (run.status !== 'event' || !ev || run.event.result) throw new Error('No hay evento pendiente.');
  const choice = ev.choices[choiceIndex];
  if (!choice || !choiceAvailable(run, choice)) throw new Error('Opción no disponible.');
  const out = [];
  applyOps(run, choice.ops, out, cardIndex);
  run.event.result = { choice: choiceIndex, lines: out.length ? out : ['No pasa nada.'] };
  return run.event.result.lines;
}

function applyOps(run, ops, out, cardIndex) {
  for (const op of ops) {
    if (op.gold) { addGold(run, op.gold); out.push(`${op.gold > 0 ? '+' : ''}${op.gold} oro.`); }
    if (op.addCard) { addCard(run, op.addCard); out.push(`${CARDS[op.addCard].name} entra en tu mazo.`); }
    if (op.addRandomCard) { const id = pickOne(run, poolOf(run)[op.addRandomCard]); addCard(run, id); out.push(`${CARDS[id].name} entra en tu mazo.`); }
    if (op.relic) {
      const id = op.relic === 'random' ? rollRelic(run) : op.relic;
      if (id) { addRelic(run, id); out.push(`Consigues la reliquia ${MODIFIERS[id].name}.`); }
    }
    if (op.upgradeRandom) {
      for (let k = 0; k < op.upgradeRandom; k++) {
        const idx = run.deck.map((id, i) => (upgradedId(id) ? i : -1)).filter((i) => i >= 0);
        if (!idx.length) break;
        out.push(`${CARDS[upgradeCardAt(run, pickOne(run, idx))].name}: ¡mejorada!`);
      }
    }
    if (op.upgradeChosen) out.push(`${CARDS[upgradeCardAt(run, cardIndex)].name}: ¡mejorada!`);
    if (op.removeChosen) out.push(`${CARDS[removeCardAt(run, cardIndex)].name} sale de tu mazo.`);
    if (op.healInjuries) { const n = healInjuries(run, op.healInjuries); out.push(n ? `Curas ${n} Lesión(es).` : 'No tenías Lesiones.'); }
    if (op.nextHeat) { run.pending.heat += op.nextHeat; out.push(`Empezarás el próximo combate con +${op.nextHeat} Heat.`); }
    if (op.chance !== undefined) {
      const ok = nextRandom(run) < op.chance;
      out.push(ok ? '¡Sale bien!' : 'Mala suerte…');
      applyOps(run, ok ? op.success : op.fail, out, cardIndex);
    }
  }
}
