// Prueba de concepto refinada: estilo «póster de lucha 80-90» con una pose propia por arquetipo.
// La figura se construye a partir de articulaciones (pose) y cada pieza se entinta, colorea y sombrea
// con trama de puntos en el lado contrario a la luz (arriba a la izquierda).
import { CHARACTERS, CHARACTER_ORDER } from '../src/data/characters.js';
import { ENEMIES } from '../src/data/enemies.js';

const INK = '#151012';
const OUT = 4.5;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const shade = (h, amt) => toHex(hex(h).map((v) => v + amt));
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

// ───── Poses (mirando a la derecha; viewBox 160×250, suelo en y≈232). L = brazo/pierna del fondo ─────
// hands: tipo de mano izquierda/derecha · face: expresión · tilt: inclinación de la cabeza
export const POSES = {
  // Guardia de boxeador: puño adelantado, el otro en la barbilla, piernas escalonadas.
  guard: { H: [88, 44], SL: [62, 80], SR: [112, 76], EL: [66, 116], WL: [92, 80], ER: [132, 100], WR: [152, 78],
    HL: [72, 150], HR: [96, 148], KL: [54, 190], AL: [38, 228], KR: [114, 186], AR: [124, 228], hands: ['fist', 'fist'], face: 'grit', tilt: 4, farFront: true },
  // Doble bíceps: brazos arriba, piernas abiertas.
  flex: { H: [80, 46], SL: [48, 80], SR: [112, 80], EL: [22, 82], WL: [30, 46], ER: [138, 82], WR: [130, 46],
    HL: [68, 152], HR: [92, 152], KL: [52, 192], AL: [42, 228], KR: [108, 192], AR: [118, 228], hands: ['fist', 'fist'], face: 'grin', tilt: 0 },
  // Agachado para saltar: rodillas flexionadas, un brazo señala al cielo.
  crouch: { H: [90, 70], SL: [64, 100], SR: [112, 98], EL: [40, 122], WL: [24, 144], ER: [130, 72], WR: [142, 42],
    HL: [74, 162], HR: [96, 160], KL: [50, 186], AL: [58, 228], KR: [124, 180], AR: [114, 228], hands: ['open', 'point'], face: 'focus', tilt: 8 },
  // Chulería de heel: brazos cruzados sobre el pecho, echado hacia atrás, media sonrisa.
  arrogant: { H: [76, 40], SL: [50, 76], SR: [104, 74], EL: [58, 112], WL: [100, 100], ER: [104, 114], WR: [62, 96],
    HL: [68, 152], HR: [92, 150], KL: [72, 192], AL: [64, 228], KR: [100, 190], AR: [110, 228], hands: ['fist', 'fist'], face: 'smirk', tilt: -8, farFront: true },
  // Posición de lucha olímpica: encorvado, manos abiertas para agarrar.
  ready: { H: [90, 52], SL: [62, 86], SR: [114, 84], EL: [70, 118], WL: [102, 110], ER: [136, 112], WR: [154, 100],
    HL: [70, 154], HR: [94, 152], KL: [54, 190], AL: [44, 228], KR: [114, 188], AR: [122, 228], hands: ['open', 'open'], face: 'focus', tilt: 10, farFront: true },
  // Matón: piernas abiertas, puños cerrados abajo, rugiendo.
  brawl: { H: [90, 50], SL: [56, 84], SR: [114, 82], EL: [38, 120], WL: [46, 150], ER: [138, 118], WR: [130, 150],
    HL: [70, 154], HR: [96, 152], KL: [48, 192], AL: [36, 228], KR: [114, 192], AR: [126, 228], hands: ['fist', 'fist'], face: 'roar', tilt: 6 },
};
const BY_STYLE = { STRIKER: 'guard', POWERHOUSE: 'flex', 'HIGH FLYER': 'crouch', HEEL: 'arrogant' };
const BY_ARCHETYPE = {
  POWERHOUSE: 'flex', MONSTRUO: 'flex', RESISTENCIA: 'flex', 'HIGH FLYER': 'crouch', 'TRÍO': 'crouch', SIGILO: 'crouch',
  'TÉCNICO': 'ready', 'TÉCNICA': 'ready', MILITAR: 'ready', HEEL: 'arrogant', 'CAMPEÓN': 'arrogant',
  HARDCORE: 'brawl', BRAWLER: 'brawl', 'TAG TEAM': 'brawl',
};
export const poseFor = (who) => POSES[BY_STYLE[who.style] ?? BY_ARCHETYPE[who.archetype] ?? 'guard'];

