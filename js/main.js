import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/addons/RoomEnvironment.js';
import C from './content.js';
import { buildWorld, FORMS, MOVES, moveOf } from './scene.js';
import { egg, toast } from './eggs.js';
import { openChess } from './chess-ui.js';
import { marks } from './charts.js';
import { openProject, openCharts, openSkills, openCertificates, openCertificate } from './reader.js';

/* ───────── Page, written from content.js ───────── */
const $ = id => document.getElementById(id);
const h = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== '')); return e; };
// Text whose words appear one by one
const words = t => t.split(/(\s+)/).map((x, i) => { if (!x.trim()) return ' '; const w = h('span', { className: 'w' }, x); w.style.setProperty('--i', i / 2); return w; });
// Headline whose last word can change
const predict = (tag, props, text, guesses = [], loop = false) => { const m = text.match(/^(.*?)(\S+?)([.!?]?)$/s), now = h('span', { className: 'now' }, m[2]), e = h(tag, props, m[1], h('span', { className: 'slot' }, now, m[3])); e.setAttribute('aria-label', text); if (tag === 'p') e.setAttribute('role', 'text'); if (guesses.length) e.predict = { now, list: [m[2], ...guesses], loop }; return e; };
// A small certificate picture that opens the full one
const proof = (id, label) => h('button', { type: 'button', 'aria-label': 'View certificate: ' + label, onclick: () => openCertificate(id) }, h('img', { src: `images/certificates/${id}.jpg`, alt: '' }), h('span', {}, label));
// One degree or job. With a certificate, its picture stands beside the text.
const entry = x => { const head = h('div', { className: 'who' }, h('h3', {}, x.title), x.place || x.date ? h('p', { className: 'meta' }, [x.place, x.date].filter(Boolean).join(', ')) : null, x.note ? h('p', { className: 'meta' }, x.note) : null), extra = [x.marks ? (() => { const d = h('div', { className: 'marks' }); marks(d, x.marks); return d; })() : null, x.text ? h('p', { className: 'what' }, x.text) : null];
  return h('div', { className: 'item' + (x.certificate ? ' shown shots' : '') }, x.certificate ? proof(x.certificate, 'Certificate') : null, head, extra); };
