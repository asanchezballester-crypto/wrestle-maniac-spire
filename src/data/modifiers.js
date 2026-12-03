// Estilos (poderes que se juegan una vez y duran todo el combate), pasivas y, más adelante, reliquias.
// Todos son hooks que el motor llama en momentos concretos:
//   onTurnStart(ctx)            al empezar tu turno
//   onChain(ctx)                cuando tu Cadena cambia (ctx.chain, ctx.prev)
//   onEscape(ctx)               cuando escapas de una cobertura
//   pinReqDelta: n              cambia el Heat que exigen tus coberturas
//   remateKeepsHalf: true       los Remates solo consumen la mitad de la Cadena
//   onEnemyStunned(ctx)         (pasiva de rival) cuando recibe STUN en su pila (ctx.amount)
//   onEnemyTurnStart(ctx)       (pasiva de rival) al empezar su turno
//   onEnemyEscaped(ctx)         (pasiva de rival) tras escapar de tu cobertura
//   pinnedReqDelta: n           (pasiva de rival) Heat extra que necesitas para cubrirle
//   cancelsFirstPin: true       (pasiva de rival) anula tu primera cobertura
//   onCombatStart(ctx)          al empezar el combate
//   onCardPlayed(ctx)           tras jugar una carta (ctx.def)

