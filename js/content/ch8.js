// Chapter 8 · Sound
import { h, s, at, btn, icon, quiz, draggable, inside, moveTo, sfx } from '../ui.js';
import { title, videoStep, feedbackLine, pickButtons, band, loop } from './common.js';

const IMG = 'assets/img/ch8/';
const nq = (n, q, options, answer, why) => quiz({ n, q, options, answer, why });
const img = (src, alt, x, y, w, hh, style = {}) => at(h('img', { src: IMG + src, alt, style }), x, y, w, hh);

/* ---------- lesson sounds (part of the lesson, so they play even when UI sounds are off) ---------- */
let AC;
const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function alarm(seconds = 2.4) {
  const a = ac(), t0 = a.currentTime + 0.02, g = a.createGain();
  g.gain.value = 0.12; g.connect(a.destination);
  for (let t = 0; t < seconds; t += 0.25) {
    const o = a.createOscillator(), e = a.createGain();
    o.type = 'square'; o.frequency.value = (t * 4) % 2 < 1 ? 1320 : 1760;
    e.gain.setValueAtTime(0, t0 + t); e.gain.linearRampToValueAtTime(1, t0 + t + 0.01); e.gain.setValueAtTime(1, t0 + t + 0.17); e.gain.linearRampToValueAtTime(0, t0 + t + 0.2);
    o.connect(e).connect(g); o.start(t0 + t); o.stop(t0 + t + 0.22);
  }
}
function thunder(delay = 0) {
  const a = ac(), t = a.currentTime + delay, dur = 2.6, n = a.sampleRate * dur;
  const buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 6; }
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 260;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur);
}

