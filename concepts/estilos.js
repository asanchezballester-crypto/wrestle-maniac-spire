// Pruebas de concepto de estilo gráfico: la misma escena con cuatro direcciones artísticas.
// Cada estilo dibuja las figuras a su manera sobre una pose común (mirando a la derecha).
import { CHARACTERS } from '../src/data/characters.js';
import { ENEMIES } from '../src/data/enemies.js';

// ───── Utilidades de color ─────
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const shade = (h, amt) => toHex(hex(h).map((v) => v + amt));
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const muted = (h) => mix(mix(h, '#7a6a5a', 0.45), '#2a2018', 0.1); // paleta apagada (ilustrado)

// ───── Pose común (viewBox 160×250) ─────
function pose(build) {
  const w = build === 'big' ? 8 : build === 'lean' ? -5 : 0;
  return {
    H: [80, 40], SL: [50 - w, 76], SR: [110 + w, 76], EL: [38 - w, 110], FL: [62, 92], ER: [126 + w, 112], FR: [132 + w, 80],
    HL: [68 - w / 2, 150], HR: [92 + w / 2, 150], KL: [60 - w / 2, 188], KR: [102 + w / 2, 188], AL: [56 - w / 2, 226], AR: [108 + w / 2, 226],
    waist: 22 + w * 0.8, arm: 15 + w * 0.6, leg: 18 + w * 0.6,
  };
}
const P = (pt) => pt.join(' ');
const seg = (a, b, w, color, extra = '') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
function torsoPath(p) {
  const [sl, sr] = [p.SL, p.SR];
  return `M${sl[0] - 4} ${sl[1]} Q80 ${sl[1] - 14} ${sr[0] + 4} ${sr[1]} L${80 + p.waist} 140 L${80 - p.waist} 140 Z`;
}
const trunksPath = (p) => `M${80 - p.waist - 2} 136 H${80 + p.waist + 2} L${80 + p.waist + 6} 162 H85 L80 152 L75 162 H${80 - p.waist - 6} Z`;
function hairPath(a, cx, cy, r) {
  switch (a.hairStyle) {
    case 'spiky': return `M${cx - r} ${cy - 2} L${cx - r - 3} ${cy - r - 2} L${cx - r / 2} ${cy - r + 4} L${cx - 4} ${cy - r - 12} L${cx + 3} ${cy - r + 2} L${cx + r / 2 + 2} ${cy - r - 9} L${cx + r / 2 + 4} ${cy - r + 4} L${cx + r + 4} ${cy - r - 2} L${cx + r} ${cy - 2} Q${cx} ${cy - r + 8} ${cx - r} ${cy - 2} Z`;
    case 'mohawk': return `M${cx - 5} ${cy - r + 2} Q${cx} ${cy - r - 26} ${cx + 5} ${cy - r + 2} Z`;
    case 'bald': case 'mask': return '';
    default: return `M${cx - r} ${cy} Q${cx - r} ${cy - r - 3} ${cx} ${cy - r - 2} Q${cx + r + 1} ${cy - r - 3} ${cx + r} ${cy} Q${cx} ${cy - r + 8} ${cx - r} ${cy} Z`;
  }
}
const beardPath = (cx, cy, r) => `M${cx - r + 2} ${cy + 3} Q${cx - r + 4} ${cy + r + 6} ${cx} ${cy + r + 7} Q${cx + r - 4} ${cy + r + 6} ${cx + r - 2} ${cy + 3} Q${cx} ${cy + 12} ${cx - r + 2} ${cy + 3} Z`;
let uid = 0;

