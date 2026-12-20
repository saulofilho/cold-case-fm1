// COLD DECK: tests of the rules core.   node --test cold-deck/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  deal, shuffled, apply, undo, legal, moves, bestMove, autoMove, safe, won, replay, clone, card, rankOf, suitOf, redOf,
} from '../../docs/cold-deck/js/rules.js';
import { solve } from '../../docs/cold-deck/js/solve.js';

const S = 0, H = 1, D = 2, C = 3;
// an empty table to build test positions on
const blank = (draw = 1) => ({ seed: 0, draw, tableau: [[], [], [], [], [], [], []], stock: [], waste: [], found: [[], [], [], []] });
const up = (...cs) => cs.map((c) => ({ c, up: true }));
const down = (...cs) => cs.map((c) => ({ c, up: false }));
const all = (s) => [...s.tableau.flat().map((x) => x.c), ...s.stock, ...s.waste, ...s.found.flat()];

test('cards: rank, suit, colour', () => {
  assert.equal(rankOf(card(1, S)), 1);
  assert.equal(rankOf(card(13, C)), 13);
  assert.equal(suitOf(card(7, D)), D);
  assert.deepEqual([S, H, D, C].map((s) => redOf(card(5, s))), [false, true, true, false]);
});

test('the deal is the case number: the same seed deals the same cards, others do not', () => {
  assert.deepEqual(deal(412), deal(412));
  assert.deepEqual(shuffled(1955), shuffled(1955));
  assert.notDeepEqual(shuffled(412), shuffled(413));
  // pinned, so a change to the shuffle (which would change every case number) fails here
  assert.deepEqual(shuffled(1).slice(0, 8), PINNED);
});
const PINNED = [24, 44, 23, 10, 43, 31, 50, 41]; // the first eight cards of case 1
test('the deal: 28 on the table in 7 piles, the top of each face up, 24 in the stock, every card once', () => {
  for (const seed of [1, 2, 99, 412, 2 ** 32 - 1]) {
    const s = deal(seed);
    assert.deepEqual(s.tableau.map((p) => p.length), [1, 2, 3, 4, 5, 6, 7]);
    for (const p of s.tableau) p.forEach((x, i) => assert.equal(x.up, i === p.length - 1));
    assert.equal(s.stock.length, 24);
    assert.equal(s.waste.length, 0);
    assert.deepEqual([...all(s)].sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i));
  }
});

test('tableau: alternate colours, one rank down; only a king on an empty pile', () => {
  const s = blank();
  s.tableau[0] = up(card(8, S));
  s.tableau[1] = up(card(7, H));
  s.tableau[2] = up(card(7, C));
  s.tableau[3] = up(card(6, D));
  s.tableau[4] = up(card(13, H));
  s.tableau[5] = up(card(12, D));
  assert.ok(legal(s, { t: 'move', from: ['t', 1], to: ['t', 0], n: 1 }), 'red 7 on black 8');
  assert.ok(!legal(s, { t: 'move', from: ['t', 2], to: ['t', 0], n: 1 }), 'black 7 on black 8');
  assert.ok(!legal(s, { t: 'move', from: ['t', 3], to: ['t', 0], n: 1 }), 'a 6 on an 8');
  assert.ok(legal(s, { t: 'move', from: ['t', 3], to: ['t', 2], n: 1 }), 'red 6 on black 7');
  assert.ok(!legal(s, { t: 'move', from: ['t', 3], to: ['t', 6], n: 1 }), 'a 6 on an empty pile');
  assert.ok(legal(s, { t: 'move', from: ['t', 4], to: ['t', 6], n: 1 }), 'a king on an empty pile');
  assert.ok(!legal(s, { t: 'move', from: ['t', 5], to: ['t', 4], n: 1 }), 'red queen on red king');
  assert.ok(!legal(s, { t: 'move', from: ['t', 0], to: ['t', 0], n: 1 }), 'onto itself');
});

test('runs: a run moves whole; a face-down card or a broken run cannot be lifted', () => {
  const s = blank();
  s.tableau[0] = [...down(card(2, C)), ...up(card(9, S), card(8, H), card(7, C))];
  s.tableau[1] = up(card(10, D));
  s.tableau[2] = up(card(9, D));
  s.tableau[3] = up(card(5, S), card(9, C)); // face up, but not a run
  s.tableau[4] = up(card(9, C));
  s.tableau[5] = up(card(6, H));
  assert.ok(legal(s, { t: 'move', from: ['t', 0], to: ['t', 1], n: 3 }), '9♠ 8♥ 7♣ on 10♦');
  assert.ok(!legal(s, { t: 'move', from: ['t', 0], to: ['t', 1], n: 4 }), 'the face-down card');
  assert.ok(legal(s, { t: 'move', from: ['t', 0], to: ['t', 4], n: 2 }), 'part of a run: 8♥ 7♣ on 9♣');
  assert.ok(!legal(s, { t: 'move', from: ['t', 0], to: ['t', 2], n: 2 }), '8♥ on 9♦: red on red');
  assert.ok(!legal(s, { t: 'move', from: ['t', 3], to: ['t', 1], n: 2 }), '5♠ 9♣ is no run');
});

