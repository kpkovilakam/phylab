// Chapter 5 · Buoyant Force
import { h, s, at, btn, icon, quiz, draggable, inside, moveTo, sfx } from '../ui.js';
import { title, feedbackLine, band, loop } from './common.js';

const IMG = 'assets/img/ch5/';
const nq = (n, q, options, answer, why) => quiz({ n, q, options, answer, why });
const all = (msg, idx) => Object.fromEntries(idx.map(i => [i, msg]));
const WATER = '#8FD3F4', WATER_DEEP = '#4FB3E8';

// Small tank animation used on the intro screens: a block that floats (bobs) or sinks.
function tankAnim(ctx, kind) {
  const W = 330, H = 420;
  const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  const wy = 170;
  svg.append(s('rect', { x: 30, y: 90, width: 270, height: 300, rx: 10, fill: '#fff', stroke: '#8A94A8', 'stroke-width': 3 }),
    s('rect', { x: 33, y: wy, width: 264, height: 217, fill: WATER, opacity: .85 }));
  const block = s('g');
  block.append(s('rect', { x: -40, y: -40, width: 80, height: 80, rx: 6, fill: kind === 'sink' ? '#9AA3AE' : '#B5835A', stroke: '#02153D', 'stroke-width': 2 }));
  const up = s('g', { opacity: 0 });
  up.append(s('line', { x1: 0, y1: 70, x2: 0, y2: 10, stroke: '#2E7D32', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    s('polyline', { points: '-12,24 0,8 12,24', fill: 'none', stroke: '#2E7D32', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const lab = s('text', { x: 0, y: 100, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-size': 16, 'font-weight': 600, fill: '#2E7D32', opacity: 0 }, 'Buoyant force');
  const g = s('g'); g.append(up, block, lab); svg.append(g);
  loop(ctx, (dt, t) => {
    const T = t % 6;
    let y;
    if (kind === 'sink') y = T < 1 ? 40 : Math.min(345, 40 + (T - 1) ** 2 * 150);
    else y = T < 1 ? 40 + 0 : T < 1.6 ? 40 + (T - 1) ** 2 * 400 : wy + 6 + Math.sin((T - 1.6) * 3) * 8 * Math.exp(-(T - 1.6) * 0.6);
    g.setAttribute('transform', `translate(165 ${y})`);
    const inWater = y + 40 > wy;
    up.setAttribute('opacity', inWater ? 1 : 0); lab.setAttribute('opacity', inWater && kind !== 'sink' ? 1 : 0);
  });
  return svg;
}

// Intro: text card on the left, a short video (when added) or the tank animation on the right.
const intro = (heading, text, kind, file) => ({
  render(ctx) {
    const c = ctx.content;
    c.append(title(heading, 108, 80, 600, 'left'),
      at(h('div', { style: { background: '#fff', borderRadius: '20px', padding: '26px 30px', fontSize: '22px', lineHeight: '32px', boxShadow: '0 4px 0 var(--s200)' } }, text), 80, 240, 560));
    const box = at(h('div', { style: { borderRadius: '24px', overflow: 'hidden', background: kind === 'image' ? '#fff' : '#DDF4FB', display: 'flex', alignItems: 'center', justifyContent: 'center' } }), 733, 128, 380, 560);
    c.append(box);
    const fallback = () => box.replaceChildren(kind === 'image' ? h('img', { src: IMG + 'archimedes.webp', alt: 'Archimedes’ principle with a spring balance', style: { width: '370px' } }) : tankAnim(ctx, kind));
    if (!file) return fallback();
    fetch(`assets/video/${file}.mp4`, { method: 'HEAD' }).then(r => r.ok
      ? box.replaceChildren(h('video', { src: `assets/video/${file}.mp4`, controls: '', playsinline: '', style: { width: '100%', height: '100%', objectFit: 'cover' } }))
      : fallback()).catch(fallback);
  }
});

function waterBand(top) {
  const b = band(top, 746 - top, { background: `linear-gradient(${WATER}, ${WATER_DEEP})` });
  return b;
}

/* ================= Topic 1 · Pool ball ================= */
const poolBall = {
  render(ctx) {
    const c = ctx.content;
    const SURF = 420, R = 80, WEIGHT = 6, FMAX = 20; // full ball under water = 20 N of buoyant force
    c.append(waterBand(SURF));
    const card = (label, y) => {
      const v = h('div', { style: { fontSize: '26px', fontWeight: 700 } });
      c.append(at(h('div', { style: { background: '#fff', borderRadius: '16px', textAlign: 'center', padding: '10px', boxShadow: '0 4px 0 rgba(2,21,61,.12)' } },
        h('div', { class: 'small', style: { fontSize: '16px' } }, label), v), 900, y, 190, 84));
      return v;
    };
    const bf = card('Buoyant force', 372), wt = card('Weight', 474); wt.textContent = WEIGHT + ' N';
    const arrows = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
    const upA = s('line', { stroke: '#2E7D32', 'stroke-width': 6, 'stroke-linecap': 'round' }), dnA = s('line', { stroke: '#C62828', 'stroke-width': 6, 'stroke-linecap': 'round' });
    const upH = s('polyline', { fill: 'none', stroke: '#2E7D32', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const dnH = s('polyline', { fill: 'none', stroke: '#C62828', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    arrows.append(upA, upH, dnA, dnH);
    const ball = h('img', { src: IMG + 'ball.webp', alt: 'Beach ball', class: 'abs', style: { width: 2 * R + 'px', height: 2 * R + 'px', touchAction: 'none', cursor: 'grab', zIndex: 2 } });
    const hint = at(h('div', { style: { background: '#fff', borderRadius: '999px', padding: '12px 24px', fontSize: '18px', display: 'flex', gap: '10px', alignItems: 'center' } }, icon('swipe'), 'Drag the ball deeper and see what happens!'), 330, 620);
    const fb = feedbackLine(560, 80, 760);
    c.append(ball, arrows, hint, fb);
    let cx = 515, cy = 220 - 70 + R, vy = 0, dragging = false, deep = false;
    const frac = () => { const hh = Math.max(0, Math.min(2 * R, cy + R - (SURF - 70))); return hh * hh * (3 * R - hh) / (4 * R ** 3); };
    const draw = () => {
      ball.style.left = cx - R + 'px'; ball.style.top = cy - R + 'px';
      const F = FMAX * frac();
      bf.textContent = F.toFixed(1) + ' N';
      const L = F * 7;
      const ut = cy - R - 6; upA.setAttribute('x1', cx); upA.setAttribute('x2', cx); upA.setAttribute('y1', ut); upA.setAttribute('y2', ut - L);
      upH.setAttribute('points', L > 8 ? `${cx - 12},${ut - L + 12} ${cx},${ut - L} ${cx + 12},${ut - L + 12}` : '');
      upA.style.opacity = L > 8 ? 1 : 0;
      const Lw = WEIGHT * 7;
      const db = cy + R + 6; dnA.setAttribute('x1', cx); dnA.setAttribute('x2', cx); dnA.setAttribute('y1', db); dnA.setAttribute('y2', db + Lw);
      dnH.setAttribute('points', `${cx - 12},${db + Lw - 12} ${cx},${db + Lw} ${cx + 12},${db + Lw - 12}`);
    };
    draw();
    draggable(ball, {
      onStart: () => { dragging = true; vy = 0; },
      onMove: p => { cx = Math.max(R, Math.min(860 - R, p.x)); cy = Math.max(R + 20, Math.min(640, p.y)); draw(); if (frac() > 0.8) deep = true; },
      onDrop: p => {
        dragging = false; cx = Math.max(R, Math.min(860 - R, p.x)); cy = Math.max(R + 20, Math.min(640, p.y));
        if (deep && !ctx.done) {
          ctx.done = true; hint.style.visibility = 'hidden';
          fb.set(true, 'The deeper it goes, the more water it pushes aside, and the bigger the upward push. Let go and it pops up!');
          ctx.next();
        }
      },
    });
    // simple physics: weight down, buoyancy up, water drag
    loop(ctx, dt => {
      if (dragging) return;
      const net = FMAX * frac() - WEIGHT; // N, up positive
      vy += (-net * 45) * dt; // scaled
      vy *= frac() > 0 ? Math.pow(0.02, dt) : 1;
      cy += vy * dt;
      if (cy > 640) { cy = 640; vy = 0; }
      draw();
    });
    ctx.hideNext();
  }
};

/* ================= Topic 2 · Ship cargo ================= */
function shipSVG(n) {
  const g = s('svg', { width: 400, height: 220, viewBox: '0 0 400 220', style: 'overflow:visible' });
  // cargo boxes stacked on deck
  for (let i = 0; i < n; i++) {
    const col = i % 5, row = Math.floor(i / 5);
    g.append(s('rect', { x: 110 + col * 40, y: 96 - row * 34, width: 36, height: 32, rx: 3, fill: '#D99A52', stroke: '#7A4B1D', 'stroke-width': 2 }),
      s('line', { x1: 110 + col * 40, y1: 112 - row * 34, x2: 146 + col * 40, y2: 112 - row * 34, stroke: '#7A4B1D', 'stroke-width': 1.5 }));
  }
  g.append(s('rect', { x: 290, y: 60, width: 60, height: 68, rx: 6, fill: '#fff', stroke: '#02153D', 'stroke-width': 2 }),
    s('rect', { x: 300, y: 72, width: 14, height: 12, fill: '#4FB3E8' }), s('rect', { x: 324, y: 72, width: 14, height: 12, fill: '#4FB3E8' }),
    s('rect', { x: 312, y: 36, width: 14, height: 26, fill: '#C62828' }),
    s('path', { d: 'M20 128 L380 128 L350 190 L50 190 Z', fill: '#C62828', stroke: '#02153D', 'stroke-width': 2 }),
    s('path', { d: 'M20 128 L380 128 L370 150 L30 150 Z', fill: '#02153D' }));
  return g;
}
const shipCargo = {
  render(ctx) {
    const c = ctx.content;
    const TANK = { x: 57, y: 210, w: 560, h: 360 }, SURF = 330;
    const tank = at(h('div', { style: { border: '4px solid #8A94A8', borderTop: 0, borderRadius: '0 0 18px 18px', overflow: 'hidden', background: '#fff' } }), TANK.x, TANK.y, TANK.w, TANK.h);
    const water = h('div', { class: 'abs', style: { left: 0, right: 0, bottom: 0, top: (SURF - TANK.y) + 'px', background: `linear-gradient(${WATER}, ${WATER_DEEP})` } });
    tank.append(water);
    const shipWrap = h('div', { class: 'abs', style: { left: '80px', width: '400px', height: '220px', transition: 'top .45s ease, transform 1.4s ease' } });
    tank.append(shipWrap);
    // overflow beaker
    const spout = at(h('div', { style: { background: '#8A94A8', transform: 'rotate(30deg)', transformOrigin: '0 0', borderRadius: '3px' } }), 617, 336, 40, 6);
    const beaker = at(h('div', { style: { border: '4px solid #8A94A8', borderTop: 0, borderRadius: '0 0 14px 14px', overflow: 'hidden', background: '#fff' } }), 660, 440, 190, 130);
    const bw = h('div', { class: 'abs', style: { left: 0, right: 0, bottom: 0, height: 0, background: WATER, transition: 'height .45s ease' } });
    beaker.append(bw);
    const bl = at(h('div', { class: 'small', style: { textAlign: 'center' } }, 'Water pushed out'), 660, 580, 190);
    // controls
    const nEl = h('div', { style: { fontSize: '28px', fontWeight: 700, width: '40px', textAlign: 'center' } });
    const plus = h('button', { class: 'icon-btn', 'aria-label': 'Add a cargo box', style: { background: 'var(--navy)', color: '#fff', border: 0 } }, icon('add'));
    const disp = h('div', { style: { fontSize: '28px', fontWeight: 700 } });
    const wgt = h('div', { style: { fontSize: '18px', fontWeight: 600, color: 'var(--s700)' } });
    c.append(tank, spout, beaker, bl, at(h('div', { style: { background: '#fff', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 0 var(--s200)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' } },
      h('div', { class: 'small', style: { fontSize: '16px' } }, 'Cargo boxes'), h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } }, nEl, plus),
      h('div', { class: 'small', style: { fontSize: '16px', marginTop: '8px' } }, 'Water displaced'), disp,
      h('div', { class: 'small', style: { fontSize: '16px', marginTop: '8px' } }, 'Weight of ship + cargo'), wgt), 900, 230, 220));
    const fb = feedbackLine(612, 40, 1114);
    const hint = h('div', { class: 'feedback', style: { top: (612 - 70) + 'px', color: 'var(--s700)' } }, 'Add more cargo and watch what happens!');
    c.append(fb, hint);
    const MAX = 610, weight = n => 370 + 30 * n;
    let n = 5, sunk = false;
    const show = () => {
      const W = weight(n);
      nEl.textContent = n; wgt.textContent = W + ' N';
      shipWrap.replaceChildren(shipSVG(n));
      if (W <= MAX) {
        const depth = 40 + 62 * (W / MAX); // px of hull under water
        shipWrap.style.top = (SURF - TANK.y - 128 - 62 + depth) + 'px';
        shipWrap.style.transform = '';
        disp.textContent = W + ' N';
        bw.style.height = (W / MAX * 100) + '%';
      } else {
        sunk = true;
        shipWrap.style.top = (TANK.h - 210) + 'px'; shipWrap.style.transform = 'rotate(-8deg)';
        disp.textContent = MAX + ' N'; bw.style.height = '100%';
        plus.disabled = true; plus.style.opacity = .4; sfx('wrong');
        fb.set(false, `Too heavy! ${W} N of weight is more than the ${MAX} N the water can push up.`);
        ctx.tryAgain(() => { n = 5; sunk = false; plus.disabled = false; plus.style.opacity = 1; fb.clear(); show(); ctx.next(); });
      }
    };
    plus.onclick = () => {
      if (sunk) return;
      n++; hint.textContent = ''; show();
      if (!sunk) fb.set(true, weight(n) === MAX ? 'It sits very low now: it displaces 610 N, the most it can.' : `Heavier ship, so it sinks a bit and pushes out more water: ${weight(n)} N.`);
    };
    show();
  }
};

/* ================= Topic 3 · Float or sink ================= */
const MATERIALS = [
  { name: 'Cork', src: 'cork.webp', w: 120, h: 76, rho: 0.24, sub: 0.24 },
  { name: 'Wood', src: 'wood.webp', w: 150, h: 64, rho: 0.6, sub: 0.6 },
  { name: 'Iron', src: 'iron.webp', w: 80, h: 80, rho: 7.9, sub: 1 },
];
const floatSink = {
  render(ctx) {
    const c = ctx.content;
    c.append(title('Float or sink?', 108, 85, 760, 'left'),
      at(h('div', { class: 'sub' }, 'Drag each object into a beaker of water.'), 85, 160));
    const BW = 217, BH = 273, BY = 305, WTOP = 120; // water top inside beaker (px from beaker top)
    const beakers = [85, 352, 619].map(x => {
      const b = at(h('div', { style: { border: '4px solid #8A94A8', borderTop: 0, borderRadius: '0 0 22px 22px', overflow: 'hidden', background: 'rgba(255,255,255,.6)' } }), x, BY, BW, BH);
      b.append(h('div', { class: 'abs', style: { left: 0, right: 0, bottom: 0, top: WTOP + 'px', background: `linear-gradient(${WATER}, ${WATER_DEEP})` } }));
      b.x = x; b.used = false;
      return b;
    });
    const panel = at(h('div', { style: { background: '#fff', borderRadius: '20px', boxShadow: '0 4px 0 var(--s200)' } }), 894, 200, 220, 420);
    c.append(...beakers, panel);
    const fb = feedbackLine(612, 85, 760);
    c.append(fb);
    let placed = 0;
    MATERIALS.forEach((m, k) => {
      const hx = 1004 - m.w / 2, hy = 250 + k * 130 - 70 + (90 - m.h) / 2;
      const lab = h('div', { class: 'abs small', style: { left: '894px', width: '220px', textAlign: 'center', top: (250 + k * 130 - 70 + 92) + 'px', fontSize: '15px' } }, m.name);
      const el = h('img', { src: IMG + m.src, alt: m.name, class: 'chip', style: { background: 'none', border: 0, borderRadius: 0, width: m.w + 'px', height: m.h + 'px', left: hx + 'px', top: hy + 'px' } });
      c.append(lab, el);
      draggable(el, {
        onDrop: (p, tap) => {
          const b = beakers.find(b => !b.used && p.x > b.x && p.x < b.x + BW && p.y > BY - 70 - 120 && p.y < BY - 70 + BH);
          if (!b) { moveTo(el, hx, hy); return; }
          b.used = true; el.classList.add('placed'); placed++;
          const surfY = BY - 70 + WTOP;
          el.style.left = (b.x + BW / 2 - m.w / 2) + 'px';
          el.style.top = (surfY - m.h - 30) + 'px';
          const restTop = m.sub >= 1 ? BY - 70 + BH - m.h - 10 : surfY - m.h * (1 - m.sub);
          el.style.transition = `top ${m.sub >= 1 ? 1.1 : .7}s cubic-bezier(.3,1.4,.6,1)`;
          requestAnimationFrame(() => requestAnimationFrame(() => { el.style.top = restTop + 'px'; }));
          sfx('drop');
          const floats = m.rho < 1;
          b.append(h('div', { class: 'abs tag fade-in', style: { left: '50%', transform: 'translateX(-50%)', top: '10px', background: floats ? 'var(--green)' : 'var(--red)', color: '#fff', fontSize: '15px', padding: '4px 14px', whiteSpace: 'nowrap', zIndex: 3 } }, floats ? 'Floats' : 'Sinks'));
          fb.set(floats, floats
            ? `${m.name} floats: its density (${m.rho} g/cm³) is less than water’s (1 g/cm³).`
            : `${m.name} sinks: its density (${m.rho} g/cm³) is more than water’s (1 g/cm³).`);
          if (placed === 3) { setTimeout(() => fb.set(true, 'Less dense than water floats. More dense sinks.'), 1800); ctx.next(); }
        },
      });
    });
    ctx.hideNext();
  }
};

export default {
  topics: [
    { steps: [
      intro('Why do objects float in water?', 'When an object is placed in a liquid, the liquid pushes it upwards. This upward force is called buoyant force.', 'float', '5-1-1'),
      poolBall,
      nq(1, 'In which direction does buoyant force act?', ['Downwards', 'Upwards', 'Sideways', 'No direction'], 1,
        { 0: 'Not quite. Gravity pulls down. Buoyant force pushes up.', 2: 'Not quite. Buoyant force pushes straight up.', 3: 'Not quite. It always pushes upwards.' }),
      nq(2, 'What happens to the apparent weight of an object when it is immersed in water?', ['It increases', 'It decreases', 'It remains the same', 'It becomes zero'], 1,
        { 0: 'Not quite. Water pushes up, so it feels lighter.', 2: 'Not quite. The upward push makes it feel lighter.', 3: 'Not quite. It gets lighter, not weightless.' }),
      nq(3, 'Which of the following objects experiences buoyant force when placed in water?', ['A floating wooden block', 'A sinking stone', 'A swimming fish', 'All of the above'], 3,
        all('Not quite. Every object in water feels buoyant force.', [0, 1, 2])),
    ] },
    { steps: [
      intro('Archimedes’ principle', 'An object in a liquid feels an upward force equal to the weight of the liquid it displaces.', 'image'),
      shipCargo,
      nq(1, 'Who discovered Archimedes’ principle?', ['Isaac Newton', 'Galileo Galilei', 'Archimedes', 'Albert Einstein'], 2,
        all('Not quite. The name gives it away!', [0, 1, 3])),
      nq(2, 'According to Archimedes’ principle, the buoyant force acting on an object is equal to:', ['Weight of the object', 'Weight of the displaced liquid', 'Volume of the object', 'Density of the liquid'], 1,
        all('Not quite. It equals the weight of the liquid pushed aside.', [0, 2, 3])),
      nq(3, 'When an object is completely immersed in water, the volume of water displaced is equal to:', ['Weight of the object', 'Density of the object', 'Volume of the immersed part of the object', 'Mass of the water'], 2,
        all('Not quite. Displaced water matches the part under water.', [0, 1, 3])),
    ] },
    { steps: [
      intro('Float or sink?', 'An object floats or sinks depending on its density compared with the density of the liquid.', 'sink', '5-3-1'),
      floatSink,
      nq(1, 'According to the principle of floatation, a floating object displaces liquid whose weight is:', ['Greater than the object’s weight', 'Less than the object’s weight', 'Equal to the object’s weight', 'Zero'], 2,
        all('Not quite. A floating object is balanced: upthrust = weight.', [0, 1, 3])),
      nq(2, 'Why does a large ship float on water even though it is made of metal?', ['Because it is very light', 'Because it displaces enough water to balance its weight', 'Because metal is lighter than water', 'Because water has no weight'], 1,
        all('Not quite. Its shape pushes aside lots of water.', [0, 2, 3])),
      nq(3, 'Which of the following is an example of the principle of floatation?', ['A stone sinking in water', 'A wooden block floating on water', 'A coin falling to the bottom', 'Sand settling in water'], 1,
        all('Not quite. Floatation is about things that float.', [0, 2, 3])),
    ] },
  ],
};
