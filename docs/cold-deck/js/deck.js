// COLD DECK: the deck, every card drawn by code into a 64 x 90 indexed buffer (pix.js). Pure; no canvas.
//   drawCard(rank 1..13, suit 0..3) · drawBack() · NAMES · SUITS
// The pips keep their classic shapes so the deck reads at a glance; the court cards are COLD CASE's people,
// double-ended like old cards. Red is only ever the red suits' (and the back's one torn heart).
import { Pix, T, PAPER, INK, GREY, RED, DARK, SHADE, rng } from './pix.js';
import { MARQUEE } from './glyphs.js';

export const W = 64, H = 90;
export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
export const SUIT_GLYPH = ['♠', '♥', '♦', '♣'];
export const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const isRed = (suit) => suit === 1 || suit === 2;

// the court: [suit][J, Q, K] — name on the card, and the line under it on the sheet
// [name on the card, full name, the line under it on the sheet]
export const COURT = [
  [['SAL MORENO', 'Sal Moreno', 'drives a night cab'], ['LENA VARGA', 'Lena Varga', 'plays piano at the Velvet Room'], ['DETECTIVE', 'The detective', 'works the six scenes']],
  [['J. PENROSE', 'Jack Penrose', 'a private eye who worked all seven nights'], ['MINA CORSO', 'Mina Corso', 'files the cold cases; leaves a queen of hearts'], ['LT. COYLE', 'Lt. Ray Coyle', 'ran the stakeout']],
  [['B. KRAUS', 'Benny Kraus', 'informs, for a price'], ['V. HALDANE', 'Vera Haldane', 'deals at a private card table'], ['VIC HARLAN', 'Vic Harlan', 'runs a book']],
  [['THE HORN', 'The horn', 'plays the late set'], ['NINA SHAW', 'Nina Shaw', 'sings the late set'], ['LOU BRANDT', 'Lou Brandt', 'owns the Blue Lantern']],
];
export const CITY = ['the night', 'the station', 'the stones and the book', 'the Blue Lantern'];

// ---- a 5-row type for the court's names and the maker's line: 3 wide, M and W 5, N and & 4 ----
const MICRO = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.',
  E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#',
  I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.',
  P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.',
  T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.', W: '#...#|#...#|#.#.#|##.##|#...#',
  X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###', '&': '.#..|#.#.|.#..|#.#.|.#.#',
  '.': '.|.|.|.|#', "'": '#|#|.|.|.', '-': '...|...|###|...|...', ' ': '..|..|..|..|..',
};
const microRows = (ch) => (MICRO[ch] || MICRO[' ']).split('|');
export const microWidth = (s) => [...s].reduce((w, ch) => w + microRows(ch)[0].length + 1, -1);
export function micro(P, s, x, y, c) {
  for (const ch of s) { const g = microRows(ch); P.bits(g, x, y, c); x += g[0].length + 1; }
}

function marquee(P, s, x, y, c, flip = false, gap = 1) {
  [...s].forEach((ch, n) => P.glyph(MARQUEE[ch] || MARQUEE[' '], 6, x + n * (6 + gap), y, c, flip));
}

