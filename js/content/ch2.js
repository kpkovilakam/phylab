// Chapter 2 · Equations of Motion
import { h, s, at, btn, icon, quiz, sfx } from '../ui.js';
import { title, imageStep, videoStep, pickButtons, matchStep, loop, pill } from './common.js';

const IMG = 'assets/img/ch2/';
const txt = (x, y, t, a = {}) => s('text', { x, y, 'font-family': 'Fredoka', 'font-size': 14, fill: '#4A5873', ...a }, t);

/* ================= Topic 1 · Distance & Displacement ================= */
const riyaRoute = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('img', { src: IMG + 'route.webp', alt: 'Riya, two routes to school', style: { borderRadius: '16px' } }), 170, 110, 854, 317),
      at(h('div', { style: { fontSize: '24px', fontWeight: 500, textAlign: 'center' } }, 'Help Riya get to school. Which route is shorter?'), 0, 460, 1194));
    pickButtons(ctx, {
      opts: [{ label: 'Route A', x: 361, y: 520, w: 226, h: 64 }, { label: 'Route B', x: 607, y: 520, w: 226, h: 64 }],
      answer: 0, why: { 1: 'Not quite. Route B takes the long way round.' },
      right: 'Yes! Route A is the shorter path. That straight line is the displacement.', fbY: 618,
    });
  }
};

