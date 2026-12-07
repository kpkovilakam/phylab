// Chapter 1 · Refraction of Light
import { h, s, at, btn, icon, quiz, draggable, inside, moveTo, sfx } from '../ui.js';

const RAY_IN = '#8E44C9', RAY_OUT = '#0197AF', AMBER = '#F4A62A';
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const N_WATER = 1.33, CRIT = deg(Math.asin(1 / N_WATER)); // 48.75°

/* ----- drawing helpers ----- */
function ray(g, x1, y1, x2, y2, color, w = 3, head = 0.5) {
  g.append(s('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }));
  if (head != null) {
    const mx = x1 + (x2 - x1) * head, my = y1 + (y2 - y1) * head, a = Math.atan2(y2 - y1, x2 - x1), L = 13, sp = 0.45;
    g.append(s('polyline', { points: `${mx - L * Math.cos(a - sp)},${my - L * Math.sin(a - sp)} ${mx},${my} ${mx - L * Math.cos(a + sp)},${my - L * Math.sin(a + sp)}`,
      fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }
}
const txt = (x, y, t, a = {}) => s('text', { x, y, 'font-family': 'Fredoka', 'font-size': 14, fill: '#02153D', ...a }, t);
function arc(g, cx, cy, r, a1, a2, color = '#02153D') { // angles in degrees, SVG coords (0 = right, 90 = down)
  const p = a => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  g.append(s('path', { d: `M${x1},${y1} A${r},${r} 0 0 ${a2 > a1 ? 1 : 0} ${x2},${y2}`, fill: 'none', stroke: color, 'stroke-width': 1.5 }));
}

// Water-below-air box used by the TIR screens. i = angle of incidence (deg) in water.
function tirDiagram(w, hgt, { i, surf = 0.42, px = 0.49, len = 150, showAngle = true, labels = true }) {
  const svg = s('svg', { width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}` });
  const y0 = Math.round(hgt * surf), x0 = Math.round(w * px);
  svg.append(s('rect', { x: 0, y: 0, width: w, height: y0, fill: '#E2E5E9' }),
    s('rect', { x: 0, y: y0, width: w, height: hgt - y0, fill: '#BFCAD9' }),
    s('line', { x1: x0, y1: y0 - 62, x2: x0, y2: y0 + 62, stroke: '#02153D', 'stroke-width': 1.5 }));
  if (labels) svg.append(txt(14, 24, 'Air', { 'font-size': 14, fill: '#4A5873' }), txt(14, y0 + 24, 'Water', { 'font-size': 14, fill: '#4A5873' }));
  const g = s('g'); svg.append(g);
  const sx = x0 - len * Math.sin(rad(i)), sy = y0 + len * Math.cos(rad(i));
  ray(g, sx, sy, x0, y0, RAY_IN);
  const crit = Math.abs(i - CRIT) < 0.3;
  if (crit) {
    ray(g, x0, y0, x0 + len, y0, RAY_OUT, 3, 0.7);
    g.append(s('polyline', { points: `${x0},${y0 - 12} ${x0 + 12},${y0 - 12} ${x0 + 12},${y0}`, fill: 'none', stroke: '#02153D', 'stroke-width': 1.5 }));
  } else if (i < CRIT) {
    const r = Math.asin(N_WATER * Math.sin(rad(i)));
    ray(g, x0, y0, x0 + len * Math.sin(r), y0 - len * Math.cos(r), RAY_OUT, 3, 0.7);
  } else {
    ray(g, x0, y0, x0 + len * Math.sin(rad(i)), y0 + len * Math.cos(rad(i)), RAY_OUT, 3, 0.7);
  }
  if (showAngle) {
    arc(g, x0, y0, 30, 90 + i, 90);
    const la = rad(crit ? 90 + i + 16 : 90 + i / 2), lr = crit ? 40 : 46;
    g.append(txt(x0 + lr * Math.cos(la) - (crit ? 10 : -2), y0 + lr * Math.sin(la) + 5, crit ? '∠c' : 'i', { 'font-size': 13, 'font-weight': 600 }));
  }
  return svg;
}

/* ================= Topic 1 · Speed of light in different medium ================= */
const MEDIA = [
  { name: 'Air', v: 3.0, label: '3 × 10⁸ m/s', color: '#F7D33B' },
  { name: 'Water', v: 2.25, label: '2.25 × 10⁸ m/s', color: '#5B8DEF' },
  { name: 'Glass', v: 2.0, label: '2 × 10⁸ m/s', color: '#C9CED6' },
  { name: 'Diamond', v: 1.24, label: '1.24 × 10⁸ m/s', color: '#9B59D0' },
];

const lightRace = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-display', style: { textAlign: 'center' } }, 'The Light Race!'), 0, 132, 1194));
    c.append(at(h('div', { class: 'body', style: { textAlign: 'center' } }, 'See how light moves through air, water, glass and diamond.'), 0, 196, 1194));
    const TX = 176, TY = 262, TW = 906, TH = 300, START = 70, FIN = 822;
    const track = at(h('div', { style: { background: '#3B3B3D', borderRadius: '8px', overflow: 'hidden' } }), TX, TY, TW, TH);
    const stripe = top => h('div', { class: 'abs', style: { left: 0, right: 0, [top ? 'top' : 'bottom']: 0, height: '10px',
      background: 'repeating-linear-gradient(90deg,#E53935 0 26px,#fff 26px 52px)' } });
    const checker = x => h('div', { class: 'abs', style: { left: x + 'px', top: '10px', bottom: '10px', width: '16px',
      background: 'repeating-conic-gradient(#111 0 25%,#fff 0 50%) 0 0/8px 8px' } });
    track.append(stripe(true), stripe(false), checker(START - 16), checker(FIN),
      h('div', { class: 'abs', style: { left: (START + 30) + 'px', right: (TW - FIN + 20) + 'px', top: '149px', height: '4px',
        background: 'repeating-linear-gradient(90deg,#fff 0 28px,transparent 28px 48px)' } }),
      h('div', { class: 'abs', style: { left: '14px', top: '50%', transform: 'translateY(-50%) rotate(90deg)', color: '#fff', fontWeight: 700, fontSize: '22px', letterSpacing: '2px' } }, 'START'),
      h('div', { class: 'abs', style: { right: '4px', top: '50%', transform: 'translateY(-50%) rotate(90deg)', color: '#fff', fontWeight: 700, fontSize: '22px', letterSpacing: '2px' } }, 'FINISH'));
    c.append(track);
    const laneY = k => 46 + k * 68;
    const dots = MEDIA.map((m, k) => {
      c.append(at(h('div', { style: { fontSize: '18px', fontWeight: 600 } }, m.name), 84, TY + laneY(k) - 14));
      const d = h('div', { class: 'abs', style: { width: '24px', height: '24px', borderRadius: '50%', background: m.color, left: START - 4 + 'px', top: laneY(k) - 12 + 'px',
        boxShadow: `0 0 12px ${m.color}` } });
      track.append(d); return d;
    });
    const result = at(h('div', { style: { display: 'flex', justifyContent: 'center', gap: '12px' } }), 0, 586, 1194);
    const again = btn('Race again', { kind: 'secondary', icon: 'replay', onclick: () => run() });
    again.style.visibility = 'hidden';
    c.append(result, at(h('div', { style: { textAlign: 'center' } }, again), 0, 640, 1194));
    let raf;
    function run() {
      cancelAnimationFrame(raf); result.replaceChildren(); again.style.visibility = 'hidden';
      const t0 = performance.now() + 400, base = 1500, done = new Set();
      const tick = now => {
        MEDIA.forEach((m, k) => {
          const p = Math.max(0, Math.min(1, (now - t0) / (base * 3 / m.v)));
          dots[k].style.left = START - 4 + p * (FIN - START + 8) + 'px';
          if (p >= 1 && !done.has(k)) {
            done.add(k);
            result.append(h('span', { class: 'tag fade-in', style: { background: '#fff', border: '2px solid var(--s200)', fontSize: '16px', fontWeight: 500 } },
              h('b', { style: { fontWeight: 600 } }, `${done.size}. ${m.name} `), m.label));
          }
        });
        if (done.size < 4) raf = requestAnimationFrame(tick); else again.style.visibility = 'visible';
      };
      raf = requestAnimationFrame(tick);
    }
    run();
    ctx.onLeave(() => cancelAnimationFrame(raf));
  }
};

const knowWhy = {
  render(ctx) {
    const c = ctx.content;
    const pill = (t, x, y, w, bg, fg = '#02153D') => at(h('div', { style: { background: bg, color: fg, borderRadius: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 600 } }, t), x, y, w, 41);
    const arrow = (y, dir) => {
      const svg = s('svg', { width: 400, height: 16 });
      svg.append(s('line', { x1: 2, y1: 8, x2: 396, y2: 8, stroke: '#02153D', 'stroke-width': 2 }),
        s('polyline', { points: dir > 0 ? '386,2 396,8 386,14' : '12,2 2,8 12,14', fill: 'none', stroke: '#02153D', 'stroke-width': 2 }));
      return at(h('div', {}, svg), 222, y);
    };
    const word = (t, x, y, col) => at(h('div', { style: { color: col, fontSize: '16px' } }, t), x, y);
    c.append(
      at(h('div', { class: 'h-display' }, 'Do you know why?'), 138, 149),
      at(h('div', { class: 'body' }, 'Light travels at different speeds in different media. But what makes its speed change?'), 138, 206, 1007),
      at(h('div', { style: { background: '#FFF5E2', border: '2px solid #02153D', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontSize: '16px' } },
        'optical density', h('span', { style: { fontSize: '20px' } }, '∝'), '1 / speed of light'), 138, 247, 330, 51),
      at(h('div', { style: { border: '2px solid #02153D', borderRadius: '15px' } }), 138, 323, 597, 309),
      at(h('div', { style: { fontSize: '20px', fontWeight: 600 } }, 'Optical density – ', h('span', { style: { fontWeight: 400, fontSize: '18px' } }, 'how much a material slows down light')), 167, 345),
      pill('Diamond', 167, 380, 145, '#462979', '#fff'), pill('Glass', 321, 380, 124, '#F8F8FA'), pill('Water', 454, 380, 134, '#D6E8FF'), pill('Air', 598, 380, 109, '#F5FDFF'),
      word('LOW', 167, 431, '#C62828'), arrow(432, 1), word('HIGH', 662, 431, '#2E7D32'),
      at(h('div', { style: { fontSize: '20px', fontWeight: 600 } }, 'Speed of light – ', h('span', { style: { fontWeight: 400, fontSize: '18px' } }, 'how fast light moves through it')), 167, 503),
      pill('Air', 167, 540, 109, '#F5FDFF'), pill('Water', 289, 540, 134, '#D6E8FF'), pill('Glass', 434, 540, 124, '#F8F8FA'), pill('Diamond', 575, 540, 145, '#462979', '#fff'),
      word('FAST', 167, 590, '#2E7D32'), arrow(590, -1), word('SLOW', 662, 590, '#C62828'),
    );
  }
};

const arrangeMedia = {
  render(ctx) {
    const c = ctx.content;
    const ORDER = ['Air', 'Water', 'Glass', 'Diamond'];
    const START = ['Glass', 'Water', 'Diamond', 'Air'];
    const rowY = k => 186 + k * 86;
    c.append(
      at(h('div', { class: 'h-display', style: { textAlign: 'center' } }, 'Arrange the media'), 0, 132, 1194),
      at(h('div', { class: 'body', style: { textAlign: 'center' } }, 'Drag the media into the correct order, from ', h('b', {}, 'LOWEST'), ' to ', h('b', {}, 'HIGHEST'), ' optical density.'), 0, 190, 1194),
      h('div', { class: 'abs', style: { left: '590px', top: '196px', width: '2px', height: '300px', background: 'var(--s400)' } }));
    const slots = ORDER.map((m, k) => {
      c.append(h('div', { class: 'num', style: { left: '658px', top: rowY(k) + 12 + 'px' } }, k + 1));
      const sl = h('div', { class: 'slot', style: { left: '750px', top: rowY(k) + 'px' } });
      c.append(sl); return sl;
    });
    const msg = h('div', { class: 'feedback bad', style: { top: '552px' } });
    c.append(msg);
    let placed = 0;
    ctx.hideNext();
    const wrong = chip => {
      msg.textContent = 'Not quite. Try again! Start with the lowest optical density.';
      msg.classList.remove('fade-in'); void msg.offsetWidth; msg.classList.add('fade-in');
      sfx('wrong'); chip.classList.add('shake'); setTimeout(() => chip.classList.remove('shake'), 400);
    };
    const place = (chip, name, home) => {
      if (name === ORDER[placed]) {
        moveTo(chip, 750, rowY(placed)); chip.classList.add('placed'); placed++; msg.textContent = ''; sfx(placed === 4 ? 'right' : 'drop');
        if (placed === 4) { msg.className = 'feedback good fade-in'; msg.textContent = 'Correct! Well done.'; ctx.next(); }
      } else { moveTo(chip, home.x, home.y); wrong(chip); }
    };
    START.forEach((name, k) => {
      const chip = h('div', { class: 'chip', style: { left: '204px', top: rowY(k) + 'px' } }, name);
      c.append(chip);
      const home = { x: 204, y: rowY(k) };
      draggable(chip, {
        onMove: p => slots.forEach((sl, j) => sl.classList.toggle('hot', j === placed && inside(p, sl, 10))),
        onDrop: (p, tap) => {
          slots.forEach(sl => sl.classList.remove('hot'));
          if (tap) return place(chip, name, home);
          const hit = slots.findIndex(sl => inside(p, sl, 20));
          if (hit === -1) return moveTo(chip, home.x, home.y);
          if (hit !== placed) { moveTo(chip, home.x, home.y); return wrong(chip); }
          place(chip, name, home);
        }
      });
    });
  }
};

/* ================= Topic 2 · Refraction of light ================= */
const bentStraw = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-display' }, 'Why does the straw look bent?'), 138, 149),
      at(h('div', { style: { fontSize: '16px' } }, 'Let’s find out!'), 138, 204));
    const W = 627, H = 346, sy = 150; // water surface y
    const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
    svg.innerHTML = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2546"/><stop offset="1" stop-color="#0E1430"/></linearGradient>
      <linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E86C9" stop-opacity=".85"/><stop offset="1" stop-color="#155C99" stop-opacity=".95"/></linearGradient>
      <clipPath id="above"><rect x="0" y="0" width="${W}" height="${sy}"/></clipPath><clipPath id="below"><rect x="0" y="${sy}" width="${W}" height="${H}"/></clipPath></defs>
      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <rect x="60" y="248" width="360" height="16" rx="3" fill="#6B4226"/><rect x="80" y="264" width="14" height="82" fill="#5A361E"/><rect x="386" y="264" width="14" height="82" fill="#5A361E"/>`;
    const straw = s('g'); svg.append(straw);
    const glass = s('g'); svg.append(glass);
    glass.innerHTML = `<rect x="150" y="${sy}" width="180" height="${246 - sy}" fill="url(#wat)"/>
      <path d="M150 60 V246 H330 V60" fill="none" stroke="#DDE8F5" stroke-opacity=".8" stroke-width="3"/>
      <line x1="150" y1="${sy}" x2="330" y2="${sy}" stroke="#9FD3FF" stroke-width="2"/>
      <text x="164" y="${sy - 12}" font-family="Fredoka" font-size="13" letter-spacing="2" fill="#C9D6E8">AIR</text>
      <text x="164" y="${sy + 26}" font-family="Fredoka" font-size="13" letter-spacing="2" fill="#E3EEF9">WATER</text>`;
    // straw: top (300,20) → real tip (200,236); crosses the surface at P
    const T = [300, 20], B = [200, 236];
    const tP = (sy - T[1]) / (B[1] - T[1]), P = [T[0] + (B[0] - T[0]) * tP, sy];
    const apparent = [B[0] - 14, sy + (B[1] - sy) / N_WATER];
    const line = (a, b, extra = {}) => s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#F4B942', 'stroke-width': 11, 'stroke-linecap': 'round', ...extra });
    const top = s('g', { 'clip-path': 'url(#above)' }, line(T, B));
    const realLow = s('g', { 'clip-path': 'url(#below)' }, line(T, B));
    const seenLow = line(P, apparent, { opacity: 0 });
    const ghost = line(P, B, { stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '6 6', opacity: 0, 'stroke-linecap': 'butt' });
    const ghostLbl = txt(B[0] - 34, B[1] + 22, 'real straw', { fill: '#fff', 'font-size': 12, opacity: 0 });
    straw.append(top, realLow, seenLow);
    svg.append(ghost, ghostLbl);
    const scene = at(h('div', { style: { borderRadius: '16px', overflow: 'hidden' } }, svg), 140, 248, W, H);
    const note = at(h('div', { class: 'body', style: { textAlign: 'center' } }, 'Watch the straw as light bends at the water surface.'), 820, 340, 260);
    const status = at(h('div', { style: { textAlign: 'center', fontSize: '18px', fontWeight: 600, color: 'var(--teal)', minHeight: '28px' } }), 820, 440, 260);
    const replay = at(h('div', { style: { textAlign: 'center', visibility: 'hidden' } }, btn('Watch again', { kind: 'secondary', icon: 'replay', onclick: () => play() })), 820, 500, 260);
    c.append(scene, note, status, replay);
    let timers = [];
    function play() {
      timers.forEach(clearTimeout); timers = [];
      replay.style.visibility = 'hidden'; status.textContent = '';
      straw.style.transition = 'none'; straw.style.transform = 'translateY(-200px)';
      [realLow, seenLow, ghost, ghostLbl].forEach(e => { e.style.transition = 'none'; });
      realLow.style.opacity = 1; seenLow.style.opacity = 0; ghost.style.opacity = 0; ghostLbl.style.opacity = 0;
      void svg.getBoundingClientRect();
      timers.push(setTimeout(() => { straw.style.transition = 'transform 1.4s ease-out'; straw.style.transform = 'none'; status.textContent = 'Dipping the straw in…'; }, 300));
      timers.push(setTimeout(() => {
        [realLow, seenLow].forEach(e => e.style.transition = 'opacity .9s');
        realLow.style.opacity = 0; seenLow.style.opacity = 1; status.textContent = 'Now it looks bent!';
      }, 2000));
      timers.push(setTimeout(() => {
        [ghost, ghostLbl].forEach(e => { e.style.transition = 'opacity .6s'; e.style.opacity = 1; });
        status.textContent = 'The real straw is straight.'; replay.style.visibility = 'visible';
      }, 3400));
    }
    play();
    ctx.onLeave(() => timers.forEach(clearTimeout));
  }
};

function caseDiagram(kind) { // 1: air → water (towards normal), 2: water → air (away from normal)
  const W = 363, H = 235, y0 = 112, x0 = 181, i = 55, r = deg(Math.asin(Math.sin(rad(i)) / N_WATER));
  const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  svg.innerHTML = `<defs><linearGradient id="w${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3F8FD8"/><stop offset="1" stop-color="#0D3F80"/></linearGradient></defs>
    <rect width="${W}" height="${y0}" fill="#F4F8FC"/>
    <path d="M0 ${y0} q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V${H} H0Z" fill="url(#w${kind})"/>`;
  const g = s('g'); svg.append(g);
  g.append(s('line', { x1: x0, y1: 10, x2: x0, y2: H - 10, stroke: '#02153D', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }));
  const L1 = 120, L2 = 118;
  if (kind === 1) {
    ray(g, x0 - L1 * Math.sin(rad(i)), y0 - L1 * Math.cos(rad(i)), x0, y0, AMBER, 3.5);
    ray(g, x0, y0, x0 + L2 * Math.sin(rad(r)), y0 + L2 * Math.cos(rad(r)), '#FFD166', 3.5);
    arc(g, x0, y0, 28, 270 - i, 270); arc(g, x0, y0, 34, 90 - r, 90, '#fff');
    g.append(txt(x0 - 26, y0 - 34, 'θ₁', { 'font-size': 15 }), txt(x0 + 10, y0 + 54, 'θ₂', { 'font-size': 15, fill: '#fff' }),
      label(16, 14, 'Incident ray'), label(250, 124, 'Refracted ray'));
  } else {
    ray(g, x0 - L2 * Math.sin(rad(r)), y0 + L2 * Math.cos(rad(r)), x0, y0, AMBER, 3.5);
    ray(g, x0, y0, x0 + L1 * Math.sin(rad(i)), y0 - L1 * Math.cos(rad(i)), '#E8A21C', 3.5);
    arc(g, x0, y0, 30, 270, 270 + i); arc(g, x0, y0, 34, 90, 90 + r, '#fff');
    g.append(txt(x0 + 12, y0 - 36, 'θ₂', { 'font-size': 15 }), txt(x0 - 30, y0 + 52, 'θ₁', { 'font-size': 15, fill: '#fff' }),
      label(16, 160, 'Incident ray'), label(220, 14, 'Refracted ray'));
  }
  g.append(kind === 1 ? label(12, 190, 'Water (denser)', 'n = 1.33') : label(214, 190, 'Water (denser)', 'n = 1.33'));
  return svg;
  function label(x, y, t, t2) {
    const grp = s('g');
    grp.append(s('rect', { x, y, width: t2 ? 136 : 96, height: t2 ? 36 : 20, rx: 4, fill: '#FFF8E6', stroke: '#02153D', 'stroke-width': 1 }),
      txt(x + 8, y + 14.5, t, { 'font-size': 12, 'font-style': 'italic' }));
    if (t2) grp.append(txt(x + 8, y + 30, t2, { 'font-size': 12 }));
    return grp;
  }
}

const howLightBends = {
  render(ctx) {
    const c = ctx.content;
    const card = (kind, x, title, col, caption) => [
      at(h('div', { style: { fontSize: '22px', fontWeight: 600, color: col } }, title), x, 262),
      at(h('div', { style: { borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 0 var(--s200)' } }, caseDiagram(kind),
        h('div', { style: { background: col, color: '#fff', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px', fontWeight: 500 } }, caption)), x, 300, 363)];
    c.append(at(h('div', { class: 'h-display' }, 'How does light bend?'), 138, 149),
      at(h('div', { class: 'body' }, 'Light bends because its speed changes as it goes from one medium to another.'), 138, 206, 920),
      ...card(1, 140, 'CASE 1', '#472878', 'Light ray bends towards normal'),
      ...card(2, 540, 'CASE 2', '#0197AF', 'Light ray moves away from normal'),
      at(h('div', { class: 'body', style: { color: 'var(--s700)', fontSize: '16px', lineHeight: '24px' } },
        h('b', { style: { color: 'var(--navy)' } }, 'Air → water: '), 'light slows down, so it bends towards the normal.', h('br'), h('br'),
        h('b', { style: { color: 'var(--navy)' } }, 'Water → air: '), 'light speeds up, so it bends away.'), 935, 320, 200));
  }
};

function diamondDiagram(correct) {
  const W = 304, H = 248, y0 = 136, x0 = 150;
  const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  svg.append(s('rect', { width: W, height: y0, fill: '#E2E5E9' }), s('rect', { y: y0, width: W, height: H - y0, fill: '#472878' }),
    s('line', { x1: x0, y1: 76, x2: x0, y2: 196, stroke: '#02153D', 'stroke-width': 1.5 }),
    txt(18, 26, '*AIR', { 'font-size': 12, 'font-weight': 600 }), txt(18, H - 18, '*DIAMOND', { 'font-size': 12, 'font-weight': 600, fill: '#fff' }));
  const g = s('g'); svg.append(g);
  ray(g, 58, 42, x0, y0, '#A066E0', 2.5, 0.75);
  if (correct) ray(g, x0, y0, 196, 232, '#2BB6CC', 2.5, 0.75); else ray(g, x0, y0, 240, 168, '#2BB6CC', 2.5, 0.75);
  return svg;
}

const fixTheRay = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-display' }, 'Fix the Light Ray'), 150, 149),
      at(h('div', { style: { fontSize: '16px' } }, 'One ray is drawn wrong. Which diagram is right?'), 150, 202),
      at(h('div', { class: 'body' }, 'A light ray travels from air to diamond. Which diagram correctly shows what happens when light enters diamond?'), 150, 246, 580));
    const fb = h('div', { class: 'abs fade-in', style: { left: '150px', top: '578px', width: '900px' } });
    const opts = [];
    const pick = k => {
      const right = k === 1; sfx(right ? 'right' : 'wrong');
      opts[k].box.style.borderColor = right ? 'var(--green)' : 'var(--red)';
      opts[k].dot.style.background = right ? 'var(--green)' : 'var(--red)';
      opts.forEach(o => o.box.style.pointerEvents = 'none');
      fb.replaceChildren(
        h('div', { style: { fontSize: '22px', fontWeight: 600, color: right ? 'var(--green)' : 'var(--red)' } }, right ? 'Correct! Well done.' : 'Not quite. Light slows in diamond, so it bends towards the normal.'),
        ...(right ? [h('div', { class: 'body', style: { marginTop: '4px' } }, 'Light slows down in diamond, so it bends towards the normal.')] : []));
      if (right) ctx.next();
      else ctx.tryAgain(() => {
        opts.forEach(o => { o.box.style.borderColor = 'transparent'; o.dot.style.background = 'var(--navy)'; o.box.style.pointerEvents = ''; });
        fb.replaceChildren(); ctx.hideNext();
      });
    };
    [['A', 150, 210, false], ['B', 556, 612, true]].forEach(([L, cx, bx, ok], k) => {
      const dot = at(h('div', { style: { borderRadius: '50%', background: 'var(--navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 500 } }, L), cx, 452, 40, 40);
      const box = at(h('button', { 'data-sfx': 'none', style: { borderRadius: '16px', overflow: 'hidden', border: '4px solid transparent', padding: 0, lineHeight: 0, boxShadow: '0 4px 0 var(--s200)' }, onclick: () => pick(k) }, diamondDiagram(ok)), bx - 4, 344, 312, 256);
      opts.push({ dot, box }); c.append(dot, box);
    });
    c.append(fb);
    ctx.hideNext();
  }
};

/* ================= Topic 3 · Total internal reflection ================= */
const tirSlider = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-display' }, 'Watch Light Reflect inside'), 150, 149),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 500 } }, 'Change the angle to see total internal reflection.'), 150, 196, 400));
    const box = at(h('div', { style: { borderRadius: '16px', overflow: 'hidden' } }), 146, 278, 548, 248);
    const val = at(h('div', { style: { fontSize: '24px', fontWeight: 600, color: '#472878', width: '80px' } }), 1050, 372);
    const range = h('input', { type: 'range', class: 'range', min: 20, max: 75, step: 0.1, value: 40 });
    const status = at(h('div', { style: { fontSize: '20px', lineHeight: '28px', fontWeight: 500 } }), 752, 430, 330);
    c.append(box, at(h('div', { style: { fontSize: '24px', fontWeight: 600 } }, 'Adjust the angle:'), 752, 304), at(range, 752, 382), val, status);
    const draw = v => {
      let i = +v;
      if (Math.abs(i - CRIT) < 0.8) i = CRIT;
      const crit = i === CRIT;
      box.replaceChildren(tirDiagram(548, 248, { i }));
      val.textContent = (crit ? '48.8' : Math.round(i)) + '°';
      range.style.setProperty('--p', ((+v - 20) / 55 * 100) + '%');
      if (crit) { status.style.color = '#472878'; status.textContent = 'Critical angle! The light skims along the surface.'; }
      else if (i < CRIT) { status.style.color = 'var(--teal)'; status.textContent = 'Light bends out into the air.'; }
      else { status.style.color = 'var(--green)'; status.textContent = 'Total internal reflection! All the light bounces back.'; }
    };
    range.addEventListener('input', () => draw(range.value));
    range.addEventListener('change', () => { if (Math.abs(range.value - CRIT) < 0.8) range.value = 48.8; draw(range.value); });
    draw(40);
  }
};

const criticalAngle = {
  render(ctx) {
    const c = ctx.content;
    c.append(at(h('div', { class: 'h-display' }, 'What is Critical Angle?'), 150, 149),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 500 } }, 'The angle of incidence in the denser medium for which the angle of refraction is 90°.'), 150, 200, 620),
      at(h('div', { style: { borderRadius: '16px', overflow: 'hidden' } }, tirDiagram(548, 248, { i: CRIT })), 146, 300, 548, 248),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 600, color: '#472878' } }, '1) Angle of incidence in the denser medium'), 752, 340, 340),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 600, color: 'var(--teal)' } }, '2) Angle of refraction = 90°'), 752, 440, 340),
      at(h('div', { style: { fontSize: '16px', color: 'var(--s700)' } }, 'For water, the critical angle is about 48.8°.'), 752, 510, 340));
  }
};