test('foundations: by suit, from the ace up, one card at a time', () => {
  const s = blank();
  s.tableau[0] = up(card(2, H));
  s.tableau[1] = up(card(1, H));
  s.waste = [card(1, S)];
  assert.ok(!legal(s, { t: 'move', from: ['t', 0], to: ['f', H], n: 1 }), 'a two before the ace');
  assert.ok(!legal(s, { t: 'move', from: ['t', 1], to: ['f', S], n: 1 }), 'the wrong suit');
  apply(s, { t: 'move', from: ['t', 1], to: ['f', H], n: 1 });
  assert.ok(legal(s, { t: 'move', from: ['t', 0], to: ['f', H], n: 1 }));
  assert.ok(legal(s, { t: 'move', from: ['w'], to: ['f', S], n: 1 }));
  s.found[C] = [card(1, C)];
  assert.ok(legal(s, { t: 'move', from: ['f', C], to: ['t', 1], n: 1 }) === false, 'an ace cannot come down to an empty pile');
});

test('draw-1 and draw-3, and turning the waste back over', () => {
  for (const draw of [1, 3]) {
    const s = deal(7, draw), before = clone(s), recs = [];
    let draws = 0;
    while (s.stock.length) { recs.push(apply(s, { t: 'draw' })); draws++; }
    assert.equal(draws, Math.ceil(24 / draw));
    assert.equal(s.waste.length, 24);
    assert.equal(s.waste.at(-1), before.stock[before.stock.length - 1 - 23], 'the last card drawn is on top');
    recs.push(apply(s, { t: 'draw' }));
    assert.deepEqual(s.stock, before.stock, 'turned back over, the stock is as it was dealt');
    assert.deepEqual(s.waste, []);
    for (let i = recs.length - 1; i >= 0; i--) undo(s, recs[i]);
    assert.deepEqual(s, before);
  }
  const e = blank();
  assert.ok(!legal(e, { t: 'draw' }), 'nothing to draw');
});

test('a move uncovers and turns the card under it; undo turns it back down', () => {
  const s = blank();
  s.tableau[0] = [...down(card(4, C)), ...up(card(5, H))];
  s.tableau[1] = up(card(6, S));
  const before = clone(s);
  const rec = apply(s, { t: 'move', from: ['t', 0], to: ['t', 1], n: 1 });
  assert.equal(rec.flipped, true);
  assert.deepEqual(s.tableau[0], up(card(4, C)));
  undo(s, rec);
  assert.deepEqual(s, before);
  assert.throws(() => apply(s, { t: 'move', from: ['t', 1], to: ['t', 0], n: 1 }), /illegal/);
});

test('every legal move undoes exactly, over whole random games', () => {
  for (const seed of [3, 21, 412]) {
    const s = deal(seed, seed % 2 ? 3 : 1), recs = [], snaps = [];
    let r = seed;
    for (let k = 0; k < 300; k++) {
      const ms = moves(s);
      if (!ms.length) break;
      r = (Math.imul(r, 1103515245) + 12345) >>> 0;
      snaps.push(clone(s));
      recs.push(apply(s, ms[r % ms.length]));
      assert.deepEqual([...all(s)].sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i));
    }
    while (recs.length) { undo(s, recs.pop()); assert.deepEqual(s, snaps.pop()); }
    assert.deepEqual(s, deal(seed, seed % 2 ? 3 : 1));
  }
});

test('bestMove: the foundation first, then a pile with cards, then an empty one; never a bare king sideways', () => {
  const s = blank();
  s.found[H] = [card(1, H)];
  s.tableau[0] = up(card(2, H));
  s.tableau[1] = up(card(3, S));
  s.tableau[2] = up(card(13, D));
  s.tableau[3] = [...down(card(5, C)), ...up(card(13, S))];
  assert.deepEqual(bestMove(s, ['t', 0]).to, ['f', H]);
  s.found[H] = [];
  assert.deepEqual(bestMove(s, ['t', 0]).to, ['t', 1]);
  assert.equal(bestMove(s, ['t', 2]), null, 'a king alone at the bottom stays');
  assert.deepEqual(bestMove(s, ['t', 3]).to, ['t', 4], 'a king over a hidden card goes to an empty pile');
});

test('safe: aces and twos always; higher only once the other colour has the rank below', () => {
  const s = blank();
  s.found[S] = [card(1, S), card(2, S)];
  s.found[H] = [card(1, H), card(2, H)];
  assert.ok(safe(s, card(1, D)) && safe(s, card(3, S)) === false);
  s.found[D] = [card(1, D), card(2, D)];
  assert.ok(safe(s, card(3, S)), 'both reds hold a 2');
  assert.ok(!safe(s, card(3, H)), 'the clubs are still empty');
  s.tableau[0] = up(card(3, S));
  assert.deepEqual(autoMove(s), { t: 'move', from: ['t', 0], to: ['f', S], n: 1 });
});

test('won', () => {
  const s = blank();
  for (let f = 0; f < 4; f++) s.found[f] = Array.from({ length: 13 }, (_, r) => card(r + 1, f));
  assert.ok(won(s));
  s.found[2].pop();
  assert.ok(!won(s));
});

// known cases: the solver finds a game, and the game plays back move by move, every move legal, to a win
for (const [seed, draw] of [[1, 1], [6, 1], [1, 3], [6, 3]]) {
  test(`case ${seed}, draw ${draw}, can be solved and played back`, () => {
    const r = solve(deal(seed, draw), { limit: 50000 });
    assert.ok(r.solved, `no solution in ${r.nodes} tables`);
    const s = deal(seed, draw);
    for (const m of r.moves) { assert.ok(legal(s, m), JSON.stringify(m)); apply(s, m); }
    assert.ok(won(s));
    assert.ok(won(replay(seed, draw, r.moves)));
  });
}
