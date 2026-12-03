// Motor de combate (asimétrico, estilo Slay the Spire). No sabe nada de la interfaz:
// cada acción devuelve EVENTOS que la UI anima.
import { RULES as DEFAULT_RULES } from '../data/config.js';
import { CARDS, STUN_ID, isPin, isAttack } from '../data/cards.js';
import { MODIFIERS } from '../data/modifiers.js';
import { mulberry32 } from './rng.js';
import { makeZones, shuffleInPlace, drawOne, insertAtRandom, takeFromHand, discardHand } from './deck.js';
import { pinWinChance, playerEscapeChance } from './pin.js';
import { initAI, chooseIntent } from '../ai/patterns.js';
import { ITEMS } from '../data/items.js';

const newStats = () => ({ itemsUsed: 0, cardsPlayed: 0, stunDealt: 0, stunTaken: 0, blocked: 0, maxChain: 0, pinsTried: 0, escapes: 0, sold: 0, comebacks: 0, holds: 0, breaths: 0 });

export class Combat {
  /**
   * @param {object} o
   * @param {object} o.character   luchador jugable (characters.js)
   * @param {string[]} [o.deck]    mazo (por defecto, el inicial del luchador)
   * @param {object[]} o.enemies   definiciones de rivales (enemies.js)
   * @param {string[]} [o.relics]  modificadores extra del jugador
   * @param {boolean} [o.interactive]  las cuentas se pausan para que el jugador decida (sujetar / último aliento)
   * @param {function} [o.decide]  política automática para esas decisiones: (pending) => boolean (bot y simulaciones)
   */
  constructor({ character, deck, enemies, seed = Date.now(), rules = {}, cards = CARDS, relics = [], startHeat = 0, items = [], interactive = false, decide = null }) {
    this.interactive = interactive;
    this.decidePolicy = decide;
    this.pending = null; // decisión pendiente durante una cuenta
    this.items = [...items]; // objetos de esquina (un solo uso)
    this.rules = { ...DEFAULT_RULES, ...rules };
    this.cards = cards;
    this.rng = mulberry32(seed);
    this.seed = seed;
    this._uid = 0;
    this.turn = 0;
    this.phase = 'setup';
    this.winner = null;
    this.stats = newStats();

    const zones = makeZones();
    zones.drawPile = (deck ?? character.deck).map(this.makeCard);
    shuffleInPlace(zones.drawPile, this.rng);
    this.player = {
      def: character, name: character.name, heat: startHeat, energy: 0, guard: 0, reversal: false,
      chain: 0, altura: 0, sospecha: 0, comeback: 0, statuses: { dolorido: 0, mareado: 0, abierto: 0 }, flags: {}, zones, modifiers: [...(character.passives ?? []), ...relics], powers: [], modState: {},
    };
    this.enemies = enemies.map((def, i) => ({
      uid: `e${i}`, id: def.id, def, name: def.name,
      pile: def.escapes.map(this.makeCard),
      guard: 0, momentum: def.startMomentum ?? 0, presa: 0, strength: 0, stunThisTurn: 0, statuses: new Set(), pinned: false, intent: null, flags: {},
    }));
  }

  makeCard = (id) => ({ uid: ++this._uid, id });
  def(card) { return this.cards[card.id]; }
  get isOver() { return this.phase === 'over'; }
  get alive() { return this.enemies.filter((e) => !e.pinned); }
  enemy(uid) { return this.enemies.find((e) => e.uid === uid) ?? null; }

  // ───────────────────────── Flujo ─────────────────────────

  start() {
    if (this.phase !== 'setup') throw new Error('El combate ya ha empezado.');
    const events = [];
    for (const e of this.enemies) initAI(e, this.rng);
    this._hooks('onCombatStart', events);
    this._tickPlayerStatus(['abierto'], events);
    this._chooseIntents(events);
    this._beginPlayerTurn(events);
    return events;
  }

  /** Trampa: al final de tu turno el árbitro revisa la Sospecha. */
  sospechaLimit() {
    return this.rules.sospechaLimit + this._playerMods().reduce((s, id) => s + (MODIFIERS[id]?.sospechaLimitDelta ?? 0), 0);
  }

  addSospecha(n, events) {
    const p = this.player;
    const prev = p.sospecha;
    p.sospecha = Math.max(0, p.sospecha + n);
    if (prev !== p.sospecha) events.push({ type: 'sospecha', value: p.sospecha, prev, limit: this.sospechaLimit() });
  }

