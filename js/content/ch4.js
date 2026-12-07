// Chapter 4 · Gravitation
import { h, s, at, btn, icon, quiz, draggable, sfx } from '../ui.js';
import { title, subtitle, videoStep, feedbackLine, loop } from './common.js';

const IMG = 'assets/img/ch4/';
const nq = (n, q, options, answer, why) => quiz({ n, q, options, answer, why });
const all = (msg, idx) => Object.fromEntries(idx.map(i => [i, msg]));

/* ================= Topic 1 · Universal law of gravitation ================= */
const gravityDistance = {
  render(ctx) {
    const c = ctx.content;
    const LINE_Y = 500, AX = 141, MIN = 300, MAX = 860;
    const line = at(h('div', { style: { background: 'var(--s400)', borderRadius: '3px' } }), AX, LINE_Y - 3, MAX - AX, 6);
    const dot = (L, col) => h('div', { style: { position: 'absolute', width: '36px', height: '36px', borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '16px', border: '3px solid #fff', boxShadow: '0 2px 6px rgba(2,21,61,.25)' } }, L);
    const dA = at(dot('A', 'var(--navy)'), AX - 18, LINE_Y - 18);
    const kidA = at(h('img', { src: IMG + 'kidA.webp', alt: 'Person A' }), 39, 179, 206, 264);
    // B: kid + dot move together
    const B = h('div', { class: 'abs', style: { width: '146px', height: '360px', top: (179 - 70) + 'px', touchAction: 'none', cursor: 'grab' } },
      h('img', { src: IMG + 'kidB.webp', alt: 'Person B', style: { width: '146px', height: '259px', marginTop: '5px' } }));
    const dB = dot('B', 'var(--purple)'); Object.assign(dB.style, { left: '55px', top: (LINE_Y - 179 - 18) + 'px' }); B.append(dB);
    // meter
    const meterBox = at(h('div', { style: { background: '#fff', border: '2px solid var(--s200)', borderRadius: '16px' } }), 950, 140, 180, 380);
    const bar = at(h('div', { style: { background: 'var(--s200)', borderRadius: '8px', overflow: 'hidden' } }), 1000, 205, 20, 290);
    const fill = h('div', { style: { position: 'absolute', left: 0, right: 0, bottom: 0, background: 'linear-gradient(var(--amber), var(--purple))', borderRadius: '8px', transition: 'height .08s' } });
    bar.append(fill);
    const val = at(h('div', { style: { fontSize: '16px', fontWeight: 600, color: 'var(--purple)', width: '100px' } }), 1032, 340);
    c.append(kidA, line, dA, B, meterBox,
      at(h('div', { style: { fontWeight: 600, fontSize: '18px' } }, 'Gravity'), 970, 152),
      at(h('div', { class: 'small' }, 'More'), 1032, 205), at(h('div', { class: 'small' }, 'Less'), 1032, 478), bar, val);
    const card = at(h('div', { style: { background: 'var(--navy)', color: '#fff', borderRadius: '20px', padding: '18px 26px', fontSize: '18px', lineHeight: '26px' } },
      'Drag B towards A, then far away. Watch the gravity meter. How does distance change the pull?'), 80, 580, 760);
    const fb = feedbackLine(560, 860, 300); fb.style.textAlign = 'left';
    c.append(card, fb);
    let near = false, far = false;
    const place = cx => {
      cx = Math.max(MIN, Math.min(MAX, cx));
      B.style.left = (cx - 73) + 'px'; B.style.top = (179 - 70) + 'px';
      const r = cx - AX, f = Math.min(1, (160 / r) ** 2);
      fill.style.height = Math.max(3, f * 100) + '%';
      val.textContent = f > 0.6 ? 'Strong pull' : f > 0.15 ? 'Medium pull' : 'Weak pull';
      if (f > 0.6) near = true; if (f < 0.06) far = true;
      return cx;
    };
    place(849); near = far = false;
    draggable(B, {
      onMove: p => place(p.x),
      onDrop: p => {
        const cx = place(p.x); B.style.top = (179 - 70) + 'px'; sfx('drop');
        if (near && far && !ctx.done) {
          ctx.done = true; fb.set(true, 'You got it! Closer means a stronger pull. Double the distance, a quarter of the pull.'); ctx.next();
        }
      },
    });
    ctx.hideNext();
  }
};

