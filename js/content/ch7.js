// Chapter 7 · Electric Current
import { h, s, at, btn, icon, quiz, draggable, inside, moveTo, sfx } from '../ui.js';
import { feedbackLine, loop } from './common.js';

const nq = (n, q, options, answer, why) => quiz({ n, q, options, answer, why });
const panel = (x, y, w, hh, bg = '#fff') => at(h('div', { style: { background: bg, borderRadius: '20px', boxShadow: '0 4px 0 var(--s200)' } }), x, y, w, hh);

/* ================= Topic 1 · Conductors and insulators ================= */
const MATS = [
  { name: 'Paper', bg: '#F4F4F4', fg: '#02153D', conductor: false },
  { name: 'Rubber', bg: '#5E5E5E', fg: '#fff', conductor: false },
  { name: 'Steel', bg: '#6F7A74', fg: '#fff', conductor: true },
  { name: 'Wood', bg: 'repeating-linear-gradient(90deg,#B5794A 0 6px,#A0663A 6px 9px)', fg: '#fff', conductor: false },
  { name: 'Brass', bg: '#E9C440', fg: '#02153D', conductor: true },
  { name: 'Plastic stick', bg: '#CFE3F2', fg: '#02153D', conductor: false },
];
const WHY = m => m.conductor
  ? `${m.name} is an electrical conductor. It allows electric current to flow through it easily. So, the current passes through the ${m.name.toLowerCase()}, completing the circuit and making the bulb glow.`
  : `${m.name} is an electrical insulator. It does not allow electric current to flow through it easily. So, the circuit cannot carry current through the ${m.name.toLowerCase()}, and the bulb doesn’t glow.`;
const stick = (m, vertical = true) => h('div', { class: 'chip', style: {
  width: vertical ? '39px' : '174px', height: vertical ? '173px' : '44px', borderRadius: vertical ? '14px' : '22px', background: m.bg, color: m.fg,
  border: '2px solid rgba(2,21,61,.25)', fontSize: '15px', fontWeight: 600, writingMode: vertical ? 'vertical-rl' : 'horizontal-tb', transform: vertical ? 'rotate(180deg)' : '' } }, m.name);

function bulbArt() { // bulb on a holder; returns { el, on(bool) }
  const svg = s('svg', { width: 160, height: 190, viewBox: '0 0 160 190', style: 'overflow:visible' });
  const halo = s('circle', { cx: 80, cy: 62, r: 95, fill: 'url(#halo7)', opacity: 0 });
  const defs = s('defs'); const rg = s('radialGradient', { id: 'halo7' });
  rg.append(s('stop', { offset: '0', 'stop-color': '#FFE680', 'stop-opacity': '.95' }), s('stop', { offset: '1', 'stop-color': '#FFE680', 'stop-opacity': '0' }));
  defs.append(rg);
  const glass = s('circle', { cx: 80, cy: 62, r: 48, fill: '#fff', stroke: '#02153D', 'stroke-width': 3 });
  svg.append(defs, halo, glass,
    s('path', { d: 'M66 78 L66 100 M94 78 L94 100 M66 78 Q80 56 94 78', fill: 'none', stroke: '#02153D', 'stroke-width': 2.5 }),
    s('rect', { x: 58, y: 100, width: 44, height: 26, rx: 4, fill: '#0197AF', stroke: '#02153D', 'stroke-width': 3 }),
    s('ellipse', { cx: 80, cy: 150, rx: 58, ry: 30, fill: '#21A3B5', stroke: '#02153D', 'stroke-width': 3 }),
    s('circle', { cx: 40, cy: 150, r: 7, fill: '#fff', stroke: '#02153D', 'stroke-width': 2 }), s('circle', { cx: 120, cy: 150, r: 7, fill: '#fff', stroke: '#02153D', 'stroke-width': 2 }));
  return { el: svg, on: v => { halo.setAttribute('opacity', v ? 1 : 0); glass.setAttribute('fill', v ? '#FFF2A8' : '#fff'); } };
}

