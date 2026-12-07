import { CHAPTERS } from './content/index.js';
import { S, h, s, icon, btn, iconBtn } from './ui.js';
import { sound, splashChime, sfx } from './sound.js';

const stage = document.getElementById('stage');

/* ---------- fit the 1194×834 tablet frame to any screen ---------- */
// The design is 1194×834. We scale it to fit, then stretch the stage to fill the
// rest of the screen: bars and background go edge to edge, content stays centred.
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight;
  S.scale = Math.min(vw / 1194, vh / 834);
  const W = vw / S.scale, H = vh / S.scale;
  stage.style.width = W + 'px';
  stage.style.height = H + 'px';
  stage.style.transform = `scale(${S.scale})`;
  stage.style.setProperty('--gx', (W - 1194) / 2 + 'px');
  stage.style.setProperty('--gy', (H - 834) / 2 + 'px');
}
window.addEventListener('resize', fit);
fit();

/* ---------- progress, saved on this device ---------- */
const KEY = 'phylab.progress.v1';
const progress = {
  data: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(),
  done(c, t) { return !!this.data[`${c}.${t}`]; },
  set(c, t) { this.data[`${c}.${t}`] = 1; localStorage.setItem(KEY, JSON.stringify(this.data)); },
  count(c) { return [1, 2, 3].filter(t => this.done(c, t)).length; },
};

const go = path => { location.hash = '#/' + path; };
const chapterOf = n => CHAPTERS.find(c => c.n === +n);
const modules = {};
async function loadChapter(ch) {
  if (!ch.load) return null;
  return modules[ch.n] || (modules[ch.n] = (await ch.load()).default);
}

/* ---------- shell pieces ---------- */
function screen(...kids) { return h('div', { class: 'screen' }, ...kids); }
const col = (...kids) => h('div', { class: 'col' }, ...kids);

function lessonNavbar(ch, topicTitle, pct) {
  return h('div', { class: 'navbar lesson' },
    h('div', { class: 'left' }, iconBtn('close', () => go(`c/${ch.n}`), 'Close')),
    h('div', { class: 'crumb' },
      h('div', { class: 'chap' }, h('span', { class: 'badge' }, ch.n), ch.title),
      h('div', { class: 'topic' }, topicTitle)),
    h('div', { class: 'right' }, iconBtn('home', () => go(''), 'Home')),
    h('div', { class: 'progress' }, h('i', { style: { width: pct + '%' } })));
}

function bottomBar() {
  const left = h('div', { class: 'bb-left' });
  const right = h('div', { class: 'bb-right' });
  return { el: h('div', { class: 'bottombar' }, left, right), left, right };
}

/* ---------- screens ---------- */
function logoSVG() {
  const svg = s('svg', { viewBox: '0 0 400 400', width: 200, height: 200, class: 'logo' });
  const orbits = [
    { c: '#F4B942', rot: 0, dur: 2.4 },
    { c: '#472878', rot: 60, dur: 3.1 },
    { c: '#0197AF', rot: -60, dur: 2.7 },
  ];
  orbits.forEach(o => {
    const g = s('g', { transform: `rotate(${o.rot} 200 200)` });
    const d = 'M200 18 A 52 182 0 1 1 199.9 18 Z';
    g.append(s('path', { d, fill: 'none', stroke: o.c, 'stroke-width': 24, opacity: 0.94 }));
    const e = s('circle', { r: 13, fill: '#fff', stroke: o.c, 'stroke-width': 6 });
    e.append(s('animateMotion', { dur: o.dur + 's', repeatCount: 'indefinite', path: d }));
    g.append(e); svg.append(g);
  });
  svg.append(s('circle', { cx: 200, cy: 200, r: 24, fill: '#02153D' }));
  return svg;
}

function Splash() {
  const tap = h('button', { class: 'btn btn-primary splash-tap' }, 'Tap to start', icon('arrow_forward'));
  const logo = logoSVG();
  const scr = screen(h('div', { class: 'screen splash' }, logo, h('div', { class: 'wm' }, 'Phy', h('b', {}, 'Lab')), tap));
  stage.replaceChildren(scr);
  let started = false;
  const start = () => {
    if (started) return; started = true;
    splashChime();
    logo.querySelectorAll('animateMotion').forEach(a => a.setAttribute('dur', (parseFloat(a.getAttribute('dur')) / 3) + 's'));
    logo.classList.add('zoom'); tap.style.visibility = 'hidden';
    const tm = setTimeout(() => { sessionStorage.setItem('phylab.splash', '1'); go(''); }, 1500);
    cleanup.push(() => clearTimeout(tm));
  };
  scr.addEventListener('click', start);
  cleanup.push(() => sessionStorage.setItem('phylab.splash', '1'));
}

