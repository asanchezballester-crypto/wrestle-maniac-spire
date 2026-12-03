// Reglas globales del combate. Todos los números provisionales viven aquí.

export const RULES = Object.freeze({
  energyPerTurn: 3,
  handSize: 5,
  maxHandSize: 10,
  heatMax: 100,
  // Cartas que se revelan en una cuenta (ONE, TWO, THREE).
  pinCountDraws: 3,
  // Momentum que gana un rival que escapa de tu cobertura (se enfada).
  pinFailMomentum: 25,
  // Fracción del Momentum máximo que conserva un rival tras intentar cubrirte y fallar.
  momentumAfterPin: 0.3,
  // STUN extra del siguiente Golpe contra un rival «Al rebote».
  reboundBonusStun: 1,
  // Momentum que gana un rival que revierte tu golpe con una contrallave.
  counterMomentum: 10,
  // Heat que ganas al anular un ataque con Reversal.
  reversalHeat: 15,
  // Impulso (high flyer): Altura máxima y STUN extra que recibes por ataque mientras estás en lo alto.
  alturaMax: 3,
  // Trampa (heel): Sospecha del árbitro. Si al final de tu turno llega al límite, te pilla.
  sospechaLimit: 10,
  sospechaDecay: 2,       // baja al final de cada turno tuyo si no te pillan
  caughtStun: 3,          // STUN que recibes si te pilla
  caughtEnergyLoss: 1,    // energía que pierdes en tu siguiente turno
  exposureStun: 1,
  // Vender el daño: jugar una carta STUN (cuesta energía) la quita del combate y da Heat.
  sellHeat: 8,
  // Remontada: al vender este número de STUN, el público te lleva en volandas.
  comebackThreshold: 3,
  comeback: { energy: 2, draw: 2, heat: 15 },
  // Tu cobertura: pagar Heat para «sujetar la pierna» cuando aparece un escape (se revela otra carta).
  holdCost: 25,
  holdCostStep: 15,       // cada sujeción extra en la misma cuenta cuesta esto más
  holdMax: 1,             // sujeciones por cuenta
  holdFromCount: 3,       // solo se puede sujetar si el escape sale en esta carta o después («a la de tres»)
  // Cobertura del rival: «último aliento» tras la tercera carta, pagando Heat para revelar otra más.
  breathCost: 30,
  breathCostStep: 20,
  breathMax: 1,           // últimos alientos por cuenta
});

// Estados que los rivales te pueden aplicar (duran N turnos).
export const PLAYER_STATUS_INFO = Object.freeze({
  dolorido: { name: 'Dolorido', icon: '🤕', desc: 'Cada efecto de STUN de tus cartas mete 1 menos.' },
  mareado: { name: 'Mareado', icon: '😵‍💫', desc: 'Robas una carta menos al empezar tu turno.' },
  abierto: { name: 'Abierto', icon: '🎯', desc: 'Cada ataque rival te mete +1 STUN.' },
});

export const STATUS_INFO = Object.freeze({
  rebounding: { name: 'Al rebote', icon: '↩', desc: 'Tu siguiente Golpe contra él este turno mete +1 STUN.' },
  counter: { name: 'Contrallave', icon: '🔁', desc: 'Revertirá tu próximo Golpe o Remate contra él: la carta no hace nada y rompe tu Cadena.' },
});