const testBench = {
  render(ctx) {
    const c = ctx.content;
    c.append(panel(120, 110, 954, 614));
    const board = at(h('div', { style: { background: '#D7EEF0', borderRadius: '16px' } }), 163, 333, 868, 354);
    const wires = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
    const W = (d) => wires.append(s('path', { d, fill: 'none', stroke: '#D32F2F', 'stroke-width': 3 }));
    W('M278 346 V314 H530'); W('M650 314 H932 V352'); W('M932 404 V522 H841'); W('M570 522 H350');
    c.append(board, wires);
    // clip holder
    const clip = at(h('div', { style: { background: '#EDEDED', border: '3px solid #555', borderRadius: '14px' } }), 207, 416, 143, 248);
    clip.append(h('div', { class: 'abs', style: { left: '50px', top: '10px', width: '36px', height: '26px', borderRadius: '8px', border: '3px solid #555' } }),
      h('div', { class: 'abs', style: { left: '50px', bottom: '10px', width: '36px', height: '26px', borderRadius: '8px', border: '3px solid #555' } }));
    // battery + switch
    const batt = at(h('div', { style: { background: '#3A3A3A', borderRadius: '14px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' } },
      h('div', { style: { height: '36px', borderRadius: '6px', background: 'linear-gradient(90deg,#F7B500 70%,#C98F1A 70%)' } }),
      h('div', { style: { height: '36px', borderRadius: '6px', background: 'linear-gradient(90deg,#F7B500 70%,#C98F1A 70%)' } })), 570, 534, 271, 117);
    const sw = at(h('div', { style: { borderRadius: '50%', background: '#E53935', border: '4px solid #02153D', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 } }, '− o'), 890, 400, 84, 84);
    const bulb = bulbArt();
    c.append(clip, batt, sw, at(h('div', {}, bulb.el), 515, 270, 160, 190));
    const instr = at(h('div', { style: { textAlign: 'center', fontSize: '20px', lineHeight: '26px', fontWeight: 600 } }, 'Drag a material into the clip to test it.'), 447, 160, 300);
    const count = at(h('div', { class: 'small', style: { textAlign: 'center', fontSize: '15px' } }), 447, 230, 300);
    c.append(instr, count);
    const why = at(h('div', { style: { background: '#fff', borderRadius: '16px', border: '2px solid var(--s200)', padding: '26px 34px', display: 'none', fontSize: '20px', lineHeight: '30px', zIndex: 5 } }), 163, 333, 868, 354);
    c.append(why);
    const tested = new Set(); let current = null;
    const xs = [187, 291, 395, 747, 844, 966];
    const els = MATS.map((m, k) => {
      const el = stick(m); at(el, xs[k], 132); c.append(el);
      el.home = { x: xs[k], y: 132 - 70 };
      const test = () => {
        if (current && current !== el) moveTo(current, current.home.x, current.home.y);
        current = el; moveTo(el, 259, 453 - 70); sfx('drop');
        bulb.on(false); why.style.display = 'none';
        setTimeout(() => {
          if (current !== el) return;
          bulb.on(m.conductor); sfx(m.conductor ? 'right' : 'wrong');
          tested.add(m.name);
          instr.textContent = m.conductor ? `${m.name}: the bulb glows!` : `${m.name}: the bulb stays off.`;
          instr.style.color = m.conductor ? 'var(--green)' : 'var(--red)';
          count.textContent = `${tested.size} of 6 materials tested`;
          ctx.button('Why?', () => {
            why.replaceChildren(h('div', { style: { fontWeight: 600, fontSize: '24px', marginBottom: '10px', color: m.conductor ? 'var(--green)' : 'var(--red)' } }, m.conductor ? 'Conductor' : 'Insulator'),
              h('div', {}, WHY(m)), h('div', { style: { marginTop: '14px', color: 'var(--s700)', fontSize: '18px' } }, tested.size < 6 ? (m.conductor ? 'Now try an insulator!' : 'Try a conductor and see what happens!') : 'You tested them all!'));
            why.style.display = 'block'; why.classList.add('fade-in');
            moveTo(el, el.home.x, el.home.y); current = null; bulb.on(false);
            if (tested.size === 6) ctx.next(); else ctx.button('Test another', () => { why.style.display = 'none'; instr.textContent = 'Drag a material into the clip to test it.'; instr.style.color = ''; ctx.hideNext(); }, 'science');
          }, 'help');
        }, 450);
      };
      draggable(el, { onDrop: (p, tap) => { if (tap || inside(p, clip, 60)) test(); else moveTo(el, el.home.x, el.home.y); } });
      return el;
    });
    count.textContent = '0 of 6 materials tested';
    ctx.hideNext();
  }
};

