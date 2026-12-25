// What a ball rolling down each flipper hits, by the place where the flipper takes it: node tilt/tools/aim.mjs
import { create, step } from '../../docs/tilt/js/sim.js';
const WANT = { drawer: 'case', drink: 'bar', lamp: 'lamp', lap: 'lap', suspect: 'man', grave: 'grave', phone: 'phone', dead: 'phone', lane: '3am' };
for (const i of [0, 1]) {
  const row = [];
  for (let d = 6; d <= 32; d += 1) {
    const g = create(3), f = g.fl[i]; g.launched = true;
    Object.assign(g.balls[0], { lane: false, x: f.x + f.s, y: f.y - 11, vx: f.s * 20, vy: 8 });
    let hit = '', on = false, top = 999;
    for (let k = 0; k < 170 && !hit; k++) {
      const b = g.balls[0]; if (!b) break;
      if ((b.x - f.x) * f.s >= d) on = true;
      g.left = on && !i; g.right = on && !!i; if (on) top = Math.min(top, b.y);
      for (const e of step(g).splice(0)) if (on && WANT[e.k]) hit ||= WANT[e.k] + (e.k === 'lap' ? 'LR'[e.i] : e.i ?? '');
    }
    row.push(hit || `(${top | 0})`);
  }
  console.log(i ? 'right' : 'left ', row.join(' '));
}
