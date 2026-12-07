// Chapter 3 · Laws of Motion
import { h, s, at, btn, quiz, sfx } from '../ui.js';
import { title, videoStep, band, loop, gx } from './common.js';

const IMG = 'assets/img/ch3/';

function busSVG() {
  const g = s('svg', { width: 240, height: 112, viewBox: '0 0 240 112' });
  g.append(
    s('rect', { x: 8, y: 6, width: 226, height: 84, rx: 16, fill: '#F7B81B' }),
    s('rect', { x: 8, y: 62, width: 226, height: 6, fill: '#02153D', opacity: .8 }),
    s('rect', { x: 4, y: 74, width: 16, height: 14, rx: 4, fill: '#02153D' }),
    s('rect', { x: 222, y: 74, width: 16, height: 14, rx: 4, fill: '#02153D' }),
    s('circle', { cx: 16, cy: 18, r: 4, fill: '#E53935' }));
  [[20, 16, 26], [56, 16, 32], [96, 16, 32], [136, 16, 32], [176, 16, 32]].forEach(([x, y, w]) =>
    g.append(s('rect', { x, y, width: w, height: 32, rx: 6, fill: '#DDF1FA', stroke: '#02153D', 'stroke-width': 2 })));
  const wheel = cx => { const w = s('g'); w.append(s('circle', { cx, cy: 92, r: 18, fill: '#1B1B1B' }), s('circle', { cx, cy: 92, r: 8, fill: '#BDBDBD' })); return w; };
  g.append(wheel(52), wheel(190));
  return g;
}

/* ===== Topic 1 · Move it, stop it (ball, then bus) ===== */
const motionSim = ({ thing }) => ({
  render(ctx) {
    const c = ctx.content;
    const isBall = thing === 'ball';
    const W = isBall ? 110 : 240, H = isBall ? 104 : 112;
    const GROUND = 453 - 70;
    const head = title(isBall ? 'Move the ball!' : 'Move the bus!', 96);
    const hint = at(h('div', { class: 'sub', style: { textAlign: 'center' } }, isBall ? 'The ball is at rest. Press Start to give it a push.' : 'The bus is parked. Press Start to drive it.'), 0, 150, 1194);
    c.append(band(453, 293, { background: 'var(--navy)' }), head, hint);
    const obj = isBall ? h('img', { src: IMG + 'ball.webp', alt: 'Ball', style: { width: W + 'px', height: H + 'px' } }) : h('div', {}, busSVG());
    Object.assign(obj.style, { position: 'absolute', left: (1194 - W - 60) + 'px', top: (GROUND - H) + 'px', willChange: 'transform' });
    c.append(obj);
    const result = at(h('div', { style: { textAlign: 'center', fontSize: '22px', lineHeight: '30px', fontWeight: 500, color: '#fff' } }), 147, 500, 900);
    const action = at(btn('START', { kind: 'amber' }), 487, 586, 220);
    c.append(action, result);
    let x = 1194 - W - 60, v = 0, rot = 0, braking = false, state = 'rest', stops = 0;
    const SPEED = isBall ? 300 : 360;
    loop(ctx, dt => {
      if (state === 'moving') v = Math.min(SPEED, v + SPEED * 3 * dt);
      if (braking) { v = Math.max(0, v - SPEED * 2.5 * dt); if (v === 0) { braking = false; stopped(); } }
      x -= v * dt;
      const left = -gx() - W - 10, right = 1194 + gx() + 10;
      if (x < left) x = right;
      if (isBall) rot -= v * dt / (W / 2) * 57.3;
      obj.style.left = x + 'px';
      if (isBall) obj.style.transform = `rotate(${rot}deg)`;
    });
    const stopped = () => {
      state = 'rest'; stops++;
      head.textContent = isBall ? 'The ball stopped!' : 'The bus stopped!';
      hint.textContent = '';
      result.textContent = isBall
        ? 'It kept rolling until you stopped it. A force starts motion, and a force stops it.'
        : 'It kept going until the brakes stopped it. Without a force, it would never stop.';
      action.style.visibility = 'visible';
      action.lastChild.textContent = 'START';
      ctx.next();
    };
    action.onclick = () => {
      if (state === 'rest') {
        state = 'moving'; result.textContent = '';
        head.textContent = isBall ? 'Stop the ball!' : 'Stop the bus!';
        hint.textContent = isBall ? 'It keeps rolling on its own. Press Stop.' : 'It keeps moving on its own. Press Stop.';
        action.textContent = 'STOP';
      } else if (state === 'moving') {
        state = 'braking'; braking = true; action.style.visibility = 'hidden';
      }
    };
    ctx.hideNext();
  }
});

