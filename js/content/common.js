// Lesson building blocks shared by Chapters 2–8.
import { h, s, at, btn, icon, sfx } from '../ui.js';

export const gx = () => parseFloat(document.getElementById('stage').style.getPropertyValue('--gx')) || 0;

export const title = (t, y = 149, x = 0, w = 1194, align = 'center') =>
  at(h('div', { class: 'h-display', style: { textAlign: align } }, t), x, y, w);
export const subtitle = (t, y = 202, x = 0, w = 1194, align = 'center') =>
  at(h('div', { class: 'sub', style: { textAlign: align } }, t), x, y, w);

// A feedback line, placed in Figma frame coordinates.
export function feedbackLine(y, x, w) {
  const fb = h('div', { class: 'feedback' });
  fb.style.top = (y - 70) + 'px';
  if (x != null) Object.assign(fb.style, { left: x + 'px', right: 'auto', width: w + 'px' });
  fb.set = (ok, text) => { fb.className = 'feedback fade-in ' + (ok ? 'good' : 'bad'); fb.textContent = text; };
  fb.clear = () => { fb.className = 'feedback'; fb.textContent = ''; };
  return fb;
}

// Full-bleed band (ground, road…) that runs past the 1194 column to the screen edges.
export function band(y, hgt, style = {}) {
  return h('div', { class: 'abs', style: { left: 'calc(-1 * var(--gx))', right: 'calc(-1 * var(--gx))', top: (y - 70) + 'px', height: hgt + 'px', ...style } });
}

// A static picture step: the Figma screen's art as one image.
export const imageStep = (src, extra) => ({
  render(ctx) {
    ctx.content.append(h('img', { src, alt: '', class: 'abs', style: { left: 0, top: 0, width: '1194px', height: '676px', objectFit: 'contain' } }));
    extra && extra(ctx);
  }
});

// Video slot. Plays assets/video/<file>.mp4 when that file exists; until then shows
// a navy panel with the key ideas, so the lesson still teaches something.
export const videoStep = ({ heading, file, points }) => ({
  render(ctx) {
    const c = ctx.content;
    c.append(title(heading, 108));
    const box = at(h('div', { style: { borderRadius: '24px', overflow: 'hidden', background: 'var(--navy)', color: '#fff' } }), 147, 178, 900, 506);
    c.append(box);
    const placeholder = () => box.replaceChildren(h('div', { style: { padding: '56px 72px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '22px' } },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--amber)', fontSize: '18px', fontWeight: 500 } }, icon('smart_display', 28), 'Video coming soon. Here are the key ideas:'),
      ...points.map(p => h('div', { style: { display: 'flex', gap: '14px', fontSize: '24px', lineHeight: '34px', fontWeight: 500 } },
        h('span', { style: { color: 'var(--amber)' } }, '•'), h('span', {}, p)))));
    if (!file) return placeholder();
    const src = `assets/video/${file}.mp4`;
    fetch(src, { method: 'HEAD' }).then(r => {
      if (!r.ok) return placeholder();
      box.style.background = '#000';
      box.replaceChildren(h('video', { src, controls: '', playsinline: '', style: { width: '100%', height: '100%', objectFit: 'contain' } }));
    }).catch(placeholder);
  }
});

// Big tappable answer buttons on an activity screen (not the quiz card).
// opts: [{ label, x, y, w, h }], answer index, why {i: text}, right text, fbY.
export function pickButtons(ctx, { opts, answer, why = {}, right = 'Correct! Well done.', fbY, fbX, fbW, style = {}, onRight, onWrong }) {
  const fb = feedbackLine(fbY, fbX, fbW);
  const els = opts.map((o, i) => {
    const b = at(h('button', { 'data-sfx': 'none', class: 'pick', style }, o.label), o.x, o.y, o.w, o.h);
    b.onclick = () => {
      els.forEach(e => e.disabled = true);
      if (i === answer) {
        b.classList.add('right'); sfx('right'); fb.set(true, right); onRight && onRight(); ctx.next();
      } else {
        b.classList.add('wrong'); sfx('wrong'); fb.set(false, why[i] || 'Not quite. Try again!'); onWrong && onWrong(i);
        ctx.tryAgain(() => { els.forEach(e => { e.disabled = false; e.classList.remove('right', 'wrong'); }); fb.clear(); ctx.hideNext(); });
      }
    };
    return b;
  });
  ctx.content.append(...els, fb);
  ctx.hideNext();
  return { els, fb };
}

