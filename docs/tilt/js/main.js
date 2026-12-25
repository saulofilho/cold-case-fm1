// TILT: menus, keys, touch, gamepads, and what each thing that happens looks like.
import { create, step, hands, nudge, shift, scene } from './sim.js';
import { makeView, NIGHT, WHERE } from './view.js';
import { RED } from '../../cold-deck/js/pix.js';
import { music, wake, sleep, setSound, setScene, tick as band, play } from './music.js';
/* global STILL */
const $ = (q) => document.querySelector(q), canvas = $('#view'), sheet = $('#sheet'), live = $('#live'), KEY = 'cold-case.tilt.v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* a private window */ } };
if (!Array.isArray(saved.scores)) saved.scores = [];
music.sound = saved.sound !== false;
const view = makeView(canvas), num = (n) => n.toLocaleString('en-US'), best = () => saved.scores[0] || 0;
let g = create(), mode = 'title', acc = 0, last = 0, slow = 0, bolt = 14;
const press = { left: new Set(), right: new Set(), pull: new Set() }, clear = () => Object.values(press).forEach((s) => s.clear());

const GIFT = { tip: 'A VOICE GAVE ME A TIP', save: 'SOMEBODY IS COVERING ME', mult: 'THE PRICE WENT UP', cash: 'AN ENVELOPE UNDER THE PHONE' };
const LAST = ['THE RAIN KEPT FALLING. THE CASE DID NOT.', 'HE SAID IT WAS THE LAMP THAT DID IT.', 'I FILED IT AND TURNED OFF THE LIGHT.', 'HE ASKED FOR A CIGARETTE. I HAD TWO.'];
function hear(e) {
  const v = view, { x, y } = e, on = mode === 'play'; if (on) play(e.k, e);
  switch (e.k) {
    case 'points': v.pop(num(e.v), x, y); break;
    case 'lamp': v.shake = 2; v.burst(x, y, 5, 90); break;
    case 'sling': v.shake = 1.5; break;
    case 'drawer': v.shake = 2.5; v.burst(x, y, 9, 80); break;
    case 'drink': v.burst(x, y, 7, 70); break;
    case 'suspect': v.shake = 3; v.burst(x, y, 6, 90); break;
    case 'knock': if (e.v > 230) v.burst(x, y, 3, 50); break;
    case 'clue': v.burst(x, y, 8, 80, RED); break;
    case 'spotted': v.shake = 5; slow = 0.08; v.burst(x, y, 26, 130, RED); if (e.left > 0) v.say('THERE HE IS', 1.2, true); break;
    case 'found': v.shake = 6; v.flash = 1; slow = 0.25; v.burst(x, y, 34, 150, RED); break;
    case 'scene': if (e.scene === 'chase') v.say('HE RAN. THEY ALWAYS RUN.', 2.6); else if (e.scene === 'office') setTimeout(() => mode === 'play' && v.say(`CASE ${g.case}. ANOTHER NIGHT.`, 3), 3600); else v.say(NIGHT[e.scene].line, 3.2); if (on) live.textContent = e.scene === 'chase' ? 'The chase.' : `${NIGHT[e.scene].n}. ${NIGHT[e.scene].task}.`; break;
    case 'moved': if (g.launched) setTimeout(() => g.hide === e.to && v.say(WHERE[e.to][1], 2.2, true), 500); break;
    case 'closed': v.shake = 10; v.flash = 1.4; slow = 0.7; v.burst(97, 188, 90, 220, RED); v.say(LAST[(e.case - 1) % LAST.length], 3.4); if (on) live.textContent = `Case ${e.case} closed.`; break;
    case 'phone': v.say(GIFT[e.gift], 2.4); break;
    case 'dead': v.say('NOBODY ON THE LINE', 1.4); break;
    case 'ring': v.say('THE PHONE IS RINGING', 1.8); break;
    case 'grave': if (scene(g) !== 'cemetery' && scene(g) !== 'chase') v.say('EMPTY. FOR NOW.', 1.6); break;
    case 'three': v.say(`3 AM. BONUS X${e.n}, AND STEAM`, 2.2); break;
    case 'skill': v.say('CLEAN SHOT', 1.6); break;
    case 'steam': v.shake = 3; v.burst(x, y, 20, 90); v.say('THE STEAM THREW ME BACK', 1.6); break;
    case 'back': v.say('NOT TONIGHT', 1.4); break;
    case 'drain': v.shake = 4; v.burst(x, 350, 22, 130); break;
    case 'bonus': v.say(e.tilted ? 'THE CITY KEEPS IT ALL' : e.v ? `${e.clues} CLUES X${e.mult}: ${num(e.v)}` : 'DOWN THE DRAIN, LIKE THE REST', 2.7); break;
    case 'extra': setTimeout(() => mode === 'play' && v.say('ANOTHER BALL', 1.8), 700); break;
    case 'nudge': if (e.dir !== undefined) v.shake = 3.5; break;
    case 'tilt': v.shake = 9; v.flash = 1; v.say('TILT', 3, true); break;
    case 'over': finish(); break;
  }
}
function finish() {
  if (mode !== 'play') { g = create(); return; }
  const top = g.score > best(); saved.scores = [...saved.scores, g.score].sort((a, b) => b - a).slice(0, 5); store();
  const at = saved.scores.indexOf(g.score), n = g.case - 1;
  show('over', `<h2>${n ? `${n} closed` : 'Still cold'}<i>.</i></h2><p class="big">${num(g.score)}</p><p>${top ? 'The best night so far.' : n ? 'The rest can wait for tomorrow.' : 'The case went down the drain with the ball.'}</p>
    <ol>${saved.scores.map((s, i) => `<li${i === at ? ' class="you"' : ''}><span>${i + 1}</span><span>${num(s)}</span></li>`).join('')}</ol><div class="menu"><button data-do="start">Another night</button><button data-do="title">Leave</button></div>`);
  live.textContent = `The night is over. ${num(g.score)} points.`;
}

