// Where the balls are lost, and how far the hands get: node tilt/tools/drains.mjs [games]
import { create, step, hands } from '../../docs/tilt/js/sim.js';
const N = +process.argv[2] || 60;
for (const skill of [0.5, 0.7, 0.9, 1]) {
  const at = { left: 0, middle: 0, right: 0 }, min = [], far = [], score = []; let cause = {};
  for (let s = 1; s <= N; s++) {
    const g = create(s * 7919); let last = '';
    for (let i = 0; i < 60 * 60 * 20 && !g.over; i++) { hands(g, skill); for (const e of step(g).splice(0)) { if (e.k === 'drain' || e.k === 'back') { at[e.x < 40 ? 'left' : e.x > 152 ? 'right' : 'middle']++; cause[last] = (cause[last] || 0) + 1; last = ''; } else if (!['turn', 'knock', 'points', 'nudge'].includes(e.k)) last = e.k; } }
    min.push(g.t / 60); far.push((g.case - 1) * 7 + g.scene); score.push(g.score);
  }
  const m = (l) => l.sort((a, b) => a - b)[N >> 1];
  console.log(skill, JSON.stringify(at), 'minutes', m(min).toFixed(1), 'scenes', m(far), 'max', far.at(-1), 'score', m(score), JSON.stringify(cause));
}