  _refereeCheck(events) {
    const p = this.player;
    if (p.sospecha <= 0) return;
    if (p.sospecha >= this.sospechaLimit()) {
      if (this._playerMods().includes('silver_tongue') && !p.flags.talkedOut) {
        p.flags.talkedOut = true;
        events.push({ type: 'passive', enemyId: null, name: 'Pico de Oro', text: '«¿Yo, árbitro? ¡Si no he hecho nada!»' });
      } else {
        for (let i = 0; i < this.rules.caughtStun; i++) insertAtRandom(p.zones.drawPile, this.makeCard(STUN_ID), this.rng);
        this.stats.stunTaken += this.rules.caughtStun;
        p.flags.energyPenalty = this.rules.caughtEnergyLoss;
        this.stats.caught = (this.stats.caught ?? 0) + 1;
        events.push({ type: 'caught', stun: this.rules.caughtStun, energy: this.rules.caughtEnergyLoss, total: this.playerStun() });
      }
      this.addSospecha(-p.sospecha, events);
      return;
    }
    const decay = this.rules.sospechaDecay + this._playerMods().reduce((s, id) => s + (MODIFIERS[id]?.sospechaDecayDelta ?? 0), 0);
    this.addSospecha(-decay, events);
  }

  _tickPlayerStatus(keys, events) {
    const st = this.player.statuses;
    for (const k of keys) {
      if (st[k] > 0) { st[k]--; events.push({ type: 'playerStatus', status: k, value: st[k] }); }
    }
  }

  applyPlayerStatus(status, turns, events) {
    this.player.statuses[status] += turns;
    events.push({ type: 'playerStatus', status, value: this.player.statuses[status], added: turns });
  }

  _beginPlayerTurn(events) {
    const p = this.player;
    this.turn++;
    this.phase = 'player';
    p.energy = this.rules.energyPerTurn - (p.flags.energyPenalty ?? 0);
    p.flags.energyPenalty = 0;
    p.guard = 0;
    p.reversal = false;
    p.chain = 0;
    p.flags.jawUsed = false;
    for (const e of this.enemies) e.stunThisTurn = 0;
    events.push({ type: 'turnStart', turn: this.turn });
    this._hooks('onTurnStart', events);
    // Mareado: robas una carta menos.
    this.drawCards(this.rules.handSize - (p.statuses.mareado > 0 ? 1 : 0), events);
  }

  endTurn() {
    if (this.phase !== 'player') throw new Error('No es tu turno.');
    const events = [];
    const p = this.player;
    discardHand(p.zones);
    p.chain = 0;
    // Dolorido y Mareado duran tus turnos; Abierto dura los turnos del rival.
    this._tickPlayerStatus(['dolorido', 'mareado'], events);
    this._refereeCheck(events);
    for (const e of this.enemies) e.statuses.delete('rebounding');
    events.push({ type: 'turnEnd' });

    this.phase = 'enemy';
    this._enemyQueue = [...this.alive];
    this._pausedEnemy = null;
    return this._runEnemyPhase(events);
  }

  /** Turno rival, reanudable: una cuenta sobre ti puede pausarlo para que decidas (último aliento). */
  _runEnemyPhase(events) {
    if (this._pausedEnemy) { this._afterEnemyAction(this._pausedEnemy, events); this._pausedEnemy = null; }
    while (this._enemyQueue.length) {
      const e = this._enemyQueue.shift();
      if (e.pinned) continue;
      e.guard = 0;
      e.statuses.delete('counter');
      events.push({ type: 'enemyTurn', enemyId: e.uid });
      this._enemyHooks(e, 'onEnemyTurnStart', events);
      this._executeIntent(e, events);
      if (this.isOver) return events;
      if (this.pending) { this._pausedEnemy = e; return events; }
      this._afterEnemyAction(e, events);
    }
    this._chooseIntents(events);
    this._beginPlayerTurn(events);
    return events;
  }

  _afterEnemyAction(e, events) {
    // Se zafa: pierde 1 de Presa al final de su turno (salvo Presa de Hierro).
    if (e.presa > 0 && !this._playerMods().some((id) => MODIFIERS[id]?.presaNoDecay)) this._setPresa(e, e.presa - 1, events);
  }

  _chooseIntents(events) {
    for (const e of this.alive) {
      e.intent = chooseIntent(this, e);
      events.push({ type: 'intent', enemyId: e.uid, intent: e.intent });
    }
  }

  // ───────────────────────── Robo ─────────────────────────

  drawCards(n, events) {
    const z = this.player.zones;
    let drawn = 0;
    for (let i = 0; i < n; i++) {
      const card = drawOne(z, this.rng, (count) => events.push({ type: 'reshuffle', count }));
      if (!card) break;
      if (z.hand.length >= this.rules.maxHandSize) { z.discard.push(card); continue; }
      z.hand.push(card);
      drawn++;
    }
    events.push({ type: 'draw', count: drawn });
  }

  // ───────────────────────── Jugar cartas ─────────────────────────

  heatRequirement(def, target) {
    if (!def.heatReq) return 0;
    let req = def.heatReq;
    if (isPin(def)) {
      for (const id of this._playerMods()) {
        req += MODIFIERS[id]?.pinReqDelta ?? 0;
        req += MODIFIERS[id]?.pinReqDeltaFn?.(this) ?? 0;
      }
      for (const id of target?.def.passives ?? []) req += MODIFIERS[id]?.pinnedReqDelta ?? 0;
    }
    return Math.max(0, req);
  }

  needsTarget(def) { return def.target === 'enemy' && this.alive.length > 1; }

