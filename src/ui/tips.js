// Consejos contextuales: explican cada concepto la primera vez que aparece en un combate.
// Se muestran una sola vez (se recuerda en el navegador) y no interrumpen la partida.

const KEY = 'wms-tips-v1';

export const TIPS = Object.freeze({
  intent: { title: 'Intenciones', text: 'El bocadillo sobre cada rival dice lo que hará en su turno: 💫 STUN que te meterá, 🛡️ Guardia, 📈 Momentum… Planifica tu turno en función de eso.' },
  pile: { title: 'Pila de resistencia', text: 'Bajo cada rival: 🛟 sus escapes y 💫 el STUN que le has metido. «Cubrir: X%» es la probabilidad de ganar si le haces una cobertura ahora. Mete STUN para subirla.' },
  heat: { title: 'Heat', text: 'Tus coberturas exigen Heat (las marcas 📌 de tu barra). Se comprueba antes de jugar la carta y nunca se reinicia solo.' },
  chain: { title: 'Cadena', text: 'Cada Golpe suma Cadena. Un Remate la gasta para meter STUN extra. Cualquier carta que no sea Golpe ni Fluida la rompe: el orden importa.' },
  presa: { title: 'Presa', text: 'Tus Agarres acumulan Presa en el rival y dura entre turnos (baja 1 cuando se zafa). Tus Slams meten STUN extra por cada punto y la consumen.' },
  altura: { title: 'Altura', text: 'Las Subidas te dan Altura y tus Aéreos la gastan para meter más STUN. Mientras estás arriba, cada ataque rival te mete +1 STUN: sube y salta rápido.' },
  trampa: { title: 'Trampas y Sospecha 👁️', text: 'Tus Trampas son baratas y potentes, pero suben la Sospecha del árbitro (arriba de tu luchador). Al final de tu turno baja 2; si llega al límite, te pilla: 3 STUN y −1 de energía. «Distraer al Árbitro» te da margen.' },
  stunTaken: { title: 'Has recibido STUN', text: 'Esas cartas STUN están ahora en tu mazo y estorban: si te cubren, la cuenta roba de tu mazo y cuanto más STUN, menos probable es sacar un ESCAPE (mira 🛟 en tu panel). Pero puedes VENDERLAS: cuando te salga una, juégala.' },
  sell: { title: 'Vender el golpe 🤕', text: 'Las cartas STUN se pueden jugar: por 1 de energía «vendes» el golpe, ganas Heat y se van del combate. Cada una suma a tu 🔥 Remontada: al vender tres, el público te lleva en volandas (+energía, robas y +Heat).' },
  pinDecision: { title: 'A la de tres', text: 'En las cuentas, a la de tres decides tú: si el rival saca un escape en la tercera carta puedes pagar Heat para sujetarle la pierna, y si te cuentan tres a ti, puedes pagar Heat por un último aliento. Guarda Heat para esos momentos.' },
  canPin: { title: '¡Puedes cubrir!', text: 'Tienes una carta de cobertura jugable. Mira el % de «Cubrir» del rival: si escapa, gana Momentum. A veces conviene meter más STUN antes.' },
  enemyPin: { title: '¡Te va a cubrir!', text: 'Un rival ha llenado su Momentum y te cubrirá en su turno. Bájale el Momentum (Patada Baja, Cambio de Ritmo, Grito del Mánager…) para que falle, o confía en tus escapes.' },
  breakable: { title: 'Carga rompible 🛑', text: 'Ese ataque se cancela si le metes ese STUN en tu turno. Un buen combo lo deja aturdido y sin atacar.' },
  debuff: { title: 'Te han debilitado', text: '🤕 Dolorido: tus STUN meten 1 menos. 😵‍💫 Mareado: robas 1 carta menos. 🎯 Abierto: cada ataque rival te mete +1 STUN. Duran los turnos indicados.' },
  counter: { title: 'Contrallave', text: 'Este rival revertirá tu próximo Golpe, Agarre o Remate: no hará nada y romperá tu Cadena. Gástala con una carta barata o espera a su siguiente turno.' },
  multi: { title: 'Varios rivales', text: 'Haz clic en una carta y luego en el rival. Hay que cubrirlos a todos; cuando cubres a uno, los demás se enfadan.' },
  items: { title: 'Objetos de esquina', text: 'Los botones junto a tu energía son objetos de un solo uso: no gastan energía. Guárdalos para el momento justo.' },
});

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? { seen: [], off: false }; } catch { return { seen: [], off: false }; }
}
function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignorar */ } }

export const tipsEnabled = () => !read().off;
export function setTipsEnabled(on) { const d = read(); d.off = !on; write(d); }
export function resetTips() { const d = read(); d.seen = []; d.off = false; write(d); }

/** Gestor de consejos de una pantalla: cola, uno visible a la vez. */
export class TipManager {
  constructor(host) {
    this.host = host;
    this.queue = [];
    this.current = null;
    this.shownNow = new Set();
  }

  trigger(id) {
    const d = read();
    if (d.off || d.seen.includes(id) || this.shownNow.has(id) || !TIPS[id]) return;
    this.shownNow.add(id);
    this.queue.push(id);
    if (!this.current) this._next();
  }

  _next() {
    const id = this.queue.shift();
    if (!id) { this.current = null; return; }
    this.current = id;
    const tip = TIPS[id];
    const el = document.createElement('div');
    el.className = 'tip-box';
    el.innerHTML = `<div class="tip-head">💡 ${tip.title}</div><p>${tip.text}</p>
      <div class="tip-actions"><button class="tip-off">No mostrar más consejos</button><button class="tip-ok">Entendido</button></div>`;
    this.host.appendChild(el);
    const done = (off) => {
      const d = read();
      if (!d.seen.includes(id)) d.seen.push(id);
      if (off) d.off = true;
      write(d);
      el.remove();
      if (off) { this.queue = []; this.current = null; return; }
      this._next();
    };
    el.querySelector('.tip-ok').onclick = (ev) => { ev.stopPropagation(); done(false); };
    el.querySelector('.tip-off').onclick = (ev) => { ev.stopPropagation(); done(true); };
  }

  destroy() { this.host.querySelectorAll('.tip-box').forEach((el) => el.remove()); this.queue = []; }
}
