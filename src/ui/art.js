// Ilustraciones provisionales originales generadas en SVG a partir de los datos `art` del luchador.

const INK = '#120d0d';
let idSeq = 0;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function limb(d, color, w) {
  return `<path d="${d}" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}

function hair(a, cx, cy) {
  switch (a.hairStyle) {
    case 'bald': return `<ellipse cx="${cx - 6}" cy="${cy - 10}" rx="6" ry="3" fill="#fff" opacity=".35"/>`;
    case 'spiky': return `<path d="M${cx - 19} ${cy - 2} L${cx - 22} ${cy - 20} L${cx - 10} ${cy - 14} L${cx - 6} ${cy - 30} L${cx + 2} ${cy - 16} L${cx + 12} ${cy - 28} L${cx + 13} ${cy - 13} L${cx + 23} ${cy - 18} L${cx + 19} ${cy - 2} Z" fill="${a.hair}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    case 'mohawk': return `<path d="M${cx - 5} ${cy - 16} Q${cx} ${cy - 44} ${cx + 5} ${cy - 16} Z" fill="${a.hair}" stroke="${INK}" stroke-width="3"/>`;
    case 'slick': return `<path d="M${cx - 19} ${cy} Q${cx - 20} ${cy - 22} ${cx} ${cy - 21} Q${cx + 22} ${cy - 20} ${cx + 19} ${cy} Q${cx + 4} ${cy - 12} ${cx - 19} ${cy} Z" fill="${a.hair}" stroke="${INK}" stroke-width="3"/>
                         <path d="M${cx - 2} ${cy - 8} L${cx + 2} ${cy + 2} L${cx + 6} ${cy - 8}" fill="${a.hair}"/>`;
    case 'short': return `<path d="M${cx - 19} ${cy - 2} Q${cx - 19} ${cy - 22} ${cx} ${cy - 21} Q${cx + 19} ${cy - 22} ${cx + 19} ${cy - 2} Q${cx} ${cy - 14} ${cx - 19} ${cy - 2} Z" fill="${a.hair}" stroke="${INK}" stroke-width="3"/>`;
    default: return '';
  }
}

function face(a, cx, cy) {
  if (a.hairStyle === 'mask') {
    return `<path d="M${cx - 19} ${cy + 2} Q${cx - 20} ${cy - 21} ${cx} ${cy - 21} Q${cx + 20} ${cy - 21} ${cx + 19} ${cy + 2} Q${cx + 16} ${cy + 15} ${cx} ${cy + 17} Q${cx - 16} ${cy + 15} ${cx - 19} ${cy + 2} Z" fill="${a.mask}" stroke="${INK}" stroke-width="3"/>
      <path d="M${cx - 15} ${cy - 3} Q${cx - 8} ${cy - 11} ${cx - 2} ${cy - 2} Q${cx - 8} ${cy + 2} ${cx - 15} ${cy - 3} Z" fill="${a.maskAccent}" stroke="${INK}" stroke-width="2"/>
      <path d="M${cx + 15} ${cy - 3} Q${cx + 8} ${cy - 11} ${cx + 2} ${cy - 2} Q${cx + 8} ${cy + 2} ${cx + 15} ${cy - 3} Z" fill="${a.maskAccent}" stroke="${INK}" stroke-width="2"/>
      <circle cx="${cx - 8}" cy="${cy - 3}" r="2" fill="${INK}"/><circle cx="${cx + 8}" cy="${cy - 3}" r="2" fill="${INK}"/>
      <path d="M${cx} ${cy - 21} L${cx} ${cy - 8}" stroke="${a.maskAccent}" stroke-width="3"/>`;
  }
  return `<path d="M${cx - 11} ${cy - 6} L${cx - 4} ${cy - 4}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M${cx + 11} ${cy - 6} L${cx + 4} ${cy - 4}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx - 7}" cy="${cy - 1}" r="2.2" fill="${INK}"/><circle cx="${cx + 7}" cy="${cy - 1}" r="2.2" fill="${INK}"/>
    <path d="M${cx - 6} ${cy + 9} Q${cx} ${cy + 6} ${cx + 6} ${cy + 9}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${a.beard ? `<path d="M${cx - 15} ${cy + 4} Q${cx - 12} ${cy + 22} ${cx} ${cy + 23} Q${cx + 12} ${cy + 22} ${cx + 15} ${cy + 4} Q${cx} ${cy + 14} ${cx - 15} ${cy + 4} Z" fill="${a.hair}" stroke="${INK}" stroke-width="2.5"/>` : ''}
    ${a.scars ? `<path d="M${cx + 4} ${cy - 16} L${cx + 12} ${cy - 4} M${cx + 6} ${cy - 13} L${cx + 10} ${cy - 15} M${cx + 9} ${cy - 9} L${cx + 13} ${cy - 11}" stroke="#7a1f1f" stroke-width="2"/>` : ''}`;
}