const shown0 = l => l && l.length;
let menuOpen = false, chosen = 0, shapeChanged = () => {};
// Projects: one picture per project, all the same size. Only the chosen one shows its details.
// The details share one place, so nothing jumps when another project is chosen.
const CHART = '<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#0F3947"/>' + [[24, 34, '#6CB0C6'], [46, 48, '#6CB0C6'], [68, 40, '#6CB0C6'], [90, 60, '#6CB0C6'], [112, 74, '#F0A92B']].map(([x, t, c]) => `<rect x="${x}" y="${88 - t}" width="16" height="${t}" rx="2" fill="${c}"/>`).join('') + '</svg>';
const thumb = p => { const b = h('span', { className: 'thumb' }, p.image ? h('img', { src: p.image, alt: '' }) : null); if (!p.image) b.innerHTML = CHART; return b; };
const picks = h('div', { className: 'picks', role: 'group', 'aria-label': 'Choose a project' }, C.projects.map((p, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => choose(i) }, thumb(p), h('span', { className: 'pname' }, p.title))));
const details = h('div', { className: 'details' }, C.projects.map(p => h('div', { className: 'detail' }, h('p', {}, p.text), h('p', { className: 'meta' }, (p.tags || []).join(', ')), p.demo || p.code || p.story ? h('div', { className: 'acts' }, p.story ? h('button', { type: 'button', className: 'textlink', onclick: () => openProject(C.projects.indexOf(p)) }, 'Read more') : null, p.demo ? h('a', { href: p.demo }, 'Live demo') : null, p.code ? h('a', { href: p.code }, 'Code') : null) : null)), shown0(C.moreProjects) ? null : null);
const smaller = shown0(C.moreProjects) ? () => link('Four smaller studies, with charts', () => openCharts(0)) : () => null;
function choose(i) { chosen = i; [...picks.children].forEach((x, n) => x.setAttribute('aria-pressed', String(n === i))); [...details.children].forEach((x, n) => x.classList.toggle('open', n === i)); shapeChanged(); }
const shown = l => l && l.length;
/* Every page has the same order: section name, one sentence, short text, one proof, one link. */
const link = (label, onclick) => h('p', { className: 'go' }, h('button', { type: 'button', className: 'textlink', onclick }, label));
const page = (id, label, shape, title, ...rest) => ({ id, label, shape: () => typeof shape === 'function' ? shape() : shape, title, body: () => [h('p', { className: 'tag' }, label), predict('h2', {}, title.title, title.guesses || [], !!title.guesses), ...(title.text || []).map(t => h('p', {}, t)), ...rest.map(f => f()).flat().filter(Boolean)] });
const S = C.sections, all = [
  { id: 'home', shape: () => 'float', body: () => [h('h1', {}, C.name), predict('p', { className: 'lead' }, C.tagline, C.guesses, true), h('p', {}, C.role), h('p', { className: 'hint' }, 'Scroll to explore')] },
  page('about', 'About', 'set', S.about),
  shown(C.education) && page('education', 'Education', 'stairs', S.education, () => C.education.map(entry)),
  shown(C.experience) && page('experience', 'Experience', 'pipeline', S.experience, () => C.experience.map(entry)),
  shown(C.skills) && page('skills', 'Skills', 'bars', S.skills, () => C.skills.map(s => h('div', { className: 'skill' }, h('h3', {}, s.group), h('p', {}, s.items.join(', ')))), () => link('See where I used them', openSkills)),
  shown(C.certificates) && page('certificates', 'Certificates', 'award', S.certificates, () => h('div', { className: 'shots' }, C.certificates.map(c => proof(c.id, c.title))), () => link(`See all ${C.allCertificates.length}`, openCertificates)),
  shown(C.projects) && page('projects', 'Projects', () => C.projects[chosen].image ? (C.projects[chosen].animation === 'rag' ? 'rag' : 'laptop') : FORMS[C.projects[chosen].shape] ? C.projects[chosen].shape : 'network', S.projects, () => [picks, details], smaller),
  S.research && page('research', 'Research', 'network', S.research, () => h('div', { className: 'shots' }, proof('research-paper', 'Certificate'))),
  { id: 'contact', label: 'Contact', shape: () => 'mate', body: () => [h('p', { className: 'tag' }, 'Contact'), predict('h2', {}, C.contact.title, C.contact.guesses, true), h('p', {}, C.contact.text), h('p', { className: 'go' }, h('a', { className: 'mail', href: 'mailto:' + C.email }, C.email)), h('div', { className: 'links' }, C.links.map(l => h('a', { href: l.url }, l.label)))] },
].filter(Boolean);
const N = all.length; $('name').textContent = C.name;
all.forEach((s, i) => { s.el = h('section', { id: s.id, className: 'pre', 'aria-label': s.label || 'Home' }, s.body()); [...s.el.children].forEach((c, n) => c.style.setProperty('--n', n)); $('stage').append(s.el); s.title = s.el.querySelector('h1,h2'); s.text = s.title.textContent;
  if (s.label) { s.link = h('a', { href: '#' + s.id }, s.label, C.menuNotes?.[s.id] ? h('span', { className: 'note' }, C.menuNotes[s.id]) : null); s.link.style.setProperty('--n', i); s.link.onclick = e => { fold(false); if (document.body.classList.contains('nogl')) return; e.preventDefault(); go(i); }; $('menu').append(s.link); }
  s.dot = h('button', { type: 'button', 'aria-label': s.label || 'Home' }); s.dot.onclick = () => go(i); $('dots').append(s.dot); });
// Resume opens in the page, with a link to the PDF. Without a resume it leads to Contact.
function visit(id) { if (document.body.classList.contains('nogl')) $(id)?.scrollIntoView(); else go(all.findIndex(x => x.id === id)); }
const framed = (() => { try { return self !== top; } catch { return true; } })(), paper = C.resume ? h('dialog', { id: 'resume', 'aria-label': 'Resume' }, h('div', { className: 'bar' }, h('h2', {}, 'Resume'), h('div', {}, framed ? null : h('a', { className: 'btn', href: C.resume.file, target: '_blank', rel: 'noopener' }, 'Open PDF'), h('button', { type: 'button', className: 'btn', onclick: () => paper.close() }, 'Close'))), h('img', { alt: 'Resume of ' + C.name, loading: 'lazy', src: C.resume.image })) : null;
if (paper) { document.body.append(paper); paper.onclick = e => { if (e.target === paper) paper.close(); }; }
function resume() { if (paper) { paper.showModal(); paper.scrollTop = 0; } else visit('contact'); }
const cv = h('button', { type: 'button', className: 'cv', onclick: resume }, 'Resume'); cv.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M3.5 2H10v6.5"/></svg>'); $('menu').after(cv);
// Phones: the sections sit behind one Menu button
const opener = h('button', { type: 'button', className: 'opener', 'aria-controls': 'menu', 'aria-expanded': 'false', 'aria-label': 'Open menu', onclick: () => fold(!document.body.classList.contains('menu')) }, h('i'), h('i')); cv.after(opener);
$('menu').append(h('div', { className: 'foot' }, C.links.map(l => h('a', { href: l.url }, l.label)), h('a', { href: 'mailto:' + C.email }, 'Email')));
for (const e of ['wheel', 'touchmove']) $('menu').addEventListener(e, x => { const m = $('menu'); if (menuOpen && m.scrollHeight <= m.clientHeight) x.preventDefault(); }, { passive: false });
function fold(open) { menuOpen = open; document.body.classList.toggle('menu', open); opener.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); opener.setAttribute('aria-expanded', String(open)); }
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu')) { fold(false); opener.focus(); } });
const bar = h('i', { id: 'bar' }), dot = h('i', { id: 'dot' }); $('menu').append(bar); $('dots').append(dot);
if (shown(C.projects)) choose(0);