/* ---------- shared visuals ---------- */
function soundWaves(x, y, dir, col = '#7B6BB5') { // three arcs, animated outward
  const svg = s('svg', { width: 90, height: 140, viewBox: '0 0 90 140', class: 'abs waves8', style: `left:${x}px;top:${y - 70}px;transform:scaleX(${dir})` });
  [0, 1, 2].forEach(i => svg.append(s('path', { d: `M${18 + i * 24} 30 Q ${40 + i * 24} 70 ${18 + i * 24} 110`, fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', style: `animation:wave8 1s ${i * 0.2}s infinite` })));
  return svg;
}
if (!document.getElementById('ch8css')) document.head.append(h('style', { id: 'ch8css' },
  '@keyframes wave8{0%{opacity:.15}40%{opacity:1}100%{opacity:.15}}@keyframes ring8{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}.ring8{animation:ring8 .12s infinite}@keyframes flash8{0%,100%{opacity:0}10%,30%{opacity:.85}20%{opacity:.2}}'));
const navyBg = c => c.append(band(70, 676, { background: 'var(--navy)' }));
const navyTitle = (t, y = 80) => at(h('div', { style: { color: '#fff', textAlign: 'center', fontSize: '28px', fontWeight: 600 } }, t), 0, y, 1194);
const whiteText = (t, x, y, w, extra = {}) => at(h('div', { style: { color: '#fff', fontSize: '22px', lineHeight: '32px', textAlign: 'center', ...extra } }, t), x, y, w);
const echoBg = c => c.append(band(70, 676, { background: 'linear-gradient(#EAF4FD, #CDE5FC 240px)' }),
  h('img', { src: IMG + 'echo-bg.webp', alt: '', class: 'abs', style: { left: 0, top: (310 - 70) + 'px', width: '1194px', height: '436px' } }));
const card = (kids, x, y, w, extra = {}) => at(h('div', { style: { background: 'rgba(255,255,255,.92)', borderRadius: '20px', padding: '18px 26px', boxShadow: '0 4px 0 rgba(2,21,61,.12)', ...extra } }, ...kids), x, y, w);

/* ================= Topic 1 · Propagation of sound ================= */
const vacuum = {
  render(ctx) {
    const c = ctx.content;
    const head = title('Vacuum Chamber', 90);
    const jar = img('jar.webp', 'Alarm clock inside a sealed glass jar with no air', 444, 186, 285, 321);
    const line = at(h('div', { style: { textAlign: 'center', fontSize: '24px', fontWeight: 600 } }, 'An alarm is inside a vacuum chamber. There is no air inside.'), 0, 540, 1194);
    c.append(head, jar, line);
    ctx.button('Play', () => {
      head.textContent = 'Alarm started'; jar.classList.add('ring8'); sfx('tap');
      line.textContent = 'Can you hear the sound?';
      c.append(img('kid-listen.webp', 'Girl listening', 900, 457, 224, 263));
      pickButtons(ctx, {
        opts: [{ label: 'Yes', x: 430, y: 600, w: 150, h: 56 }, { label: 'No', x: 614, y: 600, w: 150, h: 56 }],
        answer: 1, why: { 0: 'Not quite. The alarm is ringing, but there is no air to carry the sound.' },
        right: 'Right! Because sound needs a medium to travel.', fbY: 676,
      });
    }, 'play_arrow');
  }
};

const addMedium = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { style: { textAlign: 'center', fontSize: '26px', fontWeight: 600 } }, 'Now choose a medium'), 0, 80, 1194),
      at(h('div', { class: 'sub', style: { textAlign: 'center' } }, 'Drag a medium into the chamber'), 0, 340, 1194));
    const slot = at(h('div', { class: 'slot', style: { width: '170px', height: '143px', borderRadius: '20px', borderStyle: 'dashed' } }), 281, 410);
    const jar = img('jar.webp', 'Alarm in the chamber', 560, 400, 200, 225);
    const arrow = at(h('span', { class: 'ms', style: { fontSize: '48px', color: 'var(--s400)' } }, 'redo'), 470, 420);
    const msg = at(h('div', { style: { textAlign: 'center', fontSize: '26px', fontWeight: 600, color: 'var(--green)' } }), 0, 650, 1194);
    c.append(slot, arrow, jar, msg);
    const tiles = [['Air', 'air.webp', 373], ['Water', 'water.webp', 668]].map(([name, src, x]) => {
      const t = at(h('div', { class: 'chip', style: { width: '170px', height: '175px', background: '#fff', border: '2px solid var(--s200)', borderRadius: '20px', flexDirection: 'column', fontSize: '18px', color: 'var(--teal)', padding: '6px' } },
        h('img', { src: IMG + src, alt: '', style: { width: '150px', height: '126px', borderRadius: '14px', pointerEvents: 'none' } }), name), x, 140);
      t.home = { x, y: 70 }; t.name = name; c.append(t); return t;
    });
    let ringing = false;
    const ring = name => {
      if (ringing) return; ringing = true;
      alarm(2.4); jar.classList.add('ring8');
      const wl = soundWaves(470, 440, -1), wr = soundWaves(770, 440, 1);
      c.append(wl, wr);
      setTimeout(() => { jar.classList.remove('ring8'); wl.remove(); wr.remove(); ringing = false; }, 2500);
      ctx.button('Play again', () => ring(name), 'replay');
      setTimeout(() => ctx.next(), 2600);
    };
    tiles.forEach(t => draggable(t, { onDrop: (p, tap) => {
      if (!(tap || inside(p, slot, 50)) || slot.full) return moveTo(t, t.home.x, t.home.y);
      slot.full = true; moveTo(t, 281, 410 - 70 - 16); t.classList.add('placed'); sfx('drop');
      tiles.filter(o => o !== t).forEach(o => { o.style.opacity = .4; o.classList.add('placed'); });
      msg.textContent = `${t.name} is added! Press Play.`;
      ctx.button('Play', () => { msg.textContent = `${t.name} is added! Can you hear the alarm now?`; ring(t.name); }, 'play_arrow');
    } }));
    ctx.hideNext();
  }
};

const whyNow = {
  render(ctx) {
    const c = ctx.content;
    c.append(title('Why can you hear sound now?', 220),
      at(h('div', { style: { textAlign: 'center', fontSize: '26px', lineHeight: '38px', fontWeight: 500, color: 'var(--purple)' } },
        'Sound needs a medium to travel. Air carries sound from the alarm to our ears. Sound can also travel through water and solids, but never through a vacuum.'), 180, 320, 640),
      img('teacher.webp', 'Teacher', 860, 452, 290, 275));
  }
};

