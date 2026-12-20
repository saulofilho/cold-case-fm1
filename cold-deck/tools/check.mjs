// COLD DECK: the golden check. Draws every card of both decks (paper and ink) twice in Node and checks them, then
// compares each card's pixels with cold-deck/tools/golden.txt. On the black deck it also measures the contrast of
// both suit colours on the face, and that no pip or index touches the scene behind it.
//   node cold-deck/tools/check.mjs           check
//   node cold-deck/tools/check.mjs --update  rewrite golden.txt after a deliberate change (commit it with the change)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PAL, RED, INK, PAPER, GREY, DARK, SHADE, T } from '../../docs/cold-deck/js/pix.js';
import { drawCard, drawBack, isRed, RANKS, SUITS, W, H } from '../../docs/cold-deck/js/deck.js';

const GOLD = join(dirname(fileURLToPath(import.meta.url)), 'golden.txt');
const fails = [];
const must = (ok, msg) => { if (!ok) fails.push(msg); };
const lines = [];
const seen = new Map();
// contrast as WCAG measures it: 3:1 is the floor for graphics that must be told apart
const lum = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255)
  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(PAL[a]), lum(PAL[b])].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const contrast = { 'red on ink': ratio(RED, INK), 'paper on ink': ratio(PAPER, INK), 'red on paper': ratio(RED, PAPER), 'paper against red': ratio(PAPER, RED) };
must(contrast['red on ink'] >= 3, `red on the black face: ${contrast['red on ink'].toFixed(2)}:1, under 3:1`);
must(contrast['paper on ink'] >= 7, `paper on the black face: ${contrast['paper on ink'].toFixed(2)}:1`);
must(contrast['paper against red'] >= 3, `the two suit colours on the black face are too close: ${contrast['paper against red'].toFixed(2)}:1`);

for (const face of ['paper', 'ink']) for (let suit = 0; suit < 4; suit++) for (let rank = 1; rank <= 13; rank++) {
  const ink = face === 'ink';
  const name = `${ink ? 'ink:' : ''}${RANKS[rank]}${'SHDC'[suit]}`, a = drawCard(rank, suit, face), b = drawCard(rank, suit, face);
  must(a.w === W && a.h === H, `${name}: ${a.w} x ${a.h}`);
  must(a.hash() === b.hash(), `${name}: two draws differ`);
  const n = (c) => a.d.reduce((k, x) => k + (x === c), 0);
  if (isRed(suit)) must(n(RED) > 20, `${name}: a red suit with almost no red`);
  else must(n(RED) === 0, `${name}: a black suit with red in it`);
  const [fg, bg] = ink ? [PAPER, INK] : [INK, PAPER];
  must(n(fg) + n(RED) > 60, `${name}: nearly blank`);
  if (!ink || rank <= 10) must(n(bg) > W * H * 0.3, `${name}: too little ${ink ? 'black' : 'paper'} face`);
  if (ink && rank <= 10 && !(rank === 1 && suit === 0)) {
    // the moat: the scene is what differs from the paper card turned over; no scene pixel may touch a pip or index
    const SWAP = [T, INK, PAPER, GREY, RED, SHADE, DARK], bare = drawCard(rank, suit);
    let touch = 0, scene = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const k = y * W + x; if (a.d[k] === SWAP[bare.d[k]]) continue;
      scene++;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = a.d[k + j * W + i]; if (o === PAPER || o === RED) touch++; }
    }
    must(touch === 0, `${name}: the scene touches a pip or an index at ${touch} pixels`);
    must(scene > 150, `${name}: no scene behind the pips (${scene} pixels)`);
  }
  must(a.d[0] === T && a.d[W - 1] === T, `${name}: the corners are not rounded`);
  if (seen.has(a.hash())) fails.push(`${name}: the same pixels as ${seen.get(a.hash())}`);
  seen.set(a.hash(), name);
  lines.push(`${name.padEnd(3)} ${a.hash()}`);
}
for (const face of ['paper', 'ink']) {
  const back = drawBack(face), name = face === 'ink' ? 'ink:back' : 'back';
  must(back.hash() === drawBack(face).hash(), `${name}: two draws differ`);
  if (seen.has(back.hash())) fails.push(`${name}: the same pixels as ${seen.get(back.hash())}`);
  seen.set(back.hash(), name);
  lines.push(`${name} ${back.hash()}`);
}
let total = 0x811c9dc5;
for (const ch of lines.join('\n')) { total ^= ch.charCodeAt(0); total = Math.imul(total, 0x01000193); }
lines.push(`total ${(total >>> 0).toString(16).padStart(8, '0')}`);
const text = lines.join('\n') + '\n';

if (process.argv.includes('--update')) { writeFileSync(GOLD, text); console.log('golden.txt written,', lines.at(-1)); }
else if (!existsSync(GOLD)) fails.push('no golden.txt yet: run with --update');
else {
  const old = new Map(readFileSync(GOLD, 'utf8').trim().split('\n').map((l) => l.split(/\s+/)));
  for (const l of lines) { const [k, v] = l.split(/\s+/); if (old.get(k) !== v) fails.push(`${k}: differs from golden.txt (${old.get(k)} → ${v})`); }
}
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
console.log(`two decks, 52 cards and a back each: all checks pass, ${lines.at(-1)}`);
console.log(Object.entries(contrast).map(([k, v]) => `${k} ${v.toFixed(2)}:1`).join(' · '));