// ---------- the sheets ----------
function show(name, html) { mode = name; clear(); sheet.className = name; sheet.innerHTML = html; document.body.dataset.mode = name; sheet.scrollTop = 0; sheet.querySelector('button')?.focus({ preventScroll: true }); }
const noise = () => `<button data-do="sound">Sound: ${music.sound ? 'on' : 'off'}</button>`;
const DO = {
  title() { g = create(); view.clear(); show('title', `<h2>Tilt<i>.</i></h2><p>Pinball in the COLD CASE city. One night, six scenes, one man on the run. Whatever is <b style="color:var(--blood);font-weight:normal">red</b>, hit it.</p><div class="menu"><button data-do="start">Start the night</button><button data-do="how">How to play</button>${noise()}<a href="../">COLD CASE</a></div>${best() ? `<p style="margin:12px 0 0">Best night: ${num(best())}</p>` : ''}`); },
  start() { wake(); g = create(); view.clear(); acc = 0; show('play', ''); document.activeElement?.blur(); view.say(matchMedia('(pointer: coarse)').matches ? 'HOLD ANYWHERE, THEN LET GO' : 'HOLD SPACE, THEN LET GO', 5); live.textContent = `${NIGHT.office.n}. ${NIGHT.office.task}.`; },
  how() { show('how', `<h2>How to play</h2><p>Each scene wants one thing, and that thing is red. Six scenes, then he runs: three balls, and he hides in a new place every few seconds.</p>
    <dl><dt>Office</dt><dd>Knock down the four files, C A S E</dd><dt>Alley</dt><dd>Shake the street lamps</dd><dt>Car</dt><dd>Shoot up either side street</dd><dt>Club</dt><dd>Three drinks, B A R</dd><dt>Station</dt><dd>Hit the man in the chair</dd><dt>Cemetery</dt><dd>Drop the ball in the grave</dd></dl>
    <p>Answer the phone when it rings. Light 3 A M for a bigger bonus and steam in the gutters.</p>
    <dl><dt>Flippers</dt><dd>← → or Z / or A D</dd><dt>Launch</dt><dd>hold Space or ↓, let go</dd><dt>Shove</dt><dd>↑, or X and full stop; four quick ones tilt</dd><dt>Pause, sound</dt><dd>P, M</dd><dt>Touch</dt><dd>left half, right half; swipe up to shove</dd><dt>Gamepad</dt><dd>shoulders, A, Y</dd></dl><div class="menu"><button data-do="title">Back</button></div>`); },
  pause() { if (mode !== 'play' || api.still) return; show('pause', `<h2>Smoke break<i>.</i></h2><div class="menu"><button data-do="resume">Back to work</button>${noise()}<button data-do="title">Leave</button></div>`); sleep(); },
  resume() { wake(); show('play', ''); document.activeElement?.blur(); },
  sound() { setSound(!music.sound); saved.sound = music.sound; store(); const b = sheet.querySelector('[data-do=sound]'); if (b) b.textContent = `Sound: ${music.sound ? 'on' : 'off'}`; },
};
sheet.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) { if (mode !== 'pause') wake(); play('pick'); DO[b.dataset.do](); } });
$('#pause').addEventListener('click', () => DO.pause());

