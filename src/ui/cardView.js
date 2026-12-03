// Representación visual de una carta.
import { TYPE_INFO } from '../data/cards.js';
import { describeCard } from '../data/describe.js';

const RARITY_LABEL = { starter: 'Básica', common: 'Común', uncommon: 'Poco común', rare: 'Rara', status: '' };

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function highlight(line) {
  return esc(line)
    .replace(/(\+?\d+ Heat( \+\d+ por Cadena)?)/g, '<b class="kw-heat">$1</b>')
    .replace(/(\d+ STUN( \+\d+ por Cadena)?( por Cadena)?|STUN)/g, '<b class="kw-stun">$1</b>')
    .replace(/(COBERTURA|ESCAPE|Agota \d+ escape)/g, '<b class="kw-pin">$1</b>')
    .replace(/(Cadena \d\+|Remate|Golpe ×\d|Fluida|Presa \d\+|\+\d+ Presa|Slam|Altura \d\+?|\+\d+ Altura|Aéreo|[+-]\d+ Sospecha|Sospecha)/g, '<b class="kw-chain">$1</b>')
    .replace(/(Al rebote|Momentum|\+?\d* ?Remontada|Vender el golpe)/g, '<b class="kw-status">$1</b>')
    .replace(/(Guardia \d+)/g, '<b class="kw-def">$1</b>');
}

/** opts: { uid, playable, reason, req, extraClass, chain } */
export function cardHTML(def, opts = {}) {
  const { uid = '', playable = true, reason = '', req = def.heatReq, extraClass = '' } = opts;
  const info = TYPE_INFO[def.type] ?? { label: def.type, color: '#888' };
  const lines = describeCard(def);
  const classes = ['card', `type-${def.type}`, `rarity-${def.rarity}`, playable ? '' : 'disabled', def.escape ? 'is-escape' : '', def.upgraded ? 'upgraded' : '', extraClass].join(' ');
  return `<div class="${classes}" data-uid="${uid}" data-id="${def.id}" style="--cat:${info.color};--cat2:${info.color}" ${reason ? `data-reason="${esc(reason)}"` : ''}>
    <div class="card-inner">
      <div class="card-cost">${def.unplayable ? '–' : def.cost}</div>
      ${req ? `<div class="card-req" title="Heat necesario antes de jugarla">🔥${req}</div>` : ''}
      <div class="card-name">${esc(def.name)}</div>
      <div class="card-art"><span>${def.art ?? '❔'}</span>${def.escape ? '<em class="escape-ribbon">ESCAPE</em>' : ''}${def.golpes ? `<em class="golpe-badge" title="Golpes: suman Cadena">×${def.golpes}</em>` : ''}</div>
      <div class="card-type">${info.label}${RARITY_LABEL[def.rarity] ? ` <i>${RARITY_LABEL[def.rarity]}</i>` : ''}</div>
      <div class="card-text">${lines.map((l) => `<p>${highlight(l)}</p>`).join('')}</div>
    </div>
  </div>`;
}

export function cardBackHTML() {
  return '<div class="card card-back"><div class="card-inner"><span>WM</span></div></div>';
}