/** Ajusta la pose a la complexión: hombros, caderas y grosores. */
function build(pose, b) {
  const k = b === 'big' ? 1 : b === 'lean' ? -1 : 0;
  const p = JSON.parse(JSON.stringify(pose));
  const out = (pt, dx) => [pt[0] + dx, pt[1]];
  p.SL = out(p.SL, -6 * k); p.SR = out(p.SR, 6 * k); p.HL = out(p.HL, -3 * k); p.HR = out(p.HR, 3 * k);
  p.arm = 15 + 4 * k; p.leg = 18 + 4 * k; p.fist = 10.5 + 2 * k;
  return p;
}

// ───── Piezas: tinta + color + sombra de trama + brillo ─────
let uid = 0;
function shapeSVG(s, fill, extra = 0, dx = 0, dy = 0) {
  const t = dx || dy ? ` transform="translate(${dx} ${dy})"` : '';
  switch (s.k) {
    case 'line': return `<line x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.b[0]}" y2="${s.b[1]}" stroke="${fill}" stroke-width="${s.w + extra * 2}" stroke-linecap="round"${t}/>`;
    case 'circ': return `<circle cx="${s.c[0]}" cy="${s.c[1]}" r="${s.r + extra}" fill="${fill}"${t}/>`;
    case 'ell': return `<ellipse cx="${s.c[0]}" cy="${s.c[1]}" rx="${s.rx + extra}" ry="${s.ry + extra}" fill="${fill}"${s.rot ? ` transform="translate(${dx} ${dy}) rotate(${s.rot} ${s.c[0]} ${s.c[1]})"` : t}/>`;
    case 'path': return `<path d="${s.d}" fill="${fill}" stroke="${fill}" stroke-width="${extra * 2}" stroke-linejoin="round"${t}/>`;
    default: return '';
  }
}
/** Una pieza del cuerpo. `shadow`: grosor de la sombra (desplazamiento hacia la luz). */
function piece(shapes, color, { shadow = 6, light = true, outline = OUT, dark = 0 } = {}) {
  const id = `pc${++uid}`;
  const col = dark ? shade(color, dark) : color;
  const ink = outline ? shapes.map((s) => shapeSVG(s, INK, outline)).join('') : '';
  const fill = shapes.map((s) => shapeSVG(s, col)).join('');
  const mask = (off, sign) => `<mask id="${id}${sign}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="240" height="330">
      ${shapes.map((s) => shapeSVG(s, '#fff')).join('')}${shapes.map((s) => shapeSVG(s, '#000', 0, sign * off, sign * off)).join('')}</mask>`;
  const sh = shadow ? `${mask(shadow, -1)}<rect x="-40" y="-40" width="240" height="330" fill="url(#dots)" mask="url(#${id}-1)"/>` : '';
  const hl = light ? `${mask(2.2, 1)}<rect x="-40" y="-40" width="240" height="330" fill="#fff" opacity=".5" mask="url(#${id}1)"/>` : '';
  return `${ink}${fill}${sh}${hl}`;
}

function hairPath(a, cx, cy, r) {
  switch (a.hairStyle) {
    case 'spiky': return `M${cx - r} ${cy - 2} L${cx - r - 4} ${cy - r - 2} L${cx - r / 2} ${cy - r + 4} L${cx - 5} ${cy - r - 13} L${cx + 3} ${cy - r + 2} L${cx + r / 2 + 2} ${cy - r - 10} L${cx + r / 2 + 4} ${cy - r + 4} L${cx + r + 5} ${cy - r - 3} L${cx + r} ${cy - 2} Q${cx} ${cy - r + 8} ${cx - r} ${cy - 2} Z`;
    case 'mohawk': return `M${cx - 6} ${cy - r + 3} Q${cx - 2} ${cy - r - 28} ${cx + 6} ${cy - r + 3} Z`;
    case 'slick': return `M${cx - r} ${cy + 2} Q${cx - r - 2} ${cy - r - 4} ${cx + 2} ${cy - r - 3} Q${cx + r + 4} ${cy - r} ${cx + r} ${cy - 4} Q${cx + 4} ${cy - r + 8} ${cx - r} ${cy + 2} Z`;
    case 'bald': case 'mask': return '';
    default: return `M${cx - r} ${cy} Q${cx - r} ${cy - r - 3} ${cx} ${cy - r - 2} Q${cx + r + 1} ${cy - r - 3} ${cx + r} ${cy} Q${cx} ${cy - r + 8} ${cx - r} ${cy} Z`;
  }
}