/* ================= Topic 2 · Speed of sound ================= */
const lightningPick = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    const flash = h('div', { class: 'abs', style: { left: 'calc(-1 * var(--gx))', right: 'calc(-1 * var(--gx))', top: 0, height: '676px', background: '#fff', opacity: 0, pointerEvents: 'none' } });
    c.append(navyTitle('Lightning & Thunder'), img('lightning.webp', 'Lightning in a stormy sky', 464, 150, 266, 315, { borderRadius: '12px' }),
      whiteText('Look at the sky! What do you see first?', 0, 490, 1194), img('kid-boy.webp', 'Boy looking up', 875, 356, 319, 390), flash);
    const { els } = pickButtons(ctx, {
      opts: [{ label: 'Lightning', x: 492, y: 550, w: 210, h: 52 }, { label: 'Thunder', x: 492, y: 614, w: 210, h: 52 }],
      answer: 0, why: { 1: 'Not quite. You see the flash first. Thunder comes later.' },
      right: 'Yes! You see the lightning first… now listen.', fbY: 690,
      style: { background: 'transparent', color: '#fff', border: '2px solid #fff', boxShadow: 'none', fontSize: '20px' },
      onRight: () => { flash.style.animation = 'flash8 .6s'; thunder(1.4); },
    });
    c.querySelector('.feedback').style.color = '#81C784';
  }
};

const letsLearn = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    const row = (ic, t, y) => at(h('div', { style: { border: '2px solid #fff', borderRadius: '14px', color: '#fff', fontSize: '22px', display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 24px' } },
      h('span', { class: 'ms', style: { color: 'var(--amber)' } }, ic), t), 330, y, 534);
    c.append(navyTitle('Let’s learn!'), row('bolt', 'Lightning is an electric discharge', 220), row('volume_up', 'Thunder is the sound produced by lightning', 320),
      whiteText('They happen at the same time, but…', 0, 440, 1194), img('kid-idea.webp', 'Boy with an idea', 0, 470, 270, 276));
  }
};

const lightVsThunder = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    c.append(navyTitle('Lightning vs Thunder'), img('lvt.webp', 'Lightning seen first, thunder heard later', 449, 150, 295, 350, { borderRadius: '12px' }),
      whiteText('Light travels faster than sound. So we see the lightning before we hear the thunder.', 147, 540, 900),
      whiteText('Light: about 300,000,000 m/s   ·   Sound in air: about 350 m/s', 147, 610, 900, { fontSize: '18px', color: 'var(--amber)' }));
  }
};

const speedOfSound = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    c.append(navyTitle('Speed of sound'), at(h('div', { style: { background: '#fff', borderRadius: '16px', textAlign: 'center', fontSize: '26px', lineHeight: '36px', padding: '18px', fontWeight: 500, color: 'var(--navy)' } },
      'Sound travels through air at about 350 m/s.'), 347, 220, 500),
      img('speaker.webp', 'Speaker', 532, 380, 129, 129), whiteText('Now let’s solve a problem!', 0, 540, 1194), img('kid-think.webp', 'Boy thinking', 798, 444, 396, 302));
  }
};

const problem = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    c.append(navyTitle('Problem'), img('storm.webp', 'Lightning over a house', 361, 140, 471, 314, { borderRadius: '12px' }),
      whiteText('A lightning strike is seen 8 seconds before the thunder is heard. If the speed of sound is 350 m/s, how far away is the lightning?', 247, 480, 700),
      img('kid-thought.webp', 'Boy wondering', 0, 578, 300, 168));
  }
};

