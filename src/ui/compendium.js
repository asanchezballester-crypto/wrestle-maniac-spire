// Compendio: todo el contenido del juego en un solo sitio (cartas por luchador, rivales, reliquias, objetos y niveles).
import { CARDS } from '../data/cards.js';
import { CHARACTERS, CHARACTER_ORDER, COMBO_INFO } from '../data/characters.js';
import { ENEMIES, ENCOUNTERS, TIER_INFO, INTENT_INFO } from '../data/enemies.js';
import { MODIFIERS, modifierInfo, RELIC_IDS } from '../data/modifiers.js';
import { ITEMS } from '../data/items.js';
import { RUN, REWARD_POOLS } from '../data/run.js';
import { PLAYER_STATUS_INFO } from '../data/config.js';
import { cardHTML, esc } from './cardView.js';
import { wrestlerSprite } from './figures.js';

const RARITY_ORDER = { starter: 0, common: 1, uncommon: 2, rare: 3 };

function cardsOf(charId) {
  const ch = CHARACTERS[charId];
  const ids = new Set([...ch.deck, ...ch.testDeck, ...Object.values(REWARD_POOLS[charId] ?? {}).flat()]);
  return [...ids].map((id) => CARDS[id]).filter((d) => d && !d.upgraded)
    .sort((a, b) => (RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity]) || a.name.localeCompare(b.name));
}

function moveText(m) {
  const bits = [];
  if (m.stun) bits.push(`💫 ${m.stun} STUN`);
  if (m.guard) bits.push(`🛡️ Guardia ${m.guard}`);
  if (m.counter) bits.push('🔁 Contrallave');
  if (m.removeStun) bits.push(`💚 −${m.removeStun} STUN propio`);
  if (m.selfStun) bits.push(`+${m.selfStun} STUN propio`);
  if (m.heatDrain) bits.push(`🔥 −${m.heatDrain} tu Heat`);
  for (const [st, n] of Object.entries(m.applyStatus ?? {})) bits.push(`${PLAYER_STATUS_INFO[st].icon} ${PLAYER_STATUS_INFO[st].name} ${n}`);
  if (m.breakable) bits.push(`🛑 rompible con ${m.breakable} STUN`);
  if (m.momentum) bits.push(`📈 +${m.momentum} Momentum`);
  if (m.allyMomentum) bits.push(`aliado +${m.allyMomentum}`);
  return bits.join(' · ');
}

function encountersHTML() {
  return Object.values(ENCOUNTERS).map((enc) => {
    const defs = enc.enemies.map((id) => ENEMIES[id]);
    const acts = RUN.acts.map((a, i) => (Object.values(a.encounters).flat().includes(enc.id) ? i + 1 : null)).filter(Boolean);
    return `<div class="comp-foe" style="--tier:${TIER_INFO[enc.tier].color}">
      <div class="cf-figs">${defs.map((d) => `<div class="cf-fig">${wrestlerSprite(d)}</div>`).join('')}</div>
      <div class="cf-body">
        <h3>${esc(enc.name)} <span class="rival-tier">${TIER_INFO[enc.tier].label}</span> <small class="muted">${acts.length ? `Acto ${acts.join(', ')}` : 'Exhibición'}</small></h3>
        <p class="muted">${esc(enc.desc ?? defs[0].bio)}</p>
        ${defs.map((d) => `<div class="cf-def"><b>${esc(d.name)}</b> · ${esc(d.archetype)} · 🛟 ${d.escapes.length} escapes · Momentum ${d.momentumMax}${d.startMomentum ? ` (empieza con ${d.startMomentum})` : ''}
          ${(d.passives ?? []).map(modifierInfo).map((m) => `<div class="pas">${m.icon} <b>${esc(m.name)}</b>: ${esc(m.desc)}</div>`).join('')}
          <ul>${d.ai.cycle.map((id) => `<li>${INTENT_INFO[d.moves[id].intent]?.icon ?? '•'} <b>${esc(d.moves[id].name)}</b>: ${moveText(d.moves[id])}</li>`).join('')}
          ${(d.ai.overrides ?? []).map((o) => `<li>⚠️ <b>${esc(d.moves[o.move].name)}</b> (si tiene ${o.when.pileStunAtLeast}+ STUN): ${moveText(d.moves[o.move])}</li>`).join('')}</ul>
          <small class="muted">Patrón: ${d.ai.cycle.map((id) => esc(d.moves[id].name)).join(' → ')} → …</small></div>`).join('')}
      </div>
    </div>`;
  }).join('');
}

