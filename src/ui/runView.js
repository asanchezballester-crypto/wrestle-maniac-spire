// Interfaz de la gira (modo roguelike). Solo dibuja `run` y llama a las funciones de src/run/run.js.
import { CARDS, upgradedId, INJURY_ID } from '../data/cards.js';
import { NODE_INFO, RUN } from '../data/run.js';
import { ENCOUNTERS, TIER_INFO } from '../data/enemies.js';
import { modifierInfo } from '../data/modifiers.js';
import { COMBO_INFO } from '../data/characters.js';
import * as R from '../run/run.js';
import { allNodes } from '../run/map.js';
import { cardHTML, esc } from './cardView.js';
import { arenaBackdrop, wrestlerSprite, portraitSprite } from './figures.js';
import { CombatView } from './combatView.js';
import { sfx } from './sfx.js';
import { saveRun } from '../run/save.js';
import { recordWin } from '../run/progress.js';
import { ITEMS } from '../data/items.js';

const ROW_H = 96;

export class RunView {
  /** Nueva gira: { character, seed }. Continuar: { character, run }. */
  constructor(root, { character, seed, run, level = 0, onQuit }) {
    this.root = root;
    this.player = character;
    this.onQuit = onQuit;
    this.run = run ?? R.createRun({ character, seed, level });
    // Depuración desde la consola: modifica __run y llama a __runView.show().
    window.__run = this.run;
    window.__runView = this;
  }

  start() { this.show(); }

  show() {
    saveRun(this.run);
    if (this.run.status === 'won' && !this.run.winRecorded) {
      this.run.winRecorded = true;
      this.unlocked = recordWin(this.run.characterId, this.run.level ?? 0);
    }
    const s = this.run.status;
    if (s === 'combat') return this.startCombat();
    const screens = {
      map: () => this.mapHTML(), reward: () => this.rewardHTML(), shop: () => this.shopHTML(),
      event: () => this.eventHTML(), training: () => this.trainingHTML(), doctor: () => this.doctorHTML(),
      rest: () => this.restHTML(), won: () => this.endHTML(true), lost: () => this.endHTML(false),
    };
    this.root.innerHTML = `
      <div class="screen run-screen poster-theme" data-status="${s}">
        ${arenaBackdrop()}
        ${this.barHTML()}
        <main class="run-main">${screens[s]()}</main>
        <div class="modal-layer"></div>
      </div>`;
    this.modal = this.root.querySelector('.modal-layer');
    this.bind();
    if (s === 'map') this.root.querySelector('.map-node.available')?.scrollIntoView({ block: 'center' });
  }

  // ───────────────────────── Barra superior ─────────────────────────

  barHTML() {
    const run = this.run;
    const floor = run.node ? run.node.row + 1 : run.position ? findRow(run) + 1 : 0;
    const total = run.map.rows.length + 1;
    const inj = R.injuryCount(run);
    const relics = run.relics.map(modifierInfo)
      .map((m) => `<span class="relic-chip" tabindex="0">${m.icon}<em><b>${esc(m.name)}</b><br>${esc(m.desc)}</em></span>`).join('');
    return `<header class="run-bar">
      <div class="rb-who"><div class="portrait">${portraitSprite(this.player)}</div>
        <div><b>${esc(this.player.name)}</b><small>Nv ${run.level ?? 0} · Acto ${(run.act ?? 0) + 1}: ${esc(R.actOf(run).name)} · Piso ${floor} / ${total} · Combo: ${esc(COMBO_INFO[this.player.comboType]?.name ?? '')}</small></div></div>
      <div class="rb-stats">
        <span class="stat gold" title="Oro">💰 <b>${run.gold}</b></span>
        <button class="stat deck-btn" data-act="deck" title="Ver mazo">🂠 <b>${run.deck.length}</b> cartas</button>
        ${inj ? `<span class="stat injury" title="Lesiones: cartas muertas permanentes. Las cura el médico o el descanso.">🩹 <b>${inj}</b> Lesión${inj > 1 ? 'es' : ''}</span>` : ''}
        ${run.pending.heat ? `<span class="stat hype" title="Heat extra al empezar el próximo combate">🔥 +${run.pending.heat} próximo combate</span>` : ''}
      </div>
      <div class="rb-items" title="Objetos de esquina: se usan en combate, sin gastar energía">${Array.from({ length: RUN.items.slots }, (_, i) => {
        const id = run.items?.[i];
        return id ? `<button class="item-chip" data-act="drop-item" data-index="${i}" title="${esc(ITEMS[id].name)}: ${esc(ITEMS[id].desc)} (clic para tirarlo)">${ITEMS[id].icon}</button>` : '<span class="item-chip empty">·</span>';
      }).join('')}</div>
      <div class="rb-relics">${relics || '<span class="muted">Sin reliquias</span>'}</div>
      <div class="rb-actions">
        <button class="icon-btn" data-act="mute" title="Sonido">${sfx.muted ? '🔇' : '🔊'}</button>
        ${['won', 'lost'].includes(run.status) ? '' : '<button class="icon-btn" data-act="quit" title="Abandonar la gira">✕</button>'}
      </div>
    </header>`;
  }