const useFormula = {
  render(ctx) {
    const c = ctx.content; navyBg(c);
    const box = (kids, y, hh) => at(h('div', { style: { background: '#fff', borderRadius: '14px', textAlign: 'center', fontSize: '26px', lineHeight: '34px', color: 'var(--purple)', padding: '12px' } }, ...kids), 400, y, 394, hh);
    const ans = h('span', { style: { color: 'var(--red)', fontWeight: 700 } }, '?');
    c.append(navyTitle('Use the formula'), box(['Distance = Speed × Time', h('br'), 'd = v × t'], 150),
      whiteText(['Here, speed of sound v = 350 m/s', h('br'), 'Time t = 8 s'], 400, 290, 394, { textAlign: 'left', fontSize: '20px' }),
      box(['d = 350 × 8', h('br'), '= ', ans], 400), img('kid-math.webp', 'Boy doing maths', 845, 367, 349, 379));
    ctx.button('Show answer', () => { ans.textContent = '2800 m'; ans.style.color = 'var(--green)'; sfx('right'); ctx.next(); }, 'visibility');
  }
};

/* ================= Topic 3 · Echo ================= */
const echoIntro = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(at(h('div', { style: { textAlign: 'center', color: 'var(--purple)', fontSize: '48px', fontWeight: 600 } }, '(( Echo ))'), 0, 84, 1194),
      at(h('div', { style: { textAlign: 'center', fontSize: '24px', lineHeight: '34px', fontWeight: 500 } }, 'Reflection of sound', h('br'), 'Let’s explore how sound bounces back!'), 0, 160, 1194));
  }
};
const whatIsEcho = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(title('What is an echo?', 84),
      card(['An echo is the sound we hear again after sound waves bounce back from a hard surface.'], 247, 160, 700, { fontSize: '24px', lineHeight: '34px', textAlign: 'center', background: 'var(--navy)', color: '#fff' }));
  }
};
const howEcho = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(title('How does an echo happen?', 84));
    const svg = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
    c.append(svg);
    const label = at(h('div', { style: { fontSize: '24px', fontWeight: 600, textAlign: 'center', color: 'var(--navy)', background: 'rgba(255,255,255,.85)', borderRadius: '999px', padding: '8px 20px' } }), 397, 150, 400);
    c.append(label, card(['This is called reflection of sound.'], 397, 620, 400, { textAlign: 'center', fontSize: '20px', padding: '10px' }));
    const X0 = 400, X1 = 980, Y = 430 - 70;
    loop(ctx, (dt, t) => {
      const T = t % 4.4;
      svg.replaceChildren();
      const out = T < 2;
      const p = out ? T / 2 : Math.min(1, (T - 2) / 2);
      const x = out ? X0 + (X1 - X0) * p : X1 - (X1 - X0) * p;
      label.textContent = out ? 'Sound travels forward…' : 'Then it bounces back!';
      for (let i = 0; i < 3; i++) {
        const xx = x - (out ? 1 : -1) * i * 26, r = 40 + i * 10;
        const op = (1 - i * 0.3) * (out ? 1 : 0.75);
        svg.append(s('path', { d: out ? `M${xx} ${Y - r} Q ${xx + r * 0.6} ${Y} ${xx} ${Y + r}` : `M${xx} ${Y - r} Q ${xx - r * 0.6} ${Y} ${xx} ${Y + r}`, fill: 'none', stroke: out ? '#7B6BB5' : '#0197AF', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: op }));
      }
    });
  }
};
const examples = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(title('Examples of echo', 84));
    const tile = (k, y, inner) => at(h('div', { style: { borderRadius: '16px', overflow: 'hidden', background: '#fff', boxShadow: '0 4px 0 rgba(2,21,61,.15)', display: 'flex', alignItems: 'center' } }, ...inner), 397, y, 400, 150);
    c.append(
      at(h('img', { src: IMG + 'echo-ex0.webp', alt: 'In mountains', style: { borderRadius: '16px', boxShadow: '0 4px 0 rgba(2,21,61,.15)' } }), 442, 130, 310, 174),
      ...[['In large halls', 'Sound bounces off far walls and the ceiling.', 'stadium', 326], ['In wells', 'Shout into a deep well and the water sends it back.', 'water_drop', 494]].map(([t1, t2, ic, y]) =>
        tile(1, y, [h('span', { class: 'ms', style: { fontSize: '64px', color: 'var(--purple)', margin: '0 22px' } }, ic),
          h('div', {}, h('div', { style: { fontSize: '24px', fontWeight: 600 } }, t1), h('div', { class: 'small', style: { fontSize: '16px', marginTop: '4px', paddingRight: '16px' } }, t2))])));
  }
};

