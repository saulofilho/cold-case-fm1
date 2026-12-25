// TILT: the ball and the rules. No picture and no sound here: whatever happens is left in g.events,
// so whole games can be played in Node (tilt/tests/).
import { R, W, segments, slings, gate, flippers, REST, UP, lamps, lanes, suspect, grave, phone, spinner, laps, drawers, drinks, start, steam, edges } from './table.js';

export const G = 235, STEP = 1 / 600, FAST = 720;
const DRAWERS = drawers.map((t) => edges(t.p)), DRINKS = drinks.map((t) => edges(t.p));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// One night: six scenes, then the chase. Every scene asks for one thing, and that thing is red.
export const SCENES = ['office', 'alley', 'car', 'club', 'station', 'cemetery', 'chase'];
const need = { office: () => 4, alley: (c) => Math.min(16, 6 + 2 * c), car: (c) => Math.min(5, 2 + c), club: () => 3,
  station: (c) => Math.min(8, 3 + c), cemetery: () => 1, chase: (c) => Math.min(8, 3 + c) };
export const HIDES = ['drawers', 'lamps', 'left', 'drinks', 'suspect', 'grave', 'right'];

export function create(seed = Date.now()) {
  const g = {
    seed: seed >>> 0 || 1, t: 0, events: [], score: 0, lives: 3, over: false,
    balls: [], queue: [], left: false, right: false, pull: 0, pulling: false, launched: false, skill: 0,
    fl: flippers.map((f) => ({ ...f, a: REST, w: 0 })), lamp: [0, 0, 0], sling: [0, 0], shake: 0,
    drawers: [true, true, true, true], drinks: [false, false, false], lanes: [false, false, false], shut: 0, empty: 0,
    spin: 0, turned: 0, spun: 0, ring: 6, ringing: true, steam: true, mult: 1, clues: 0,
    case: 1, scene: 0, todo: 4, hide: null, moveIn: 0, save: 0, extra: 250000, wait: 0, tilt: 0, tilted: false,
  };
  serve(g);
  return g;
}
export function random(g) {
  g.seed = (g.seed + 0x6d2b79f5) >>> 0;
  let t = g.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const say = (g, k, e = {}) => g.events.push({ k, ...e });
const ball = (x, y, vx = 0, vy = 0) => ({ x, y, vx, vy, still: 0, held: 0, from: null, lane: false, over: {}, roll: 0 });
export const scene = (g) => SCENES[g.scene];

function serve(g) {
  g.balls = [{ ...ball(start.x, start.y), lane: true }];
  Object.assign(g, { tilt: 0, tilted: false, pull: 0, pulling: false, save: 0, launched: false, skill: Math.floor(random(g) * 3), queue: [] });
  say(g, 'serve');
}
export function points(g, n, x, y) {
  const v = n * g.case;
  g.score += v;
  if (x !== undefined && n >= 250) say(g, 'points', { v, x, y });
  if (g.score >= g.extra) { g.extra += 750000; g.lives++; say(g, 'extra'); }
}
export function nudge(g, dir) {
  if (g.over || g.tilted) return;
  g.tilt += 1;
  for (const b of g.balls) if (!b.held && !b.lane) { b.vx += dir * 52; b.vy -= 42; }
  say(g, 'nudge', { dir });
  if (g.tilt > 3) { g.tilted = true; say(g, 'tilt'); }
}

// ---------- the night ----------
// something happened at a place: does the scene want it?
function clue(g, place, x, y) {
  const s = scene(g);
  if (s === 'chase') {
    if (g.hide !== place) return;
    g.todo--; points(g, 7500, x, y); say(g, 'spotted', { left: g.todo, x, y });
    if (g.todo <= 0) close(g); else hide(g);
    return;
  }
  const wants = { office: 'drawers', alley: 'lamps', club: 'drinks', station: 'suspect', cemetery: 'grave' }[s];
  if (s === 'car' ? place !== 'left' && place !== 'right' : place !== wants) return;
  g.todo--;
  if (g.todo > 0) { points(g, 750, x, y); say(g, 'clue', { left: g.todo, x, y }); return; }
  g.clues++; points(g, 7500, x, y); say(g, 'found', { scene: s, x, y });
  open(g, g.scene + 1);
}
function open(g, n) {
  g.scene = n; g.todo = need[scene(g)](g.case);
  if (scene(g) === 'office') { g.drawers.fill(true); g.shut = 0; }
  if (scene(g) === 'club') { g.drinks.fill(false); g.empty = 0; }
  if (scene(g) === 'chase') { hide(g); g.queue.push(1.2, 2.2); g.save = Math.max(g.save, 14); }
  say(g, 'scene', { scene: scene(g) });
}
function hide(g) {
  const places = HIDES.filter((h) => h !== g.hide);
  g.hide = places[Math.floor(random(g) * places.length)]; g.moveIn = 11;
  if (g.hide === 'drawers') { g.drawers.fill(true); g.shut = 0; }
  say(g, 'moved', { to: g.hide });
}
function close(g) {
  g.hide = null; g.clues += 2; points(g, 50000, suspect.x, suspect.y);
  say(g, 'closed', { case: g.case });
  if (g.case === 1) { g.lives++; say(g, 'extra'); }
  g.case++; g.save = Math.max(g.save, 8); g.steam = true;
  open(g, 0);
}
// the phone rings now and then; whoever answers gets something
function answer(g, b) {
  if (!g.ringing) { points(g, 250, b.x, b.y - 10); say(g, 'dead', { x: b.x, y: b.y }); return; }
  g.ringing = false; g.ring = 14 + random(g) * 10; points(g, 2500, b.x, b.y - 10);
  const r = random(g);
  const gift = r < 0.4 ? 'tip' : r < 0.6 ? 'save' : r < 0.8 && g.mult < 5 ? 'mult' : 'cash';
  say(g, 'phone', { gift });
  if (gift === 'save') g.save = Math.max(g.save, 15);
  if (gift === 'mult') g.mult++;
  if (gift === 'cash') points(g, 7500);
  if (gift === 'tip') tip(g);
}
function tip(g) { // does one step of the scene for you
  const s = scene(g), at = [phone.x, phone.y - 14];
  if (s === 'office') { const i = g.drawers.indexOf(true); if (i >= 0) drawer(g, i); }
  else if (s === 'club') { const i = g.drinks.indexOf(false); if (i >= 0) drink(g, i); }
  else if (s === 'chase') clue(g, g.hide, ...at);
  else clue(g, { alley: 'lamps', car: 'left', station: 'suspect', cemetery: 'grave' }[s], ...at);
}
function drawer(g, i) {
  const t = drawers[i];
  g.drawers[i] = false; points(g, 300); say(g, 'drawer', { i, x: t.x, y: t.y });
  const last = !g.drawers.some(Boolean);
  if (last) { g.shut = 1.6; points(g, 3000); say(g, 'drawers'); }
  clue(g, 'drawers', t.x + 8, t.y);
}
function drink(g, i) {
  const t = drinks[i], fresh = !g.drinks[i];
  if (fresh) { g.drinks[i] = true; points(g, 300); say(g, 'drink', { i, x: t.x, y: t.y }); } else points(g, 50);
  if (g.drinks.every(Boolean) && !g.empty) { g.empty = 1.6; points(g, 3000); say(g, 'round'); }
  if (fresh || scene(g) === 'chase') clue(g, 'drinks', t.x - 8, t.y);
}

// ---------- one contact: n points from the wall to the ball, s is how fast the wall itself moves ----------
function bounce(b, nx, ny, depth, e, sx = 0, sy = 0) {
  b.x += nx * depth; b.y += ny * depth;
  const vn = (b.vx - sx) * nx + (b.vy - sy) * ny;
  if (vn >= 0) return 0;
  const k = -vn < 18 ? 1 : 1 + e;
  b.vx -= k * vn * nx; b.vy -= k * vn * ny;
  return -vn;
}
function wall(b, p, q, e, n) {
  const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((b.x - p[0]) * dx + (b.y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  const ox = b.x - p[0] - dx * t, oy = b.y - p[1] - dy * t, d = Math.hypot(ox, oy);
  if (d >= R || d < 1e-6) return 0;
  if (n && (ox * n[0] + oy * n[1] <= 0 || b.vx * n[0] + b.vy * n[1] >= 0)) return 0;
  return bounce(b, ox / d, oy / d, R - d, e);
}
const box = (b, list, e) => { let v = 0; for (const [p, q] of list) v = Math.max(v, wall(b, p, q, e)); return v; };
function round(b, o, e) {
  const ox = b.x - o.x, oy = b.y - o.y, d = Math.hypot(ox, oy);
  if (d >= o.r + R || d < 1e-6) return null;
  const nx = ox / d, ny = oy / d;
  return { v: bounce(b, nx, ny, o.r + R - d, e), nx, ny, x: o.x + nx * o.r, y: o.y + ny * o.r };
}
const kick = (b, nx, ny, v) => { const vn = b.vx * nx + b.vy * ny; if (vn < v) { b.vx += (v - vn) * nx; b.vy += (v - vn) * ny; } };

function paddle(g, f, b) {
  if (Math.abs(b.x - f.x) > 42 || Math.abs(b.y - f.y) > 42) return;
  const dx = Math.cos(f.a) * f.s, dy = Math.sin(f.a), t = clamp((b.x - f.x) * dx + (b.y - f.y) * dy, 0, f.len);
  const px = f.x + dx * t, py = f.y + dy * t, r = 4 - 1.2 * t / f.len, ox = b.x - px, oy = b.y - py, d = Math.hypot(ox, oy);
  if (d >= r + R || d < 1e-6) return;
  const v = bounce(b, ox / d, oy / d, r + R - d, f.w ? 0.35 : 0.18, -(py - f.y) * f.w * f.s, (px - f.x) * f.w * f.s);
  if (f.w && v > 90) say(g, 'flick', { v, x: b.x, y: b.y });
}
function hold(g, b, at, from, time) { b.held = time; b.from = from; b.vx = b.vy = 0; b.x = at.x; b.y = at.y; }
function release(g, b) {
  const s = b.from === 'grave' ? 1 : -1;
  b.vx = s * (70 + random(g) * 60); b.vy = -110 - random(g) * 60; b.held = 0; b.over[b.from] = true;
  say(g, 'spit', { x: b.x, y: b.y }); b.from = null;
}

function touch(g, b) {
  let v = 0;
  for (const s of segments) {
    if ((s.a[1] < b.y - 12 && s.b[1] < b.y - 12) || (s.a[1] > b.y + 12 && s.b[1] > b.y + 12)) continue;
    v = Math.max(v, wall(b, s.a, s.b, s.id === 'kerb' ? 0.05 : s.id === 'guide' ? 0.12 : 0.3));
  }
  if (v > 70) say(g, 'knock', { v, x: b.x, y: b.y });
  wall(b, gate.a, gate.b, 0.2, gate.n);
  if (b.lane && b.y > 125) return;
  for (const f of g.fl) paddle(g, f, b);
  const live = !g.tilted;

  if (b.y < 160) {
    lamps.forEach((o, i) => {
      const c = round(b, o, 0.5);
      if (!c || c.v <= 6 || !live) return;
      kick(b, c.nx, c.ny, 185); g.lamp[i] = 1; points(g, 100); say(g, 'lamp', { i, x: c.x, y: c.y }); clue(g, 'lamps', o.x, o.y - 12);
    });
    lanes.forEach((l, i) => {
      const on = Math.abs(b.x - l.x) < 7.5 && Math.abs(b.y - l.y) < 4;
      if (on && !b.over['l' + i] && live) {
        if (g.skill === i && !g.skilled) { points(g, 5000, l.x, l.y + 14); say(g, 'skill'); }
        g.skilled = true;
        if (!g.lanes[i]) {
          g.lanes[i] = true; points(g, 250, l.x, l.y + 10); say(g, 'lane', { i, x: l.x, y: l.y });
          if (g.lanes.every(Boolean)) { g.lanes.fill(false); g.mult = Math.min(5, g.mult + 1); g.steam = true; points(g, 2500); say(g, 'three', { n: g.mult }); }
        }
      }
      b.over['l' + i] = on;
    });
    laps.forEach((l, i) => {
      const above = b.y < l.y, inside = b.x > l.a && b.x < l.b;
      if (inside && above && b.over['p' + i] === false && b.vy < 0 && live) { points(g, 1000, i ? l.x - 12 : l.x + 14, l.y); say(g, 'lap', { i, x: l.x, y: l.y }); clue(g, i ? 'right' : 'left', l.x + (i ? -14 : 16), l.y - 12); }
      b.over['p' + i] = above || !inside ? true : false;
    });
    const s = Math.abs(b.y - spinner.y) < 3 && Math.abs(b.x - spinner.x) < spinner.w;
    if (s && !b.over.spin) { g.spin = clamp(Math.abs(b.vy) / 9, 4, 40); if (b.vy > 0) b.vy *= 0.6; say(g, 'spin'); }
    b.over.spin = s;
  }
  if (b.y > 125 && b.y < 240) {
    if (b.x < 80) DRAWERS.forEach((t, i) => { if (g.drawers[i] && box(b, t, 0.35) > 28 && live) drawer(g, i); });
    else DRINKS.forEach((t, i) => { if (box(b, t, 0.4) > 28 && live) drink(g, i); });
    const c = round(b, suspect, 0.35);
    if (c && c.v > 20 && live) { g.shake = 0.35; points(g, 250); say(g, 'suspect', c); clue(g, 'suspect', suspect.x, suspect.y - 14); }
    for (const [k, at] of [['grave', grave], ['phone', phone]]) {
      const d = Math.hypot(b.x - at.x, b.y - at.y);
      if (d > 13) b.over[k] = false;
      else if (d < at.r && !b.over[k] && live && Math.hypot(b.vx, b.vy) < 400) {
        hold(g, b, at, k, k === 'phone' ? 1.5 : 1.1);
        if (k === 'phone') answer(g, b); else { points(g, 500); say(g, 'grave', { x: b.x, y: b.y }); clue(g, 'grave', at.x + 6, at.y - 14); }
        return;
      }
    }
  }
  if (b.y > 240) {
    slings.forEach((s, i) => {
      wall(b, s.p[0], s.p[1], 0.3); wall(b, s.p[1], s.p[2], 0.3);
      if (wall(b, s.face[0], s.face[1], 0.3) > 30 && live) { kick(b, s.out[0], s.out[1], 125); g.sling[i] = 1; points(g, 30); say(g, 'sling', { i, x: b.x, y: b.y }); }
    });
    const gutter = b.y > 306 && b.vy > 0 && (b.x < 21 ? steam[0] : b.x > 175 && b.x < 186 ? steam[1] : 0); // one breath for both sides
    if (gutter && g.steam && live) { g.steam = false; b.x = gutter; b.vx = 0; b.vy = -430; points(g, 1000); say(g, 'steam', { x: b.x, y: b.y }); }
  }
}

function drain(g, b) {
  g.balls.splice(g.balls.indexOf(b), 1);
  if (g.save > 0 && !g.tilted) { g.queue.push(0.7); g.saved = (g.saved || 0) + 1; say(g, 'back', { x: b.x, last: !g.balls.length }); if (!g.balls.length) g.save = Math.min(g.save, 4); return; }
  say(g, 'drain', { x: b.x, last: !g.balls.length && !g.queue.length });
  if (g.balls.length || g.queue.length) return;
  const v = g.tilted ? 0 : g.clues * 1000 * g.mult * g.case;
  g.score += v; say(g, 'bonus', { clues: g.clues, mult: g.mult, v, tilted: g.tilted });
  g.clues = 0; g.mult = 1; g.lives--; g.wait = 2.8;
}

export function step(g, dt = 1 / 60) {
  if (g.over) return g.events;
  g.t += dt;
  if (g.wait > 0) {
    g.wait = Math.max(0, g.wait - dt);
    if (!g.wait) { if (g.lives > 0) { g.skilled = false; serve(g); } else { g.over = true; say(g, 'over'); return g.events; } }
  }
  g.save = Math.max(0, g.save - dt); g.tilt = Math.max(0, g.tilt - dt * 0.45); g.shake = Math.max(0, g.shake - dt);
  if (g.shut && (g.shut -= dt) <= 0) { g.shut = 0; g.drawers.fill(true); say(g, 'refile'); }
  if (g.empty && (g.empty -= dt) <= 0) { g.empty = 0; g.drinks.fill(false); }
  g.lamp = g.lamp.map((v) => Math.max(0, v - dt * 3)); g.sling = g.sling.map((v) => Math.max(0, v - dt * 6));
  if (!g.ringing && g.launched && (g.ring -= dt) <= 0) { g.ringing = true; say(g, 'ring'); }
  if (g.hide && g.launched && !g.wait && (g.moveIn -= dt) <= 0) hide(g);
  if (g.spin > 0) {
    g.turned += g.spin * dt; g.spin = Math.max(0, g.spin - dt * 9);
    if (g.turned - g.spun > Math.PI) { g.spun = g.turned; points(g, 50); say(g, 'turn'); }
  }
  // balls that come back, and the ones the chase lets out, are sent up the lane one at a time
  g.queue = g.queue.map((t) => t - dt);
  if (g.queue.some((t) => t <= 0) && !g.balls.some((b) => b.lane)) {
    g.queue.splice(g.queue.findIndex((t) => t <= 0), 1);
    g.balls.push({ ...ball(start.x, start.y, 0, -(385 + random(g) * 80)), lane: true, auto: true }); say(g, 'launch', { v: 0.8, auto: true });
  }
  // the spring
  const wait = g.balls.find((b) => b.lane && !b.auto && Math.abs(b.vy) < 25 && b.y > 334);
  if (g.pulling && wait) g.pull = Math.min(1, g.pull + dt * 1.1);
  else if (g.pull) { if (wait) { wait.vy = -(270 + 330 * g.pull); say(g, 'launch', { v: g.pull }); } g.pull = 0; }

  const n = Math.round(dt / STEP), h = dt / n;
  for (let i = 0; i < n; i++) {
    for (const f of g.fl) {
      const on = !g.tilted && !g.wait && (f.s > 0 ? g.left : g.right), a = f.a;
      f.a = on ? Math.max(UP, a - 28 * h) : Math.min(REST, a + 12 * h); f.w = (f.a - a) / h;
    }
    for (const b of g.balls.slice()) {
      if (b.held) { b.held -= h; if (b.held <= 0) release(g, b); continue; }
      b.vy += G * h;
      const s = Math.hypot(b.vx, b.vy);
      if (s > FAST) { b.vx *= FAST / s; b.vy *= FAST / s; }
      b.x += b.vx * h; b.y += b.vy * h; b.roll += b.vx * h / R; touch(g, b);
      if (b.lane && b.x < 186) { b.lane = false; b.auto = false; if (!g.launched) { g.launched = true; g.save = Math.max(g.save, 14); } }
      if (b.lane && b.auto && b.y > 338 && b.vy > 0) b.vy = -430;
      if (b.y > 368 && b.x < 188) drain(g, b);
    }
  }
  for (let i = 0; i < g.balls.length; i++) for (let j = i + 1; j < g.balls.length; j++) clack(g, g.balls[i], g.balls[j]);
  for (const b of g.balls) { // a ball that falls asleep gets a shove
    if (b.held || (b.lane && b.y > 330)) { b.still = 0; continue; }
    if (Math.hypot(b.x - (b.sx ?? 0), b.y - (b.sy ?? 0)) > 4) { b.sx = b.x; b.sy = b.y; b.still = 0; } else if (!g.left && !g.right) b.still += dt;
    if (b.still > 2.5) { b.still = 0; b.vx += (random(g) - 0.5) * 170; b.vy -= 95; g.freed = (g.freed || 0) + 1; say(g, 'nudge', { dir: 0 }); }
  }
  return g.events;
}
function clack(g, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d >= R * 2 || d < 0.01 || a.held || b.held) return;
  const nx = dx / d, ny = dy / d, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny, k = (R * 2 - d) / 2;
  a.x -= nx * k; a.y -= ny * k; b.x += nx * k; b.y += ny * k;
  if (v < 0) { a.vx += v * nx * 0.95; a.vy += v * ny * 0.95; b.vx -= v * nx * 0.95; b.vy -= v * ny * 0.95; say(g, 'knock', { v: 90, x: a.x, y: a.y }); }
}
// pressing a flipper also moves the lit letters of 3 A M along, as on the old machines
export function shift(g, d) { if (!g.tilted) g.lanes = d > 0 ? [g.lanes[2], g.lanes[0], g.lanes[1]] : [g.lanes[1], g.lanes[2], g.lanes[0]]; }

// Somebody to play when nobody is there: the title screen and the tests use it.
export function hands(g, skill = 0.8) {
  g.pulling = false;
  if (!g.balls.length) { g.left = g.right = false; return; }
  if (g.balls.some((b) => b.lane && !b.auto && b.y > 334)) { g.aim ??= 0.3 + random(g) * 0.7; g.pulling = g.pull < g.aim; if (!g.pulling) g.aim = null; }
  let l = false, r = false;
  for (const c of g.balls) for (const f of g.fl) {
    if (c.held || c.lane) continue;
    const along = (c.x - f.x) * f.s, above = f.y + 4 + along * 0.5 - c.y;
    if (along < 6 || along > f.len + 5 || above < -6 || above > 24 || c.vy < -60) continue;
    if (along > (Math.abs(c.vx) < 30 ? 14 : 8 + (f.t ?? 0) * 8)) { f.t = random(g); if (random(g) < skill) { if (f.s > 0) l = true; else r = true; } }
  }
  if (l || r) { g.hold = 7; g.hl = l; g.hr = r; }
  if (g.hold > 0) g.hold--;
  g.left = g.hold > 0 && g.hl; g.right = g.hold > 0 && g.hr;
}
