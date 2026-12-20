// COLD DECK: tests of the casebook.   node --test cold-deck/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { file, read, stats, lineFor, LINES } from '../../docs/cold-deck/js/casebook.js';

const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test('filing: the first time, then the best before tonight, by case and draw', () => {
  const s = store();
  const a = file(s, { seed: 412, draw: 1, moves: 120, ms: 300000, at: 1 });
  assert.equal(a.first, true); assert.equal(a.best, null); assert.equal(a.count, 1);
  const b = file(s, { seed: 412, draw: 1, moves: 99, ms: 200000, at: 2 });
  assert.equal(b.first, false); assert.equal(b.best.ms, 300000);
  const c = file(s, { seed: 412, draw: 3, moves: 90, ms: 100000, at: 3 });
  assert.equal(c.first, true, 'draw 3 is another case file');
  const d = file(s, { seed: 412, draw: 1, moves: 150, ms: 400000, at: 4 });
  assert.equal(d.best.ms, 200000, 'the best is the fastest so far');
  const st = stats(read(s));
  assert.equal(st.count, 4); assert.equal(st.cases, 1);
  assert.equal(st.fastest.ms, 100000); assert.equal(st.fewest.moves, 90);
});

test('a broken book starts again', () => {
  const s = store(); s.setItem('cold-deck.casebook.v1', '{nope');
  assert.deepEqual(read(s), { closed: [] });
  assert.deepEqual(stats(read(s)), { count: 0 });
});

test('the line filed with a case is always the same, and every line is used', () => {
  assert.equal(lineFor(412), lineFor(412));
  const seen = new Set(); for (let n = 1; n <= 500; n++) seen.add(lineFor(n));
  assert.equal(seen.size, LINES.length);
});
