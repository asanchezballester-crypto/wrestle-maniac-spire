// Jugador automático sencillo (para simulaciones de balanceo, no es la IA de los rivales).
import { isPin } from '../src/data/cards.js';

const PIN_THRESHOLD = 0.35;

/** Política de decisiones en las cuentas: pagar siempre que se ofrezca (solo se ofrece si llega el Heat). */
export const botDecide = (p) => (process.env.WM_DEC ? p.kind === process.env.WM_DEC : true);

/** Objetos de esquina: el bot los usa de forma sencilla. */
function useItems(c) {
  const threat = c.alive.find((e) => e.intent?.kind === 'pin');
  const incoming = c.alive.reduce((sum, e) => sum + (e.intent?.stun ?? 0), 0);
  const best = [...c.alive].sort((x, y) => c.pileInfo(y).chance - c.pileInfo(x).chance)[0];
  for (let i = c.items.length - 1; i >= 0 && c.phase === 'player'; i--) {
    const id = c.items[i];
    const use = {
      manager_shout: !!threat, greased_rope: !!threat, wet_towel: incoming >= 4, manager_water: c.playerStun() >= 3,
      steel_chair: true, energy_drink_can: true, game_tape: true, hype_mic: true,
    }[id];
    if (use) c.useItem(i, (id === 'manager_shout' ? threat : best)?.uid);
  }
}

export function playTurn(c) {
  useItems(c);
  for (let guard = 0; guard < 15 && c.phase === 'player'; guard++) {
    const move = pickMove(c);
    if (!move) break;
    c.playCard(move.uid, move.target);
  }
}

function pickMove(c) {
  const p = c.player;
  const hand = p.zones.hand.map((card) => ({ card, def: c.def(card) }));
  const targets = [...c.alive].sort((a, b) => c.pileInfo(b).chance - c.pileInfo(a).chance);
  // Si alguien prepara una carga rompible, a por él.
  const charging = c.alive.find((e) => e.intent?.breakable && !e.intent.broken);
  const best = charging ?? targets[0];
  const threat = c.alive.find((e) => e.intent?.kind === 'pin');
  const incoming = c.alive.reduce((s, e) => s + (e.intent?.stun ?? 0), 0);
  const ok = (h, t) => c.canPlay(h.card.uid, t?.uid).ok;
  const pick = (h, t) => ({ uid: h.card.uid, target: t?.uid });

  // 1) Cortar una cobertura anunciada bajando el Momentum.
  if (threat) {
    const drop = hand.find((h) => h.def.effects.some((e) => e.type === 'momentum' && e.amount < 0) && ok(h, threat));
    if (drop) return pick(drop, threat);
  }
  // 2) Cubrir si la probabilidad compensa (o si me van a cubrir a mí).
  for (const t of targets) {
    const chance = c.pileInfo(t).chance;
    if (chance >= PIN_THRESHOLD || (threat && chance >= 0.2)) {
      const pin = hand.find((h) => isPin(h.def) && ok(h, t));
      if (pin) return pick(pin, t);
    }
  }
  // 2b) Vender un STUN si con eso salta la Remontada.
  const stunCard = hand.find((h) => h.def.type === 'status' && ok(h));
  if (stunCard && p.comeback >= c.comebackThreshold() - 1) return pick(stunCard);
  // 3) Estilos y técnicas fluidas primero.
  const setup = hand.find((h) => (h.def.type === 'estilo' || (h.def.fluido && !['escape', 'defensa', 'status'].includes(h.def.type))) && ok(h, best));
  if (setup && !(setup.def.effects.some((e) => e.type === 'momentum') && !threat)) return pick(setup, best);
  // 4) Defensa antes del combo si viene mucho daño.
  if (incoming >= 3 && p.guard < incoming && p.chain === 0) {
    const def = hand.find((h) => h.def.type === 'defensa' && h.def.effects.some((e) => e.type === 'guard') && ok(h));
    if (def) return pick(def);
  }
  // 5º) Trampa: hacer trampas mientras haya margen; distraer al árbitro si va justo.
  const sosOf = (d) => d.effects.find((e) => e.type === 'sospecha')?.amount ?? 0;
  const limit = c.sospechaLimit();
  const calm = hand.find((h) => sosOf(h.def) < 0 && ok(h) && p.sospecha >= limit - 3);
  if (calm) return pick(calm);
  const cheat = hand.filter((h) => h.def.type === 'trampa' && ok(h, best) && p.sospecha + sosOf(h.def) < limit)
    .sort((x, y) => y.def.cost - x.def.cost)[0];
  if (cheat) return pick(cheat, best);
  // 5·) Impulso: subir hasta Altura 2-3 y luego el aéreo más fuerte.
  const climb = hand.filter((h) => h.def.type === 'subida' && ok(h)).sort((x, y) => x.def.cost - y.def.cost)[0];
  const aereo = hand.filter((h) => h.def.type === 'aereo' && ok(h, best)).sort((x, y) => y.def.cost - x.def.cost)[0];
  if (aereo && (p.altura >= 2 || (!climb && p.altura >= 1))) return pick(aereo, best);
  if (climb && p.altura < 3) return pick(climb);
  // 5a) Presa: agarres para acumular, slam cuando haya Presa suficiente.
  const agarre = hand.filter((h) => h.def.type === 'agarre' && ok(h, best)).sort((x, y) => x.def.cost - y.def.cost)[0];
  const slam = hand.filter((h) => h.def.type === 'slam' && ok(h, best)).sort((x, y) => y.def.cost - x.def.cost)[0];
  if (slam && ((best?.presa ?? 0) >= 3 || (!agarre && (best?.presa ?? 0) >= 1))) return pick(slam, best);
  if (agarre) return pick(agarre, best);
  // 5b) Golpes, luego Remate.
  const golpe = hand.filter((h) => h.def.type === 'golpe' && ok(h, best)).sort((a, b) => a.def.cost - b.def.cost)[0];
  const remate = hand.find((h) => (h.def.type === 'remate' || h.def.type === 'finisher') && ok(h, best));
  if (remate && (p.chain >= 2 || !golpe || p.energy <= remate.def.cost)) return pick(remate, best);
  if (golpe) return pick(golpe, best);
  if (remate) return pick(remate, best);
  // 6) Lo que quede: vender STUN, defensa, escapes jugables con efecto.
  if (stunCard) return pick(stunCard);
  const rest = hand.find((h) => !isPin(h.def) && ok(h, best) && h.def.type !== 'escape');
  return rest ? pick(rest, best) : null;
}