// ---- the pips ----
const heart = (u, v) => {
  const r = 0.53;
  if ((u + 0.47) ** 2 + (v + 0.42) ** 2 <= r * r || (u - 0.47) ** 2 + (v + 0.42) ** 2 <= r * r) return true;
  return v >= -0.42 && v <= 1 && Math.abs(u) <= ((1 - v) / 1.42) * 1.0;
};
const stem = (u, v) => v >= 0.2 && v <= 1 && Math.abs(u) <= 0.1 + (v - 0.2) * 0.5;
const SHAPE = [
  (u, v) => heart(u, -1.338 * v - 0.338) || stem(u, v),
  heart,
  (u, v) => Math.abs(u) / 0.8 + Math.abs(v) <= 1,
  (u, v) => {
    const d = (x, y, r) => (u - x) ** 2 + (v - y) ** 2 <= r * r;
    return d(0, -0.5, 0.43) || d(-0.5, 0.14, 0.43) || d(0.5, 0.14, 0.43) || d(0, 0.02, 0.3) || stem(u, v);
  },
];
// the small pips under the index, drawn by hand so they hold at 7 pixels
const SMALL = [
  ['...#...', '..###..', '.#####.', '#######', '#######', '##.#.##', '...#...', '..###..'],
  ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
  ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  ['..###..', '..###..', '##.#.##', '#######', '##.#.##', '...#...', '..###..'],
];
const MEDIUM = [
  ['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '###########', '###########', '###########', '.###.#.###.', '.....#.....', '....###....', '...#####...'],
  ['.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
  ['....#....', '...###...', '..#####..', '..#####..', '.#######.', '.#######.', '#########', '.#######.', '.#######.', '..#####..', '..#####..', '...###...', '....#....'],
  ['....###....', '...#####...', '...#####...', '....###....', '.##..#..##.', '####.#.####', '###########', '####.#.####', '.##..#..##.', '.....#.....', '....###....', '...#####...'],
];
const ink = (suit) => (isRed(suit) ? RED : INK);
// a pip of width s centred on (cx, cy); flipped pips point the other way, as on the bottom half of old cards
export function pip(P, suit, cx, cy, s, c = ink(suit), flip = false) {
  const h = suit === 1 ? s - 1 : s + (suit === 2 ? 2 : 1);
  const f = SHAPE[suit];
  P.shape(Math.round(cx - s / 2), Math.round(cy - h / 2), s, h, flip ? (u, v) => f(u, -v) : f, c);
}

// ---- the card's paper: rounded, grey edge ----
function paper(fill = PAPER) {
  const P = new Pix(W, H, fill);
  const cut = [3, 2, 1];
  for (let j = 0; j < 3; j++) for (let i = 0; i < cut[j]; i++) {
    for (const [x, y] of [[i, j], [W - 1 - i, j], [i, H - 1 - j], [W - 1 - i, H - 1 - j]]) P.d[y * W + x] = T;
  }
  return P;
}
function edge(P, c = GREY) {
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (P.d[y * W + x] === T) continue;
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
    if (nb.some(([i, j]) => i < 0 || j < 0 || i >= W || j >= H || P.d[j * W + i] === T)) out.push(y * W + x);
  }
  for (const k of out) P.d[k] = c;
}

function index(P, rank, suit) {
  const c = ink(suit), r = RANKS[rank];
  for (const flip of [false, true]) {
    const put = (x, y, w, h) => (flip ? [W - x - w, H - y - h] : [x, y]); // turn a box half round
    if (r === '10') {
      const [ax, ay] = put(1, 4, 11, 10);
      if (!flip) { P.glyph(MARQUEE['1'], 6, ax - 1, ay, c); P.glyph(MARQUEE['0'], 6, ax + 5, ay, c); }
      else { P.glyph(MARQUEE['0'], 6, ax, ay, c, true); P.glyph(MARQUEE['1'], 6, ax + 6, ay, c, true); }
    } else {
      const [ax, ay] = put(3, 4, 6, 10);
      P.glyph(MARQUEE[r], 6, ax, ay, c, flip);
    }
    const sm = SMALL[suit], [bx, by] = put(3, 16, 7, sm.length);
    P.bits(sm, bx, by, c, flip);
  }
}

// ---- number cards: the classic layouts ----
const COLX = [21, 32, 43], ROWY = [13, 30, 45, 60, 77];
const LAYOUT = {
  2: [[1, 0], [1, 4]],
  3: [[1, 0], [1, 2], [1, 4]],
  4: [[0, 0], [2, 0], [0, 4], [2, 4]],
  5: [[0, 0], [2, 0], [1, 2], [0, 4], [2, 4]],
  6: [[0, 0], [2, 0], [0, 2], [2, 2], [0, 4], [2, 4]],
  7: [[0, 0], [2, 0], [1, 'a'], [0, 2], [2, 2], [0, 4], [2, 4]],
  8: [[0, 0], [2, 0], [1, 'a'], [0, 2], [2, 2], [1, 'b'], [0, 4], [2, 4]],
  9: [[0, 0], [2, 0], [0, 'p'], [2, 'p'], [1, 2], [0, 'q'], [2, 'q'], [0, 4], [2, 4]],
  10: [[0, 0], [2, 0], [1, 'm'], [0, 'p'], [2, 'p'], [0, 'q'], [2, 'q'], [1, 'n'], [0, 4], [2, 4]],
};
const ROWS = { a: 29, b: 61, p: 35, q: 55, m: 24, n: 66 };
function numberCard(P, rank, suit) {
  for (const [c, r] of LAYOUT[rank]) {
    const y = typeof r === 'number' ? ROWY[r] : ROWS[r];
    const m = MEDIUM[suit];
    P.bits(m, COLX[c] - (m[0].length >> 1), y - (m.length >> 1), ink(suit), y > 45);
  }
}

// ---- the aces ----
function ace(P, suit) {
  if (suit === 0) return aceOfSpades(P);
  const c = ink(suit), big = 30, cx = 32, cy = 45;
  pip(P, suit, cx, cy, big, c);
  const box = [cx - big / 2, cy - big / 2 - 1, big, big + 3];
  if (suit === 1) { // a heart, lit from the upper left: a paper glint and a dark crease
    P.ell(cx - 7, cy - 6, 3, 2, PAPER, 6);
  } else if (suit === 2) { // a cut stone: facets in paper hairlines
    P.line(cx, box[1] + 3, cx - 7, cy, PAPER); P.line(cx, box[1] + 3, cx + 7, cy, PAPER);
    P.line(cx - 7, cy, cx, cy + 14, PAPER); P.line(cx + 7, cy, cx, cy + 14, PAPER);
    P.line(cx - 7, cy, cx + 7, cy, PAPER);
    P.swap(cx + 1, box[1], 12, big + 3, RED, DARK, 3);
  } else { // a club: dither on the shadow side
    P.swap(cx + 3, box[1], 16, big + 3, INK, GREY, 5);
  }
  micro(P, 'COLD DECK', Math.round(cx - microWidth('COLD DECK') / 2), 74, GREY);
}
// the signature card: a spade that is a window on the cemetery in the rain, and the maker's line
function aceOfSpades(P) {
  const cx = 32, s = 40, top = 14, h = s + 6;
  const f = SHAPE[0], x0 = cx - s / 2;
  const inside = (x, y) => f(((x - x0 + 0.5) / s) * 2 - 1, ((y - top + 0.5) / h) * 2 - 1);
  // the pip, with a paper line inside its edge, then the night inside that
  P.shape(x0, top, s, h, f, INK);
  const win = (x, y) => inside(x, y) && inside(x - 2, y) && inside(x + 2, y) && inside(x, y - 2) && inside(x, y + 2);
  const night = [];
  for (let y = top; y < top + h; y++) for (let x = x0; x < x0 + s; x++) {
    if (!inside(x, y)) continue;
    const inner = inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1);
    if (!inner) continue;
    if (!win(x, y)) P.set(x, y, PAPER); else night.push([x, y]);
  }
  const R = rng(1955);
  const sky = top + 31; // where the ground starts
  for (const [x, y] of night) {
    if (y < sky) { if ((x + y * 2) % 7 === 0 && R() < 0.8) P.set(x, y, DARK); } // rain, slanting
    else P.set(x, y, y === sky ? GREY : DARK, y === sky ? 16 : 6); // the earth
  }
  // the moon, behind the rain
  P.ell(cx + 6, top + 14, 3.2, 3.2, PAPER); P.ell(cx + 7.5, top + 13, 2.6, 2.6, INK);
  // two stones and a cross on the ground
  const stone = (x, w, hh) => { P.rect(x, sky - hh + 2, w, hh - 2, GREY); P.rect(x + 1, sky - hh + 1, w - 2, 1, GREY); P.rect(x + 1, sky - hh + 3, w - 2, 1, DARK); };
  stone(cx - 13, 6, 8); stone(cx + 7, 5, 6);
  P.rect(cx - 4, sky - 10, 1, 10, GREY); P.rect(cx - 6, sky - 8, 5, 1, GREY);
  // the spade itself, stuck in the earth: a paper handle and a grey blade
  P.line(cx + 2, sky - 12, cx + 2, sky + 1, PAPER); P.rect(cx + 1, sky - 13, 3, 1, PAPER);
  P.rect(cx + 1, sky + 1, 3, 3, GREY);
  // the maker's line
  micro(P, 'LISK & SONS', Math.round(cx - 2 - microWidth('LISK & SONS') / 2), 65, INK);
  micro(P, 'PRINTERS', Math.round(cx - 2 - microWidth('PRINTERS') / 2), 71, GREY);
}