export const MODIFIERS = {
  // ───── Estilos del jugador ─────
  ritmo: {
    kind: 'estilo', name: 'Ritmo de Combate', icon: '🥁', params: { chain: 3, heat: 10 },
    desc: (p) => `La primera vez cada turno que tu Cadena llega a ${p.chain}, +${p.heat} Heat.`,
    onChain: ({ combat, chain, prev, params, events, state }) => {
      if (prev < params.chain && chain >= params.chain && !state.firedThisTurn) {
        state.firedThisTurn = true;
        combat.gainHeat(params.heat, events, 'Ritmo de Combate');
      }
    },
    onTurnStart: ({ state }) => { state.firedThisTurn = false; },
  },
  publico: {
    kind: 'estilo', name: 'Ídolo del Público', icon: '🙌', params: { heat: 5 },
    desc: (p) => `Al empezar tu turno, +${p.heat} Heat.`,
    onTurnStart: ({ combat, params, events }) => combat.gainHeat(params.heat, events, 'Ídolo del Público'),
  },
  combo_infinito: {
    kind: 'estilo', name: 'Combo Infinito', icon: '♾️', params: {},
    desc: () => 'Tus Remates solo consumen la mitad de la Cadena.',
    remateKeepsHalf: true,
  },
  leyenda: {
    kind: 'estilo', name: 'Leyenda del Ring', icon: '👑', params: { delta: -10 },
    desc: (p) => `Tus coberturas exigen ${-p.delta} Heat menos.`,
    get pinReqDelta() { return this.params.delta; },
  },

  iron_grip: {
    kind: 'estilo', name: 'Presa de Hierro', icon: '⛓️', params: {},
    desc: () => 'Los rivales ya no se zafan: su Presa no baja al final de su turno.',
    presaNoDecay: true,
  },
  brute_force: {
    kind: 'estilo', name: 'Fuerza Bruta', icon: '🏋️', params: { stun: 1 },
    desc: (p) => `Tus Slams meten +${p.stun} STUN.`,
    get slamBonus() { return this.params.stun; },
  },

  balance: {
    kind: 'estilo', name: 'Equilibrio Perfecto', icon: '🧘', params: {},
    desc: () => 'Ya no estás expuesto cuando tienes Altura.',
    noExposure: true,
  },
  lucha_libre: {
    kind: 'estilo', name: 'Lucha Libre', icon: '🎭', params: { altura: 1 },
    desc: (p) => `Al empezar tu turno, +${p.altura} Altura.`,
    onTurnStart: ({ combat, params, events }) => combat.gainAltura(params.altura, events),
  },
  aerial_ace: {
    kind: 'estilo', name: 'As del Aire', icon: '🦅', params: {},
    desc: () => 'Tus Aéreos solo consumen 1 de Altura.',
    aereoKeepsAltura: true,
  },

  smooth_operator: {
    kind: 'estilo', name: 'Maestro del Engaño', icon: '🎩', params: { decay: 2 },
    desc: (p) => `Tu Sospecha baja ${p.decay} más al final de cada turno.`,
    get sospechaDecayDelta() { return this.params.decay; },
  },
  bribe: {
    kind: 'estilo', name: 'Árbitro Sobornado', icon: '💵', params: { limit: 5 },
    desc: (p) => `El árbitro aguanta ${p.limit} de Sospecha más antes de pillarte.`,
    get sospechaLimitDelta() { return this.params.limit; },
  },

  // ───── Pasivas del jugador ─────
  silver_tongue: {
    kind: 'passive', name: 'Pico de Oro', icon: '🗣️', params: { sellHeat: 3, sellSospecha: -2 },
    desc: (p) => `La primera vez que el árbitro te pilla en cada combate, te libras. Los heels no venden: se quejan al árbitro (vender un STUN da +${p.sellHeat} Heat y ${p.sellSospecha} Sospecha).`,
    // Vender el daño, versión heel.
    get sellOverride() { return this.params; },
  },
  showman: {
    kind: 'passive', name: 'Showman', icon: '🎭', params: { heat: 10 },
    desc: (p) => `Al llegar a Altura 3 (tercera cuerda), +${p.heat} Heat.`,
    onAltura: ({ combat, value, prev, params, events }) => { if (prev < 3 && value >= 3) combat.gainHeat(params.heat, events, 'Showman'); },
  },
  rock_skin: {
    kind: 'passive', name: 'Piel de Roca', icon: '🪨', params: { guard: 3 },
    desc: (p) => `Empieza cada combate con Guardia ${p.guard}.`,
    onTurnStart: ({ combat, params, events }) => {
      if (combat.turn !== 1) return;
      combat.player.guard += params.guard;
      events.push({ type: 'playerGuard', amount: params.guard, total: combat.player.guard });
    },
  },
  crowd_favorite: {
    kind: 'passive', name: 'Favorito del Público', icon: '★', params: { heat: 10 },
    desc: (p) => `Al escapar de una cobertura, +${p.heat} Heat.`,
    onEscape: ({ combat, params, events }) => combat.gainHeat(params.heat, events, 'Favorito del Público'),
  },

  // ───── Pasivas de rivales ─────
  immovable: {
    kind: 'enemy', name: 'Inamovible', icon: '🪨', params: { delta: 10 },
    desc: (p) => `Necesitas +${p.delta} Heat para cubrirle.`,
    get pinnedReqDelta() { return this.params.delta; },
  },
  acrobat: {
    kind: 'enemy', name: 'Acróbata', icon: '🤸', params: { guard: 4 },
    desc: (p) => `Al escapar de tu cobertura gana Guardia ${p.guard}.`,
    onEnemyEscaped: ({ enemy, params, events }) => {
      enemy.guard += params.guard;
      events.push({ type: 'enemyGuard', enemyId: enemy.uid, amount: params.guard, total: enemy.guard });
    },
  },
  veteran: {
    kind: 'enemy', name: 'Veterano', icon: '🎓', params: { threshold: 5, remove: 3 },
    desc: (p) => `Una vez por combate, si empieza su turno con ${p.threshold}+ STUN en su pila, se quita ${p.remove}.`,
    onEnemyTurnStart: ({ combat, enemy, params, events }) => {
      if (enemy.flags.veteranUsed || combat.pileStun(enemy) < params.threshold) return;
      enemy.flags.veteranUsed = true;
      events.push({ type: 'passive', enemyId: enemy.uid, name: 'Veterano', text: 'Respira hondo y recupera la compostura.' });
      combat.removePileStun(enemy, params.remove, events);
    },
  },
  hardcore: {
    kind: 'enemy', name: 'Leyenda Hardcore', icon: '🩸', params: { momentum: 3 },
    desc: (p) => `Cada STUN que le metes le da +${p.momentum} Momentum.`,
    onEnemyStunned: ({ combat, enemy, amount, params, events }) => combat.addMomentum(enemy, amount * params.momentum, events),
  },
  referee: {
    kind: 'enemy', name: 'Árbitro Comprado', icon: '🙈', params: {},
    desc: () => 'Anula la primera cobertura que le haces (la carta vuelve a tu mano).',
    cancelsFirstPin: true,
  },
  discipline: {
    kind: 'enemy', name: 'Disciplina', icon: '🎖️', params: { guard: 1 },
    desc: (p) => `Empieza cada turno con Guardia ${p.guard}.`,
    onEnemyTurnStart: ({ enemy, params, events }) => {
      enemy.guard += params.guard;
      events.push({ type: 'enemyGuard', enemyId: enemy.uid, amount: params.guard, total: enemy.guard });
    },
  },
  fury: {
    kind: 'enemy', name: 'Furia', icon: '😡', params: { every: 3 },
    desc: (p) => `Cada ${p.every} turnos suyos, sus ataques meten +1 STUN (acumulable).`,
    onEnemyTurnStart: ({ enemy, params, events }) => {
      enemy.flags.furyTurns = (enemy.flags.furyTurns ?? 0) + 1;
      if (enemy.flags.furyTurns % params.every !== 0) return;
      enemy.strength += 1;
      events.push({ type: 'enemyStrength', enemyId: enemy.uid, value: enemy.strength, added: 1 });
    },
  },
  champion: {
    kind: 'enemy', name: 'Segundo Aire', icon: '👑', params: { chance: 0.4, remove: 3, guard: 4 },
    desc: (p) => `Una vez por combate, si al empezar su turno puedes cubrirle con ${p.chance * 100}%+, se quita ${p.remove} STUN y gana Guardia ${p.guard}.`,
    onEnemyTurnStart: ({ combat, enemy, params, events }) => {
      if (enemy.flags.secondWind || combat.pileInfo(enemy).chance < params.chance) return;
      enemy.flags.secondWind = true;
      events.push({ type: 'passive', enemyId: enemy.uid, name: 'Segundo Aire', text: '¡El campeón se niega a caer!' });
      combat.removePileStun(enemy, params.remove, events);
      enemy.guard += params.guard;
      events.push({ type: 'enemyGuard', enemyId: enemy.uid, amount: params.guard, total: enemy.guard });
    },
  },
  brothers: {
    kind: 'enemy', name: 'Hermanos', icon: '🤝', params: { momentum: 20 },
    desc: (p) => `Si cubres a uno, el otro gana +${p.momentum} Momentum.`,
  },
  iron_man: {
    kind: 'enemy', name: 'Hombre de Hierro', icon: '🔩', params: { remove: 1 },
    desc: (p) => `Al empezar cada turno suyo se quita ${p.remove} STUN de la pila.`,
    onEnemyTurnStart: ({ combat, enemy, params, events }) => {
      if (combat.pileStun(enemy) > 0) combat.removePileStun(enemy, params.remove, events);
    },
  },
  silence: {
    kind: 'enemy', name: 'Silencio Sepulcral', icon: '🔇', params: { heat: 5, above: 25 },
    desc: (p) => `El público enmudece: al empezar cada turno suyo, si tienes más de ${p.above} Heat, pierdes ${p.heat} (nunca por debajo de ${p.above}).`,
    onEnemyTurnStart: ({ combat, params, events, enemy }) => {
      const over = combat.player.heat - params.above;
      if (over > 0) combat.gainHeat(-Math.min(params.heat, over), events, enemy.name);
    },
  },
  iron_will: {
    kind: 'enemy', name: 'Voluntad de Hierro', icon: '🦅', params: { remove: 3, guard: 3 },
    desc: (p) => `La primera vez que escapa de tu cobertura, se quita ${p.remove} STUN y gana Guardia ${p.guard}.`,
    onEnemyEscaped: ({ combat, enemy, params, events }) => {
      if (enemy.flags.ironWill) return;
      enemy.flags.ironWill = true;
      events.push({ type: 'passive', enemyId: enemy.uid, name: 'Voluntad de Hierro', text: '¡Se levanta más fuerte!' });
      combat.removePileStun(enemy, params.remove, events);
      enemy.guard += params.guard;
      events.push({ type: 'enemyGuard', enemyId: enemy.uid, amount: params.guard, total: enemy.guard });
    },
  },
};

