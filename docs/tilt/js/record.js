// TILT: runs in the page to make the README's pictures; the hands play. See tilt/tools/catch.mjs.
import { create, step, hands, SCENES } from './sim.js';
const T = window.tilt, view = document.querySelector('#view');
const send = (c, name) => new Promise((ok) => c.toBlob(async (b) => { await fetch(`http://127.0.0.1:8882/${name}.png`, { method: 'POST', mode: 'no-cors', body: b }); ok(); }));
function night(seed, n, todo) { T.DO.start(); T.still = true; T.view.clear(); const g = create(seed); g.scene = n; g.todo = todo; g.score = 48250; if (n === 6) { g.hide = 'lamps'; g.moveIn = 7; g.queue = [0.9, 1.8]; } T.g = g; return g; }
function go(g, secs, each) { for (let t = 0; t < secs; t += 1 / 60) { hands(g, 1); for (const e of step(g).splice(0)) T.hear(e); T.music.scene = SCENES[g.scene]; T.band(1 / 60); T.view.beat = T.music.beat; T.view.draw(g, 1 / 60, { best: 120000 }); each?.(t); } }
const shot = () => { const c = document.createElement('canvas'); c.width = view.width; c.height = view.height; c.getContext('2d').drawImage(view, 0, 0); return c; };
export async function all(seed = 8, secs = 12) {
  T.still = true; T.view.size(700, 720, 1);
  go(night(5, 1, 6), 6.4); await send(view, 'table');
  // the card: the table on the right, the name on the left
  go(night(seed, 6, 3), 6.2); const s = shot(), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 630; x.imageSmoothingEnabled = false; x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, 1200, 630);
  x.drawImage(s, 0, 20, s.width, 630, 470, 0, s.width, 630); const n = T.view.title('TILT', 12); x.drawImage(n, 66, 190); x.fillStyle = '#d3121c'; x.fillRect(400, 286, 24, 24); x.fillStyle = '#ece6d6'; x.font = '32px PRECINCT'; x.fillText('Pinball in the', 66, 380); x.fillText('COLD CASE city', 66, 420); await send(c, 'card');
  // the film: 15 frames a second
  const frames = []; let next = 0, g = night(seed, 6, 3); T.view.size(348, 360, 1); go(g, secs, (t) => { if (t >= next) { next += 1 / 15; frames.push(shot()); } });
  for (let i = 0; i < frames.length; i++) await send(frames[i], `play-${String(i).padStart(3, '0')}`);
  return frames.length;
}