function Home() {
  const cards = CHAPTERS.map((ch, i) => {
    const n = progress.count(ch.n);
    const x = 80 + (i % 4) * 264.5, y = 168 + Math.floor(i / 4) * 282;
    const card = h('button', { class: 'card' + (ch.load ? '' : ' soon'), style: { left: x + 'px', top: y + 'px', width: '241px', height: '258px' },
      onclick: () => ch.load ? go(`c/${ch.n}`) : null },
      h('img', { class: 'art', src: `assets/img/home/ch${ch.n}.webp`, alt: '', style: { height: '150px' } }),
      h('div', { class: 'cbody' },
        h('div', { class: 'label' }, `Chapter ${ch.n}`),
        h('div', { class: 'title' }, ch.title),
        h('div', { class: 'pbar' + (n === 3 ? ' full' : '') }, h('i', { style: { width: (n / 3 * 100) + '%' } }))),
      ch.load ? null : h('span', { class: 'soon-tag' }, 'Coming soon'));
    return card;
  });
  stage.replaceChildren(screen(
    h('div', { class: 'navbar' },
      h('div', { class: 'wordmark' }, 'Phy', h('b', {}, 'Lab')),
      h('div', { class: 'right', style: { top: '11px' } }, h('button', { class: 'icon-btn', style: { width: '44px', height: '44px', boxShadow: 'none', borderWidth: '1.5px' }, onclick: () => go('profile'), 'aria-label': 'Profile' }, icon('person')))),
    col(h('div', { class: 'abs', style: { left: '80px', top: '112px' } },
      h('div', { class: 'h-display' }, 'What will you explore today?'),
      h('div', { class: 'sub', style: { marginTop: '4px' } }, 'Pick a chapter and start where you like.')),
    h('div', { class: 'abs', style: { left: 0, top: '70px', width: '1194px', height: '764px' } }, cards))));
}

async function Topics(cn) {
  const ch = chapterOf(cn);
  if (!ch || !ch.load) return go('');
  const cards = ch.topics.map((t, i) => {
    const done = progress.done(ch.n, i + 1);
    return h('button', { class: 'card', style: { left: 80 + i * 352.5 + 'px', top: '168px', width: '329px', height: '408px' }, onclick: () => go(`c/${ch.n}/t/${i + 1}/1`) },
      h('img', { class: 'art', src: `assets/img/topics/${ch.n}-${i + 1}.webp`, alt: '', style: { height: '300px' } }),
      h('div', { class: 'cbody' },
        h('div', { class: 'label' }, `Topic ${i + 1}`),
        h('div', { class: 'title', style: { fontSize: '19px' } }, t),
        h('div', { class: 'pbar' + (done ? ' full' : '') }, h('i', { style: { width: done ? '100%' : '0' } }))),
      );
  });
  stage.replaceChildren(screen(
    h('div', { class: 'navbar' },
      h('div', { class: 'left' }, iconBtn('arrow_back', () => go(''), 'Back')),
      h('div', { class: 'crumb solo' }, h('div', { class: 'chap' }, h('span', { class: 'badge', style: { height: '24px', minWidth: '24px', borderRadius: '12px', fontSize: '14px' } }, ch.n), ch.title))),
    col(h('div', { class: 'abs', style: { left: '80px', top: '112px' } },
      h('div', { class: 'h-display' }, 'Where do you want to start?'),
      h('div', { class: 'sub', style: { marginTop: '4px' } }, 'Pick any topic and dive in.')),
    h('div', { class: 'abs', style: { left: 0, top: '70px', width: '1194px', height: '764px' } }, cards))));
}

let cleanup = [];
function runCleanup() { cleanup.forEach(f => { try { f(); } catch {} }); cleanup = []; }

async function Step(cn, tn, sn) {
  const ch = chapterOf(cn);
  const mod = ch && await loadChapter(ch);
  const topic = mod && mod.topics[tn - 1];
  if (!topic) return go('');
  const steps = topic.steps;
  const i = Math.max(0, Math.min(steps.length - 1, sn - 1));
  const step = steps[i];
  const isLast = i === steps.length - 1;
  const pct = (i + 1) / (steps.length + 1) * 100;
  const bb = bottomBar();
  const content = h('div', { class: 'content' });
  const advance = () => go(isLast ? `c/${cn}/t/${tn}/done` : `c/${cn}/t/${tn}/${i + 2}`);
  const nextLabel = isLast ? 'Finish' : 'Next';
  const ctx = {
    content, chapter: ch, topicNo: +tn, stepNo: i + 1, isLast,
    quizNo: steps.slice(0, i + 1).filter(s => s.kind === 'quiz').length,
    next(label = nextLabel, ic = 'arrow_forward') { bb.right.replaceChildren(btn(label, { icon: ic, onclick: advance })); },
    hideNext() { bb.right.replaceChildren(); },
    tryAgain(fn) { bb.right.replaceChildren(btn('Try again', { icon: 'replay', onclick: fn })); },
    advance,
    onLeave(fn) { cleanup.push(fn); },
  };
  if (i > 0) bb.left.append(btn('Back', { kind: 'secondary', iconLeft: 'arrow_back', onclick: () => go(`c/${cn}/t/${tn}/${i}`) }));
  ctx.next();
  stage.replaceChildren(screen(content, lessonNavbar(ch, ch.topics[tn - 1], pct), bb.el));
  step.render(ctx);
}