// ───── Reliquias (se consiguen en la gira) ─────
Object.assign(MODIFIERS, {
  protein_shake: {
    kind: 'relic', name: 'Batido de Proteínas', icon: '🥤', rarity: 'common', params: { heat: 10 },
    desc: (p) => `Empiezas cada combate con +${p.heat} Heat.`,
    onTurnStart: ({ combat, params, events }) => { if (combat.turn === 1) combat.gainHeat(params.heat, events, 'Batido de Proteínas'); },
  },
  knee_pads: {
    kind: 'relic', name: 'Rodilleras', icon: '🦵', rarity: 'common', params: { card: 'kick_out' },
    desc: () => 'Al empezar cada combate, baraja un Kick Out extra en tu mazo.',
    onCombatStart: ({ combat, params, events }) => combat.addTempCard(params.card, events),
  },
  championship_belt: {
    kind: 'relic', name: 'Cinturón de Campeón', icon: '🏆', rarity: 'uncommon', params: { guard: 3 },
    desc: (p) => `Empiezas cada combate con Guardia ${p.guard}.`,
    onTurnStart: ({ combat, params, events }) => {
      if (combat.turn !== 1) return;
      combat.player.guard += params.guard;
      events.push({ type: 'playerGuard', amount: params.guard, total: combat.player.guard });
    },
  },
  energy_drink: {
    kind: 'relic', name: 'Bebida Energética', icon: '⚡', rarity: 'uncommon', params: { energy: 1 },
    desc: (p) => `+${p.energy} de energía en el primer turno de cada combate.`,
    onTurnStart: ({ combat, params }) => { if (combat.turn === 1) combat.player.energy += params.energy; },
  },
  loud_manager: {
    kind: 'relic', name: 'Mánager Gritón', icon: '🕴️', rarity: 'rare', params: { momentum: 20 },
    desc: (p) => `Cuando escapas de una cobertura, todos los rivales pierden ${p.momentum} Momentum.`,
    onEscape: ({ combat, params, events }) => { for (const e of combat.alive) combat.addMomentum(e, -params.momentum, events); },
  },
  hand_tape: {
    kind: 'relic', name: 'Vendas de Boxeo', icon: '🩹', rarity: 'common', params: { heat: 3 },
    desc: (p) => `Cada Golpe o Agarre que juegas da +${p.heat} Heat.`,
    onCardPlayed: ({ combat, def, params, events }) => {
      if (def.type === 'golpe' || def.type === 'agarre') combat.gainHeat(params.heat, events, 'Vendas de Boxeo');
    },
  },
});

