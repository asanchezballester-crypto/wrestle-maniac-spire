// Secuencia de cobertura: derribo, árbitro contando ONE / TWO / THREE… y, a la de tres, tu decisión:
// «¡Sujeta la pierna!» en tu cobertura o «¡Último aliento!» cuando te cubren a ti.
import { CARDS } from '../data/cards.js';
import { cardHTML, cardBackHTML, esc } from './cardView.js';
import { wrestlerSprite, refereeSprite } from './figures.js';
import { wait, pulse } from './fx.js';
import { sfx } from './sfx.js';

const WORDS = ['ONE!', 'TWO!', 'THREE!'];
const END = ['pinEscape', 'pinfall'];

/**
 * pinEvents: desde 'pinStart' hasta 'pinEscape' | 'pinfall' | 'pinChoice' (inclusive).
 * decide(yes) → eventos que devuelve el motor tras tu decisión. heat() → Heat actual.
 * Devuelve los eventos sobrantes (lo que pasa después de la cuenta) para que los anime la pantalla de combate.
 */
export async function playPinSequence(host, { pinEvents, attacker, defender, decide, heat, onConsume }) {
  const start = pinEvents[0];
  const byPlayer = start.by === 'player';
  const chance = Math.round((byPlayer ? start.chance : 1 - start.chance) * 100);

  const el = document.createElement('div');
  el.className = `pin-overlay ${byPlayer ? 'by-player' : 'by-enemy'}`;
  el.innerHTML = `
    <div class="pin-rays"></div>
    <div class="pin-title">¡COBERTURA!</div>
    <div class="pin-sub">${esc(attacker.name)} cubre a ${esc(defender.name)} · ${byPlayer ? `probabilidad de ganar ${chance}%` : `riesgo de perder ${chance}%`}</div>
    <div class="pin-scene">
      <div class="pin-def">${wrestlerSprite(defender.def)}</div>
      <div class="pin-atk">${wrestlerSprite(attacker.def)}</div>
      <div class="pin-ref">${refereeSprite()}</div>
    </div>
    <div class="pin-word"></div>
    <div class="pin-hint">${byPlayer
      ? `Se revelan cartas de la resistencia de ${esc(defender.name)}: si sale un <b>ESCAPE</b> antes de la tercera, se libra. <i>A la de tres podrás sujetarle la pierna (${start.holdCost} Heat).</i>`
      : `Se roban cartas de TU mazo: necesitas un <b>ESCAPE</b>. <i>Si no sale, a la de tres podrás gastar ${start.breathCost} Heat en un último aliento.</i>`}</div>
    <div class="pin-slots">${[1, 2, 3].map((n) => `<div class="pin-slot" data-n="${n}"><div class="slot-card"></div><div class="slot-label">${WORDS[n - 1]}</div></div>`).join('')}</div>
    <div class="pin-choice-host"></div>`;
  host.appendChild(el);
  const word = el.querySelector('.pin-word');
  const scene = el.querySelector('.pin-scene');
  const showWord = (text, cls) => { word.className = `pin-word ${cls}`; word.textContent = text; pulse(word, 'pop', 700); };
  const slotOf = (n) => el.querySelector(`.pin-slot[data-n="${n}"]`);

  sfx.slam();
  sfx.crowd();
  requestAnimationFrame(() => el.classList.add('show'));
  await wait(1000);

  const queue = pinEvents.slice(1);
  const leftover = [];
  let done = false;
  while (queue.length && !done) {
    const e = queue.shift();
    switch (e.type) {
      case 'pinCount': {
        const slot = slotOf(e.count);
        const holder = slot.querySelector('.slot-card');
        slot.classList.remove('failed', 'escaped', 'held');
        slot.classList.add('active');
        holder.innerHTML = cardBackHTML();
        await wait(e.extra ? 700 : 420);
        holder.innerHTML = e.card ? cardHTML(CARDS[e.card.id], { extraClass: 'mini' }) : '<div class="card empty-draw"><div class="card-inner">Sin cartas</div></div>';
        pulse(holder, 'flip', 500);
        await wait(480);
        if (e.escaped) {
          slot.classList.add('escaped');
          showWord(`¡${CARDS[e.card.id].name.toUpperCase()}!`, 'escape');
          sfx.escape();
          await wait(queue[0]?.type === 'pinChoice' ? 500 : 900);
          break;
        }
        slot.classList.add('failed');
        const suspense = queue[0]?.type === 'pinChoice';
        scene.classList.remove('slap');
        void scene.offsetWidth;
        scene.classList.add(suspense ? 'hover' : 'slap');
        showWord(suspense ? 'THR…' : WORDS[e.count - 1], e.count === 3 ? 'three' : 'count');
        if (!suspense) sfx.count();
        await wait(e.count === 3 ? 550 : 800);
        break;
      }
      case 'pinChoice': {
        const yes = await askChoice(el, e, heat);
        const more = decide(yes);
        const endIdx = more.findIndex((x) => END.includes(x.type));
        const mine = endIdx < 0 ? more : more.slice(0, endIdx + 1);
        mine.forEach((x) => onConsume?.(x));
        queue.push(...mine);
        if (endIdx >= 0) leftover.push(...more.slice(endIdx + 1));
        scene.classList.remove('hover');
        break;
      }
      case 'pinHold': {
        const slot = slotOf(e.count);
        slot.classList.remove('escaped');
        slot.classList.add('held');
        el.classList.add('flash');
        showWord('¡SUJETA LA PIERNA!', 'hold');
        sfx.slam();
        sfx.crowd();
        await wait(900);
        el.classList.remove('flash');
        break;
      }
      case 'pinBreath':
        el.classList.add('flash');
        showWord('¡ÚLTIMO ALIENTO!', 'hold');
        sfx.crowd();
        await wait(900);
        el.classList.remove('flash');
        break;
      case 'pinEscape':
        scene.classList.add('kickout');
        showWord(byPlayer ? '¡SE LIBRA!' : e.count === 3 ? '¡A LA DE 2,9!' : '¡KICK OUT!', 'escape');
        sfx.escape();
        await wait(1500);
        done = true;
        break;
      case 'pinfall':
        sfx.bell();
        sfx.crowd();
        scene.classList.add('slap');
        el.classList.add('finished');
        showWord('¡PINFALL!', 'three');
        await wait(1800);
        done = true;
        break;
      default: break; // Heat, barajar, etc.: la pantalla de combate los refleja al terminar
    }
  }
  await close(el);
  return [...queue, ...leftover];
}

