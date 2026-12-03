// Menú principal con estética de juguetes de acción: pantalla de título → elección de luchador → (exhibición) rival.
// Figuras de acción (figures.js), paneles de blíster, animaciones elásticas y cortinilla entre pantallas.
// Se maneja con ratón o teclado (flechas, Enter, Tab, Esc).
import { CHARACTERS, CHARACTER_ORDER, COMBO_INFO } from '../data/characters.js';
import { ENEMIES, ENCOUNTERS, TIER_INFO } from '../data/enemies.js';
import { CARDS } from '../data/cards.js';
import { modifierInfo } from '../data/modifiers.js';
import { cardHTML, esc } from './cardView.js';
import { showHelp } from './combatView.js';
import { sfx } from './sfx.js';
import { showCompendium } from './compendium.js';
import { paintPixels, wrestlerSprite, ringSprite, arenaBackdrop } from './figures.js';
import { RUN } from '../data/run.js';
import { maxLevel, winsOf } from '../run/progress.js';
import { tipsEnabled, setTipsEnabled, resetTips } from './tips.js';

const COMPLEXITY = { kid_maniac: 1, titan: 2, icaro: 2, duque: 3 };
const COMBO_ICON = { cadena: '🔗', presa: '🤼', impulso: '🪽', trampa: '👁️' };

const state = { view: 'title', mode: 'run', rivalAct: 0, rival: null, focus: 0, intro: true };
let deckChoice = 'deck';
let charChoice = 'kid_maniac';
const levelChoice = {};
try {
  deckChoice = localStorage.getItem('wms-deck') ?? 'deck';
  charChoice = CHARACTERS[localStorage.getItem('wms-char')] ? localStorage.getItem('wms-char') : 'kid_maniac';
} catch { /* sin almacenamiento */ }

let keyHandler = null;
let busy = false;
const store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignorar */ } };
const tick = () => sfx.card();

// ───── Sprites ─────
const charSpr = (id, cls) => wrestlerSprite(CHARACTERS[id], cls);
const enemySpr = (id, cls) => wrestlerSprite(ENEMIES[id], cls);
const ringSpr = () => ringSprite();
const backdrop = () => arenaBackdrop();

// ───── Cortinilla entre pantallas (barras a pasos) ─────
function wipeLayer() {
  let el = document.querySelector('.p-wipe');
  if (!el) {
    el = document.createElement('div');
    el.className = 'p-wipe';
    el.innerHTML = Array.from({ length: 10 }, (_, i) => `<b style="--i:${i}"></b>`).join('');
    document.body.appendChild(el);
  }
  return el;
}
function wipe(fn) {
  if (busy) return;
  busy = true;
  const el = wipeLayer();
  el.className = 'p-wipe closing';
  setTimeout(() => {
    fn();
    el.className = 'p-wipe opening';
    setTimeout(() => { el.className = 'p-wipe'; busy = false; }, 320);
  }, 300);
}

export function renderMenu(root, opts) {
  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  const views = { title: titleView, select: selectView, rivals: rivalsView };
  const go = (view, patch = {}) => wipe(() => { Object.assign(state, { view, focus: 0 }, patch); renderMenu(root, opts); });
  root.innerHTML = `<div class="screen menu-screen poster-theme view-${state.view} ${state.intro ? 'intro' : ''}">${backdrop()}${views[state.view].html(opts)}<div class="modal-layer"></div></div>`;
  state.intro = false;
  const ctx = { root, opts, go, modal: root.querySelector('.modal-layer'), screen: root.querySelector('.menu-screen') };
  views[state.view].bind(ctx);
  paintPixels(root);

  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { tick(); go(b.dataset.go); }));
  root.querySelectorAll('.nav-item').forEach((b) => b.addEventListener('mouseenter', () => { if (!b.classList.contains('focus')) { focusItem(ctx, b); tick(); } }));

  keyHandler = (ev) => {
    if (!document.body.contains(ctx.screen)) { document.removeEventListener('keydown', keyHandler); keyHandler = null; return; }
    if (busy) { ev.preventDefault(); return; }
    if (ctx.modal.childElementCount) { if (ev.key === 'Escape') ctx.modal.innerHTML = ''; return; }
    views[state.view].key?.(ev, ctx);
  };
  document.addEventListener('keydown', keyHandler);
}

function focusItem(ctx, el) {
  const items = [...ctx.root.querySelectorAll('.nav-item')];
  items.forEach((b) => b.classList.toggle('focus', b === el));
  state.focus = items.indexOf(el);
}

