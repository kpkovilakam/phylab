import { CHAPTERS } from './content/index.js';
import { S, h, s, icon, btn, iconBtn } from './ui.js';
import { sound, splashSound, sfx } from './sound.js';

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
// Logo exported from the Figma splash (Logo frame 4:7, 200×200): three orbit rings
// in multiply blend, plus the navy dot that starts as the nucleus.
const ORBITS = [
  ['#F4B942', 'M117.578 99.9956C117.578 75.3772 114.904 53.3243 110.709 37.6284C108.599 29.7321 106.201 23.8203 103.813 20.0396C101.587 16.5167 100.2 16.0736 99.9994 16.0189C99.7987 16.0736 98.4121 16.5167 96.1862 20.0396C93.7975 23.8203 91.3999 29.7321 89.2896 37.6284C85.095 53.3243 82.4213 75.3772 82.4213 99.9956C82.4213 124.614 85.095 146.667 89.2896 162.363C91.3999 170.259 93.7975 176.171 96.1862 179.952C98.4117 183.474 99.7983 183.917 99.9994 183.972C100.2 183.917 101.587 183.474 103.813 179.952C106.201 176.171 108.599 170.259 110.709 162.363C114.904 146.667 117.578 124.614 117.578 99.9956ZM130.859 99.9956C130.859 125.428 128.111 148.688 123.54 165.792C121.268 174.295 118.447 181.655 115.04 187.046C111.842 192.108 106.925 197.261 99.9994 197.261C93.0739 197.261 88.1569 192.108 84.9584 187.046C81.5523 181.655 78.731 174.295 76.4585 165.792C71.8877 148.688 69.14 125.428 69.14 99.9956C69.14 74.5633 71.8877 51.3036 76.4585 34.1997C78.731 25.6963 81.5523 18.3364 84.9584 12.9454C88.1569 7.88315 93.0739 2.73001 99.9994 2.73001C106.925 2.73001 111.842 7.88315 115.04 12.9454C118.447 18.3364 121.268 25.6963 123.54 34.1997C128.111 51.3036 130.859 74.5633 130.859 99.9956Z'],
  ['#0197AF', 'M170.432 54.2576C169.329 52.558 166.921 50.8434 161.956 50.1251C157.008 49.4093 150.342 49.8385 142.258 51.6546C126.143 55.2748 105.82 64.079 85.3173 77.3939C64.8141 90.7089 48.5052 105.693 38.6433 118.943C33.6961 125.59 30.5929 131.504 29.2342 136.316C27.8709 141.144 28.4581 144.04 29.5618 145.74C30.6655 147.439 33.073 149.154 38.038 149.872C42.9863 150.588 49.6516 150.159 57.7359 148.343C73.8513 144.723 94.1736 135.918 114.677 122.604C135.18 109.289 151.489 94.3043 161.351 81.0546C166.298 74.4079 169.401 68.4934 170.76 63.6817C172.123 58.8538 171.536 55.9571 170.432 54.2576ZM181.571 47.0241C185.52 53.1046 185.492 60.3821 183.541 67.2909C181.586 74.2158 177.501 81.6006 172.005 88.9843C160.981 103.796 143.383 119.797 121.91 133.742C100.437 147.687 78.6614 157.254 60.6466 161.301C51.6659 163.319 43.258 164.047 36.1365 163.017C29.0315 161.989 22.372 159.054 18.4232 152.973C14.4745 146.893 14.5021 139.615 16.453 132.707C18.4084 125.782 22.4933 118.397 27.9891 111.013C39.0134 96.2018 56.6109 80.2 78.0838 66.2554C99.5567 52.3107 121.333 42.743 139.348 38.6962C148.328 36.6788 156.736 35.9507 163.858 36.9809C170.963 38.0088 177.622 40.9436 181.571 47.0241Z'],
  ['#472878', 'M170.436 145.739C171.539 144.04 172.127 141.143 170.763 136.315C169.405 131.503 166.302 125.589 161.354 118.942C151.492 105.692 135.183 90.7082 114.68 77.3932C94.1771 64.0783 73.8548 55.2741 57.7394 51.6539C49.6552 49.8378 42.9899 49.4086 38.0415 50.1244C33.0765 50.8427 30.669 52.5573 29.5653 54.2569C28.4616 55.9564 27.8745 58.8531 29.2377 63.681C30.5965 68.4928 33.6996 74.4072 38.6468 81.0539C48.5087 94.3036 64.8177 109.288 85.3208 122.603C105.824 135.918 126.146 144.722 142.262 148.342C150.346 150.158 157.011 150.587 161.96 149.872C166.925 149.153 169.332 147.439 170.436 145.739ZM181.574 152.973C177.626 159.053 170.966 161.988 163.861 163.016C156.74 164.046 148.332 163.318 139.351 161.301C121.336 157.254 99.5603 147.686 78.0874 133.741C56.6144 119.797 39.0169 103.795 27.9926 88.9836C22.4968 81.5999 18.4119 74.2151 16.4565 67.2902C14.5056 60.3814 14.478 53.1039 18.4268 47.0234C22.3755 40.9429 29.035 38.0081 36.14 36.9802C43.2616 35.95 51.6694 36.6781 60.6501 38.6955C78.6649 42.7423 100.441 52.31 121.914 66.2547C143.387 80.1993 160.984 96.2011 172.009 111.012C177.504 118.396 181.589 125.781 183.545 132.706C185.496 139.615 185.523 146.892 181.574 152.973Z'],
];
function logoSVG() {
  const svg = s('svg', { viewBox: '0 0 200 200', width: 200, height: 200, class: 'logo', style: 'overflow:visible' });
  ORBITS.forEach(([c, d]) => { const g = s('g', { style: 'mix-blend-mode:multiply' }); g.append(s('path', { d, fill: c })); svg.append(g); });
  svg.dot = s('circle', { cx: 100, cy: 100, r: 11.72, fill: '#02153D' });
  svg.append(svg.dot);
  return svg;
}

