// A small chess engine, written for this site. 10x12 board, alpha-beta search.
// Runs in a Web Worker so the page stays smooth while the bot thinks.
const VAL = { p: 100, n: 320, b: 335, r: 500, q: 950, k: 0 };
const N = [-21, -19, -12, -8, 8, 12, 19, 21], D = [-11, -9, 9, 11], S = [-10, -1, 1, 10], A = [...D, ...S];
const STEPS = { n: N, b: D, r: S, q: A, k: A };
// Piece-square tables, from White's side, a8 first.
const T = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,27,27,10,5,5, 0,0,0,25,25,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-25,-25,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-12,-10,-10,-12,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
  e: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
};
const sq64 = s => ((s / 10 | 0) - 2) * 8 + s % 10 - 1;
const name = s => 'abcdefgh'[s % 10 - 1] + (10 - (s / 10 | 0));
const OFF = '#', EMPTY = '.';
let B, white, castle, ep, king, half;
const isW = c => c < 'a', side = c => c !== EMPTY && c !== OFF ? (isW(c) ? 1 : 0) : -1;

export function load(fen) {
  const [rows, t, c, e, h] = fen.split(' ');
  B = Array(120).fill(OFF); king = [0, 0];
  rows.split('/').forEach((r, y) => { let x = 0; for (const ch of r) { if (ch > '0' && ch < '9') for (let i = 0; i < +ch; i++) B[21 + y * 10 + x++] = EMPTY; else { const s = 21 + y * 10 + x++; B[s] = ch; if (ch === 'K') king[1] = s; if (ch === 'k') king[0] = s; } } });
  white = t === 'w' ? 1 : 0;
  castle = (c.includes('K') ? 1 : 0) | (c.includes('Q') ? 2 : 0) | (c.includes('k') ? 4 : 0) | (c.includes('q') ? 8 : 0);
  ep = e === '-' ? 0 : (10 - +e[1]) * 10 + 'abcdefgh'.indexOf(e[0]) + 1; half = +h || 0;
}
function attacked(s, by) {
  const P = by ? ['P', 'N', 'B', 'R', 'Q', 'K'] : ['p', 'n', 'b', 'r', 'q', 'k'], d = by ? 10 : -10;
  if (B[s + d - 1] === P[0] || B[s + d + 1] === P[0]) return true;
  for (const o of N) if (B[s + o] === P[1]) return true;
  for (let i = 0; i < 8; i++) {
    let t = s + A[i], first = true;
    while (B[t] === EMPTY) { t += A[i]; first = false; }
    const c = B[t];
    if (c === P[4] || c === P[i < 4 ? 2 : 3] || (first && c === P[5])) return true;
  }
  return false;
}
// A move is [from, to, promotion, captured, flag]; flag 1 en passant, 2 castle, 3 double push.
function gen(capsOnly) {
  const out = [], f = white ? -10 : 10, home = white ? 8 : 3, last = white ? 2 : 9;
  for (let s = 21; s < 99; s++) {
    const c = B[s]; if (side(c) !== white) continue;
    const k = c.toLowerCase();
    if (k === 'p') {
      const push = (t, cap, fl) => { if ((t / 10 | 0) === last) for (const q of 'qnrb') out.push([s, t, q, cap, 0]); else out.push([s, t, '', cap, fl]); };
      if (B[s + f] === EMPTY && (!capsOnly || ((s + f) / 10 | 0) === last)) { push(s + f, EMPTY, 0); if (!capsOnly && (s / 10 | 0) === home && B[s + 2 * f] === EMPTY) push(s + 2 * f, EMPTY, 3); }
      for (const d of [f - 1, f + 1]) { if (side(B[s + d]) === 1 - white) push(s + d, B[s + d], 0); else if (ep && s + d === ep) push(ep, white ? 'p' : 'P', 1); }
      continue;
    }
    for (const d of STEPS[k]) {
      let t = s + d;
      for (;;) { const x = B[t]; if (x === EMPTY) { if (!capsOnly) out.push([s, t, '', EMPTY, 0]); } else { if (side(x) === 1 - white) out.push([s, t, '', x, 0]); break; } if (k === 'n' || k === 'k') break; t += d; }
    }
    if (k === 'k' && !capsOnly) {
      const r = white ? castle & 3 : castle >> 2;
      if (r && !attacked(s, 1 - white)) {
        if (r & 1 && B[s + 1] === EMPTY && B[s + 2] === EMPTY && !attacked(s + 1, 1 - white)) out.push([s, s + 2, '', EMPTY, 2]);
        if (r & 2 && B[s - 1] === EMPTY && B[s - 2] === EMPTY && B[s - 3] === EMPTY && !attacked(s - 1, 1 - white)) out.push([s, s - 2, '', EMPTY, 2]);
      }
    }
  }
  return out;
}
const RIGHT = { 98: 1, 91: 2, 95: 3, 28: 4, 21: 8, 25: 12 };
function make(m) {
  const [a, b, pr, cap, fl] = m, c = B[a], u = [castle, ep, half, c];
  B[a] = EMPTY; B[b] = pr ? (white ? pr.toUpperCase() : pr) : c;
  if (fl === 1) B[b + (white ? 10 : -10)] = EMPTY;
  if (fl === 2) { const r = b > a ? b + 1 : b - 2, t = b > a ? b - 1 : b + 1; B[t] = B[r]; B[r] = EMPTY; }
  if (c === 'K') king[1] = b; else if (c === 'k') king[0] = b;
  castle &= ~((RIGHT[a] || 0) | (RIGHT[b] || 0)); ep = fl === 3 ? (a + b) / 2 : 0;
  half = cap !== EMPTY || c === 'P' || c === 'p' ? 0 : half + 1; white = 1 - white;
  if (attacked(king[1 - white], white)) { undo(m, u); return null; }
  return u;
}
function undo(m, u) {
  const [a, b, , cap, fl] = m; white = 1 - white; [castle, ep, half] = u; B[a] = u[3];
  if (fl === 1) { B[b] = EMPTY; B[b + (white ? 10 : -10)] = cap; } else B[b] = cap;
  if (fl === 2) { const r = b > a ? b + 1 : b - 2, t = b > a ? b - 1 : b + 1; B[r] = B[t]; B[t] = EMPTY; }
  if (u[3] === 'K') king[1] = a; else if (u[3] === 'k') king[0] = a;
}
export function perft(d) { let n = 0; for (const m of gen()) { const u = make(m); if (!u) continue; n += d > 1 ? perft(d - 1) : 1; undo(m, u); } return n; }

