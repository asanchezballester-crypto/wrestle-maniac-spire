// Pantalla de combate estilo Slay the Spire. Dibuja el estado del motor y anima sus eventos.
import { Combat } from '../engine/combat.js';
import { CARDS, isPin } from '../data/cards.js';
import { STATUS_INFO, PLAYER_STATUS_INFO } from '../data/config.js';
import { INTENT_INFO, TIER_INFO } from '../data/enemies.js';
import { COMBO_INFO } from '../data/characters.js';
import { modifierInfo } from '../data/modifiers.js';
import { cardHTML, esc } from './cardView.js';
import { wrestlerSprite, ringSprite, arenaBackdrop } from './figures.js';
import { wait, pulse, floatText, banner, toast, flyStun } from './fx.js';
import { playPinSequence } from './pinOverlay.js';
import { sfx } from './sfx.js';
import { ITEMS } from '../data/items.js';
import { TipManager } from './tips.js';

// Tamaño relativo en el ring (def.art.size, 1 por defecto): los gigantes se ven más grandes.
const sizeVar = (def) => (def.art?.size ? ` style="--size:${def.art.size}"` : '');

const PIN_END = ['pinEscape', 'pinfall'];
const pct = (x) => `${Math.round(x * 100)}%`;

export class CombatView {
  /** opts: { character, deck, encounter, enemies (defs), seed, relics, startHeat, onFinish(combat), onExit } */
  constructor(root, opts) {
    this.root = root;
    this.opts = opts;
    this.combat = new Combat({ character: opts.character, deck: opts.deck, enemies: opts.enemies, seed: opts.seed ?? Date.now(),
      relics: opts.relics ?? [], startHeat: opts.startHeat ?? 0, items: opts.items ?? [], interactive: true });
    this.busy = false;
    this.selected = null; // carta esperando objetivo
    this.shown = {};      // valores intermedios durante animaciones
    this._seenHand = new Set();
    this._onKey = this._onKey.bind(this);
  }

  async start() {
    this._build();
    this.busy = true;
    const events = this.combat.start();
    this.render();
    const enc = this.opts.encounter;
    await banner(this.layer.banner, `<small>${esc(enc?.tier ? TIER_INFO[enc.tier].label : '')}${enc?.desc ? ` · ${esc(enc.desc)}` : ''}</small>${esc(this.combat.player.name)} <i>vs</i> ${esc(enc?.name ?? this.combat.enemies.map((e) => e.name).join(' & '))}`, 'intro', 1600);
    sfx.bell();
    await this.playEvents(events);
    this.busy = false;
    this.render();
  }

  destroy() { document.removeEventListener('keydown', this._onKey); this.tips?.destroy(); }

  // ───────────────────────── Estructura ─────────────────────────