function face(a, cx, cy, kind) {
  if (a.hairStyle === 'mask') {
    return `<path d="M${cx - 15} ${cy - 3} Q${cx - 7} ${cy - 13} ${cx - 1} ${cy - 2} Q${cx - 7} ${cy + 3} ${cx - 15} ${cy - 3} Z M${cx + 17} ${cy - 3} Q${cx + 9} ${cy - 13} ${cx + 3} ${cy - 2} Q${cx + 9} ${cy + 3} ${cx + 17} ${cy - 3} Z" fill="${a.maskAccent}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="${cx - 7}" cy="${cy - 3}" r="2" fill="${INK}"/><circle cx="${cx + 10}" cy="${cy - 3}" r="2" fill="${INK}"/>
      <path d="M${cx + 1} ${cy - 21} V${cy - 9}" stroke="${a.maskAccent}" stroke-width="3.5"/>
      ${kind === 'roar' || kind === 'grin' ? `<path d="M${cx - 5} ${cy + 9} Q${cx + 2} ${cy + 15} ${cx + 9} ${cy + 9} Z" fill="${INK}"/>` : `<path d="M${cx - 4} ${cy + 10} H${cx + 8}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`}`;
  }
  const ex = cx + 3; // mira hacia la derecha
  const brows = {
    grit: `M${ex - 15} ${cy - 9} L${ex - 4} ${cy - 4} M${ex + 13} ${cy - 9} L${ex + 3} ${cy - 4}`,
    roar: `M${ex - 15} ${cy - 10} L${ex - 4} ${cy - 3} M${ex + 13} ${cy - 10} L${ex + 3} ${cy - 3}`,
    grin: `M${ex - 14} ${cy - 8} L${ex - 4} ${cy - 6} M${ex + 12} ${cy - 8} L${ex + 3} ${cy - 6}`,
    focus: `M${ex - 14} ${cy - 7} H${ex - 4} M${ex + 3} ${cy - 7} H${ex + 13}`,
    smirk: `M${ex - 14} ${cy - 11} Q${ex - 9} ${cy - 14} ${ex - 4} ${cy - 10} M${ex + 3} ${cy - 6} L${ex + 13} ${cy - 8}`,
  }[kind];
  const mouth = {
    grit: `<rect x="${ex - 7}" y="${cy + 8}" width="14" height="6" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${ex - 2} ${cy + 8} V${cy + 14} M${ex + 3} ${cy + 8} V${cy + 14}" stroke="${INK}" stroke-width="1.5"/>`,
    roar: `<path d="M${ex - 8} ${cy + 7} Q${ex} ${cy + 4} ${ex + 9} ${cy + 7} Q${ex + 7} ${cy + 20} ${ex} ${cy + 20} Q${ex - 7} ${cy + 20} ${ex - 8} ${cy + 7} Z" fill="#5a0d16" stroke="${INK}" stroke-width="2.5"/><path d="M${ex - 6} ${cy + 8} H${ex + 7}" stroke="#fff" stroke-width="2.5"/>`,
    grin: `<path d="M${ex - 8} ${cy + 7} Q${ex} ${cy + 17} ${ex + 9} ${cy + 7} Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`,
    focus: `<path d="M${ex - 5} ${cy + 11} H${ex + 6}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    smirk: `<path d="M${ex - 6} ${cy + 11} Q${ex + 2} ${cy + 13} ${ex + 9} ${cy + 7}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  }[kind];
  return `<path d="${brows}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
    <path d="M${ex - 10} ${cy - 1} h5 M${ex + 5} ${cy - 1} h5" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    ${mouth}
    ${a.scars ? `<path d="M${cx + 6} ${cy - 18} L${cx + 15} ${cy - 5}" stroke="#8a1c1c" stroke-width="2.5"/>` : ''}`;
}

/** Mano según el tipo. Se orienta siguiendo el antebrazo (codo → muñeca). */
function hand(kind, E, W, r, skin, tape) {
  const a = ang(E, W);
  const g = (inner) => `<g transform="rotate(${a} ${W[0]} ${W[1]})">${inner}</g>`;
  const tapeBand = `<rect x="${W[0] - r - 5}" y="${W[1] - r * 0.75}" width="6" height="${r * 1.5}" fill="${tape}" stroke="${INK}" stroke-width="2.5"/>`;
  if (kind === 'open') {
    return g(`${piece([{ k: 'ell', c: W, rx: r * 0.9, ry: r * 0.8 }], skin, { shadow: 3 })}
      ${[-1, 0, 1].map((i) => `<line x1="${W[0] + r * 0.4}" y1="${W[1] + i * r * 0.45}" x2="${W[0] + r * 1.4}" y2="${W[1] + i * r * 0.55}" stroke="${INK}" stroke-width="${r * 0.55 + 4}" stroke-linecap="round"/><line x1="${W[0] + r * 0.4}" y1="${W[1] + i * r * 0.45}" x2="${W[0] + r * 1.4}" y2="${W[1] + i * r * 0.55}" stroke="${skin}" stroke-width="${r * 0.55}" stroke-linecap="round"/>`).join('')}
      ${tapeBand}`);
  }
  const fistShape = [{ k: 'path', d: `M${W[0] - r} ${W[1] - r * 0.8} Q${W[0] - r} ${W[1] - r} ${W[0] - r * 0.4} ${W[1] - r} H${W[0] + r * 0.5} Q${W[0] + r} ${W[1] - r} ${W[0] + r} ${W[1] - r * 0.3} V${W[1] + r * 0.5} Q${W[0] + r} ${W[1] + r} ${W[0] + r * 0.4} ${W[1] + r} H${W[0] - r * 0.4} Q${W[0] - r} ${W[1] + r} ${W[0] - r} ${W[1] + r * 0.6} Z` }];
  const knuckles = `<path d="M${W[0] + r * 0.45} ${W[1] - r * 0.85} V${W[1] + r * 0.85} M${W[0] + r * 0.45} ${W[1] - r * 0.3} H${W[0] + r} M${W[0] + r * 0.45} ${W[1] + r * 0.25} H${W[0] + r}" stroke="${INK}" stroke-width="2" fill="none"/>`;
  const finger = kind === 'point' ? `<line x1="${W[0] + r * 0.6}" y1="${W[1] - r * 0.55}" x2="${W[0] + r * 2.1}" y2="${W[1] - r * 0.7}" stroke="${INK}" stroke-width="${r * 0.6 + 4.5}" stroke-linecap="round"/><line x1="${W[0] + r * 0.6}" y1="${W[1] - r * 0.55}" x2="${W[0] + r * 2.1}" y2="${W[1] - r * 0.7}" stroke="${skin}" stroke-width="${r * 0.6}" stroke-linecap="round"/>` : '';
  return g(`${finger}${piece(fistShape, skin, { shadow: 3.5 })}${knuckles}${tapeBand}`);
}

/** Figura completa en estilo póster. */
export function posterFigure(who) {
  const a = who.art;
  const p = build(poseFor(who), a.build);
  const skin = a.skin, skinFar = shade(a.skin, -32), tape = a.accent;
  const [hx, hy] = p.H;
  const midS = lerp(p.SL, p.SR, 0.5);
  const limb = (S, E, W, w, col, bulge) => piece([
    { k: 'line', a: S, b: E, w }, { k: 'line', a: E, b: W, w: w * 0.88 },
    ...(bulge ? [{ k: 'circ', c: lerp(S, E, 0.45), r: w * 0.62 }] : []),
  ], col, { shadow: w * 0.38 });
  const leg = (H, K, A, col) => piece([{ k: 'line', a: H, b: K, w: p.leg }, { k: 'line', a: K, b: A, w: p.leg * 0.82 }, { k: 'circ', c: lerp(K, A, 0.32), r: p.leg * 0.52 }], col, { shadow: p.leg * 0.36 });
  const kneePad = (K) => piece([{ k: 'path', d: `M${K[0] - p.leg / 2 - 3} ${K[1] - 7} h${p.leg + 6} v13 h-${p.leg + 6} Z` }], tape, { shadow: 3 });
  const boot = (A, col) => `${piece([{ k: 'path', d: `M${A[0] - 11} ${A[1] - 12} H${A[0] + 9} L${A[0] + 11} ${A[1] - 2} Q${A[0] + 20} ${A[1]} ${A[0] + 20} ${A[1] + 6} V${A[1] + 8} H${A[0] - 12} Z` }], col, { shadow: 4 })}
    <path d="M${A[0] - 12} ${A[1] + 4} H${A[0] + 20}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M${A[0] - 5} ${A[1] - 8} h8 M${A[0] - 5} ${A[1] - 4} h8" stroke="#fff" stroke-width="1.6" opacity=".8"/>`;
  const torso = `M${p.SL[0] - 5} ${p.SL[1] + 2} Q${midS[0]} ${Math.min(p.SL[1], p.SR[1]) - 14} ${p.SR[0] + 5} ${p.SR[1] + 2}
    Q${p.SR[0] + 8} ${(p.SR[1] + p.HR[1]) / 2 - 8} ${p.HR[0] + 5} ${p.HR[1] - 12} L${p.HL[0] - 5} ${p.HL[1] - 12} Q${p.SL[0] - 8} ${(p.SL[1] + p.HL[1]) / 2 - 8} ${p.SL[0] - 5} ${p.SL[1] + 2} Z`;
  const midH = lerp(p.HL, p.HR, 0.5);
  const chest = lerp(midS, midH, 0.25), abs = lerp(midS, midH, 0.6);
  const trunks = `M${p.HL[0] - 7} ${p.HL[1] - 14} H${p.HR[0] + 7} L${p.HR[0] + 10} ${p.HR[1] + 10} H${midH[0] + 4} L${midH[0]} ${midH[1] + 2} L${midH[0] - 4} ${p.HL[1] + 10} H${p.HL[0] - 10} Z`;
  const hp = hairPath(a, hx, hy, 20);
  const handL = p.hands[0] === 'hip' ? hand('fist', p.EL, p.WL, p.fist * 0.85, skinFar, tape) : hand(p.hands[0], p.EL, p.WL, p.fist, skinFar, tape);
  return `<svg viewBox="-10 -10 180 260" class="fig poster" aria-hidden="true">
    <defs><pattern id="dots" width="4.2" height="4.2" patternUnits="userSpaceOnUse"><circle cx="2.1" cy="2.1" r="1.25" fill="${INK}" opacity=".72"/></pattern></defs>
    <ellipse cx="${(p.AL[0] + p.AR[0]) / 2 + 4}" cy="238" rx="56" ry="8" fill="url(#dots)"/>
    ${a.cape ? piece([{ k: 'path', d: `M${p.SL[0]} ${p.SL[1]} Q${p.SL[0] - 30} 170 ${p.SL[0] - 26} 232 L${p.SR[0] + 20} 232 Q${p.SR[0] + 14} 160 ${p.SR[0]} ${p.SR[1]} Z` }], a.cape, { shadow: 9 }) : ''}
    ${leg(p.HL, p.KL, p.AL, skinFar)}${kneePad(p.KL)}${boot(p.AL, shade(a.boots, -30))}
    ${p.farFront ? '' : limb(p.SL, p.EL, p.WL, p.arm, skinFar, true) + handL}
    ${leg(p.HR, p.KR, p.AR, skin)}${kneePad(p.KR)}${boot(p.AR, a.boots)}
    ${piece([{ k: 'path', d: trunks }], a.trunks, { shadow: 7 })}
    ${piece([{ k: 'path', d: torso }], skin, { shadow: 8 })}
    <path d="M${chest[0] - 16} ${chest[1] + 2} Q${chest[0] - 8} ${chest[1] + 10} ${chest[0] - 1} ${chest[1] + 2} M${chest[0] + 16} ${chest[1] + 2} Q${chest[0] + 8} ${chest[1] + 10} ${chest[0] + 1} ${chest[1] + 2}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M${abs[0]} ${chest[1] + 12} V${midH[1] - 16} M${abs[0] - 8} ${abs[1] - 6} H${abs[0] + 8} M${abs[0] - 7} ${abs[1] + 4} H${abs[0] + 7}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    ${piece([{ k: 'path', d: `M${p.HL[0] - 7} ${p.HL[1] - 19} H${p.HR[0] + 7} V${p.HR[1] - 12} H${p.HL[0] - 7} Z` }], tape, { shadow: 2 })}
    ${piece([{ k: 'path', d: `M${midH[0] - 6} ${p.HL[1] - 21} h12 v11 h-12 Z` }], '#f2c12e', { shadow: 2 })}
    <g transform="rotate(${p.tilt} ${hx} ${hy + 18})">
      ${piece([{ k: 'path', d: `M${hx - 8} ${hy + 14} h16 v${midS[1] - hy - 12} h-16 Z` }], skinFar, { shadow: 4 })}
      ${piece([{ k: 'ell', c: [hx, hy], rx: 19, ry: 21 }], a.hairStyle === 'mask' ? a.mask : skin, { shadow: 6 })}
      ${hp ? piece([{ k: 'path', d: hp }], a.hair, { shadow: 4, outline: 3.5 }) : ''}
      ${a.beard ? piece([{ k: 'path', d: `M${hx - 17} ${hy + 3} Q${hx - 14} ${hy + 26} ${hx + 2} ${hy + 27} Q${hx + 18} ${hy + 25} ${hx + 19} ${hy + 3} Q${hx + 10} ${hy + 15} ${hx + 2} ${hy + 15} Q${hx - 8} ${hy + 15} ${hx - 17} ${hy + 3} Z` }], a.hair, { shadow: 3, outline: 3 }) : ''}
      ${face(a, hx, hy, p.face)}
    </g>
    ${p.farFront ? limb(p.SL, p.EL, p.WL, p.arm, skinFar, true) + handL : ''}
    ${limb(p.SR, p.ER, p.WR, p.arm, skin, true)}${hand(p.hands[1], p.ER, p.WR, p.fist, skin, tape)}
  </svg>`;
}

// ───── Página ─────
const kid = { ...CHARACTERS.kid_maniac };
const brutus = ENEMIES.brutus;
const CARDS = [
  { name: 'Jab', type: 'Golpe', cost: 1, text: '<b class="k-stun">1 STUN</b>. <b class="k-heat">+5 Heat</b>.', icon: '👊', cls: 'golpe' },
  { name: 'Superkick', type: 'Remate', cost: 2, text: '<b class="k-stun">2 STUN +1 por Cadena</b>. Consume la Cadena.', icon: '🥾', cls: 'remate' },
  { name: 'Hook the Leg', type: 'Cobertura', cost: 1, req: 40, text: '<b class="k-pin">COBERTURA</b>: 3 cartas de su resistencia; sin escape, ¡eliminado!', icon: '🦵', cls: 'pin' },
];
const card = (c, i) => `<div class="card ${c.cls}" style="--i:${i}"><div class="c-cost">${c.cost}</div>${c.req ? `<div class="c-req">🔥${c.req}</div>` : ''}
  <div class="c-name">${c.name}</div><div class="c-art">${c.icon}</div><div class="c-type">${c.type}</div><div class="c-text">${c.text}</div></div>`;

const scene = `<section class="concept c-comic">
  <div class="scene">
    <div class="bg"></div>
    <header class="top"><div class="logo">WRESTLE MANIAC</div><div class="turn">Turno 3</div></header>
    <div class="pow">¡POW!</div>
    <div class="ring"></div>
    <div class="you"><div class="fig-wrap">${posterFigure(kid)}</div>
      <div class="panel"><div class="p-name">Kid Maniac</div>
        <div class="bar heat"><i style="width:45%"></i><span>HEAT</span><b>45</b><em style="left:40%"></em></div>
        <div class="chips"><span>💫 3 STUN</span><span>🛟 62%</span><span class="cb">🔥 Remontada <i class="on"></i><i class="on"></i><i></i></span></div></div></div>
    <div class="foe"><div class="intent"><span>💥</span><div><b>Gorilla Press</b><small>💫 4 · +20 Momentum</small></div></div>
      <div class="fig-wrap flip">${posterFigure(brutus)}</div>
      <div class="panel"><div class="p-name">Brutus Malone</div>
        <div class="bar mom"><i style="width:70%"></i><span>MOMENTUM</span><b>70/100</b></div>
        <div class="chips"><span>🛟 3</span><span>💫 4</span><span class="chance">Cubrir 38%</span></div></div></div>
    <footer class="hud"><div class="energy"><b>2</b><small>/3</small></div><div class="hand">${CARDS.map(card).join('')}</div><button class="end">Terminar turno</button></footer>
  </div></section>`;

const roster = [
  ...CHARACTER_ORDER.map((id) => ({ ...CHARACTERS[id], tag: CHARACTERS[id].style })),
  ...['brutus', 'profesor', 'butcher', 'vile', 'pixel', 'la_parca', 'goliat', 'rex'].map((id) => ({ ...ENEMIES[id], tag: ENEMIES[id].archetype, rival: true })),
];
const rosterHTML = `<section class="roster c-comic">
  <h2>El elenco · una pose por estilo</h2>
  <div class="cards">${roster.map((w, i) => `<div class="cromo ${w.rival ? 'rival' : ''}" style="--r:${(i % 3) - 1}deg">
      <div class="cromo-fig">${posterFigure(w)}</div>
      <div class="cromo-name">${w.name}</div><div class="cromo-tag">${w.tag}</div></div>`).join('')}</div>
</section>`;

document.getElementById('poster').innerHTML = scene + rosterHTML;