const sortMaterials = {
  render(ctx) {
    const c = ctx.content;
    c.append(panel(120, 87, 954, 655),
      at(h('div', { class: 'h-title' }, 'Conductors'), 184, 112), at(h('div', { class: 'h-title', style: { textAlign: 'right' } }, 'Insulators'), 805, 112, 214));
    const slots = { true: [202, 303].map(y => at(h('div', { class: 'slot', style: { width: '214px', height: '45px', borderRadius: '22px' } }), 184, y)),
      false: [202, 303, 404, 505].map(y => at(h('div', { class: 'slot', style: { width: '214px', height: '45px', borderRadius: '22px' } }), 805, y)) };
    c.append(...slots.true, ...slots.false);
    const fb = feedbackLine(700);
    c.append(fb);
    const pos = { Paper: [311, 635], Rubber: [652, 380], Steel: [682, 619], Wood: [470, 520], Brass: [210, 560], 'Plastic stick': [363, 381] };
    let done = 0;
    MATS.forEach(m => {
      const el = stick(m, false); const [x, y] = pos[m.name]; at(el, x, y); el.style.zIndex = 2; c.append(el);
      draggable(el, {
        onDrop: p => {
          const side = p.x < 597 ? true : false;
          if (Math.abs(p.x - 597) < 90) return moveTo(el, x, y - 70);
          if (side !== m.conductor) {
            sfx('wrong'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400);
            fb.set(false, `Not quite. ${m.name} is ${m.conductor ? 'a conductor' : 'an insulator'}.`);
            return moveTo(el, x, y - 70);
          }
          const slot = slots[side].find(sl => !sl.used); slot.used = true;
          moveTo(el, slot.offsetLeft + 20, slot.offsetTop); el.classList.add('placed'); sfx('right'); done++;
          fb.set(true, done === 6 ? 'You got them all right! You’ve identified the conductors and insulators.' : `Yes! ${m.name} is ${m.conductor ? 'a conductor' : 'an insulator'}.`);
          if (done === 6) ctx.next();
        },
      });
    });
    ctx.hideNext();
  }
};

/* ================= Topic 2 · Ohm’s law ================= */
function stepSlider(values, start, onChange, width) {
  const r = h('input', { type: 'range', class: 'range', min: 0, max: values.length - 1, step: 1, value: values.indexOf(start), style: { width: width + 'px' } });
  const upd = () => { r.style.setProperty('--p', (r.value / (values.length - 1) * 100) + '%'); onChange(values[r.value]); };
  r.addEventListener('input', upd); requestAnimationFrame(upd);
  return r;
}
const fmt = x => (Math.round(x * 100) / 100).toFixed(2);