// ───────── Figuras de acción (estilo juguete) ─────────
// Proporciones de muñeco: cabeza grande, torso ancho, puños grandes, articulaciones visibles,
// sombreado plano (cel) con brillos de plástico y peana de exposición.
const TOY_INK = '#17121f';
const OUT = 4; // grosor del contorno

function seg(x1, y1, x2, y2, w, color, shadow) {
  // Segmento de miembro: contorno + color + franja de sombra en un lado.
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${TOY_INK}" stroke-width="${w + OUT * 2}" stroke-linecap="round"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>
    <line x1="${x1 + w * 0.22}" y1="${y1}" x2="${x2 + w * 0.22}" y2="${y2}" stroke="${shadow}" stroke-width="${w * 0.38}" stroke-linecap="round" opacity=".9"/>`;
}
const joint = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${TOY_INK}" stroke-width="3"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#fff" opacity=".45"/>`;

function fist(x, y, r, skin, skinD, tape) {
  return `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" rx="${r * 0.55}" fill="${skin}" stroke="${TOY_INK}" stroke-width="${OUT}"/>
    <path d="M${x - r + 3} ${y + r * 0.25} H${x + r - 3}" stroke="${skinD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x - r * 0.3} ${y - r + 3} V${y + r * 0.15} M${x + r * 0.3} ${y - r + 3} V${y + r * 0.15}" stroke="${skinD}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="${x - r * 0.9}" y="${y + r - 2}" width="${r * 1.8}" height="${r * 0.7}" fill="${tape}" stroke="${TOY_INK}" stroke-width="3"/>
    <circle cx="${x - r * 0.45}" cy="${y - r * 0.45}" r="${r * 0.22}" fill="#fff" opacity=".5"/>`;
}

function toyFace(a, cx, cy) {
  if (a.hairStyle === 'mask') {
    return `<path d="M${cx - 23} ${cy + 2} Q${cx - 24} ${cy - 26} ${cx} ${cy - 26} Q${cx + 24} ${cy - 26} ${cx + 23} ${cy + 2} Q${cx + 20} ${cy + 19} ${cx} ${cy + 21} Q${cx - 20} ${cy + 19} ${cx - 23} ${cy + 2} Z" fill="${a.mask}" stroke="${TOY_INK}" stroke-width="${OUT}"/>
      <path d="M${cx + 4} ${cy - 24} Q${cx + 22} ${cy - 20} ${cx + 22} ${cy + 2} Q${cx + 20} ${cy + 16} ${cx + 6} ${cy + 20} Q${cx + 16} ${cy} ${cx + 4} ${cy - 24} Z" fill="${shade(a.mask, -45)}"/>
      <path d="M${cx - 19} ${cy - 3} Q${cx - 10} ${cy - 14} ${cx - 2} ${cy - 3} Q${cx - 10} ${cy + 3} ${cx - 19} ${cy - 3} Z" fill="${a.maskAccent}" stroke="${TOY_INK}" stroke-width="2.5"/>
      <path d="M${cx + 19} ${cy - 3} Q${cx + 10} ${cy - 14} ${cx + 2} ${cy - 3} Q${cx + 10} ${cy + 3} ${cx + 19} ${cy - 3} Z" fill="${a.maskAccent}" stroke="${TOY_INK}" stroke-width="2.5"/>
      <circle cx="${cx - 9}" cy="${cy - 4}" r="3" fill="#fff" stroke="${TOY_INK}" stroke-width="2"/><circle cx="${cx + 9}" cy="${cy - 4}" r="3" fill="#fff" stroke="${TOY_INK}" stroke-width="2"/>
      <circle cx="${cx - 8}" cy="${cy - 4}" r="1.4" fill="${TOY_INK}"/><circle cx="${cx + 10}" cy="${cy - 4}" r="1.4" fill="${TOY_INK}"/>
      <path d="M${cx} ${cy - 26} V${cy - 9}" stroke="${a.maskAccent}" stroke-width="4"/>
      <path d="M${cx - 7} ${cy + 10} Q${cx} ${cy + 14} ${cx + 7} ${cy + 10}" stroke="${TOY_INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="${cx - 11}" cy="${cy - 17}" rx="6" ry="3" fill="#fff" opacity=".45" transform="rotate(-25 ${cx - 11} ${cy - 17})"/>`;
  }
  return `<path d="M${cx - 15} ${cy - 9} L${cx - 4} ${cy - 5}" stroke="${TOY_INK}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M${cx + 15} ${cy - 9} L${cx + 4} ${cy - 5}" stroke="${TOY_INK}" stroke-width="4.5" stroke-linecap="round"/>
    <ellipse cx="${cx - 9}" cy="${cy}" rx="3.2" ry="3.8" fill="${TOY_INK}"/><ellipse cx="${cx + 9}" cy="${cy}" rx="3.2" ry="3.8" fill="${TOY_INK}"/>
    <circle cx="${cx - 8}" cy="${cy - 1.5}" r="1.1" fill="#fff"/><circle cx="${cx + 10}" cy="${cy - 1.5}" r="1.1" fill="#fff"/>
    <rect x="${cx - 8}" y="${cy + 8}" width="16" height="6" rx="2" fill="#fff" stroke="${TOY_INK}" stroke-width="2.5"/>
    <path d="M${cx - 3} ${cy + 8} V${cy + 14} M${cx + 3} ${cy + 8} V${cy + 14}" stroke="${TOY_INK}" stroke-width="1.5"/>
    ${a.beard ? `<path d="M${cx - 19} ${cy + 3} Q${cx - 16} ${cy + 26} ${cx} ${cy + 27} Q${cx + 16} ${cy + 26} ${cx + 19} ${cy + 3} Q${cx + 10} ${cy + 18} ${cx + 9} ${cy + 15} H${cx - 9} Q${cx - 10} ${cy + 18} ${cx - 19} ${cy + 3} Z" fill="${a.hair}" stroke="${TOY_INK}" stroke-width="3"/>` : ''}
    ${a.scars ? `<path d="M${cx + 6} ${cy - 20} L${cx + 15} ${cy - 6} M${cx + 8} ${cy - 16} L${cx + 13} ${cy - 18} M${cx + 11} ${cy - 11} L${cx + 16} ${cy - 13}" stroke="#7a1f1f" stroke-width="2.5"/>` : ''}`;
}

/** Cabeza de figura (cráneo, sombra, pelo, cara, brillo). */
function toyHead(a, cx, cy) {
  const skinD = shade(a.skin, -45);
  const hairUp = a.hairStyle === 'mask' ? '' : `<g transform="translate(${cx} ${cy}) scale(1.22) translate(${-cx} ${-cy})">${hair(a, cx, cy)}</g>`;
  return `<ellipse cx="${cx}" cy="${cy}" rx="23" ry="25" fill="${a.skin}" stroke="${TOY_INK}" stroke-width="${OUT}"/>
    <path d="M${cx + 6} ${cy - 23} Q${cx + 22} ${cy - 16} ${cx + 21} ${cy + 4} Q${cx + 18} ${cy + 20} ${cx + 4} ${cy + 23} Q${cx + 15} ${cy + 2} ${cx + 6} ${cy - 23} Z" fill="${skinD}"/>
    <ellipse cx="${cx - 23}" cy="${cy + 1}" rx="4" ry="6" fill="${a.skin}" stroke="${TOY_INK}" stroke-width="3"/>
    ${hairUp}${toyFace(a, cx, cy)}
    ${a.hairStyle === 'mask' ? '' : `<ellipse cx="${cx - 10}" cy="${cy - 15}" rx="5" ry="2.6" fill="#fff" opacity=".4" transform="rotate(-25 ${cx - 10} ${cy - 15})"/>`}`;
}

/** Figura de acción completa del luchador, mirando a la derecha, sobre su peana. */
export function wrestlerSVG(a) {
  const big = a.build === 'big', lean = a.build === 'lean';
  const sw = big ? 46 : lean ? 31 : 38;   // media anchura de hombros
  const ww = big ? 30 : lean ? 19 : 24;   // media anchura de cintura
  const armW = big ? 18 : lean ? 12 : 15;
  const legW = big ? 22 : lean ? 16 : 19;
  const fr = big ? 13 : lean ? 10 : 11.5; // radio del puño
  const cx = 80, headY = 42, shY = 80, waistY = 140, hipY = 152, kneeY = 186, bootY = 204;
  const skinD = shade(a.skin, -45);
  const trunksD = shade(a.trunks, -50);
  const bootsD = shade(a.boots, -45);
  const tape = a.accent;
  const legL = [cx - ww + 9, hipY, cx - ww - 3, kneeY, cx - ww - 7, bootY];
  const legR = [cx + ww - 9, hipY, cx + ww + 5, kneeY, cx + ww + 11, bootY];
  const boot = (x, y, w, col, colD) => `<path d="M${x - w / 2 - 3} ${y - 2} H${x + w / 2 + 3} L${x + w / 2 + 7} ${y + 24} H${x - w / 2 - 6} Z" fill="${col}" stroke="${TOY_INK}" stroke-width="${OUT}" stroke-linejoin="round"/>
      <path d="M${x + 2} ${y} H${x + w / 2 + 3} L${x + w / 2 + 7} ${y + 24} H${x + 4} Z" fill="${colD}"/>
      <path d="M${x - w / 2 - 6} ${y + 19} H${x + w / 2 + 7}" stroke="${TOY_INK}" stroke-width="3"/>
      <path d="M${x - 4} ${y + 4} H${x + 4} M${x - 4} ${y + 9} H${x + 4} M${x - 4} ${y + 14} H${x + 4}" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
  const kneePad = (x, y) => `<rect x="${x - legW / 2 - 3}" y="${y - 9}" width="${legW + 6}" height="17" rx="7" fill="${tape}" stroke="${TOY_INK}" stroke-width="3"/><rect x="${x - legW / 2 + 1}" y="${y - 6}" width="${legW * 0.45}" height="4" rx="2" fill="#fff" opacity=".45"/>`;
  return `<svg class="wrestler-svg toy" viewBox="0 0 160 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="80" cy="238" rx="52" ry="9" fill="${TOY_INK}"/>
  <ellipse cx="80" cy="234" rx="50" ry="8" fill="#3a3352" stroke="${TOY_INK}" stroke-width="3"/>
  <ellipse cx="68" cy="232" rx="20" ry="2.6" fill="#fff" opacity=".18"/>
  ${a.cape ? `<path d="M${cx - sw + 6} ${shY - 2} L${cx - sw - 20} 222 Q${cx} 230 ${cx + sw + 16} 222 L${cx + sw - 6} ${shY - 2} Z" fill="${a.cape}" stroke="${TOY_INK}" stroke-width="${OUT}" stroke-linejoin="round"/>
    <path d="M${cx + 6} ${shY} L${cx + sw + 16} 222 Q${cx + 20} 228 ${cx + 10} 226 Z" fill="${shade(a.cape, -45)}"/>` : ''}
  ${seg(legL[0], legL[1], legL[2], legL[3], legW, a.skin, skinD)}${seg(legL[2], legL[3], legL[4], legL[5], legW - 2, a.skin, skinD)}
  ${seg(legR[0], legR[1], legR[2], legR[3], legW, a.skin, skinD)}${seg(legR[2], legR[3], legR[4], legR[5], legW - 2, a.skin, skinD)}
  ${kneePad(legL[2], legL[3])}${kneePad(legR[2], legR[3])}
  ${boot(legL[4], bootY, legW, a.boots, bootsD)}${boot(legR[4], bootY, legW, a.boots, bootsD)}
  <path d="M${cx - ww - 4} ${waistY - 4} H${cx + ww + 4} L${cx + ww + 9} ${hipY + 10} L${cx + 5} ${hipY + 10} L${cx} ${hipY + 1} L${cx - 5} ${hipY + 10} L${cx - ww - 9} ${hipY + 10} Z" fill="${a.trunks}" stroke="${TOY_INK}" stroke-width="${OUT}" stroke-linejoin="round"/>
  <path d="M${cx + 4} ${waistY - 2} H${cx + ww + 4} L${cx + ww + 9} ${hipY + 10} L${cx + 5} ${hipY + 10} Z" fill="${trunksD}"/>
  <path d="M${cx - ww + 2} ${waistY + 4} L${cx - ww - 2} ${hipY + 4}" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
  ${seg(cx - sw + 6, shY + 8, cx - sw - 6, shY + 42, armW, skinD, shade(a.skin, -70))}
  ${seg(cx - sw - 6, shY + 42, cx - sw + 16, shY + 22, armW - 1, skinD, shade(a.skin, -70))}
  ${joint(cx - sw - 6, shY + 42, armW * 0.42, shade(a.skin, -60))}
  ${fist(cx - sw + 18, shY + 18, fr, skinD, shade(a.skin, -70), tape)}
  <rect x="${cx - 10}" y="${shY - 22}" width="20" height="18" fill="${skinD}" stroke="${TOY_INK}" stroke-width="${OUT}"/>
  <path d="M${cx - sw} ${shY} Q${cx} ${shY - 14} ${cx + sw} ${shY} Q${cx + sw + 2} ${shY + 30} ${cx + ww + 4} ${waistY - 4} H${cx - ww - 4} Q${cx - sw - 2} ${shY + 30} ${cx - sw} ${shY} Z" fill="${a.skin}" stroke="${TOY_INK}" stroke-width="${OUT}" stroke-linejoin="round"/>
  <path d="M${cx + 8} ${shY - 8} Q${cx + sw} ${shY - 4} ${cx + sw} ${shY + 2} Q${cx + sw + 1} ${shY + 30} ${cx + ww + 4} ${waistY - 4} H${cx + 10} Q${cx + 18} ${shY + 30} ${cx + 8} ${shY - 8} Z" fill="${skinD}"/>
  <path d="M${cx - sw * 0.62} ${shY + 20} Q${cx - sw * 0.3} ${shY + 30} ${cx - 2} ${shY + 20} M${cx + sw * 0.62} ${shY + 20} Q${cx + sw * 0.3} ${shY + 30} ${cx + 2} ${shY + 20}" stroke="${TOY_INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M${cx} ${shY + 28} V${waistY - 8} M${cx - 9} ${shY + 40} H${cx + 9} M${cx - 8} ${shY + 50} H${cx + 8}" stroke="${shade(a.skin, -60)}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M${cx - sw + 8} ${shY + 6} Q${cx - sw + 4} ${shY + 26} ${cx - ww} ${waistY - 14}" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>
  <rect x="${cx - ww - 5}" y="${waistY - 9}" width="${ww * 2 + 10}" height="10" fill="${tape}" stroke="${TOY_INK}" stroke-width="3"/>
  <rect x="${cx - 7}" y="${waistY - 11}" width="14" height="14" rx="2" fill="#ffd166" stroke="${TOY_INK}" stroke-width="3"/>
  ${joint(cx - sw + 4, shY + 6, armW * 0.62, skinD)}
  ${toyHead(a, cx, headY)}
  ${seg(cx + sw - 6, shY + 8, cx + sw + 12, shY + 44, armW, a.skin, skinD)}
  ${seg(cx + sw + 12, shY + 44, cx + sw + 24, shY + 14, armW - 1, a.skin, skinD)}
  ${joint(cx + sw - 4, shY + 6, armW * 0.62, a.skin)}
  ${joint(cx + sw + 12, shY + 44, armW * 0.42, skinD)}
  ${fist(cx + sw + 25, shY + 6, fr, a.skin, skinD, tape)}
</svg>`;
}

/** Retrato: busto de la figura. */
export function portraitSVG(a) {
  const cx = 40, cy = 36;
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M2 80 Q6 58 40 58 Q74 58 78 80 Z" fill="${a.skin}" stroke="${TOY_INK}" stroke-width="${OUT}"/>
    <path d="M44 58 Q72 60 76 80 H48 Z" fill="${shade(a.skin, -45)}"/>
    <g transform="translate(${cx} ${cy}) scale(.95) translate(${-cx} ${-cy})">${toyHead(a, cx, cy)}</g>
  </svg>`;
}

/** Figura anterior (dibujo plano). Se conserva como referencia. */
export function wrestlerSVGLegacy(a) {
  const id = `g${++idSeq}`;
  const big = a.build === 'big', lean = a.build === 'lean';
  const sw = big ? 44 : lean ? 30 : 36;    // media anchura de hombros
  const ww = big ? 30 : lean ? 19 : 23;    // media anchura de cintura
  const armW = big ? 17 : lean ? 11 : 14;
  const legW = big ? 19 : lean ? 13 : 16;
  const cx = 80, headY = big ? 44 : 40;
  const shY = 70, waistY = 132;
  const skinD = shade(a.skin, -40);
  return `<svg class="wrestler-svg" viewBox="0 0 160 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="${a.skin}"/><stop offset="1" stop-color="${skinD}"/></linearGradient>
    <linearGradient id="${id}t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${shade(a.trunks, 30)}"/><stop offset="1" stop-color="${shade(a.trunks, -30)}"/></linearGradient>
  </defs>
  <ellipse cx="80" cy="238" rx="${sw + 14}" ry="8" fill="#000" opacity=".45"/>
  ${a.cape ? `<path d="M${cx - sw + 4} ${shY} L${cx - sw - 18} 214 L${cx + sw + 14} 214 L${cx + sw - 4} ${shY} Z" fill="${a.cape}" stroke="${INK}" stroke-width="3"/>` : ''}
  ${limb(`M${cx - ww + 8} 150 L${cx - ww - 2} 188 L${cx - ww - 6} 214`, a.skin, legW)}
  ${limb(`M${cx + ww - 8} 150 L${cx + ww + 6} 188 L${cx + ww + 12} 214`, skinD, legW)}
  <rect x="${cx - ww - 17}" y="204" width="${legW + 9}" height="28" rx="5" fill="${a.boots}" stroke="${INK}" stroke-width="3"/>
  <rect x="${cx + ww + 1}" y="204" width="${legW + 9}" height="28" rx="5" fill="${shade(a.boots, -25)}" stroke="${INK}" stroke-width="3"/>
  <path d="M${cx - ww - 2} ${waistY - 4} L${cx + ww + 2} ${waistY - 4} L${cx + ww + 6} 160 L${cx + 4} 160 L${cx} 150 L${cx - 4} 160 L${cx - ww - 6} 160 Z" fill="url(#${id}t)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="${cx - ww - 2}" y="${waistY - 6}" width="${ww * 2 + 4}" height="7" fill="${a.accent}" stroke="${INK}" stroke-width="2"/>
  <path d="M${cx - sw} ${shY} Q${cx} ${shY - 12} ${cx + sw} ${shY} L${cx + ww + 2} ${waistY - 4} L${cx - ww - 2} ${waistY - 4} Z" fill="url(#${id}s)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M${cx - 14} ${shY + 18} Q${cx - 6} ${shY + 26} ${cx - 1} ${shY + 18} M${cx + 14} ${shY + 18} Q${cx + 6} ${shY + 26} ${cx + 1} ${shY + 18} M${cx - 8} ${shY + 40} L${cx + 8} ${shY + 40} M${cx - 7} ${shY + 50} L${cx + 7} ${shY + 50}" stroke="${skinD}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${limb(`M${cx - sw + 4} ${shY + 6} L${cx - sw - 8} ${shY + 44} L${cx - sw + 14} ${shY + 30}`, skinD, armW)}
  <circle cx="${cx - sw + 16}" cy="${shY + 28}" r="${armW * 0.75}" fill="${skinD}" stroke="${INK}" stroke-width="3"/>
  <rect x="${cx - sw - 14}" y="${shY + 30}" width="${armW + 6}" height="8" rx="3" fill="${a.accent}" stroke="${INK}" stroke-width="2" transform="rotate(-60 ${cx - sw - 8} ${shY + 34})"/>
  <rect x="${cx - 9}" y="${shY - 22}" width="18" height="16" fill="${skinD}" stroke="${INK}" stroke-width="3"/>
  <circle cx="${cx}" cy="${headY}" r="20" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>
  ${hair(a, cx, headY)}
  ${face(a, cx, headY)}
  ${limb(`M${cx + sw - 4} ${shY + 6} L${cx + sw + 14} ${shY + 40} L${cx + sw + 26} ${shY + 8}`, a.skin, armW)}
  <circle cx="${cx + sw + 27}" cy="${shY + 4}" r="${armW * 0.8}" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>
  <rect x="${cx + sw + 18}" y="${shY + 16}" width="${armW + 6}" height="8" rx="3" fill="${a.accent}" stroke="${INK}" stroke-width="2" transform="rotate(-70 ${cx + sw + 24} ${shY + 20})"/>
</svg>`;
}

/** Solo la cabeza (retrato anterior). */
export function portraitSVGLegacy(a) {
  const cx = 40, cy = 44;
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="${cx - 10}" y="58" width="20" height="16" fill="${shade(a.skin, -40)}" stroke="${INK}" stroke-width="3"/>
    <path d="M0 80 Q40 62 80 80 Z" fill="${a.trunks}" stroke="${INK}" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="20" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>
    ${hair(a, cx, cy)}${face(a, cx, cy)}
  </svg>`;
}

/** Árbitro como figura de acción: camisa de rayas, cabeza grande y el brazo que cuenta (.ref-arm). */
export function refereeSVG() {
  const K = TOY_INK;
  return `<svg class="ref-svg toy" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><pattern id="refStripes" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f7f4ee"/><rect width="6" height="12" fill="#222"/></pattern></defs>
    <path d="M26 118 Q28 66 66 60 H106 Q132 66 134 118 Z" fill="url(#refStripes)" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M92 62 H106 Q132 66 134 118 H104 Q108 86 92 62 Z" fill="#000" opacity=".22"/>
    <path d="M70 60 L86 74 L102 60" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="76" y="48" width="20" height="14" fill="#c98a55" stroke="${K}" stroke-width="4"/>
    <ellipse cx="86" cy="32" rx="22" ry="24" fill="#f0c08a" stroke="${K}" stroke-width="4"/>
    <path d="M92 10 Q108 16 107 34 Q105 50 92 55 Q101 34 92 10 Z" fill="#c98a55"/>
    <path d="M64 28 Q62 6 86 6 Q110 6 108 28 Q100 16 86 16 Q72 16 64 28 Z" fill="#5b3a1e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M71 26 L80 29 M101 26 L92 29" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="78" cy="34" rx="3" ry="3.6" fill="${K}"/><ellipse cx="94" cy="34" rx="3" ry="3.6" fill="${K}"/>
    <circle cx="79" cy="32.6" r="1" fill="#fff"/><circle cx="95" cy="32.6" r="1" fill="#fff"/>
    <ellipse cx="86" cy="45" rx="5" ry="4" fill="${K}"/>
    <ellipse cx="76" cy="17" rx="6" ry="2.6" fill="#fff" opacity=".35" transform="rotate(-20 76 17)"/>
    <g class="ref-arm">
      <line x1="112" y1="70" x2="140" y2="34" stroke="${K}" stroke-width="22" stroke-linecap="round"/>
      <line x1="112" y1="70" x2="140" y2="34" stroke="url(#refStripes)" stroke-width="14" stroke-linecap="round"/>
      <rect x="131" y="13" width="22" height="22" rx="8" fill="#f0c08a" stroke="${K}" stroke-width="4"/>
      <circle cx="137" cy="19" r="2.6" fill="#fff" opacity=".5"/>
    </g>
  </svg>`;
}

export function refereeSVGLegacy() {
  return `<svg class="ref-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><pattern id="refStripes" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#f5f5f5"/><rect width="5" height="10" fill="#111"/></pattern></defs>
    <path d="M30 110 Q34 60 70 56 L102 56 Q128 60 130 110 Z" fill="url(#refStripes)" stroke="${INK}" stroke-width="3"/>
    <circle cx="86" cy="38" r="18" fill="#f0c08a" stroke="${INK}" stroke-width="3"/>
    <path d="M70 32 Q86 14 102 32" fill="#5b3a1e" stroke="${INK}" stroke-width="3"/>
    <circle cx="80" cy="40" r="2" fill="${INK}"/><circle cx="93" cy="40" r="2" fill="${INK}"/>
    <ellipse cx="86" cy="49" rx="4" ry="3" fill="${INK}"/>
    <g class="ref-arm"><path d="M110 64 L140 30" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M110 64 L140 30" stroke="url(#refStripes)" stroke-width="11" stroke-linecap="round"/><circle cx="142" cy="27" r="9" fill="#f0c08a" stroke="${INK}" stroke-width="3"/></g>
  </svg>`;
}

/** Ring en pseudo-perspectiva. */
export function ringSVG() {
  const ropes = [
    { c: '#e63946', h: 26 }, { c: '#f1faee', h: 50 }, { c: '#457b9d', h: 74 },
  ];
  const BL = [170, 110], BR = [830, 110], FL = [30, 330], FR = [970, 330];
  const rope = (r) => {
    const k = 1.45; // los postes delanteros se ven más altos
    return `<polyline points="${FL[0]},${FL[1] - r.h * k} ${BL[0]},${BL[1] - r.h} ${BR[0]},${BR[1] - r.h} ${FR[0]},${FR[1] - r.h * k}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <polyline points="${FL[0]},${FL[1] - r.h * k} ${BL[0]},${BL[1] - r.h} ${BR[0]},${BR[1] - r.h} ${FR[0]},${FR[1] - r.h * k}" fill="none" stroke="${r.c}" stroke-width="4" stroke-linejoin="round"/>`;
  };
  const post = ([x, y], h, w) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h + 6}" rx="3" fill="#c9ced6" stroke="${INK}" stroke-width="3"/>
      <rect x="${x - w / 2 - 3}" y="${y - h + 12}" width="${w + 6}" height="${h * 0.62}" rx="4" fill="#e63946" stroke="${INK}" stroke-width="2.5"/>`;
  return `<svg class="ring-svg" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3a55"/><stop offset="1" stop-color="#4a6a9a"/></linearGradient>
      <radialGradient id="matGlow" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="apron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151026"/><stop offset="1" stop-color="#08060f"/></linearGradient>
    </defs>
    <polygon points="${BL} ${BR} ${FR} ${FL}" fill="url(#mat)" stroke="${INK}" stroke-width="4"/>
    <polygon points="${BL} ${BR} ${FR} ${FL}" fill="url(#matGlow)"/>
    <ellipse cx="500" cy="220" rx="120" ry="42" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="6"/>
    <text x="500" y="232" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="44" fill="#fff" fill-opacity=".10" letter-spacing="6">WM</text>
    <polygon points="${FL} ${FR} ${FR[0]},${FR[1] + 80} ${FL[0]},${FL[1] + 80}" fill="url(#apron)" stroke="${INK}" stroke-width="4"/>
    <text x="500" y="${FL[1] + 56}" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="46" fill="#ffd166" letter-spacing="8">WRESTLE MANIAC</text>
    ${post(BL, 84, 12)}${post(BR, 84, 12)}
    ${ropes.map(rope).join('')}
    ${post(FL, 118, 18)}${post(FR, 118, 18)}
  </svg>`;
}

/** Público: filas de siluetas con flashes de cámara. */
export function crowdSVG(seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const rows = [];
  const tones = ['#1b1530', '#231b3d', '#2a2147', '#191329', '#30264f'];
  for (let r = 0; r < 4; r++) {
    const y = 40 + r * 34, size = 13 + r * 3;
    let x = -10 + rnd() * 20;
    while (x < 1610) {
      const col = tones[Math.floor(rnd() * tones.length)];
      rows.push(`<g fill="${col}"><circle cx="${x}" cy="${y}" r="${size * 0.55}"/><rect x="${x - size * 0.9}" y="${y + size * 0.4}" width="${size * 1.8}" height="${size * 2}" rx="${size * 0.6}"/></g>`);
      if (rnd() < 0.08) {
        rows.push(`<path class="crowd-arm" style="animation-delay:${(rnd() * 2).toFixed(2)}s" d="M${x + size * 0.6} ${y + size * 0.5} L${x + size * 1.2} ${y - size}" stroke="${col}" stroke-width="${size * 0.45}" stroke-linecap="round"/>`);
      }
      if (rnd() < 0.05) rows.push(`<circle class="flash" style="animation-delay:${(rnd() * 6).toFixed(2)}s" cx="${x}" cy="${y - 2}" r="4" fill="#fff"/>`);
      x += size * 1.9 + rnd() * 6;
    }
  }
  return `<svg class="crowd-svg" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${rows.join('')}</svg>`;
}