/* ===== Topic 2 · Same push, different mass ===== */
function carSVG(body, dark) { // top-down car facing right
  const g = s('svg', { width: 150, height: 80, viewBox: '0 0 150 80' });
  [[30, 6], [110, 6], [30, 74], [110, 74]].forEach(([x, y]) => g.append(s('rect', { x: x - 14, y: y - 6, width: 28, height: 12, rx: 4, fill: '#111' })));
  g.append(s('rect', { x: 4, y: 8, width: 142, height: 64, rx: 24, fill: body, stroke: dark, 'stroke-width': 3 }),
    s('path', { d: 'M92 18 Q112 40 92 62 L80 56 Q92 40 80 24 Z', fill: '#DDF1FA', stroke: dark, 'stroke-width': 2 }),
    s('path', { d: 'M36 20 Q24 40 36 60 L46 54 Q38 40 46 26 Z', fill: '#DDF1FA', stroke: dark, 'stroke-width': 2 }),
    s('rect', { x: 50, y: 22, width: 28, height: 36, rx: 8, fill: body, stroke: dark, 'stroke-width': 2 }),
    s('circle', { cx: 140, cy: 20, r: 4, fill: '#FFF3B0' }), s('circle', { cx: 140, cy: 60, r: 4, fill: '#FFF3B0' }));
  return g;
}

const carRace = {
  render(ctx) {
    const c = ctx.content;
    c.append(title('Try to move the cars!', 96),
      at(h('div', { class: 'sub', style: { textAlign: 'center' } }, 'Both cars get the same push. Which one speeds up faster?'), 0, 146, 1194));
    const road = y => {
      const r = band(y, 104, { background: '#1D1D1D', borderTop: '4px solid #E0A93A', borderBottom: '4px solid #E0A93A' });
      r.append(h('div', { class: 'abs', style: { left: 0, right: 0, top: '48px', height: '0', borderTop: '4px dashed #fff' } }));
      return r;
    };
    const lanes = [
      { y: 246, label: '0.5 kg', m: 0.5, col: ['#E53935', '#8E1B19'] },
      { y: 483, label: '1 kg', m: 1, col: ['#FFD21F', '#9C7A00'] },
    ];
    const END = 1194 - 180, START_X = 20, F = 1;
    lanes.forEach(l => {
      c.append(road(l.y), at(h('div', { style: { fontSize: '20px', fontWeight: 700 } }, l.label), 44, l.y - 46));
      l.car = at(h('div', { 'aria-label': l.label + ' car' }, carSVG(...l.col)), START_X, l.y + 12, 150, 80);
      l.tag = at(h('div', { class: 'tag', style: { background: '#fff', color: 'var(--navy)', fontSize: '18px', visibility: 'hidden' } }), 760, l.y - 50);
      c.append(l.car, l.tag);
    });
    const note = at(h('div', { style: { fontSize: '20px', lineHeight: '28px', fontWeight: 500, width: '760px' } }), 80, 610);
    const go = at(btn('START', { kind: 'amber' }), 874, 616, 244);
    c.append(note, go);
    const run = () => {
      go.style.visibility = 'hidden'; note.textContent = '';
      lanes.forEach(l => { l.done = false; l.tag.style.visibility = 'hidden'; l.car.style.left = START_X + 'px'; });
      const K = 420; // px per s² for 1 N on 1 kg
      loop(ctx, (dt, t) => {
        let all = true;
        lanes.forEach(l => {
          if (l.done) return;
          const a = F / l.m * K, x = START_X + 0.5 * a * t * t;
          if (x >= END) {
            l.done = true; l.car.style.left = END + 'px'; sfx('drop');
            l.tag.textContent = `Finished in ${t.toFixed(1)} s`;
            l.tag.style.visibility = 'visible';
          } else { l.car.style.left = x + 'px'; all = false; }
        });
        if (all) {
          note.textContent = 'Same force: the lighter 0.5 kg car gets twice the acceleration, so it wins.';
          go.lastChild.textContent = 'RACE AGAIN'; go.style.visibility = 'visible';
          ctx.next(); return false;
        }
      });
    };
    go.onclick = run;
    ctx.hideNext();
  }
};