Object.assign(MODIFIERS, {
  lucky_bandana: {
    kind: 'relic', name: 'Pañuelo de la Suerte', icon: '🧣', rarity: 'uncommon', params: { delta: -15 },
    desc: (p) => `Tu primera cobertura de cada combate exige ${-p.delta} Heat menos.`,
    pinReqDeltaFn(combat) { return combat.player.flags.pinTried ? 0 : this.params.delta; },
  },
  turnbuckle_pad: {
    kind: 'relic', name: 'Protector de Esquina', icon: '🧱', rarity: 'common', params: { guard: 1 },
    desc: (p) => `Empiezas cada turno con Guardia ${p.guard}.`,
    onTurnStart: ({ combat, params, events }) => {
      combat.player.guard += params.guard;
      events.push({ type: 'playerGuard', amount: params.guard, total: combat.player.guard });
    },
  },
  cheer_sign: {
    kind: 'relic', name: 'Pancarta del Público', icon: '🪧', rarity: 'common', params: { heat: 15 },
    desc: (p) => `Cuando cubres a un rival, +${p.heat} Heat.`,
    onEnemyPinned: ({ combat, params, events }) => combat.gainHeat(params.heat, events, 'Pancarta del Público'),
  },
  old_tape: {
    kind: 'relic', name: 'Vídeo del Rival', icon: '📼', rarity: 'uncommon', params: { cards: 2 },
    desc: (p) => `Robas ${p.cards} cartas más en el primer turno de cada combate.`,
    onTurnStart: ({ combat, params, events }) => { if (combat.turn === 1) combat.drawCards(params.cards, events); },
  },
  smelling_salts: {
    kind: 'relic', name: 'Sales Aromáticas', icon: '🧂', rarity: 'uncommon', params: {},
    desc: () => 'Al empezar cada combate, una de tus Lesiones queda fuera durante ese combate.',
    onCombatStart: ({ combat, events }) => {
      const z = combat.player.zones;
      const i = z.drawPile.findIndex((c) => c.id === 'injury');
      if (i >= 0) { z.removed.push(z.drawPile.splice(i, 1)[0]); events.push({ type: 'purge', count: 1, total: combat.playerStun() }); }
    },
  },
  iron_jaw: {
    kind: 'relic', name: 'Mandíbula de Hierro', icon: '🦷', rarity: 'rare', params: {},
    desc: () => 'El primer ataque rival de cada turno te mete 1 STUN menos.',
  },
});

