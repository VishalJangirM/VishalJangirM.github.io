// The 3D world: 64 squares and 32 chess pieces that rearrange themselves for every section.
// Each entry in FORMS says where everything sits for one section. Moving between sections blends two entries.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/addons/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from '../vendor/addons/BufferGeometryUtils.js';
import { PROFILE, FOOT, HORSE } from './pieces.js';
const clamp = x => Math.min(1, Math.max(0, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, ss = (a, b, x) => ease((x - a) / (b - a));
let seed = 11; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
const V = (x, y, z) => new THREE.Vector3(x, y, z), K = c => new THREE.Color(c), LIGHT = K('#E9F0F1'), SKY = K('#6CB0C6'), GOLD = K('#F0A92B'), BLUE = K('#2F62C9'), CORAL = K('#E0492E'), DARK = K('#1C4A5A');
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

/* Placement helpers. o is { p position, q rotation, s size, c colour } */
const board = (i, o) => { o.p.set(i.x, 0, i.z); o.s.setScalar(1); o.c.copy(i.base); };
const column = (o, x, y0, z, w, h, d, c) => { o.p.set(x, y0 + h / 2, z); o.s.set(w / .94, h / .2, d / .94); o.c.copy(c); };
const seated = (i, o) => { o.p.set(i.x, .1, i.z); o.q.copy(i.face); o.s.setScalar(1.12); };
const gone = (i, o) => { o.p.set(i.x, -.2, i.z); o.q.copy(i.face); o.s.setScalar(0); };
const heat = h => h > 2.7 ? GOLD : h > 1.75 ? BLUE : h > .95 ? SKY : LIGHT, hill = (x, z) => .3 + 3.6 * (Math.exp(-((x - 1.4) ** 2 + (z + 1.5) ** 2) / 6) + .55 * Math.exp(-((x + 2.4) ** 2 + (z - .4) ** 2) / 3));
const beat = u => { u = ((u % 1) + 1) % 1; const g = (c, w, h) => h * Math.exp(-((u - c) ** 2) / w); return g(.2, .003, .45) + g(.42, .0006, -.6) + g(.49, .0009, 3.6) + g(.56, .0008, -1.1) + g(.76, .005, .75); };
function floating(i, o, t) {
  const d = i.d; o.p.set(d.home.x + Math.sin(t * d.f.x + d.ph) * d.amp.x, d.home.y + Math.sin(t * d.f.y + d.ph * 2) * d.amp.y, d.home.z + Math.cos(t * d.f.z + d.ph) * d.amp.z);
  o.q.setFromAxisAngle(d.axis, d.ph + t * d.spin + i.extra); o.s.setScalar(i.tile ? 1 : 1.12); if (i.tile) o.c.copy(i.odd || i.base);
}
/* RAGBench story, on a loop: a question scans the keys, the best passages turn gold and lift out,
   then they fly into the screen as the answer. ragT is the time since the scene settled. */
let ragT = 0; const HITS = { 9: 0, 35: 1, 20: 2, 29: 3, 54: 4 }, orb = V(0, 1, 3), cardQ = new THREE.Quaternion().setFromAxisAngle(X, 1.35), rs = V(0, 0, 0), ragU = () => ragT % 7.4;
function moveOrb(u) { const k = ss(.2, 2.3, u), h = ss(2.3, 3, u), e = ss(4.8, 5.5, u); orb.set(lerp(Math.sin(k * 9.4) * 3.1, 0, h), 1.05 + h * .1, lerp(lerp(3.3, -1.3, k), 2.6, h)); orb.x = lerp(orb.x, 0, e); orb.y = lerp(orb.y, 2.9, e); orb.z = lerp(orb.z, -3.8, e); return ss(0, .35, u) * (1 - ss(5.1, 5.5, u)); }
function ragTile(i, o, t) {
  FORMS.laptop.tile(i, o, -9); o.c.copy(i.base); const u = ragU(), z = o.p.z, near = Math.exp(-((o.p.x - orb.x) ** 2 + (z - orb.z) ** 2) * .8) * (1 - ss(2.3, 2.8, u)) * ss(0, .3, u); o.p.y += near * .34; o.c.lerp(BLUE, near * .9);
  const h = HITS[i.n]; if (h === undefined) return; const lift = ss(2.1 + h * .15, 3.2 + h * .15, u), into = ss(4.7 + h * .09, 5.4 + h * .09, u), back = ss(6.3, 7, u);
  if (into >= 1) { o.s.multiplyScalar(back); return; } o.c.lerp(GOLD, ss(1.5, 2.2, u));
  if (lift > 0) { const m = Math.abs(h - 2); o.p.x = lerp(o.p.x, (h - 2) * 1.5, lift); o.p.y = lerp(o.p.y, 2.15 - m * .14 + Math.sin(t * 1.6 + h) * .06, lift) + Math.sin(Math.PI * lift) * .5; o.p.z = lerp(z, .2 + m * .15, lift); o.q.slerp(cardQ, lift); o.s.lerp(rs.set(1.3, .5, 1.55), lift); }
  if (into > 0) { o.p.x = lerp(o.p.x, (h - 2) * .5, into); o.p.y = lerp(o.p.y, 2.9, into); o.p.z = lerp(o.p.z, -3.8, into); o.s.multiplyScalar(1 - into * .85); }
}
// cam: turn, height angle, distance, look-at height. bg: background. light: dark text. base: show the board frame.
export const FORMS = {
  float: { cam: [18, 13, 25.5, 3.3], bg: '#0A2833', ground: 0, tile: floating, piece: floating },
  set: { cam: [36, 32, 22.5, .5], bg: '#164C5C', base: 1, tile: board, piece: seated },
  // Education: the board becomes a staircase, pawns climb it, a queen waits at the top
  stairs: { cam: [46, 24, 25, 2.6], bg: '#1B5568', tile: (i, o) => column(o, i.x, -.4, i.z, .94, .3 + (3.5 - i.z) * .52, .94, i.base),
    piece: (i, o) => { const y = z => -.1 + (3.5 - z) * .52; if (i.type === 'q' && i.side === 'w') { o.p.set(0, y(-3.5), -3.5); o.s.setScalar(1.25); } else if (i.type === 'p' && i.side === 'w' && i.x < 3) { const n = i.x + 3.5, z = 3.5 - n; o.p.set([-1.5, .5, -.5, 1.5, -2.5, 1.5, -.5][n], y(z), z); o.s.setScalar(1.15); } else gone(i, o); } },
  pipeline: { cam: [34, 27, 27, 2.1], bg: '#1B5568', base: 1, tile: (i, o, t) => { board(i, o); const w = Math.max(0, Math.sin(t * 1.1 - (i.z + 3.5) * .55 + i.x * .06)) ** 6; o.p.y += w * .32; o.c.lerp(GOLD, w * .8); }, piece: gone },
  // Projects with a screenshot: the board becomes the keyboard of a laptop and its lid opens
  laptop: { cam: [21, 15, 23, 2.35], bg: '#CFE0E4', light: 1, base: 1, tile: (i, o, t) => { const w = Math.max(0, Math.sin(t * 1.4 + i.n * 2.4) * Math.sin(t * .53 + i.n * 5.1)) ** 9; o.p.set(i.x, -.02 - w * .07, i.z * .72 + .95); o.s.set(.9, 1, .64); o.c.copy(i.base).lerp(GOLD, w); }, piece: gone },
  rag: { cam: [21, 17, 24, 2.4], bg: '#CFE0E4', light: 1, base: 1, tile: ragTile, piece: gone },
  // Phone menu: two rings circle the gold queen
  orbit: { cam: [20, 30, 18, 2.3], bg: '#0A2833', ground: 0, piece: gone, tile: (i, o, t) => { const ring = i.n < 38, n = ring ? i.n : i.n - 38, m = ring ? 38 : 26, r = ring ? 4.7 : 3.1, a = n / m * 6.28318 + t * (ring ? .16 : -.24), k = ring ? .62 : .5; o.p.set(Math.cos(a) * r, 0, Math.sin(a) * r).applyAxisAngle(Z, ring ? .2 : -.34); o.p.y += 2.6 + Math.sin(a * 3 + t) * .1; o.q.setFromAxisAngle(Z, ring ? .2 : -.34).multiply(tq.setFromAxisAngle(Y, -a)); o.s.set(k, k * 1.2, k); o.c.copy(i.odd || i.base); } },
  bars: { cam: [34, 28, 23, 1.2], bg: '#BFD6DC', light: 1, base: 1, tile: i => 0, piece: gone },
  documents: { cam: [32, 14, 21, 2.2], bg: '#CFE0E4', light: 1, piece: gone, tile: (i, o, t) => {
    const g = i.n % 21, k = Math.min(2, i.n / 21 | 0), px = (k - 1) * 2.1, pz = (k - 1) * 1.7, py = 2.3 + (1 - k) * .25 + Math.sin(t * .8 + k * 1.3) * .08; o.q.setFromAxisAngle(X, Math.PI / 2); if (i.n === 63) { o.p.set(px, py, pz); o.s.set(0, 0, 0); return; }
    if (!g) { o.p.set(px, py, pz); o.s.set(3.5, .55, 4.9); o.c.copy(LIGHT); } else { const r = g - 1 >> 1, l = (g - 1) % 2, w = r % 3 === 2 ? 1 : 1.35; o.p.set(px + (l ? .72 : -.72) - (l ? (1.35 - w) / 2 : 0), py + 1.75 - r * .39, pz + .09); o.s.set(w / .94, .4, .2); o.c.copy(r === 0 ? GOLD : (r + k) % 4 === 1 ? BLUE : SKY); } } },
  network: { cam: [46, 20, 24.5, 2.7], bg: '#CCD9E9', light: 1, base: 1, tile: board, piece: (i, o) => { if (i.hero) { o.p.set(1.5, .1, .5); o.q.copy(i.face); o.s.setScalar(1.25); } else gone(i, o); } },
  pulse: { cam: [16, 13, 22.5, 1.9], bg: '#D6E4E8', light: 1, piece: gone, tile: (i, o, t) => { const u = i.n / 64, a = beat(u * 2.6), b = beat((i.n + 1) / 64 * 2.6), y = (a + b) / 2, near = Math.exp(-((((u - t * .16) % 1) + 1) % 1) * 9); o.p.set((u - .5) * 10.6, y + 1, 0); o.s.set(.17 / .94, (Math.abs(b - a) + .32) / .2, .75); o.c.copy(SKY).lerp(GOLD, near); } },
  series: { cam: [30, 20, 22, 1.5], bg: '#CFE0E4', light: 1, piece: gone, tile: (i, o, t) => { const k = Math.min(2, i.n / 21 | 0), n = i.n % 21; if (i.n === 63) { o.p.set(0, 0, 0); o.s.setScalar(0); return; } const h = 1 + n * .13 + Math.sin(n * .75 + k * 1.4 + t * .35) * .5 + k * .25; column(o, (n - 10) * .47, -.4, 1.7 - k * 1.7, .42, h, .9, [GOLD, SKY, BLUE][k]); } },
  wave: { cam: [32, 27, 22, .9], bg: '#BFD9E2', light: 1, piece: gone, tile: (i, o, t) => { const h = 1.5 + Math.sin(i.x * .85 + t * .9) * .55 + Math.sin(i.z * .7 - t * .6 + i.x * .3) * .4 + i.x * .16; column(o, i.x, -.4, i.z, .96, h, .96, h > 2.05 ? LIGHT : (i.x + i.z) & 1 ? SKY : BLUE); } },
  crowd: { cam: [38, 27, 22.5, .9], bg: '#D3E2E6', light: 1, base: 1, tile: board, piece: (i, o) => { if (i.type !== 'p') return gone(i, o); const n = (i.x + 3.5) + (i.side === 'b' ? 8 : 0); if (n === 13) return gone(i, o); o.p.set((n % 4 - 1.5) * 2, .1, ((n >> 2) - 1.5) * 2); o.p.x += n >> 2 & 1 ? .5 : -.5; o.s.setScalar([1.9, 1.3, 2.3, 1.6, 1.2, 2.1, 1.5, 2.5][n * 5 % 8]); } },
  // Certificates: squares circle a medal
  award: { cam: [14, 9, 22, 2.3], bg: '#DCE7EC', light: 1, ground: .1, piece: gone, tile: (i, o, t) => { const ring = i.n < 36, n = ring ? i.n : i.n - 36, m = ring ? 36 : 28, r = ring ? 3.95 : 3.15, a = n / m * 6.28318 + t * (ring ? .09 : -.12), k = ring ? .62 : .5; o.p.set(Math.cos(a) * r, 2.3 + Math.sin(a) * r, ring ? 0 : .25); o.q.setFromAxisAngle(Z, a).multiply(tq.setFromAxisAngle(X, Math.PI / 2)); o.s.set(k, k, k); o.c.copy(n % 7 === 0 ? GOLD : n % 2 ? SKY : LIGHT); } },
  king: { cam: [28, 17, 22, 2.4], bg: '#0F3947', base: 1, tile: board, piece: (i, o) => { if (i.type === 'k' && i.side === 'w') { o.p.set(0, .1, 0); o.q.identity(); o.s.setScalar(3); } else gone(i, o); } },
};
// The gold queen leads from Home to Projects. Certificates and Contact have their own centrepiece, so she is not there.
const swell = (x, z, t) => 1.5 + Math.sin(x * .85 + t * .9) * .55 + Math.sin(z * .7 - t * .6 + x * .3) * .4 + x * .16, pulseAt = (x, z, t) => Math.max(0, Math.sin(t * 1.1 - (z + 3.5) * .55 + x * .06)) ** 6;
const stand = (o, x, y, z, k) => { o.p.set(x, y, z); o.q.identity(); o.s.setScalar(k); }, summit = { x: 0, z: 0, h: 0 };
/* The site plays one real game, Legal's Mate. Each section after About is one White move.
   Moves are [from, to]; Black's replies happen while the reader is on a page. */
const GAME = ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'f1c4', 'c8g4', 'b1c3', 'g7g6', 'f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'], sqAt = q => [q.charCodeAt(0) - 100.5, 4.5 - +q[1]];
const BOARDS = [new Map()]; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (r < 2 || r > 5) { const q = 'abcdefgh'[c] + (8 - r); BOARDS[0].set(q, q); }
for (const m of GAME) { const b = new Map(BOARDS.at(-1)), [f, t] = [m.slice(0, 2), m.slice(2)]; b.set(t, b.get(f)); b.delete(f); BOARDS.push(b); }
const WHERE = BOARDS.map(b => new Map([...b].map(([q, id]) => [id, q]))), home = i => 'abcdefgh'[i.x + 3.5] + (4.5 - i.z);
export const MOVES = 7, moveOf = k => { const m = GAME[k * 2 - 2]; return { from: m.slice(0, 2), to: m.slice(2), id: BOARDS[k * 2 - 2].get(m.slice(0, 2)), hit: BOARDS[k * 2 - 2].get(m.slice(2)) }; };
const onBoard = ply => (i, o) => { const q = WHERE[ply].get(home(i)); if (!q) return gone(i, o); const [x, z] = sqAt(q); o.p.set(x, .1, z); o.q.copy(i.face); o.s.setScalar(1.12); };
for (let k = 1; k <= MOVES; k++) FORMS['game' + k] = { cam: [36, 30, 22.5, .6], bg: '#164C5C', base: 1, tile: board, piece: onBoard(k * 2 - 2), game: k };
/* The end: checkmate. The camera looks at the black king. Once the page has arrived he turns red, wobbles and falls
   across the empty squares in front of him. The pieces that trap him stand on gold. fall is 0..1. */
let fall = 1; const FALL = V(1, 0, -1).normalize(), drop = f => f >= 1 ? 1 : f < .3 ? Math.sin(f * 21) * .05 : f < .75 ? ((f - .3) / .45) ** 2 : 1 - Math.sin((f - .75) * 12.57) * .06;
const KING = sqAt('e7'), TRAP = ['d5', 'e5', 'f7'].map(sqAt), isAt = (i, q) => i.x === q[0] && i.z === q[1];
FORMS.mate = { cam: [50, 38, 21.6, .5, .5, -.2], bg: '#0F3947', base: 1, game: 8, tile: (i, o) => { board(i, o); if (isAt(i, KING)) { o.c.copy(CORAL); o.p.y = .03; } else if (TRAP.some(q => isAt(i, q))) o.c.copy(GOLD); },
  piece: (i, o) => { onBoard(13)(i, o); if (i.type === 'k' && i.side === 'b') { const w = Math.max(0, drop(fall)); o.s.setScalar(1.2); o.p.x += w * .28; o.p.z += w * .28; o.p.y = .13 + w * .3; o.q.setFromAxisAngle(FALL, w * 1.5); } } };
const QUEEN = {
  laptop: o => stand(o, 5.3, -.5, 2.6, 1.15), rag: o => stand(o, 5.3, -.5, 2.6, 1.15), orbit: (o, t) => { stand(o, 0, .95 + Math.sin(t * .8) * .12, 0, 2.05); o.q.setFromAxisAngle(Y, t * .5); },
  pipeline: (o, t) => stand(o, .5, .1 + pulseAt(.5, 2.5, t) * .32, 2.5, 1.2), bars: o => stand(o, summit.x, -.1 + summit.h, summit.z, 1.05), documents: o => stand(o, 3.9, -.5, 3.1, 1.25), network: o => stand(o, 1.5, .1, .5, 1.15),
  pulse: o => stand(o, 3.4, -.5, 2.4, 1.2), series: (o, t) => stand(o, 4.7, .6 + 20 * .13 + Math.sin(15 + t * .35) * .5, 1.7, .75), wave: (o, t) => stand(o, .5, -.4 + swell(.5, .5, t), .5, 1.1), crowd: o => stand(o, -.5, .1, 3, 1.75),
};
for (const k in QUEEN) if (FORMS[k]) { const rest = FORMS[k].piece; FORMS[k].piece = (i, o, t) => i.guide ? QUEEN[k](o, t) : rest(i, o, t); }
FORMS.network.piece = (i, o, t) => i.guide ? QUEEN.network(o, t) : gone(i, o);
FORMS.bars.tile = (i, o) => column(o, i.x, -.1, i.z, .94, i.h, .94, heat(i.h));
const tq = new THREE.Quaternion();

export function buildWorld(renderer, room) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 1, 160); scene.background = K('#0A2833'); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, .04).texture;
  const sun = new THREE.DirectionalLight('#FFF1DC', 2.3); sun.position.set(-7, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = .03; sun.shadow.bias = -.0004; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 45 }); scene.add(sun);
  const rim = new THREE.DirectionalLight('#9BD3E8', 1.1); rim.position.set(9, 6, -10); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.5; floor.receiveShadow = true; scene.add(floor);
  const mat = (color, roughness = .35, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), M = { w: mat('#F1F5F4', .3), b: mat('#35687A', .28), gold: mat('#F0A92B', .28), coral: mat('#E0492E'), frame: mat('#0B2B36', .3), dark: mat('#1C4A5A'), paper: mat('#F7FAFA', .5), sky: mat('#6FB3C9', .4), edge: mat('#4C83AE', .5) };

  /* Models */
  const v2 = p => new THREE.Vector2(p[0], p[1]), flat = g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; }, lathe = p => new THREE.LatheGeometry([[.001, 0], ...p].map(v2), 44), box = (x, y, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0);
  const around = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * 6.28318) * r, Math.sin(i / n * 6.28318) * r, -i / n * 6.28318));
  const solid = (pts, depth, bevel = 0) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(v2)), { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel * .6, bevelOffset: 0, bevelSegments: 5 }).translate(0, 0, -depth / 2);
  const horse = () => toCreasedNormals(solid(new THREE.SplineCurve([...HORSE, HORSE[0]].map(v2)).getPoints(70).map(p => [p.x, p.y]), .13, .06), .7);
  const GEO = { p: [lathe(PROFILE.p)], b: [lathe(PROFILE.b)], n: [lathe([...FOOT, [.001, .21]]), horse()], r: [lathe(PROFILE.r), ...around(6, .235, (x, z, a) => new THREE.BoxGeometry(.09, .12, .13).rotateY(a).translate(x, 1.14, z))], q: [lathe(PROFILE.q), ...around(8, .235, (x, z) => new THREE.SphereGeometry(.045, 12, 8).translate(x, 1.56, z))], k: [lathe(PROFILE.k), box(0, 1.76, .07, .24, .07), box(0, 1.77, .2, .07, .07)] };
  for (const k in GEO) GEO[k] = mergeGeometries(GEO[k].map(flat));

  /* Squares and pieces */
  const taken = [], spot = () => { let best, bd = -1; for (let q = 0; q < 26; q++) { const c = V(rnd(-4.9, 6.9), rnd(-.7, 7.4), rnd(-5.5, 4)), d = Math.min(99, ...taken.map(p => Math.hypot(p.x - c.x, p.y - c.y, (p.z - c.z) * .6))); if (d > bd) { bd = d; best = c; } } taken.push(best); return best; };
  const drift = () => ({ home: spot(), amp: V(rnd(.2, .5), rnd(.25, .6), rnd(.2, .5)), f: V(rnd(.18, .5), rnd(.15, .42), rnd(.18, .5)), ph: rnd(0, 6.28), axis: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), spin: rnd(.12, .45) * (rnd() < .5 ? -1 : 1) });
  const extra = i => Object.assign(i, { d: drift(), extra: 0, kick: 0, out: V(rnd(-1, 1) * .5 + .45, rnd(.2, 1) * .6 + .35, rnd(-1, 1) * .5 - .4).normalize(), late: i.tile ? clamp((i.x + i.z + 7) / 14 * .75 + rnd(0, .25)) : rnd(.3, 1), a: { p: V(0, 0, 0), q: new THREE.Quaternion(), s: V(1, 1, 1), c: K('#fff') }, b: { p: V(0, 0, 0), q: new THREE.Quaternion(), s: V(1, 1, 1), c: K('#fff') }, push: 0 });
  const tiles = [], pieces = []; for (let n = 0; n < 64; n++) { const c = n % 8, r = n >> 3, x = c - 3.5, z = r - 3.5; tiles.push(extra({ n, tile: true, x, z, base: (c + r) % 2 ? SKY : LIGHT, h: hill(x, z) + rnd(0, .45), odd: rnd() < .13 ? GOLD : rnd() < .1 ? CORAL : null })); }
  const mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(.94, .2, .94, 3, .045), mat('#ffffff', .36), 64); { const top = tiles.reduce((a, b) => b.h > a.h ? b : a); summit.x = top.x; summit.z = top.z; summit.h = top.h; summit.late = top.late; } mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  for (const [side, back, pawn] of [['w', 3.5, 2.5], ['b', -3.5, -2.5]]) for (let i = 0; i < 8; i++) for (const type of ['rnbqkbnr'[i], 'p']) { const m = new THREE.Mesh(GEO[type], M[side].clone()); m.castShadow = m.receiveShadow = true; scene.add(m); const it = extra({ m, type, side, x: i - 3.5, z: type === 'p' ? pawn : back, face: new THREE.Quaternion().setFromAxisAngle(Y, type === 'n' ? (side === 'w' ? -Math.PI / 2 : Math.PI / 2) : 0), guide: type === 'q' && side === 'w' }); m.userData.it = it; it.id = home(it); it.own = M[side].color; it.tint = it.guide ? 1 : 0; pieces.push(it); }
  const frame = new THREE.Mesh(new RoundedBoxGeometry(8.7, .34, 8.7, 4, .08), M.frame); frame.castShadow = frame.receiveShadow = true; scene.add(frame);

  /* Things that belong to one section only */
  const props = {}, group = k => { const g = new THREE.Group(); scene.add(g); return props[k] = { g, w: 0 }; }, put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, slab = (w, h, d, r = .04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, d / 2.1));
  const cap = group('stairs'), cg = new THREE.Group(); cap.g.add(cg); cg.position.set(0, 6.35, -3.5); const grab = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 8), M.dark); grab.position.y = .3; grab.visible = false; cg.add(grab); cg.rotation.set(.16, .5, .1); put(cg, slab(2.7, .12, 2.7), M.dark, 0, .5).rotation.y = .785; put(cg, new THREE.CylinderGeometry(.82, .9, .72, 40), M.dark, 0, .12); put(cg, new THREE.SphereGeometry(.12, 18, 12), M.gold, 0, .6); put(cg, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, .6, 0), V(.7, .62, .5), V(1.28, .58, .9), V(1.42, .2, 1), V(1.42, -.45, 1)]), 40, .035, 8), M.gold); put(cg, new THREE.CylinderGeometry(.05, .15, .5, 16), M.gold, 1.42, -.65, 1);
  const pipe = group('pipeline'), AZ = 34 * Math.PI / 180, right = V(Math.cos(AZ), 0, -Math.sin(AZ)), backv = V(-Math.sin(AZ), 0, -Math.cos(AZ)), at = (r, b, y) => V(0, y, 0).addScaledVector(right, r).addScaledVector(backv, b), SRC = [at(-4.4, 6.4, 4), at(.2, 7, 4.9), at(4.8, 6.4, 4)], src = SRC.map(p => { const g = new THREE.Group(); g.position.copy(p); g.rotation.y = AZ; pipe.g.add(g); return g; });
  for (let i = 0; i < 3; i++) put(src[0], slab(1.7, 2.2, .06), M.paper, .1 - i * .1, i * -.08, i * .14); for (let i = 0; i < 5; i++) put(src[0], slab(i % 2 ? 1.15 : .85, .11, .05), i ? M.sky : M.gold, i % 2 ? -.1 : -.25, .55 - i * .32, .33);
  put(src[1], slab(2.6, 2, .12), M.paper); put(src[1], slab(2.3, 1.7, .06), M.sky, 0, 0, .06); put(src[1], solid([[-.72, 0], [.72, 0], [0, 1]], .05), M.dark, -.4, -.83, .12); put(src[1], solid([[-.47, 0], [.47, 0], [0, .65]], .05), M.dark, .45, -.83, .13); put(src[1], new THREE.SphereGeometry(.18, 20, 14), M.gold, .72, .45, .12);
  put(src[2], slab(2.6, 1.75, .2, .1), M.frame); put(src[2], solid([[-.28, -.4], [-.28, .4], [.45, 0]], .05), M.gold, 0, 0, .13);
  const glass = new THREE.MeshStandardMaterial({ color: '#CFE9F0', transparent: true, opacity: .2, roughness: .1, depthWrite: false }), curves = SRC.map((p, i) => new THREE.CubicBezierCurve3(p.clone().add(V(0, -1.15, 0)), p.clone().add(V(0, -3.2, 0)), at((i - 1) * 1.8, 3.3, 2.6), at((i - 1) * 1.8, 2.9, .2))); for (const c of curves) pipe.g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .34, 18), glass));
  const BITS = 36, bits = new THREE.InstancedMesh(slab(.28, .28, .28, .03), mat('#fff', .4), BITS); bits.frustumCulled = false; for (let i = 0; i < BITS; i++) bits.setColorAt(i, [LIGHT, GOLD, SKY][(i + (i / 3 | 0)) % 3]); pipe.g.add(bits);
  const medal = group('award'), mg = new THREE.Group(); medal.g.add(mg); mg.position.set(0, 2.05, .1); put(mg, new THREE.TorusGeometry(1.42, .19, 18, 70), M.gold); put(mg, new THREE.CylinderGeometry(1.36, 1.36, .26, 60).rotateX(Math.PI / 2), M.dark); put(mg, solid(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * Math.PI + Math.PI / 2, r = i % 2 ? .42 : .95; return [Math.cos(a) * r, Math.sin(a) * r]; }), .12, .05), M.w, 0, -.02, .2); for (const x of [-1, 1]) { const o = put(mg, slab(.62, 1.7, .08), x < 0 ? M.sky : M.coral, x * .42, 1.75, -.12 - (x + 1) * .05); o.rotation.z = -x * .34; }
  // Laptop lid. Its picture is the chosen project's screenshot.
  const lid = group('laptop'), hinge = new THREE.Group(), LW = 8.7, LH = 5.62; hinge.position.set(0, -.12, -4.22); lid.g.add(hinge); put(hinge, slab(LW, LH, .2, .09), M.frame, 0, LH / 2 + .05, -.02);
  const glow = new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false }), view = new THREE.Mesh(new THREE.PlaneGeometry(LW - .36, LH - .4), glow); view.position.set(0, LH / 2 + .05, .09); hinge.add(view); const rimM = new THREE.MeshBasicMaterial({ color: '#F0A92B', transparent: true, opacity: 0, toneMapped: false }), edgeP = new THREE.Mesh(new THREE.PlaneGeometry(LW - .16, LH - .2), rimM); edgeP.position.set(0, LH / 2 + .05, .086); hinge.add(edgeP);
  const story = group('rag'), qOrb = put(story.g, new THREE.SphereGeometry(.3, 28, 20), M.coral), rays = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, .5, 0), mat('#F0A92B', .4, { emissive: '#F0A92B', emissiveIntensity: .5 }), 5); rays.frustumCulled = false; story.g.add(rays);
  const pics = {}; let want = '', lit = 0;
  const load = url => { if (pics[url]) return; pics[url] = new THREE.TextureLoader().load(url, x => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = renderer.capabilities.getMaxAnisotropy(); x.ready = true; renderer.initTexture(x); }); };
  // Network
  const net = group('network'), NN = 30, nodes = []; for (let i = 0; i < NN; i++) { let best, bd = -1; for (let k = 0; k < 60; k++) { const c = V(rnd(-4.2, 4.2), rnd(3, 6.5), rnd(-4.2, 4.2)), d = Math.min(9, ...nodes.map(n => n.to.distanceTo(c))); if (d > bd) { bd = d; best = c; } } nodes.push({ to: best, now: V(0, 0, 0), ph: rnd(0, 6) }); }
  const Q = V(1.5, 2.5, .5), near = nodes.slice().sort((a, b) => a.to.distanceTo(Q) - b.to.distanceTo(Q)).slice(0, 3), pairs = []; nodes.forEach(n => nodes.map((m, j) => [j, n.to.distanceTo(m.to)]).sort((a, b) => a[1] - b[1]).slice(1, 4).forEach(([j]) => { if (!pairs.some(p => p[0] === nodes[j] && p[1] === n)) pairs.push([n, nodes[j]]); }));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), mat('#fff', .3), NN), rodG = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, .5, 0), rods = new THREE.InstancedMesh(rodG, M.edge, pairs.length), beams = new THREE.InstancedMesh(rodG, mat('#F0A92B', .4, { emissive: '#F0A92B', emissiveIntensity: .5 }), 3), ask = put(net.g, new THREE.SphereGeometry(.28, 28, 20), M.coral); for (const m of [balls, rods, beams]) { m.frustumCulled = false; net.g.add(m); } balls.castShadow = true;
  nodes.forEach((n, i) => balls.setColorAt(i, near.includes(n) ? GOLD : BLUE));

  /* Backdrop: a soft glow behind the object, and thin data streams with small gold pulses.
     The pulses speed up while the page moves between sections. */
  const BU = { uC: { value: K('#000') }, uL: { value: 0 }, uT: { value: 0 }, uF: { value: 0 }, uS: { value: 0 }, uA: { value: 1 }, uO: { value: new THREE.Vector2(.38, .05) }, uP: { value: new THREE.Vector2() } };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: BU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `
    varying vec2 u; uniform vec3 uC; uniform float uL,uT,uF,uA,uS; uniform vec2 uO,uP;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){
      vec2 p=u*vec2(uA,1.), o=uO*vec2(uA,1.); float r=length(p-o); vec3 c=uC;
      vec3 glow=mix(c*2.1+vec3(.003,.016,.02),mix(c,vec3(1.),.6),uL), edge=mix(c*.62,c*.86,uL);
      c=mix(mix(c,edge,smoothstep(.6,2.2,r)),glow,exp(-r*r*.95)*.6);
      vec2 q=p+uP*.03; float w=fwidth(p.y), line=0., hot=0.;
      for(int i=0;i<14;i++){ float k=float(i), y=(k-6.5)*.17;
        float d=abs(q.y-y-(sin(q.x*1.1+k*.33+uT*.2)*.26+sin(q.x*2.3-k*.21-uT*.14)*.09)*(.6+.05*k));
        line+=(1.-smoothstep(w*.3,w*1.6,d))*(.34+.26*sin(k*1.7));
        float s=fract(q.x*.2-uF*(.035+.02*h(vec2(k,1.)))+h(vec2(k,4.))); hot+=(1.-smoothstep(w*.5,w*2.4,d))*smoothstep(.88,1.,s)*(1.-smoothstep(.996,1.,s))*step(.3,h(vec2(k,9.))); }
      float clear=mix(smoothstep(-.42,.12,u.x),smoothstep(-.32,.02,u.y),uS); line*=clear; hot*=clear;
      c=mix(c,mix(c*2.6+.02,c*.6,uL),clamp(line,0.,1.)*.6); c=mix(c,mix(vec3(.87,.40,.04),vec3(.84,.37,.03),uL),clamp(hot,0.,1.)*.85);
      gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);
      #include <colorspace_fragment>
    }` })); back.renderOrder = -100; back.frustumCulled = false; scene.add(back);

  /* Frame by frame */
  const O = new THREE.Object3D(), q1 = new THREE.Quaternion(), v1 = V(0, 0, 0), col = K('#fff'), bgA = K('#000'), bgB = K('#000'); let W = 1, H = 1, small = false, off = -99, ptr = new THREE.Vector2(0, 0), soft = new THREE.Vector2(0, 0), has = false; const ray = new THREE.Raycaster();
  const link = (m, i, a, b, r, g) => { v1.copy(b).sub(a); const l = v1.length(); O.quaternion.setFromUnitVectors(Y, v1.normalize()); O.position.copy(a); O.scale.set(g > .01 ? r : 0, Math.max(l * g, 1e-4), g > .01 ? r : 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  /* Secret: train the model. The cap hops up the pawns, then they are promoted, and later turn back. */
  const HOP = .45, climb = pieces.filter(i => i.side === 'w' && i.type === 'p' && i.x < 3), CAP = V(0, 6.35, -3.5), stops = climb.map(i => { const o = i.a; FORMS.stairs.piece(i, o); return V(o.p.x, o.p.y + 1.75, o.p.z); }); climb.forEach((i, n) => { i.step = n; i.size = 1; i.queen = false; });
  let trainAt = -99, fitAt = -99, fit = 0;
  const capSpot = (g, out) => { const n = g / HOP; if (n < 0 || n > stops.length + 1.6) return out.copy(CAP), 0; const k = Math.min(stops.length, Math.floor(n)), u = ease(k === stops.length ? (n - k) / 1.6 : n - k), a = k ? stops[k - 1] : CAP, b = k === stops.length ? CAP : stops[k]; out.lerpVectors(a, b, u); out.y += Math.sin(Math.PI * u) * .75; return clamp(Math.min(n, stops.length + 1.6 - n)); };
  /* Secret: overfitting. Every bar shoots up to the same perfect height. */
  const drawForm = (F, i, o, t) => { o.q.identity(); (i.tile ? F.tile : F.piece)(i, o, t); if (F === FORMS.bars && i.tile && fit > .001) { const k = clamp(fit * 1.6 - i.late * .6), e = k < 1 ? k * k * (3 - 2 * k) : 1; column(o, i.x, -.1, i.z, .94, lerp(i.h, 4.7, e), .94, heat(i.h)); o.c.lerp(GOLD, e); } if (F === FORMS.bars && i.guide && fit > .001) { const k = clamp(fit * 1.6 - summit.late * .6); o.p.y = -.1 + lerp(summit.h, 4.7, k * k * (3 - 2 * k)); } };
  let time = 0; const span = [88, 0], spanNow = [0, 0];
  // Flies past the camera while it travels, and a colour that fills the screen at the deepest point
  const flood = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { c: { value: K('#F0A92B') }, a: { value: 0 } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform vec3 c; uniform float a; void main(){ gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' })); flood.frustumCulled = false; flood.renderOrder = 900; flood.visible = false; scene.add(flood);
  const RUSH = 46, rush = new THREE.InstancedMesh(slab(.5, .5, .1, .03), mat('#fff', .4), RUSH), rushAt = Array.from({ length: RUSH }, () => ({ a: rnd(0, 6.28), r: rnd(3.2, 9), z: rnd(0, 1), q: rnd(0, 6) })); rush.frustumCulled = false; rush.visible = false; rushAt.forEach((_, i) => rush.setColorAt(i, [LIGHT, SKY, GOLD][i % 3])); scene.add(rush);
  const eye = V(0, 0, 0), look = V(0, 0, 0), aim = V(0, 0, 0), dirv = V(0, 0, 0);
  // go: { k move number, move 0..1 the piece travels, dive 0..1 into the piece, out 0..1 arriving at the next page }
  function frameStep(an, bn, t, dt, clock, still, go2 = {}) {
    const A = FORMS[an], B = FORMS[bn]; if (!still) time += dt; const tt = still ? 4 : time, g = clock - off, loose = g > 0 && g < 6 ? ss(0, 1.4, g) * (1 - ss(3.4, 6, g)) : 0, same = an === bn || t === 0;
    const tg = clock - trainAt, fg = clock - fitAt, rest = same && an === 'stairs'; fit += ((fg < 3.4 && an === 'bars' && same ? 1 : 0) - fit) * (1 - Math.exp(-dt * (fg < 3.4 ? 6 : 3.2)));
    if (has) { ray.setFromCamera(soft, cam); }
    if (an === 'mate' && same && go2.out === undefined) fall = still ? 1 : Math.min(1, fall + dt / 1.7); else if (an === 'mate' && go2.out < .98) fall = 0;
    if (an === 'rag' && same) ragT = still ? 4.2 : ragT + dt; else ragT = 0; if (an === 'rag') moveOrb(ragU());
    const one = i => {
      drawForm(A, i, i.a, tt); const o = i.a; if (!same) { drawForm(B, i, i.b, tt); const k = i.guide ? ease(t) : ease((t - i.late * .34) / .66), hump = Math.sin(Math.PI * k); o.p.lerp(i.b.p, k); if (i.guide) { o.p.y += hump * 2.4; } else { o.p.addScaledVector(i.out, hump * hump * 1.9); o.p.y += hump * .8; } o.q.slerp(i.b.q, k); if (hump > .001) i.guide ? o.q.multiply(q1.setFromAxisAngle(Y, k * 6.28318)) : o.q.multiply(q1.setFromAxisAngle(i.d.axis, hump * hump * .45)); o.s.lerp(i.b.s, k); if (i.tile) o.c.lerp(i.b.c, k); }
      if (go2.move > 0 && go2.mv && !i.tile) { const M2 = go2.mv, w = ease(go2.move); if (i.id === M2.id) { const [x, z] = sqAt(M2.to), far = Math.hypot(x - o.p.x, z - o.p.z); o.p.x = lerp(o.p.x, x, w); o.p.z = lerp(o.p.z, z, w); o.p.y += Math.sin(Math.PI * w) * (1.5 + far * .28); o.s.setScalar(1.12 + .3 * Math.min(1, go2.move * 3)); aim.set(o.p.x, o.p.y + .85, o.p.z); } else if (i.id === M2.hit) { const d = ss(.72, 1, go2.move); o.p.y -= d * 1.4; o.s.multiplyScalar(1 - d); } }
      if (loose) { floating(i, i.b, tt); o.p.lerp(i.b.p, loose); o.q.slerp(i.b.q, loose); o.s.lerp(i.b.s, loose); }
      i.kick *= Math.exp(-dt); i.extra += i.kick * dt * 60;
      // Loose pieces drift aside for the pointer
      let want = 0; const fl = (an === 'float' ? 1 - t : 0) + (bn === 'float' && !same ? t : 0); if (has && fl > .3) { ray.ray.closestPointToPoint(o.p, v1); const d = v1.distanceTo(o.p); want = Math.exp(-d * d * .9) * fl; } i.push += (want - i.push) * (1 - Math.exp(-dt * 5)); if (i.push > .002) { v1.sub(o.p).normalize(); o.p.addScaledVector(v1, -i.push * .8); }
      return o;
    };
    for (const i of tiles) { const o = one(i); O.position.copy(o.p); O.quaternion.copy(o.q); O.scale.copy(o.s); O.updateMatrix(); mesh.setMatrixAt(i.n, O.matrix); mesh.setColorAt(i.n, o.c); } mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.boundingSphere = null;
    const gameA = A.game, gameB = B.game, gold = i => { const f = g => g === 8 ? i.id === moveOf(MOVES).id : g ? false : i.guide; const a = f(gameA) ? 1 : 0, b = f(gameB) ? 1 : 0; let v = same ? a : lerp(a, b, ss(.1, .8, t)); if (go2.mv && i.id === go2.mv.id) v = Math.max(v, ss(0, .25, go2.move || 0)); if (i.queen) v = 1; return v; };
    for (const i of pieces) { const o = one(i); i.m.material.color.copy(i.own).lerp(GOLD, gold(i)); if (i.type === 'k' && i.side === 'b' && an === 'mate' && same) i.m.material.color.lerp(CORAL, go2.out === undefined ? ss(0, .25, fall) : 0); i.m.visible = o.s.x > .012; i.m.position.copy(o.p); i.m.quaternion.copy(o.q); i.m.scale.copy(o.s);
      if (i.step !== undefined) { const want = rest && tg > (climb.length + .6) * HOP + i.step * .13 && tg < 11 + i.step * .1; if (want !== i.queen) { i.size -= dt * 6; if (i.size <= 0) { i.size = 0; i.queen = want; i.m.geometry = want ? GEO.q : GEO.p; } } else i.size = Math.min(1, i.size + dt * 4); const z = i.size, pop = i.size < 1 ? z * (1 + 1.4 * (1 - z) * z) : 1; i.m.scale.multiplyScalar(Math.max(pop, .001));
        const land = tg - (i.step + 1) * HOP; if (rest && land > -.06 && land < .34) { const q = Math.sin(Math.PI * clamp((land + .06) / .4)); i.m.scale.y *= 1 - .24 * q; i.m.scale.x *= 1 + .12 * q; i.m.scale.z *= 1 + .12 * q; } } }
    const mix = (a, b, x = .5) => same ? a : a && b ? lerp(a, b, t) : a ? a * (1 - ss(0, x, t)) : b * ss(1 - x, 1, t), fr = mix(A.base || 0, B.base || 0, .55) * (1 - loose * .0); frame.visible = fr > .01; frame.scale.setScalar(Math.max(fr, .001)); frame.position.y = -.28 - (1 - fr) * 1.6;
    for (const k in props) { const p = props[k]; const on = n => n === k || (k === 'laptop' && n === 'rag') ? 1 : 0; p.w = mix(on(an), on(bn), .5); p.g.visible = p.w > .005; }
    if (cap.g.visible) { cap.g.position.y = (1 - cap.w) * 4 + Math.sin(tt * .9) * .09; const busy = rest ? capSpot(tg, cg.position) : (cg.position.lerp(CAP, 1 - Math.exp(-dt * 5)), 0); cg.scale.setScalar(.001 + cap.w * (1 - .3 * busy)); cg.rotation.y = .5 + (1 - cap.w) * 2.5 + Math.sin(tt * .5) * .18; }
    if (story.g.visible) { const u = ragU(), k = moveOrb(u) * story.w; qOrb.position.copy(orb); qOrb.scale.setScalar(.001 + k); for (const n in HITS) { const h = HITS[n], g = ss(2.9 + h * .15, 3.5 + h * .15, u) * (1 - ss(4.6, 4.9, u)) * story.w; link(rays, h, orb, tiles[n].a.p, .035, g); } rays.instanceMatrix.needsUpdate = true; }
    if (lid.g.visible) { const u = ragU(); rimM.opacity = an === 'rag' && same ? ss(5.1, 5.6, u) * (1 - ss(6, 7, u)) : 0; const pic = pics[want]; if (glow.map !== pic) { lit -= dt * 5; if (lit <= 0 && pic?.ready) { lit = 0; glow.map = pic; glow.needsUpdate = true; } } else lit = Math.min(1, lit + dt * 2.6); glow.color.setScalar(glow.map ? ease(lit) * ss(.35, .95, lid.w) : 0); hinge.rotation.x = lerp(Math.PI / 2, -.2, ss(0, 1, lid.w)); hinge.scale.setScalar(.001 + ss(0, .3, lid.w)); }
    if (medal.g.visible) { mg.scale.setScalar(.001 + medal.w); mg.rotation.y = (1 - medal.w) * 3.1 + Math.sin(tt * .7) * .35; }
    if (pipe.g.visible) { src.forEach((x, n) => { const w = ss(n * .12, .76 + n * .12, pipe.w); x.scale.setScalar(.001 + w); x.position.y = SRC[n].y + (1 - w) * 3 + Math.sin(tt * .8 + n * 2) * .08; }); glass.opacity = .2 * pipe.w; for (let n = 0; n < BITS; n++) { const u = (n / BITS * 3 + tt * .1) % 1; curves[n % 3].getPoint(u, O.position); O.rotation.set(n + tt * .7, n * 2 + tt * .5, n); O.scale.setScalar(pipe.w * Math.min(1, u * 8, (1 - u) * 8)); O.updateMatrix(); bits.setMatrixAt(n, O.matrix); } bits.instanceMatrix.needsUpdate = true; }
    if (net.g.visible) { const w = net.w, rise = ss(0, .75, w), e = ss(.5, .9, w), bm = ss(.7, 1, w); nodes.forEach((n, j) => { n.now.set(n.to.x, lerp(.1, n.to.y + Math.sin(tt * .7 + n.ph) * .1, rise), n.to.z); O.position.copy(n.now); O.quaternion.identity(); O.scale.setScalar(ss(0, .3, w) * (near.includes(n) ? lerp(.16, .28, bm) : .17)); O.updateMatrix(); balls.setMatrixAt(j, O.matrix); }); balls.instanceMatrix.needsUpdate = true; pairs.forEach(([a, b], j) => link(rods, j, a.now, b.now, .022, e)); rods.instanceMatrix.needsUpdate = true; ask.position.copy(Q); ask.scale.setScalar(.001 + bm); near.forEach((n, j) => link(beams, j, Q, n.now, .05, bm * (.9 + .1 * Math.sin(tt * 2 + j)))); beams.instanceMatrix.needsUpdate = true; }

    if (small) { const k = spanNow[1] ? 1 - Math.exp(-dt * 6) : 1; spanNow[0] = lerp(spanNow[0], span[0], k); spanNow[1] = lerp(spanNow[1], span[1], k); }
    const e = same ? 0 : ease(t), go = same ? 0 : Math.sin(Math.PI * clamp(t)), c = [0, 1, 2, 3, 4, 5].map(n => lerp(A.cam[n] || 0, B.cam[n] || 0, e)); soft.lerp(has ? ptr : v0, 1 - Math.exp(-dt * 3));
    const az = (c[0] + (still ? 0 : Math.sin(tt * .22) * 3.5) + soft.x * 4 + (same ? 0 : (e - .5) * 0 + go * go * 9)) * Math.PI / 180, el = (c[1] - soft.y * 2.5) * Math.PI / 180, zoom = small ? Math.max(1, .98 / cam.aspect, .62 * H / Math.max(105, spanNow[1] - spanNow[0])) : Math.max(1, 1.7 / cam.aspect), D = c[2] * zoom + go * go * 2.6 + fit * 3; cam.position.set(c[4] + Math.sin(az) * Math.cos(el) * D, c[3] + Math.sin(el) * D, c[5] + Math.cos(az) * Math.cos(el) * D); {
      const dv = go2.dive > 0 ? go2.dive : 0, di = dv * dv * (1.6 - .6 * dv), ou = go2.out === undefined ? 1 : 1 - (1 - go2.out) ** 3, far = 1 + (1 - ou) * 3.6; look.set(c[4], c[3], c[5]); eye.copy(cam.position);
      if (far > 1.001) eye.sub(look).multiplyScalar(far).add(look); if (di > 0) { dirv.copy(eye).sub(aim).normalize(); look.lerp(aim, Math.min(1, di * 1.9)); eye.lerp(dirv.multiplyScalar(.5).add(aim), di); }
      cam.near = di > 0 ? .06 : 1; const side = (1 - Math.min(1, dv * 1.5)) * Math.min(1, ou * 1.02); if (small) cam.setViewOffset(W, H, 0, (H / 2 - (spanNow[0] + spanNow[1]) / 2) * side, W, H); else cam.setViewOffset(W, H, -W * .195 * side, 0, W, H);
      cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld();
      const fa = Math.max(ss(.74, .98, dv), go2.out === undefined ? 0 : 1 - ss(0, .5, go2.out)); flood.visible = fa > .002; flood.material.uniforms.a.value = fa; flood.material.uniforms.c.value.set('#F0A92B'); if (go2.out > 0) flood.material.uniforms.c.value.lerp(bgA.set(A.bg), ss(0, .4, go2.out));
      const ru = Math.max(ss(.25, .8, dv), go2.out === undefined ? 0 : 1 - ss(.35, .95, go2.out)); rush.visible = ru > .01; if (rush.visible) { rush.position.copy(cam.position); rush.quaternion.copy(cam.quaternion); rushAt.forEach((p, i) => { const z = (p.z + (dv > 0 ? dv * dv * .9 : (go2.out || 0) * .8)) % 1; O.position.set(Math.cos(p.a) * p.r, Math.sin(p.a) * p.r, -34 + z * 36); O.rotation.set(p.q + z * 4, p.q, z * 3); O.scale.setScalar(ru * Math.min(1, z * 5)); O.updateMatrix(); rush.setMatrixAt(i, O.matrix); }); rush.instanceMatrix.needsUpdate = true; }
    }
    scene.background.copy(bgA.set(A.bg)).lerp(bgB.set(B.bg), same ? 0 : ss(.28, .72, t)); const L = lerp(A.light || 0, B.light || 0, e); scene.environmentIntensity = lerp(.46, .74, L);
    BU.uC.value.copy(scene.background); BU.uL.value = L; BU.uS.value = small ? 1 : 0; BU.uT.value = tt; BU.uF.value += still ? 0 : dt * (1 + go * go * 9 + (go2.dive > 0 || go2.out < 1 ? 9 : 0)); BU.uA.value = W / H; BU.uP.value.copy(soft); BU.uO.value.set(small ? 0 : .38, small ? .4 : .05); sun.intensity = lerp(2.4, 2.1, L); floor.material.opacity = lerp(A.ground ?? .25, B.ground ?? .25, e) * (1 - loose); return L > .5;
  }
  const v0 = new THREE.Vector2(0, 0), ndc = (x, y) => new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2);
  return { frame: frameStep, render: () => renderer.render(scene, cam), load, screen: url => { load(url); want = url; }, room(a, b) { span[0] = a; span[1] = b; }, gravity: c => off = c, train(c) { if (c - trainAt < 12) return false; trainAt = c; return true; }, overfit(c) { if (c - fitAt < 5) return false; fitAt = c; return true; }, pointer(x, y) { ptr.copy(ndc(x, y)); has = true; },
    size(w, h, r) { W = w; H = h; small = w <= 860; renderer.setPixelRatio(r); renderer.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, small ? 0 : -w * .195, 0, w, h); spanNow[1] = 0; },
    hit(x, y) { ray.setFromCamera(ndc(x, y), cam); if (cap.w > .9 && ray.intersectObject(grab, false)[0]) return { cap: true }; const p = ray.intersectObjects(pieces.filter(i => i.m.visible).map(i => i.m), false)[0], t = ray.intersectObject(mesh, false)[0]; if (p && (!t || p.distance <= t.distance)) return { piece: p.object.userData.it }; if (t) return { tile: t.instanceId }; } };
}
