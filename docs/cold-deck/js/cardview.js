// COLD DECK: a card on the page: both faces as canvases, turned over in 3D (or swapped, under reduced motion).
import { toCanvas } from './pix.js';
import { drawCard, drawBack, W, H, RANKS, SUITS, COURT } from './deck.js';

// which deck: 'paper' (the first) or 'ink' (the black deck, with the scenes)
let face = 'paper';
const cache = new Map();
let backPix = null;
export const getFace = () => face;
export function setFace(f) {
  f = f === 'ink' ? 'ink' : 'paper';
  if (f !== face) { face = f; cache.clear(); backPix = null; }
}
const front = (rank, suit) => {
  const k = rank * 4 + suit;
  if (!cache.has(k)) cache.set(k, drawCard(rank, suit, face));
  return cache.get(k);
};

export const cardName = (rank, suit) => {
  const r = { 1: 'ace', 11: 'jack', 12: 'queen', 13: 'king' }[rank] || RANKS[rank];
  const who = rank > 10 ? `, ${COURT[suit][rank - 11][1]}` : '';
  return `${r} of ${SUITS[suit]}${who}`;
};

// a .card element `scale` CSS pixels per card pixel; the canvases are drawn at the device's pixel ratio
export function cardEl(rank, suit, scale, { down = false } = {}) {
  const el = document.createElement('div'), inner = document.createElement('div');
  const s = Math.max(1, Math.round(scale * (window.devicePixelRatio || 1)));
  backPix ||= drawBack(face);
  el.className = 'card' + (down ? ' down' : '') + (face === 'ink' ? ' ink' : '');
  el.style.width = `${W * scale}px`; el.style.height = `${H * scale}px`;
  inner.className = 'inner';
  const f = toCanvas(front(rank, suit), s), b = toCanvas(backPix, s);
  f.className = 'front'; b.className = 'back';
  inner.append(f, b);
  el.append(inner);
  el.dataset.rank = rank; el.dataset.suit = suit;
  return el;
}