// ---- the court ----
// each half is drawn into a 42 x 42 picture: the portrait in rows 0..35, the name in rows 36..40, a rule under it
const PW = 42, PH = 36, CX = 21;

function face(P, o = {}) {
  const { cx = CX, cy = 13, rx = 6, ry = 7, lit = -1, tone = PAPER } = o;
  P.ell(cx, cy, rx + 1, ry + 1, INK);
  P.ell(cx, cy, rx, ry, tone);
  // the hard noir shadow: the far side of the face goes dark, with a dithered seam
  for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
    if (P.get(x, y) !== tone) continue;
    const d = (x - cx) * -lit;
    if (d >= 3) P.set(x, y, INK);
    else if (d >= 1) P.set(x, y, INK, d === 1 ? 4 : 9);
  }
  if (o.eyes !== false) {
    const ey = cy + (o.eyeY ?? 0), look = o.look || 0;
    if (o.closed) { P.rect(cx - 4, ey, 3, 1, INK); P.rect(cx + 2, ey, 3, 1, GREY); }
    else {
      P.rect(cx - 4 + look, ey, 2, 1, INK); P.set(cx - 5, ey - 2, INK); P.rect(cx - 4, ey - 2, 3, 1, INK);
      P.set(cx + 3 + look, ey, lit < 0 ? PAPER : INK); // the far eye: a glint in the dark
    }
  }
  if (o.nose !== false) { P.set(cx - lit * 0, cy + 2, INK); P.set(cx + (lit < 0 ? 0 : -1), cy + 3, INK); }
  if (o.mouth !== false) P.rect(cx - 2, cy + 5, 3, 1, o.lips ?? INK);
}
function neck(P, cx = CX, lit = -1) {
  P.rect(cx - 2, 20, 5, 4, PAPER);
  P.rect(lit < 0 ? cx + 1 : cx - 2, 20, 2, 4, INK);
}
// a man's shoulders: a dark suit, a paper shirt V and a tie
function suit(P, o = {}) {
  const { w = 18, tie = INK, coat = INK } = o;
  P.poly([[CX - w, PH], [CX - w + 1, 27], [CX - 9, 23], [CX + 9, 23], [CX + w - 1, 27], [CX + w, PH]], coat);
  P.poly([[CX - 4, 23], [CX + 5, 23], [CX + 0.5, 32]], PAPER);
  if (tie !== null) P.poly([[CX - 1, 24], [CX + 2, 24], [CX + 2.5, 30], [CX + 0.5, 33], [CX - 1.5, 30]], tie);
  // lapels in grey hairlines
  P.line(CX - 5, 23, CX, PH - 1, GREY); P.line(CX + 6, 23, CX + 1, PH - 1, GREY);
}
function fedora(P, { y = 6, band = GREY, w = 13, cx = CX } = {}) {
  P.poly([[cx - 7, y + 1], [cx - 6, y - 4], [cx - 3, y - 6], [cx, y - 5], [cx + 3, y - 6], [cx + 6, y - 4], [cx + 7, y + 1]], INK);
  P.rect(cx - 7, y - 1, 15, 2, band);
  P.ell(cx + 0.5, y + 1.5, w, 2, INK);
  // the brim's shadow over the eyes
  P.rect(cx - 6, y + 3, 13, 2, INK, 6);
}
function background(P, kind) {
  if (kind === 'blinds') for (let y = 1; y < PH; y += 3) P.rect(27, y, PW - 27, 1, GREY);
  else if (kind === 'rain') for (let x = -PH; x < PW; x += 5) P.line(x, 0, x + 12, PH, SHADE);
  else if (kind === 'spot') for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const d = Math.hypot((x - CX) / 1.2, y - 14);
    if (d > 15) P.set(x, y, DARK, Math.min(16, (d - 15) * 1.2) | 0);
  }
  else if (kind === 'felt') P.rect(0, 0, PW, PH, SHADE, 5);
  else if (kind === 'files') for (let y = 2; y < PH; y += 7) { P.rect(0, y, 9, 5, SHADE); P.rect(33, y + 3, 9, 5, SHADE); }
}