function TopicDone(cn, tn) {
  sfx('complete');
  const ch = chapterOf(cn);
  const title = ch.topics[tn - 1];
  const bb = bottomBar();
  bb.left.append(btn('Back', { kind: 'secondary', iconLeft: 'arrow_back', onclick: () => history.back() }));
  bb.right.append(btn('Finish', { icon: 'arrow_forward', onclick: () => {
    progress.set(ch.n, +tn);
    go(progress.count(ch.n) === 3 ? `c/${cn}/done` : `c/${cn}`);
  } }));
  stage.replaceChildren(screen(
    h('div', { class: 'content' }, h('div', { class: 'complete fade-in' },
      h('img', { src: 'assets/img/ui/topic-complete.webp', alt: '' }),
      h('h2', {}, 'Topic complete!'),
      h('p', {}, `Nice work on ${title}.`))),
    lessonNavbar(ch, title, 100), bb.el));
}

function ChapterDone(cn) {
  sfx('complete');
  const ch = chapterOf(cn);
  const bb = bottomBar();
  bb.left.append(btn('Back', { kind: 'secondary', iconLeft: 'arrow_back', onclick: () => go(`c/${cn}`) }));
  bb.right.append(btn('Back to chapters', { icon: 'arrow_forward', onclick: () => go('') }));
  stage.replaceChildren(screen(
    h('div', { class: 'content' }, h('div', { class: 'complete fade-in' },
      h('img', { src: 'assets/img/ui/chapter-complete.webp', alt: '' }),
      h('h2', {}, 'Chapter complete!'),
      h('p', {}, `You finished all 3 topics in ${ch.title}.`))),
    lessonNavbar(ch, 'All topics', 100), bb.el));
}

function Profile() {
  const row = (label, val, extra) => h('div', { class: 'srow', style: extra }, label,
    val === 'switch' ? h('button', { class: 'v', onclick: e => { sound.on = !sound.on; e.currentTarget.firstChild.classList.toggle('off', !sound.on); } }, h('i', { class: 'switch' + (sound.on ? '' : ' off') })) :
    val != null ? h('span', { class: 'v' }, val, icon('chevron_right', 24)) : null);
  stage.replaceChildren(screen(
    h('div', { class: 'navbar' },
      h('div', { class: 'left', style: { top: '11px' } }, iconBtn('arrow_back', () => go(''), 'Back')),
      h('div', { class: 'abs', style: { left: 'calc(var(--gx) + 140px)', top: '19px', fontSize: '24px', fontWeight: 600 } }, 'Profile')),
    col(h('div', { class: 'pcard', style: { top: '110px', height: '140px', display: 'flex', alignItems: 'center', padding: '0 28px', gap: '24px' } },
      h('div', { style: { width: '84px', height: '84px', borderRadius: '50%', background: 'var(--tint)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, icon('person', 48)),
      h('div', {}, h('div', { style: { fontSize: '28px', fontWeight: 600 } }, 'Hari'), h('div', { class: 'sub', style: { marginTop: '8px' } }, 'Class 9 · SCERT Kerala'))),
    h('div', { class: 'abs', style: { left: '80px', top: '282px', fontSize: '20px', fontWeight: 600 } }, 'Settings'),
    h('div', { class: 'pcard', style: { top: '318px' } },
      row('Language', 'English'), row('Sound effects', 'switch'), row('Text size', 'Medium'), row('About PhyLab', ''),
      row('Log out', null, { color: 'var(--red)' })))));
}

/* ---------- router ---------- */
async function route() {
  runCleanup();
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!sessionStorage.getItem('phylab.splash') && !p.length) return Splash();
  if (!p.length) return Home();
  if (p[0] === 'profile') return Profile();
  if (p[0] === 'c') {
    if (p.length === 2) return Topics(p[1]);
    if (p[2] === 'done') return ChapterDone(p[1]);
    if (p[2] === 't' && p[4] === 'done') return TopicDone(p[1], p[3]);
    if (p[2] === 't') return Step(p[1], p[3], +(p[4] || 1));
  }
  go('');
}
// Soft tap sounds for every button and card, plus a throttled tick for sliders.
stage.addEventListener('click', e => {
  const b = e.target.closest('button, .card');
  if (!b || b.dataset.sfx === 'none' || b.disabled) return;
  sfx(b.classList.contains('btn-primary') ? 'next' : 'tap');
}, true);
let lastVal = {};
stage.addEventListener('input', e => {
  const r = e.target;
  if (r.type !== 'range') return;
  const step = (+r.max - +r.min) / 40, v = Math.round(+r.value / step);
  if (lastVal[r] !== v) { lastVal[r] = v; sfx('tick'); }
});
window.addEventListener('hashchange', route);
route();
