// COLD DECK: the whole deck as one PNG, drawn pixel for pixel in Node (no canvas): for proofs and the README.
//   node cold-deck/tools/png.mjs [out.png] [scale]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PAL, Pix } from '../../docs/cold-deck/js/pix.js';
import { allCards, drawBack, W, H } from '../../docs/cold-deck/js/deck.js';

const out = process.argv[2] || 'cold-deck-sheet.png', s = +(process.argv[3] || 3);
const pick = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;   // ONLY=rank:suit,... for a proof of some cards
const cards = allCards().filter((c) => !pick || pick.has(`${c.rank}:${c.suit}`)).map((c) => c.pix);
if (!pick || pick.has("back")) cards.push(drawBack());
const G = 6, cols = +(process.env.COLS || 13), rows = Math.ceil(cards.length / cols);
const sheet = new Pix(cols * (W + G) + G, rows * (H + G) + G, 2);
cards.forEach((p, i) => sheet.blit(p, G + (i % cols) * (W + G), G + Math.floor(i / cols) * (H + G)));

const rgb = PAL.map((h) => (h ? [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)) : [11, 11, 12]));
const w = sheet.w * s, h = sheet.h * s, raw = Buffer.alloc((w * 3 + 1) * h);
for (let y = 0; y < h; y++) {
  raw[y * (w * 3 + 1)] = 0;
  for (let x = 0; x < w; x++) {
    const c = rgb[sheet.d[Math.floor(y / s) * sheet.w + Math.floor(x / s)]];
    raw.set(c, y * (w * 3 + 1) + 1 + x * 3);
  }
}
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log(out, w, 'x', h);
