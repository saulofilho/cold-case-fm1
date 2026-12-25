// TILT: the picture. Three inks and nothing else: ink, paper and blood; red is only ever what the scene wants.
// The city is dark: a texture that shows where light falls on it (the ball, the lamps, the lightning), dithered.
// The scene beside the table is drawn by THE FILES' engine (globals from the classic scripts in index.html).
import { Pix, PAPER, INK, RED, toCanvas } from '../../cold-deck/js/pix.js';
import { MARQUEE } from '../../cold-deck/js/glyphs.js';
import { W, H as TH, R, lamps, lanes, suspect, grave, phone, spinner, drawers, drinks, slings, steam, start } from './table.js';
import { scene } from './sim.js';
import { paint } from './paint.js';
/* global F, B, E, S, drawPanel, STILL */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const RGB = { ink: [11, 11, 12], paper: [236, 230, 214], blood: [211, 18, 28] };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// what each scene says and wants (the lines answer the captions of COLD CASE's scenes)
export const NIGHT = {
  office: { n: 'SCENE 1 · OFFICE', line: 'SHE CAME IN WITH THE RAIN.', task: 'OPEN THE FOUR FILES', set: 'office', props: ['ember'], red: 'ember', rain: 0.4 },
  alley: { n: 'SCENE 2 · ALLEY', line: 'THE ALLEY KNEW MY NAME.', task: 'SHAKE THE STREET LAMPS', set: 'alley', props: ['umbrella'], red: 'umbrella', rain: 0.8 },
  car: { n: 'SCENE 3 · CAR', line: '3 AM. NOBODY CAME OUT.', task: 'TAIL HIM UP THE STREETS', set: 'car', props: ['siren'], red: 'siren', rain: 0.7 },
  club: { n: 'SCENE 4 · CLUB', line: 'THE HORN TOLD THE TRUTH.', task: 'THREE DRINKS AT THE BAR', set: 'club', props: ['sign'], red: 'sign', rain: 0.25 },
  station: { n: 'SCENE 5 · INTERROGATION', line: "THE LAMP TALKED. HE DIDN'T.", task: 'MAKE HIM TALK', set: 'station', props: ['folder'], red: 'folder', rain: 0.2 },
  cemetery: { n: 'SCENE 6 · CEMETERY', line: 'SOMEBODY ELSE WAS IN IT.', task: 'LOOK IN THE GRAVE', set: 'cemetery', props: ['rose'], red: 'rose', rain: 0.6 },
};
export const WHERE = {
  drawers: ['office', 'HE IS IN THE RECORDS OFFICE'], lamps: ['alley', 'HE IS UNDER THE LAMPS'], left: ['car', 'HE WENT UP THE LEFT STREET'],
  right: ['car', 'HE WENT UP THE RIGHT STREET'], drinks: ['club', 'HE IS AT THE BAR'], suspect: ['station', 'HE IS BACK IN THE CHAIR'], grave: ['cemetery', 'HE IS IN THE GRAVE'],
};
const WANTS = { office: ['drawers'], alley: ['lamps'], car: ['left', 'right'], club: ['drinks'], station: ['suspect'], cemetery: ['grave'] };
export const wanted = (g, place) => (scene(g) === 'chase' ? g.hide === place : WANTS[scene(g)].includes(place));

export function text(p, s, x, y, c, align = 0) { // THE FILES' 3 x 5 letters
  s = String(s).toUpperCase(); x = Math.round(x - (s.length * 4 - 1) * align); y = Math.round(y);
  for (const ch of s) { const f = F[ch] || F[' ']; for (let i = 0; i < 15; i++) if (f[i] === '1') p.set(x + i % 3, y + (i / 3 | 0), c); x += 4; }
}
export function caption(p, s, x, y, align = 0, back = PAPER, fore = INK) {
  s = String(s); const w = s.length * 4 + 3; x = Math.round(x - w * align); y = Math.round(y);
  p.rect(x - 1, y - 1, w + 2, 11, INK); p.rect(x, y, w, 9, back); text(p, s, x + 2, y + 2, fore);
}
function big(p, s, x, y, k, c, align = 0) { // MARQUEE, the title letters
  s = String(s).toUpperCase(); x = Math.round(x - (s.length * 7 - 1 - 2 * (s.split(',').length - 1)) * k * align);
  for (const ch of s) { const m = MARQUEE[ch] || MARQUEE[' ']; m.forEach((v, j) => { for (let i = 0; i < 6; i++) if (v & (32 >> i)) p.rect(x + i * k, y + j * k, k, k, c); }); x += (ch === ',' ? 5 : 7) * k; }
}