  // ───────────────────────── Mapa ─────────────────────────

  mapHTML() {
    const run = this.run;
    const nodes = allNodes(run.map);
    const rows = run.map.rows.length;
    const height = (rows + 1) * ROW_H + 60;
    const topOf = (n) => (rows - n.row) * ROW_H + 30;
    const available = new Set(R.availableNodes(run).map((n) => n.id));
    const visited = new Set(run.visited);
    const path = run.visited;
    const lines = [];
    for (const n of nodes) {
      for (const id of n.next) {
        const m = nodes.find((x) => x.id === id);
        const taken = path.some((p, i) => p === n.id && path[i + 1] === id);
        const open = n.id === run.position && available.has(id);
        lines.push(`<line x1="${n.x * 1000}" y1="${topOf(n) + 30}" x2="${m.x * 1000}" y2="${topOf(m) + 30}" class="${taken ? 'taken' : open ? 'open' : ''}"/>`);
      }
    }
    const nodeBtn = (n) => {
      const info = NODE_INFO[n.type];
      const cls = [n.type, visited.has(n.id) ? 'visited' : '', n.id === run.position ? 'current' : '', available.has(n.id) ? 'available' : 'locked'].join(' ');
      const style = n.type === 'boss' ? `left:50%;top:${topOf(n) - 20}px` : `left:${n.x * 100}%;top:${topOf(n)}px`;
      return `<button class="map-node ${cls}" style="${style}" data-node="${n.id}" ${available.has(n.id) ? '' : 'disabled'} title="${esc(info.name)}: ${esc(info.desc)}">
        <span class="mn-icon">${info.icon}</span>${n.type === 'boss' ? `<span class="mn-boss">${esc(ENCOUNTERS[this.run.bossId].name)}</span>` : ''}</button>`;
    };
    const legend = Object.entries(NODE_INFO).map(([, v]) => `<li><span>${v.icon}</span>${esc(v.name)}</li>`).join('');
    const hint = run.position ? 'Elige tu siguiente parada.' : 'Elige por dónde empezar la gira.';
    return `<div class="map-layout">
      <aside class="map-legend panel"><h3>Acto ${(run.act ?? 0) + 1} · ${esc(R.actOf(run).name)}</h3><p class="muted">${hint} ${R.isFinalAct(run) ? 'Gana el cinturón mundial a' : 'Para pasar al siguiente acto, vence a'} ${esc(ENCOUNTERS[this.run.bossId].name)}.</p><ul>${legend}</ul>
        <p class="muted small"><b>Una sola derrota termina la gira.</b> Los rivales empiezan como Novatos y se endurecen a medida que avanzas. Terminar un combate con ${RUN.injury.stunThreshold}+ STUN en tu mazo te deja una 🩹 Lesión permanente.</p></aside>
      <div class="map-scroll"><div class="map" style="height:${height}px">
        <svg class="map-lines" viewBox="0 0 1000 ${height}" preserveAspectRatio="none">${lines.join('')}</svg>
        ${nodes.map(nodeBtn).join('')}
      </div></div>
    </div>`;
  }

  // ───────────────────────── Combate ─────────────────────────

  startCombat() {
    const run = this.run;
    const view = new CombatView(this.root, {
      ...R.combatSetup(run, this.player),
      finishLabel: (won) => (won ? 'Recoger recompensa ➜' : 'Ver resumen'),
      onFinish: (combat) => {
        R.finishCombat(run, combat);
        if (run.status === 'won') sfx.bell();
        this.show();
      },
      onExit: () => this.abandon(),
    });
    window.__combat = view.combat;
    window.__view = view;
    view.start();
  }

  // ───────────────────────── Recompensa ─────────────────────────

