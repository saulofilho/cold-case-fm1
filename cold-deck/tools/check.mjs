// COLD DECK: the golden check. Draws every card twice in Node and checks the deck, then compares each card's
// pixels with cold-deck/tools/golden.txt.
//   node cold-deck/tools/check.mjs           check
//   node cold-deck/tools/check.mjs --update  rewrite golden.txt after a deliberate change (commit it with the change)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { RED, INK, PAPER, T } from '../../docs/cold-deck/js/pix.js';
import { drawCard, drawBack, isRed, RANKS, SUITS, W, H } from '../../docs/cold-deck/js/deck.js';

const GOLD = join(dirname(fileURLToPath(import.meta.url)), 'golden.txt');
const fails = [];
const must = (ok, msg) => { if (!ok) fails.push(msg); };
const lines = [];
const seen = new Map();
for (let suit = 0; suit < 4; suit++) for (let rank = 1; rank <= 13; rank++) {
  const name = `${RANKS[rank]}${'SHDC'[suit]}`, a = drawCard(rank, suit), b = drawCard(rank, suit);
  must(a.w === W && a.h === H, `${name}: ${a.w} x ${a.h}`);
  must(a.hash() === b.hash(), `${name}: two draws differ`);
  const n = (c) => a.d.reduce((k, x) => k + (x === c), 0);
  if (isRed(suit)) must(n(RED) > 20, `${name}: a red suit with almost no red`);
  else must(n(RED) === 0, `${name}: a black suit with red in it`);
  must(n(INK) + n(RED) > 60, `${name}: nearly blank`);
  must(n(PAPER) > W * H * 0.3, `${name}: too little paper`);
  must(a.d[0] === T && a.d[W - 1] === T, `${name}: the corners are not rounded`);
  if (seen.has(a.hash())) fails.push(`${name}: the same pixels as ${seen.get(a.hash())}`);
  seen.set(a.hash(), name);
  lines.push(`${name.padEnd(3)} ${a.hash()}`);
}
const back = drawBack();
must(back.hash() === drawBack().hash(), 'the back: two draws differ');
lines.push(`back ${back.hash()}`);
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
console.log(`52 cards and the back: all checks pass, ${lines.at(-1)}`);