function moveFocus(ctx, delta) {
  const items = [...ctx.root.querySelectorAll('.nav-item:not(:disabled)')];
  if (!items.length) return;
  const cur = items.findIndex((b) => b.classList.contains('focus'));
  const next = items[(cur + delta + items.length) % items.length];
  focusItem(ctx, next);
  next.focus({ preventScroll: true });
  tick();
}

// Pulsa un botón con un destello antes de ejecutar su acción.
function press(btn, fn, delay = 160) {
  btn?.classList.add('pressed');
  setTimeout(fn, delay);
}

// ───────────────────────── Pantalla de título ─────────────────────────
const titleView = {
  html({ saved, onRun }) {
    const ch = CHARACTERS[charChoice];
    const lineup = CHARACTER_ORDER.filter((id) => id !== charChoice);
    const savedInfo = saved ? `${esc(saved.character.name)} · Acto ${(saved.run.act ?? 0) + 1} · Piso ${(saved.run.node?.row ?? (saved.run.visited.length ? saved.run.visited.length - 1 : -1)) + 1}` : '';
    const items = [
      saved && { cls: 'continue-run', label: 'Continuar', sub: savedInfo },
      onRun && { cls: 'new-run', label: 'Nueva gira', sub: 'Tres actos hasta el cinturón mundial' },
      { cls: 'exhibition', label: 'Exhibición', sub: 'Un combate suelto contra quien quieras' },
      { cls: 'compendium-btn', label: 'Compendio', sub: 'Cartas, rivales, reliquias y niveles' },
      { cls: 'how', label: 'Cómo se juega', sub: 'Las reglas en dos minutos' },
    ].filter(Boolean);
    return `
    <div class="title-stage">
      ${ringSpr()}
      <div class="title-champ hop-in"><div class="bob">${charSpr(ch.id)}</div><div class="p-tag">${esc(ch.name)}</div></div>
      <div class="title-lineup">${lineup.map((id, i) => `<div class="lineup-fig f${i}"><div class="bob" style="animation-delay:${i * 0.25}s">${charSpr(id, 'flip')}</div></div>`).join('')}</div>
    </div>
    <div class="title-ui">
      <h1 class="p-logo"><span class="l1">WRESTLE</span><span class="l2">MANIAC</span><span class="belt">★ DECKBUILDER ROGUELIKE ★</span></h1>
      <nav class="main-menu p-win">
        ${items.map((it, i) => `<button class="nav-item ${it.cls} ${i === state.focus ? 'focus' : ''}" style="--d:${i}"><span class="cursor">▶</span><span class="mi-text"><b>${it.label}</b><small>${it.sub}</small></span></button>`).join('')}
      </nav>
      <p class="press-hint blink">↑↓ ELEGIR · ENTER ACEPTAR</p>
    </div>
    <div class="corner-opts">
      <button class="opt-btn mute" title="Sonido">${sfx.muted ? '🔇' : '🔊'}</button>
      <button class="opt-btn tips-btn" title="Consejos durante el combate: ${tipsEnabled() ? 'activados' : 'desactivados'}">💡<i class="${tipsEnabled() ? 'on' : ''}"></i></button>
      <button class="opt-btn tips-reset" title="Volver a ver todos los consejos">↺</button>
    </div>
    <div class="version-tag">PROTOTIPO «SPIRE»</div>`;
  },
  bind(ctx) {
    const { root, opts, go, modal } = ctx;
    const on = (sel, fn) => root.querySelector(sel)?.addEventListener('click', (ev) => fn(ev.currentTarget));
    on('.continue-run', (b) => { sfx.bell(); press(b, () => wipe(() => opts.onContinue())); });
    on('.new-run', (b) => { tick(); press(b, () => go('select', { mode: 'run' })); });
    on('.exhibition', (b) => { tick(); press(b, () => go('select', { mode: 'exhibition' })); });
    on('.compendium-btn', (b) => { tick(); press(b, () => { b.classList.remove('pressed'); showCompendium(modal); }); });
    on('.how', (b) => { tick(); press(b, () => { b.classList.remove('pressed'); showHelp(modal); }); });
    on('.mute', (b) => { b.textContent = sfx.toggle() ? '🔇' : '🔊'; });
    on('.tips-btn', () => { setTipsEnabled(!tipsEnabled()); renderMenu(root, opts); });
    on('.tips-reset', () => { resetTips(); alert('Los consejos volverán a aparecer desde el principio.'); renderMenu(root, opts); });
    const f = root.querySelector('.nav-item.focus') ?? root.querySelector('.nav-item');
    if (f) { focusItem(ctx, f); f.focus({ preventScroll: true }); }
  },
  key(ev, ctx) {
    if (ev.key === 'ArrowDown' || ev.key === 's') { ev.preventDefault(); moveFocus(ctx, 1); }
    else if (ev.key === 'ArrowUp' || ev.key === 'w') { ev.preventDefault(); moveFocus(ctx, -1); }
  },
};

