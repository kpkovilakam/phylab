// Chapter 6 · Work and Energy
import { h, s, at, btn, icon, quiz, draggable, inside, moveTo, sfx } from '../ui.js';
import { title, videoStep, feedbackLine, loop, waves } from './common.js';

const IMG = 'assets/img/ch6/';
const nq = (n, q, options, answer, why) => quiz({ n, q, options, answer, why });

/* ================= Topic 1 · Potential energy ================= */
const matchPE = {
  render(ctx) {
    const c = ctx.content;
    c.append(waves(), at(h('img', { src: IMG + 'coaster-pe.webp', alt: 'Roller coaster with cart A at the top and cart B near the bottom' }), 144, 99, 906, 440));
    const zones = [{ key: 'max', x: 527, y: 136, w: 168, h: 62 }, { key: 'min', x: 784, y: 327, w: 227, h: 62 }]
      .map(z => { const el = at(h('div', { style: { borderRadius: '12px', transition: 'background .15s' } }), z.x, z.y, z.w, z.h); el.key = z.key; return el; });
    const fb = feedbackLine(650);
    c.append(...zones, fb);
    let placed = 0;
    [['Maximum P.E.', 'max', 378], ['Minimum P.E.', 'min', 578]].forEach(([label, key, x]) => {
      const chip = at(h('div', { class: 'chip', style: { width: '168px', height: '62px', background: 'var(--amber)', borderColor: '#C98F1A', fontSize: '18px', boxShadow: '0 4px 0 #C98F1A' } }, label), x, 571);
      const home = { x, y: 571 - 70 };
      c.append(chip);
      draggable(chip, {
        onMove: p => zones.forEach(z => z.style.background = inside(p, z, 10) ? 'rgba(1,151,175,.18)' : ''),
        onDrop: p => {
          zones.forEach(z => z.style.background = '');
          const z = zones.find(z => inside(p, z, 20));
          if (!z) return moveTo(chip, home.x, home.y);
          if (z.key === key) {
            moveTo(chip, z.offsetLeft + (z.offsetWidth - 168) / 2, z.offsetTop); chip.classList.add('placed'); sfx('right'); placed++;
            fb.set(true, placed === 2 ? 'Well done! A is highest, so it has the most P.E. B is lowest, so it has the least.' : (key === 'max' ? 'Yes! A is the highest point, so P.E. is greatest there.' : 'Yes! B is the lowest point, so P.E. is least there.'));
            if (placed === 2) ctx.next();
          } else {
            sfx('wrong'); chip.classList.add('shake'); setTimeout(() => chip.classList.remove('shake'), 400);
            fb.set(false, key === 'max' ? 'Not quite. B is low down. P.E. = m × g × h is biggest where h is biggest.' : 'Not quite. A is the highest point, so its P.E. is the most, not the least.');
            moveTo(chip, home.x, home.y);
          }
        },
      });
    });
    ctx.hideNext();
  }
};