/* ───────── The changing word ─────────
   Like a language model choosing its next word: it tries the other options in gold,
   lands on the right one in gold, then settles back to the normal colour. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function runPredict(P) {
  const wait = (f, ms) => P.timers.push(setTimeout(f, ms)), swap = (text, gold) => { P.now.textContent = text; P.now.classList.toggle('gold', gold); P.now.getAnimations().filter(a => !a.transitionProperty).forEach(a => a.cancel()); P.now.animate([{ opacity: 0, transform: 'translateY(.22em)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,.8,.24,1)' }); };
  stopPredict(P); if (reduce.matches) return; const others = P.list.slice(1), beat = 520;
  const round = first => { others.forEach((g, n) => first && !n ? swap(g, true) : wait(() => swap(g, true), n * beat)); wait(() => swap(P.list[0], true), others.length * beat); wait(() => P.now.classList.remove('gold'), others.length * beat + 750); if (P.loop) wait(() => round(false), others.length * beat + 7000); };
  round(true);
}
function stopPredict(P) { P.timers?.forEach(clearTimeout); P.timers = []; P.now.textContent = P.list[0]; P.now.classList.remove('gold'); }
const heads = x => [...x.el.querySelectorAll('h1,h2,.lead')].map(e => e.predict).filter(Boolean), speak = x => heads(x).forEach(runPredict), hush = x => heads(x).forEach(stopPredict);

/* ───────── Movement ─────────
   Every scroll gesture moves to the next stop. A spring carries the scene there, so it always
   leaves gently and arrives gently, however roughly the wheel or finger moved. */
const calm = matchMedia('(prefers-reduced-motion: reduce)'), stepPx = () => innerHeight, raw = () => Math.min(N - 1, Math.max(0, scrollY / stepPx()));
let s = 0, base = 0, goal = 0, moved = -9e9, quiet = 0, touching = false, jump = null, active = -2;
addEventListener('scroll', () => { const now = performance.now(); if (now < quiet) return; moved = now; const d = raw() - base; if (Math.abs(d) > .07) goal = Math.min(N - 1, Math.max(0, base + Math.sign(d) * Math.max(1, Math.round(Math.abs(d))))); else goal = base; }, { passive: true });
addEventListener('touchstart', () => touching = true, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { touching = false; moved = performance.now(); }, { passive: true });
const face = down => $('stage').style.setProperty('--dir', down ? 1 : -1);
const align = i => { quiet = performance.now() + 120; scrollTo(0, i * stepPx()); base = i; };
function go(i) { fold(false); if (i !== goal) face(i > goal); goal = i; align(i); moved = -9e9; }
// The menu line and the side marker follow the scene itself, so page, menu and 3D move as one.
let spots = []; const measure = () => { const m = all.map(x => x.link ? [x.link.offsetLeft, x.link.offsetWidth] : null); spots = m.map((p, i) => p || [m[i + 1]?.[0] ?? 0, 0]); }; document.fonts?.ready.then(measure); document.fonts?.addEventListener?.('loadingdone', measure);
function follow(p) { const i = Math.min(N - 2, Math.max(0, Math.floor(p))), t = p - i, a = spots[i], b = spots[i + 1]; if (!a || !b) return; bar.style.transform = `translateX(${a[0] + (b[0] - a[0]) * t}px) scaleX(${(a[1] + (b[1] - a[1]) * t) / 100})`; dot.style.transform = `translateY(${p * 28}px)`; }
function setActive(i) { if (i === active) return; const o = all[active]; active = i; if (o) { o.el.classList.remove('on'); hush(o); }
  if (i < 0) return; all.forEach((x, n) => { if (n === i) { x.el.classList.add('pre'); void x.el.offsetWidth; x.el.classList.remove('pre'); x.el.classList.add('on'); speak(x); } }); }