  rewardHTML() {
    const r = this.run.rewards;
    const enemy = ENCOUNTERS[this.run.encounter.id];
    const relic = r.relic ? modifierInfo(r.relic) : null;
    const nextAct = r.actComplete ? R.RUN_ACTS[(this.run.act ?? 0) + 1] : null;
    return `<section class="panel node-panel reward ${r.actComplete ? 'act-complete' : ''}">
      <div class="np-head"><span class="np-icon">${r.actComplete ? '🏆' : '🥇'}</span><div><h2>${r.actComplete ? `¡Campeón del ${esc(R.actOf(this.run).name)}!` : `¡Victoria sobre ${esc(enemy.name)}!`}</h2>
        <p class="muted">${r.actComplete ? `Has vencido a ${esc(enemy.name)}. Te espera la ${esc(nextAct.name)}.` : TIER_INFO[this.run.encounter.tier].label}</p></div></div>
      <ul class="reward-lines">
        ${r.actComplete && r.healed ? `<li class="ok">🩺 Los médicos del circuito te curan ${r.healed} Lesión(es).</li>` : ''}
        <li>💰 +${r.gold} oro</li>
        ${r.injuries ? `<li class="warn">🩹 Terminaste con ${r.stunLeft} STUN en tu mazo: te llevas ${r.injuries} Lesión.</li>` : `<li class="ok">💪 Sales sin lesiones (${r.stunLeft} STUN al final).</li>`}
      </ul>
      ${relic ? `<button class="relic-reward ${r.relicTaken ? 'taken' : ''}" data-act="relic" ${r.relicTaken ? 'disabled' : ''}>
        <span class="rr-icon">${relic.icon}</span><span><b>${esc(relic.name)}</b><br><small>${esc(relic.desc)}</small></span>
        <span class="rr-cta">${r.relicTaken ? '✓ Conseguida' : 'Coger reliquia'}</span></button>` : ''}
      ${r.item ? `<button class="relic-reward item-reward ${r.itemTaken ? 'taken' : ''}" data-act="take-item" ${r.itemTaken ? 'disabled' : ''}>
        <span class="rr-icon">${ITEMS[r.item].icon}</span><span><b>Objeto: ${esc(ITEMS[r.item].name)}</b><br><small>${esc(ITEMS[r.item].desc)}</small></span>
        <span class="rr-cta">${r.itemTaken ? '✓ Guardado' : R.itemsFull(this.run) ? 'Huecos llenos' : 'Coger objeto'}</span></button>` : ''}
      <h3>${r.cardTaken ? 'Carta añadida a tu mazo' : 'Elige una carta para tu mazo'}</h3>
      <div class="card-row ${r.cardTaken ? 'done' : ''}">${r.cards.map((id) => `<div class="pick" data-card="${id}">${cardHTML(CARDS[id])}</div>`).join('')}</div>
      <div class="np-actions"><button class="btn primary" data-act="leave">${r.actComplete ? `Viajar a la ${esc(nextAct.name)}` : r.cardTaken ? 'Continuar' : 'Saltar carta y continuar'} ➜</button></div>
    </section>`;
  }

  // ───────────────────────── Tienda ─────────────────────────

