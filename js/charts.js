// Small charts drawn as SVG at the size they are shown. Each function fills the element it is given.
import { sea, views, medical, incomes } from './data.js';
const NS = 'http://www.w3.org/2000/svg', TEAL = '#007DA8', GOLD = '#C96F00', INK = '#0B2B36', SOFT = '#4E6A74', GRID = '#D3DFE3', PAPER = '#F3F7F8';
const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
const H = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const text = (x, y, t, a = {}) => S('text', { x, y, fill: SOFT, 'font-size': 14, ...a }, t), num = n => n.toLocaleString('en-US'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Redraws when the width changes
const draw = (host, label, height, f) => { const svg = S('svg', { role: 'img', 'aria-label': label, class: 'plot', height }); host.append(svg); let last = 0; const go = () => { const w = svg.clientWidth; if (!w || w === last) return; last = w; svg.replaceChildren(); f(svg, w); }; new ResizeObserver(go).observe(svg); return () => { last = 0; go(); }; };
const table = (head, rows) => H('details', 'numbers', H('summary', '', 'Show the numbers'), H('div', 'scroll', H('table', '', H('thead', '', H('tr', '', ...head.map(x => H('th', '', x)))), H('tbody', '', ...rows.map(r => H('tr', '', ...r.map(x => H('td', '', String(x)))))))));
const legend = items => H('div', 'legend', ...items.map(([c, t]) => { const i = H('i'); i.style.background = c; return H('span', '', i, t); }));
const fit = p => { const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n, k = p.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / p.reduce((s, q) => s + (q[0] - mx) ** 2, 0); return x => my + k * (x - mx); };

// Education: marks per semester as a rising line, in the colours of the section
export function marks(host, list) {
  const v = list.map(x => parseFloat(x[1])), lo = Math.min(...v) - 2, hi = Math.max(...v) + 2;
  draw(host, 'Marks per semester: ' + list.map(x => x.join(' ')).join(', '), 96, (svg, w) => { const X = i => 6 + i * Math.min(130, (w - 78) / Math.max(1, v.length - 1)), Y = n => 62 - (n - lo) / (hi - lo) * 36;
    svg.append(S('path', { d: v.map((n, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(n)).join(''), fill: 'none', stroke: 'var(--gold)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    list.forEach(([k, t], i) => svg.append(S('rect', { x: X(i) - 5, y: Y(v[i]) - 5, width: 10, height: 10, rx: 2.5, fill: 'var(--gold)' }), text(X(i) - 5, Y(v[i]) - 12, t, { fill: 'currentColor', 'font-size': 17, 'font-weight': 600 }), text(X(i) - 5, 90, k, { fill: 'currentColor', opacity: .8 }))); });
}

const all = fit(sea), recent = fit(sea.filter(p => p[0] >= 2000));
export const charts = {
  sea(host) {
    let year = 2050; const out = H('p', 'readout'), range = H('input'); Object.assign(range, { type: 'range', min: 2014, max: 2050, value: year, id: 'seayear' });
    const lab = H('label', '', 'Predict for the year '); lab.htmlFor = 'seayear'; const yr = H('b', '', '2050'); lab.append(yr);
    const say = () => { yr.textContent = year; const a = H('b', 'a', all(year).toFixed(1) + ' in'), b = H('b', 'b', recent(year).toFixed(1) + ' in'); out.replaceChildren(a, ' if the sea keeps rising at the pace since 1880, ', b, ' at the pace since 2000.'); };
    host.append(out, legend([[TEAL, 'Pace since 1880'], [GOLD, 'Pace since 2000'], ['#9DB4BC', 'Measured level']])); say();
    const again = draw(host, 'Sea level from 1880 to 2013 with two trend lines to 2050', 340, (svg, w) => { const L = 34, R = w - 14, T = 14, B = 306, X = y => L + (y - 1880) / 170 * (R - L), Y = v => B - (v + 1) / 17.5 * (B - T);
      for (const v of [0, 5, 10, 15]) svg.append(S('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), stroke: GRID }), text(L - 8, Y(v) + 5, v, { 'text-anchor': 'end' })); for (const y of w < 480 ? [1880, 1960, 2050] : [1880, 1920, 1960, 2000, 2050]) svg.append(text(X(y), B + 24, y, { 'text-anchor': y === 1880 ? 'start' : y === 2050 ? 'end' : 'middle' }));
      for (const [y, v] of sea) svg.append(S('circle', { cx: X(y), cy: Y(v), r: 3, fill: '#9DB4BC' }));
      const line = (f, a, c) => svg.append(S('line', { x1: X(a), y1: Y(f(a)), x2: X(year), y2: Y(f(year)), stroke: c, 'stroke-width': 2.5, 'stroke-linecap': 'round' }), S('circle', { cx: X(year), cy: Y(f(year)), r: 6, fill: c, stroke: PAPER, 'stroke-width': 2 })); line(all, 1880, TEAL); line(recent, 2000, GOLD); });
    host.append(H('div', 'control', lab, range)); range.oninput = () => { year = +range.value; say(); again(); };
    host.append(H('p', 'source', 'Rise in inches above the 1880 level. Data: US Environmental Protection Agency, from CSIRO.'), table(['Year', 'Level (in)'], sea.filter((p, i) => i % 10 === 0 || i === sea.length - 1)));
  },
  views(host) {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], nice = m => names[+m.slice(5) - 1] + ' ' + m.slice(0, 4), out = H('p', 'readout'); let at = views.length - 1, move = () => {};
    const say = () => { out.replaceChildren(H('b', 'a', num(views[at][1])), ' visits a day on average in ' + nice(views[at][0]) + '.'); }; say(); host.append(out);
    draw(host, 'Average daily page views per month, from about 22,000 in June 2016 to 143,000 in November 2019', 320, (svg, w) => { const L = 44, R = w - 14, T = 14, B = 286, n = views.length, X = i => L + i / (n - 1) * (R - L), Y = v => B - v / 150000 * (B - T);
      for (const v of [0, 50, 100, 150]) svg.append(S('line', { x1: L, x2: R, y1: Y(v * 1e3), y2: Y(v * 1e3), stroke: GRID }), text(L - 8, Y(v * 1e3) + 5, v ? v + 'K' : 0, { 'text-anchor': 'end' })); views.forEach(([m], i) => { if (m.endsWith('-01')) svg.append(text(X(i), B + 24, m.slice(0, 4), { 'text-anchor': 'middle' })); });
      const d = views.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v[1]).toFixed(1)).join(''); svg.append(S('path', { d: d + `L${R} ${B}L${L} ${B}Z`, fill: TEAL, opacity: .1 }), S('path', { d, fill: 'none', stroke: TEAL, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
      const rule = S('line', { y1: T, y2: B, stroke: SOFT, 'stroke-width': 1 }), dot = S('circle', { r: 6, fill: TEAL, stroke: PAPER, 'stroke-width': 2 }); svg.append(rule, dot);
      move = () => { rule.setAttribute('x1', X(at)); rule.setAttribute('x2', X(at)); dot.setAttribute('cx', X(at)); dot.setAttribute('cy', Y(views[at][1])); say(); pick.value = at; }; move();
      svg.onpointermove = svg.onpointerdown = e => { at = clamp(Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (R - L) * (n - 1)), 0, n - 1); move(); }; });
    const pick = H('input'); Object.assign(pick, { type: 'range', min: 0, max: views.length - 1, value: at, id: 'viewmonth' }); const lab = H('label', '', 'Move through the months'); lab.htmlFor = 'viewmonth'; pick.oninput = () => { at = +pick.value; move(); };
    host.append(H('div', 'control', lab, pick), H('p', 'source', 'freeCodeCamp forum, June 2016 to November 2019, after removing the highest and lowest 2.5% of days.'), table(['Month', 'Visits a day'], views.map(([m, v]) => [nice(m), num(v)])));
  },
  medical(host) {
    host.append(legend([[GOLD, 'With heart disease'], [TEAL, 'Without']]));
    draw(host, 'Share of people with each trait, with and without heart disease', 52 * medical.length + 34, (svg, w) => { const small = w < 520, L = small ? 42 : 150, R = w - 46, X = v => L + 8 + v / 90 * (R - L - 8), B = 52 * medical.length;
      for (const v of [0, 30, 60, 90]) svg.append(S('line', { x1: X(v), x2: X(v), y1: 0, y2: B, stroke: GRID }), text(X(v), B + 22, v + '%', { 'text-anchor': v ? 'middle' : 'start' }));
      medical.forEach(([k, a, b], i) => { const y = i * 52 + (small ? 34 : 26), close = Math.abs(a - b) < 4; svg.append(small ? text(0, y - 14, k, { fill: INK, 'font-size': 15 }) : text(0, y + 5, k, { fill: INK, 'font-size': 16 }), S('line', { x1: X(a), x2: X(b), y1: y, y2: y, stroke: '#9DB4BC', 'stroke-width': 3 }));
        for (const [v, c] of [[a, TEAL], [b, GOLD]]) svg.append(S('circle', { cx: X(v), cy: y, r: 7, fill: c, stroke: PAPER, 'stroke-width': 2 }, S('title', {}, `${k}: ${v}%`))); if (!close) svg.append(text(X(b) + 13, y + 5, b + '%', { fill: INK, 'font-weight': 600 }), text(X(a) - 13, y + 5, a + '%', { 'text-anchor': 'end' })); }); });
    host.append(H('p', 'source', '70,000 medical examination records. This shows what appears together in the data, not what causes what.'), table(['Trait', 'Without', 'With'], medical.map(r => [r[0], r[1] + '%', r[2] + '%'])));
  },
  incomes(host) {
    draw(host, 'Share of people earning over 50,000 dollars, by education', 48 * incomes.length, (svg, w) => { const small = w < 520, L = small ? 0 : 160, R = w - 62; incomes.forEach(([k, v], i) => { const y = i * 48 + (small ? 22 : 12), W = v / 80 * (R - L); svg.append(small ? text(0, y - 6, k, { fill: INK, 'font-size': 15 }) : text(0, y + 15, k, { fill: INK, 'font-size': 16 }), S('path', { d: `M${L} ${y}h${W - 4}q4 0 4 4v${(small ? 16 : 20) - 8}q0 4 -4 4h${4 - W}z`, fill: TEAL }), text(L + W + 8, y + (small ? 13 : 15), v + '%', { fill: INK, 'font-weight': 600 })); }); });
    host.append(H('p', 'source', '32,561 people in the 1994 US census sample. Share earning over $50,000 a year.'), table(['Education', 'Over $50,000'], incomes.map(r => [r[0], r[1] + '%'])));
  },
  sales(host) {
    const bar = (title, parts) => { const b = H('div', 'split'); for (const [share, c, t, dark] of parts) { const s = H('div', '', H('span', '', t)); s.style.cssText = `flex:${share} 1 0;background:${c};color:${dark ? '#0B2B36' : '#fff'}`; b.append(s); } return H('div', 'splitrow', H('p', '', title), b); };
    host.append(bar('One fifth of revenue was profit', [[20, '#A85B00', '$240K profit'], [80, '#CFE0E4', '$1.2M revenue in total', 1]]), bar('The top regions brought in 38% of it', [[38, '#006C92', '38% top regions'], [62, '#CFE0E4', '62% all others', 1]]));
  },
};
export const headlines = { medical: 'High cholesterol was twice as common in people with heart disease', views: 'Daily visits grew more than six times in three and a half years', sea: 'The sea is rising faster than its long-term trend', incomes: 'A doctorate made a high income more than four times as likely as high school' };