// ───── 1. Póster de lucha: tinta gruesa, trama de puntos, paleta impresa ─────
function figComic(a, build) {
  const p = pose(build);
  const id = `cm${++uid}`;
  const INK = '#151012';
  const skin = a.skin;
  const dots = `url(#${id}d)`;
  const limb = (x, y, w, col) => `${seg(x, y, w + 9, INK)}${seg(x, y, w, col)}${seg([x[0] + w * 0.25, x[1]], [y[0] + w * 0.25, y[1]], w * 0.45, dots)}`;
  const [hx, hy] = p.H;
  return `<svg viewBox="0 0 160 250" class="fig" aria-hidden="true">
    <defs><pattern id="${id}d" width="4.5" height="4.5" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.2" r="1.25" fill="${INK}" opacity=".7"/></pattern></defs>
    <ellipse cx="82" cy="238" rx="52" ry="7" fill="${dots}"/>
    ${a.cape ? `<path d="M${p.SL[0]} ${p.SL[1]} L${p.SL[0] - 22} 228 L${p.SR[0] + 18} 228 L${p.SR[0]} ${p.SR[1]} Z" fill="${a.cape}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M84 ${p.SR[1]} L${p.SR[0] + 18} 228 H96 Z" fill="${dots}"/>` : ''}
    ${limb(p.HL, p.KL, p.leg, skin)}${limb(p.KL, p.AL, p.leg - 2, skin)}${limb(p.HR, p.KR, p.leg, skin)}${limb(p.KR, p.AR, p.leg - 2, skin)}
    ${[p.AL, p.AR].map(([x, y]) => `<path d="M${x - 12} ${y - 8} H${x + 10} L${x + 15} ${y + 10} H${x - 13} Z" fill="${a.boots}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`).join('')}
    <path d="${trunksPath(p)}" fill="${a.trunks}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M82 138 H${80 + p.waist + 2} L${80 + p.waist + 6} 162 H85 Z" fill="${dots}"/>
    ${limb(p.SL, p.EL, p.arm, shade(skin, -25))}${limb(p.EL, p.FL, p.arm - 1, shade(skin, -25))}
    <circle cx="${p.FL[0]}" cy="${p.FL[1]}" r="${p.arm * 0.72}" fill="${shade(skin, -25)}" stroke="${INK}" stroke-width="4.5"/>
    <path d="${torsoPath(p)}" fill="${skin}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 ${p.SR[1] - 8} Q${p.SR[0] + 2} ${p.SR[1]} ${p.SR[0] + 4} ${p.SR[1]} L${80 + p.waist} 140 H90 Q96 104 86 ${p.SR[1] - 8} Z" fill="${dots}"/>
    <path d="M64 96 Q72 104 79 96 M96 96 Q88 104 81 96 M80 106 V132 M72 118 H88" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="${80 - p.waist - 3}" y="132" width="${p.waist * 2 + 6}" height="7" fill="${a.accent}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="72" y="52" width="16" height="16" fill="${shade(skin, -25)}" stroke="${INK}" stroke-width="4"/>
    <circle cx="${hx}" cy="${hy}" r="21" fill="${a.hairStyle === 'mask' ? a.mask : skin}" stroke="${INK}" stroke-width="5"/>
    <path d="M${hx + 5} ${hy - 19} Q${hx + 22} ${hy - 8} ${hx + 18} ${hy + 10} Q${hx + 10} ${hy + 20} ${hx + 4} ${hy + 20} Q${hx + 14} ${hy} ${hx + 5} ${hy - 19} Z" fill="${dots}"/>
    ${a.hairStyle === 'mask'
      ? `<path d="M${hx - 16} ${hy - 3} Q${hx - 8} ${hy - 12} ${hx - 2} ${hy - 2} Q${hx - 8} ${hy + 2} ${hx - 16} ${hy - 3} Z M${hx + 16} ${hy - 3} Q${hx + 8} ${hy - 12} ${hx + 2} ${hy - 2} Q${hx + 8} ${hy + 2} ${hx + 16} ${hy - 3} Z" fill="${a.maskAccent}" stroke="${INK}" stroke-width="2.5"/>`
      : `${hairPath(a, hx, hy, 21) ? `<path d="${hairPath(a, hx, hy, 21)}" fill="${a.hair}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : ''}
         ${a.beard ? `<path d="${beardPath(hx, hy, 21)}" fill="${a.hair}" stroke="${INK}" stroke-width="3.5"/>` : ''}
         <path d="M${hx - 13} ${hy - 7} L${hx - 3} ${hy - 3} M${hx + 13} ${hy - 7} L${hx + 3} ${hy - 3}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
         <path d="M${hx - 9} ${hy - 1} h4 M${hx + 5} ${hy - 1} h4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
         <path d="M${hx - 7} ${hy + 10} Q${hx} ${hy + 6} ${hx + 7} ${hy + 10}" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`}
    ${limb(p.SR, p.ER, p.arm, skin)}${limb(p.ER, p.FR, p.arm - 1, skin)}
    <circle cx="${p.FR[0]}" cy="${p.FR[1]}" r="${p.arm * 0.8}" fill="${skin}" stroke="${INK}" stroke-width="4.5"/>
    <rect x="${p.FR[0] - p.arm * 0.7}" y="${p.FR[1] + p.arm * 0.55}" width="${p.arm * 1.4}" height="6" fill="${a.accent}" stroke="${INK}" stroke-width="3"/>
  </svg>`;
}

// ───── 2. Retransmisión de TV: silueta a contraluz con bordes de neón ─────
function figTV(a, build, rimA = '#3ce6ff', rimB = '#ff2bd6') {
  const p = pose(build);
  const id = `tv${++uid}`;
  const body = '#0b0d18';
  const parts = (col, w, dx = 0) => {
    const L = (x, y, ww) => seg([x[0] + dx, x[1]], [y[0] + dx, y[1]], ww + w, col);
    return `${L(p.HL, p.KL, p.leg)}${L(p.KL, p.AL, p.leg - 2)}${L(p.HR, p.KR, p.leg)}${L(p.KR, p.AR, p.leg - 2)}
      ${L(p.SL, p.EL, p.arm)}${L(p.EL, p.FL, p.arm)}${L(p.SR, p.ER, p.arm)}${L(p.ER, p.FR, p.arm)}
      <path d="${torsoPath(p)}" transform="translate(${dx} 0)" fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>
      <circle cx="${p.H[0] + dx}" cy="${p.H[1]}" r="${21 + w / 2}" fill="${col}"/>
      ${a.cape ? `<path d="M${p.SL[0] + dx} ${p.SL[1]} L${p.SL[0] - 22 + dx} 228 L${p.SR[0] + 18 + dx} 228 L${p.SR[0] + dx} ${p.SR[1]} Z" fill="${col}" stroke="${col}" stroke-width="${w}"/>` : ''}
      ${hairPath(a, p.H[0] + dx, p.H[1], 21) ? `<path d="${hairPath(a, p.H[0] + dx, p.H[1], 21)}" fill="${col}" stroke="${col}" stroke-width="${w}"/>` : ''}
      ${[p.FL, p.FR].map(([x, y]) => `<circle cx="${x + dx}" cy="${y}" r="${p.arm * 0.8 + w / 2}" fill="${col}"/>`).join('')}`;
  };
  return `<svg viewBox="0 0 160 250" class="fig" aria-hidden="true">
    <defs><filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <ellipse cx="82" cy="236" rx="56" ry="8" fill="${rimA}" opacity=".25" filter="url(#${id}g)"/>
    <g filter="url(#${id}g)" opacity=".85">${parts(rimA, 4, -3)}${parts(rimB, 4, 3)}</g>
    ${parts(rimA, 3, -1.5)}${parts(rimB, 3, 1.5)}${parts(body, 0)}
    <path d="${trunksPath(p)}" fill="${shade(a.trunks, -40)}" stroke="${a.trunks}" stroke-width="2"/>
    <rect x="${80 - p.waist - 3}" y="132" width="${p.waist * 2 + 6}" height="6" fill="${a.accent}" opacity=".9"/>
    <path d="M${p.H[0] - 11} ${p.H[1] - 2} h7 M${p.H[0] + 4} ${p.H[1] - 2} h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M${p.H[0] - 11} ${p.H[1] - 2} h7 M${p.H[0] + 4} ${p.H[1] - 2} h7" stroke="${rimA}" stroke-width="6" stroke-linecap="round" opacity=".5" filter="url(#${id}g)"/>
  </svg>`;
}

// ───── 3. Ilustrado oscuro: colores apagados, sombreado pintado, tinta irregular ─────
function figDark(a, build) {
  const p = pose(build);
  const id = `dk${++uid}`;
  const INK = '#1d1510';
  const skin = muted(a.skin), trunks = muted(a.trunks), boots = muted(a.boots), acc = muted(a.accent), hair = muted(a.hair);
  const grad = (n, c) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, 28)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -55)}"/></linearGradient>`;
  const limb = (x, y, w, c) => `${seg(x, y, w + 4, INK)}${seg(x, y, w, c)}`;
  const [hx, hy] = p.H;
  return `<svg viewBox="0 0 160 250" class="fig" aria-hidden="true">
    <defs>${grad('s', skin)}${grad('t', trunks)}${grad('c', a.cape ? muted(a.cape) : '#000')}${grad('m', a.mask ? muted(a.mask) : skin)}
      <filter id="${id}r"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${uid}"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
      <radialGradient id="${id}sh"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="82" cy="236" rx="60" ry="11" fill="url(#${id}sh)"/>
    <g filter="url(#${id}r)">
      ${a.cape ? `<path d="M${p.SL[0]} ${p.SL[1]} L${p.SL[0] - 24} 230 L${p.SR[0] + 20} 230 L${p.SR[0]} ${p.SR[1]} Z" fill="url(#${id}c)" stroke="${INK}" stroke-width="2.5"/>` : ''}
      ${limb(p.HL, p.KL, p.leg, `url(#${id}s)`)}${limb(p.KL, p.AL, p.leg - 2, `url(#${id}s)`)}${limb(p.HR, p.KR, p.leg, `url(#${id}s)`)}${limb(p.KR, p.AR, p.leg - 2, `url(#${id}s)`)}
      ${[p.AL, p.AR].map(([x, y]) => `<path d="M${x - 11} ${y - 9} H${x + 9} L${x + 14} ${y + 10} H${x - 12} Z" fill="${boots}" stroke="${INK}" stroke-width="2.5"/>`).join('')}
      <path d="${trunksPath(p)}" fill="url(#${id}t)" stroke="${INK}" stroke-width="2.5"/>
      ${limb(p.SL, p.EL, p.arm, shade(skin, -30))}${limb(p.EL, p.FL, p.arm - 1, shade(skin, -30))}
      <circle cx="${p.FL[0]}" cy="${p.FL[1]}" r="${p.arm * 0.72}" fill="${shade(skin, -30)}" stroke="${INK}" stroke-width="2.5"/>
      <path d="${torsoPath(p)}" fill="url(#${id}s)" stroke="${INK}" stroke-width="2.5"/>
      <path d="M64 96 Q72 103 79 96 M96 96 Q88 103 81 96 M80 106 V130" stroke="${shade(skin, -60)}" stroke-width="1.8" fill="none" opacity=".8"/>
      <rect x="${80 - p.waist - 2}" y="133" width="${p.waist * 2 + 4}" height="6" fill="${acc}" stroke="${INK}" stroke-width="2"/>
      <rect x="73" y="52" width="14" height="16" fill="${shade(skin, -30)}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="${hx}" cy="${hy}" rx="19" ry="21" fill="url(#${id}${a.hairStyle === 'mask' ? 'm' : 's'})" stroke="${INK}" stroke-width="2.5"/>
      ${a.hairStyle === 'mask'
        ? `<path d="M${hx - 14} ${hy - 3} Q${hx - 7} ${hy - 10} ${hx - 2} ${hy - 2} Q${hx - 7} ${hy + 1} ${hx - 14} ${hy - 3} Z M${hx + 14} ${hy - 3} Q${hx + 7} ${hy - 10} ${hx + 2} ${hy - 2} Q${hx + 7} ${hy + 1} ${hx + 14} ${hy - 3} Z" fill="${muted(a.maskAccent)}" stroke="${INK}" stroke-width="1.5"/>`
        : `${hairPath(a, hx, hy, 19) ? `<path d="${hairPath(a, hx, hy, 19)}" fill="${hair}" stroke="${INK}" stroke-width="2"/>` : ''}
           ${a.beard ? `<path d="${beardPath(hx, hy, 19)}" fill="${hair}" stroke="${INK}" stroke-width="2"/>` : ''}
           <path d="M${hx - 11} ${hy - 6} L${hx - 3} ${hy - 3} M${hx + 11} ${hy - 6} L${hx + 3} ${hy - 3}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
           <circle cx="${hx - 7}" cy="${hy}" r="1.6" fill="${INK}"/><circle cx="${hx + 7}" cy="${hy}" r="1.6" fill="${INK}"/>
           <path d="M${hx - 5} ${hy + 10} Q${hx} ${hy + 8} ${hx + 5} ${hy + 10}" stroke="${INK}" stroke-width="2" fill="none"/>`}
      ${limb(p.SR, p.ER, p.arm, `url(#${id}s)`)}${limb(p.ER, p.FR, p.arm - 1, `url(#${id}s)`)}
      <circle cx="${p.FR[0]}" cy="${p.FR[1]}" r="${p.arm * 0.8}" fill="url(#${id}s)" stroke="${INK}" stroke-width="2.5"/>
    </g>
  </svg>`;
}

// ───── 4. Minimalista: geometría plana, dos tonos, sin contornos ─────
function figMini(a, build) {
  const p = pose(build);
  const skin = a.skin, skinD = shade(a.skin, -35);
  const cap = (x, y, w, c) => seg(x, y, w * 0.8, c);
  const [hx, hy] = p.H;
  return `<svg viewBox="0 0 160 250" class="fig" aria-hidden="true">
    <rect x="34" y="234" width="96" height="4" rx="2" fill="currentColor" opacity=".15"/>
    ${a.cape ? `<path d="M${p.SL[0]} ${p.SL[1]} L${p.SL[0] - 18} 226 H${p.SR[0] + 14} L${p.SR[0]} ${p.SR[1]} Z" fill="${a.cape}" opacity=".85"/>` : ''}
    ${cap(p.HL, p.KL, p.leg, skinD)}${cap(p.KL, p.AL, p.leg, skinD)}${cap(p.HR, p.KR, p.leg, skin)}${cap(p.KR, p.AR, p.leg, skin)}
    ${[p.AL, p.AR].map(([x, y], i) => `<rect x="${x - 9}" y="${y - 6}" width="20" height="13" rx="4" fill="${i ? a.boots : shade(a.boots, -30)}"/>`).join('')}
    ${cap(p.SL, p.EL, p.arm, skinD)}${cap(p.EL, p.FL, p.arm, skinD)}<circle cx="${p.FL[0]}" cy="${p.FL[1]}" r="${p.arm * 0.6}" fill="${skinD}"/>
    <path d="${torsoPath(p)}" fill="${skin}"/>
    <path d="M80 ${p.SR[1] - 10} Q${p.SR[0]} ${p.SR[1] - 4} ${p.SR[0] + 4} ${p.SR[1]} L${80 + p.waist} 140 H80 Z" fill="${skinD}" opacity=".45"/>
    <path d="${trunksPath(p)}" fill="${a.trunks}"/>
    <rect x="${80 - p.waist - 2}" y="133" width="${p.waist * 2 + 4}" height="5" fill="${a.accent}"/>
    <rect x="74" y="54" width="12" height="14" fill="${skinD}"/>
    <circle cx="${hx}" cy="${hy}" r="19" fill="${a.hairStyle === 'mask' ? a.mask : skin}"/>
    ${hairPath(a, hx, hy, 19) ? `<path d="${hairPath(a, hx, hy, 19)}" fill="${a.hair}"/>` : ''}
    <rect x="${hx - 12}" y="${hy - 4}" width="24" height="5" rx="2.5" fill="${a.hairStyle === 'mask' ? a.maskAccent : '#1b1b25'}"/>
    ${cap(p.SR, p.ER, p.arm, skin)}${cap(p.ER, p.FR, p.arm, skin)}<circle cx="${p.FR[0]}" cy="${p.FR[1]}" r="${p.arm * 0.65}" fill="${skin}"/>
  </svg>`;
}

// ───── Escena de ejemplo (misma para todos) ─────
const kid = CHARACTERS.kid_maniac.art;
const brutus = ENEMIES.brutus.art;
const CARDS = [
  { name: 'Jab', type: 'Golpe', cost: 1, text: '<b class="k-stun">1 STUN</b>. <b class="k-heat">+5 Heat</b>.', icon: '👊', cls: 'golpe' },
  { name: 'Superkick', type: 'Remate', cost: 2, text: '<b class="k-stun">2 STUN +1 por Cadena</b>. Consume la Cadena.', icon: '🥾', cls: 'remate' },
  { name: 'Hook the Leg', type: 'Cobertura', cost: 1, req: 40, text: '<b class="k-pin">COBERTURA</b>: 3 cartas de su resistencia; sin escape, ¡eliminado!', icon: '🦵', cls: 'pin' },
];

const STYLES = [
  { id: 'comic', n: 1, title: 'Póster de lucha 80-90', desc: 'Cómic impreso: tinta gruesa, trama de puntos, papel crema y paleta de imprenta. Animaciones con viñetas y onomatopeyas.',
    fig: figComic, extra: '<div class="pow">¡POW!</div>' },
  { id: 'tv', n: 2, title: 'Retransmisión de TV', desc: 'Gráficos de un show moderno: siluetas a contraluz con neón, rótulos con cortes en diagonal, humo y focos. Animaciones de barrido.',
    fig: figTV, extra: '<div class="live">● EN DIRECTO</div>' },
  { id: 'dark', n: 3, title: 'Ilustrado oscuro', desc: 'Más cerca de Slay the Spire: ilustración pintada con colores apagados, tinta irregular, marcos de bronce y cuero. Animaciones con peso.',
    fig: figDark, extra: '' },
  { id: 'mini', n: 4, title: 'Minimalista moderno', desc: 'Formas planas y geométricas, mucho espacio, tipografía limpia y un solo color de acento. Animaciones suaves y precisas.',
    fig: figMini, extra: '' },
];

function scene(s) {
  const card = (c, i) => `<div class="card ${c.cls}" style="--i:${i}">
      <div class="c-cost">${c.cost}</div>${c.req ? `<div class="c-req">🔥${c.req}</div>` : ''}
      <div class="c-name">${c.name}</div><div class="c-art">${c.icon}</div><div class="c-type">${c.type}</div><div class="c-text">${c.text}</div></div>`;
  return `<section class="concept c-${s.id}" data-style="${s.id}">
    <div class="c-label"><b>${s.n} · ${s.title}</b><span>${s.desc}</span></div>
    <div class="scene">
      <div class="bg"></div>
      <header class="top"><div class="logo">WRESTLE MANIAC</div><div class="turn">Turno 3</div>${s.extra}</header>
      <div class="ring"></div>
      <div class="you"><div class="fig-wrap">${s.fig(kid, 'normal')}</div>
        <div class="panel"><div class="p-name">Kid Maniac</div>
          <div class="bar heat"><i style="width:45%"></i><span>HEAT</span><b>45</b><em style="left:40%"></em></div>
          <div class="chips"><span>💫 3 STUN</span><span>🛟 62%</span><span class="cb">🔥 Remontada <i class="on"></i><i class="on"></i><i></i></span></div>
        </div></div>
      <div class="foe"><div class="intent"><span>💥</span><div><b>Gorilla Press</b><small>💫 4 · +20 Momentum</small></div></div>
        <div class="fig-wrap flip">${s.fig(brutus, 'big', '#ff8a1f', '#3ce6ff')}</div>
        <div class="panel"><div class="p-name">Brutus Malone</div>
          <div class="bar mom"><i style="width:70%"></i><span>MOMENTUM</span><b>70/100</b></div>
          <div class="chips"><span>🛟 3</span><span>💫 4</span><span class="chance">Cubrir 38%</span></div>
        </div></div>
      <footer class="hud"><div class="energy"><b>2</b><small>/3</small></div><div class="hand">${CARDS.map(card).join('')}</div><button class="end">Terminar turno</button></footer>
    </div>
  </section>`;
}

const host = document.getElementById('concepts');
host.innerHTML = STYLES.map(scene).join('');
document.querySelectorAll('.picker button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.picker button').forEach((x) => x.classList.toggle('on', x === b));
  const show = b.dataset.show;
  document.querySelectorAll('.concept').forEach((c) => { c.hidden = show !== 'all' && c.dataset.style !== show; });
  document.body.classList.toggle('single', show !== 'all');
}));