// Tap a term, then tap its match. Draws a line for each correct pair.
export function matchStep({ heading = 'Match the following', sub = 'Tap a term, then tap its match.', left, right, ans, rightOk, done = 'Well done! All pairs matched.', leftStyle = {}, rightStyle = {}, top = 236, gap = 110, hgt = 64, lw = 368, rw = 368, lx = 140 }) {
  return {
    render(ctx) {
      const c = ctx.content;
      const rx = 1194 - lx - rw;
      c.append(title(heading, 108), subtitle(sub, 160));
      const lines = s('svg', { width: 1194, height: 676, style: 'position:absolute;left:0;top:0;pointer-events:none' });
      const box = (t, x, y, w, st) => at(h('button', { class: 'mbox', style: { ...st } }, t), x, y, w, hgt);
      const L = left.map((t, k) => box(t, lx, top + k * gap, lw, leftStyle));
      const R = right.map((t, k) => box(t, rx, top + k * gap, rw, rightStyle));
      R.forEach(r => r.dataset.sfx = 'none');
      const fb = feedbackLine(top + left.length * gap + 4);
      c.append(lines, ...L, ...R, fb);
      let sel = null, matched = 0;
      const mark = (el, st) => { el.classList.remove('sel', 'ok', 'bad'); if (st) el.classList.add(st); };
      L.forEach((el, k) => el.onclick = () => { if (sel != null) mark(L[sel]); sel = k; mark(el, 'sel'); fb.clear(); });
      R.forEach((el, j) => el.onclick = () => {
        if (sel == null) { fb.set(false, 'Tap a term on the left first.'); return; }
        const k = sel; sel = null;
        if (ans[k] === j) {
          mark(L[k], 'ok'); mark(el, 'ok'); L[k].disabled = el.disabled = true; matched++; sfx('right');
          const y1 = top + k * gap - 70 + hgt / 2, y2 = top + j * gap - 70 + hgt / 2;
          lines.append(s('line', { x1: lx + lw, y1, x2: rx, y2, stroke: '#02153D', 'stroke-width': 3, 'stroke-linecap': 'round' }),
            s('circle', { cx: lx + lw, cy: y1, r: 6, fill: '#02153D' }), s('circle', { cx: rx, cy: y2, r: 6, fill: '#02153D' }));
          fb.set(true, matched === left.length ? done : ((rightOk && rightOk[k]) || 'Nice! Keep going.'));
          if (matched === left.length) ctx.next();
        } else {
          mark(L[k], 'bad'); mark(el, 'bad'); sfx('wrong');
          fb.set(false, 'Not quite. Try another match.');
          setTimeout(() => { if (!L[k].disabled) mark(L[k]); if (!el.disabled) mark(el); }, 700);
        }
      });
      ctx.hideNext();
    }
  };
}

// Requests an animation frame loop; stops on leave. fn(dt seconds, t total) returns false to stop.
export function loop(ctx, fn) {
  let raf, last = performance.now(), t = 0, stopped = false;
  const tick = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (stopped || fn(dt, t) === false) return;
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const stop = () => { stopped = true; cancelAnimationFrame(raf); };
  ctx.onLeave(stop);
  return stop;
}

export const pill = (text, bg, color = '#fff') => h('span', { class: 'tag', style: { background: bg, color } }, text);

// Soft decorative waves along the bottom of a screen (Ch6 style), full-bleed.
export function waves() {
  const w = h('div', { class: 'abs', style: { left: 'calc(-1 * var(--gx))', right: 'calc(-1 * var(--gx))', top: (609 - 70) + 'px', height: '140px', pointerEvents: 'none', overflow: 'hidden' } });
  const svg = s('svg', { width: '100%', height: 140, viewBox: '0 0 1200 140', preserveAspectRatio: 'none' });
  svg.append(s('path', { d: 'M0 50 C150 10 300 10 450 45 S750 90 900 40 S1100 10 1200 40 V140 H0 Z', fill: '#BFE6F7', opacity: .8 }),
    s('path', { d: 'M0 80 C200 40 350 60 500 85 S800 110 950 70 S1120 50 1200 75 V140 H0 Z', fill: '#8FD3F4', opacity: .8 }));
  w.append(svg); return w;
}
