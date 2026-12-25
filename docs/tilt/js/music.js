// TILT: the band plays the night, and the table plays with the band.
// The instruments are THE FILES' (band.js, a classic script): brushes, upright bass, electric piano, muted horn.
// Every lamp, file and glass sounds a note of the chord the band is on, so the ball improvises and is never wrong.
// The scene beside the table moves only on these events, as in the firmware.
/* global ac:writable, G, Q, E, S, ev, rnd, kick, snare, swish, cym, bass, rhodes, horn, siren, thunder, bell, nsrc, biq, initAudio, setRain, musClock:writable, beatPos:writable, frameN:writable, rainStepped:writable */
const C = (root, ...tones) => ({ root, tones }); // root for the bass; tones for the piano, around middle C
const Cm9 = C(36, 58, 62, 63, 67), CmM7 = C(35, 59, 62, 63, 67), Cm7 = C(34, 58, 63, 67, 70), Cm6 = C(33, 57, 60, 63, 67), Ab7 = C(32, 54, 60, 63, 68), D5 = C(38, 56, 60, 62, 65),
  G7 = C(31, 53, 56, 59, 65), Fm7 = C(29, 56, 60, 63, 68), Db7 = C(37, 53, 56, 59, 63), AbM = C(32, 55, 60, 63, 67), F9 = C(29, 57, 60, 63, 67), Bd = C(35, 53, 56, 59, 62);
const SONG = {
  office: { bpm: 76, plan: [Cm9, Ab7, D5, G7] }, alley: { bpm: 80, plan: [Cm9, CmM7, Cm7, Cm6] }, car: { bpm: 88, plan: [Fm7, Fm7, Db7, G7] },
  club: { bpm: 100, plan: [Cm7, F9, AbM, G7] }, station: { bpm: 72, plan: [Cm6, Db7, Cm6, Bd] }, cemetery: { bpm: 66, plan: [Fm7, Cm9, D5, G7] }, chase: { bpm: 138, plan: [Cm9, Cm7, Ab7, G7] },
};
const RIFF = [[7, 10, 12, 10], [12, 11, 7, 3], [3, 5, 6, 7], [15, 14, 12, 7], [7, 6, 5, 3, 0], [0, 3, 7, 14]]; // the horn, in semitones over C

export const music = { on: false, scene: 'office', sound: true, heat: 0 };
let t0 = 0, spb = 60 / 76, next = 0, chord = Cm9, clockless = 0, song = 'office', soloIn = 3;
const live = () => ac && ac.state === 'running';
const now = () => (live() ? ac.currentTime : clockless);
const N = (fn, kind, t, v, m) => { if (live()) fn(); else { ev(t, kind, v, m); if (['kick', 'snare'].includes(kind)) ev(t, 'drums', v); } };

function bar(n, t) { // one bar of four beats, written as it is played
  const s = SONG[song], c = s.plan[n % 4], after = s.plan[(n + 1) % 4], q = spb, sw = q * 0.64, j = () => rnd(-0.012, 0.012), fast = song === 'chase', hot = music.heat;
  ev(t, 'chord', 1, n); ev(t, 'bar', 1, n);
  // the bass walks: root, up through the chord, and a half step into what comes next
  const up = after.root > c.root ? -1 : 1, walk = [c.root, c.root + 7, c.root + 12, after.root + up];
  if (fast || hot > 0.3) walk.forEach((m, i) => { const at = t + i * q + j(); N(() => bass(at, m, 0.75 + rnd(0, 0.1), q * 0.9), 'bass', at, 0.8, m); });
  else for (const [i, m] of [[0, walk[0]], [2, walk[n % 2 ? 3 : 1]]]) { const at = t + i * q + j(); N(() => bass(at, m, 0.78, q * 1.8), 'bass', at, 0.8, m); }
  // brushes
  for (let i = 0; i < 4; i++) {
    const at = t + i * q + j(); if (live()) swish(at, q * 0.8, 0.05 + (i % 2) * 0.03);
    if (i % 2) N(() => snare(at, 0.3), 'snare', at, 0.55); if (!i || fast) N(() => kick(at, 0.42), 'kick', at, 0.9);
    if (live() && (hot > 0.15 || fast)) { cym(at, 0.3, 0.09); if (i % 2) cym(at + sw, 0.2, 0.06); }
  }
  // the piano leans on the off beats
  const comp = fast ? [0.64, 2.64] : n % 2 ? [1.64] : [0, 2.64];
  for (const b of comp) c.tones.forEach((m, i) => { const at = t + b * q + i * 0.011 + j() / 2; N(() => rhodes(at, m, 0.34 + rnd(0, 0.12), q * (fast ? 0.4 : 1.3)), 'piano', at, 0.5, m); });
  // the horn waits, then says something short
  if (--soloIn <= 0) { soloIn = 2 + (Math.random() * 3 | 0); phrase(t + q * (n % 2 ? 1 : 0.64), 60, 0.55); }
}
function phrase(t, base, v) { let at = t; for (const k of RIFF[Math.random() * RIFF.length | 0]) { const d = spb * [0.36, 0.64, 1][Math.random() * 3 | 0], h = at; N(() => horn(h, base + k, v, d * 0.95), 'horn', h, 0.7, base + k); at += d; } }

