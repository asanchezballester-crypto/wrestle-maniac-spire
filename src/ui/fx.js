// Utilidades de animación de la interfaz.

export const UI_TIMING = {
  speed: 1, // multiplicador global (menor = más rápido)
};

export const wait = (ms) => new Promise((r) => setTimeout(r, ms * UI_TIMING.speed));

/** Reinicia una animación CSS añadiendo la clase de nuevo. */
export function pulse(el, cls, ms = 600) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms * UI_TIMING.speed);
}

export function floatText(layer, anchorEl, text, cls = '') {
  if (!anchorEl) return;
  const r = anchorEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = `${r.left + r.width / 2 + (Math.random() * 60 - 30)}px`;
  el.style.top = `${r.top + r.height * 0.25 + (Math.random() * 30 - 15)}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}

export async function banner(layer, html, cls = '', ms = 1100) {
  const el = document.createElement('div');
  el.className = `banner ${cls}`;
  el.innerHTML = `<div class="banner-inner">${html}</div>`;
  layer.appendChild(el);
  await wait(ms);
  el.classList.add('out');
  setTimeout(() => el.remove(), 400);
}

export function toast(layer, html, cls = '') {
  const el = document.createElement('div');
  el.className = `toast ${cls}`;
  el.innerHTML = html;
  layer.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2200);
  setTimeout(() => el.remove(), 2700);
}

/** Pequeñas cartas STUN que vuelan hasta el mazo del afectado. */
export function flyStun(layer, fromEl, toEl, count) {
  if (!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'stun-fly';
    el.textContent = '💫';
    el.style.left = `${a.left + a.width / 2}px`;
    el.style.top = `${a.top + a.height * 0.3}px`;
    layer.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height * 0.3);
    el.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3 - 80}px)) scale(1.4) rotate(160deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7) rotate(360deg)`, opacity: 0.9 },
      ],
      { duration: 900 * UI_TIMING.speed, delay: i * 120, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
    ).finished.then(() => { el.remove(); pulse(toEl, 'bump', 400); });
  }
}
