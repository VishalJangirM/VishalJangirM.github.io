// Hidden extras. Nothing on the page advertises them.
const EGGS = { board: ['You found the board', 'Fancy a game?'], king: ['The king has a problem', 'White to play and mate in 10.'], flick: ['Zero gravity, zero nulls', 'Newton would like a word.'], gravity: ['Gravity off', 'Someone left the board in test mode.'], train: ['Training complete', 'Every pawn is a queen now.'], overfit: ['Accuracy 100%', "That's suspicious."], cloud: ['Bongcloud accepted', 'The bot respects your courage.'] };
let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem('vj-found') || '[]').filter(k => EGGS[k])); } catch {}
let timer;
export function toast(title, text) {
  const t = document.getElementById('toast'); (document.querySelector('dialog[open]') || document.body).append(t);
  t.replaceChildren(Object.assign(document.createElement('b'), { textContent: title }), text || ''); void t.offsetWidth; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 4200);
}
export function egg(k) { found.add(k); try { localStorage.setItem('vj-found', JSON.stringify([...found])); } catch {} toast(EGGS[k][0], `${EGGS[k][1]} Secret ${found.size} of ${Object.keys(EGGS).length}.`); }