const ohmConcept = {
  render(ctx) {
    const c = ctx.content;
    c.append(panel(120, 102, 954, 630),
      at(h('div', { style: { fontSize: '20px', lineHeight: '28px', fontWeight: 500 } }, 'At constant temperature, the current flowing through a conductor is directly proportional to the potential difference across its ends.'), 145, 142, 460),
      at(h('div', { style: { fontSize: '36px', fontWeight: 600 } }, 'I = V / R'), 290, 300));
    const frac = at(h('div', { style: { display: 'flex', alignItems: 'center', gap: '14px', fontSize: '28px', fontWeight: 600 } }), 260, 420);
    c.append(frac);
    // circuit
    const svg = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0' });
    const loopPath = 'M682 269 H1042 V461 H682 Z';
    svg.append(s('path', { d: loopPath, fill: 'none', stroke: '#02153D', 'stroke-width': 4 }),
      s('rect', { x: 651, y: 340, width: 61, height: 104, rx: 6, fill: '#F4B942', stroke: '#02153D', 'stroke-width': 3 }),
      s('rect', { x: 669, y: 330, width: 25, height: 10, fill: '#02153D' }),
      s('text', { x: 682, y: 378, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-size': 20, 'font-weight': 600, fill: '#02153D' }, '+'),
      s('text', { x: 682, y: 425, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-size': 24, 'font-weight': 600, fill: '#02153D' }, '−'),
      s('rect', { x: 772, y: 254, width: 140, height: 30, rx: 6, fill: '#fff', stroke: '#02153D', 'stroke-width': 3 }),
      s('path', { d: 'M782 269 l10 -10 l12 20 l12 -20 l12 20 l12 -20 l12 20 l12 -20 l12 20 l10 -10', fill: 'none', stroke: '#C62828', 'stroke-width': 3 }),
      s('line', { x1: 780, y1: 300, x2: 900, y2: 236, stroke: '#02153D', 'stroke-width': 3 }),
      s('polyline', { points: '886,232 900,236 894,250', fill: 'none', stroke: '#02153D', 'stroke-width': 3 }));
    const dots = s('g'); svg.append(dots);
    const path = s('path', { d: loopPath });
    for (let i = 0; i < 14; i++) dots.append(s('circle', { r: 5, fill: '#0197AF' }));
    c.append(svg);
    const lab = (x, y) => { const e = at(h('div', { style: { fontSize: '20px', fontWeight: 600 } }), x, y); c.append(e); return e; };
    const iL = lab(800, 218), vL = lab(560, 330), rL = lab(800, 372);
    const vVal = h('b'), rVal = h('b');
    let V = 6, R = 10, phase = 0;
    const update = () => {
      const I = V / R;
      iL.textContent = `I = ${fmt(I)} A`; vL.textContent = `V = ${V} V`; rL.textContent = `R = ${R} Ω`;
      vVal.textContent = `${V} V`; rVal.textContent = `${R} Ω`;
      frac.replaceChildren('I =', h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '24px' } },
        h('span', { style: { borderBottom: '3px solid var(--navy)', padding: '0 8px' } }, `${V} V`), h('span', {}, `${R} Ω`)), `= ${fmt(I)} A`);
    };
    c.append(at(h('div', { class: 'small', style: { fontSize: '16px' } }, 'Move the sliders to change V and R. Watch how the current (I) changes.'), 140, 528, 440),
      at(h('div', { style: { fontSize: '18px', width: '90px' } }, 'V  ', vVal), 140, 612), at(stepSlider([2, 4, 6, 8, 10, 12], 6, v => { V = v; update(); }, 330), 248, 612),
      at(h('div', { style: { fontSize: '18px', width: '90px' } }, 'R  ', rVal), 140, 668), at(stepSlider([2, 4, 5, 8, 10, 20], 10, v => { R = v; update(); }, 330), 248, 668));
    update();
    // current dots: travel speed ∝ I
    const geo = s('svg', { width: 0, height: 0 }); geo.append(path); document.body.append(geo);
    const L = path.getTotalLength();
    ctx.onLeave(() => geo.remove());
    loop(ctx, dt => {
      phase = (phase + (V / R) * 90 * dt) % L;
      [...dots.children].forEach((d, i) => { const p = path.getPointAtLength((phase + i * L / 14) % L); d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); });
    });
  }
};