  /** Comprueba si se puede jugar. REGLA: el Heat se mira ANTES de resolver ningún efecto. */
  canPlay(uid, targetUid) {
    if (this.phase !== 'player') return { ok: false, reason: this.isOver ? 'El combate ha terminado.' : 'No es tu turno.' };
    const card = this.player.zones.hand.find((c) => c.uid === uid);
    if (!card) return { ok: false, reason: 'La carta no está en tu mano.' };
    const def = this.def(card);
    if (def.unplayable) return { ok: false, reason: 'Esta carta no se puede jugar.' };
    if (def.cost > this.player.energy) return { ok: false, reason: `Energía insuficiente (${this.player.energy}/${def.cost}).` };
    const target = def.target === 'enemy' ? this._resolveTarget(targetUid) : null;
    if (def.target === 'enemy' && !target) return { ok: false, needsTarget: true, reason: 'Elige un rival.' };
    const req = this.heatRequirement(def, target);
    if (this.player.heat < req) return { ok: false, heatShort: true, reason: `Necesitas ${req} Heat antes de jugarla (tienes ${this.player.heat}).` };
    const st = def.requires?.targetStatus;
    if (st && !target.statuses.has(st)) return { ok: false, reason: 'El rival debe estar Al rebote.' };
    return { ok: true, target };
  }

  _resolveTarget(targetUid) {
    if (targetUid) { const t = this.enemy(targetUid); return t && !t.pinned ? t : null; }
    return this.alive.length === 1 ? this.alive[0] : null;
  }

  playCard(uid, targetUid) {
    const check = this.canPlay(uid, targetUid);
    if (!check.ok) throw new Error(check.reason);
    const p = this.player;
    const card = takeFromHand(p.zones, uid);
    const def = this.def(card);
    const target = check.target;
    p.energy -= def.cost;
    this.stats.cardsPlayed++;
    const events = [{ type: 'play', card: { uid: card.uid, id: card.id }, targetId: target?.uid ?? null }];
    const chainBefore = p.chain;

    // Contrallave: el rival revierte tu Golpe/Remate.
    if (isAttack(def) && target?.statuses.has('counter')) {
      target.statuses.delete('counter');
      events.push({ type: 'countered', enemyId: target.uid, cardId: def.id });
      this.addMomentum(target, this.rules.counterMomentum, events);
      this._setChain(0, events);
      p.zones.discard.push(card);
      return events;
    }

    const effects = [...def.effects];
    const presaBefore = target?.presa ?? 0;
    const alturaBefore = p.altura;
    for (const b of def.bonus) {
      if (b.minChain !== undefined && chainBefore >= b.minChain) { effects.push(...b.effects); events.push({ type: 'bonus', label: `Cadena ${b.minChain}+` }); }
      if (b.minAltura !== undefined && alturaBefore >= b.minAltura) { effects.push(...b.effects); events.push({ type: 'bonus', label: `Altura ${b.minAltura}` }); }
      if (b.minPresa !== undefined && presaBefore >= b.minPresa) { effects.push(...b.effects); events.push({ type: 'bonus', label: `Presa ${b.minPresa}+` }); }
    }
    if (def.type === 'slam') {
      const bonus = this._playerMods().reduce((s, id) => s + (MODIFIERS[id]?.slamBonus ?? 0), 0);
      if (bonus) effects.push({ type: 'stun', amount: bonus, perChain: 0 });
    }
    if (def.type === 'golpe' && target?.statuses.has('rebounding')) {
      target.statuses.delete('rebounding');
      effects.unshift({ type: 'stun', amount: this.rules.reboundBonusStun, perChain: 0 });
      events.push({ type: 'bonus', label: 'Al rebote' });
    }
    const ordered = [...effects.filter((e) => e.type !== 'pin'), ...effects.filter((e) => e.type === 'pin')];
    this._pinCancelled = false;
    for (const e of ordered) {
      if (this.isOver) break;
      this._resolve(e, def, target, chainBefore, events, presaBefore, alturaBefore);
    }
    // Los Slams consumen toda la Presa del rival.
    if (def.type === 'slam' && target && target.presa > 0) this._setPresa(target, 0, events, true);
    // Los Aéreos consumen tu Altura.
    if (def.type === 'aereo' && p.altura > 0) {
      const keep = this._playerMods().some((id) => MODIFIERS[id]?.aereoKeepsAltura);
      this._setAltura(keep ? p.altura - 1 : 0, events, true);
    }

    // Cadena: Golpes suman, Remates consumen, el resto (salvo Fluidas) rompe.
    if (def.type === 'remate') {
      const keepHalf = this._playerMods().some((id) => MODIFIERS[id]?.remateKeepsHalf);
      this._setChain(keepHalf ? Math.floor(chainBefore / 2) : 0, events, true);
    } else if (def.golpes > 0) {
      this._setChain(chainBefore + def.golpes, events);
    } else if (!def.fluido) {
      this._setChain(0, events);
    }

    if (this._pinCancelled) {
      p.zones.hand.push(card); // cobertura anulada: la carta vuelve a la mano
      events.push({ type: 'returnToHand', cardId: card.id });
    } else if (def.type === 'estilo' || def.exhaust) p.zones.removed.push(card);
    else p.zones.discard.push(card);
    this._hooks('onCardPlayed', events, { def });
    return events;
  }