const PORTRAIT = [
  [ // spades
    function moreno(P) { // J♠ Sal Moreno, night cab: a flat cap with the cab's checks, rain, stubble
      background(P, 'rain');
      neck(P); suit(P, { w: 17, tie: null });
      P.poly([[CX - 9, 23], [CX - 4, 23], [CX - 3, 29]], GREY); P.poly([[CX + 10, 23], [CX + 5, 23], [CX + 4, 29]], GREY); // collar up
      face(P, { lit: -1, cy: 14 });
      for (let x = CX - 4; x <= CX + 4; x++) for (let y = 17; y <= 20; y++) if (P.get(x, y) === PAPER) P.set(x, y, GREY, 4);
      P.poly([[CX - 8, 9], [CX - 7, 4], [CX - 1, 2], [CX + 6, 3], [CX + 8, 7], [CX + 13, 9]], INK);
      for (let x = CX - 7; x < CX + 8; x++) if (((x >> 1) + 0) % 2 === 0) P.rect(x, 6, 1, 1, PAPER); else P.rect(x, 7, 1, 1, PAPER);
      P.rect(CX - 6, 10, 12, 1, INK, 8);
    },
    function varga(P) { // Q♠ Lena Varga, piano: a bob, an earring, hands on the keys
      neck(P, CX, 1);
      P.poly([[CX - 13, PH], [CX - 11, 26], [CX - 5, 23], [CX + 6, 23], [CX + 12, 26], [CX + 14, PH]], INK);
      P.poly([[CX - 5, 23], [CX + 6, 23], [CX + 0.5, 28]], PAPER);
      P.ell(CX, 12, 9, 9, INK); P.rect(CX - 9, 12, 19, 9, INK);
      face(P, { lit: 1, cy: 14, lips: GREY });
      P.rect(CX - 7, 6, 14, 3, INK); P.poly([[CX - 7, 7], [CX + 3, 7], [CX - 6, 11]], INK); // the fringe
      P.set(CX + 8, 21, GREY); P.set(CX + 8, 22, PAPER);
      // the keys, across the bottom
      P.rect(0, 29, PW, 6, PAPER); P.rect(0, 28, PW, 1, INK);
      for (let x = 2; x < PW; x += 4) P.rect(x, 29, 1, 6, GREY);
      for (let x = 4; x < PW; x += 4) if (x % 28 !== 12) P.rect(x - 1, 29, 2, 3, INK);
      P.ell(CX - 8, 30, 3, 1.5, PAPER); P.ell(CX + 8, 30, 3, 1.5, PAPER);
      P.line(CX - 11, 30, CX - 5, 30, INK); P.line(CX + 5, 30, CX + 11, 30, INK);
    },
    function detective(P) { // K♠ the detective: blinds, the trench collar up, a cigarette's smoke
      background(P, 'blinds');
      neck(P); suit(P, { w: 19, coat: INK });
      P.poly([[CX - 10, 22], [CX - 5, 20], [CX - 3, 30], [CX - 9, 27]], DARK); P.poly([[CX + 11, 22], [CX + 6, 20], [CX + 4, 30], [CX + 10, 27]], DARK);
      face(P, { lit: -1, cy: 13 });
      fedora(P, { y: 6, band: GREY, w: 14 });
      P.rect(CX + 1, 18, 7, 1, PAPER); P.set(CX + 8, 18, GREY);
      [[30, 16], [31, 14], [30, 12], [29, 10], [30, 8], [31, 6], [32, 4], [31, 2]].forEach(([x, y]) => P.set(x, y, GREY));
    },
  ],
  [ // hearts
    function penrose(P) { // J♥ Jack Penrose, private eye: a red hatband and a press camera
      neck(P); suit(P, { w: 18, tie: RED });
      face(P, { lit: 1, cy: 13 });
      fedora(P, { y: 6, band: RED, w: 13 });
      P.rect(4, 25, 15, 10, INK); P.rect(5, 26, 13, 1, GREY);
      P.ell(11.5, 30.5, 3.5, 3.5, GREY); P.ell(11.5, 30.5, 2, 2, INK); P.set(11, 30, PAPER);
      P.ell(4, 22, 3.5, 3.5, SHADE); P.ell(4, 22, 1.5, 1.5, PAPER); P.rect(3, 25, 2, 3, GREY); // the flash
      P.ell(18, 27, 2.5, 2, PAPER); // a hand on it
    },
    function corso(P) { // Q♥ Mina Corso, files the cold cases: a bun, round glasses, red lips, the torn queen
      background(P, 'files');
      neck(P, CX, -1);
      P.poly([[CX - 13, PH], [CX - 11, 26], [CX - 5, 23], [CX + 6, 23], [CX + 12, 26], [CX + 14, PH]], INK);
      P.rect(CX - 2, 23, 5, 1, PAPER); P.set(CX, 24, PAPER); P.set(CX + 1, 24, PAPER);
      P.ell(CX, 10, 8, 6, INK); P.ell(CX + 1, 2.5, 4, 2.5, INK); // the hair and the bun
      face(P, { lit: -1, cy: 14, lips: RED });
      P.rect(CX - 7, 6, 15, 3, INK);
      for (const gx of [CX - 3, CX + 3]) { P.ell(gx, 14, 2.6, 2.6, INK); P.ell(gx, 14, 1.6, 1.6, PAPER); }
      P.set(CX - 3, 14, INK); P.set(CX + 3, 14, PAPER); P.rect(CX - 1, 14, 2, 1, INK);
      // the card in her hand, its corner torn
      P.poly([[27, 22], [36, 22], [36, 34], [27, 34]], INK); P.poly([[28, 23], [35, 23], [35, 33], [28, 33]], PAPER);
      P.poly([[33, 22], [37, 22], [37, 26]], T); P.set(33, 23, INK); P.set(34, 24, INK); P.set(35, 25, INK);
      P.bits(['.#.#.', '#####', '.###.', '..#..'], 29, 27, RED);
      P.ell(27, 30, 2.5, 2.5, PAPER); P.set(25, 30, INK);
    },
    function coyle(P) { // K♥ Lt. Ray Coyle: a police cap, a badge, a moustache, double-breasted
      neck(P); suit(P, { w: 19, tie: RED });
      for (const [x, y] of [[CX - 7, 28], [CX + 8, 28], [CX - 7, 32], [CX + 8, 32]]) P.set(x, y, GREY);
      face(P, { lit: -1, cy: 14, rx: 7 });
      P.rect(CX - 4, 18, 8, 1, INK); P.rect(CX - 3, 17, 6, 1, INK, 8);
      P.poly([[CX - 9, 2], [CX + 10, 2], [CX + 8, 8], [CX - 7, 8]], INK);
      P.rect(CX - 7, 6, 15, 2, GREY);
      P.poly([[CX - 6, 8], [CX + 7, 8], [CX + 9, 10], [CX - 8, 10]], INK); P.rect(CX - 5, 8, 4, 1, GREY);
      P.bits(['..#..', '.###.', '#####', '.###.', '.#.#.'], CX - 2, 1, RED);
      P.bits(['.#.', '###', '.#.'], 8, 27, RED); // the badge on his chest
    },
  ],
  [ // diamonds
    function kraus(P) { // J♦ Benny Kraus, informs: a newsboy cap, eyes to the side, a hand at his mouth, a red bill
      neck(P); suit(P, { w: 17, tie: GREY });
      P.poly([[CX - 9, 23], [CX - 4, 23], [CX - 3, 29]], DARK); P.poly([[CX + 10, 23], [CX + 5, 23], [CX + 4, 29]], DARK);
      face(P, { lit: -1, cy: 14, look: -1 });
      P.ell(CX, 7, 9, 3.5, INK); P.poly([[CX - 9, 8], [CX - 12, 11], [CX - 3, 10]], INK); P.rect(CX - 6, 5, 1, 2, GREY);
      P.ell(CX + 7, 19, 3, 3.5, PAPER); P.set(CX + 5, 18, INK); P.set(CX + 5, 20, INK); P.rect(CX + 9, 17, 1, 4, INK);
      P.rect(6, 28, 7, 4, RED); P.rect(7, 29, 5, 2, PAPER); P.set(9, 29, RED); P.set(9, 30, RED);
    },
    function haldane(P) { // Q♦ Vera Haldane, deals: a red eyeshade, waves, a fan of cards
      background(P, 'felt');
      neck(P, CX, 1);
      P.poly([[CX - 13, PH], [CX - 11, 26], [CX - 5, 23], [CX + 6, 23], [CX + 12, 26], [CX + 14, PH]], INK);
      P.poly([[CX - 5, 23], [CX + 6, 23], [CX + 0.5, 30]], PAPER); P.line(CX - 5, 23, CX + 0.5, 30, GREY);
      P.ell(CX - 6, 15, 4, 8, INK); P.ell(CX + 6, 15, 4, 8, INK); P.ell(CX, 9, 8, 6, INK);
      face(P, { lit: 1, cy: 14, lips: RED });
      P.poly([[CX - 9, 7], [CX + 9, 7], [CX + 7, 11], [CX - 7, 11]], RED, 9); P.rect(CX - 9, 7, 19, 1, RED);
      // the fan of cards
      const fan = [[-0.6, GREY], [-0.2, PAPER], [0.2, PAPER], [0.6, PAPER]];
      for (const [a, c] of fan) {
        const ox = 9, oy = 34, l = 11, w = 3;
        const dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx;
        const p = [[ox - px * w, oy - py * w], [ox + px * w, oy + py * w], [ox + px * w + dx * l, oy + py * w + dy * l], [ox - px * w + dx * l, oy - py * w + dy * l]];
        P.poly(p, INK); P.poly(p.map(([x, y]) => [x + (ox - x) * 0.18 + 0, y + (oy + dy * l / 2 - y) * 0.18]), c);
        P.set(ox + dx * 8, oy + dy * 8, RED);
      }
      P.ell(9, 33, 3, 2, PAPER);
    },
    function harlan(P) { // K♦ Vic Harlan, runs a book: slick hair, pinstripes, a cigar with a red ember, a stickpin
      neck(P);
      suit(P, { w: 19, tie: INK });
      for (let x = CX - 17; x <= CX + 17; x += 3) for (let y = 25; y < PH; y++) if (P.get(x, y) === INK && y % 2) P.set(x, y, DARK);
      P.set(CX, 27, RED);
      face(P, { lit: -1, cy: 13, rx: 7, ry: 7 });
      P.ell(CX, 6, 7, 2.5, INK); P.rect(CX - 7, 6, 3, 4, INK); P.line(CX - 3, 5, CX + 5, 6, GREY);
      P.rect(CX + 1, 18, 6, 2, GREY); P.rect(CX + 7, 18, 1, 2, RED);
      P.rect(CX - 1, 18, 2, 1, INK);
    },
  ],
  [ // clubs
    function horn(P) { // J♣ the horn: a pork-pie hat, eyes closed, the saxophone across him
      background(P, 'spot');
      neck(P); suit(P, { w: 17, tie: INK });
      face(P, { lit: 1, cy: 14, closed: true, mouth: false });
      P.poly([[CX - 6, 7], [CX - 5, 2], [CX + 6, 2], [CX + 7, 7]], INK); P.rect(CX - 6, 5, 14, 1, GREY);
      P.rect(CX - 10, 7, 21, 2, INK);
      // the sax: neck from the mouth, body down and to the left, the bell at the bottom
      P.line(CX - 1, 19, CX - 5, 21, GREY); P.line(CX - 5, 21, CX - 8, 23, GREY);
      P.poly([[CX - 9, 22], [CX - 6, 23], [CX - 12, PH - 2], [CX - 16, PH - 3]], GREY);
      P.poly([[CX - 9, 22], [CX - 6, 23], [CX - 12, PH - 2], [CX - 16, PH - 3]], SHADE, 6);
      P.ell(CX - 13, PH - 2, 5, 2.5, GREY); P.ell(CX - 13, PH - 2, 3, 1.2, INK);
      for (const t of [0.25, 0.45, 0.65]) P.set(CX - 9 - t * 5, 23 + t * 10, INK);
      P.ell(CX - 6, 26, 2.5, 2, PAPER); P.ell(CX - 10, 31, 2.5, 2, PAPER);
    },
    function shaw(P) { // Q♣ Nina Shaw, sings: hair over one eye, a ribbon microphone, the spotlight
      background(P, 'spot');
      neck(P, CX, 1);
      P.poly([[CX - 13, PH], [CX - 11, 26], [CX - 5, 23], [CX + 6, 23], [CX + 12, 26], [CX + 14, PH]], INK);
      P.poly([[CX - 6, 23], [CX + 7, 23], [CX + 4, 26], [CX - 3, 26]], GREY, 8); // the scarf
      P.ell(CX + 2, 12, 9, 8, INK); P.poly([[CX + 4, 8], [CX + 11, 12], [CX + 12, 26], [CX + 7, 22]], INK);
      face(P, { lit: 1, cy: 14, lips: GREY });
      P.poly([[CX - 7, 8], [CX + 9, 6], [CX + 6, 17], [CX + 2, 15]], INK); // the wave over her eye
      P.rect(CX - 7, 6, 13, 2, INK);
      // the microphone
      P.ell(7, 20, 3, 4, GREY); for (let y = 17; y < 24; y += 2) P.rect(5, y, 5, 1, INK); P.frame(4, 16, 7, 9, INK);
      P.rect(7, 25, 1, PH - 25, INK); P.ell(9.5, 28, 2.5, 2, PAPER);
    },
    function brandt(P) { // K♣ Lou Brandt, owns the Blue Lantern: bald, a white dinner jacket, a bow tie, the lantern
      P.line(5, 0, 5, 4, GREY); P.poly([[2, 5], [8, 5], [9, 12], [1, 12]], INK); P.rect(3, 7, 4, 4, SHADE); P.rect(2, 12, 7, 1, GREY);
      neck(P);
      P.poly([[CX - 19, PH], [CX - 18, 27], [CX - 9, 23], [CX + 9, 23], [CX + 18, 27], [CX + 19, PH]], INK);
      P.poly([[CX - 18, PH], [CX - 17, 28], [CX - 9, 24], [CX + 9, 24], [CX + 17, 28], [CX + 18, PH]], PAPER);
      P.poly([[CX - 4, 23], [CX + 5, 23], [CX + 0.5, 33]], PAPER);
      P.line(CX - 5, 23, CX, PH - 1, INK); P.line(CX + 6, 23, CX + 1, PH - 1, INK);
      P.swap(CX + 4, 23, 16, 12, PAPER, SHADE, 8);
      P.bits(['##.##', '#####', '##.##'], CX - 2, 23, INK);
      face(P, { lit: -1, cy: 13, rx: 8, ry: 8 });
      P.set(CX - 4, 6, PAPER); P.set(CX - 3, 6, PAPER); P.ell(CX, 6.5, 8, 1, INK, 4);
      P.rect(CX - 5, 17, 2, 1, GREY); P.rect(CX + 5, 17, 2, 1, INK);
    },
  ],
];