  shopHTML() {
    const { shop, gold } = this.run;
    const card = (it, i) => `<div class="shop-item ${it.sold ? 'sold' : ''}">
      ${cardHTML(CARDS[it.id])}
      <button class="price ${gold < it.price ? 'poor' : ''}" data-buy-card="${i}" ${it.sold || gold < it.price ? 'disabled' : ''}>${it.sold ? 'VENDIDA' : `💰 ${it.price}`}</button></div>`;
    const relic = (it, i) => {
      const m = modifierInfo(it.id);
      return `<div class="shop-relic ${it.sold ? 'sold' : ''}"><span class="rr-icon">${m.icon}</span><div><b>${esc(m.name)}</b><small>${esc(m.desc)}</small></div>
        <button class="price ${gold < it.price ? 'poor' : ''}" data-buy-relic="${i}" ${it.sold || gold < it.price ? 'disabled' : ''}>${it.sold ? 'VENDIDA' : `💰 ${it.price}`}</button></div>`;
    };
    return `<section class="panel node-panel shop">
      <div class="np-head"><span class="np-icon">🛒</span><div><h2>Tienda del Merchandising</h2><p class="muted">Tienes 💰 ${gold}.</p></div></div>
      <div class="card-row shop-cards">${shop.cards.map(card).join('')}</div>
      <div class="shop-bottom">
        <div class="shop-relics">${shop.relics.map(relic).join('') || '<p class="muted">No quedan reliquias.</p>'}
          ${(shop.items ?? []).map((it, i) => `<div class="shop-relic ${it.sold ? 'sold' : ''}"><span class="rr-icon">${ITEMS[it.id].icon}</span><div><b>Objeto: ${esc(ITEMS[it.id].name)}</b><small>${esc(ITEMS[it.id].desc)}</small></div>
            <button class="price ${gold < it.price ? 'poor' : ''}" data-buy-item="${i}" ${it.sold || gold < it.price || R.itemsFull(this.run) ? 'disabled' : ''}>${it.sold ? 'VENDIDO' : R.itemsFull(this.run) ? 'LLENO' : `💰 ${it.price}`}</button></div>`).join('')}</div>
        <div class="shop-service"><b>✂️ Quitar una carta</b><small>Adelgaza tu mazo (incluidas las Lesiones).</small>
          <button class="price ${gold < shop.removalPrice ? 'poor' : ''}" data-act="removal" ${shop.removalUsed || gold < shop.removalPrice ? 'disabled' : ''}>${shop.removalUsed ? 'USADO' : `💰 ${shop.removalPrice}`}</button></div>
      </div>
      <div class="np-actions"><button class="btn primary" data-act="leave">Salir de la tienda ➜</button></div>
    </section>`;
  }

  // ───────────────────────── Evento ─────────────────────────

