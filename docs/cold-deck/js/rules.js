// COLD DECK: the rules of Klondike, pure. No DOM, no clock, no randomness but the seed: the same case number
// always deals the same cards, and every game is a list of moves that can be played back.
//
// A card is a number 0..51: suit * 13 + rank - 1 (suits ♠ ♥ ♦ ♣, so ♥ ♦ are red).
// The state:
//   tableau  7 piles of { c, up }, the last one is on top
//   stock    card numbers, the last one is on top (face down)
//   waste    card numbers, the last one is on top (face up; in draw-3 the last three show)
//   found    4 piles by suit, card numbers, ace first
//   draw     1 or 3
// A move: { t: 'draw' } turns cards from the stock to the waste, or the waste back over when the stock is empty;
//         { t: 'move', from, to, n }: from = ['t', i] | ['w'] | ['f', suit], to = ['t', i] | ['f', suit], n cards.
// apply() changes the state in place and returns what undo() needs; a card left face down on top of a tableau
// pile is turned up as part of the move that uncovered it.

export const rankOf = (c) => (c % 13) + 1;
export const suitOf = (c) => Math.floor(c / 13);
export const redOf = (c) => suitOf(c) === 1 || suitOf(c) === 2;
export const card = (rank, suit) => suit * 13 + rank - 1;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// the deck shuffled for a case number (Fisher–Yates on mulberry32)
export function shuffled(seed) {
  const deck = Array.from({ length: 52 }, (_, i) => i), r = mulberry32(seed);
  for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

// the deal: pile i gets i + 1 cards, the last face up; the 24 left are the stock
export function deal(seed, draw = 1) {
  const deck = shuffled(seed), tableau = [];
  let k = 0;
  for (let i = 0; i < 7; i++) {
    tableau.push([]);
    for (let j = 0; j <= i; j++) tableau[i].push({ c: deck[k++], up: j === i });
  }
  return { seed, draw: draw === 3 ? 3 : 1, tableau, stock: deck.slice(k).reverse(), waste: [], found: [[], [], [], []] };
}

export const clone = (s) => ({
  ...s, tableau: s.tableau.map((p) => p.map((x) => ({ ...x }))), stock: [...s.stock], waste: [...s.waste], found: s.found.map((f) => [...f]),
});

// ---- what may go where ----
export const onTableau = (c, pile) => {
  if (!pile.length) return rankOf(c) === 13;
  const top = pile[pile.length - 1];
  return top.up && redOf(top.c) !== redOf(c) && rankOf(top.c) === rankOf(c) + 1;
};
export const onFoundation = (c, f) => (f.length ? f[f.length - 1] + 1 === c && rankOf(c) > 1 : rankOf(c) === 1);

// the cards a move would lift, or null when the source cannot give them
export function lifted(s, from, n = 1) {
  if (from[0] === 'w') return n === 1 && s.waste.length ? [s.waste[s.waste.length - 1]] : null;
  if (from[0] === 'f') { const f = s.found[from[1]]; return n === 1 && f.length ? [f[f.length - 1]] : null; }
  const p = s.tableau[from[1]];
  if (n < 1 || n > p.length) return null;
  const run = p.slice(p.length - n);
  if (!run.every((x) => x.up)) return null;
  for (let i = 1; i < run.length; i++) if (!onTableau(run[i].c, [run[i - 1]])) return null; // a run must hold together
  return run.map((x) => x.c);
}

export function legal(s, m) {
  if (m.t === 'draw') return s.stock.length > 0 || s.waste.length > 0;
  if (m.t !== 'move') return false;
  const { from, to } = m, n = m.n || 1;
  if (from[0] === to[0] && from[1] === to[1]) return false;
  const cards = lifted(s, from, n);
  if (!cards) return false;
  if (to[0] === 'f') return n === 1 && suitOf(cards[0]) === to[1] && onFoundation(cards[0], s.found[to[1]]);
  if (to[0] === 't') return to[1] >= 0 && to[1] < 7 && onTableau(cards[0], s.tableau[to[1]]);
  return false;
}

// ---- doing and undoing ----
export function apply(s, m) {
  if (!legal(s, m)) throw new Error(`illegal move ${JSON.stringify(m)}`);
  if (m.t === 'draw') {
    if (!s.stock.length) { const back = s.waste.reverse(); s.waste = []; s.stock = back; return { m, recycled: true }; }
    const k = Math.min(s.draw, s.stock.length);
    for (let i = 0; i < k; i++) s.waste.push(s.stock.pop());
    return { m, k };
  }
  const n = m.n || 1, { from, to } = m;
  let cards;
  if (from[0] === 'w') cards = [s.waste.pop()];
  else if (from[0] === 'f') cards = [s.found[from[1]].pop()];
  else cards = s.tableau[from[1]].splice(s.tableau[from[1]].length - n, n).map((x) => x.c);
  if (to[0] === 'f') s.found[to[1]].push(cards[0]);
  else s.tableau[to[1]].push(...cards.map((c) => ({ c, up: true })));
  let flipped = false;
  if (from[0] === 't') {
    const p = s.tableau[from[1]];
    if (p.length && !p[p.length - 1].up) { p[p.length - 1].up = true; flipped = true; }
  }
  return { m, flipped };
}

export function undo(s, rec) {
  const { m } = rec;
  if (m.t === 'draw') {
    if (rec.recycled) { s.waste = s.stock.reverse(); s.stock = []; return; }
    for (let i = 0; i < rec.k; i++) s.stock.push(s.waste.pop());
    return;
  }
  const n = m.n || 1, { from, to } = m;
  if (from[0] === 't' && rec.flipped) { const p = s.tableau[from[1]]; p[p.length - 1].up = false; }
  let cards;
  if (to[0] === 'f') cards = [s.found[to[1]].pop()];
  else cards = s.tableau[to[1]].splice(s.tableau[to[1]].length - n, n).map((x) => x.c);
  if (from[0] === 'w') s.waste.push(cards[0]);
  else if (from[0] === 'f') s.found[from[1]].push(cards[0]);
  else s.tableau[from[1]].push(...cards.map((c) => ({ c, up: true })));
}

// ---- reading the table ----
export const won = (s) => s.found.every((f) => f.length === 13);

// every legal move (draw last)
export function moves(s) {
  const out = [];
  const sources = [['w']];
  for (let i = 0; i < 7; i++) sources.push(['t', i]);
  for (let f = 0; f < 4; f++) sources.push(['f', f]);
  for (const from of sources) {
    const max = from[0] === 't' ? s.tableau[from[1]].filter((x) => x.up).length : 1;
    for (let n = 1; n <= max; n++) {
      if (!lifted(s, from, n)) continue;
      const targets = [];
      if (n === 1 && from[0] !== 'f') for (let f = 0; f < 4; f++) targets.push(['f', f]);
      for (let i = 0; i < 7; i++) targets.push(['t', i]);
      for (const to of targets) { const m = { t: 'move', from, to, n }; if (legal(s, m)) out.push(m); }
    }
  }
  if (legal(s, { t: 'draw' })) out.push({ t: 'draw' });
  return out;
}

// the best place for the cards under a click: the foundation first, then a pile that would show a hidden card
// or hold the run, then an empty pile. null when there is none.
export function bestMove(s, from, n = 1) {
  const cards = lifted(s, from, n);
  if (!cards) return null;
  if (n === 1 && from[0] !== 'f') {
    const m = { t: 'move', from, to: ['f', suitOf(cards[0])], n: 1 };
    if (legal(s, m)) return m;
  }
  let empty = null;
  for (let k = 1; k <= 7; k++) {
    const i = from[0] === 't' ? (from[1] + k) % 7 : k - 1; // look to the right first, as the eye reads
    const m = { t: 'move', from, to: ['t', i], n };
    if (!legal(s, m)) continue;
    if (s.tableau[i].length) return m;
    empty ||= m;
  }
  // a king already at the bottom of its pile gains nothing by moving to another empty pile
  if (empty && from[0] === 't' && s.tableau[from[1]].length === n) return null;
  return empty;
}

// a card that can go up with no loss: aces and twos always; otherwise when both foundations of the other colour
// already hold the rank below it, so nothing could ever need it on the tableau
export function safe(s, c) {
  const r = rankOf(c);
  if (!onFoundation(c, s.found[suitOf(c)])) return false;
  if (r <= 2) return true;
  const other = redOf(c) ? [0, 3] : [1, 2];
  return other.every((f) => s.found[f].length >= r - 1);
}

// the next safe move up to a foundation, from the waste or a pile's top; null when there is none
export function autoMove(s) {
  const tops = [['w']];
  for (let i = 0; i < 7; i++) tops.push(['t', i]);
  for (const from of tops) {
    const cards = lifted(s, from, 1);
    if (cards && safe(s, cards[0])) return { t: 'move', from, to: ['f', suitOf(cards[0])], n: 1 };
  }
  return null;
}

// a game as data: the case number, the draw and the moves; replay() rebuilds the table from it
export function replay(seed, draw, list) {
  const s = deal(seed, draw);
  for (const m of list) apply(s, m);
  return s;
}