const whatIsTIR = {
  render(ctx) {
    const c = ctx.content;
    const fig = (i, x) => at(h('div', { style: { borderRadius: '16px', overflow: 'hidden' } }, tirDiagram(274, 234, { i, len: 90, labels: false, showAngle: i === CRIT })), x, 296, 274, 234);
    c.append(at(h('div', { class: 'h-display' }, 'What is Total Internal Reflection?'), 150, 149),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 500 } }, 'When the angle of incidence is greater than the critical angle, light is totally reflected.'), 150, 200, 620),
      fig(CRIT, 282), fig(62, 660),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 600, color: '#472878' } }, '1) Light travels from denser to rarer medium'), 282, 548, 290),
      at(h('div', { style: { fontSize: '22px', lineHeight: '30px', fontWeight: 600, color: 'var(--teal)' } }, '2) Incident angle > Critical angle'), 660, 548, 300));
  }
};

const matchTIR = {
  render(ctx) {
    const c = ctx.content;
    const LEFT = ['Critical angle', 'Total internal reflection', 'Optical fibre'];
    const RIGHT = ['Used to carry light through repeated internal reflections.', 'Complete reflection of light back into the optically denser medium.', 'The angle of incidence at which the refracted ray travels along the boundary.'];
    const ANS = [2, 1, 0];
    const LY = [246, 356, 464], RY = [232, 340, 448];
    c.append(at(h('div', { class: 'h-display' }, 'Match the following'), 140, 149),
      at(h('div', { style: { fontSize: '16px', color: 'var(--s700)' } }, 'Tap a term, then tap what it means.'), 140, 202));
    const lines = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
    const box = (t, x, y, w, hh, fs) => at(h('button', { style: { background: '#fff', border: '2px solid var(--s400)', borderRadius: '24px', fontSize: fs + 'px', lineHeight: '24px', textAlign: 'left', padding: '0 22px', transition: 'border-color .15s, background .15s' } }, t), x, y, w, hh);
    const L = LEFT.map((t, k) => box(t, 140, LY[k], 368, 56, 18));
    const R = RIGHT.map((t, k) => box(t, 612, RY[k], 442, 84, 17));
    R.forEach(r => r.dataset.sfx = 'none');
    const fb = h('div', { class: 'feedback', style: { top: '540px' } });
    c.append(...L, ...R, lines, fb);
    let sel = null, matched = 0;
    const style = (el, state) => {
      el.style.borderColor = { sel: 'var(--teal)', ok: 'var(--navy)', bad: 'var(--red)', none: 'var(--s400)' }[state];
      el.style.background = { sel: 'var(--tint)', ok: '#F3F6FA', bad: 'var(--red-bg)', none: '#fff' }[state];
    };
    L.forEach((el, k) => el.onclick = () => { if (sel != null) style(L[sel], 'none'); sel = k; style(el, 'sel'); fb.textContent = ''; });
    R.forEach((el, j) => el.onclick = () => {
      if (sel == null) { fb.className = 'feedback bad fade-in'; fb.textContent = 'Tap a term on the left first.'; return; }
      const k = sel; sel = null;
      if (ANS[k] === j) {
        style(L[k], 'ok'); style(el, 'ok'); L[k].disabled = el.disabled = true; matched++; sfx('right');
        const y1 = LY[k] - 70 + 28, y2 = RY[j] - 70 + 42;
        ray(lines, 508, y1, 612, y2, '#02153D', 2, 1);
        fb.className = 'feedback good fade-in';
        fb.textContent = matched === 3 ? 'Correct! Well done.' : 'Nice! Keep going.';
        if (matched === 3) ctx.next();
      } else {
        style(L[k], 'bad'); style(el, 'bad'); sfx('wrong');
        fb.className = 'feedback bad fade-in'; fb.textContent = 'Not quite. Try another match.';
        setTimeout(() => { if (!L[k].disabled) style(L[k], 'none'); if (!el.disabled) style(el, 'none'); }, 700);
      }
    });
    ctx.hideNext();
  }
};

export default {
  topics: [
    { steps: [
      lightRace, knowWhy, arrangeMedia,
      quiz({ n: 1, q: 'Material A allows light to travel faster than Material B. Which material has higher optical density?',
        options: ['Material A', 'Material B', 'Both have the same optical density'], answer: 1,
        why: { 0: 'Not quite. Light slows down in denser materials. Try B.', 2: 'Not quite. Light is faster in A, so B is denser.' } }),
      quiz({ n: 2, q: 'Light moves at 1.25 × 10⁸ m/s in a material. Which material is it?',
        options: ['Air', 'Glass', 'Diamond'], answer: 2,
        why: { 0: 'Not quite. Light is fastest in air. This one is slower.', 1: 'Not quite. Glass is faster than this. Think denser.' } }),
    ] },
    { steps: [bentStraw, howLightBends, fixTheRay] },
    { steps: [tirSlider, criticalAngle, whatIsTIR, matchTIR] },
  ],
};