function courtHalf(rank, suit) {
  const P = new Pix(PW, 42, PAPER);
  PORTRAIT[suit][rank - 11](P);
  // anything drawn as T (a torn edge) comes back as paper: the half is a picture
  for (let i = 0; i < P.d.length; i++) if (P.d[i] === T) P.d[i] = PAPER;
  const name = COURT[suit][rank - 11][0];
  P.rect(0, PH, PW, 6, PAPER); P.rect(0, PH + 5, PW, 1, INK);
  micro(P, name, Math.round((PW - microWidth(name)) / 2), PH, ink(suit));
  return P;
}
function court(P, rank, suit) {
  const half = courtHalf(rank, suit);
  P.blit(half, 11, 3); P.blit(half, 11, 45, true);
  P.frame(10, 2, 44, 86, INK);
}

// ---- the queen of hearts' torn corner (FILE 008): the card itself is missing a corner ----
function tear(P) {
  const R = rng(8);
  for (let y = 0; y < 12; y++) {
    const cut = 12 - y + Math.floor(R() * 3) - 1;
    for (let x = W - Math.max(0, cut); x < W; x++) P.d[y * W + x] = T;
  }
}

// face: 'paper' (the first deck) or 'ink' (the black deck: the same card turned to the dark, a scene behind it)
export function drawCard(rank, suit, face = 'paper') {
  const P = paper();
  if (rank === 12 && suit === 1) tear(P);
  edge(P);
  if (rank === 1) ace(P, suit);
  else if (rank <= 10) numberCard(P, rank, suit);
  else court(P, rank, suit);
  index(P, rank, suit);
  return face === 'ink' ? toInk(P, rank, suit) : P;
}