  // ───────────────────────── Vender el daño y Remontada ─────────────────────────

  /** Vender un STUN: Heat y un punto de Remontada. La carta ya se elimina por ser «exhaust». */
  _sellStun(events) {
    const p = this.player;
    this.stats.sold++;
    p.comeback += 1;
    events.push({ type: 'sold', comeback: p.comeback, threshold: this.comebackThreshold(), total: this.playerStun() });
    const heel = this._playerMods().map((id) => MODIFIERS[id]?.sellOverride).find(Boolean);
    this.gainHeat(heel?.sellHeat ?? this.rules.sellHeat, events, 'Vender el golpe');
    if (heel?.sellSospecha) this.addSospecha(heel.sellSospecha, events);
    this._hooks('onSold', events);
    if (p.comeback >= this.comebackThreshold()) this._comeback(events);
  }

  /** Suma puntos de Remontada sin vender (Hulk-Up). */
  addComeback(n, events) {
    const p = this.player;
    p.comeback += n;
    events.push({ type: 'comebackGain', comeback: p.comeback, threshold: this.comebackThreshold() });
    if (p.comeback >= this.comebackThreshold()) this._comeback(events);
  }

  _comeback(events) {
    const p = this.player;
    const cb = this.rules.comeback;
    p.comeback = 0;
    this.stats.comebacks++;
    events.push({ type: 'comeback', energy: cb.energy, draw: cb.draw, heat: cb.heat });
    p.energy += cb.energy;
    events.push({ type: 'energy', amount: cb.energy, total: p.energy });
    this.gainHeat(cb.heat, events, '¡Remontada!');
    this.drawCards(cb.draw, events);
    this._hooks('onComeback', events);
  }

  _setChain(value, events, consumed = false) {
    const p = this.player;
    const prev = p.chain;
    p.chain = value;
    this.stats.maxChain = Math.max(this.stats.maxChain, value);
    if (prev !== value) events.push({ type: 'chain', value, prev, consumed, broken: value === 0 && !consumed });
    this._hooks('onChain', events, { chain: value, prev });
  }

  _resolve(e, def, target, chain, events, presa = 0, altura = 0) {
    const p = this.player;
    const scaled = (e.amount ?? 0) + (e.perChain ?? 0) * chain + (e.perPresa ?? 0) * presa + (e.perAltura ?? 0) * altura
      + Math.floor((e.perSospecha ?? 0) * p.sospecha);
    switch (e.type) {
      case 'stun': {
        const targets = def.target === 'all' ? this.alive : [target];
        // Dolorido: cada efecto de STUN de tus cartas mete 1 menos.
        const amount = p.statuses.dolorido > 0 ? Math.max(0, scaled - 1) : scaled;
        for (const t of targets) this.addStunToEnemy(t, amount, events);
        break;
      }
      case 'heat': this.gainHeat(scaled, events); break;
      case 'guard':
        p.guard += e.amount;
        events.push({ type: 'playerGuard', amount: e.amount, total: p.guard });
        break;
      case 'momentum': this.addMomentum(target, e.amount, events); break;
      case 'status':
        target.statuses.add(e.status);
        events.push({ type: 'status', enemyId: target.uid, status: e.status });
        break;
      case 'drainEscape': this.drainEscape(target, e.amount, events); break;
      case 'purgeHand': {
        const z = p.zones;
        const stuns = z.hand.filter((c) => c.id === STUN_ID);
        z.hand = z.hand.filter((c) => c.id !== STUN_ID);
        z.removed.push(...stuns);
        events.push({ type: 'purge', count: stuns.length, total: this.playerStun() });
        break;
      }
      case 'draw': this.drawCards(e.amount, events); break;
      case 'recycleEscapes': {
        const z = p.zones;
        const esc = z.discard.filter((c) => this.def(c).escape);
        z.discard = z.discard.filter((c) => !this.def(c).escape);
        z.drawPile.push(...esc);
        shuffleInPlace(z.drawPile, this.rng);
        events.push({ type: 'recycle', count: esc.length });
        break;
      }
      case 'reversal':
        p.reversal = true;
        events.push({ type: 'reversalReady' });
        break;
      case 'power':
        p.powers.push(e.id);
        p.modState[e.id] = {};
        events.push({ type: 'power', id: e.id });
        break;
      case 'pin': this._pinEnemy(target, events); break;
      case 'sell': this._sellStun(events); break;
      case 'comeback': this.addComeback(e.amount, events); break;
      case 'stunToHand': {
        const z = p.zones;
        let n = 0;
        for (let i = 0; i < e.amount; i++) {
          const c = this.makeCard(STUN_ID);
          if (z.hand.length < this.rules.maxHandSize) { z.hand.push(c); n++; } else z.drawPile.push(c);
        }
        events.push({ type: 'stunToHand', count: n, total: this.playerStun() });
        break;
      }
      case 'presa': this._setPresa(target, target.presa + e.amount, events); break;
      case 'altura': this.gainAltura(e.amount, events); break;
      case 'sospecha': this.addSospecha(e.amount, events); break;
      default: throw new Error(`Efecto desconocido: ${e.type}`);
    }
  }

