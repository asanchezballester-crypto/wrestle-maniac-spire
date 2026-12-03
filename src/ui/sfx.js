// Efectos de sonido sintetizados con WebAudio (sin archivos externos). Provisionales.
let ctx = null;
let muted = false;
try { muted = localStorage.getItem('wm-muted') === '1'; } catch { /* sin almacenamiento */ }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(duration, { freq = 800, q = 1, gain = 0.4, type = 'lowpass' } = {}) {
  const a = ac();
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * duration), a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

function tone(freq, duration, { type = 'sine', gain = 0.3, slideTo, delay = 0 } = {}) {
  const a = ac();
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  const g = a.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + duration + 0.05);
}

const play = (fn) => (...args) => { if (muted) return; try { fn(...args); } catch { /* audio no disponible */ } };

export const sfx = {
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    try { localStorage.setItem('wm-muted', muted ? '1' : '0'); } catch { /* ignorar */ }
    return muted;
  },
  card: play(() => tone(520, 0.08, { type: 'triangle', gain: 0.12, slideTo: 760 })),
  hit: play(() => { noise(0.18, { freq: 1200, gain: 0.5 }); tone(140, 0.15, { gain: 0.35, slideTo: 60 }); }),
  slam: play(() => { noise(0.4, { freq: 400, gain: 0.7 }); tone(90, 0.4, { gain: 0.6, slideTo: 35 }); }),
  stun: play(() => { tone(900, 0.25, { type: 'square', gain: 0.05, slideTo: 300 }); tone(1300, 0.25, { type: 'square', gain: 0.04, slideTo: 500, delay: 0.05 }); }),
  heat: play(() => tone(330, 0.2, { type: 'sawtooth', gain: 0.06, slideTo: 660 })),
  count: play(() => { noise(0.12, { freq: 300, gain: 0.8 }); tone(70, 0.2, { gain: 0.5 }); }),
  escape: play(() => { tone(300, 0.35, { type: 'triangle', gain: 0.2, slideTo: 1200 }); noise(0.9, { freq: 2000, gain: 0.25, type: 'bandpass', q: 0.5 }); }),
  crowd: play(() => noise(1.4, { freq: 1500, gain: 0.22, type: 'bandpass', q: 0.4 })),
  bell: play(() => { for (let i = 0; i < 3; i++) { tone(1180, 0.9, { type: 'triangle', gain: 0.25, delay: i * 0.35 }); tone(2360, 0.6, { gain: 0.08, delay: i * 0.35 }); } }),
  combo: play(() => { [523, 659, 784].forEach((f, i) => tone(f, 0.18, { type: 'square', gain: 0.06, delay: i * 0.07 })); }),
  denied: play(() => tone(160, 0.2, { type: 'square', gain: 0.08 })),
};
