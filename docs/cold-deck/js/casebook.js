// COLD DECK: the casebook, every case closed in this browser, and the line the detective files with each.
// Pure but for the storage passed in (localStorage in the page, a Map-like stub in tests).
export const KEY = 'cold-deck.casebook.v1';

export function read(store) {
  try { const b = JSON.parse(store.getItem(KEY)); if (b && Array.isArray(b.closed)) return b; } catch { /* a broken book starts again */ }
  return { closed: [] };
}

// file a closed case; returns { entry, best, first, count }: best is this case's best before this one (same draw)
export function file(store, { seed, draw, moves, ms, at = Date.now() }) {
  const b = read(store);
  const same = b.closed.filter((e) => e.seed === seed && e.draw === draw);
  const best = same.length ? same.reduce((a, e) => (e.ms < a.ms || (e.ms === a.ms && e.moves < a.moves) ? e : a)) : null;
  const entry = { seed, draw, moves, ms: Math.round(ms), at };
  b.closed.push(entry);
  if (b.closed.length > 500) b.closed.splice(0, b.closed.length - 500);
  store.setItem(KEY, JSON.stringify(b));
  return { entry, best, first: !same.length, count: b.closed.length };
}

export function stats(book) {
  const c = book.closed;
  if (!c.length) return { count: 0 };
  const fastest = c.reduce((a, e) => (e.ms < a.ms ? e : a));
  const fewest = c.reduce((a, e) => (e.moves < a.moves ? e : a));
  return { count: c.length, cases: new Set(c.map((e) => e.seed)).size, fastest, fewest };
}

// the line filed with a case: one of a dozen, chosen by the case number, so a case always ends the same way
export const LINES = [
  'The rain kept falling. The case did not.',
  'Fifty-two witnesses, and every one of them talked.',
  'Somebody stacked this deck. Somebody always does.',
  'The kings were the last to talk. Kings usually are.',
  'Lisk prints them, the city deals them, I put them away.',
  'Another night, another deck, the same four kings.',
  'The queen of hearts had a corner missing. So did the story.',
  'It came out clean. Nothing in this city comes out clean.',
  'Down at the Blue Lantern the horn was still playing.',
  'Mina Corso will want a copy of this one.',
  'I filed it under closed and turned off the lamp.',
  'By morning the street would wash it all away.',
];
export const lineFor = (seed) => LINES[(Math.imul(seed >>> 0, 2654435761) >>> 0) % LINES.length];