function relicsHTML() {
  const list = (ids) => ids.map(modifierInfo).map((m) => `<div class="comp-relic"><span class="rr-icon">${m.icon}</span><div><b>${esc(m.name)}</b>${m.rarity ? ` <small class="muted">${m.rarity}</small>` : ''}<br><small>${esc(m.desc)}</small></div></div>`).join('');
  const estilos = Object.keys(MODIFIERS).filter((id) => MODIFIERS[id].kind === 'estilo');
  return `<h3>Reliquias</h3><div class="comp-grid">${list(RELIC_IDS)}</div><h3>Estilos (cartas de poder)</h3><div class="comp-grid">${list(estilos)}</div>`;
}

function itemsHTML() {
  return `<div class="comp-grid">${Object.values(ITEMS).map((it) => `<div class="comp-relic"><span class="rr-icon">${it.icon}</span><div><b>${esc(it.name)}</b> <small class="muted">${it.target === 'enemy' ? 'con objetivo' : ''}</small><br><small>${esc(it.desc)}</small></div></div>`).join('')}</div>`;
}

function levelsHTML() {
  return `<ol class="comp-levels" start="0">${RUN.levels.map((l, i) => `<li><b>Nivel ${i} · ${esc(l.name)}</b>: ${esc(l.desc)}${i ? ' <small class="muted">(acumulativo)</small>' : ''}</li>`).join('')}</ol>
    <p class="muted">Ganar una gira en tu nivel más alto con un luchador desbloquea el siguiente nivel para ese luchador.</p>`;
}

export function showCompendium(layer) {
  const tabs = [
    ...CHARACTER_ORDER.map((id) => ({ id, label: CHARACTERS[id].name })),
    { id: 'rivals', label: 'Rivales' },
    { id: 'relics', label: 'Reliquias' },
    { id: 'items', label: 'Objetos' },
    { id: 'levels', label: 'Niveles' },
  ];
  const render = (tab) => {
    let body;
    if (CHARACTERS[tab]) {
      const ch = CHARACTERS[tab];
      const combo = COMBO_INFO[ch.comboType];
      const cards = cardsOf(tab);
      body = `<p class="comp-intro">🔗 <b>${esc(combo.name)}</b>: ${esc(combo.desc)}</p>
        <p class="muted">${cards.length} cartas (sin contar mejoras). Las de la gira salen según su rareza.</p>
        <div class="pile-grid">${cards.map((d) => cardHTML(d, { extraClass: 'mini' })).join('')}</div>`;
    } else if (tab === 'rivals') body = encountersHTML();
    else if (tab === 'relics') body = relicsHTML();
    else if (tab === 'items') body = itemsHTML();
    else body = levelsHTML();
    layer.innerHTML = `<div class="modal-backdrop"><div class="modal pile-modal compendium">
      <button class="close">✕</button><h2>Compendio</h2>
      <div class="pile-tabs">${tabs.map((t) => `<button class="tab ${t.id === tab ? 'on' : ''}" data-tab="${t.id}">${esc(t.label)}</button>`).join('')}</div>
      <div class="comp-body">${body}</div></div></div>`;
    layer.querySelector('.close').onclick = () => { layer.innerHTML = ''; };
    layer.querySelector('.modal-backdrop').onclick = (ev) => { if (ev.target === ev.currentTarget) layer.innerHTML = ''; };
    layer.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => render(b.dataset.tab); });
  };
  render(CHARACTER_ORDER[0]);
}
