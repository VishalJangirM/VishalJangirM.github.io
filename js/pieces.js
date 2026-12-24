// Outlines for the 3D pieces, and separate flat drawings for the 2D game.
const arc = (c, r, a0, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (90 - a0) * i / n) * Math.PI / 180; return [Math.max(r * Math.cos(a), .001), c + r * Math.sin(a)]; });
export const FOOT = [[.36, 0], [.38, .05], [.35, .12], [.28, .16], [.29, .2]];
export const PROFILE = {
  p: [...FOOT, [.18, .29], [.12, .5], [.11, .6], [.21, .64], [.21, .67], [.12, .7], ...arc(.86, .2, -58)],
  b: [...FOOT, [.18, .31], [.12, .65], [.11, .85], [.23, .9], [.23, .93], [.13, .97], [.18, 1.05], [.21, 1.15], [.18, 1.27], [.09, 1.41], [.05, 1.44], ...arc(1.5, .07, -45, 6)],
  r: [...FOOT, [.21, .3], [.17, .7], [.18, .8], [.28, .86], [.28, 1.1], [.2, 1.1], [.2, 1.02], [.001, 1.02]],
  q: [...FOOT, [.19, .32], [.12, .8], [.11, 1.05], [.24, 1.1], [.24, 1.14], [.13, 1.18], [.16, 1.3], [.26, 1.52], [.22, 1.55], [.12, 1.51], ...arc(1.61, .1, -50)],
  k: [...FOOT, [.19, .32], [.13, .8], [.12, 1.1], [.25, 1.15], [.25, 1.19], [.14, 1.23], [.21, 1.52], [.21, 1.56], [.12, 1.63], [.001, 1.66]],
};
export const HORSE = [[-.24, .19], [.26, .19], [.28, .38], [.23, .56], [.27, .8], [.22, 1.03], [.1, 1.19], [.03, 1.34], [-.05, 1.2], [-.17, 1.11], [-.27, .95], [-.41, .82], [-.4, .7], [-.29, .66], [-.17, .73], [-.05, .72], [-.09, .58], [-.21, .4]];

const NS = 'http://www.w3.org/2000/svg';
if (typeof document !== 'undefined' && !document.getElementById('pdefs')) { const s = document.createElementNS(NS, 'svg'); s.id = 'pdefs'; s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true'); s.style.position = 'absolute'; s.innerHTML = [['w', '#FFFFFF', '#D3E0E4'], ['b', '#4A6875', '#34505C']].map(([k, a, b]) => `<linearGradient id="pc-${k}" gradientUnits="userSpaceOnUse" x1="20" y1="42" x2="84" y2="56"><stop offset=".66" stop-color="${a}"/><stop offset=".66" stop-color="${b}"/></linearGradient>`).join(''); document.documentElement.append(s); }
const R = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`, O = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`, D = d => `<path d="${d}"/>`, PLINTH = R(19, 76, 62, 14, 5), LINE = d => `<path d="${d}" fill="none"/>`;
const ART = {
  p: D('M42 48C43 61 37 69 30 77H70C63 69 57 61 58 48Z') + R(35, 43, 30, 9, 4.5) + O(50, 31, 13.5) + PLINTH,
  r: D('M36 44L33 77H67L64 44Z') + D('M27 18Q27 15 30 15H36Q38 15 38 17V24H45V17Q45 15 47 15H53Q55 15 55 17V24H62V17Q62 15 64 15H70Q73 15 73 18V35Q73 38 71 40L65 46H35L29 40Q27 38 27 35Z') + PLINTH,
  b: D('M42 57C42 67 36 72 31 77H69C64 72 58 67 58 57Z') + D('M50 17C68 28 71 42 62 55H38C29 42 32 28 50 17Z') + LINE('M55 28L50 40') + R(34, 52, 32, 9, 4.5) + O(50, 13.5, 5.8) + PLINTH,
  q: D('M31 77C32 70 29 66 27 60L18 32L35 50L37 22L50 48L63 22L65 50L82 32L73 60C71 66 68 70 69 77Z') + LINE('M31 65Q50 59 69 65') + O(18, 29, 5) + O(37, 18, 5) + O(63, 18, 5) + O(82, 29, 5) + O(50, 44, 0) + PLINTH,
  k: D('M46 34V25H38V17H46V9H54V17H62V25H54V34Z') + D('M50 40C57 27 84 29 81 47C79 58 69 63 69 77H31C31 63 21 58 19 47C16 29 43 27 50 40Z') + LINE('M50 41V62') + LINE('M32 67Q50 60 68 67') + PLINTH,
  n: D('M33 77C32 62 50 57 51 45C45 50 40 49 35 55C30 61 19 57 20 47C21 38 30 32 34 23L34 12L44 18C67 19 78 42 72 77Z') + LINE('M55 25C66 34 68 48 65 66') + `<circle cx="39" cy="32" r="2.7" class="eye"/>` + PLINTH,
};
export function pieceSVG(type, white) { const k = white ? 'w' : 'b', ink = white ? '#24414D' : '#0A222B'; return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="url(#pc-${k})" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${ART[type].replace('class="eye"', `fill="${ink}" stroke="none"`)}</g></svg>`; }