  // ───────────────────────── Objetos de esquina ─────────────────────────

  canUseItem(index, targetUid) {
    if (this.phase !== 'player') return { ok: false, reason: 'No es tu turno.' };
    const def = ITEMS[this.items[index]];
    if (!def) return { ok: false, reason: 'No tienes ese objeto.' };
    if (def.target === 'enemy' && !this._resolveTarget(targetUid)) return { ok: false, needsTarget: true, reason: 'Elige un rival.' };
    return { ok: true, def };
  }

  useItem(index, targetUid) {
    const check = this.canUseItem(index, targetUid);
    if (!check.ok) throw new Error(check.reason);
    const { def } = check;
    const target = def.target === 'enemy' ? this._resolveTarget(targetUid) : null;
    const p = this.player;
    this.items.splice(index, 1);
    this.stats.itemsUsed++;
    const events = [{ type: 'item', id: def.id, targetId: target?.uid ?? null }];
    for (const e of def.effects) {
      switch (e.type) {
        case 'stun': this.addStunToEnemy(target, e.amount, events, { ignoreGuard: e.ignoreGuard }); break;
        case 'heat': this.gainHeat(e.amount, events, def.name); break;
        case 'guard': p.guard += e.amount; events.push({ type: 'playerGuard', amount: e.amount, total: p.guard }); break;
        case 'energy': p.energy += e.amount; events.push({ type: 'energy', amount: e.amount, total: p.energy }); break;
        case 'draw': this.drawCards(e.amount, events); break;
        case 'momentum': this.addMomentum(target, e.amount, events); break;
        case 'cleanse': {
          const z = p.zones;
          let left = e.amount;
          for (const zone of ['hand', 'drawPile', 'discard']) {
            for (let i = z[zone].length - 1; i >= 0 && left > 0; i--) {
              if (z[zone][i].id === STUN_ID) { z.removed.push(z[zone].splice(i, 1)[0]); left--; }
            }
          }
          events.push({ type: 'purge', count: e.amount - left, total: this.playerStun() });
          break;
        }
        case 'addHand': p.zones.hand.push(this.makeCard(e.cardId)); events.push({ type: 'tempCard', cardId: e.cardId }); break;
        case 'addDeck': this.addTempCard(e.cardId, events); break;
        default: throw new Error(`Efecto de objeto desconocido: ${e.type}`);
      }
    }
    return events;
  }

  // ───────────────────────── Subsistemas ─────────────────────────

  gainHeat(amount, events, source) {
    const p = this.player;
    const before = p.heat;
    p.heat = Math.max(0, Math.min(this.rules.heatMax, p.heat + amount));
    if (p.heat !== before) events.push({ type: 'heat', delta: p.heat - before, value: p.heat, source });
  }

  addStunToEnemy(enemy, amount, events, { ignoreGuard = false } = {}) {
    if (amount <= 0) return 0;
    const blocked = ignoreGuard ? 0 : Math.min(enemy.guard, amount);
    enemy.guard -= blocked;
    const added = amount - blocked;
    for (let i = 0; i < added; i++) enemy.pile.push(this.makeCard(STUN_ID));
    this.stats.stunDealt += added;
    events.push({ type: 'enemyStun', enemyId: enemy.uid, added, blocked, ...this.pileInfo(enemy) });
    if (added > 0) this._enemyHooks(enemy, 'onEnemyStunned', events, { amount: added });
    // Movimientos rompibles: si le metes suficiente STUN este turno, cancelas su carga.
    enemy.stunThisTurn += added;
    const it = enemy.intent;
    if (it?.breakable && !it.broken && enemy.stunThisTurn >= it.breakable) {
      enemy.intent = { kind: 'move', moveId: 'broken', name: '¡Carga rota!', intent: 'stunned', broken: true };
      events.push({ type: 'intentBroken', enemyId: enemy.uid, move: it.name });
      events.push({ type: 'intent', enemyId: enemy.uid, intent: enemy.intent });
    }
    return added;
  }

  gainAltura(n, events) { this._setAltura(Math.min(this.rules.alturaMax, this.player.altura + n), events); }

  _setAltura(value, events, consumed = false) {
    const p = this.player;
    const prev = p.altura;
    p.altura = Math.max(0, value);
    if (prev === p.altura) return;
    events.push({ type: 'altura', value: p.altura, prev, consumed });
    this._hooks('onAltura', events, { value: p.altura, prev });
  }

  _setPresa(enemy, value, events, consumed = false) {
    const prev = enemy.presa;
    enemy.presa = Math.max(0, value);
    if (prev !== enemy.presa) events.push({ type: 'presa', enemyId: enemy.uid, value: enemy.presa, prev, consumed });
  }