// ───────────────────────── Elección de luchador ─────────────────────────
const selectView = {
  html({ saved }) {
    const ch = CHARACTERS[charChoice];
    const combo = COMBO_INFO[ch.comboType];
    const run = state.mode === 'run';
    const maxLv = maxLevel(ch.id);
    const level = Math.min(levelChoice[ch.id] ?? maxLv, maxLv);
    const pips = (n) => Array.from({ length: 3 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    return `
    <header class="menu-head">
      <button class="p-btn small back" data-go="title">◀ VOLVER</button>
      <h2>${run ? 'NUEVA GIRA' : 'EXHIBICIÓN'}<span>ELIGE A TU LUCHADOR</span></h2>
    </header>
    <section class="select-stage">
      <div class="sel-hero" style="--accent:${ch.art.trunks}">
        ${ringSpr()}
        <div class="sel-fig"><div class="bob">${charSpr(ch.id)}</div></div>
        <div class="sel-name"><small>${esc(ch.style)}</small><b>${esc(ch.name)}</b><em>“${esc(ch.nickname)}”</em></div>
      </div>
      <aside class="sel-panel p-win win-open">
        <div class="combo-box">
          <div class="combo-icon">${COMBO_ICON[ch.comboType] ?? '🔗'}</div>
          <div><small>COMBO</small><h3>${esc(combo.name)}</h3><p>${esc(combo.desc)}</p></div>
        </div>
        ${ch.passives.map(modifierInfo).map((m) => `<p class="sel-passive">★ <b>${esc(m.name)}</b> ${esc(m.desc)}</p>`).join('')}
        <div class="sel-stats">
          <div><small>COMPLEJIDAD</small><span class="pips">${pips(COMPLEXITY[ch.id] ?? 2)}</span></div>
          <div><small>MAZO</small><span>${ch.deck.length}</span></div>
          <div><small>VICTORIAS</small><span>${winsOf(ch.id)}</span></div>
        </div>
        ${run ? `
        <div class="sel-level">
          <small>NIVEL DE CAMPEONATO</small>
          <div class="lv-row">${RUN.levels.map((l, i) => `<button class="lv ${i === level ? 'on' : ''}" data-level="${i}" ${i > maxLv ? 'disabled' : ''} title="${esc(l.name)}: ${esc(l.desc)}${i > maxLv ? ' (gana una gira en el nivel anterior para desbloquearlo)' : ''}">${i > maxLv ? '🔒' : i}</button>`).join('')}</div>
          <p><b>${esc(RUN.levels[level].name)}.</b> ${esc(RUN.levels[level].desc)}</p>
        </div>` : `
        <div class="sel-deck">
          <small>MAZO PARA LA EXHIBICIÓN</small>
          <label><input type="radio" name="deck" value="deck" ${deckChoice === 'deck' ? 'checked' : ''}> Inicial (${ch.deck.length})</label>
          <label><input type="radio" name="deck" value="testDeck" ${deckChoice === 'testDeck' ? 'checked' : ''}> De pruebas (${ch.testDeck.length}): muchas cartas de combo</label>
        </div>`}
        <div class="sel-actions">
          <button class="p-btn small view-deck">VER MAZO</button>
          <button class="p-btn primary go-ring">${run ? '¡A LA GIRA!' : 'ELEGIR RIVAL'} ▶${run && saved ? '<small>Sustituye la gira guardada</small>' : ''}</button>
        </div>
      </aside>
    </section>
    <nav class="char-strip">
      ${CHARACTER_ORDER.map((id, i) => {
        const c = CHARACTERS[id];
        return `<button class="char-tile ${id === charChoice ? 'on' : ''}" data-char="${id}" style="--accent:${c.art.trunks}">
          <span class="ct-key">${i + 1}P</span>
          <div class="ct-fig">${charSpr(id)}</div>
          <b>${esc(c.name)}</b><small>${COMBO_ICON[c.comboType] ?? ''} ${esc(COMBO_INFO[c.comboType].name)}</small>
        </button>`;
      }).join('')}
    </nav>
    <p class="press-hint">←→ LUCHADOR · ENTER CONTINUAR · ESC VOLVER</p>`;
  },
  bind(ctx) {
    const { root, opts, modal } = ctx;
    const ch = CHARACTERS[charChoice];
    root.querySelectorAll('.char-tile').forEach((b) => b.addEventListener('click', () => pickChar(ctx, b.dataset.char)));
    root.querySelectorAll('.lv').forEach((b) => b.addEventListener('click', () => { tick(); levelChoice[ch.id] = Number(b.dataset.level); renderMenu(root, opts); root.querySelector('.sel-panel')?.classList.remove('win-open'); }));
    root.querySelectorAll('input[name="deck"]').forEach((r) => r.addEventListener('change', () => { deckChoice = r.value; store('wms-deck', deckChoice); }));
    root.querySelector('.view-deck').addEventListener('click', () => showDeck(modal, state.mode === 'run' ? ch.deck : ch[deckChoice], state.mode === 'run' || deckChoice === 'deck' ? 'Mazo inicial' : 'Mazo de pruebas'));
    root.querySelector('.go-ring').addEventListener('click', () => confirmSelect(ctx));
  },
  key(ev, ctx) {
    const i = CHARACTER_ORDER.indexOf(charChoice);
    const n = CHARACTER_ORDER.length;
    if (ev.key === 'ArrowRight' || ev.key === 'd') pickChar(ctx, CHARACTER_ORDER[(i + 1) % n]);
    else if (ev.key === 'ArrowLeft' || ev.key === 'a') pickChar(ctx, CHARACTER_ORDER[(i - 1 + n) % n]);
    else if (/^[1-9]$/.test(ev.key) && CHARACTER_ORDER[Number(ev.key) - 1]) pickChar(ctx, CHARACTER_ORDER[Number(ev.key) - 1]);
    else if (ev.key === 'Enter') { ev.preventDefault(); confirmSelect(ctx); }
    else if (ev.key === 'Escape' || ev.key === 'Backspace') { tick(); ctx.go('title'); }
  },
};

function pickChar(ctx, id) {
  if (id === charChoice) return;
  tick();
  charChoice = id;
  store('wms-char', id);
  renderMenu(ctx.root, ctx.opts);
  ctx.root.querySelector('.sel-panel')?.classList.remove('win-open');
  ctx.root.querySelector('.sel-fig')?.classList.add('pick');
  ctx.root.querySelector('.sel-name')?.classList.add('pick');
}

function confirmSelect(ctx) {
  const { opts, go, root } = ctx;
  const ch = CHARACTERS[charChoice];
  const btn = root.querySelector('.go-ring');
  if (state.mode === 'exhibition') { tick(); press(btn, () => go('rivals')); return; }
  if (opts.saved && !confirm('¿Empezar una gira nueva? Se perderá la que tienes guardada.')) return;
  const maxLv = maxLevel(ch.id);
  sfx.bell();
  root.querySelector('.sel-fig')?.classList.add('flex');
  press(btn, () => wipe(() => { state.view = 'title'; opts.onRun(ch, undefined, Math.min(levelChoice[ch.id] ?? maxLv, maxLv)); }), 420);
}

// ───────────────────────── Elección de rival (exhibición) ─────────────────────────
function encountersOfAct(i) {
  const act = RUN.acts[i];
  return act ? [...new Set(Object.values(act.encounters).flat())] : Object.keys(ENCOUNTERS);
}
const TIER_ORDER = { normal: 0, elite: 1, boss: 2 };

const rivalsView = {
  html() {
    const ch = CHARACTERS[charChoice];
    const ids = encountersOfAct(state.rivalAct).sort((a, b) => TIER_ORDER[ENCOUNTERS[a].tier] - TIER_ORDER[ENCOUNTERS[b].tier]);
    if (!ids.includes(state.rival)) state.rival = ids[0];
    const enc = ENCOUNTERS[state.rival];
    const defs = enc.enemies.map((id) => ENEMIES[id]);
    const passives = defs.flatMap((d) => d.passives ?? []).filter((v, i, a) => a.indexOf(v) === i).map(modifierInfo);
    return `
    <header class="menu-head">
      <button class="p-btn small back" data-go="select">◀ VOLVER</button>
      <h2>EXHIBICIÓN<span>${esc(ch.name)} CONTRA…</span></h2>
    </header>
    <div class="act-tabs">${RUN.acts.map((a, i) => `<button class="act-tab ${i === state.rivalAct ? 'on' : ''}" data-act="${i}">ACTO ${i + 1}<small>${esc(a.name)}</small></button>`).join('')}</div>
    <section class="rival-stage">
      <div class="rival-list">
        ${ids.map((id, n) => {
          const e = ENCOUNTERS[id];
          return `<button class="rival-tile tier-${e.tier} ${id === state.rival ? 'on' : ''}" data-enc="${id}" style="--tier:${TIER_INFO[e.tier].color};--d:${n}">
            <div class="rt-figs n${e.enemies.length}">${e.enemies.map((x) => `<div class="rt-fig">${enemySpr(x, 'flip')}</div>`).join('')}</div>
            <b>${esc(e.name)}</b><span class="rt-tier">${TIER_INFO[e.tier].label}</span>
          </button>`;
        }).join('')}
      </div>
      <aside class="vs-panel p-win" style="--tier:${TIER_INFO[enc.tier].color}">
        <div class="vs-figs">
          <div class="vs-you"><div class="bob">${charSpr(ch.id)}</div></div>
          <div class="vs-word">VS</div>
          <div class="vs-them n${defs.length}">${enc.enemies.map((id, i) => `<div><div class="bob" style="animation-delay:${0.2 + i * 0.2}s">${enemySpr(id, 'flip')}</div></div>`).join('')}</div>
        </div>
        <h3>${esc(enc.name)} <span class="rt-tier">${TIER_INFO[enc.tier].label}</span></h3>
        <div class="nick">${defs.map((d) => `<b>${esc(d.archetype)}</b>`).join(' + ')} · ${defs.map((d) => `🛟${d.escapes.length}`).join(' ')} · Momentum ${defs.map((d) => d.momentumMax).join('/')}</div>
        <p class="bio">${esc(enc.desc ?? defs[0].bio)}</p>
        ${passives.map((m) => `<p class="pas">${m.icon} <b>${esc(m.name)}</b>: ${esc(m.desc)}</p>`).join('')}
        <p class="strat">Patrón: ${defs.map((d) => d.ai.cycle.map((m) => esc(d.moves[m].name)).join(' → ')).join(' | ')}</p>
        <button class="p-btn primary fight">🔔 ¡A PELEAR!</button>
      </aside>
    </section>
    <p class="press-hint">←→ RIVAL · TAB ACTO · ENTER PELEAR · ESC VOLVER</p>`;
  },
  bind(ctx) {
    const { root, opts } = ctx;
    const rerender = () => { renderMenu(root, opts); root.querySelector('.vs-panel')?.classList.add('swap'); };
    root.querySelectorAll('.act-tab').forEach((b) => b.addEventListener('click', () => { tick(); state.rivalAct = Number(b.dataset.act); renderMenu(root, opts); }));
    root.querySelectorAll('.rival-tile').forEach((b) => b.addEventListener('click', () => {
      if (state.rival === b.dataset.enc) { fight(ctx); return; }
      tick(); state.rival = b.dataset.enc; rerender();
    }));
    root.querySelector('.fight').addEventListener('click', () => fight(ctx));
    root.querySelector('.rival-tile.on')?.scrollIntoView({ block: 'nearest' });
    ctx.rerender = rerender;
  },
  key(ev, ctx) {
    const ids = [...ctx.root.querySelectorAll('.rival-tile')].map((b) => b.dataset.enc);
    const i = ids.indexOf(state.rival);
    const move = (d) => { tick(); state.rival = ids[(i + d + ids.length) % ids.length]; ctx.rerender(); };
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); move(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); move(-1); }
    else if (ev.key === 'Tab') { ev.preventDefault(); tick(); state.rivalAct = (state.rivalAct + (ev.shiftKey ? RUN.acts.length - 1 : 1)) % RUN.acts.length; renderMenu(ctx.root, ctx.opts); }
    else if (ev.key === 'Enter') { ev.preventDefault(); fight(ctx); }
    else if (ev.key === 'Escape' || ev.key === 'Backspace') { tick(); ctx.go('select'); }
  },
};

function fight(ctx) {
  const ch = CHARACTERS[charChoice];
  sfx.bell();
  ctx.root.querySelector('.vs-panel')?.classList.add('clash');
  press(ctx.root.querySelector('.fight'), () => wipe(() => { state.view = 'title'; ctx.opts.onFight(state.rival, ch[deckChoice], ch); }), 450);
}

function showDeck(modal, ids, title) {
  const sorted = [...ids].sort((a, b) => CARDS[a].name.localeCompare(CARDS[b].name));
  modal.innerHTML = `<div class="modal-backdrop"><div class="modal pile-modal"><button class="close">✕</button>
    <h2>${esc(title)}</h2>
    <div class="pile-grid">${sorted.map((id) => cardHTML(CARDS[id], { extraClass: 'mini' })).join('')}</div></div></div>`;
  const close = () => { modal.innerHTML = ''; };
  modal.querySelector('.close').onclick = close;
  modal.querySelector('.modal-backdrop').onclick = (ev) => { if (ev.target === ev.currentTarget) close(); };
}