// Record the student's "Hello!" and play it back as an echo. Falls back to the recorded clip.
const echoMic = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    const head = title('Let’s try!', 84);
    const sub = at(h('div', { style: { textAlign: 'center', fontSize: '24px', fontWeight: 500 } }, 'Can you hear the echo?'), 0, 140, 1194);
    const hint = card(['Tap the mic and shout “Hello!”'], 397, 450, 400, { textAlign: 'center', fontSize: '22px', padding: '10px' });
    const mic = at(h('button', { 'aria-label': 'Microphone', style: { borderRadius: '50%', background: 'var(--purple)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 #2C184B', transition: 'background .2s, transform .1s' } }, icon('mic', 48)), 547, 530, 100, 100);
    const meter = at(h('div', { style: { height: '8px', borderRadius: '4px', background: 'var(--amber)', width: '0px', transition: 'width .05s' } }), 497, 650, 200);
    c.append(head, sub, hint, mic, meter);
    let busy = false, stream, raf;
    ctx.onLeave(() => { stream && stream.getTracks().forEach(t => t.stop()); cancelAnimationFrame(raf); });
    const say = t => { hint.firstChild.textContent = t; };
    const done = () => { busy = false; mic.style.background = 'var(--purple)'; meter.style.width = '0px'; sub.textContent = 'Here comes the echo!'; say('Hello… hello… hello… (tap the mic to try again)'); ctx.next(); };
    const fallback = () => {
      sub.textContent = 'Here comes the echo!'; say('Hello… hello… hello…');
      const a = new Audio('assets/audio/echo-hello.mp4'); a.play().catch(() => {});
      a.onended = () => { busy = false; mic.style.background = 'var(--purple)'; ctx.next(); };
      setTimeout(() => { busy = false; mic.style.background = 'var(--purple)'; ctx.next(); }, 9500);
    };
    mic.onclick = async () => {
      if (busy) return; busy = true;
      mic.style.background = '#E0A93A';
      try {
        if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('no mic');
        stream = stream || await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch { say('No microphone, so here’s one we recorded.'); return fallback(); }
      const a = ac();
      const srcNode = a.createMediaStreamSource(stream), an = a.createAnalyser(); an.fftSize = 512; srcNode.connect(an);
      const buf = new Uint8Array(an.fftSize);
      const level = () => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); meter.style.width = Math.min(200, m * 3) + 'px'; raf = requestAnimationFrame(level); };
      level();
      say('Listening… shout “Hello!”');
      const rec = new MediaRecorder(stream), chunks = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = async () => {
        cancelAnimationFrame(raf); srcNode.disconnect();
        try {
          const audio = await a.decodeAudioData(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer());
          const t0 = a.currentTime + 0.1;
          // the echo: three repeats coming back from the cliff, each quieter and duller
          [[0.0, 1], [0.7, 0.55], [1.4, 0.3], [2.1, 0.16]].forEach(([d, gain], i) => {
            if (i === 0) return; // don't replay the student's own voice
            const b = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
            b.buffer = audio; g.gain.value = gain * 1.4; f.type = 'lowpass'; f.frequency.value = 3200 - i * 700;
            b.connect(f).connect(g).connect(a.destination); b.start(t0 + d - 0.6);
          });
          sub.textContent = 'Here comes the echo!'; say('Hello… hello… hello…');
          setTimeout(done, (audio.duration + 2) * 1000);
        } catch { fallback(); }
      };
      rec.start(); setTimeout(() => rec.state === 'recording' && rec.stop(), 2200);
    };
    ctx.hideNext();
  }
};