/* ================= Topic 2 · Kinetic energy ================= */
const coasterKE = {
  render(ctx) {
    const c = ctx.content;
    c.append(waves());
    const svg = s('svg', { width: 1194, height: 540, style: 'position:absolute;left:0;top:0' });
    const d = 'M150 120 C 260 100, 320 110, 380 200 S 520 450, 620 450 S 800 300, 880 290 S 1000 320, 1050 330';
    const track = s('path', { d, fill: 'none', stroke: '#02153D', 'stroke-width': 10, 'stroke-linecap': 'round' });
    const rail = s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '10 12' });
    svg.append(track);
    c.append(svg);
    const L = track.getTotalLength();
    const sup = s('g');
    for (let l = 20; l < L; l += 46) { const p = track.getPointAtLength(l); sup.append(s('line', { x1: p.x, y1: p.y + 6, x2: p.x, y2: 520, stroke: '#1C3A72', 'stroke-width': 5 })); }
    svg.insertBefore(sup, track); svg.append(rail);
    const cart = h('img', { src: IMG + 'cart.webp', alt: 'Coaster cart', class: 'abs', style: { width: '96px', height: '70px', transformOrigin: '48px 66px' } });
    c.append(cart);
    // energy bars
    const bars = at(h('div', { style: { background: '#fff', borderRadius: '16px', padding: '14px 18px', boxShadow: '0 4px 0 var(--s200)', display: 'flex', gap: '18px', alignItems: 'flex-end' } }), 940, 90, 190, 210);
    const bar = (label, col) => {
      const fill = h('div', { style: { position: 'absolute', left: 0, right: 0, bottom: 0, background: col, borderRadius: '8px' } });
      const el = h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' } },
        h('div', { style: { position: 'relative', width: '50px', height: '140px', background: 'var(--s100)', borderRadius: '8px', overflow: 'hidden' } }, fill),
        h('div', { style: { fontSize: '15px', fontWeight: 600 } }, label));
      bars.append(el); return fill;
    };
    const ke = bar('K.E.', '#0197AF'), pe = bar('P.E.', '#472878');
    c.append(bars,
      at(h('div', { style: { fontSize: '20px', lineHeight: '28px', fontWeight: 500 } }, 'Watch the cart. It moves fastest at the bottom, so its kinetic energy is highest there.'), 133, 590, 700));
    const replay = at(btn('Watch again', { kind: 'secondary', icon: 'replay' }), 900, 600);
    c.append(replay);
    const TOP = track.getPointAtLength(0).y, LOW = 450, H0 = TOP - 25; // start a bit above the first point
    let sPos, stop;
    const place = l => {
      const p = track.getPointAtLength(l), q = track.getPointAtLength(Math.min(L, l + 2));
      const a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      cart.style.left = (p.x - 48) + 'px'; cart.style.top = (p.y - 66) + 'px'; cart.style.transform = `rotate(${a}deg)`;
      const peF = (LOW - p.y) / (LOW - H0), keF = 1 - peF;
      pe.style.height = Math.max(0, peF * 100) + '%'; ke.style.height = Math.max(0, keF * 100) + '%';
    };
    const run = () => {
      stop && stop(); sPos = 0; replay.style.visibility = 'hidden';
      stop = loop(ctx, dt => {
        const y = track.getPointAtLength(sPos).y;
        const v = 34 * Math.sqrt(Math.max(4, y - H0)); // energy conservation: v ∝ √(drop)
        sPos = Math.min(L, sPos + v * dt);
        place(sPos);
        if (sPos >= L) { replay.style.visibility = 'visible'; ctx.next(); return false; }
      });
    };
    replay.onclick = run;
    place(0); ctx.hideNext();
    setTimeout(run, 600);
  }
};

/* ================= Topic 3 · Power ================= */
function motorSVG(flip) {
  const g = s('svg', { width: 200, height: 104, viewBox: '0 0 200 104' });
  const grp = s('g', { transform: flip ? 'translate(200 0) scale(-1 1)' : '' });
  grp.append(s('rect', { x: 6, y: 70, width: 150, height: 14, rx: 4, fill: '#02153D' }),
    s('rect', { x: 20, y: 22, width: 104, height: 50, rx: 18, fill: '#F7A81B', stroke: '#02153D', 'stroke-width': 3 }),
    s('rect', { x: 6, y: 30, width: 18, height: 34, rx: 5, fill: '#02153D' }),
    s('rect', { x: 124, y: 36, width: 40, height: 22, fill: '#9AA3AE', stroke: '#02153D', 'stroke-width': 3 }),
    s('rect', { x: 164, y: 40, width: 34, height: 14, fill: '#5B6470' }));
  for (let i = 0; i < 4; i++) grp.append(s('line', { x1: 44 + i * 18, y1: 28, x2: 44 + i * 18, y2: 66, stroke: '#C77F00', 'stroke-width': 3 }));
  g.append(grp); return g;
}
const pumps = {
  render(ctx) {
    const c = ctx.content;
    c.append(waves(),
      at(h('div', { style: { background: '#D5F1FF', border: '2px dashed #7CC6E6', borderRadius: '24px', textAlign: 'center', padding: '12px' } },
        h('div', { style: { fontSize: '22px', fontWeight: 600 } }, 'Watch how much water each motor pumps in the same time'),
        h('div', { style: { fontSize: '16px', marginTop: '4px' } }, 'Press the power button to start the experiment!')), 144, 82, 909));
    const T = 5;
    const sides = [
      { x: 349, motorX: 133, flip: false, label: 'Low Power Motor', rate: 40 / T },
      { x: 649, motorX: 858, flip: true, label: 'High Power Motor', rate: 100 / T },
    ];
    sides.forEach(sd => {
      const tank = at(h('div', { style: { border: '3px solid #02153D', borderTop: 0, background: '#fff', overflow: 'hidden' } }), sd.x, 231, 209, 178);
      sd.water = h('div', { class: 'abs', style: { left: 0, right: 0, bottom: 0, height: '0%', background: 'linear-gradient(#5BC0EB,#1E88C8)' } });
      tank.append(sd.water);
      sd.read = h('div', { style: { fontSize: '30px', fontWeight: 600, textAlign: 'center' } }, '0 mL');
      c.append(tank, at(h('div', {}, motorSVG(sd.flip)), sd.motorX, 349), at(sd.read, sd.x, 455, 209),
        at(h('div', { style: { fontSize: '18px', fontWeight: 600, textAlign: sd.flip ? 'right' : 'left' } }, sd.label), sd.flip ? 858 : 133, 310, 217));
    });
    const power = at(h('button', { 'aria-label': 'Power', style: { borderRadius: '50%', background: 'var(--green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 0 #1B5E20' } }, icon('power_settings_new', 36)), 573, 491, 63, 63);
    const tip = at(h('div', { class: 'small', style: { textAlign: 'center' } }, 'Tap to start'), 554, 562, 100);
    const timer = at(h('div', { style: { fontSize: '18px', fontWeight: 600, textAlign: 'center' } }), 504, 598, 200);
    const fb = feedbackLine(640);
    c.append(power, tip, timer, fb);
    let running = false;
    power.onclick = () => {
      if (running) return; running = true; tip.textContent = ''; fb.clear(); power.style.opacity = .5;
      loop(ctx, (dt, t) => {
        const tt = Math.min(T, t);
        sides.forEach(sd => { const ml = sd.rate * tt; sd.water.style.height = ml + '%'; sd.read.textContent = Math.round(ml) + ' mL'; });
        timer.textContent = `Time: ${tt.toFixed(1)} s`;
        if (tt >= T) {
          running = false; power.style.opacity = 1; tip.textContent = 'Tap to run again'; sfx('right');
          fb.set(true, 'Same time, more water: the high power motor does more work every second. P = W ÷ t.');
          ctx.next(); return false;
        }
      });
    };
    ctx.hideNext();
  }
};