/** Botones de la decisión. Teclado: Enter / 1 = sí, Esc / 2 = no. */
function askChoice(el, e, heat) {
  const hold = e.kind === 'hold';
  const box = el.querySelector('.pin-choice-host');
  box.innerHTML = `<div class="pin-choice">
    <p>${hold ? `¡Ha sacado un escape${e.count === 3 ? ' a la de tres' : ''}! ¿Le sujetas la pierna para seguir contando?` : '¡Te cuentan tres! ¿Sacas fuerzas de donde no las hay?'}</p>
    <div class="pc-buttons">
      <button class="btn primary pc-yes">${hold ? '🦵 ¡Sujétale la pierna!' : '😤 ¡Último aliento!'}<small>−${e.cost} Heat · tienes ${heat?.() ?? e.heat}</small></button>
      <button class="btn pc-no">${hold ? 'Dejarle escapar' : 'Rendirse'}<small>${hold ? 'Se libra y gana Momentum' : 'Pierdes el combate'}</small></button>
    </div>
    <em>${hold ? 'Se descarta el escape y se revela otra carta.' : 'Se roba otra carta de tu mazo: si es un escape, ¡sales a la de 2,9!'}</em>
  </div>`;
  pulse(box.firstElementChild, 'pop', 500);
  return new Promise((resolve) => {
    const finish = (yes) => { document.removeEventListener('keydown', onKey, true); box.innerHTML = ''; resolve(yes); };
    const onKey = (ev) => {
      if (ev.key === 'Enter' || ev.key === '1') { ev.preventDefault(); ev.stopPropagation(); finish(true); }
      else if (ev.key === 'Escape' || ev.key === '2') { ev.preventDefault(); ev.stopPropagation(); finish(false); }
    };
    document.addEventListener('keydown', onKey, true);
    box.querySelector('.pc-yes').onclick = (ev) => { ev.stopPropagation(); finish(true); };
    box.querySelector('.pc-no').onclick = (ev) => { ev.stopPropagation(); finish(false); };
  });
}

async function close(el) {
  el.classList.remove('show');
  el.classList.add('hide');
  await wait(320);
  el.remove();
}