function evaluate() {
  let s = 0, heavy = 0, bw = 0, bb = 0;
  for (let i = 21; i < 99; i++) {
    const c = B[i]; if (c === EMPTY || c === OFF) continue;
    const k = c.toLowerCase(), w = c !== k; if (k === 'k') continue;
    if (k !== 'p') heavy += VAL[k]; if (k === 'b') w ? bw++ : bb++;
    s += w ? VAL[k] + T[k][sq64(i)] : -VAL[k] - T[k][sq64(i) ^ 56];
  }
  const t = heavy < 2700 ? T.e : T.k;
  s += t[sq64(king[1])] - t[sq64(king[0]) ^ 56] + (bw > 1 ? 30 : 0) - (bb > 1 ? 30 : 0);
  return white ? s : -s;
}
let stop, nodes, killers, hist, path;
const posKey = () => B.join('') + white + castle + ep;
const order = (ms, ply, first) => ms.map(m => [m, first && m[0] === first[0] && m[1] === first[1] && m[2] === first[2] ? 1e9 : m[3] !== EMPTY ? 1e6 + 10 * VAL[m[3].toLowerCase()] - VAL[B[m[0]].toLowerCase()] : m[2] === 'q' ? 9e5 : killers[ply] === m[0] * 128 + m[1] ? 8e5 : hist[m[0] * 128 + m[1]] || 0]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
function quiet(al, be, ply) {
  if (++nodes % 1024 === 0 && performance.now() > stop) throw 0;
  const s = evaluate(); if (s >= be) return s; if (s > al) al = s; if (ply > 40) return al;
  for (const m of order(gen(true), ply)) { const u = make(m); if (!u) continue; const v = -quiet(-be, -al, ply + 1); undo(m, u); if (v >= be) return v; if (v > al) al = v; }
  return al;
}
function search(d, al, be, ply) {
  if (++nodes % 1024 === 0 && performance.now() > stop) throw 0;
  const check = attacked(king[white], 1 - white); if (check && ply < 20) d++;
  if (d <= 0) return quiet(al, be, ply);
  if (half >= 100) return 0; const key = posKey(); if (path.has(key)) return 0;
  path.add(key); let best = -1e6, any = false;
  try {
    for (const m of order(gen(), ply)) {
      const u = make(m); if (!u) continue; let v;
      if (!any) v = -search(d - 1, -be, -al, ply + 1); else { v = -search(d - 1, -al - 1, -al, ply + 1); if (v > al && v < be) v = -search(d - 1, -be, -al, ply + 1); }
      any = true; undo(m, u);
      if (v > best) best = v; if (v > al) al = v;
      if (al >= be) { if (m[3] === EMPTY) { killers[ply] = m[0] * 128 + m[1]; hist[m[0] * 128 + m[1]] = (hist[m[0] * 128 + m[1]] || 0) + d * d; } break; }
    }
  } finally { path.delete(key); }
  return any ? best : check ? -30000 + ply : 0;
}
// seen: FENs already on the board this game, so the bot avoids needless repeats.
export function think({ fen, ms = 1000, depth = 12, noise = 0, seen = [] }) {
  path = new Set(); for (const f of seen) { load(f); path.add(posKey()); }
  load(fen); path.delete(posKey()); stop = performance.now() + ms; nodes = 0; killers = []; hist = {};
  let root = gen().filter(m => { const u = make(m); if (u) undo(m, u); return u; }), best = root[0], score = 0, done = 0;
  const save = fen;
  for (let d = 1; d <= depth && root.length; d++) {
    try {
      const sc = []; let al = -1e6; root = order(root, 0, best);
      for (const m of root) { const u = make(m); const v = -search(d - 1, -1e6, noise ? 1e6 : -al, 1); undo(m, u); sc.push([m, v + (noise ? (Math.random() - .5) * noise : 0)]); if (v > al) al = v; }
      sc.sort((a, b) => b[1] - a[1]); best = sc[0][0]; score = sc[0][1]; done = d; if (Math.abs(score) > 29000) break;
    } catch (e) { if (e !== 0) throw e; load(save); path = new Set(); break; }
  }
  return best && { from: name(best[0]), to: name(best[1]), promotion: best[2] || undefined, score, depth: done };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => self.postMessage({ id: e.data.id, move: think(e.data) });
