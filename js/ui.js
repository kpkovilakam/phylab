// Small DOM helpers shared by the app shell and chapter content.
import { sfx } from './sound.js';
export { sfx };
export const S = { scale: 1 };

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}

const SVGNS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const c of kids.flat()) if (c != null) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}

export const icon = (name, size) => h('span', { class: 'ms', style: size ? { fontSize: size + 'px' } : null }, name);

export function btn(label, { kind = 'primary', icon: ic, iconLeft, onclick } = {}) {
  return h('button', { class: `btn btn-${kind}`, onclick },
    iconLeft ? icon(iconLeft) : null, label, ic ? icon(ic) : null);
}

export function iconBtn(name, onclick, label) {
  return h('button', { class: 'icon-btn', onclick, 'aria-label': label || name }, icon(name));
}

// Position helper: Figma frame coordinates (y measured from the top of the 834 frame).
export function at(el, x, y, w, hgt) {
  el.style.position = 'absolute';
  el.style.left = x + 'px';
  el.style.top = (y - 70) + 'px';
  if (w != null) el.style.width = w + 'px';
  if (hgt != null) el.style.height = hgt + 'px';
  return el;
}

export function toast(msg) {
  const stage = document.getElementById('stage');
  const t = h('div', { class: 'toast' }, msg);
  stage.append(t);
  setTimeout(() => t.remove(), 1800);
}

// Pointer drag in stage space. onMove/onDrop receive the element's centre in its parent's coordinates.
export function draggable(el, { onStart, onMove, onDrop } = {}) {
  let sx, sy, ox, oy, id = null;
  el.addEventListener('pointerdown', e => {
    if (id !== null) return;
    id = e.pointerId; el.setPointerCapture(id);
    sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop;
    el.classList.remove('back'); el.classList.add('dragging');
    onStart && onStart();
    e.preventDefault();
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    el.style.left = ox + (e.clientX - sx) / S.scale + 'px';
    el.style.top = oy + (e.clientY - sy) / S.scale + 'px';
    onMove && onMove(centre(el));
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; el.classList.remove('dragging');
    const moved = Math.hypot(e.clientX - sx, e.clientY - sy) / S.scale;
    onDrop && onDrop(centre(el), moved < 6, { x: ox, y: oy });
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
export function centre(el) { return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 }; }
export function inside(p, el, pad = 0) {
  return p.x > el.offsetLeft - pad && p.x < el.offsetLeft + el.offsetWidth + pad &&
         p.y > el.offsetTop - pad && p.y < el.offsetTop + el.offsetHeight + pad;
}
export function moveTo(el, x, y, animate = true) {
  if (animate) el.classList.add('back');
  el.style.left = x + 'px'; el.style.top = y + 'px';
}

/* ---------- Quiz (Ch3 navy card style) ----------
   quiz({ q, options, answer, why: { index: 'Not quite. …' }, right })            */
export function quiz(def) {
  return {
    kind: 'quiz',
    render(ctx) {
      const letters = 'ABCD';
      const fb = h('div', { class: 'feedback' });
      const opts = h('div', { class: 'opts' });
      const card = h('div', { class: 'quiz-card' },
        h('div', { class: 'qn' }, `Question ${def.n || ctx.quizNo}`),
        h('div', { class: 'qt' }, def.q),
        opts);
      const reset = () => {
        opts.classList.remove('locked');
        [...opts.children].forEach(o => o.classList.remove('wrong', 'right'));
        fb.textContent = '';
        ctx.hideNext();
      };
      def.options.forEach((t, i) => {
        const o = h('button', { class: 'opt', 'data-sfx': 'none' }, h('span', {}, `${letters[i]}. ${t}`), h('i', { class: 'ring' }));
        o.onclick = () => {
          opts.classList.add('locked');
          if (i === def.answer) {
            o.classList.add('right'); sfx('right');
            fb.className = 'feedback good fade-in'; fb.textContent = def.right || 'Correct! Well done.';
            ctx.next();
          } else {
            o.classList.add('wrong'); sfx('wrong');
            fb.className = 'feedback bad fade-in';
            fb.textContent = (def.why && def.why[i]) || 'Not quite. Try again!';
            ctx.tryAgain(reset);
          }
        };
        opts.append(o);
      });
      ctx.content.append(card, fb);
      ctx.hideNext();
      // place feedback 24px under the card once laid out
      requestAnimationFrame(() => { fb.style.top = card.offsetTop + card.offsetHeight + 24 + 'px'; });
    }
  };
}
