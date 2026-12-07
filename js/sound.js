// Tiny synthesised sounds (no audio files). Browsers only allow sound after a tap.
let ctx;
const KEY = 'phylab.sound';
export const sound = {
  get on() { return localStorage.getItem(KEY) !== 'off'; },
  set on(v) { localStorage.setItem(KEY, v ? 'on' : 'off'); },
};
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t, dur, { type = 'sine', vol = 0.18, glide } = {}) {
  const a = ac(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function whoosh(t, dur = 1.2) {
  const a = ac(), n = a.sampleRate * dur, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.7);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur);
}
export function splashChime() {
  if (!sound.on) return;
  const t = ac().currentTime + 0.05;
  whoosh(t, 1.3);
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + 0.35 + i * 0.12, 0.9, { vol: 0.14 }));
  tone(1567.98, t + 0.95, 1.4, { type: 'triangle', vol: 0.08 });
}

/* ---------- UI sound effects ----------
   Kept soft and very short (≤ 0.3 s, low volume), throttled so rapid taps or
   slider drags never pile up, and silent when Sound effects is off. */
const last = {};
const GAP = { tap: 60, next: 120, tick: 70, right: 300, wrong: 300, drop: 120, complete: 1000 };
const VOICES = {
  tap: t => tone(880, t, 0.05, { vol: 0.035, glide: 660 }),
  next: t => { tone(587.33, t, 0.07, { vol: 0.045 }); tone(880, t + 0.05, 0.1, { vol: 0.04 }); },
  tick: t => tone(1400, t, 0.025, { type: 'triangle', vol: 0.02 }),
  right: t => { tone(659.25, t, 0.14, { vol: 0.07 }); tone(987.77, t + 0.09, 0.26, { vol: 0.07 }); },
  wrong: t => tone(260, t, 0.22, { type: 'triangle', vol: 0.07, glide: 190 }),
  drop: t => tone(520, t, 0.09, { vol: 0.06, glide: 700 }),
  complete: t => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.09, 0.4, { vol: 0.07 })),
};
export function sfx(name) {
  if (!sound.on || !VOICES[name]) return;
  const now = performance.now();
  if (now - (last[name] || 0) < GAP[name]) return;
  last[name] = now;
  try { VOICES[name](ac().currentTime + 0.005); } catch {}
}