/* ================= Topic 2 · Mass and weight ================= */
const OBJECTS = [
  { name: 'Book', m: 1 }, { name: 'Ball', m: 0.5 }, { name: 'School bag', m: 5 }, { name: 'Apple', m: 0.2 }, { name: 'Teddy bear', m: 0.4 },
];
const earthMoon = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { style: { textAlign: 'center', fontSize: '20px', fontWeight: 500 } }, 'Tap an object to compare its weight on Earth and on the Moon.'), 0, 82, 1194));
    const panel = (src, x, label, g) => {
      const p = at(h('div', { style: { borderRadius: '20px', overflow: 'hidden', background: `url(${IMG + src}) center/cover` } }), x, 122, 505, 381);
      const read = h('div', { class: 'abs', style: { left: '16px', right: '16px', bottom: '16px', background: 'rgba(255,255,255,.94)', borderRadius: '14px', padding: '10px 16px', fontSize: '18px', lineHeight: '26px' } },
        h('b', {}, label), h('div', { class: 'small' }, `g = ${g} m/s²`));
      p.append(read); p.read = read; p.g = g; p.label = label; return p;
    };
    const E = panel('earth.webp', 80, 'On Earth', 9.8), M = panel('moon.webp', 609, 'On the Moon', 1.6);
    c.append(E, M);
    const tiles = OBJECTS.map((o, k) => {
      const t = at(h('button', { 'aria-label': o.name, style: { borderRadius: '18px', overflow: 'hidden', border: '3px solid transparent', padding: 0, lineHeight: 0, boxShadow: '0 4px 0 var(--s200)' } },
        h('img', { src: `${IMG}obj${k}.webp`, alt: o.name, style: { width: '125px', height: '141px' } })), 168 + k * 182, 548, 131, 147);
      t.onclick = () => {
        tiles.forEach(x => x.style.borderColor = 'transparent'); t.style.borderColor = 'var(--teal)';
        [E, M].forEach(p => {
          const w = (o.m * p.g).toFixed(o.m * p.g < 1 ? 2 : 1);
          p.read.replaceChildren(h('b', {}, `${p.label}: ${o.name}`),
            h('div', {}, `Mass ${o.m} kg`, h('span', { style: { color: 'var(--s400)' } }, '  ·  '), h('b', { style: { color: 'var(--teal)' } }, `Weight ${w} N`)),
            h('div', { class: 'small' }, `W = m × g = ${o.m} × ${p.g}`));
          p.read.classList.remove('fade-in'); void p.read.offsetWidth; p.read.classList.add('fade-in');
        });
        if (!ctx.seen) { ctx.seen = 1; ctx.next(); }
      };
      return t;
    });
    c.append(...tiles);
    ctx.hideNext();
  }
};

/* ================= Topic 3 · Acceleration due to gravity ================= */
const dropTest = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { style: { background: 'var(--navy)', color: '#fff', borderRadius: '16px', padding: '12px 22px', fontSize: '18px', textAlign: 'center' } },
      'Tap Drop. Which object lands first?'), 397, 170, 400));
    const FLOOR = 600, TOP = 300;
    const sets = [
      { x: 80, items: [['bottle-empty.webp', 'Empty bottle', 49, 112], ['bottle-full.webp', 'Full bottle', 49, 112]] },
      { x: 614, items: [['book.webp', 'Book', 126, 80], ['teddy.webp', 'Teddy bear', 86, 100]] },
    ];
    let doneCount = 0;
    const note = at(h('div', { style: { textAlign: 'center', fontSize: '18px', fontWeight: 500, color: 'var(--green)', opacity: 0, transition: 'opacity .3s' } },
      'They land together! Without air resistance, everything falls with the same acceleration, g = 9.8 m/s².'), 80, 232, 1034);
    c.append(note);
    sets.forEach(set => {
      const panel = at(h('div', { style: { background: '#fff', border: '2px solid var(--s200)', borderRadius: '20px' } }), set.x, 260, 500, 430);
      const floor = at(h('div', { style: { background: 'var(--s400)', borderRadius: '3px' } }), set.x + 30, FLOOR, 440, 6);
      const objs = set.items.map(([src, alt, w, hh], k) => {
        const el = at(h('img', { src: IMG + src, alt }), set.x + 130 + k * 190 - w / 2, TOP + 20, w, hh);
        el.h0 = hh; return el;
      });
      const tag = at(h('div', { style: { fontSize: '16px', fontWeight: 600, color: 'var(--green)', textAlign: 'center' } }), set.x, 268, 500);
      const drop = btn('Drop', { onclick: () => run() });
      const reset = h('button', { class: 'icon-btn', 'aria-label': 'Reset' }, icon('replay'));
      const ctrls = at(h('div', { style: { display: 'flex', gap: '16px', alignItems: 'center', justifyContent: 'center' } }, drop, reset), set.x, 620, 500);
      c.append(panel, floor, ...objs, tag, ctrls);
      let busy = false, counted = false;
      const put = y => objs.forEach(o => o.style.top = (y + (112 - o.h0) - 70) + 'px');
      reset.onclick = () => { if (!busy) { put(TOP + 20 - 0); tag.textContent = ''; } };
      const run = () => {
        if (busy) return; busy = true; tag.textContent = ''; put(TOP);
        const dist = FLOOR - 112 - TOP, G = dist * 2 / (0.75 ** 2);
        loop(ctx, (dt, t) => {
          const y = Math.min(dist, 0.5 * G * t * t);
          put(TOP + y);
          if (y >= dist) {
            busy = false; sfx('drop'); tag.textContent = 'Both landed at the same time!';
            if (!counted) { counted = true; doneCount++; }
            if (doneCount === 2) { note.style.opacity = 1; ctx.next(); }
            return false;
          }
        });
      };
    });
    ctx.hideNext();
  }
};