  addMomentum(enemy, amount, events) {
    if (!enemy || !amount) return;
    const before = enemy.momentum;
    enemy.momentum = Math.max(0, Math.min(enemy.def.momentumMax, enemy.momentum + amount));
    if (enemy.momentum !== before) events.push({ type: 'momentum', enemyId: enemy.uid, delta: enemy.momentum - before, value: enemy.momentum, max: enemy.def.momentumMax });
  }

  drainEscape(enemy, n, events) {
    let removed = 0;
    for (let i = enemy.pile.length - 1; i >= 0 && removed < n; i--) {
      if (this.def(enemy.pile[i]).escape) { enemy.pile.splice(i, 1); removed++; }
    }
    events.push({ type: 'drain', enemyId: enemy.uid, removed, ...this.pileInfo(enemy) });
  }

  /** Carta solo para este combate (no pasa al mazo de la gira). */
  addTempCard(id, events) {
    insertAtRandom(this.player.zones.drawPile, this.makeCard(id), this.rng);
    events.push({ type: 'tempCard', cardId: id });
  }

  removePileStun(enemy, n, events) {
    let removed = 0;
    for (let i = enemy.pile.length - 1; i >= 0 && removed < n; i--) {
      if (enemy.pile[i].id === STUN_ID) { enemy.pile.splice(i, 1); removed++; }
    }
    events.push({ type: 'enemyRecover', enemyId: enemy.uid, removed, ...this.pileInfo(enemy) });
  }

  _stunPlayer(enemy, amount, events) {
    const p = this.player;
    if (amount <= 0) return;
    if (p.reversal) {
      p.reversal = false;
      events.push({ type: 'reversed', enemyId: enemy.uid, amount });
      this.gainHeat(this.rules.reversalHeat, events, 'Reversal');
      return;
    }
    if (p.altura > 0 && !this._playerMods().some((id) => MODIFIERS[id]?.noExposure)) {
      amount += this.rules.exposureStun;
      events.push({ type: 'exposed', amount: this.rules.exposureStun });
    }
    // Abierto: cada ataque rival te mete +1 STUN.
    if (p.statuses.abierto > 0) amount += 1;
    // Mandíbula de Hierro: el primer ataque de cada turno rival mete 1 menos.
    if (!p.flags.jawUsed && this._playerMods().includes('iron_jaw')) { p.flags.jawUsed = true; amount = Math.max(0, amount - 1); }
    const blocked = Math.min(p.guard, amount);
    p.guard -= blocked;
    const added = amount - blocked;
    for (let i = 0; i < added; i++) insertAtRandom(p.zones.drawPile, this.makeCard(STUN_ID), this.rng);
    this.stats.stunTaken += added;
    this.stats.blocked += blocked;
    events.push({ type: 'playerStun', enemyId: enemy.uid, added, blocked, total: this.playerStun() });
    if (added > 0) this._hooks('onStunTaken', events, { amount: added, enemy });
  }

  _executeIntent(enemy, events) {
    const it = enemy.intent;
    if (!it) return;
    events.push({ type: 'enemyAct', enemyId: enemy.uid, intent: it });
    if (it.broken) { events.push({ type: 'stunnedTurn', enemyId: enemy.uid }); return; }
    if (it.kind === 'pin') {
      if (enemy.momentum < enemy.def.momentumMax) {
        events.push({ type: 'pinFizzle', enemyId: enemy.uid });
        return;
      }
      this._pinPlayer(enemy, events);
      return;
    }
    if (it.guard) {
      enemy.guard += it.guard;
      events.push({ type: 'enemyGuard', enemyId: enemy.uid, amount: it.guard, total: enemy.guard });
    }
    if (it.counter) {
      enemy.statuses.add('counter');
      events.push({ type: 'status', enemyId: enemy.uid, status: 'counter' });
    }
    if (it.stun) this._stunPlayer(enemy, it.stun + enemy.strength, events);
    if (it.strength) {
      enemy.strength += it.strength;
      events.push({ type: 'enemyStrength', enemyId: enemy.uid, value: enemy.strength, added: it.strength });
    }
    for (const [st, turns] of Object.entries(it.applyStatus ?? {})) this.applyPlayerStatus(st, turns, events);
    if (it.heatDrain) this.gainHeat(-it.heatDrain, events, enemy.name);
    if (it.selfStun) {
      for (let i = 0; i < it.selfStun; i++) enemy.pile.push(this.makeCard(STUN_ID));
      events.push({ type: 'enemyStun', enemyId: enemy.uid, added: it.selfStun, blocked: 0, self: true, ...this.pileInfo(enemy) });
    }
    if (it.removeStun) this.removePileStun(enemy, it.removeStun, events);
    if (it.momentum) this.addMomentum(enemy, it.momentum, events);
    if (it.allyMomentum) for (const ally of this.alive) if (ally !== enemy) this.addMomentum(ally, it.allyMomentum, events);
  }

  // ───────────────────────── Coberturas ─────────────────────────