// ---- the black deck ----
// Paper and ink change places (and their half tones with them); grey and blood stay. The courts keep their
// portraits lit, as if under the desk lamp, on a black card. Behind the pips of the number cards and the aces,
// the suit's scene in dark dither, held off by a one-pixel moat of black round every pip and index, so they read
// as clean on the dark as they did on paper.
const SWAP = [T, INK, PAPER, GREY, RED, SHADE, DARK];
export const SCENE_OF = ['alley', 'interrogation', 'office', 'club']; // ♠ the night, ♥ the station, ♦ the book, ♣ the Lantern
function toInk(P, rank, suit) {
  const Q = new Pix(W, H);
  const lit = rank > 10 ? (x, y) => x > 10 && x < 53 && y > 2 && y < 87 : () => false; // the portraits, kept as they are
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, c = P.d[k];
    Q.d[k] = lit(x, y) ? c : SWAP[c];
  }
  if (rank > 10) { Q.frame(10, 2, 44, 86, GREY); return Q; }
  if (rank === 1 && suit === 0) return Q; // the ace of spades is already a picture: the cemetery, now a lit window
  const S = new Pix(W, H);
  SCENES[SCENE_OF[suit]](S);
  const bare = (x, y) => Q.get(x, y) === INK;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    if (!S.get(x, y) || !bare(x, y)) continue;
    let moat = true;
    for (let j = -1; j <= 1 && moat; j++) for (let i = -1; i <= 1; i++) if (!bare(x + i, y + j)) { moat = false; break; }
    if (moat) Q.d[y * W + x] = S.get(x, y);
  }
  return Q;
}