const ohmActivity = {
  render(ctx) {
    const c = ctx.content;
    c.append(panel(120, 102, 954, 630),
      at(h('div', { style: { textAlign: 'center', fontSize: '20px', fontWeight: 500 } }, 'Make the bulb glow brighter by adjusting the voltage and resistance until the current reaches 2 A.'), 178, 130, 840));
    const glow = at(h('div', { style: { borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,230,128,.95), rgba(255,230,128,0) 70%)', transition: 'opacity .2s, transform .2s' } }), 452, 124, 300, 300);
    const glass = at(h('div', { style: { borderRadius: '50%', background: '#FFF6C9', border: '4px solid #E0B400', transition: 'background .2s' } }), 533, 205, 137, 137);
    const base = at(h('div', { style: { background: '#8C7FA8', borderRadius: '0 0 18px 18px' } }), 557, 342, 90, 132);
    const cur = at(h('div', { style: { textAlign: 'center', fontSize: '22px', fontWeight: 600 } }), 404, 494, 400);
    const vv = h('b'), rv = h('b');
    let V = 10, R = 8;
    const update = () => {
      const I = V / R, f = Math.min(1, I / 2.4);
      glow.style.opacity = 0.15 + f * 0.85; glow.style.transform = `scale(${0.7 + f * 0.5})`;
      glass.style.background = `rgb(255, ${Math.round(246 - f * 30)}, ${Math.round(201 - f * 150)})`;
      cur.textContent = `Current: ${fmt(I)} A`; vv.textContent = `${V} V`; rv.textContent = `${R} Ω`;
    };
    const row = (label, val, y, slider) => [at(h('div', { style: { fontSize: '20px', fontWeight: 600 } }, label), 252, y), at(h('div', { style: { fontSize: '20px', textAlign: 'right' } }, val), 843, y, 100), at(slider, 252, y + 32)];
    c.append(glow, base, glass, cur,
      ...row('Voltage', vv, 548, stepSlider([2, 4, 6, 8, 10, 12], 10, v => { V = v; update(); }, 691)),
      ...row('Resistance', rv, 622, stepSlider([1, 2, 4, 5, 8, 10], 8, v => { R = v; update(); }, 691)));
    update();
    const over = at(h('div', { style: { background: '#fff', borderRadius: '20px', border: '2px solid var(--s200)', padding: '34px 60px', display: 'none', zIndex: 5, fontSize: '20px', lineHeight: '30px' } }), 120, 102, 954, 630);
    c.append(over);
    const check = () => {
      const I = V / R;
      over.style.display = 'block'; over.classList.remove('fade-in'); void over.offsetWidth; over.classList.add('fade-in');
      if (Math.abs(I - 2) < 1e-9) {
        sfx('right');
        over.replaceChildren(h('div', { style: { fontSize: '36px', fontWeight: 600, color: 'var(--green)', marginBottom: '18px' } }, 'Great job!'),
          h('div', {}, h('b', {}, 'Your values: '), `Voltage V = ${V} V, Resistance R = ${R} Ω`),
          h('div', { style: { margin: '10px 0 24px' } }, h('b', {}, 'Calculation: '), `I = V / R = ${V} / ${R} = 2 A`),
          h('div', { style: { background: 'var(--tint)', borderRadius: '16px', padding: '18px 24px' } }, h('b', {}, 'What did you learn? '),
            'Increasing voltage increases current, while increasing resistance decreases current, when the other value stays the same.'));
        ctx.next();
      } else {
        sfx('wrong');
        over.replaceChildren(h('div', { style: { fontSize: '36px', fontWeight: 600, color: 'var(--red)', marginBottom: '18px' } }, 'Oops! Try again'),
          h('div', {}, `Right now I = ${V} / ${R} = ${fmt(I)} A. You need exactly 2 A.`),
          h('div', { style: { background: 'var(--tint)', borderRadius: '16px', padding: '18px 24px', marginTop: '20px' } }, h('b', {}, 'Here’s a little hint. '),
            'Remember Ohm’s law: I = V / R. Increasing voltage increases current. Increasing resistance decreases current.'));
        ctx.tryAgain(() => { over.style.display = 'none'; ctx.button('Done', check, 'check'); });
      }
    };
    ctx.button('Done', check, 'check');
  }
};

/* ================= Topic 3 · Series and parallel ================= */
const festival = {
  render(ctx) {
    ctx.content.append(at(h('img', { src: 'assets/img/ch7/festival.webp', alt: 'Friends celebrating a festival under strings of lights', style: { borderRadius: '20px' } }), 120, 102, 954, 630));
  }
};

function lightString(c) {
  const svg = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
  svg.append(s('path', { d: 'M62 60 Q 597 200 1130 60', fill: 'none', stroke: '#B07B3F', 'stroke-width': 10, 'stroke-linecap': 'round' }),
    s('path', { d: 'M62 60 Q 597 200 1130 60', fill: 'none', stroke: '#E0B07A', 'stroke-width': 3, 'stroke-dasharray': '8 10' }));
  c.append(svg);
  const xs = [282, 597, 900];
  const ys = xs.map(x => { const t = (x - 62) / (1130 - 62); return (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 200 + t * t * 60; });
  return xs.map((x, i) => {
    const el = h('div', { class: 'abs', style: { left: (x - 55) + 'px', top: (ys[i] - 8) + 'px', width: '110px', height: '150px', touchAction: 'none' } });
    const cap = h('div', { class: 'abs', style: { left: '35px', top: 0, width: '40px', height: '34px', borderRadius: '10px 10px 4px 4px', background: '#CFE7EE' } });
    const glass = h('div', { class: 'abs', style: { left: '15px', top: '28px', width: '80px', height: '100px', borderRadius: '50% 50% 46% 46%', transition: 'background .25s, box-shadow .25s' } });
    el.append(glass, cap);
    el.set = on => { glass.style.background = on ? '#FFE27A' : 'rgba(255,255,255,.18)'; glass.style.boxShadow = on ? '0 0 40px 14px rgba(255,226,122,.6)' : 'inset 0 0 0 2px rgba(255,255,255,.4)'; };
    el.set(true); c.append(el); return el;
  });
}
const navyPanel = c => c.append(at(h('div', { style: { background: '#3F4778', borderRadius: '20px' } }), 120, 102, 954, 630));

const tapBulb = {
  render(ctx) {
    const c = ctx.content; navyPanel(c);
    const wrap = at(h('div', { style: { overflow: 'hidden', borderRadius: '20px' } }), 120, 102, 954, 630);
    c.append(wrap);
    const inner = h('div', { class: 'abs', style: { left: '-120px', top: '-32px', width: '1194px', height: '676px' } }); wrap.append(inner);
    const bulbs = lightString(inner);
    const msg = at(h('div', { style: { color: '#fff', textAlign: 'center', fontSize: '24px', lineHeight: '34px', fontWeight: 500 } }, 'Tap any bulb!'), 166, 560, 862);
    c.append(msg);
    let done = false;
    bulbs.forEach(b => { b.style.pointerEvents = 'auto'; b.style.cursor = 'pointer'; b.onclick = () => {
      if (done) return; done = true; sfx('drop');
      b.style.transition = 'transform .6s ease-in, opacity .6s'; b.style.transform = 'translateY(240px) rotate(18deg)'; b.style.opacity = '.0';
      setTimeout(() => { bulbs.forEach(x => x.set(false)); sfx('wrong'); }, 350);
      msg.textContent = 'All bulbs in a series circuit share a single path. When one bulb is disconnected, the path breaks, stopping current from flowing through all the bulbs.';
      msg.style.fontSize = '22px'; msg.style.top = (540 - 70) + 'px';
      ctx.next();
    }; });
    ctx.hideNext();
  }
};

const removeMiddle = {
  render(ctx) {
    const c = ctx.content; navyPanel(c);
    const wrap = at(h('div', { style: { overflow: 'hidden', borderRadius: '20px' } }), 120, 102, 954, 630);
    c.append(wrap);
    const inner = h('div', { class: 'abs', style: { left: '-120px', top: '-32px', width: '1194px', height: '676px' } }); wrap.append(inner);
    const bulbs = lightString(inner);
    c.append(at(h('div', { style: { color: '#fff', textAlign: 'center', fontSize: '24px', fontWeight: 600 } }, 'If the middle bulb is removed, what will happen?'), 120, 420, 954));
    const opts = ['Only the middle bulb turns OFF.', 'All bulbs turn OFF.', 'The other bulbs become brighter.'];
    let pick = null;
    const rows = opts.map((t, i) => {
      const ring = h('i', { class: 'ring', style: { position: 'relative', width: '30px', height: '30px', borderRadius: '50%', border: '3px solid #fff', flex: 'none' } });
      const r = at(h('button', { 'data-sfx': 'tap', style: { display: 'flex', alignItems: 'center', gap: '18px', color: '#fff', fontSize: '20px' } }, ring, t), 410, 490 + i * 60, 520, 44);
      r.ring = ring;
      r.onclick = () => { pick = i; rows.forEach(x => { x.ring.style.background = ''; x.ring.style.boxShadow = ''; }); ring.style.background = '#fff'; ring.style.boxShadow = 'inset 0 0 0 5px #3F4778'; ctx.button('Check', check, 'check'); };
      return r;
    });
    c.append(...rows);
    const fb = h('div', { class: 'abs', style: { left: '120px', width: '954px', top: (680 - 70) + 'px', textAlign: 'center', fontSize: '18px', fontWeight: 600 } });
    c.append(fb);
    const check = () => {
      rows.forEach(r => r.disabled = true);
      const ring = rows[pick].ring;
      if (pick === 1) {
        ring.style.background = 'var(--green)'; ring.style.borderColor = 'var(--green)'; ring.style.boxShadow = 'inset 0 0 0 5px #fff'; sfx('right');
        fb.style.color = '#81C784'; fb.textContent = 'Correct! Now drag the middle bulb out to see it happen.';
        ctx.hideNext();
        const mid = bulbs[1]; mid.style.pointerEvents = 'auto'; mid.style.cursor = 'grab';
        mid.style.boxShadow = '0 0 0 3px rgba(255,255,255,.6)'; mid.style.borderRadius = '20px';
        const home = { x: mid.offsetLeft, y: mid.offsetTop };
        draggable(mid, { onDrop: () => {
          if (mid.offsetTop - home.y > 80 || Math.abs(mid.offsetLeft - home.x) > 120) {
            mid.style.pointerEvents = 'none'; mid.style.opacity = '.0'; mid.style.transition = 'opacity .4s'; bulbs.forEach(b => b.set(false)); sfx('drop');
            fb.textContent = 'In a series circuit, electricity has only one path. Removing the middle bulb breaks it, so all the bulbs turn OFF.';
            ctx.next();
          } else moveTo(mid, home.x, home.y);
        } });
      } else {
        ring.style.background = 'var(--red)'; ring.style.borderColor = 'var(--red)'; ring.style.boxShadow = 'inset 0 0 0 5px #fff'; sfx('wrong');
        fb.style.color = '#FF8A80';
        fb.textContent = pick === 0 ? 'Not quite. In series there is only one path, so every bulb is affected.' : 'Not quite. A broken path means no current at all, not more.';
        ctx.tryAgain(() => { rows.forEach(r => { r.disabled = false; r.ring.style.background = ''; r.ring.style.boxShadow = ''; r.ring.style.borderColor = '#fff'; }); fb.textContent = ''; pick = null; ctx.hideNext(); });
      }
    };
    ctx.hideNext();
  }
};

export default {
  topics: [
    { steps: [testBench, sortMaterials] },
    { steps: [ohmConcept, ohmActivity] },
    { steps: [
      festival, tapBulb, removeMiddle,
      nq(1, 'How does electricity flow in a parallel circuit?', ['Through a single path.', 'Through multiple paths.', 'Through only one bulb.', 'Without a complete circuit.'], 1,
        { 0: 'Not quite. That’s series. Parallel has many paths.', 2: 'Not quite. In parallel, current splits into many paths.', 3: 'Not quite. Current always needs a complete circuit.' }),
      nq(2, 'What happens when one bulb is removed from a parallel circuit?', ['All bulbs turn OFF.', 'Only the removed bulb turns OFF.', 'The other bulbs become dim.', 'All bulbs become brighter.'], 1,
        { 0: 'Not quite. That’s series. In parallel the rest stay on.', 2: 'Not quite. Each bulb has its own path, so the rest stay the same.', 3: 'Not quite. Each bulb has its own path, so the rest stay the same.' }),
      nq(3, 'Which circuit allows other bulbs to glow even if one bulb is removed?', ['Series circuit.', 'Parallel circuit.', 'Both circuits.', 'Neither circuit.'], 1,
        { 0: 'Not quite. In series, one gap turns every bulb off.', 2: 'Not quite. In series, one gap turns every bulb off.', 3: 'Not quite. Parallel bulbs each have their own path.' }),
    ] },
  ],
};