  _pinEnemy(enemy, events) {
    const isEscape = (c) => this.def(c).escape;
    this.stats.pinsTried++;
    this.player.flags.pinTried = true;
    if (!enemy.flags.refereeUsed && (enemy.def.passives ?? []).some((id) => MODIFIERS[id]?.cancelsFirstPin)) {
      enemy.flags.refereeUsed = true;
      events.push({ type: 'pinCancelled', enemyId: enemy.uid });
      events.push({ type: 'passive', enemyId: enemy.uid, name: 'Árbitro Comprado', text: '¡El árbitro está distraído con su mánager!' });
      this._pinCancelled = true;
      return;
    }
    const chance = pinWinChance(enemy.pile, this.rules.pinCountDraws, isEscape);
    events.push({ type: 'pinStart', by: 'player', enemyId: enemy.uid, chance, holdCost: this.holdCost(0) });
    // Revelado progresivo (Fisher-Yates parcial): cada carta sale al azar de las que quedan.
    const count = { kind: 'hold', by: 'player', enemyUid: enemy.uid, order: enemy.pile.map((_, i) => i), pos: 0, count: 1, holds: 0 };
    this._runPlayerPin(count, events);
  }

  holdCost(holds) { return Math.max(0, this.rules.holdCost + holds * this.rules.holdCostStep + this._modSum('holdCostDelta')); }
  breathCost(breaths) { return Math.max(0, this.rules.breathCost + breaths * this.rules.breathCostStep + this._modSum('breathCostDelta')); }
  holdFromCount() { return Math.max(1, this.rules.holdFromCount + this._modSum('holdFromDelta')); }
  comebackThreshold() { return Math.max(1, this.rules.comebackThreshold + this._modSum('comebackDelta')); }
  /** Suma una propiedad numérica de todos tus modificadores (pasivas, estilos y reliquias). */
  _modSum(prop) { return this._playerMods().reduce((sum, id) => sum + (MODIFIERS[id]?.[prop] ?? 0), 0); }

  /** ¿Se ofrece la decisión? Devuelve true/false si se resuelve ya, o null si queda pendiente (interfaz). */
  _offer(state, cost, events) {
    if (this.player.heat < cost) return false;
    const pending = { kind: state.kind, by: state.by, enemyUid: state.enemyUid, count: state.count, cost, heat: this.player.heat };
    if (this.decidePolicy) return !!this.decidePolicy(pending, this);
    if (!this.interactive) return false;
    this.pending = { ...pending, state, resumePhase: this.phase };
    this.phase = 'decision';
    events.push({ type: 'pinChoice', ...pending });
    return null;
  }

  /** Responde a la decisión pendiente de una cuenta. Devuelve los eventos que siguen. */
  decidePin(yes) {
    if (this.phase !== 'decision' || !this.pending) throw new Error('No hay ninguna decisión pendiente.');
    const { state, resumePhase } = this.pending;
    this.pending = null;
    this.phase = resumePhase;
    const events = [];
    if (state.by === 'player') this._runPlayerPin(state, events, yes);
    else {
      this._runEnemyPin(state, events, yes);
      if (!this.isOver && !this.pending) this._runEnemyPhase(events);
    }
    return events;
  }

  _runPlayerPin(s, events, answer) {
    const enemy = this.enemy(s.enemyUid);
    const isEscape = (c) => this.def(c).escape;
    const draws = this.rules.pinCountDraws;
    if (answer !== undefined) {
      // Respuesta a «¿sujetar la pierna?» sobre la carta de escape recién revelada.
      if (!answer) return this._enemyEscapedPin(enemy, s.count, events);
      this._payHold(s, events);
    }
    while (s.count <= draws) {
      if (s.pos >= s.order.length) { events.push({ type: 'pinCount', by: 'player', count: s.count, card: null, escaped: false }); s.count++; continue; }
      const j = s.pos + Math.floor(this.rng() * (s.order.length - s.pos));
      [s.order[s.pos], s.order[j]] = [s.order[j], s.order[s.pos]];
      const card = enemy.pile[s.order[s.pos++]];
      const esc = isEscape(card);
      events.push({ type: 'pinCount', by: 'player', count: s.count, card: { id: card.id }, escaped: esc });
      if (!esc) { s.count++; continue; }
      const choice = s.holds < this.rules.holdMax && s.count >= this.holdFromCount() ? this._offer(s, this.holdCost(s.holds), events) : false;
      if (choice === null) return; // esperando al jugador
      if (!choice) return this._enemyEscapedPin(enemy, s.count, events);
      this._payHold(s, events);
    }
    this._enemyPinned(enemy, events);
  }

  _payHold(s, events) {
    const cost = this.holdCost(s.holds);
    s.holds++;
    this.stats.holds++;
    this.gainHeat(-cost, events, 'Sujetar la pierna');
    events.push({ type: 'pinHold', by: 'player', count: s.count, cost, next: this.holdCost(s.holds) });
  }

  _enemyEscapedPin(enemy, count, events) {
    events.push({ type: 'pinEscape', by: 'player', enemyId: enemy.uid, count });
    this.addMomentum(enemy, this.rules.pinFailMomentum, events);
    this._enemyHooks(enemy, 'onEnemyEscaped', events);
  }