// the scenes, after COLD CASE's six sets, drawn small on a 64 x 90 card: the shapes in half-dithered grey, the
// light and the textures in dark. Rain falls through them.
const LIT = 9; // how much of grey's dither is set: enough to see the shape, never as bright as a pip
const gl = (S, x0, y0, x1, y1) => S.line(x0, y0, x1, y1, GREY, LIT);
const gf = (S, x, y, w, h) => { gl(S, x, y, x + w - 1, y); gl(S, x, y + h - 1, x + w - 1, y + h - 1); gl(S, x, y, x, y + h - 1); gl(S, x + w - 1, y, x + w - 1, y + h - 1); };
function streaks(S, seed, n, area = () => true) {
  const R = rng(seed);
  for (let k = 0; k < n; k++) {
    const x = Math.floor(R() * W), y = Math.floor(R() * H), l = 2 + Math.floor(R() * 4);
    for (let i = 0; i < l; i++) if (area(x + (i >> 1), y + i)) S.set(x + (i >> 1), y + i, DARK);
  }
}
const SCENES = {
  // the alley: brick on the right, the street lamp's cone, a door, a wet line of street
  alley(S) {
    for (let y = 6; y < 74; y += 6) for (let x = 40; x < 62; x++) if ((x + (y % 12 ? 0 : 3)) % 7) S.set(x, y, DARK);
    for (let y = 6; y < 74; y++) S.set(39, y, DARK);
    gl(S, 14, 12, 14, 74); gl(S, 14, 11, 19, 11); S.rect(17, 12, 4, 2, GREY);
    for (let y = 15; y < 74; y++) { const w = (y - 14) * 0.42; S.rect(Math.round(19 - w), y, Math.round(2 * w), 1, DARK, 3 + Math.min(4, (74 - y) >> 3)); }
    gf(S, 28, 52, 8, 22);
    gl(S, 2, 74, W - 3, 74);
    for (let x = 4; x < W - 4; x += 3) S.set(x, 76 + (x % 4), DARK);
    streaks(S, 21, 40);
  },
  // the interrogation room from above: the lamp's circle on a tiled floor, the table, two chairs
  interrogation(S) {
    for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
      const d = Math.hypot(x - 32, y - 45);
      if ((x % 8 === 0 || y % 8 === 0) && d > 20) S.set(x, y, DARK, 9);
      if (d > 19 && d < 21) S.set(x, y, DARK);
    }
    gf(S, 20, 36, 24, 18); S.rect(21, 37, 22, 16, DARK, 3);
    gf(S, 27, 26, 10, 7); gf(S, 27, 57, 10, 7);
    gl(S, 32, 4, 32, 24);
  },
  // the office: the window's blinds, the light falling through them, the desk and its lamp
  office(S) {
    gf(S, 5, 8, 22, 34);
    for (let y = 11; y < 41; y += 3) S.rect(6, y, 20, 1, DARK);
    gl(S, 16, 9, 16, 41);
    for (let y = 11; y < 41; y += 3) S.line(27, y, 58, y + 26, DARK, 6);
    gl(S, 4, 66, W - 5, 66); S.line(8, 67, 8, 86, DARK, 8); S.line(55, 67, 55, 86, DARK, 8);
    S.poly([[44, 58], [54, 58], [51, 53], [47, 53]], GREY, LIT); gl(S, 49, 58, 49, 66);
    for (let y = 59; y < 66; y++) S.rect(49 - (y - 58), y, 2 * (y - 58) + 1, 1, DARK, 4);
    streaks(S, 11, 16, (x, y) => x > 5 && x < 26 && y > 8 && y < 41);
  },
  // the club: curtains of light, the spot on the stage, the horn player's shape, the floor
  club(S) {
    for (let x = 4; x < 22; x += 3) for (let y = 4; y < 70; y += 2 + (x % 3)) S.set(x, y, DARK);
    for (let y = 4; y < 72; y++) { const w = 3 + (y - 4) * 0.22; S.rect(Math.round(46 - w), y, Math.round(2 * w), 1, DARK, 4); }
    S.ell(46, 34, 3, 3.5, GREY, LIT); S.rect(43, 38, 7, 18, GREY, LIT); S.rect(44, 56, 2, 16, GREY, LIT); S.rect(47, 56, 2, 16, GREY, LIT);
    gl(S, 40, 44, 36, 52); S.ell(36, 53, 2, 1.5, GREY, LIT);
    gl(S, 2, 72, W - 3, 72);
    for (let x = 6; x < 30; x += 7) S.frame(x, 76, 4, 2, DARK);
  },
  // the car at 3 AM: the windscreen, the wipers' arcs, rain on the glass (the black deck's back)
  car(S) {
    S.poly([[8, 14], [56, 14], [60, 62], [4, 62]], DARK, 3);
    gl(S, 8, 14, 56, 14); gl(S, 56, 14, 60, 62); gl(S, 8, 14, 4, 62);
    gl(S, 2, 66, W - 3, 66);
    for (let a = 0; a < 1.3; a += 0.03) { S.set(18 + Math.cos(a + 1.9) * 22, 66 - Math.sin(a + 1.9) * 22, DARK); S.set(44 + Math.cos(a) * 22 - 22, 66 - Math.sin(a) * 22, DARK); }
    S.rect(26, 10, 12, 4, GREY, LIT);
    for (let a = 0; a < Math.PI; a += 0.05) S.set(32 + Math.cos(a) * 20, 88 - Math.sin(a) * 14, GREY); // the wheel
    streaks(S, 33, 50, (x, y) => y > 14 && y < 62);
  },
};