  _build() {
    const c = this.combat;
    this.root.innerHTML = `
    <div class="screen combat-screen spire poster-theme">
      ${arenaBackdrop()}
      <header class="topbar">
        <div class="tb-left"><b>${esc(c.player.name)}</b><small>${esc(c.player.def.style)} · Combo: ${esc(COMBO_INFO[c.player.def.comboType]?.name ?? '')}</small></div>
        <div class="tb-turn"></div>
        <div class="tb-right">
          <span class="tb-powers"></span>
          <button class="icon-btn log-toggle" title="Comentarios">🎙️</button>
          <button class="icon-btn help" title="Cómo se juega">?</button>
          <button class="icon-btn mute" title="Sonido">${sfx.muted ? '🔇' : '🔊'}</button>
          <button class="icon-btn quit" title="Abandonar">✕</button>
        </div>
      </header>
      <main class="stage">
        <div class="ring-wrap">${ringSprite()}</div>
        <div class="player-side">
          <div class="chain-meter ${['cadena', 'impulso', 'trampa'].includes(c.player.def.comboType) ? '' : 'hidden'}" title="${esc(COMBO_INFO[c.player.def.comboType]?.desc ?? '')}"></div>
          <div class="fighter player"${sizeVar(c.player.def)}><div class="w-body">${wrestlerSprite(c.player.def)}</div></div>
          <div class="player-panel"></div>
        </div>
        <div class="enemy-side" style="--n:${c.enemies.length}">
          ${c.enemies.map((e) => `
            <div class="foe" data-enemy="${e.uid}">
              <div class="foe-intent"></div>
              <div class="fighter enemy"${sizeVar(e.def)}><div class="w-body">${wrestlerSprite(e.def)}</div></div>
              <div class="foe-panel"></div>
            </div>`).join('')}
        </div>
        <div class="played-slot"></div>
        <div class="target-hint">Elige un rival · <kbd>Esc</kbd> cancela</div>
      </main>
      <aside class="commentary"><div class="com-head">🎙️ Comentarios</div><ul></ul></aside>
      <footer class="hud-bottom">
        <div class="left-cluster">
          <div class="item-slots"></div>
          <div class="energy-orb"><span class="energy-val"></span><small>ENERGÍA</small></div>
          <button class="pile-btn draw" title="Ver tu mazo de robo"><span class="pile-icon">🂠</span><span class="pile-count"></span><small>Mazo</small></button>
        </div>
        <div class="hand"></div>
        <div class="right-cluster">
          <button class="pile-btn discard" title="Ver descarte"><span class="pile-icon">♻</span><span class="pile-count"></span><small>Descarte</small></button>
          <button class="end-turn">Terminar<br>turno</button>
        </div>
      </footer>
      <div class="banner-layer"></div><div class="float-layer"></div><div class="toast-layer"></div><div class="modal-layer"></div>
    </div>`;
    const q = (s) => this.root.querySelector(s);
    this.el = q('.combat-screen');
    this.tips = new TipManager(this.el);
    this.layer = { banner: q('.banner-layer'), float: q('.float-layer'), toast: q('.toast-layer'), modal: q('.modal-layer') };
    this.playerEl = q('.fighter.player');
    this.foeEl = (uid) => this.root.querySelector(`.foe[data-enemy="${uid}"]`);

    q('.end-turn').addEventListener('click', () => this.onEndTurn());
    q('.item-slots').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-item]');
      if (b) { ev.stopPropagation(); this.onItemClick(Number(b.dataset.item)); }
    });
    q('.pile-btn.draw').addEventListener('click', () => this.showPile('drawPile'));
    q('.pile-btn.discard').addEventListener('click', () => this.showPile('discard'));
    q('.hand').addEventListener('click', (ev) => {
      const card = ev.target.closest('.card[data-uid]');
      if (card) { ev.stopPropagation(); this.onCardClick(Number(card.dataset.uid), card); }
    });
    q('.enemy-side').addEventListener('click', (ev) => {
      const foe = ev.target.closest('.foe');
      if (foe && this.selected) { ev.stopPropagation(); this.onTarget(foe.dataset.enemy); }
    });
    this.el.addEventListener('click', () => this.cancelTarget());
    this.el.addEventListener('contextmenu', (ev) => { if (this.selected) { ev.preventDefault(); this.cancelTarget(); } });
    q('.log-toggle').addEventListener('click', (ev) => { ev.stopPropagation(); this.el.classList.toggle('show-log'); });
    q('.help').addEventListener('click', (ev) => { ev.stopPropagation(); showHelp(this.layer.modal); });
    q('.mute').addEventListener('click', (ev) => { ev.stopPropagation(); ev.currentTarget.textContent = sfx.toggle() ? '🔇' : '🔊'; });
    q('.quit').addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (this.combat.isOver || confirm('¿Abandonar el combate?')) { this.destroy(); this.opts.onExit(); }
    });
    document.addEventListener('keydown', this._onKey);
  }

  _onKey(ev) {
    if (this.layer.modal.querySelector('.modal')) {
      if (ev.key === 'Escape') this.layer.modal.querySelector('.modal:not(.result) .close')?.click();
      return;
    }
    if (ev.key === 'Escape') return this.cancelTarget();
    if (ev.key >= '1' && ev.key <= '9') {
      if (this.selected) {
        const foe = this.combat.alive[Number(ev.key) - 1];
        if (foe) this.onTarget(foe.uid);
        return;
      }
      const cardEl = this.root.querySelectorAll('.hand .card')[Number(ev.key) - 1];
      if (cardEl) this.onCardClick(Number(cardEl.dataset.uid), cardEl);
    } else if (ev.key === 'e' || ev.key === 'E') this.onEndTurn();
  }

  // ───────────────────────── Render ─────────────────────────

  render() {
    const c = this.combat;
    this.renderPlayer();
    for (const e of c.enemies) this.renderFoe(e);
    this.renderHand();
    this.renderBottom();
    this.renderItems();
    this.root.querySelector('.tb-turn').textContent = c.isOver ? 'FINAL' : `TURNO ${c.turn}`;
    this.root.querySelector('.tb-powers').innerHTML = c.player.powers.map(modifierInfo)
      .map((m) => `<span class="power-chip" title="${esc(m.name)}: ${esc(m.desc)}">${m.icon}</span>`).join('');
    this.el.dataset.phase = c.phase;
    this.checkTips();
  }

  /** Consejos contextuales: cada uno se muestra la primera vez que su situación aparece. */
  checkTips() {
    const c = this.combat;
    if (!this.tips || c.isOver || c.phase !== 'player') return;
    const p = c.player;
    const t = (id) => this.tips.trigger(id);
    t('intent');
    t('pile');
    if (c.alive.length > 1) t('multi');
    if (c.items.length) t('items');
    if (p.def.comboType === 'cadena' && p.chain >= 1) t('chain');
    if (p.def.comboType === 'presa') t('presa');
    if (p.def.comboType === 'impulso') t('altura');
    if (p.def.comboType === 'trampa') t('trampa');
    if (c.turn >= 2) t('heat');
    if (c.playerStun() > 0) t('stunTaken');
    if (p.zones.hand.some((x) => x.id === 'stun')) t('sell');
    if (Object.values(p.statuses).some((v) => v > 0)) t('debuff');
    if (c.alive.some((e) => e.intent?.kind === 'pin')) t('enemyPin');
    if (c.alive.some((e) => e.intent?.breakable && !e.intent.broken)) t('breakable');
    if (c.alive.some((e) => e.statuses.has('counter'))) t('counter');
    if (p.zones.hand.some((x) => isPin(CARDS[x.id]) && this._playableAny(x.uid, CARDS[x.id]).ok)) { t('canPin'); t('pinDecision'); }
  }

  /** Medidor de Remontada: un punto por cada STUN vendido. */
  comebackChip() {
    const c = this.combat;
    const n = this.shown.comeback ?? c.player.comeback;
    const max = c.comebackThreshold();
    const dots = Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    return `<span class="chip comeback-pill ${n ? 'has' : ''} ${n === max - 1 ? 'ready' : ''}" title="Remontada: juega tus cartas STUN para «vender» el golpe (+Heat). Al vender ${max}, el público te lleva en volandas: +${c.rules.comeback.energy} energía, roba ${c.rules.comeback.draw} y +${c.rules.comeback.heat} Heat.">🔥 Remontada <span class="cb-dots">${dots}</span></span>`;
  }

  renderPlayer() {
    const c = this.combat;
    const p = c.player;
    const heat = this.shown.heat ?? p.heat;
    const stun = this.shown.playerStun ?? c.playerStun();
    const guard = this.shown.playerGuard ?? p.guard;
    const esc_ = c.playerEscapeChance();
    const max = c.rules.heatMax;
    const pins = [...new Set([...p.zones.drawPile, ...p.zones.hand, ...p.zones.discard]
      .map((x) => CARDS[x.id]).filter((d) => d.heatReq).map((d) => c.heatRequirement(d, c.alive[0])))].sort((a, b) => a - b);
    this.root.querySelector('.player-panel').innerHTML = `
      <div class="pp-name">${esc(p.name)} ${guard ? `<span class="shield" title="Guardia: bloquea STUN entrante">🛡️${guard}</span>` : ''}${p.reversal ? '<span class="shield rev" title="Reversal preparado">🔁</span>' : ''}</div>
      <div class="heat-bar ${heat >= 75 ? 'hot' : heat >= 50 ? 'warm' : ''}">
        <div class="heat-fill" style="width:${(heat / max) * 100}%"></div>
        <div class="heat-ticks">${pins.map((r) => `<div class="tick pin ${heat >= r ? 'met' : ''}" style="left:${(r / max) * 100}%"><span>📌${r}</span></div>`).join('')}</div>
        <div class="heat-label"><span>HEAT</span><b class="heat-val">${heat}</b></div>
      </div>
      <div class="pp-row">
        <span class="chip stun-pill ${stun ? 'has' : ''}" title="Cartas STUN en tu mazo">💫 <b>${stun}</b> STUN</span>
        <span class="chip escape-pill ${esc_ < 0.35 ? 'danger' : esc_ < 0.6 ? 'warn' : 'ok'}" title="Probabilidad de escapar si te cubren ahora">🛟 Escapas ${pct(esc_)}</span>
        ${this.comebackChip()}
        ${Object.entries(p.statuses).filter(([, v]) => v > 0).map(([k, v]) => `<span class="chip debuff" title="${esc(PLAYER_STATUS_INFO[k].desc)}">${PLAYER_STATUS_INFO[k].icon} ${PLAYER_STATUS_INFO[k].name} <b>${v}</b></span>`).join('')}
      </div>`;
    const meter = this.root.querySelector('.chain-meter');
    if (p.def.comboType === 'trampa') {
      const sos = this.shown.sospecha ?? p.sospecha;
      const lim = c.sospechaLimit();
      const risk = sos >= lim ? 'caught' : sos >= lim - 3 ? 'risk' : '';
      meter.innerHTML = `<small>SOSPECHA 👁️</small><b class="${sos ? '' : 'zero'}">${sos}<i>/${lim}</i></b>`;
      meter.classList.toggle('on', sos > 0);
      meter.classList.toggle('big', sos >= lim - 3);
      meter.classList.add('sospecha');
      meter.dataset.risk = risk;
    } else if (p.def.comboType === 'impulso') {
      const alt = this.shown.altura ?? p.altura;
      meter.innerHTML = `<small>ALTURA${alt ? ' · EXPUESTO' : ''}</small><b class="${alt ? '' : 'zero'}">${'▲'.repeat(alt) || '0'}${'△'.repeat(c.rules.alturaMax - alt)}</b>`;
      meter.classList.toggle('on', alt > 0);
      meter.classList.toggle('big', alt >= c.rules.alturaMax);
      meter.classList.add('altura');
    } else {
      const chain = this.shown.chain ?? p.chain;
      meter.innerHTML = chain ? `<small>CADENA</small><b>×${chain}</b>` : '<small>CADENA</small><b class="zero">0</b>';
      meter.classList.toggle('on', chain > 0);
      meter.classList.toggle('big', chain >= 3);
    }
  }

  renderFoe(e) {
    const c = this.combat;
    const el = this.foeEl(e.uid);
    el.classList.toggle('pinned', e.pinned);
    el.classList.toggle('targetable', !!this.selected && !e.pinned && this._targetOk(e));
    const panel = el.querySelector('.foe-panel');
    const intentEl = el.querySelector('.foe-intent');
    if (e.pinned) {
      panel.innerHTML = `<div class="foe-name">${esc(e.name)}</div><div class="pinned-tag">¡CUBIERTO! 🔔</div>`;
      intentEl.innerHTML = '';
      return;
    }
    const mom = this.shown.momentum?.[e.uid] ?? e.momentum;
    const info = this.shown.pile?.[e.uid] ?? c.pileInfo(e);
    const guard = this.shown.foeGuard?.[e.uid] ?? e.guard;
    const presa = this.shown.presa?.[e.uid] ?? e.presa;
    const max = e.def.momentumMax;
    const statuses = [...e.statuses].map((s) => `<span class="chip status" title="${esc(STATUS_INFO[s].desc)}">${STATUS_INFO[s].icon} ${STATUS_INFO[s].name}</span>`).join('');
    const passives = (e.def.passives ?? []).map(modifierInfo).map((m) => `<span class="foe-passive" title="${esc(m.desc)}">${m.icon} ${esc(m.name)}<em>${esc(m.desc)}</em></span>`).join('');
    panel.innerHTML = `
      <div class="foe-name">${esc(e.name)} ${guard ? `<span class="shield" title="Guardia: bloquea tu STUN">🛡️${guard}</span>` : ''}</div>
      <div class="mom-bar ${mom >= max ? 'full' : mom >= max * 0.7 ? 'high' : ''}" title="Momentum: al llenarse, anuncia una COBERTURA">
        <div class="mom-fill" style="width:${(mom / max) * 100}%"></div>
        <div class="mom-label"><span>MOMENTUM</span><b>${mom}/${max}</b></div>
      </div>
      <div class="pile" title="Pila de resistencia: en una cobertura se revelan ${c.rules.pinCountDraws} cartas al azar. Si no sale ningún escape, queda eliminado.">
        <span class="pile-esc">🛟 ${info.escapes}</span><span class="pile-stun">💫 ${info.stun}</span>
        <span class="pile-chance ${info.chance >= 0.5 ? 'good' : info.chance >= 0.25 ? 'mid' : ''}">Cubrir: <b>${pct(info.chance)}</b></span>
      </div>
      <div class="foe-row">${e.strength ? `<span class="chip fury" title="Sus ataques meten +${e.strength} STUN">😡 Furia <b>+${e.strength}</b></span>` : ''}${presa ? `<span class="chip presa" title="Presa: tus Slams meten +STUN por cada punto y la consumen. Baja 1 al final de su turno.">🤼 Presa <b>${presa}</b></span>` : ''}${statuses}${passives}</div>`;
    const it = e.intent;
    if (!it || c.isOver) { intentEl.innerHTML = ''; return; }
    const ii = INTENT_INFO[it.intent] ?? INTENT_INFO.buff;
    const nums = [];
    if (it.stun) nums.push(`<b class="i-stun">💫${it.stun + (e.strength ?? 0)}</b>`);
    for (const [st, n] of Object.entries(it.applyStatus ?? {})) nums.push(`<b class="i-mom" title="${esc(PLAYER_STATUS_INFO[st].desc)}">${PLAYER_STATUS_INFO[st].icon}${n}</b>`);
    if (it.guard) nums.push(`<b class="i-guard">🛡️${it.guard}</b>`);
    if (it.removeStun) nums.push(`<b class="i-rec">−${it.removeStun}💫</b>`);
    if (it.heatDrain) nums.push(`<b class="i-stun">−${it.heatDrain}🔥</b>`);
    if (it.counter) nums.push('<b class="i-guard">🔁</b>');
    if (it.momentum) nums.push(`<b class="i-mom">+${it.momentum}</b>`);
    if (it.allyMomentum) nums.push(`<b class="i-mom">aliado +${it.allyMomentum}</b>`);
    const fizzle = it.kind === 'pin' && mom < max;
    intentEl.innerHTML = `<div class="intent-bubble intent-${it.intent} ${this.combat.phase === 'enemy' ? 'acting' : ''}" title="${esc(ii.label)}">
      <span class="ib-icon">${ii.icon}</span>
      <span class="ib-body"><span class="ib-name">${esc(it.kind === 'pin' ? '¡COBERTURA!' : it.name)}</span><span class="ib-nums">${nums.join('')}</span>
      ${it.breakable && !it.broken ? `<span class="ib-warn break">🛑 Rómpela: ${Math.min(e.stunThisTurn, it.breakable)}/${it.breakable} STUN este turno</span>` : ''}
      ${it.kind === 'pin' ? `<span class="ib-warn">${fizzle ? '¡Le has cortado el ritmo! Fallará' : `Tu riesgo: ${pct(1 - c.playerEscapeChance())} · bájale el Momentum`}</span>` : ''}</span>
    </div>`;
  }

  _targetOk(e) {
    if (typeof this.selected === 'string') return !e.pinned; // objeto apuntando
    return this.selected ? this.combat.canPlay(this.selected, e.uid).ok : false;
  }

  renderItems() {
    const el = this.root.querySelector('.item-slots');
    const items = this.combat.items;
    el.innerHTML = items.map((id, i) => `<button class="item-slot ${this.selected === `item:${i}` ? 'selected' : ''}" data-item="${i}" title="${esc(ITEMS[id].name)}: ${esc(ITEMS[id].desc)}" ${this.combat.phase !== 'player' || this.busy ? 'disabled' : ''}>${ITEMS[id].icon}</button>`).join('');
    el.classList.toggle('empty', !items.length);
  }

  onItemClick(index) {
    if (this.busy || this.combat.phase !== 'player') return;
    const key = `item:${index}`;
    if (this.selected === key) return this.cancelTarget();
    const r = this.combat.canUseItem(index);
    if (r.needsTarget) {
      this.selected = key;
      this.el.classList.add('targeting');
      sfx.card();
      this.renderItems();
      for (const e of this.combat.enemies) this.renderFoe(e);
      return;
    }
    if (!r.ok) { sfx.denied(); toast(this.layer.toast, `✋ ${esc(r.reason)}`, 'warn'); return; }
    this.useItem(index);
  }

  async useItem(index, target) {
    this.busy = true;
    const events = this.combat.useItem(index, target);
    this.renderItems();
    await this.playEvents(events);
    this.busy = false;
    this.shown = {};
    this.render();
    if (this.combat.isOver) await this.showResult();
  }

  renderHand() {
    const c = this.combat;
    const hand = c.player.zones.hand;
    const n = hand.length;
    let dealt = 0;
    const html = hand.map((card, i) => {
      const def = CARDS[card.id];
      const check = this._playableAny(card.uid, def);
      const fresh = !this._seenHand.has(card.uid);
      this._seenHand.add(card.uid);
      const req = def.heatReq ? c.heatRequirement(def, c.alive.length === 1 ? c.alive[0] : null) : 0;
      const off = i - (n - 1) / 2;
      return cardHTML(def, { uid: card.uid, playable: check.ok, reason: check.ok ? '' : check.reason, req,
        extraClass: [fresh ? 'dealt' : '', this.selected === card.uid ? 'selected' : ''].join(' ') })
        .replace('class="card ', `style="--i:${i};--off:${off};--abs:${Math.abs(off)};--d:${fresh ? dealt++ : 0}" class="card `)
        .replace('<div class="card-inner">', `<div class="card-inner"><span class="hotkey">${i + 1}</span>`);
    }).join('');
    this.root.querySelector('.hand').innerHTML = html;
  }

  /** ¿Se puede jugar contra algún objetivo? */
  _playableAny(uid, def) {
    const c = this.combat;
    if (c.phase !== 'player') return { ok: false, reason: 'Espera tu turno.' };
    if (def.target !== 'enemy' || c.alive.length <= 1) return c.canPlay(uid);
    let last = null;
    for (const e of c.alive) { const r = c.canPlay(uid, e.uid); if (r.ok) return r; last = r; }
    return last;
  }

  renderBottom() {
    const p = this.combat.player;
    this.root.querySelector('.energy-val').textContent = `${p.energy}/${this.combat.rules.energyPerTurn}`;
    this.root.querySelector('.energy-orb').classList.toggle('empty', p.energy === 0);
    this.root.querySelector('.pile-btn.draw .pile-count').textContent = p.zones.drawPile.length;
    this.root.querySelector('.pile-btn.discard .pile-count').textContent = p.zones.discard.length;
    const btn = this.root.querySelector('.end-turn');
    btn.disabled = this.busy || this.combat.phase !== 'player';
    const any = p.zones.hand.some((x) => this._playableAny(x.uid, CARDS[x.id]).ok);
    btn.classList.toggle('glow', !any && !btn.disabled);
  }

  // ───────────────────────── Acciones ─────────────────────────

  onCardClick(uid, cardEl) {
    if (this.busy || this.combat.phase !== 'player') return;
    if (this.selected === uid) return this.cancelTarget();
    const def = CARDS[this.combat.player.zones.hand.find((x) => x.uid === uid).id];
    const check = this._playableAny(uid, def);
    if (!check.ok) {
      pulse(cardEl, 'shake', 400);
      sfx.denied();
      toast(this.layer.toast, `✋ ${esc(check.reason)}`, 'warn');
      return;
    }
    if (this.combat.needsTarget(def)) {
      this.selected = uid;
      this.el.classList.add('targeting');
      sfx.card();
      this.renderHand();
      for (const e of this.combat.enemies) this.renderFoe(e);
      return;
    }
    this.play(uid, undefined, cardEl);
  }

  onTarget(enemyUid) {
    if (typeof this.selected === 'string') {
      const index = Number(this.selected.slice(5));
      this.selected = null;
      this.el.classList.remove('targeting');
      return this.useItem(index, enemyUid);
    }
    const uid = this.selected;
    const r = this.combat.canPlay(uid, enemyUid);
    if (!r.ok) { sfx.denied(); toast(this.layer.toast, `✋ ${esc(r.reason)}`, 'warn'); return; }
    this.selected = null;
    this.el.classList.remove('targeting');
    this.play(uid, enemyUid, this.root.querySelector(`.hand .card[data-uid="${uid}"]`));
  }

  cancelTarget() {
    if (!this.selected) return;
    this.selected = null;
    this.el.classList.remove('targeting');
    this.renderHand();
    this.renderItems();
    for (const e of this.combat.enemies) this.renderFoe(e);
  }

  async play(uid, target, cardEl) {
    this.busy = true;
    cardEl?.classList.add('leaving');
    const events = this.combat.playCard(uid, target);
    await wait(110);
    this.renderHand();
    this.renderBottom();
    await this.playEvents(events);
    this.busy = false;
    this.shown = {};
    this.render();
    if (this.combat.isOver) await this.showResult();
  }

  async onEndTurn() {
    if (this.busy || this.combat.phase !== 'player') return;
    this.cancelTarget();
    this.busy = true;
    this.renderBottom();
    const events = this.combat.endTurn();
    await this.playEvents(events);
    this.busy = false;
    this.shown = {};
    this.render();
    if (this.combat.isOver) await this.showResult();
  }

  // ───────────────────────── Animación de eventos ─────────────────────────

  async playEvents(events) {
    // Cola: una cuenta puede pausarse para que decidas, y tu respuesta trae más eventos (incluido el resto del turno).
    const queue = [...events];
    while (queue.length) {
      const e = queue.shift();
      this.log(e);
      if (e.type === 'pinStart') {
        const group = [e];
        while (queue.length) {
          const x = queue.shift();
          group.push(x);
          this.log(x);
          if (PIN_END.includes(x.type) || x.type === 'pinChoice') break;
        }
        const foe = this.combat.enemy(e.enemyId);
        const you = { def: this.combat.player.def, name: this.combat.player.name };
        const them = { def: foe.def, name: foe.name };
        (e.by === 'player' ? this.foeEl(foe.uid) : this.playerEl).classList.add('down');
        await wait(300);
        const leftover = await playPinSequence(this.layer.modal, {
          pinEvents: group, attacker: e.by === 'player' ? you : them, defender: e.by === 'player' ? them : you,
          heat: () => this.combat.player.heat,
          decide: (yes) => this.combat.decidePin(yes),
          onConsume: (x) => this.log(x),
        });
        if (!(e.by === 'player' && foe.pinned) && !(e.by === 'enemy' && this.combat.winner === 'enemy')) {
          (e.by === 'player' ? this.foeEl(foe.uid) : this.playerEl).classList.remove('down');
        }
        this.shown = {};
        this.render();
        queue.unshift(...leftover);
        continue;
      }
      await this.animate(e);
    }
  }

  _foeFighter(uid) { return this.foeEl(uid)?.querySelector('.fighter'); }

  async animate(e) {
    const L = this.layer;
    const foeF = e.enemyId ? this._foeFighter(e.enemyId) : null;
    const set = (key, uid, val) => { this.shown[key] ??= {}; this.shown[key][uid] = val; };
    switch (e.type) {
      case 'turnStart':
        this.shown = {};
        this.render();
        await banner(L.banner, 'TU TURNO', 'turn-player', 750);
        break;
      case 'intent': this.renderFoe(this.combat.enemy(e.enemyId)); break;
      case 'play': {
        const def = CARDS[e.card.id];
        sfx.card();
        const slot = this.root.querySelector('.played-slot');
        slot.innerHTML = `<div class="played player">${cardHTML(def)}</div>`;
        pulse(this.playerEl, 'lunge-r', 500);
        await wait(380);
        if (e.targetId && ['golpe', 'remate', 'finisher', 'agarre', 'slam', 'aereo'].includes(def.type)) {
          const soft = def.type === 'golpe' || def.type === 'agarre';
          pulse(this._foeFighter(e.targetId), soft ? 'hit' : 'slammed', 550);
          (soft ? sfx.hit : sfx.slam)();
        }
        setTimeout(() => slot.querySelector('.played')?.classList.add('out'), 300);
        break;
      }
      case 'chain': {
        this.shown.chain = e.value;
        this.renderPlayer();
        const meter = this.root.querySelector('.chain-meter');
        if (e.consumed && e.prev) floatText(L.float, meter, `¡REMATE ×${e.prev}!`, 'bonus');
        else if (e.broken && e.prev) floatText(L.float, meter, 'CADENA ROTA', 'heat-down');
        else if (e.value > e.prev) { pulse(meter, 'pop', 400); if (e.value >= 3) sfx.combo(); }
        await wait(120);
        break;
      }
      case 'altura': {
        this.shown.altura = e.value;
        this.renderPlayer();
        const meter = this.root.querySelector('.chain-meter');
        if (e.consumed) floatText(L.float, meter, `¡DESDE ARRIBA! ×${e.prev}`, 'bonus');
        else if (e.value > e.prev) { floatText(L.float, meter, `+${e.value - e.prev} ALTURA`, 'presa'); pulse(meter, 'pop', 400); }
        await wait(200);
        break;
      }
      case 'playerStatus': {
        const info = PLAYER_STATUS_INFO[e.status];
        if (e.added) floatText(L.float, this.playerEl, `${info.icon} ${info.name.toUpperCase()}`, 'heat-down');
        this.renderPlayer();
        await wait(e.added ? 350 : 60);
        break;
      }
      case 'intentBroken':
        sfx.slam();
        floatText(L.float, foeF, '¡CARGA ROTA!', 'bonus');
        await banner(L.banner, `🛑 ¡CARGA ROTA! <small>${esc(this.combat.enemy(e.enemyId).name)} pierde su ${esc(e.move)}</small>`, 'combo', 900);
        break;
      case 'stunnedTurn': floatText(L.float, foeF, '💤 Aturdido', 'status'); await wait(500); break;
      case 'enemyStrength': this.renderFoe(this.combat.enemy(e.enemyId)); floatText(L.float, foeF, `😡 FURIA +${e.added}`, 'heat-down'); await wait(400); break;
      case 'sospecha': {
        this.shown.sospecha = e.value;
        this.renderPlayer();
        const meter = this.root.querySelector('.chain-meter');
        floatText(L.float, meter, `${e.value > e.prev ? '+' : ''}${e.value - e.prev} 👁️`, e.value > e.prev ? 'heat-down' : 'heal');
        await wait(150);
        break;
      }
      case 'caught':
        sfx.denied();
        sfx.slam();
        pulse(this.playerEl, 'slammed', 550);
        await banner(L.banner, `🚩 ¡EL ÁRBITRO TE PILLA! <small>+${e.stun} STUN y −${e.energy} de energía el próximo turno</small>`, 'reversal', 1300);
        this.shown.playerStun = e.total;
        this.renderPlayer();
        break;
      case 'exposed': floatText(L.float, this.playerEl, '¡TE PILLAN ARRIBA! +1', 'heat-down'); await wait(250); break;
      case 'presa': {
        set('presa', e.enemyId, e.value);
        this.renderFoe(this.combat.enemy(e.enemyId));
        if (e.consumed) floatText(L.float, foeF, `¡SLAM! −${e.prev} PRESA`, 'bonus');
        else if (e.value > e.prev) floatText(L.float, foeF, `+${e.value - e.prev} PRESA`, 'presa');
        else floatText(L.float, foeF, 'Se zafa: −1 Presa', 'heal');
        await wait(e.consumed ? 300 : 200);
        break;
      }
      case 'bonus': floatText(L.float, this.root.querySelector('.chain-meter'), `✨ ${e.label}`, 'bonus'); await wait(150); break;
      case 'heat':
        this.shown.heat = e.value;
        this.renderPlayer();
        floatText(L.float, this.playerEl, `${e.delta > 0 ? '+' : ''}${e.delta} HEAT`, e.delta > 0 ? 'heat' : 'heat-down');
        if (e.delta > 0) sfx.heat();
        await wait(200);
        break;
      case 'enemyStun':
        set('pile', e.enemyId, { escapes: e.escapes, stun: e.stun, chance: e.chance });
        if (e.blocked) floatText(L.float, foeF, `🛡️ −${e.blocked}`, 'block');
        if (e.added) { floatText(L.float, foeF, `+${e.added} STUN`, 'stun'); sfx.stun(); }
        set('foeGuard', e.enemyId, this.combat.enemy(e.enemyId).guard);
        this.renderFoe(this.combat.enemy(e.enemyId));
        await wait(320);
        break;
      case 'drain':
        set('pile', e.enemyId, { escapes: e.escapes, stun: e.stun, chance: e.chance });
        if (e.removed) floatText(L.float, foeF, `−${e.removed} ESCAPE`, 'heal');
        this.renderFoe(this.combat.enemy(e.enemyId));
        await wait(380);
        break;
      case 'enemyRecover':
        set('pile', e.enemyId, { escapes: e.escapes, stun: e.stun, chance: e.chance });
        if (e.removed) floatText(L.float, foeF, `−${e.removed} STUN`, 'heal');
        this.renderFoe(this.combat.enemy(e.enemyId));
        await wait(350);
        break;
      case 'momentum':
        set('momentum', e.enemyId, e.value);
        this.renderFoe(this.combat.enemy(e.enemyId));
        floatText(L.float, foeF, `${e.delta > 0 ? '+' : ''}${e.delta} MOMENTUM`, e.delta > 0 ? 'momentum' : 'heal');
        await wait(220);
        break;
      case 'status': floatText(L.float, foeF, `${STATUS_INFO[e.status].icon} ${STATUS_INFO[e.status].name.toUpperCase()}`, 'status'); this.renderFoe(this.combat.enemy(e.enemyId)); await wait(200); break;
      case 'playerGuard': this.shown.playerGuard = e.total; this.renderPlayer(); floatText(L.float, this.playerEl, `🛡️ +${e.amount}`, 'block'); await wait(200); break;
      case 'enemyGuard': set('foeGuard', e.enemyId, e.total); this.renderFoe(this.combat.enemy(e.enemyId)); floatText(L.float, foeF, `🛡️ +${e.amount}`, 'block'); await wait(250); break;
      case 'reversalReady': floatText(L.float, this.playerEl, '🔁 REVERSAL', 'block'); await wait(200); break;
      case 'countered':
        sfx.slam();
        pulse(this.playerEl, 'slammed', 550);
        await banner(L.banner, `🔁 ¡CONTRALLAVE! <small>${esc(this.combat.enemy(e.enemyId).name)} revierte ${esc(CARDS[e.cardId].name)}</small>`, 'reversal', 950);
        break;
      case 'sold':
        sfx.crowd();
        this.shown.comeback = e.comeback;
        this.shown.playerStun = e.total;
        this.renderPlayer();
        pulse(this.playerEl, 'sell', 500);
        floatText(L.float, this.playerEl, '¡VENDIDO! 🤕', 'status');
        await wait(260);
        break;
      case 'comebackGain':
        sfx.crowd();
        this.shown.comeback = e.comeback;
        this.renderPlayer();
        pulse(this.playerEl, 'hulk', 600);
        floatText(L.float, this.playerEl, '+1 🔥 REMONTADA', 'status');
        await wait(300);
        break;
      case 'stunToHand':
        this.shown.playerStun = e.total;
        this.renderPlayer();
        this.renderHand();
        floatText(L.float, this.playerEl, `+${e.count} 💫 a tu mano`, 'stun');
        await wait(250);
        break;
      case 'comeback':
        sfx.combo();
        sfx.crowd();
        this.shown.comeback = 0;
        this.renderPlayer();
        this.el.classList.add('comeback-flash');
        pulse(this.playerEl, 'hulk', 900);
        await banner(L.banner, `🔥 ¡REMONTADA! 🔥 <small>El público te lleva en volandas: +${e.energy} energía, robas ${e.draw} y +${e.heat} Heat</small>`, 'combo', 1400);
        this.el.classList.remove('comeback-flash');
        break;
      case 'purge': this.shown.playerStun = e.total; this.renderPlayer(); if (e.count) floatText(L.float, this.playerEl, `−${e.count} STUN`, 'heal'); await wait(250); break;
      case 'recycle': floatText(L.float, this.playerEl, `🛟 +${e.count} escapes al mazo`, 'heal'); await wait(250); break;
      case 'power': {
        const m = modifierInfo(e.id);
        toast(L.toast, `${m.icon} <b>Estilo: ${esc(m.name)}</b><br>${esc(m.desc)}`, 'passive');
        this.render();
        await wait(300);
        break;
      }
      case 'item': {
        const def = ITEMS[e.id];
        sfx.combo();
        floatText(L.float, e.targetId ? this._foeFighter(e.targetId) : this.playerEl, `${def.icon} ${def.name.toUpperCase()}`, 'bonus');
        await wait(350);
        break;
      }
      case 'energy': this.renderBottom(); floatText(L.float, this.root.querySelector('.energy-orb'), `+${e.amount} ⚡`, 'heat'); await wait(250); break;
      case 'turnEnd':
        this.root.querySelector('.played-slot').innerHTML = '';
        this.shown.chain = 0;
        this.renderPlayer();
        this.renderHand();
        await banner(L.banner, this.combat.enemies.length > 1 ? 'TURNO RIVAL' : `TURNO DE ${esc(this.combat.enemies[0].name.toUpperCase())}`, 'turn-enemy', 700);
        break;
      case 'enemyTurn': {
        const el = this.foeEl(e.enemyId);
        el.classList.add('acting');
        setTimeout(() => el.classList.remove('acting'), 900);
        break;
      }
      case 'enemyAct': {
        const it = e.intent;
        if (it.kind === 'pin') break;
        pulse(foeF, 'lunge-l', 500);
        floatText(L.float, foeF, it.name, 'status');
        if (it.stun) { pulse(this.playerEl, it.stun >= 4 ? 'slammed' : 'hit', 550); (it.stun >= 4 ? sfx.slam : sfx.hit)(); }
        await wait(420);
        break;
      }
      case 'playerStun':
        this.shown.playerStun = e.total;
        this.shown.playerGuard = this.combat.player.guard;
        if (e.blocked) floatText(L.float, this.playerEl, `🛡️ −${e.blocked}`, 'block');
        if (e.added) {
          floatText(L.float, this.playerEl, `+${e.added} STUN`, 'stun');
          flyStun(L.float, this.playerEl, this.root.querySelector('.pile-btn.draw'), e.added);
          sfx.stun();
        }
        this.renderPlayer();
        await wait(500);
        break;
      case 'reversed':
        sfx.slam();
        await banner(L.banner, `🔁 ¡REVERSAL! <small>Anulas ${e.amount} STUN</small>`, 'reversal', 900);
        break;
      case 'pinFizzle':
        floatText(L.float, foeF, '¡SIN RITMO! No puede cubrir', 'heat-down');
        sfx.denied();
        await wait(700);
        break;
      case 'passive': toast(L.toast, `★ <b>${esc(this.combat.enemy(e.enemyId)?.name ?? '')} · ${esc(e.name)}</b><br>${esc(e.text)}`, 'passive'); await wait(400); break;
      case 'pinCancelled':
        sfx.denied();
        await banner(L.banner, '🙈 ¡EL ÁRBITRO NO CUENTA! <small>Está distraído con el mánager</small>', 'reversal', 1300);
        break;
      case 'returnToHand': floatText(L.float, this.playerEl, `↩ ${CARDS[e.cardId].name}`, 'status'); await wait(300); break;
      case 'tempCard': floatText(L.float, this.playerEl, `+ ${CARDS[e.cardId].name}`, 'heal'); await wait(250); break;
      case 'reshuffle': toast(L.toast, '🔀 Barajas tu descarte', 'dim'); break;
      default: break;
    }
  }

  log(e) {
    const c = this.combat;
    const n = (uid) => c.enemy(uid)?.name ?? '';
    const lines = {
      turnStart: () => [`— Turno ${e.turn} —`, 'sep'],
      play: () => [`Juegas <b>${CARDS[e.card.id].name}</b>${e.targetId ? ` sobre ${n(e.targetId)}` : ''}.`, 'player'],
      chain: () => (e.consumed && e.prev ? [`🔗 ¡Remate con Cadena ×${e.prev}!`, 'hype'] : e.value >= 3 && e.value > e.prev ? [`🔗 Cadena ×${e.value}`, 'hype'] : null),
      enemyAct: () => (e.intent.kind === 'pin' ? null : [`${n(e.enemyId)} usa <b>${e.intent.name}</b>.`, 'enemy']),
      playerStun: () => (e.added ? [`💫 Recibes ${e.added} STUN (${e.total} en tu mazo).`, 'stun'] : e.blocked ? [`🛡️ Bloqueas ${e.blocked} STUN.`, 'def'] : null),
      countered: () => [`🔁 ¡${n(e.enemyId)} revierte tu ${CARDS[e.cardId].name}!`, 'hype'],
      pinStart: () => [e.by === 'player' ? `📌 ¡Vas por la cobertura sobre ${n(e.enemyId)}! (${pct(e.chance)})` : `📌 ¡${n(e.enemyId)} te cubre!`, 'hype'],
      pinEscape: () => [e.by === 'player' ? `🦿 ${n(e.enemyId)} escapa a la cuenta de ${e.count}.` : `🦿 ¡Escapas a la cuenta de ${e.count}!`, 'hype'],
      pinfall: () => [e.by === 'player' ? `🔔 ¡${n(e.enemyId)} cubierto!` : '🔔 Te han cubierto.', 'hype'],
      pinFizzle: () => [`😤 ${n(e.enemyId)} ha perdido el ritmo y no puede cubrir.`, 'def'],
      drain: () => (e.removed ? [`💥 ${n(e.enemyId)} pierde ${e.removed} escape.`, 'hype'] : null),
    };
    const entry = lines[e.type]?.();
    if (!entry) return;
    const ul = this.root.querySelector('.commentary ul');
    const li = document.createElement('li');
    li.className = entry[1];
    li.innerHTML = entry[0];
    ul.prepend(li);
    while (ul.children.length > 40) ul.lastChild.remove();
  }

  // ───────────────────────── Modales ─────────────────────────

  showPile(zone) {
    const z = this.combat.player.zones;
    const cards = [...z[zone]].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    const escapes = cards.filter((x) => CARDS[x.id].escape).length;
    const stuns = cards.filter((x) => x.id === 'stun').length;
    this.layer.modal.innerHTML = `<div class="modal-backdrop"><div class="modal pile-modal">
      <button class="close">✕</button>
      <h2>${zone === 'drawPile' ? 'Mazo de robo (orden oculto)' : 'Descarte'}</h2>
      <p class="pile-summary">${cards.length} cartas · <b class="kw-pin">${escapes} de escape</b> · <b class="kw-stun">${stuns} STUN</b></p>
      <div class="pile-grid">${cards.map((x) => cardHTML(CARDS[x.id], { extraClass: 'mini' })).join('') || '<p class="empty">Vacío</p>'}</div>
    </div></div>`;
    const close = () => { this.layer.modal.innerHTML = ''; };
    this.layer.modal.querySelector('.close').onclick = close;
    this.layer.modal.querySelector('.modal-backdrop').onclick = (ev) => { if (ev.target === ev.currentTarget) close(); };
  }

  async showResult() {
    await wait(250);
    const c = this.combat;
    const won = c.winner === 'player';
    const s = c.stats;
    this.layer.modal.innerHTML = `<div class="modal-backdrop result-bg ${won ? 'win' : 'lose'}"><div class="modal result">
      <div class="result-title">${won ? '¡VICTORIA!' : 'DERROTA'}</div>
      <div class="result-sub">${won ? `¡Cuenta de tres en el turno ${c.turn}!` : `Te han cubierto en el turno ${c.turn}.`}</div>
      ${won ? '<div class="belt">🏆</div>' : ''}
      <table class="stats">
        <tr><td>Cartas jugadas</td><td>${s.cardsPlayed}</td></tr>
        <tr><td>STUN metido</td><td>${s.stunDealt}</td></tr>
        <tr><td>STUN recibido / bloqueado</td><td>${s.stunTaken} / ${s.blocked}</td></tr>
        <tr><td>Cadena máxima</td><td>×${s.maxChain}</td></tr>
        <tr><td>Coberturas intentadas</td><td>${s.pinsTried}</td></tr>
        <tr><td>Escapes</td><td>${s.escapes}</td></tr>
      </table>
      <div class="result-actions"><button class="btn primary finish">${this.opts.finishLabel?.(won) ?? 'Continuar'}</button></div>
    </div></div>`;
    this.layer.modal.querySelector('.finish').onclick = () => { this.destroy(); this.opts.onFinish(c); };
  }
}