export function makeView(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false }), base = paint(F), p = new Pix(W, TH), light = new Float32Array(W * TH);
  let out = null, img = null, wide = true, scale = 1;
  const v = { shake: 0, flash: 0, bits: [], pops: [], says: null, wipers: 0, beat: 0, trail: new Map(), t: 0 };
  const drops = Array.from({ length: 110 }, () => ({ x: Math.random() * 260, y: Math.random() * TH, l: 4 + Math.random() * 6, s: 260 + Math.random() * 170, k: Math.random() }));
  const puffs = [];

  v.size = (cssW, cssH, dpr) => {
    wide = cssW / cssH > 0.95;
    const w = wide ? W + 140 : W, h = wide ? TH : TH + 66;
    scale = Math.max(1, Math.floor(Math.min(cssW * dpr / w, cssH * dpr / h)));
    out = new Pix(w, h, INK); canvas.width = w * scale; canvas.height = h * scale;
    canvas.style.width = `${w * scale / dpr}px`; canvas.style.height = `${h * scale / dpr}px`;
    img = ctx.createImageData(w * scale, h * scale); v.wide = wide; v.w = w; v.h = h; v.scale = scale / dpr;
  };
  v.say = (s, time = 2.6, red = false) => { v.says = { s: String(s).toUpperCase(), t: time, red }; };
  v.pop = (s, x, y) => { v.pops.push({ s: String(s), x, y, t: 0.9 }); if (v.pops.length > 6) v.pops.shift(); };
  v.burst = (x, y, n, s = 80, c = PAPER) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, k = s * (0.3 + Math.random()); v.bits.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - s * 0.3, t: 0.25 + Math.random() * 0.4, c }); } };
  v.clear = () => { v.bits.length = v.pops.length = 0; v.says = null; };

  function glow(x, y, r, k) {
    for (let j = Math.max(0, y - r | 0); j < Math.min(TH, y + r); j++) for (let i = Math.max(0, x - r | 0); i < Math.min(W, x + r); i++) {
      const d = Math.hypot(i - x, j - y) / r; if (d < 1) light[j * W + i] += k * (1 - d) * (1 - d * 0.4);
    }
  }
  const inCone = (x, y, l) => y > l.y && y < l.y + 90 && Math.abs(x - l.x) < 6 + (y - l.y) * 0.34;

  function table(g, dt) {
    const { ink, tex, cut } = base, beat = v.beat, red = (k) => wanted(g, k);
    // ---- the light of this frame
    light.fill(0.27 + v.flash * 0.9);
    lamps.forEach((l, i) => { glow(l.x, l.y, 40, 0.32 + 0.9 * g.lamp[i]); for (let y = l.y | 0; y < l.y + 90; y++) for (let x = l.x - 40; x < l.x + 40; x++) if (inCone(x, y, l)) light[y * W + x] += (0.07 + 0.35 * g.lamp[i]) * (1 - (y - l.y) / 90); });
    const sway = Math.sin(beat * Math.PI) * 9; glow(suspect.x + sway, suspect.y, 30, red('suspect') ? 1.05 : 0.45);
    for (const b of g.balls) glow(b.x, b.y, 44, 0.95);
    if (red('drawers')) glow(46, 170, 40, 0.4); if (red('drinks')) glow(146, 170, 40, 0.4); if (red('grave')) glow(grave.x, grave.y, 30, 0.5);
    if (g.ringing) glow(phone.x, phone.y - 8, 26, 0.35 + 0.2 * Math.sin(v.t * 30));
    for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < W; x++, i++) {
      const k = ink.d[i]; if (k) { p.d[i] = k; continue; }
      const l = light[i], d = BAY[(y & 3) << 2 | x & 3]; p.d[i] = l + (d - 0.5) * 0.14 > cut[i] || (tex[i] && tex[i] * l > d) ? PAPER : INK;
    }
    // ---- the rain, at 72 degrees; whole drops go missing where it is dark, never half a streak
    const heavy = S.rain * drops.length;
    drops.forEach((d, i) => {
      if (!STILL && dt) { d.y += d.s * dt; d.x -= d.s * dt * 0.32; if (d.y > TH + 6) { d.y = -8; d.x = Math.random() * 300; } }
      const i0 = clamp(d.y | 0, 0, TH - 1) * W + clamp(d.x | 0, 0, W - 1); if (i > heavy || d.x < 8 || d.x > 201 || ink.d[i0] || light[i0] < 0.25 + d.k * 0.6) return;
      for (let j = 0; j < d.l; j++) { const x = d.x + j * 0.32, y = d.y - j; if (y >= 0 && x < 201 && !ink.get(x | 0, y | 0)) p.set(x, y, PAPER); }
    });

    // ---- 3 A M
    lanes.forEach((l, i) => {
      const lit = g.lanes[i], skill = !g.launched && g.skill === i && beat * 2 % 2 < 1;
      p.rect(l.x - 4, l.y - 5, 8, 10, lit ? PAPER : INK); text(p, l.ch, l.x - 1, l.y - 2, lit ? INK : PAPER);
      if (skill) { for (let k = 0; k < 4; k++) p.rect(l.x - k, l.y - 11 - k, k * 2 + 1, 1, PAPER); }
    });
    // ---- the street lamps
    lamps.forEach((l, i) => {
      const f = g.lamp[i], c = red('lamps') ? RED : PAPER, r = l.r + f * 1.6;
      p.ell(l.x, l.y, r + 1, r + 1, INK); p.ell(l.x, l.y, r, r, PAPER); p.ell(l.x, l.y, r - 1.4, r - 1.4, INK);
      p.ell(l.x, l.y, r - 3, r - 3, PAPER, f > 0.3 ? 16 : 5 + 3 * E.piano); p.ell(l.x, l.y, 4 + f * 2, 4 + f * 2, c); if (c === PAPER && f <= 0.3) p.ell(l.x, l.y, 2, 2, INK);
      p.rect(l.x - 3, l.y - r - 3, 6, 3, PAPER); p.rect(l.x - 1, l.y - r - 5, 2, 2, PAPER);
    });
    // ---- the spinner: a shop sign hung across the left street
    const sh = Math.abs(Math.cos(g.turned)) * 6; p.rect(9, spinner.y, 16, 1, PAPER); p.rect(11, Math.round(spinner.y - sh / 2) - 1, 11, Math.round(sh) + 2, INK); p.rect(12, Math.round(spinner.y - sh / 2), 9, Math.max(1, Math.round(sh)), PAPER); if (sh > 4) p.rect(14, spinner.y - 1, 5, 2, INK);
    // ---- arrows up both streets
    for (const [k, x] of [['left', 16], ['right', 177]]) for (let n = 0; n < 3; n++) {
      const on = Math.floor(beat * 4) % 4 === n, y = 198 - n * 9, c = red(k) ? RED : PAPER; if (!red(k) && !on) continue;
      for (let a = 0; a < 5; a++) for (let w = 0; w < (red(k) && on ? 4 : 2); w++) { p.set(x - a, y + a + w, c); p.set(x + a, y + a + w, c); }
    }
    // ---- the files, the drinks
    drawers.forEach((t, i) => { if (!g.drawers[i]) return p.line(t.p[0][0], t.p[0][1], t.p[3][0], t.p[3][1], PAPER, 8); p.poly(grow(t, 1), INK); p.poly(t.p, red('drawers') ? RED : PAPER); });
    drinks.forEach((t, i) => {
      const got = g.drinks[i], c = red('drinks') && !(got && scene(g) !== 'chase') ? RED : PAPER; p.poly(grow(t, 1), INK); p.poly(t.p, c, got ? 7 : 16);
      const a = Math.round(t.x + 3), b = Math.round(t.y - 10); p.rect(a - 3, b - 4, 7, 9, got ? PAPER : INK); text(p, t.ch, a - 1, b - 2, got ? INK : PAPER);
    });
    p.frame(139, 116, 24, 11, E.horn > 0.3 || red('drinks') ? PAPER : INK); text(p, 'OPEN', 144, 119, red('drinks') ? RED : PAPER);
    // ---- the man in the chair, from above: a hat, and the light that swings
    const jx = g.shake ? Math.round(Math.sin(v.t * 60) * 2) : 0, sx = suspect.x + jx, c = red('suspect') ? RED : PAPER;
    p.ell(sx, suspect.y, 9.5, 9.5, INK); p.ell(sx, suspect.y, 8.5, 8.5, c); p.ell(sx, suspect.y, 7.3, 7.3, INK); p.ell(sx - 0.5, suspect.y - 0.5, 5, 4.4, c); p.ell(sx - 0.5, suspect.y - 0.5, 4, 3.2, INK); p.rect(sx - 3, suspect.y - 1, 6, 1, c);
    // ---- the grave wants something, or not
    if (red('grave')) { const gx = grave.x, gy = grave.y; p.rect(gx + 8, gy - 13, 3, 3, RED); p.set(gx + 9, gy - 14, RED); p.set(gx + 7, gy - 12, RED); p.set(gx + 11, gy - 12, RED); p.line(gx + 9, gy - 9, gx + 8, gy - 6, PAPER); p.ell(gx, gy, 6 + Math.sin(beat * 6.28), 4, RED, 6); }
    // ---- the phone booth
    const ring = g.ringing && beat % 2 < 1 ? Math.round(Math.sin(v.t * 70)) : 0, bx = phone.x - 7 + ring, by = phone.y - 27;
    p.rect(bx - 1, by - 1, 16, 21, INK); p.frame(bx, by, 14, 19, PAPER); p.rect(bx, by, 14, 7, PAPER); text(p, 'TEL', bx + 2, by + 1, INK); p.rect(bx + 6, by + 7, 1, 12, PAPER); p.rect(bx, by + 13, 14, 1, PAPER);
    if (g.ringing) { p.rect(bx + 8, by + 8, 4, 4, PAPER); if (ring) for (const s of [-1, 1]) { const e = s < 0 ? bx - 3 : bx + 16; p.line(e, by + 1, e + s * 3, by - 1, PAPER); p.line(e, by + 5, e + s * 4, by + 5, PAPER); p.line(e, by + 9, e + s * 3, by + 11, PAPER); } }
    // ---- the slingshots: two wedges of brick with a taut wire
    slings.forEach((s, i) => { const [a, b] = s.face, k = g.sling[i] * 5, m = [(a[0] + b[0]) / 2 + s.out[0] * (2 + k), (a[1] + b[1]) / 2 + s.out[1] * (2 + k)]; p.line(a[0], a[1], m[0], m[1], PAPER); p.line(m[0], m[1], b[0], b[1], PAPER); for (const q of s.p) { p.ell(q[0], q[1], 2.4, 2.4, PAPER); p.set(q[0], q[1], INK); } });
    // ---- steam under the gutters, while it is there to help
    for (const x of steam) { p.rect(x - 5, 326, 10, 1, PAPER); for (let k = 0; k < 4; k++) p.rect(x - 5 + k * 3, 327, 1, 4, PAPER); if (g.steam && dt && Math.random() < 0.16) puffs.push({ x: x + Math.random() * 6 - 3, y: 325, t: 1, s: 1 }); }

    // ---- the spring
    const dy = g.pull * 8, top = 347 + dy; p.rect(190, 346, 12, 14, INK); for (let y = top + 2; y < TH; y += Math.max(2, 3 - g.pull)) p.line(192, y, 199, y + 1, PAPER); p.rect(190, top, 12, 2, PAPER);

    // ---- cigarettes for flippers: the ember burns when you draw on it
    g.fl.forEach((f) => {
      const ca = Math.cos(f.a) * f.s, sa = Math.sin(f.a), hot = f.a < 0.3;
      for (let y = f.y - 26 | 0; y < f.y + 24; y++) for (let x = f.x - 36 | 0; x < f.x + 36; x++) {
        const u = x + 0.5 - f.x, w = y + 0.5 - f.y, a = clamp(u * ca + w * sa, 0, f.len), d = Math.hypot(u - ca * a, w - sa * a), r = 4 - 1.2 * a / f.len;
        if (d > r + 1.1) continue; const along = u * ca + w * sa;
        p.set(x, y, d > r ? INK : along > f.len - 2.5 ? (hot ? RED : PAPER) : along > f.len - 4 ? INK : along < 10 ? (d > r - 1 || (x + y * 2) % 4 === 0 ? PAPER : INK) : PAPER);
      }
      const tx = f.x + ca * (f.len + 3), ty = f.y + sa * (f.len + 3); if (dt && Math.random() < (hot ? 0.5 : 0.09)) puffs.push({ x: tx, y: ty - 2, t: 1, s: 0 });
    });
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t -= dt * (q.s ? 1.4 : 0.8); q.y -= dt * (q.s ? 38 : 20); q.x += Math.sin(q.y * 0.2 + i) * dt * 9; if (q.t <= 0) { puffs.splice(i, 1); continue; } const r = q.s ? 1.5 + (1 - q.t) * 4 : 0.8 + (1 - q.t) * 1.6; p.ell(q.x, q.y, r, r, PAPER, q.t * 9); }

    // ---- the ball: polished steel, always inside a ring of ink
    for (const b of g.balls) {
      if (b.held && Math.sin(v.t * 20) > 0.4) continue;
      const y = b.y + (b.lane && !b.auto && b.y > 334 ? dy : 0), sp = Math.hypot(b.vx, b.vy);
      if (sp > 260 && !b.held) for (let k = 3; k > 0; k--) p.ell(b.x - b.vx * 0.011 * k, y - b.vy * 0.011 * k, R - k * 0.7, R - k * 0.7, PAPER, 9 - k * 2);
      p.ell(b.x, y, R + 1.6, R + 1.6, INK); p.ell(b.x, y, R, R, PAPER); p.ell(b.x + Math.cos(b.roll) * 1.9, y + Math.sin(b.roll) * 1.9, 1.2, 1.2, INK);
    }
    for (let i = v.bits.length - 1; i >= 0; i--) { const q = v.bits[i]; q.t -= dt; q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t <= 0) v.bits.splice(i, 1); else p.set(q.x, q.y, q.c); }
    for (let i = v.pops.length - 1; i >= 0; i--) { const q = v.pops[i]; q.t -= dt; if (q.t <= 0) v.pops.splice(i, 1); else caption(p, q.s, clamp(q.x, 26, 166), q.y - (0.9 - q.t) * 14, 0.5); }
    if (g.save > 0 && g.launched && (g.save > 3 || v.t * 6 % 2 < 1)) caption(p, 'COVERED', 97, 334, 0.5, INK, PAPER);
    if (v.says) { v.says.t -= dt; if (v.says.t <= 0) v.says = null; else caption(p, v.says.s, 97, 346, 0.5, v.says.red ? RED : PAPER, v.says.red ? PAPER : INK); }
  }
  const grow = (t, k) => { const [a, b, c, d] = t.p, u = t.u, n = t.n, m = (q, s, e) => [q[0] + u[0] * s * k + n[0] * e * k, q[1] + u[1] * s * k + n[1] * e * k]; return [m(a, -1, 0), m(b, -1, 1), m(c, 1, 1), m(d, 1, 0)]; };

  // ---- the scene, 120 x 120, from THE FILES' engine
  function glass(g, x0, y0, w, h, cx, cy) {
    const s = scene(g), N = NIGHT[s === 'chase' ? WHERE[g.hide || 'lamps'][0] : s];
    drawPanel({ scene: { set: N.set, props: N.props, red: N.red, ink: 'piano', weather: { rain: S.rain } }, time: `${1 + g.scene % 5}:40 AM` });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = B[(y + cy) * 120 + x + cx]; out.set(x0 + x, y0 + y, c === 2 ? RED : c ? PAPER : INK); }
    return N;
  }
  const hat = (x, y, c) => { out.rect(x, y + 4, 9, 1, c); out.rect(x + 2, y, 5, 3, c); };
  function board(g, info) {
    const s = scene(g), chase = s === 'chase', X = W + 10, score = g.score.toLocaleString('en-US'), task = chase ? (WHERE[g.hide] || ['', 'HE IS GONE'])[1] : NIGHT[s].task;
    const pips = (x, y) => { const n = Math.min(16, g.todo); for (let i = 0; i < n; i++) { out.rect(x + i * 6, y, 4, 4, RED); } };
    if (wide) {
      out.frame(X - 1, 5, 124, 124, PAPER); const N = glass(g, X + 1, 7, 120, 120, 0, 0);
      caption(out, chase ? 'THE CHASE' : N.n, X + 4, 10); caption(out, chase ? 'HE RAN. THEY ALWAYS RUN.' : N.line, X + 118, 116, 1);
      big(out, score, X + 121, 138, score.length > 9 ? 1 : 2, PAPER, 1);
      text(out, `BEST ${info.best.toLocaleString('en-US')}`, X + 121, 163, PAPER, 1);
      out.rect(X, 174, 121, 1, PAPER);
      text(out, `CASE ${g.case}`, X, 180, PAPER); text(out, `BONUS X${g.mult}`, X + 121, 180, PAPER, 1);
      caption(out, task, X, 192, 0, RED, PAPER); pips(X, 206);
      out.rect(X, 218, 121, 1, PAPER);
      ['OFFICE', 'ALLEY', 'CAR', 'CLUB', 'STATION', 'CEMETERY', 'THE CHASE'].forEach((n, i) => {
        const y = 225 + i * 10, now = i === g.scene; out.frame(X, y - 1, 7, 7, PAPER); if (i < g.scene) { out.line(X + 1, y, X + 5, y + 4, PAPER); out.line(X + 5, y, X + 1, y + 4, PAPER); } else if (now) out.rect(X + 2, y + 1, 3, 3, RED);
        text(out, n, X + 12, y, PAPER); if (i < g.scene) out.rect(X + 11, y + 2, n.length * 4 + 1, 1, PAPER);
      });
      out.rect(X, 297, 121, 1, PAPER);
      text(out, 'BALLS', X, 304, PAPER); for (let i = 0; i < Math.min(8, g.lives); i++) hat(X + 26 + i * 12, 304, PAPER);
      if (g.ringing) caption(out, 'THE PHONE IS RINGING', X, 317); else if (g.steam) text(out, 'THE GUTTERS ARE STEAMING', X, 319, PAPER);
    } else {
      out.frame(W - 74, 3, 72, 60, PAPER); const set = chase ? WHERE[g.hide || 'lamps'][0] : s; glass(g, W - 73, 4, 70, 58, { office: 48, alley: 6, club: 50 }[set] ?? 26, { cemetery: 38, alley: 16 }[set] ?? 32);
      big(out, score, 4, 5, score.length > 8 ? 1 : 2, PAPER); text(out, `CASE ${g.case}  X${g.mult}`, 4, 30, PAPER); for (let i = 0; i < Math.min(5, g.lives); i++) hat(64 + i * 12, 30, PAPER);
      caption(out, task, 4, 41, 0, RED, PAPER); pips(4, 55);
    }
  }

  v.draw = (g, dt, info) => {
    v.t += dt; v.shake = Math.max(0, v.shake - dt * 22); v.flash = Math.max(0, v.flash - dt * 3.2);
    table(g, dt);
    out.rect(0, 0, out.w, out.h, INK);
    const k = STILL ? 0 : Math.min(3, v.shake), ox = Math.round((Math.random() - 0.5) * k), oy = Math.round((Math.random() - 0.5) * k), y0 = wide ? 0 : 66;
    for (let y = 0; y < TH; y++) for (let x = 0; x < W; x++) { const X = x + ox, Y = y + y0 + oy; if (X >= 0 && X < W && Y >= y0 && Y < out.h) out.d[Y * out.w + X] = p.d[y * W + x]; }
    board(g, info);
    // three inks, and the lightning that swaps two of them
    const neg = v.flash > 0.75 && !STILL, C = [RGB.ink, neg ? RGB.ink : RGB.paper, neg ? RGB.paper : RGB.ink, RGB.paper, RGB.blood], d = new Uint32Array(img.data.buffer), pack = C.map((c) => 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]), w = out.w * scale;
    for (let y = 0; y < out.h; y++) {
      const at = y * scale * w; for (let x = 0; x < out.w; x++) { const c = pack[out.d[y * out.w + x]]; for (let i = 0; i < scale; i++) d[at + x * scale + i] = c; }
      for (let j = 1; j < scale; j++) d.copyWithin(at + j * w, at, at + w);
    }
    ctx.putImageData(img, 0, 0);
  };
  v.title = (s, k) => { const q = new Pix((s.length * 7 - 1) * k, 10 * k); big(q, s, 0, 0, k, PAPER); return toCanvas(q, 1); };
  return v;
}