function mark(i) { fold(false); document.body.classList.toggle('home', all[i].id === 'home'); all.forEach((x, n) => { for (const e of [x.link, x.dot]) if (e) n === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); }); }

let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('nogl'); }
if (renderer) start(); else if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

function start() {
  const world = buildWorld(renderer, new RoomEnvironment()); let ratio = Math.min(devicePixelRatio || 1, innerWidth <= 860 ? 1.6 : 1.75), clock = 0, last = performance.now(), slow = 16, frames = 0, marked = -1;
  const size = () => { measure(); $('track').style.height = N * stepPx() + 'px'; world.size(innerWidth, innerHeight, ratio); }; addEventListener('resize', () => { size(); align(goal); }); size();
  const first = Math.max(0, location.hash ? all.findIndex(x => '#' + x.id === location.hash) : Math.round(raw())); s = base = goal = first; align(first); let showing = all[first].shape();
  // On phones the 3D object is fitted into the free space between the menu and the text.
  const header = document.querySelector('header'), room = () => {
    const e = all[goal].el; if (innerWidth > 860) { if (e.style.top) e.style.top = ''; return; }
    // Every section starts at the same height. Only one that would not fit starts higher.
    if (menuOpen) { world.room(header.offsetHeight, all[1].link.offsetTop); return; }
    const top = header.offsetHeight, y = Math.round(Math.max(top + 96, Math.min(innerHeight * (innerHeight > 700 ? .48 : .44), innerHeight - e.offsetHeight - 22))); if (e.offsetTop !== y) e.style.top = y + 'px'; world.room(top, y - 14);
  };
  C.projects?.forEach(p => p.image && world.load(p.image)); shapeChanged = () => { const p = C.projects?.[chosen]; if (p?.image) world.screen(p.image); }; shapeChanged();
  /* From one page to the next, u runs from 0 to 1 (and back when scrolling up):
     the page turns into the board, a piece makes its move, the camera flies into that piece,
     and comes out at the next page. Home to About is simply the pieces finding their squares. */
  const TRIP = 2.9, SETTLE = 2.1; let page = first, tr = null;
  const formOf = i => all[i].shape(), part = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a))), soft = x => x * x * (3 - 2 * x);
  function travel(T, dt) {
    const lo = T.start === T.lo ? T.from : formOf(T.lo), hi = T.start === T.hi ? T.from : formOf(T.hi), u = T.u, k = T.hi - 1;
    if (k < 1 || k > MOVES) return world.frame(lo, hi, u, dt, clock, calm.matches);
    const pre = 'game' + k, F = FORMS[pre], L = FORMS[lo]; F.bg = L.bg; F.light = L.light; F.ground = L.ground;
    if (lo === 'set') { if (u < .1) return world.frame(lo, pre, u / .1, dt, clock, calm.matches); }
    if (u < .3 && lo !== 'set') return world.frame(lo, pre, u / .3, dt, clock, calm.matches);
    if (u < .7) return world.frame(pre, pre, 0, dt, clock, calm.matches, { mv: moveOf(k), move: Math.max(.0001, part(.3, .54, u)), dive: part(.47, .7, u) });
    return world.frame(hi, hi, 0, dt, clock, calm.matches, { out: part(.7, 1, u) });
  }
  function step(dt, now) {
    room(); clock += dt; let act, light; const want = menuOpen ? 'orbit' : formOf(page);
    if (!tr && !jump) { if (goal !== page && !menuOpen) { const f = goal > page; tr = { lo: Math.min(page, goal), hi: Math.max(page, goal), start: page, from: showing, u: f ? 0 : 1, dir: f ? 1 : -1 }; } else if (want !== showing) jump = { a: showing, b: want, t: 0, v: 0 }; }
    if (tr) { const T = tr, end = () => T.dir > 0 ? T.hi : T.lo; if (goal === (T.dir > 0 ? T.lo : T.hi)) T.dir *= -1; const hurry = goal !== end() || menuOpen ? 1.8 : 1; T.u += T.dir * dt / (T.hi === 1 ? SETTLE : TRIP) * hurry; if (calm.matches) T.u = T.dir > 0 ? 1 : 0; T.u = Math.min(1, Math.max(0, T.u)); light = travel(T, dt); s = T.lo + (T.hi - T.lo) * soft(T.u); act = T.u > .85 && T.dir > 0 ? T.hi : T.u < .16 && T.dir < 0 ? T.lo : -1; if (T.u === (T.dir > 0 ? 1 : 0)) { page = end(); s = page; showing = page === T.start ? T.from : formOf(page); tr = null; act = page; } }
    else if (jump) { const J = jump, w = J.b === 'orbit' && !menuOpen ? 9 : 4.4; J.v += (w * w * (1 - J.t) - 2 * w * J.v) * dt; J.t = calm.matches ? 1 : J.t + J.v * dt; light = world.frame(J.a, J.b, J.t, dt, clock, calm.matches); act = page; if (J.t > .9985) { showing = J.b; jump = null; } }
    else { s = page; act = page; light = world.frame(showing, showing, 0, dt, clock, calm.matches); }
    if (goal !== marked) { if (marked >= 0) face(goal > marked); mark(marked = goal); }
    if (menuOpen) act = -1; follow(s);
    if (!touching && now - moved > 160) { if (Math.abs(raw() - goal) > .004) align(goal); base = goal; }
    document.body.classList.toggle('light', light); if (clock > .5) setActive(act);
  }
  function loop(now) { requestAnimationFrame(loop); const real = now - last; last = now; if (document.querySelector('dialog[open]') || document.hidden) return; const d = Math.min(.12, real / 1000), n = Math.max(1, Math.ceil(d / .02)); for (let k = 0; k < n; k++) step(d / n, now); world.render(); // same speed on slow machines
    if (++frames > 40) { slow = slow * .95 + Math.min(real, 100) * .05; if (slow > 23 && ratio > .85 && frames % 50 === 0) { ratio = Math.max(.85, ratio * .82); size(); slow = 16; } } }

  /* Hidden extras */
  const cvs = $('scene'); let dn; cvs.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]);
  const find = (x, y) => { const h = world.hit(x, y); if (!h) return; const id = all[active]?.id; if (id === 'home' && h.piece) return ['flick', h]; if (id === 'about') return ['board', h]; if (id === 'contact' && h.piece) return ['king', h]; if (id === 'skills' && h.tile !== undefined) return ['overfit', h]; if (id === 'education' && h.cap) return ['train', h]; };
  cvs.addEventListener('click', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8) return; const f = find(e.clientX, e.clientY); if (!f) return; if (f[0] === 'flick') f[1].piece.kick = .26; if (f[0] === 'board') openChess(false); if (f[0] === 'king') openChess(true);
    if (f[0] === 'train') { if (world.train(clock)) { [['Epoch 1 of 3', 'Loss 0.92. The pawns are guessing.', 350], ['Epoch 2 of 3', 'Loss 0.41. Something is clicking.', 1450], ['Epoch 3 of 3', 'Loss 0.08. Almost there.', 2550]].forEach(([a, b, ms]) => setTimeout(() => all[active]?.id === 'education' && toast(a, b), ms)); setTimeout(() => all[active]?.id === 'education' && egg('train'), 3900); } return; }
    if (f[0] === 'overfit') { if (world.overfit(clock)) setTimeout(() => egg('overfit'), 550); return; }
    egg(f[0]); });
  let lm = 0; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; world.pointer(e.clientX, e.clientY); if (e.timeStamp - lm > 90) { lm = e.timeStamp; cvs.style.cursor = e.target === cvs && find(e.clientX, e.clientY) ? 'pointer' : ''; } }, { passive: true });
  let taps = [], typed = '', lone; const drop = () => { egg('gravity'); if (goal > 1) go(1); world.gravity(clock + (goal > 1 ? 1 : 0)); };
  $('name').onclick = () => { const t = performance.now(); taps = [...taps.filter(x => t - x < 3500), t]; clearTimeout(lone); if (taps.length >= 5) { taps = []; drop(); } else lone = setTimeout(() => { if (taps.length === 1) go(0); }, 500); };
  addEventListener('keydown', e => { if (e.key?.length !== 1 || document.querySelector('dialog[open]')) return; typed = (typed + e.key.toLowerCase()).slice(-7); if (typed === 'gravity') drop(); });

  if (location.hostname === 'localhost') window.__t = { go, step: sec => { for (let i = 0; i < sec * 60; i++) step(1 / 60, performance.now()); world.render(); }, pin(i, k) { jump = tr = null; s = goal = base = page = i; if (k !== undefined) choose(k); showing = all[i].shape(); }, find, info: () => ({ page, u: tr && +tr.u.toFixed(2), goal, active, showing }) };
  if (!location.search.includes('hold')) requestAnimationFrame(loop);
}