// ---------- keys ----------
const MAP = { ArrowLeft: 'left', KeyZ: 'left', KeyA: 'left', ShiftLeft: 'left', ArrowRight: 'right', Slash: 'right', KeyD: 'right', ShiftRight: 'right', Space: 'pull', ArrowDown: 'pull', Enter: 'pull' };
const SHOVE = { ArrowUp: 0, KeyW: 0, KeyX: 1, Period: -1 };
function on(k, id) { if (k !== 'pull' && !press[k].size && !g.tilted) { play('up'); shift(g, k === 'left' ? -1 : 1); } press[k].add(id); }
function off(k, id) { if (press[k].delete(id) && k !== 'pull' && !press[k].size && mode === 'play') play('down'); }
const move = (d) => { const l = [...sheet.querySelectorAll('button, a')]; l[(l.indexOf(document.activeElement) + d + l.length) % l.length]?.focus(); };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) return DO.sound();
  if (mode !== 'play') {
    if (e.code === 'Escape' || (e.code === 'KeyP' && mode === 'pause')) return mode === 'pause' ? DO.resume() : mode !== 'title' && DO.title();
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (d) { e.preventDefault(); move(d); } return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') return DO.pause();
  if (MAP[e.code]) { e.preventDefault(); if (!e.repeat) on(MAP[e.code], e.code); }
  if (e.code in SHOVE && !e.repeat) { e.preventDefault(); nudge(g, SHOVE[e.code]); }
});
addEventListener('keyup', (e) => MAP[e.code] && off(MAP[e.code], e.code));

// ---------- fingers ----------
const fingers = new Map(), waiting = () => g.balls.some((b) => b.lane && !b.auto && b.y > 334);
document.body.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || e.target.closest('#pause') || e.button > 0) return; e.preventDefault();
  const k = waiting() ? 'pull' : e.clientX < innerWidth / 2 ? 'left' : 'right'; fingers.set(e.pointerId, { k, y: e.clientY }); on(k, `p${e.pointerId}`);
});
addEventListener('pointermove', (e) => { const f = fingers.get(e.pointerId); if (f && !f.done && f.k !== 'pull' && f.y - e.clientY > 60) { f.done = true; nudge(g, f.k === 'left' ? 1 : -1); } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { const f = fingers.get(e.pointerId); if (f) { off(f.k, `p${e.pointerId}`); fingers.delete(e.pointerId); } });
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- gamepads ----------
let was = {};
function pads() {
  const n = {};
  for (const p of navigator.getGamepads?.() || []) if (p) { const b = (i) => p.buttons[i]?.pressed; if (b(4) || b(6) || b(14)) n.left = 1; if (b(5) || b(7) || b(15)) n.right = 1; if (b(0) || b(13)) n.pull = 1; if (b(0)) n.ok = 1; if (b(3)) n.shove = 1; if (b(9)) n.start = 1; if (b(12)) n.up = 1; if (b(13)) n.down = 1; }
  const hit = (k) => n[k] && !was[k], m = mode;
  for (const k of ['left', 'right', 'pull']) if (hit(k) && m === 'play') on(k, 'pad'); else if (!n[k] && was[k]) off(k, 'pad');
  if (m === 'play') { if (hit('shove') || hit('up')) nudge(g, 0); if (hit('start')) DO.pause(); } else { if (hit('up')) move(-1); if (hit('down')) move(1); if (hit('ok')) (document.activeElement?.closest?.('#sheet button, #sheet a') || sheet.querySelector('button'))?.click(); if (hit('start') && m === 'pause') DO.resume(); }
  was = n;
}

// ---------- the clock ----------
function tick(dt) {
  if (mode === 'play') { g.left = press.left.size > 0; g.right = press.right.size > 0; g.pulling = press.pull.size > 0; } else hands(g, 0.85);
  for (const e of step(g, dt).splice(0)) hear(e);
  const s = scene(g); if (music.scene !== s) setScene(s, NIGHT[s]?.rain ?? 0.9);
  if ((bolt -= dt) < 0) { bolt = 16 + Math.random() * 26; if (s === 'chase' || (NIGHT[s] && NIGHT[s].rain > 0.55)) { view.flash = 1; if (mode === 'play') play('bolt'); } }
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; pads(); if (api.still) return;
  const paused = mode === 'pause';
  if (!paused) { if (slow > 0) slow -= dt; acc += dt * (slow > 0 ? 0.25 : 1); while (acc >= 1 / 60) { acc -= 1 / 60; tick(1 / 60); } band(dt); }
  view.beat = music.beat || 0; view.draw(g, paused ? 0 : dt, { best: best() });
}
const fit = () => view.size(innerWidth, innerHeight, devicePixelRatio || 1);
const api = window.tilt = { get g() { return g; }, set g(v) { g = v; }, get mode() { return mode; }, view, music, DO, hear, tick, band, fit, still: false, RED };
addEventListener('resize', () => api.still || fit());
document.addEventListener('visibilitychange', () => { if (document.hidden) { DO.pause(); sleep(); } });
addEventListener('blur', () => { clear(); DO.pause(); });
setScene('office', NIGHT.office.rain); fit(); DO.title(); requestAnimationFrame(frame);
