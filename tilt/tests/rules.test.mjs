// node --test tilt/tests/   The rules one at a time, hard shots at every wall, and whole games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { create, step, hands, nudge, shift, SCENES } from '../../docs/tilt/js/sim.js';
import { W, R, flippers, drawers, drinks, grave, phone, suspect, lamps } from '../../docs/tilt/js/table.js';

const run = (g, s, each) => { const all = []; for (let i = 0; i < s * 60; i++) { each?.(g, i); all.push(...step(g).splice(0)); } return all; };
const put = (g, x, y, vx, vy) => { Object.assign(g.balls[0], { x, y, vx, vy, lane: false, held: 0, over: {} }); g.launched = true; return g; };
const at = (n, seed = 5) => { const g = create(seed); g.scene = n; g.todo = [4, 8, 3, 3, 4, 1, 4][n]; return g; };
const has = (e, k) => e.some((v) => v.k === k);

test('the spring: a pull leaves the lane, a touch falls back', () => {
  const out = (p) => { const g = create(5); let gone = false; run(g, 3, (h) => { if (h.pull >= p) gone = true; h.pulling = !gone; }); return g.launched; };
  assert.ok(out(0.95)); assert.ok(out(0.4)); assert.ok(!out(0.03));
});
test('each flipper reaches the lanes on top', () => {
  for (const f of flippers) {
    let top = 999;
    for (let d = 6; d < 30; d++) { let on = false; const g = put(create(3), f.x + f.s, f.y - 11, f.s * 20, 8); run(g, 2.4, (h) => { const b = h.balls[0]; if (!b) return; if ((b.x - f.x) * f.s >= d) on = true; h.left = h.right = on; if (on) top = Math.min(top, b.y); }); }
    assert.ok(top < 45, `top ${top}`);
  }
});
test('OFFICE: four drawers, and the scene changes', () => {
  const g = at(0), all = [];
  for (const t of drawers) { put(g, t.x + t.n[0] * 14, t.y + t.n[1] * 14, -t.n[0] * 200, -t.n[1] * 200); all.push(...run(g, 0.12)); }
  assert.ok(has(all, 'found')); assert.equal(SCENES[g.scene], 'alley');
});
test('ALLEY: the lamps count', () => { const g = at(1); g.todo = 1; put(g, lamps[2].x, lamps[2].y + 24, 0, -200); assert.ok(has(run(g, 0.2), 'found')); });
test('CAR: only a lap going up counts, on both sides', () => {
  for (const x of [16.5, 177]) { const g = at(2); g.todo = 1; assert.ok(!has(run(put(g, x, 60, 0, 10), 0.6), 'found')); put(g, x, 200, 0, -330); assert.ok(has(run(g, 0.6), 'found'), `x ${x}`); }
});
test('CLUB: three drinks', () => {
  const g = at(3), all = [];
  for (const t of drinks) { put(g, t.x + t.n[0] * 14, t.y + t.n[1] * 14, -t.n[0] * 200, -t.n[1] * 200); all.push(...run(g, 0.12)); }
  assert.ok(has(all, 'found'));
});
test('STATION and CEMETERY', () => {
  const g = at(4); g.todo = 1; put(g, suspect.x + 1, suspect.y + 24, 0, -200); assert.ok(has(run(g, 0.2), 'found')); assert.equal(SCENES[g.scene], 'cemetery');
  put(g, grave.x + 12, grave.y, -120, -10); const e = run(g, 0.3); assert.ok(has(e, 'found')); assert.equal(SCENES[g.scene], 'chase');
  run(g, 4); assert.equal(g.balls.length + g.queue.length >= 2, true);
});
test('the chase: whoever is hiding there is found, and the case closes', () => {
  const g = at(6); g.hide = 'suspect'; g.moveIn = 9; g.todo = 1; put(g, suspect.x + 1, suspect.y + 24, 0, -200);
  assert.ok(has(run(g, 0.2), 'closed')); assert.equal(g.case, 2); assert.equal(g.scene, 0); assert.equal(g.lives, 4);
});
test('the phone gives something only while it rings', () => {
  const g = at(1); put(g, phone.x - 12, phone.y, 120, -10); assert.ok(has(run(g, 0.3), 'phone'));
  const h = at(1); h.ringing = false; put(h, phone.x - 12, phone.y, 120, -10); assert.ok(has(run(h, 0.3), 'dead'));
});
test('the drain, the save and the steam', () => {
  const g = create(4); g.save = 5; put(g, 96, 350, 0, 100); assert.ok(has(run(g, 1.5), 'back')); assert.equal(g.lives, 3); assert.equal(g.balls.length, 1);
  const h = create(4); h.steam = true; put(h, 14, 300, 0, 100); assert.ok(has(run(h, 0.6), 'steam')); assert.ok(h.balls[0].y < 280);
  const k = create(4); k.steam = false; put(k, 14, 300, 0, 100); run(k, 1); assert.equal(k.balls.length, 0);
});
test('the flippers still work on the second ball', () => {
  const g = create(4); put(g, 96, 350, 0, 100); g.save = 0; run(g, 4); assert.equal(g.lives, 2); assert.equal(g.balls.length, 1);
  g.left = true; run(g, 0.2); assert.ok(g.fl[0].a < 0);
});
test('four shoves tilt and the flippers die', () => { const g = put(create(4), 97, 230, 0, 0); for (let i = 0; i < 4; i++) nudge(g, 1); g.left = true; run(g, 0.2); assert.ok(g.tilted && g.fl[0].a > 0.49); });
test('the letters move with the flippers', () => { const g = create(1); g.lanes = [true, false, false]; shift(g, 1); assert.deepEqual(g.lanes, [false, true, false]); shift(g, -1); assert.deepEqual(g.lanes, [true, false, false]); });
test('1,200 hard shots stay on the table', () => {
  let out = 0; const g = create(77);
  for (let k = 0; k < 1200; k++) {
    const a = k * 2.39996, [x, y] = [[97, 160], [97, 230], [105, 35], [110, 280]][k % 4];
    if (!g.balls.length) g.balls = [create(1).balls[0]];
    g.balls.length = 1; g.queue = []; g.lives = 3; g.wait = 0; g.save = 0; g.steam = false; put(g, x, y, Math.cos(a) * 720, Math.sin(a) * 720);
    for (let i = 0; i < 50 && g.balls[0]; i++) { step(g).length = 0; const b = g.balls[0]; if (b && (b.x < 8 + R - 1 || b.x > 202 - R + 1 || b.y < 11)) out++; }
  }
  assert.equal(out, 0);
});
test('forty whole games', () => {
  const N = 40, all = [];
  for (let s = 1; s <= N; s++) {
    const g = create(s * 7919); let lost = 0, dull = 0, since = 0, had = 0, best = 0; const tot = {}, first = {};
    for (let i = 0; i < 60 * 60 * 12 && !g.over; i++) {
      hands(g, 0.6); if (g.score !== had) { had = g.score; since = i; } dull = Math.max(dull, (i - since) / 60);
      for (const e of step(g).splice(0)) { tot[e.k] = (tot[e.k] || 0) + 1; if (e.k === 'found') first[e.scene] ??= g.t; }
      best = Math.max(best, (g.case - 1) * 7 + g.scene); for (const b of g.balls) if (!(b.x > 0 && b.x < W)) lost++;
    }
    all.push({ over: g.over, min: g.t / 60, score: g.score, lost, dull, best, freed: g.freed || 0, tot });
  }
  const mid = (f) => { const l = all.map(f).sort((a, b) => a - b); return [l[0], l[N >> 1], l.at(-1)].map((v) => +v.toFixed(1)).join(' / '); };
  const tot = {}; for (const g of all) for (const k in g.tot) tot[k] = (tot[k] || 0) + g.tot[k];
  console.log(`minutes ${mid((g) => g.min)}   score ${mid((g) => g.score)}   scenes ${mid((g) => g.best)}   freed ${mid((g) => g.freed)}   silence ${mid((g) => g.dull)}`);
  console.log(Object.entries(tot).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join('  '));
  assert.ok(all.every((g) => !g.lost)); assert.ok(all.filter((g) => g.over).length >= N - 3); assert.ok(all.every((g) => g.dull < 45));
});
