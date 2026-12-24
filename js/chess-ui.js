import { Chess } from '../vendor/chess.js';
import { pieceSVG } from './pieces.js';
import { egg, toast } from './eggs.js';
const $ = id => document.getElementById(id), dlg = $('chess'), boardEl = $('board');
const LEVELS = { easy: { depth: 1, noise: 220, ms: 300 }, medium: { depth: 2, noise: 40, ms: 800 }, hard: { depth: 14, noise: 0, ms: 1500 } };
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const PUZZLE = '2r5/1b2pq2/5p1K/b1p1p3/5p2/n1r1p3/1n4pp/R4B1k w - - 0 1';
const LINE = ['Ba6+', 'Nb1', 'Rxb1+', 'Rc1', 'Rxc1+', 'Nd1', 'Rxd1+', 'Be1', 'Rxe1+', 'g1=Q', 'Bxb7+', 'Rc6', 'Bxc6+', 'Qd5', 'Bxd5+', 'e4', 'Bxe4+', 'f3', 'Bxf3#'];
let g = new Chess(), me = 'w', flip = false, level = 'medium', sel = null, focus = 'e2', over = '', job = 0, puzzle = false, game = null, busy = false;

/* The bot thinks in a worker, or on the page if workers are not allowed */
let worker, wait = {};
try { worker = new Worker(new URL('./engine.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { wait[e.data.id]?.(e.data.move); delete wait[e.data.id]; }; worker.onerror = () => { worker = null; for (const k in wait) wait[k](null); wait = {}; }; } catch { worker = null; }
async function ask(q) {
  if (worker) { const m = await new Promise(r => { wait[q.id] = r; worker.postMessage(q); }); if (m || worker) return m; }
  const { think } = await import('./engine.js'); await new Promise(r => setTimeout(r, 30)); return think(q);
}

const save = () => { if (puzzle) return; try { localStorage.setItem('vj-chess', JSON.stringify({ moves: g.history(), me, level, flip, over })); } catch {} };
try { const s = JSON.parse(localStorage.getItem('vj-chess')); if (s) { for (const m of s.moves) g.move(m); me = s.me === 'b' ? 'b' : 'w'; level = LEVELS[s.level] ? s.level : level; flip = !!s.flip; over = s.over === 'resigned' ? s.over : ''; } } catch { g = new Chess(); }

const squares = () => { const f = [...'abcdefgh'], r = [...'87654321']; if (flip) { f.reverse(); r.reverse(); } return r.flatMap(y => f.map(x => x + y)); };
const kingSq = c => g.board().flat().find(p => p?.type === 'k' && p.color === c)?.square;
const myTurn = () => !busy && !over && !g.isGameOver() && g.turn() === me;

function draw() {
  const last = g.history({ verbose: true }).at(-1), dots = sel ? g.moves({ square: sel, verbose: true }).map(m => m.to) : [], chk = g.inCheck() ? kingSq(g.turn()) : null;
  const had = boardEl.contains(document.activeElement);
  boardEl.innerHTML = squares().map((s, i) => {
    const p = g.get(s), dark = (s.charCodeAt(0) + +s[1]) % 2 === 0, c = ['sq'];
    if (dark) c.push('d'); if (last && (s === last.from || s === last.to)) c.push('last'); if (s === sel) c.push('sel'); if (s === chk) c.push('chk'); if (dots.includes(s)) c.push('dot', p ? 'has' : 'mt');
    return `<button type="button" role="gridcell" class="${c.join(' ')}" data-s="${s}" tabindex="${s === focus ? 0 : -1}" aria-label="${s}${p ? ', ' + (p.color === 'w' ? 'white ' : 'black ') + NAMES[p.type] : ''}">${i % 8 ? '' : `<em class="r">${s[1]}</em>`}${i < 56 ? '' : `<em class="f">${s[0]}</em>`}${p ? pieceSVG(p.type, p.color === 'w') : ''}</button>`;
  }).join('');
  if (had) boardEl.querySelector(`[data-s=${focus}]`)?.focus({ preventScroll: true });
  const h = g.history(), rows = []; for (let i = 0; i < h.length; i += 2) rows.push(`<li><span>${i / 2 + 1}.</span><span>${h[i]}</span><span>${h[i + 1] || ''}</span></li>`);
  $('moves').innerHTML = rows.join(''); $('moves').scrollTop = 1e6;
  const taken = c => g.history({ verbose: true }).filter(m => m.captured && m.color !== c).map(m => m.captured).sort((a, b) => 'qrbnp'.indexOf(a) - 'qrbnp'.indexOf(b)).map(t => pieceSVG(t, c === 'w')).join('');
  $('takenB').innerHTML = taken('b'); $('takenW').innerHTML = taken('w');
  $('levels').hidden = puzzle; $('levels').style.display = puzzle ? 'none' : ''; for (const b of $('levels').children) b.setAttribute('aria-pressed', String(b.dataset.l === level));
  $('undo').disabled = puzzle || busy || !!over || h.length < (me === 'w' ? 2 : 3); $('resign').disabled = puzzle || !!over || g.isGameOver() || !h.length;
  $('ctitle').textContent = puzzle ? 'Mate in 10' : 'Play the bot'; $('neww').textContent = puzzle ? 'Restart puzzle' : 'New game as White'; $('newb').textContent = puzzle ? 'Back to my game' : 'New game as Black';
  if (!puzzle || !puzzleNote) $('status').textContent = status();
}
let puzzleNote = false;
function status() {
  if (puzzle) return g.isCheckmate() ? 'Checkmate in 10. Every move had to be a check.' : `You are White. Find move ${g.history().length / 2 + 1 | 0} of 10.`;
  if (over === 'resigned') return 'You resigned. The bot wins this one.';
  if (g.isCheckmate()) return g.turn() === me ? 'Checkmate. The bot wins.' : 'Checkmate. You win!';
  if (g.isStalemate()) return 'Draw by stalemate.'; if (g.isThreefoldRepetition()) return 'Draw by repetition.'; if (g.isInsufficientMaterial()) return 'Draw. Neither side can checkmate.'; if (g.isDraw()) return 'Draw by the 50-move rule.';
  if (g.turn() !== me) return 'The bot is thinking.';
  return g.inCheck() ? 'You are in check.' : g.history().length ? 'Your move.' : 'Your move. Click or drag a piece.';
}
async function bot() {
  if (puzzle || over || g.isGameOver() || g.turn() === me) return;
  const id = ++job; busy = true; draw(); const fens = [], h = g.history(), r = new Chess(); for (const m of h) { fens.push(r.fen()); r.move(m); }
  const t = performance.now(); let m = h.length === 0 ? { from: 'e2', to: 'e4' } : await ask({ id, fen: g.fen(), seen: fens, ...LEVELS[level] });
  await new Promise(r => setTimeout(r, Math.max(0, 450 - performance.now() + t))); if (id !== job) return;
  busy = false; if (m) g.move(m); save(); draw();
}
function play(from, to, promotion) {
  const m = g.moves({ square: from, verbose: true }).filter(x => x.to === to); if (!m.length || !myTurn()) return false;
  if (m[0].promotion && !promotion) { choose(from, to); return true; }
  sel = null; focus = to;
  if (puzzle) {
    const n = g.history().length, mv = g.move({ from, to, promotion });
    if (mv.san !== LINE[n]) { g.undo(); draw(); puzzleNote = true; $('status').textContent = mv.san.includes('+') ? 'That check lets Black escape. Try another.' : 'Too slow. Black mates first, so keep giving check.'; return true; }
    puzzleNote = false; const reply = LINE[n + 1];
    if (reply) { busy = true; const id = ++job; draw(); setTimeout(() => { if (id !== job) return; g.move(reply); busy = false; draw(); }, 500); } else { draw(); toast('Checkmate in 10', 'That is a serious piece of calculation.'); }
    return true;
  }
  const mv = g.move({ from, to, promotion }); save(); draw(); if (mv.piece === 'k' && g.history().length <= 4 && !mv.san.startsWith('O')) egg('cloud'); bot(); return true;
}
function choose(from, to) {
  const p = $('promo'); p.hidden = false; p.innerHTML = [...'qrbn'].map(t => `<button type="button" data-t="${t}" aria-label="Promote to ${NAMES[t]}">${pieceSVG(t, me === 'w')}</button>`).join('');
  p.onclick = e => { const b = e.target.closest('button'); p.hidden = true; if (b) play(from, to, b.dataset.t); else { sel = null; draw(); } }; p.firstChild.focus();
}
function pick(s) { focus = s; if (!myTurn()) return; if (sel && sel !== s && play(sel, s)) return; const p = g.get(s); sel = p && p.color === me && s !== sel ? s : null; draw(); }

/* Click, tap or drag */
let drag = null;
boardEl.addEventListener('pointerdown', e => {
  const b = e.target.closest('.sq'); if (!b || e.button) return; e.preventDefault(); const s = b.dataset.s, p = g.get(s); focus = s;
  if (myTurn() && p?.color === me && s !== sel) { sel = s; draw(); drag = { s, x: e.clientX, y: e.clientY, fresh: true }; } else drag = { s, x: e.clientX, y: e.clientY, own: p?.color === me };
  boardEl.querySelector(`[data-s=${s}]`).focus({ preventScroll: true });
});
addEventListener('pointermove', e => {
  if (!drag || (!drag.fresh && !drag.own) || !myTurn()) return;
  if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; if (sel !== drag.s) { sel = drag.s; draw(); } const c = boardEl.querySelector(`[data-s=${drag.s}]`), w = c.offsetWidth * 1.15; drag.el = Object.assign(document.createElement('div'), { className: 'ghost' }); drag.el.style.cssText = `width:${w}px;height:${w}px`; drag.el.append(c.querySelector('svg').cloneNode(true)); c.classList.add('drag'); dlg.append(drag.el); }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
});
addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null;
  if (d.el) { d.el.remove(); const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.sq')?.dataset.s; if (!t || t === d.s || !play(d.s, t)) draw(); }
  else if (!d.fresh) pick(d.s);
});
addEventListener('pointercancel', () => { drag?.el?.remove(); if (drag) draw(); drag = null; });
boardEl.addEventListener('keydown', e => {
  const a = squares(), i = a.indexOf(focus), k = { ArrowLeft: i % 8 ? -1 : 0, ArrowRight: i % 8 < 7 ? 1 : 0, ArrowUp: i > 7 ? -8 : 0, ArrowDown: i < 56 ? 8 : 0 }[e.key];
  if (k !== undefined) { e.preventDefault(); focus = a[i + k]; draw(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(focus); } else if (e.key === 'Escape' && sel) { e.preventDefault(); sel = null; draw(); }
});

function fresh(side) { job++; busy = false; over = ''; sel = null; puzzleNote = false; $('promo').hidden = true; g = new Chess(); me = side; flip = side === 'b'; focus = side === 'w' ? 'e2' : 'e7'; save(); draw(); bot(); }
function startPuzzle() { job++; if (!puzzle) game = { g, me, flip, over }; puzzle = true; puzzleNote = false; busy = false; over = ''; sel = null; me = 'w'; flip = false; g = new Chess(PUZZLE, { skipValidation: true }); focus = 'f1'; $('promo').hidden = true; draw(); }
function endPuzzle() { job++; puzzle = false; puzzleNote = false; busy = false; sel = null; ({ g, me, flip, over } = game); draw(); bot(); }
$('neww').onclick = () => puzzle ? startPuzzle() : fresh('w'); $('newb').onclick = () => puzzle ? endPuzzle() : fresh('b');
$('undo').onclick = () => { if (g.turn() !== me) g.undo(); else { g.undo(); g.undo(); } sel = null; save(); draw(); };
$('flip').onclick = () => { flip = !flip; save(); draw(); }; $('resign').onclick = () => { job++; busy = false; over = 'resigned'; sel = null; save(); draw(); };
$('levels').onclick = e => { const l = e.target.dataset.l; if (l) { level = l; save(); draw(); } };
export function openChess(p) { document.documentElement.style.overflow = 'hidden'; dlg.showModal(); if (p) startPuzzle(); else { if (puzzle) endPuzzle(); draw(); bot(); } dlg.scrollTop = 0; boardEl.querySelector(`[data-s=${focus}]`).focus({ preventScroll: true }); }
dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; document.body.append($('toast')); }); $('cclose').onclick = () => dlg.close();