export async function wake() {
  if (!ac) { initAudio(); G.out.gain.value = music.sound ? 0.6 : 0; }
  if (ac.state !== 'running') await ac.resume().catch(() => {});
  restart();
}
export function sleep() { if (ac && ac.state === 'running') ac.suspend(); }
export function setSound(on) { music.sound = on; if (ac) G.out.gain.setTargetAtTime(on ? 0.6 : 0, ac.currentTime, 0.05); }
let wasLive = false;
function restart() { if (live() === wasLive) return; wasLive = live(); Q.length = 0; t0 = now() + 0.08; next = 0; }
export function setScene(s, rain) { music.scene = s; if (rain !== undefined) setRain(rain); }

export function tick(dt, moving = true) {
  clockless += dt; restart(); const at = now();
  if (at > t0 + (next + 1) * 4 * spb) { t0 = at + 0.05; next = 0; } // the page was away
  while (t0 + next * 4 * spb < at + 0.18) {
    if (song !== music.scene) { t0 += next * 4 * spb; next = 0; song = music.scene; spb = 60 / SONG[song].bpm; }
    bar(next, t0 + next * 4 * spb); next++;
  }
  for (let i = Q.length - 1; i >= 0; i--) {
    const q = Q[i]; if (q.t > at) continue; Q.splice(i, 1);
    if (q.k === 'chord') { E.chord = 1; E.chordIdx = q.m % 4; chord = SONG[song].plan[q.m % 4]; } else if (q.k === 'bar') { /* the downbeat */ } else { E[q.k] = Math.max(E[q.k] || 0, q.v); if (q.k === 'horn') E.hornM = q.m; if (q.k === 'bass') E.bassM = q.m; if (q.k === 'piano') { E.keys.push(q.m); setTimeout(() => E.keys.shift(), 250); } }
  }
  const d = Math.pow(0.05, dt); for (const k of ['drums', 'bass', 'piano', 'horn', 'kick', 'snare', 'bell', 'chord', 'siren']) E[k] *= d;
  if (moving) { frameN++; rainStepped = false; musClock += dt; beatPos = Math.max(0, (at - t0) / spb); }
  music.beat = beatPos; music.heat = Math.max(0, music.heat - dt * 0.05);
}