export function showHelp(layer) {
  layer.innerHTML = `<div class="modal-backdrop"><div class="modal help-modal">
    <button class="close">✕</button>
    <h2>Cómo se juega</h2>
    <ul class="rules">
      <li><b>No hay vida: se gana por cuenta de tres.</b> Cubre a todos los rivales antes de que te cubran a ti.</li>
      <li>Cada turno: <b>3 de energía</b> y <b>5 cartas</b>. Los rivales <b>anuncian su intención</b> sobre su cabeza.</li>
      <li><b class="kw-stun">STUN</b> es el daño: son cartas muertas que entran en el mazo del que las recibe. La <b class="kw-def">Guardia</b> las bloquea y se pierde al empezar tu turno.</li>
      <li><b>Pila de resistencia</b> de cada rival: 🛟 sus escapes y 💫 el STUN que le has metido. <b>Cubrir</b> revela 3 cartas al azar: si ninguna es escape, queda eliminado. Mira el % antes de arriesgarte. Si escapa, gana Momentum.</li>
      <li>Las coberturas exigen <b class="kw-heat">Heat</b> (📌 en tu barra), que se comprueba <u>antes</u> de jugar la carta.</li>
      <li><b class="kw-status">Momentum</b>: cuando se le llena a un rival, anuncia una <b class="kw-pin">COBERTURA</b> para su siguiente turno. La cuenta roba de TU mazo: el % 🛟 te dice cuánto arriesgas. Si le bajas el Momentum antes, falla.</li>
      <li><b class="kw-chain">Cadena</b> (Kid Maniac): cada Golpe suma 1. Los <b class="kw-chain">Remates</b> escalan con la Cadena y la consumen. Cualquier carta que no sea Golpe ni <b class="kw-chain">Fluida</b> la rompe. El orden importa.</li>
      <li><b class="kw-chain">Presa</b> (Titán Ortega): los Agarres acumulan Presa en el rival y dura entre turnos (baja 1 cuando se zafa). Los Slams meten STUN extra por cada punto y la consumen.</li>
      <li><b class="kw-chain">Impulso</b> (Ícaro Ruiz): las Subidas te dan Altura (máx. 3, dura entre turnos) y los Aéreos escalan con ella y la consumen. Con Altura estás expuesto: cada ataque rival te mete +1 STUN.</li>
      <li>Algunos rivales te dejan <b>🤕 Dolorido</b> (tus STUN meten 1 menos), <b>😵‍💫 Mareado</b> (robas 1 carta menos) o <b>🎯 Abierto</b> (recibes +1 STUN por ataque). Las cargas con <b>🛑</b> se rompen si le metes ese STUN en tu turno.</li>
      <li><b class="kw-chain">Trampa</b> (Duque Malatesta): tus Trampas son baratas y fuertes pero suben la Sospecha 👁️. Baja 2 al final de tu turno; si llega a 10, el árbitro te pilla (3 STUN y −1 de energía). Distráele para ganar margen.</li>
      <li><b>Vender el golpe:</b> las cartas STUN se pueden jugar (1 energía): ganas Heat y se van del combate. Al vender tres, <b>¡Remontada!</b> (+energía, robas y +Heat).</li>
      <li><b>A la de tres decides tú:</b> si el rival saca un escape en la tercera carta de tu cobertura, puedes pagar Heat para <b>sujetarle la pierna</b>; si te cuentan tres a ti, puedes pagar Heat por un <b>último aliento</b> (una carta más). Una vez por cuenta.</li>
      <li>Con varios rivales, haz clic en una carta y luego en el rival. Atajos: <kbd>1</kbd>–<kbd>9</kbd> cartas (y rival al apuntar), <kbd>E</kbd> terminar turno, <kbd>Esc</kbd> cancelar.</li>
    </ul>
  </div></div>`;
  const close = () => { layer.innerHTML = ''; };
  layer.querySelector('.close').onclick = close;
  layer.querySelector('.modal-backdrop').onclick = (ev) => { if (ev.target === ev.currentTarget) close(); };
}
