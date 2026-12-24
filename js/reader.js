// The pages behind the main screens: project stories, interactive charts, skills and certificates.
// They open over the site and close with the button, the Esc key or the phone's Back button.
import C from './content.js';
import { charts, headlines } from './charts.js';
const h = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.flat(2).filter(x => x !== null && x !== undefined && x !== '')); return e; };
const body = h('div', { className: 'page' }), name = h('p', {}, C.name), box = h('dialog', { id: 'reader', 'aria-label': 'Details' }, h('div', { className: 'top' }, name, h('button', { type: 'button', className: 'btn', onclick: () => box.close() }, 'Close')), body);
const pic = h('img', { alt: '' }), cap = h('div', {}), view = h('dialog', { id: 'viewer', 'aria-label': 'Certificate' }, h('div', { className: 'top' }, cap, h('button', { type: 'button', className: 'btn', onclick: () => view.close() }, 'Close')), pic);
document.body.append(box, view); view.onclick = e => { if (e.target === view) view.close(); };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let back = false; const track = d => { try { if (!document.querySelector('dialog[open]')) history.pushState({ page: 1 }, ''); } catch {} d.showModal(); d.scrollTop = 0; };
addEventListener('popstate', () => { back = true; if (view.open) view.close(); if (box.open) box.close(); back = false; });
for (const d of [box, view]) d.addEventListener('close', () => { if (!back && !document.querySelector('#reader[open],#viewer[open]') && history.state?.page) history.back(); });

const src = id => `images/certificates/${id}.jpg`, cert = id => C.allCertificates.find(x => x.id === id);
export function openCertificate(id) { const c = cert(id); if (!c) return; pic.src = src(id); pic.alt = `${c.title}, ${c.place}`; cap.replaceChildren(h('h2', {}, c.title), h('p', {}, `${c.place}, ${c.date}`), ...(c.url ? [h('a', { href: c.url }, 'Open the original')] : [])); track(view); }

const row = (title, ...kids) => h('div', { className: 'row' }, h('h3', {}, title), h('div', {}, kids));
const flow = steps => h('ol', { className: 'flow', style: `--n:${steps.length}` }, steps.map(([a, b], i) => { const e = h('li', {}, h('b', {}, a), h('span', {}, b)); e.style.setProperty('--i', i); return e; }));
const plot = k => { const d = h('div', { className: 'chart' }); charts[k](d); return d; };
function block(b) {
  if (b.flow) return row(b.title, flow(b.flow));
  if (b.list) return row(b.title, h('dl', { className: 'pairs' }, b.list.map(([a, t]) => h('div', {}, h('dt', {}, a), h('dd', {}, t)))));
  if (b.facts) return row(b.title, h('dl', { className: 'facts' }, b.facts.map(([a, t]) => h('div', {}, h('dt', {}, t), h('dd', {}, a)))));
  if (b.chart) return row(b.title, plot(b.chart)); return row(b.title, h('p', { className: 'big' }, b.text));
}
const hero = (title, lead, image, links = []) => h('div', { className: 'hero' + (image ? ' pic' : '') }, h('div', {}, h('h2', {}, title), h('p', {}, lead), links.length ? h('div', { className: 'go' }, links) : null), image ? h('img', { src: image, alt: 'Screenshot of ' + title }) : null);
const show = (...kids) => { body.replaceChildren(...kids.flat().filter(Boolean)); if (box.open) box.scrollTop = 0; else track(box); };

export function openProject(i) {
  const p = C.projects[i], next = C.projects[(i + 1) % C.projects.length];
  show(hero(p.title, p.story.lead, p.image, [p.demo && h('a', { className: 'btn main', href: p.demo }, 'Live demo'), p.code && h('a', { className: 'btn', href: p.code }, 'Code')].filter(Boolean)), h('div', { className: 'rows' }, p.story.blocks.map(block), row('Built with', h('p', { className: 'big' }, p.tags.join(', '))), h('button', { type: 'button', className: 'btn next', onclick: () => openProject((i + 1) % C.projects.length) }, 'Next: ' + next.title)));
}
export function openCharts(i) {
  const list = C.moreProjects, area = h('div', { className: 'area' }), tabs = h('div', { className: 'tabs', role: 'group', 'aria-label': 'Choose a chart' }, list.map((p, n) => h('button', { type: 'button', onclick: () => pick(n) }, p.title)));
  const pick = n => { [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === n))); area.replaceChildren(h('h3', {}, headlines[list[n].chart]), plot(list[n].chart), h('a', { className: 'btn', href: list[n].url }, 'See the code')); };
  show(hero('Four small studies', 'Real datasets from my GitHub projects, redrawn as charts you can explore.'), h('div', { className: 'rows' }, tabs, area)); pick(i);
}
export function openSkills() {
  const cols = [...C.projects.map(p => p.title), 'Smaller projects'];
  show(hero('Where I used each skill', 'Every square is a project you can open and check.'), h('div', { className: 'rows' }, h('div', { className: 'scroll' }, h('table', { className: 'grid' }, h('thead', {}, h('tr', {}, h('th', {}, 'Skill'), cols.map(c => h('th', {}, c)))), h('tbody', {}, Object.entries(C.skillProof).map(([k, used]) => h('tr', {}, h('th', { scope: 'row' }, k), cols.map((c, n) => h('td', {}, used.includes(c) ? h('button', { type: 'button', title: `${k} in ${c}`, 'aria-label': `${k} in ${c}`, onclick: () => n < C.projects.length ? openProject(n) : openCharts(0) }) : null)))))))));
}
export function openCertificates() {
  const groups = [...new Set(C.allCertificates.map(c => c.group))];
  show(hero('Certificates', 'Select any of them to see it full size.'), h('div', { className: 'rows' }, groups.map(g => row(g, h('div', { className: 'gallery' }, C.allCertificates.filter(c => c.group === g).map(c => h('button', { type: 'button', onclick: () => openCertificate(c.id) }, h('span', { className: 'shot' }, h('img', { src: src(c.id), alt: '', loading: 'lazy' })), h('b', {}, c.title), h('span', {}, c.place))))))));
}