// ---------- the table's own noises, and the notes it plays ----------
function click(f, v, d = 0.03, q = 1.4) { const t = ac.currentTime, n = nsrc(t, d * 5), b = biq('bandpass', f * rnd(0.9, 1.1), q), g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t, d / 2); n.connect(b).connect(g).connect(G.sum); }
function thud(f, v, d = 0.08) { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * rnd(0.95, 1.05), t); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + d); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t, d / 2); o.connect(g).connect(G.sum); o.start(t); o.stop(t + d * 5); }
function hiss(v, from, to, d) { const t = ac.currentTime, n = nsrc(t, d + 0.1), b = biq('bandpass', from, 0.8), g = ac.createGain(); b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.2); g.gain.linearRampToValueAtTime(0, t + d); n.connect(b).connect(g).connect(G.sum); }
function ringer() { const t = ac.currentTime; for (const k of [0, 0.45]) for (const f of [1180, 1480]) { const o = ac.createOscillator(), g = ac.createGain(), a = ac.createOscillator(), h = ac.createGain(); o.frequency.value = f; a.type = 'square'; a.frequency.value = 22; h.gain.value = 0.018; g.gain.value = 0; a.connect(h).connect(g.gain); o.connect(g).connect(G.city); o.start(t + k); a.start(t + k); o.stop(t + k + 0.32); a.stop(t + k + 0.32); } }
const tone = (i, up = 12) => chord.tones[i % 4] + up + 12 * Math.floor(i / 4);
let run = 0;
const PLAY = {
  up() { click(1500, 0.32, 0.02); thud(150, 0.12, 0.04); }, down() { click(900, 0.12, 0.02); },
  flick(e) { click(2200, Math.min(0.4, e.v / 1200), 0.02); }, knock(e) { click(1300, Math.min(0.22, e.v / 1800), 0.018, 2); },
  lamp(e) { rhodes(ac.currentTime, tone(e.i + (run++ % 2 ? 1 : 0)), 0.85, 0.35); thud(120, 0.2); }, sling() { snare(ac.currentTime, 0.6); },
  drawer(e) { click(500, 0.6, 0.05, 1); thud(90, 0.3); rhodes(ac.currentTime + 0.02, tone(e.i, 0), 0.8, 0.5); }, drink(e) { bell(ac.currentTime, tone(e.i, 24), 1.1); click(4200, 0.12, 0.015, 5); },
  suspect() { bass(ac.currentTime, chord.root + 12, 1, 0.4); snare(ac.currentTime, 0.5); }, turn() { cym(ac.currentTime, 0.32, 0.03); },
  lane(e) { bell(ac.currentTime, tone(e.i, 12), 0.8); }, lap() { hiss(0.16, 400, 1800, 0.5); const t = ac.currentTime; horn(t, chord.tones[2], 0.7, 0.14); horn(t + 0.15, chord.tones[3], 0.8, 0.3); },
  launch(e) { hiss(0.1 + 0.2 * e.v, 300, 2400, 0.4); thud(70, 0.4, 0.12); }, spit() { thud(110, 0.35); hiss(0.1, 800, 300, 0.15); }, steam() { hiss(0.4, 5200, 2600, 0.7); thud(60, 0.4, 0.15); },
  grave() { thud(55, 0.6, 0.3); bell(ac.currentTime + 0.1, 48, 1.2); }, ring() { ringer(); }, phone() { click(1800, 0.4, 0.02); }, dead() { thud(420, 0.05, 0.4); }, clue(e) { const t = ac.currentTime; rhodes(t, tone(4), 0.7, 0.2); rhodes(t + 0.09, tone(5), 0.7, 0.4); },
  spotted() { const t = ac.currentTime; [0, 1, 2, 3].forEach((i) => rhodes(t + i * 0.06, tone(i + 2), 0.9, 0.3)); snare(t, 0.7); },
  found() { const t = ac.currentTime + 0.05; chord.tones.forEach((m, i) => rhodes(t + i * 0.05, m, 0.8, 1.4)); cym(t, 0.8, 0.5, 280); phrase(t + 0.3, 60, 0.85); }, three() { const t = ac.currentTime; [4, 5, 6, 7].forEach((i, k) => bell(t + k * 0.09, tone(i, 0), 0.8)); },
  scene(e) { if (e.scene === 'chase') { siren(ac.currentTime); } }, skill() { bell(ac.currentTime, tone(7, 0), 1.2); }, extra() { const t = ac.currentTime; [60, 63, 67, 72].forEach((m, i) => bell(t + i * 0.12, m, 1)); },
  closed() { const t = ac.currentTime; thud(60, 0.7, 0.3); click(900, 0.6, 0.06); [48, 55, 60, 63, 67, 74].forEach((m, i) => rhodes(t + 0.25 + i * 0.07, m, 0.9, 3)); horn(t + 0.7, 79, 0.9, 1.6); thunder(t + 0.2); },
  back() { hiss(0.2, 500, 1400, 0.4); }, drain(e) { thud(65, 0.5, 0.4); hiss(0.25, 1800, 300, 0.7); if (e.last) { const t = ac.currentTime; [67, 66, 63, 60].forEach((m, i) => horn(t + 0.25 + i * 0.28, m, 0.7, i === 3 ? 0.9 : 0.26)); } },
  nudge() { thud(80, 0.4, 0.1); }, tilt() { thunder(ac.currentTime); thud(45, 0.8, 0.5); }, bolt() { thunder(ac.currentTime + 0.25); }, over() { bell(ac.currentTime, 48, 1.4); bell(ac.currentTime + 1.2, 48, 1); }, pick() { click(1600, 0.3, 0.02); },
};
export function play(k, e = {}) { if (['lamp', 'drawer', 'drink', 'suspect', 'lap', 'spotted', 'clue'].includes(k)) music.heat = Math.min(1, music.heat + 0.08); if (live() && music.sound && PLAY[k]) PLAY[k](e); }