  _enemyPinned(enemy, events) {
    enemy.pinned = true;
    enemy.intent = null;
    events.push({ type: 'pinfall', by: 'player', enemyId: enemy.uid });
    this._hooks('onEnemyPinned', events, { enemy });
    for (const ally of this.alive) {
      if (ally.def.passives?.includes('brothers')) {
        events.push({ type: 'passive', enemyId: ally.uid, name: 'Hermanos', text: '¡Va a por venganza!' });
        this.addMomentum(ally, MODIFIERS.brothers.params.momentum, events);
      }
    }
    if (!this.alive.length) {
      this.phase = 'over';
      this.winner = 'player';
      events.push({ type: 'gameOver', winner: 'player' });
    }
  }

  _pinPlayer(enemy, events) {
    events.push({ type: 'pinStart', by: 'enemy', enemyId: enemy.uid, chance: this.playerEscapeChance(), breathCost: this.breathCost(0) });
    const s = { kind: 'breath', by: 'enemy', enemyUid: enemy.uid, count: 1, breaths: 0, revealed: [] };
    this._runEnemyPin(s, events);
  }

  /** La cuenta del rival roba de TU mazo. Tras la tercera carta sin escape puedes pagar un «último aliento». */
  _runEnemyPin(s, events, answer) {
    const enemy = this.enemy(s.enemyUid);
    const z = this.player.zones;
    const draws = this.rules.pinCountDraws;
    const reveal = () => {
      const card = drawOne(z, this.rng, (count) => events.push({ type: 'reshuffle', count }));
      if (card) s.revealed.push(card);
      const esc = !!card && this.def(card).escape;
      events.push({ type: 'pinCount', by: 'enemy', count: Math.min(s.count, draws), card: card ? { id: card.id } : null, escaped: esc, extra: s.count > draws });
      return esc;
    };
    const finish = (escaped) => {
      z.discard.push(...s.revealed);
      s.revealed = [];
      return escaped ? this._playerEscapedPin(enemy, Math.min(s.count, draws), events) : this._playerPinned(enemy, events);
    };
    if (answer !== undefined) {
      if (!answer) return finish(false);
      this._payBreath(s, events);
      if (reveal()) return finish(true);
    } else {
      while (s.count <= draws) {
        if (reveal()) return finish(true);
        s.count++;
      }
    }
    // Tres cartas sin escape: ¿último aliento?
    for (;;) {
      const choice = s.breaths < this.rules.breathMax ? this._offer({ ...s, count: draws }, this.breathCost(s.breaths), events) : false;
      if (choice === null) { this.pending.state = s; return; } // esperando al jugador
      if (!choice) return finish(false);
      this._payBreath(s, events);
      if (reveal()) return finish(true);
    }
  }

  _payBreath(s, events) {
    const cost = this.breathCost(s.breaths);
    s.breaths++;
    this.stats.breaths++;
    this.gainHeat(-cost, events, 'Último aliento');
    events.push({ type: 'pinBreath', by: 'enemy', cost, next: this.breathCost(s.breaths) });
  }

  _playerEscapedPin(enemy, count, events) {
    this.stats.escapes++;
    events.push({ type: 'pinEscape', by: 'enemy', enemyId: enemy.uid, count });
    const keep = Math.floor(enemy.def.momentumMax * this.rules.momentumAfterPin);
    this.addMomentum(enemy, keep - enemy.momentum, events);
    this._hooks('onEscape', events);
  }

  _playerPinned(enemy, events) {
    this.phase = 'over';
    this.winner = 'enemy';
    events.push({ type: 'pinfall', by: 'enemy', enemyId: enemy.uid });
    events.push({ type: 'gameOver', winner: 'enemy' });
  }

  // ───────────────────────── Hooks ─────────────────────────

  _playerMods() { return [...this.player.modifiers, ...this.player.powers]; }

  _hooks(hook, events, extra = {}) {
    for (const id of this._playerMods()) {
      const m = MODIFIERS[id];
      if (typeof m?.[hook] !== 'function') continue;
      this.player.modState[id] ??= {};
      m[hook]({ combat: this, events, params: m.params ?? {}, state: this.player.modState[id], ...extra });
    }
  }

  _enemyHooks(enemy, hook, events, extra = {}) {
    for (const id of enemy.def.passives ?? []) {
      const m = MODIFIERS[id];
      if (typeof m?.[hook] === 'function') m[hook]({ combat: this, enemy, events, params: m.params ?? {}, ...extra });
    }
  }

  // ───────────────────────── Consultas ─────────────────────────

  pileStun(enemy) { return enemy.pile.filter((c) => c.id === STUN_ID).length; }
  pileInfo(enemy) {
    const escapes = enemy.pile.filter((c) => this.def(c).escape).length;
    return { escapes, stun: enemy.pile.length - escapes, chance: pinWinChance(enemy.pile, this.rules.pinCountDraws, (c) => this.def(c).escape) };
  }
  playerStun() {
    const z = this.player.zones;
    return [...z.drawPile, ...z.hand, ...z.discard].filter((c) => c.id === STUN_ID).length;
  }
  playerEscapeChance() {
    return playerEscapeChance(this.player.zones, this.rules.pinCountDraws, (c) => this.def(c).escape);
  }
}