/* ================= Topic 2 · Velocity & Time ================= */
// A runner at a steady 5 m/s for 6 s, with both graphs drawing live.
const velocityGraphs = {
  render(ctx) {
    const c = ctx.content;
    c.append(title('Velocity & Time', 100));
    const V = 5, T = 6, D = V * T;
    const tx0 = 177, tx1 = 937;
    const track = s('svg', { width: 1194, height: 110, style: 'position:absolute;left:0;top:96px' });
    track.append(s('rect', { x: tx0 - 20, y: 34, width: tx1 - tx0 + 40, height: 34, rx: 17, fill: '#02153D' }));
    for (let m = 0; m <= D; m += 5) {
      const x = tx0 + (tx1 - tx0) * m / D;
      track.append(s('line', { x1: x, y1: 70, x2: x, y2: 80, stroke: '#8A94A8', 'stroke-width': 2 }), txt(x, 98, m + ' m', { 'text-anchor': 'middle' }));
    }
    const dot = s('circle', { cx: tx0, cy: 51, r: 12, fill: '#F4B942', stroke: '#fff', 'stroke-width': 3 });
    track.append(dot);
    const graph = (x0, label, yLabel, yMax, yTicks) => {
      const W = 420, H = 250, px = 56, py = 20, gw = W - px - 16, gh = H - py - 44;
      const g = s('svg', { width: W, height: H, style: `position:absolute;left:${x0}px;top:240px;background:#fff;border-radius:16px;border:2px solid #D5DBE6` });
      for (const v of yTicks) { const y = py + gh - gh * v / yMax; g.append(s('line', { x1: px, y1: y, x2: px + gw, y2: y, stroke: '#F3F6FA', 'stroke-width': 2 }), txt(px - 10, y + 5, v, { 'text-anchor': 'end', 'font-size': 13 })); }
      for (let t = 0; t <= T; t++) g.append(txt(px + gw * t / T, py + gh + 22, t, { 'text-anchor': 'middle', 'font-size': 13 }));
      g.append(s('line', { x1: px, y1: py, x2: px, y2: py + gh, stroke: '#02153D', 'stroke-width': 2 }),
        s('line', { x1: px, y1: py + gh, x2: px + gw, y2: py + gh, stroke: '#02153D', 'stroke-width': 2 }),
        txt(px + gw, py + gh + 40, 'time (s)', { 'text-anchor': 'end', 'font-size': 13 }),
        txt(px + 8, py + 12, yLabel, { 'font-size': 13 }));
      const path = s('polyline', { points: '', fill: 'none', stroke: '#0197AF', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      g.append(path);
      const wrap = h('div', {}, g, h('div', { class: 'abs', style: { left: x0 + 'px', top: '500px', width: W + 'px', textAlign: 'center', fontSize: '18px', fontWeight: 600 } }, label));
      return { wrap, plot: (t, y) => path.setAttribute('points', (path.getAttribute('points') + ` ${px + gw * t / T},${py + gh - gh * y / yMax}`).trim()), clear: () => path.setAttribute('points', '') };
    };
    const dg = graph(167, 'Displacement–time graph', 'displacement (m)', D, [0, 10, 20, 30]);
    const vg = graph(607, 'Velocity–time graph', 'velocity (m/s)', 10, [0, 5, 10]);
    const note = h('div', { class: 'abs', style: { left: 0, top: '546px', width: '1194px', textAlign: 'center', fontSize: '20px', fontWeight: 500, color: 'var(--teal)', opacity: 0, transition: 'opacity .3s' } },
      'Same velocity all the way: a straight rising line, and a flat line at 5 m/s.');
    const readout = h('div', { class: 'abs', style: { left: '1000px', top: '134px', fontSize: '18px', fontWeight: 600, width: '160px' } });
    c.append(track, dg.wrap, vg.wrap, note, readout);
    let stop;
    const play = () => {
      stop && stop(); dg.clear(); vg.clear(); note.style.opacity = 0;
      let lastPlot = -1;
      stop = loop(ctx, (dt, t) => {
        const tt = Math.min(T, t * 1.0);
        dot.setAttribute('cx', tx0 + (tx1 - tx0) * (V * tt) / D);
        readout.textContent = `t = ${tt.toFixed(1)} s`;
        if (tt - lastPlot >= 0.1 || tt === T) { dg.plot(tt, V * tt); vg.plot(tt, V); lastPlot = tt; }
        if (tt >= T) { note.style.opacity = 1; replay.style.visibility = 'visible'; return false; }
      });
      replay.style.visibility = 'hidden';
    };
    const replay = at(btn('Play again', { kind: 'secondary', icon: 'replay', onclick: play }), 1000, 236);
    c.append(replay);
    play();
  }
};

const riyaVelocity = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-title', style: { textAlign: 'center' } }, 'Riya runs 15 m in 3 s. What is her velocity?'), 0, 96, 1194),
      at(h('img', { src: IMG + 'run.webp', alt: 'Riya running to school', style: { borderRadius: '16px' } }), 40, 166, 700, 460));
    const given = at(h('div', { style: { background: '#fff', border: '2px solid var(--s200)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '28px', padding: '0 28px', fontSize: '18px' } },
      h('b', {}, 'Given:'), h('span', {}, 'Distance d = 15 m'), h('span', {}, 'Time t = 3 s')), 40, 642, 700, 64);
    c.append(given);
    const vals = ['2 m/s', '3 m/s', '5 m/s', '10 m/s'];
    const { fb } = pickButtons(ctx, {
      opts: vals.map((v, i) => ({ label: v, x: 780, y: 241 + i * 102, w: 374, h: 84 })),
      answer: 2, why: { 0: 'Not quite. Velocity = 15 m ÷ 3 s. Try again!', 1: 'Not quite. Velocity = 15 m ÷ 3 s. Try again!', 3: 'Not quite. Velocity = 15 m ÷ 3 s. Try again!' },
      fbY: 652, fbX: 760, fbW: 414,
      onRight: () => given.replaceChildren(h('b', {}, 'v = d ÷ t'), h('span', {}, '= 15 m ÷ 3 s'), h('b', { style: { color: 'var(--green)' } }, '= 5 m/s')),
    });
  }
};

/* ================= Topic 3 · Acceleration ================= */
// Ticker tape: dots dropped every 0.5 s. Equal gaps = steady, growing = speeding up, shrinking = slowing down.
const tickerTape = {
  render(ctx) {
    const c = ctx.content;
    c.append(title("Let's learn about acceleration", 100),
      at(h('div', { class: 'sub', style: { textAlign: 'center' } }, 'Each car drops a dot every half second. Watch the gaps.'), 0, 152, 1194));
    const L0 = 380, L1 = 1050, D = 16, T = 4;
    const lanes = [
      { name: 'Constant speed', tag: 'Zero acceleration', col: '#0197AF', x: t => 4 * t },
      { name: 'Speeding up', tag: 'Positive acceleration', col: '#2E7D32', x: t => t * t },
      { name: 'Slowing down', tag: 'Negative acceleration', col: '#C62828', x: t => 8 * t - t * t },
    ];
    const svg = s('svg', { width: 1194, height: 420, style: 'position:absolute;left:0;top:140px' });
    c.append(svg);
    const rows = lanes.map((ln, k) => {
      const y = 70 + k * 120;
      svg.append(s('text', { x: 147, y: y - 4, 'font-family': 'Fredoka', 'font-size': 20, 'font-weight': 600, fill: '#02153D' }, ln.name),
        s('rect', { x: L0 - 20, y: y - 22, width: L1 - L0 + 60, height: 44, rx: 22, fill: '#fff', stroke: '#D5DBE6', 'stroke-width': 2 }));
      const tag = s('text', { x: 147, y: y + 22, 'font-family': 'Fredoka', 'font-size': 16, fill: ln.col, opacity: 0 }, ln.tag);
      const marks = s('g'); const car = s('circle', { cx: L0, cy: y, r: 13, fill: ln.col, stroke: '#fff', 'stroke-width': 3 });
      svg.append(tag, marks, car);
      return { ln, y, tag, marks, car };
    });
    const note = at(h('div', { style: { textAlign: 'center', fontSize: '20px', fontWeight: 500, opacity: 0, transition: 'opacity .3s' } },
      'Acceleration = change in velocity ÷ time. Growing gaps mean speeding up, shrinking gaps mean slowing down.'), 147, 600, 900);
    c.append(note);
    let stop;
    const play = () => {
      stop && stop(); note.style.opacity = 0; replay.style.visibility = 'hidden';
      rows.forEach(r => { r.marks.replaceChildren(); r.tag.setAttribute('opacity', 0); r.car.setAttribute('cx', L0); });
      let nextMark = 0;
      stop = loop(ctx, (dt, t) => {
        const tt = Math.min(T, t * 0.8);
        rows.forEach(r => r.car.setAttribute('cx', L0 + (L1 - L0) * r.ln.x(tt) / D));
        if (tt >= nextMark - 1e-6) {
          rows.forEach(r => r.marks.append(s('circle', { cx: L0 + (L1 - L0) * r.ln.x(nextMark) / D, cy: r.y, r: 5, fill: '#02153D' })));
          sfx('tick'); nextMark += 0.5;
        }
        if (tt >= T) { rows.forEach(r => r.tag.setAttribute('opacity', 1)); note.style.opacity = 1; replay.style.visibility = 'visible'; return false; }
      });
    };
    const replay = at(btn('Play again', { kind: 'secondary', icon: 'replay', onclick: play }), 1010, 134);
    c.append(replay);
    play();
  }
};

export default {
  topics: [
    { steps: [
      imageStep(IMG + '2-1-1.webp'),
      riyaRoute,
      quiz({ n: 1, q: 'What is Distance?', options: ['Shortest path', 'Total path travelled', 'Straight line only'], answer: 1,
        why: { 0: 'Not quite. That’s displacement. Distance is the whole path.', 2: 'Not quite. Distance counts every turn, not a straight line.' } }),
    ] },
    { steps: [
      velocityGraphs,
      riyaVelocity,
      quiz({ n: 1, q: 'What is Velocity?', options: ['Distance / Time', 'Displacement / Time', 'Speed / Time'], answer: 1,
        why: { 0: 'Not quite. That’s speed. Velocity uses displacement.', 2: 'Not quite. Velocity uses displacement, not speed.' } }),
    ] },
    { steps: [
      tickerTape,
      imageStep(IMG + 'accel.webp'),
      quiz({ n: 1, q: 'What is acceleration?', options: ['Distance travelled by an object', 'Change in velocity with time', 'Speed of an object'], answer: 1,
        why: { 0: 'Not quite. That’s distance. Think change in velocity.', 2: 'Not quite. Acceleration is how fast velocity changes.' } }),
      matchStep({
        sub: 'Tap a term, then tap its match.',
        left: ['Acceleration', 'SI unit of velocity', 'Positive acceleration', 'Negative acceleration'],
        right: ['Speed decreases', 'm/s', 'Rate of change of velocity', 'Speed increases'],
        ans: [2, 1, 3, 0],
        rightOk: ['Correct! Acceleration is the rate of change of velocity.', 'Correct! Velocity is measured in m/s.', 'Correct! Positive acceleration speeds things up.', 'Correct! Negative acceleration slows things down.'],
        leftStyle: { background: 'var(--navy)', color: '#fff' }, rightStyle: { background: 'var(--amber)', color: 'var(--navy)' },
        top: 230, gap: 100, hgt: 72, lw: 320, rw: 320, lx: 200,
      }),
    ] },
  ],
};