export default {
  topics: [
    { steps: [
      videoStep({ heading: 'Potential energy', file: '6-1-1', points: [
        'Potential energy is the energy stored in an object because of its position or height.',
        'Formula: P.E. = m × g × h',
        'The higher an object is, the more potential energy it has.'] }),
      matchPE,
    ] },
    { steps: [
      videoStep({ heading: 'Kinetic energy', file: '6-2-1', points: [
        'Kinetic energy is the energy an object has because it is moving.',
        'Formula: K.E. = ½ m v²',
        'Double the speed and the kinetic energy becomes four times as much.'] }),
      coasterKE,
      nq(1, 'When the car is at the highest point and not moving, which type of energy does it have?', ['Kinetic energy', 'Potential energy', 'Thermal energy'], 1,
        { 0: 'Not quite. It isn’t moving, so it has no kinetic energy.', 2: 'Not quite. Its energy is stored because it is high up.' }),
      nq(2, 'When the car moves slowly, what happens to its kinetic energy?', ['Low kinetic energy', 'High kinetic energy', 'Zero kinetic energy'], 0,
        { 1: 'Not quite. Slow means less kinetic energy.', 2: 'Not quite. It is still moving, so K.E. is not zero.' }),
      nq(3, 'When the car moves fast, what happens to its kinetic energy?', ['Decreases', 'Remains zero', 'Increases'], 2,
        { 0: 'Not quite. Faster means more kinetic energy.', 1: 'Not quite. A moving car always has kinetic energy.' }),
    ] },
    { steps: [
      videoStep({ heading: 'Power', file: '6-3-1', points: [
        'Power is the rate of doing work.',
        'Formula: P = W ÷ t',
        'Its unit is the watt (W). 1 W = 1 joule of work every second.'] }),
      pumps,
      nq(1, 'Which motor has higher power?', ['Low Power Motor', 'High Power Motor', 'Both have equal power'], 1,
        { 0: 'Not quite. It pumped less water in the same time.', 2: 'Not quite. One pumped more water in the same time.' }),
      nq(2, 'Which motor fills the 100 L tank in less time?', ['Low Power Motor', 'High Power Motor', 'Both take the same time'], 1,
        { 0: 'Not quite. More power means work is done faster.', 2: 'Not quite. The more powerful motor is faster.' }),
      nq(3, 'What does power mean in physics?', ['Rate of doing work', 'Amount of water in a tank', 'Speed of an object'], 0,
        { 1: 'Not quite. Power is how fast work is done.', 2: 'Not quite. Power is work done per second.' }),
    ] },
  ],
};