const echoProblem = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(title('Problem time!', 84),
      card(['A sound echoes back after 2 seconds. Sound travels at 340 m/s. How far away is the wall?'], 247, 150, 700, { fontSize: '24px', lineHeight: '34px', textAlign: 'center' }));
    const sol = card([h('b', {}, 'Use the formula: '), 'Distance = (Speed × Time) ÷ 2'], 297, 330, 600, { fontSize: '22px', textAlign: 'center', background: 'var(--navy)', color: '#fff' });
    c.append(sol);
    ctx.button('Show solution', () => {
      sol.replaceChildren(h('div', { style: { textAlign: 'left', lineHeight: '34px' } },
        h('b', {}, 'Given: '), 'v = 340 m/s, t = 2 s', h('br'),
        h('b', {}, 'Why ÷ 2? '), 'The sound goes to the wall and back, so it travels the distance twice.', h('br'),
        'd = (v × t) ÷ 2 = (340 × 2) ÷ 2 = ', h('b', { style: { color: 'var(--amber)' } }, '340 m')));
      c.append(card(['The wall is 340 m away!'], 397, 600, 400, { textAlign: 'center', fontSize: '22px', fontWeight: 600, background: 'var(--navy)', color: '#fff', padding: '10px' }));
      sfx('right'); ctx.next();
    }, 'visibility');
  }
};

const takeaways = {
  render(ctx) {
    const c = ctx.content; echoBg(c);
    c.append(title('Key takeaways', 84),
      card([h('div', { style: { fontSize: '24px', lineHeight: '40px' } }, '• Echo = sound bouncing back', h('br'), '• It goes there and back', h('br'), '• d = (v × t) ÷ 2')], 447, 170, 400),
      card(['Echo? Halve it!'], 447, 600, 300, { textAlign: 'center', fontSize: '24px', fontWeight: 600, background: 'var(--navy)', color: '#fff', padding: '10px' }));
  }
};

export default {
  topics: [
    { steps: [
      videoStep({ heading: 'Propagation of sound', file: '8-1-1', points: [
        'Sound is made when something vibrates.',
        'The vibrations travel through a medium: a solid, a liquid or a gas.',
        'Sound cannot travel through empty space (a vacuum).'] }),
      vacuum, addMedium, whyNow,
    ] },
    { steps: [
      lightningPick, letsLearn, lightVsThunder, speedOfSound, problem, useFormula,
      nq(1, 'Thunder comes 8 s after the lightning. Sound travels at 350 m/s. How far away is the storm?', ['350 m', '2800 m', '1750 m', '3500 m'], 1,
        { 0: 'Not quite. That’s one second. Multiply by 8 s.', 2: 'Not quite. Use d = v × t = 350 × 8.', 3: 'Not quite. Check: 350 × 8 = 2800 m.' }),
    ] },
    { steps: [
      echoIntro, whatIsEcho, howEcho, examples, echoMic, echoProblem, takeaways,
      nq(1, 'What is the reflection of sound?', ['Bending of sound', 'Bouncing back of sound', 'Production of sound', 'Stopping of sound'], 1,
        { 0: 'Not quite. Bending is refraction. Reflection bounces back.', 2: 'Not quite. Reflection means sound bounces back.', 3: 'Not quite. Reflection means sound bounces back.' }),
      nq(2, 'What is an echo?', ['Repeated sound', 'Loud music', 'Soft sound', 'Noise'], 0,
        { 1: 'Not quite. An echo is a sound you hear again.', 2: 'Not quite. An echo is a sound you hear again.', 3: 'Not quite. An echo is a sound you hear again.' }),
      nq(3, 'A sound echoes back after 2 seconds. Sound travels at 340 m/s. How far away is the wall?', ['680 m', '340 m', '1020 m', '1360 m'], 1,
        { 0: 'Not quite. Sound goes there and back. Halve it!', 2: 'Not quite. Use d = (v × t) ÷ 2.', 3: 'Not quite. Use d = (v × t) ÷ 2.' }),
    ] },
  ],
};