Object.assign(MODIFIERS, {
  foam_finger: {
    kind: 'relic', name: 'Dedo de Espuma', icon: '☝️', rarity: 'common', params: { heat: 20 },
    desc: (p) => `Cuando escapas de una cobertura, +${p.heat} Heat.`,
    onEscape: ({ combat, params, events }) => combat.gainHeat(params.heat, events, 'Dedo de Espuma'),
  },
  ice_pack: {
    kind: 'relic', name: 'Bolsa de Hielo', icon: '🧊', rarity: 'uncommon', params: { threshold: 5 },
    desc: (p) => `Al empezar tu turno, si tienes ${p.threshold}+ STUN en el mazo, quitas 1 durante este combate.`,
    onTurnStart: ({ combat, params, events }) => {
      if (combat.playerStun() < params.threshold) return;
      const z = combat.player.zones;
      for (const zone of ['drawPile', 'discard']) {
        const i = z[zone].findIndex((c) => c.id === 'stun');
        if (i >= 0) { z.removed.push(z[zone].splice(i, 1)[0]); events.push({ type: 'purge', count: 1, total: combat.playerStun() }); return; }
      }
    },
  },
  title_contract: {
    kind: 'relic', name: 'Contrato por el Título', icon: '📜', rarity: 'rare', params: { delta: -10 },
    desc: (p) => `Tus coberturas exigen ${-p.delta} Heat menos.`,
    get pinReqDelta() { return this.params.delta; },
  },
});

// ───── Sinergias con vender el golpe, Remontada y «a la de tres» ─────
Object.assign(MODIFIERS, {
  slow_count: {
    kind: 'estilo', name: 'Cuenta Lenta', icon: '🐢', params: { delta: -10 },
    desc: (p) => `Sujetar la pierna y el último aliento cuestan ${-p.delta} Heat menos.`,
    get holdCostDelta() { return this.params.delta; },
    get breathCostDelta() { return this.params.delta; },
  },
  no_sell: {
    kind: 'estilo', name: 'Ni Me Ha Dolido', icon: '😤', params: { stun: 2 },
    desc: (p) => `Cada vez que vendes un STUN, metes ${p.stun} STUN al rival con más Momentum.`,
    onSold: ({ combat, params, events }) => {
      const target = [...combat.alive].sort((a, b) => b.momentum - a.momentum)[0];
      if (target) combat.addStunToEnemy(target, params.stun, events);
    },
  },
  broken_whistle: {
    kind: 'relic', name: 'Silbato Roto', icon: '📯', rarity: 'uncommon', params: {},
    desc: () => 'Puedes sujetar la pierna también si el escape sale a la de dos.',
    holdFromDelta: -1,
  },
  hardcore_belt: {
    kind: 'relic', name: 'Cinturón Hardcore', icon: '🩸', rarity: 'common', params: { heat: 2 },
    desc: (p) => `Cada STUN que recibes te da +${p.heat} Heat.`,
    onStunTaken: ({ combat, amount, params, events }) => combat.gainHeat(amount * params.heat, events, 'Cinturón Hardcore'),
  },
  megaphone: {
    kind: 'relic', name: 'Megáfono', icon: '📣', rarity: 'rare', params: {},
    desc: () => 'Tu Remontada salta con un STUN vendido menos.',
    comebackDelta: -1,
  },
});

export const RELIC_IDS = Object.freeze(Object.keys(MODIFIERS).filter((id) => MODIFIERS[id].kind === 'relic'));

export function modifierInfo(id) {
  const m = MODIFIERS[id];
  if (!m) return { id, name: id, icon: '?', desc: '' };
  return { id, kind: m.kind, name: m.name, icon: m.icon, rarity: m.rarity, desc: typeof m.desc === 'function' ? m.desc(m.params ?? {}) : m.desc };
}