// Figma Motion timeline of "0.2 Splash" (6 s): see splashSound() in sound.js for the same cues.
const easeInOut = p => 0.5 - 0.5 * Math.cos(Math.PI * p);
const easeOut = p => 1 - (1 - p) ** 3;
function dotAt(t) {
  const RX = 24.219, RY = 90.625;
  if (t < 0.3) return [0, 0];
  if (t < 0.7) return [0, -RY * easeInOut((t - 0.3) / 0.4)];
  if (t < 3.1) { const th = 2 * Math.PI * (t - 0.7) / 1.2; return [RX * Math.sin(th), -RY * Math.cos(th)]; }
  if (t < 3.55) return [0, -RY * (1 - easeInOut((t - 3.1) / 0.45))];
  return [0, 0];
}

function Splash() {
  const logo = logoSVG();
  const wm = h('div', { class: 'wm', style: { opacity: 0 } }, 'Phy', h('b', {}, 'Lab'));
  const tap = h('button', { class: 'btn btn-primary splash-tap' }, 'Tap to start', icon('arrow_forward'));
  const scr = screen(col(h('div', { class: 'abs', style: { left: '497px', top: '287px' } }, logo), wm, tap));
  scr.classList.add('splash');
  stage.replaceChildren(scr);
  let started = false, raf;
  const start = () => {
    if (started) return; started = true;
    tap.style.visibility = 'hidden';
    splashSound();
    const t0 = performance.now();
    const frame = now => {
      const t = (now - t0) / 1000;
      const [x, y] = dotAt(t);
      logo.dot.setAttribute('transform', `translate(${x} ${y})`);
      const w = Math.max(0, Math.min(1, (t - 3.55) / 0.5)), e = easeOut(w);
      wm.style.opacity = e; wm.style.transform = `translateY(${12 * (1 - e)}px)`;
      if (t >= 5.25) { scr.classList.add('leaving'); setTimeout(() => { sessionStorage.setItem('phylab.splash', '1'); go(''); }, 400); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };
  scr.addEventListener('click', start);
  cleanup.push(() => { cancelAnimationFrame(raf); sessionStorage.setItem('phylab.splash', '1'); });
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
    button(label, fn, ic = 'arrow_forward') { bb.right.replaceChildren(btn(label, { icon: ic, onclick: fn })); },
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