/* ===== Topic 3 · Ball hits a wall ===== */
const wallBounce = {
  render(ctx) {
    const c = ctx.content;
    c.append(band(70, 676, { background: 'linear-gradient(#84959B 0, #ACB19F 465px, #62CE11 465px, #78C324 676px)' }),
      h('img', { src: 'assets/img/ch3/wall.webp', alt: '', class: 'abs', style: { left: 0, top: 0, width: '1194px', height: '676px' } }));
    const B = 90, Y = 560 - B, WALL = 930;
    const ball = h('img', { src: IMG + 'ball.webp', alt: 'Ball', class: 'abs', style: { width: B + 'px', height: B * 0.94 + 'px', left: '80px', top: Y + 'px' } });
    const arrow = (txt, col, dir) => h('div', { class: 'abs fade-in', style: { top: '300px', left: dir < 0 ? '640px' : '700px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', color: '#fff', fontWeight: 600, fontSize: '18px' } },
      h('div', { class: 'tag', style: { background: col } }, txt),
      h('span', { class: 'ms', style: { fontSize: '56px', color: col } }, dir > 0 ? 'arrow_forward' : 'arrow_back'));
    const labels = h('div', {});
    const note = at(h('div', { style: { textAlign: 'center', fontSize: '22px', fontWeight: 600, color: 'var(--navy)', background: 'rgba(255,255,255,.85)', borderRadius: '16px', padding: '10px 18px', visibility: 'hidden' } },
      'The ball pushes the wall (action). The wall pushes back just as hard (reaction).'), 147, 190, 900);
    const replay = at(btn('Watch again', { kind: 'secondary', icon: 'replay' }), 520, 630);
    c.append(ball, labels, note, replay);
    const play = () => {
      replay.style.visibility = 'hidden'; note.style.visibility = 'hidden'; labels.replaceChildren();
      let x = 80, v = 520, rot = 0, hit = false;
      loop(ctx, (dt, t) => {
        x += v * dt; rot += v * dt / (B / 2) * 57.3;
        if (!hit && x + B >= WALL) {
          hit = true; x = WALL - B; v = -v * 0.75; sfx('drop');
          labels.replaceChildren(arrow('Action', '#472878', 1), arrow('Reaction', '#C62828', -1));
          labels.lastChild.style.left = '560px'; labels.firstChild.style.left = '720px';
          note.style.visibility = 'visible'; ctx.next();
        }
        if (hit) v *= Math.pow(0.25, dt);
        ball.style.left = x + 'px'; ball.style.transform = `rotate(${rot}deg)`;
        if (hit && Math.abs(v) < 30) { replay.style.visibility = 'visible'; return false; }
      });
    };
    replay.onclick = play;
    ctx.hideNext();
    setTimeout(play, 500);
  }
};

const restVideo = videoStep({ heading: 'Objects stay at rest', file: '3-1-5', points: [
  'Every object stays at rest unless a force acts on it.',
  'A ball on the ground will not start rolling by itself.',
  'You need a push or a pull to make it move.'] });
const inertiaVideo = videoStep({ heading: 'The law of inertia', file: '3-1-9', points: [
  'A moving object keeps moving in a straight line at the same speed unless a force acts on it.',
  'This tendency to resist a change in motion is called inertia.',
  'When a bus stops suddenly, your body keeps moving forward.'] });
