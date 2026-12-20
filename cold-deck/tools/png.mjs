// COLD DECK: pictures of the deck, drawn pixel for pixel in Node (no canvas): for proofs, the README and the site.
//   node cold-deck/tools/png.mjs [out.png] [scale]             the whole deck and the back
//     ONLY=12:1,1:0,back COLS=4                                 a proof of some cards
//     FACE=ink                                                  the black deck
//   node cold-deck/tools/png.mjs --table SEED MOVES [out] [scale]  a case at the table: SEED dealt, then the first
//                                                              MOVES moves of the solver's game
//   node cold-deck/tools/png.mjs --thumb [out] [scale]          two cards fanned on 120 x 120, for the site
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PAL, Pix, INK, DARK } from '../../docs/cold-deck/js/pix.js';
import { allCards, drawCard, drawBack, W, H } from '../../docs/cold-deck/js/deck.js';
import { deal, apply, rankOf, suitOf } from '../../docs/cold-deck/js/rules.js';
import { solve } from '../../docs/cold-deck/js/solve.js';

const args = process.argv.slice(2);
let pic, out, s;

if (args[0] === '--table') {
  const seed = +args[1] || 1, n = +(args[2] ?? 40);
  out = args[3] || 'cold-deck-table.png'; s = +(args[4] || 2);
  const r = solve(deal(seed, 1), { limit: 50000 });
  const st = deal(seed, 1);
  for (const m of (r.moves || []).slice(0, n)) apply(st, m);
  const G = 8, col = (i) => G + i * (W + G), tab = H + 2 * G;
  const card = (c, up) => (up ? drawCard(rankOf(c), suitOf(c)) : drawBack());
  const tallest = Math.max(...st.tableau.map((p) => p.reduce((a, x, j) => a + (j < p.length - 1 ? (x.up ? 24 : 7) : 0), 0)));
  pic = new Pix(col(7), tab + tallest + H + G, INK);
  const slot = (x, y) => { for (let i = 0; i < W; i += 2) { pic.set(x + i, y, DARK); pic.set(x + i, y + H - 1, DARK); } for (let j = 0; j < H; j += 2) { pic.set(x, y + j, DARK); pic.set(x + W - 1, y + j, DARK); } };
  [0, 1, 3, 4, 5, 6].forEach((i) => slot(col(i), G));
  for (let i = 0; i < 7; i++) slot(col(i), tab);
  if (st.stock.length) pic.blit(drawBack(), col(0), G);
  st.waste.slice(-1).forEach((c) => pic.blit(card(c, true), col(1), G));
  st.found.forEach((f, k) => { if (f.length) pic.blit(card(f.at(-1), true), col(3 + k), G); });
  st.tableau.forEach((p, i) => { let y = tab; for (const x of p) { pic.blit(card(x.c, x.up), col(i), y); y += x.up ? 24 : 7; } });
} else if (args[0] === '--thumb') {
  out = args[1] || 'cold-deck-thumb.png'; s = +(args[2] || 1);
  pic = new Pix(120, 120, INK);
  pic.blit(drawCard(1, 0), 8, 15);
  pic.blit(drawCard(12, 1), 48, 15);
} else {
  out = args[0] || 'cold-deck-sheet.png'; s = +(args[1] || 3);
  const face = process.env.FACE || 'paper', pick = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
  const cards = allCards(face).filter((c) => !pick || pick.has(`${c.rank}:${c.suit}`)).map((c) => c.pix);
  if (!pick || pick.has('back')) cards.push(drawBack(face));
  const G = 6, cols = +(process.env.COLS || 13), rows = Math.ceil(cards.length / cols);
  pic = new Pix(cols * (W + G) + G, rows * (H + G) + G, INK);
  cards.forEach((p, i) => pic.blit(p, G + (i % cols) * (W + G), G + Math.floor(i / cols) * (H + G)));
}

const rgb = PAL.map((h) => (h ? [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)) : [11, 11, 12]));
const w = pic.w * s, h = pic.h * s, raw = Buffer.alloc((w * 3 + 1) * h);
for (let y = 0; y < h; y++) {
  raw[y * (w * 3 + 1)] = 0;
  for (let x = 0; x < w; x++) raw.set(rgb[pic.d[Math.floor(y / s) * pic.w + Math.floor(x / s)]], y * (w * 3 + 1) + 1 + x * 3);
}
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(out, w, 'x', h);