  eventHTML() {
    const ev = R.currentEvent(this.run);
    const res = this.run.event.result;
    const choices = ev.choices.map((c, i) => {
      const ok = R.choiceAvailable(this.run, c);
      const picked = res?.choice === i;
      return `<button class="choice ${picked ? 'picked' : ''}" data-choice="${i}" ${res || !ok ? 'disabled' : ''}>
        <b>${esc(c.label)}</b><small>${esc(c.detail)}${!ok ? ' · No tienes oro suficiente' : ''}</small></button>`;
    }).join('');
    return `<section class="panel node-panel event">
      <div class="event-art">${ev.art}</div>
      <h2>${esc(ev.title)}</h2>
      <p class="event-text">${esc(ev.text)}</p>
      <div class="choices">${choices}</div>
      ${res ? `<ul class="reward-lines">${res.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        <div class="np-actions"><button class="btn primary" data-act="leave">Continuar ➜</button></div>` : ''}
    </section>`;
  }

  // ───────────────────────── Servicios ─────────────────────────

  trainingHTML() {
    return `<section class="panel node-panel">
      <div class="np-head"><span class="np-icon">🏋️</span><div><h2>Entrenamiento</h2><p class="muted">Elige una carta para mejorarla de forma permanente.</p></div></div>
      ${this.deckGridHTML((id) => !!upgradedId(id), 'upgrade')}
      <div class="np-actions"><button class="btn" data-act="leave">Saltar ➜</button></div>
    </section>`;
  }

  doctorHTML() {
    const inj = R.injuryCount(this.run);
    return `<section class="panel node-panel">
      <div class="np-head"><span class="np-icon">🩺</span><div><h2>El Médico</h2><p class="muted">Una visita rápida antes del siguiente show.</p></div></div>
      <div class="options">
        <button class="option" data-act="doctor-heal" ${inj ? '' : 'disabled'}><span>🩹</span><b>Curar lesiones</b><small>${inj ? `Quita tus ${inj} Lesiones.` : 'No tienes Lesiones.'}</small></button>
        <button class="option" data-act="doctor-remove"><span>✂️</span><b>Quitar una carta</b><small>Elimina 1 carta de tu mazo.</small></button>
      </div>
      <div class="np-actions"><button class="btn" data-act="leave">Saltar ➜</button></div>
    </section>`;
  }

  restHTML() {
    const inj = R.injuryCount(this.run);
    return `<section class="panel node-panel">
      <div class="np-head"><span class="np-icon">🛏️</span><div><h2>Descanso</h2><p class="muted">Una noche en el hotel antes del gran combate.</p></div></div>
      <div class="options">
        <button class="option" data-act="rest-heal" ${inj ? '' : 'disabled'}><span>🩹</span><b>Dormir</b><small>${inj ? `Cura ${RUN.rest.healInjuries} Lesión.` : 'No tienes Lesiones.'}</small></button>
        <button class="option" data-act="rest-hype"><span>🔥</span><b>Ver vídeos del rival</b><small>Empiezas el próximo combate con +${RUN.rest.nextCombatHeat} Heat.</small></button>
      </div>
    </section>`;
  }

  endHTML(won) {
    const run = this.run;
    const s = run.stats;
    const by = run.defeatedBy ? ENCOUNTERS[run.defeatedBy] : null;
    return `<section class="panel node-panel end ${won ? 'win' : 'lose'}">
      ${won ? `<div class="end-fig">${wrestlerSprite(this.player)}</div><div class="belt">🏆</div>` : ''}
      <div class="result-title">${won ? '¡CAMPEÓN DEL MUNDO!' : 'FIN DE LA GIRA'}</div>
      ${won && this.unlocked ? `<p class="unlock">🔓 Nivel de campeonato máximo con ${esc(this.player.name)}: <b>${this.unlocked.maxLevel}</b></p>` : ''}
      <p class="muted">${won ? `${esc(this.player.name)} se lleva el cinturón.` : run.abandoned ? 'Has abandonado la gira.' : `${esc(by?.name ?? 'Tu rival')} te ganó por cuenta de tres en el acto ${(run.act ?? 0) + 1}, piso ${(run.node?.row ?? 0) + 1}.`}</p>
      <table class="stats">
        <tr><td>Combates ganados</td><td>${s.combatsWon}</td></tr>
        <tr><td>Élites derrotados</td><td>${s.elitesWon}</td></tr>
        <tr><td>Cartas añadidas</td><td>${s.cardsAdded}</td></tr>
        <tr><td>Lesiones sufridas</td><td>${s.injuriesTaken}</td></tr>
        <tr><td>Oro ganado</td><td>${s.goldEarned}</td></tr>
        <tr><td>Reliquias</td><td>${run.relics.map((id) => modifierInfo(id).icon).join(' ') || '—'}</td></tr>
      </table>
      <div class="np-actions"><button class="btn" data-act="deck">Ver mazo final</button><button class="btn primary" data-act="home">Volver al inicio</button></div>
    </section>`;
  }

  deckGridHTML(filter, mode) {
    return `<div class="deck-grid">${this.run.deck.map((id, i) => {
      const ok = filter(id, i);
      return `<div class="pick deck-pick ${ok ? '' : 'off'}" data-index="${i}" data-mode="${mode}">${cardHTML(CARDS[id], { extraClass: 'mini' })}</div>`;
    }).join('')}</div>`;
  }

  // ───────────────────────── Interacción ─────────────────────────

  bind() {
    // El contenedor se recrea en cada show(), así que los manejadores nunca se acumulan.
    const screen = this.root.querySelector('.run-screen');
    screen.addEventListener('click', (ev) => this.onClick(ev));
    screen.querySelectorAll('.map-node.available').forEach((b) => b.addEventListener('mouseenter', () => sfx.card()));
  }

  onClick(ev) {
    const run = this.run;
    const t = ev.target.closest('[data-act],[data-node],[data-card],[data-choice],[data-buy-card],[data-buy-relic],[data-buy-item],.deck-pick');
    if (!t || t.disabled || this.modal.contains(t)) return;
    const d = t.dataset;
    try {
      if (d.node) { sfx.bell(); R.enterNode(run, d.node); return this.show(); }
      if (d.card && run.status === 'reward' && !run.rewards.cardTaken) { R.takeRewardCard(run, d.card); sfx.combo(); return this.show(); }
      if (d.buyCard) { R.buyCard(run, Number(d.buyCard)); sfx.combo(); return this.show(); }
      if (d.buyRelic) { R.buyRelic(run, Number(d.buyRelic)); sfx.combo(); return this.show(); }
      if (d.buyItem) { R.buyItem(run, Number(d.buyItem)); sfx.combo(); return this.show(); }
      if (d.choice) return this.onEventChoice(Number(d.choice));
      if (t.classList.contains('deck-pick') && d.mode === 'upgrade' && !t.classList.contains('off')) return this.confirmUpgrade(Number(d.index));
      switch (d.act) {
        case 'leave': R.leaveNode(run); return this.show();
        case 'relic': R.takeRewardRelic(run); sfx.combo(); return this.show();
        case 'take-item': R.takeRewardItem(run); sfx.combo(); return this.show();
        case 'drop-item':
          if (confirm(`¿Tirar ${ITEMS[run.items[Number(d.index)]].name}?`)) { R.discardItem(run, Number(d.index)); this.show(); }
          return;
        case 'deck': return this.showDeck();
        case 'mute': t.textContent = sfx.toggle() ? '🔇' : '🔊'; return;
        case 'quit': if (confirm('¿Abandonar la gira? Perderás la partida.')) this.abandon(); return;
        case 'home': return this.onQuit();
        case 'removal': return this.pickCard('Elige la carta que quieres quitar', () => true, (i) => { R.buyRemoval(run, i); this.show(); });
        case 'doctor-heal': R.doctorHeal(run); sfx.escape(); return this.show();
        case 'doctor-remove': return this.pickCard('Elige la carta que quieres quitar', () => true, (i) => { R.doctorRemove(run, i); this.show(); });
        case 'rest-heal': R.restHeal(run); sfx.escape(); return this.show();
        case 'rest-hype': R.restHype(run); sfx.crowd(); return this.show();
        default: break;
      }
    } catch (err) {
      sfx.denied();
      alert(err.message);
    }
  }

  onEventChoice(i) {
    const choice = R.currentEvent(this.run).choices[i];
    const need = R.choiceNeedsCard(choice);
    const apply = (cardIndex) => { R.resolveEvent(this.run, i, { cardIndex }); sfx.crowd(); this.show(); };
    if (need === 'upgrade') return this.pickCard('Elige la carta que quieres mejorar', (id) => !!upgradedId(id), apply);
    if (need === 'remove') return this.pickCard('Elige la carta que quieres quitar', () => true, apply);
    return apply();
  }

  confirmUpgrade(index) {
    const id = this.run.deck[index];
    const up = upgradedId(id);
    this.modal.innerHTML = `<div class="modal-backdrop"><div class="modal upgrade-modal">
      <h2>¿Mejorar ${esc(CARDS[id].name)}?</h2>
      <div class="upgrade-pair">${cardHTML(CARDS[id])}<span class="arrow">➜</span>${cardHTML(CARDS[up])}</div>
      <div class="np-actions"><button class="btn" data-m="cancel">Cancelar</button><button class="btn primary" data-m="ok">Mejorar</button></div>
    </div></div>`;
    this.modal.querySelector('[data-m="cancel"]').onclick = () => { this.modal.innerHTML = ''; };
    this.modal.querySelector('[data-m="ok"]').onclick = () => { R.trainingUpgrade(this.run, index); sfx.combo(); this.show(); };
  }

  pickCard(title, filter, onPick) {
    this.modal.innerHTML = `<div class="modal-backdrop"><div class="modal pile-modal">
      <button class="close">✕</button><h2>${esc(title)}</h2>
      ${this.deckGridHTML(filter, 'pick')}</div></div>`;
    this.modal.querySelector('.close').onclick = () => { this.modal.innerHTML = ''; };
    this.modal.querySelectorAll('.deck-pick:not(.off)').forEach((el) => {
      el.onclick = () => {
        this.modal.innerHTML = '';
        try { onPick(Number(el.dataset.index)); } catch (err) { sfx.denied(); alert(err.message); }
      };
    });
  }

  showDeck() {
    const deck = [...this.run.deck].sort((a, b) => CARDS[a].name.localeCompare(CARDS[b].name));
    const inj = deck.filter((id) => id === INJURY_ID).length;
    const esc_ = deck.filter((id) => CARDS[id].escape).length;
    this.modal.innerHTML = `<div class="modal-backdrop"><div class="modal pile-modal">
      <button class="close">✕</button><h2>Tu mazo (${deck.length})</h2>
      <p class="pile-summary"><b class="kw-pin">${esc_} de escape</b>${inj ? ` · <b class="kw-stun">${inj} Lesiones</b>` : ''}</p>
      <div class="pile-grid">${deck.map((id) => cardHTML(CARDS[id], { extraClass: 'mini' })).join('')}</div></div></div>`;
    const close = () => { this.modal.innerHTML = ''; };
    this.modal.querySelector('.close').onclick = close;
    this.modal.querySelector('.modal-backdrop').onclick = (e) => { if (e.target === e.currentTarget) close(); };
  }

  abandon() {
    this.run.status = 'lost';
    this.run.abandoned = true;
    this.show();
  }
}

function findRow(run) {
  return allNodes(run.map).find((n) => n.id === run.position)?.row ?? 0;
}
