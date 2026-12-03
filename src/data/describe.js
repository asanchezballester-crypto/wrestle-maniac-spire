// Texto de las cartas generado a partir de sus datos.
import { RULES, STATUS_INFO } from './config.js';
import { modifierInfo } from './modifiers.js';

const per = (e, unit) => {
  if (e.perSospecha) return `${e.amount} ${unit} +${e.perSospecha < 1 ? `1 por cada ${1 / e.perSospecha} de Sospecha` : `${e.perSospecha} por Sospecha`}`;
  if (e.perAltura) return e.amount ? `${e.amount} ${unit} +${e.perAltura} por Altura` : `${e.perAltura} ${unit} por Altura`;
  if (e.perPresa) return e.amount ? `${e.amount} ${unit} +${e.perPresa} por Presa` : `${e.perPresa} ${unit} por Presa`;
  if (!e.perChain) return `${e.amount} ${unit}`;
  if (!e.amount) return `${e.perChain} ${unit} por Cadena`;
  return `${e.amount} ${unit} +${e.perChain} por Cadena`;
};

export function effectText(e, def) {
  switch (e.type) {
    case 'stun': return def?.target === 'all' ? `${per(e, 'STUN')} a TODOS` : `${per(e, 'STUN')}`;
    case 'heat': return (e.perChain || e.perSospecha) ? `+${per(e, 'Heat')}` : `+${e.amount} Heat`;
    case 'guard': return `Guardia ${e.amount}`;
    case 'momentum': return `Rival ${e.amount > 0 ? '+' : ''}${e.amount} Momentum`;
    case 'status': return `Rival ${STATUS_INFO[e.status]?.name ?? e.status}`;
    case 'drainEscape': return `Agota ${e.amount} escape de su resistencia`;
    case 'purgeHand': return 'Elimina los STUN de tu mano';
    case 'draw': return `Roba ${e.amount}`;
    case 'recycleEscapes': return 'Baraja tus escapes del descarte en tu mazo';
    case 'reversal': return `Anula el próximo ataque rival este turno (+${RULES.reversalHeat} Heat)`;
    case 'power': return modifierInfo(e.id).desc;
    case 'presa': return `+${e.amount} Presa`;
    case 'altura': return `+${e.amount} Altura`;
    case 'sospecha': return e.amount > 0 ? `+${e.amount} Sospecha` : `${e.amount} Sospecha`;
    case 'comeback': return `+${e.amount} Remontada`;
    case 'stunToHand': return `Añade ${e.amount} STUN a tu mano`;
    case 'sell': return `Vender el golpe: +${RULES.sellHeat} Heat y se va del combate. Suma a tu Remontada`;
    case 'pin': return `COBERTURA: saca ${RULES.pinCountDraws} cartas de su resistencia; sin escape, ¡eliminado!`;
    default: return e.type;
  }
}

export function describeCard(def) {
  const lines = [];
  if (def.unplayable) lines.push('No se puede jugar.');
  if (def.golpes > 1) lines.push(`Golpe ×${def.golpes}.`);
  if (def.type === 'remate') lines.push('Remate: consume la Cadena.');
  if (def.type === 'slam') lines.push('Slam: consume la Presa.');
  if (def.type === 'aereo') lines.push('Aéreo: consume tu Altura.');
  if (def.fluido && def.type !== 'status') lines.push('Fluida.');
  if (def.requires?.targetStatus) lines.push(`Solo si el rival está ${STATUS_INFO[def.requires.targetStatus].name}.`);
  const fxs = def.effects.filter((e) => e.type !== 'pin' && e.type !== 'power').map((e) => effectText(e, def));
  if (fxs.length) lines.push(fxs.join('. ') + '.');
  for (const b of def.bonus) lines.push(`${b.minAltura !== undefined ? `Altura ${b.minAltura}` : b.minPresa !== undefined ? `Presa ${b.minPresa}` : `Cadena ${b.minChain}`}+: ${b.effects.map((e) => effectText(e, def)).join(', ')}.`);
  const power = def.effects.find((e) => e.type === 'power');
  if (power) lines.push(`Estilo: ${effectText(power)}`);
  if (def.effects.some((e) => e.type === 'pin')) lines.push(effectText({ type: 'pin' }));
  if (def.escape) lines.push('ESCAPE: te salva en una cuenta.');
  return lines.filter(Boolean);
}