const forceVideo = videoStep({ heading: 'Force, mass and acceleration', file: '3-2-3', points: [
  'Force = mass × acceleration (F = m a).',
  'The same force gives a lighter object a bigger acceleration.',
  'A bigger force gives the same object a bigger acceleration.'] });
const actionVideo = videoStep({ heading: 'Action and reaction', file: '3-3-3', points: [
  'For every action, there is an equal and opposite reaction.',
  'The two forces act on different objects.',
  'A swimmer pushes water back, and the water pushes the swimmer forward.'] });

export default {
  topics: [
    { steps: [
      motionSim({ thing: 'ball' }), restVideo, motionSim({ thing: 'bus' }), inertiaVideo,
      quiz({ n: 1, q: 'What is inertia?', options: ['The ability of an object to move faster', 'The tendency of an object to resist a change in its state of motion', 'The force that stops an object'], answer: 1,
        why: { 0: 'Not quite. Inertia isn’t speed. It’s resisting a change.', 2: 'Not quite. Inertia isn’t a force. It’s resisting a change.' } }),
      quiz({ n: 2, q: 'What happens when a moving bus suddenly stops?', options: ['Passengers lean backward', 'Passengers lean forward', 'Passengers remain completely still'], answer: 1,
        why: { 0: 'Not quite. Your body keeps moving forward when the bus stops.', 2: 'Not quite. Your body keeps moving, so you lean forward.' } }),
      quiz({ n: 3, q: 'Newton’s First Law is also known as:', options: ['Law of Inertia', 'Law of Acceleration', 'Law of Action and Reaction'], answer: 0,
        why: { 1: 'Not quite. That’s the second law. The first is about inertia.', 2: 'Not quite. That’s the third law. The first is about inertia.' } }),
    ] },
    { steps: [
      carRace, forceVideo,
      quiz({ n: 1, q: 'When the same force is applied to two cars, which car accelerates more?', options: ['The heavier car', 'The lighter car', 'Both accelerate equally'], answer: 1,
        why: { 0: 'Not quite. Same force + more mass = less acceleration.', 2: 'Not quite. The lighter car speeds up more.' } }),
      quiz({ n: 2, q: 'What happens when the mass of an object increases while the applied force remains the same?', options: ['Acceleration increases', 'Acceleration decreases', 'Acceleration remains the same'], answer: 1,
        why: { 0: 'Not quite. More mass with the same force = less acceleration.', 2: 'Not quite. Acceleration drops when mass goes up.' } }),
      quiz({ n: 3, q: 'What happens to the acceleration of a car when a greater force is applied to it, while its mass remains the same?', options: ['Acceleration increases', 'Acceleration decreases', 'Acceleration remains the same'], answer: 0,
        why: { 1: 'Not quite. More force means more acceleration.', 2: 'Not quite. A bigger push gives a bigger acceleration.' } }),
    ] },
    { steps: [
      wallBounce, actionVideo,
      quiz({ n: 1, q: 'When you push a wall, what does the wall do?', options: ['Nothing. Walls can’t push.', 'It pushes back on you with equal force', 'It pushes back with a smaller force'], answer: 1,
        why: { 0: 'Not quite. Walls push back with an equal force.', 2: 'Not quite. The reaction is always equal, never smaller.' } }),
      quiz({ n: 2, q: 'A swimmer pushes water backwards. What happens?', options: ['The swimmer moves backwards', 'The water pushes the swimmer forward', 'Nothing moves'], answer: 1,
        why: { 0: 'Not quite. The water pushes back, so the swimmer moves forward.', 2: 'Not quite. Pushing water back pushes you forward.' } }),
      quiz({ n: 3, q: 'Newton’s Third Law is also known as:', options: ['Law of Action and Reaction', 'Law of Inertia', 'Law of Acceleration'], answer: 0,
        why: { 1: 'Not quite. That’s the first law. The third is action–reaction.', 2: 'Not quite. That’s the second law. The third is action–reaction.' } }),
    ] },
  ],
};