// ---- the back: rain on black, a lattice in dark dither, the mark, one torn red heart ----
// The black deck's back is the car at 3 AM instead of the lattice, the tail lights ahead in red.
export function drawBack(face = 'paper') {
  if (face === 'ink') return inkBack();
  const P = paper(INK);
  edge(P, GREY);
  P.frame(3, 3, W - 6, H - 6, PAPER);
  for (let y = 5; y < H - 5; y++) for (let x = 5; x < W - 5; x++) {
    if ((x + y) % 8 === 0 || (x - y + 800) % 8 === 0) P.set(x, y, DARK);
  }
  const R = rng(41);
  for (let n = 0; n < 46; n++) {
    const x = 5 + Math.floor(R() * (W - 12)), y = 5 + Math.floor(R() * (H - 14)), l = 2 + Math.floor(R() * 4);
    for (let k = 0; k < l; k++) P.set(x + (k >> 1), y + k, GREY);
  }
  // the mark
  P.rect(14, 29, 36, 32, INK); P.frame(14, 29, 36, 32, PAPER); P.frame(16, 31, 32, 28, GREY);
  marquee(P, 'COLD', 18, 34, PAPER);
  marquee(P, 'DECK', 18, 46, PAPER);
  P.bits(SMALL[1], 29, 60, RED); P.set(35, 60, INK); P.set(34, 60, INK); P.set(35, 61, INK);
  P.rect(14, 59, 36, 1, PAPER);
  return P;
}

function inkBack() {
  const P = paper(INK);
  edge(P, GREY);
  P.frame(3, 3, W - 6, H - 6, GREY);
  const S = new Pix(W, H);
  SCENES.car(S);
  for (let y = 5; y < H - 5; y++) for (let x = 5; x < W - 5; x++) if (S.get(x, y)) P.set(x, y, S.get(x, y));
  P.rect(22, 38, 4, 2, RED); P.rect(38, 38, 4, 2, RED); // the tail lights ahead
  P.rect(14, 46, 36, 28, INK); P.frame(14, 46, 36, 28, PAPER);
  marquee(P, 'COLD', 18, 49, PAPER);
  marquee(P, 'DECK', 18, 61, PAPER);
  return P;
}

export const allCards = (face = 'paper') => {
  const out = [];
  for (let suit = 0; suit < 4; suit++) for (let rank = 1; rank <= 13; rank++) out.push({ rank, suit, pix: drawCard(rank, suit, face) });
  return out;
};