export default {
  topics: [
    { steps: [
      videoStep({ heading: 'What is gravity?', file: '4-1-1', points: [
        'Gravity is the force that pulls objects towards each other.',
        'Earth’s gravity pulls objects towards its centre.',
        'Every object with mass attracts every other object. More mass, stronger pull. More distance, weaker pull.'] }),
      gravityDistance,
      nq(1, 'What is gravity?', ['A force that pushes objects away', 'A force that attracts objects', 'A type of energy', 'A type of light'], 1,
        { 0: 'Not quite. Gravity never pushes. It always attracts.', 2: 'Not quite. Gravity is a force, not energy.', 3: 'Not quite. Gravity is a force that pulls things together.' }),
      nq(2, 'In which direction does Earth’s gravity pull objects?', ['Towards the sky', 'Towards the Earth’s centre', 'Towards the Sun', 'Sideways'], 1,
        { 0: 'Not quite. Things fall down, towards Earth’s centre.', 2: 'Not quite. Earth’s gravity pulls towards Earth’s centre.', 3: 'Not quite. Gravity pulls straight towards Earth’s centre.' }),
      nq(3, 'What happens to gravitational force when the distance between two objects increases?', ['It increases', 'It decreases', 'It remains the same', 'It becomes zero immediately'], 1,
        { 0: 'Not quite. Farther apart means a weaker pull.', 2: 'Not quite. The pull gets weaker with distance.', 3: 'Not quite. It gets weaker, but never zero.' }),
      nq(4, 'What happens when the mass of an object increases? (The other object’s mass and the distance stay the same.)', ['Gravitational force remains the same', 'Gravitational force decreases', 'Gravitational force increases', 'Gravity disappears'], 2,
        { 0: 'Not quite. More mass means a stronger pull.', 1: 'Not quite. More mass means a stronger pull.', 3: 'Not quite. More mass means a stronger pull, not none.' }),
      nq(5, 'Which objects attract each other due to gravity?', ['Only planets', 'Only stars', 'All objects having mass', 'Only objects on Earth'], 2,
        all('Not quite. Every object with mass attracts every other.', [0, 1, 3])),
    ] },
    { steps: [
      videoStep({ heading: 'Mass and weight', file: '4-2-1', points: [
        'Mass is the amount of matter in an object. It is measured in kilograms (kg) and is the same everywhere.',
        'Weight is the force of gravity on an object: W = m × g. It is measured in newtons (N).',
        'The Moon’s gravity is about 1/6 of Earth’s, so you weigh less there, but your mass stays the same.'] }),
      earthMoon,
      nq(1, 'What is mass?', ['The amount of matter in an object', 'The force acting on an object', 'The speed of an object', 'The weight of an object'], 0,
        { 1: 'Not quite. Weight is a force. Mass is the amount of matter.', 2: 'Not quite. Mass is the amount of matter in an object.', 3: 'Not quite. That’s weight. Mass is the amount of matter.' }),
      nq(2, 'What is weight?', ['Amount of matter in an object', 'The volume of an object', 'The gravitational force acting on an object', 'The density of an object'], 2,
        { 0: 'Not quite. That’s mass. Weight is gravity’s pull on it.', 1: 'Not quite. Weight is the force of gravity on an object.', 3: 'Not quite. Weight is the force of gravity on an object.' }),
      nq(3, 'If the mass of an object increases, what happens to its weight at the same place?', ['Weight decreases', 'Weight increases', 'Weight becomes zero', 'Weight remains the same'], 1,
        all('Not quite. More mass means more weight (W = m × g).', [0, 2, 3])),
    ] },
    { steps: [
      videoStep({ heading: 'Acceleration due to gravity', file: '4-3-1', points: [
        'A falling object speeds up because gravity pulls on it.',
        'This acceleration is called g. Near Earth, g is about 9.8 m/s².',
        'Without air resistance, heavy and light objects fall with the same acceleration.'] }),
      dropTest,
      nq(1, 'What is acceleration due to gravity?', ['Change in velocity due to gravity', 'Change in colour', 'Change in mass', 'Change in shape'], 0,
        all('Not quite. g is how velocity changes as things fall.', [1, 2, 3])),
      nq(2, 'What is the approximate value of gravity on Earth?', ['5.8 m/s²', '7.8 m/s²', '9.8 m/s²', '12 m/s²'], 2,
        all('Not quite. Near Earth, g is about 9.8 m/s².', [0, 1, 3])),
      nq(3, 'Which object experiences acceleration due to gravity?', ['Only falling objects', 'All objects near Earth', 'A flying bird', 'A moving car'], 1,
        all('Not quite. Gravity pulls on every object near Earth.', [0, 2, 3])),
    ] },
  ],
};
