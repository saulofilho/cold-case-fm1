// TILT: the table without its moving parts, painted once by code into two layers:
//   ink  what is always seen: 1 paper, 2 ink (it also covers the city behind it)
//   tex  tone, 0 to 1: dithered against the light of the frame
//   cut  strokes: each has the light it needs to show, and then it shows whole, never as dots
// The last two are the city, and the city is only there where light falls on it.
import { Pix, PAPER, INK, rng } from '../../cold-deck/js/pix.js';
import { W, H, walls, slings, drawers, grave, phone, suspect } from './table.js';

export function paint(font) {
  const ink = new Pix(W, H), tex = new Float32Array(W * H), cut = new Float32Array(W * H).fill(9), r = rng(1955);
  const t = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) tex[y * W + x] = Math.max(tex[y * W + x], v); };
  const s = (x, y, v) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) cut[y * W + x] = v; };
  const wipe = (x, y, w, h, v = 0) => { for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) { tex[j * W + i] = v; cut[j * W + i] = 9; } };
  const row = (x0, x1, y, v) => { for (let x = x0; x <= x1; x++) s(x, y, v); };
  const col = (x, y0, y1, v) => { for (let y = y0; y <= y1; y++) s(x, y, v); };

  // ---- the sky: a thin moon behind long clouds
  for (let y = 8; y < 90; y++) for (let x = 8; x < 202; x++) {
    const m = Math.hypot(x - 46, y - 56), n = Math.sin(x * 0.05 + y * 0.31) + Math.sin(x * 0.023 - y * 0.17 + 2);
    if (n > 0.85) t(x, y, 0.55 * (n - 0.75));
    if (m < 12 && n < 0.95 && Math.hypot(x - 51, y - 53) > 10.5) ink.set(x, y, PAPER); else if (m < 24) t(x, y, 0.6 * (1 - m / 24));
  }
  // ---- the skyline: two rows of buildings, the near one with its windows
  let x = 8;
  while (x < 188) { const w = 9 + (r() * 12 | 0), top = 72 + (r() * 26 | 0); wipe(x, top, w, 178 - top); row(x, x + w - 1, top, 0.42); col(x, top, 176, 0.62); if (r() < 0.4) col(x + (w >> 1), top - 7, top, 0.45); x += w; }
  x = 8;
  while (x < 188) {
    const w = 15 + (r() * 14 | 0), top = 112 + (r() * 26 | 0); wipe(x, top, w, 178 - top);
    row(x, x + w - 1, top, 0.22); row(x + 1, x + w - 2, top + 2, 0.55); col(x, top, 176, 0.36); col(x + w - 1, top, 176, 0.5);
    for (let j = top + 6; j < 172; j += 7) for (let i = x + 3; i < x + w - 3; i += 5) { const on = r() < 0.26; for (let b = 0; b < 4; b++) for (let a = 0; a < 2; a++) s(i + a, j + b, on ? 0.24 : 9); }
    x += w;
  }
  // ---- the wet street: cobbles that grow as they come nearer
  let y = 178, h = 3;
  for (let k = 0; y < H; k++) {
    const w = h * 2.2;
    for (let a = -w * (k % 2) / 2; a < W + w; a += w) { const need = 0.3 + 0.55 * r(); for (let i = 0; i <= w; i++) { const u = i / w * 2 - 1, d = y + h * 0.75 * u * u * u * u; s(a + i, d, need); } }
    y += h; h = Math.min(9, h * 1.09);
  }
  for (let j = 180; j < H; j++) for (const [cx, w] of [[84, 5], [126, 5], [103, 7]]) for (let i = -w; i <= w; i++) if ((j * 3 + i * 7 + (Math.sin(j * 0.9) * 4 | 0)) % 5 < 2) t(cx + i + Math.sin(j * 0.35) * 2, j, 0.5 * (1 - (j - 180) / 190)); // the lamps, in the water
  // the room without walls around the man who will talk: a tiled floor
  for (let j = -24; j <= 24; j++) for (let i = -28; i <= 28; i++) if (Math.hypot(i, j * 1.15) < 27) { const u = i * 0.978 - j * 0.208, v = i * 0.208 + j * 0.978; wipe(suspect.x + i, suspect.y + j, 1, 1, ((u + 700) % 11 < 1 || (v + 700) % 11 < 1) ? 0 : 0.1); if ((u + 700) % 11 < 1 || (v + 700) % 11 < 1) s(suspect.x + i, suspect.y + j, 0.62); }

  // ---- what stands: walls in ink, brick inside them, a paper edge
  const solid = new Pix(W, H);
  for (const w of walls) solid.poly(w.p, INK);
  for (const q of slings) solid.poly(q.p, INK);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!solid.get(i, j)) continue;
    let edge = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < W && Y < H && !solid.get(X, Y)) edge = true; }
    if (edge) { ink.set(i, j, PAPER); tex[j * W + i] = 0; cut[j * W + i] = 9; continue; }
    const c = j >> 2, m = j % 4 === 0 || (i + (c % 2) * 4) % 8 === 0;
    tex[j * W + i] = 0; cut[j * W + i] = m ? (Math.sin(i * 0.13 + 1) + Math.sin(j * 0.071 + i * 0.04) + Math.sin(j * 0.19) > 0.9 ? 0.2 : 0.55) : 9; // brick, in patches
  }
  // the records office and the bar: the word on each front, one letter behind each target
  const letter = (ch, a, b) => { ink.rect(a - 2, b - 3, 5, 7, INK); const f = font[ch]; for (let i = 0; i < 15; i++) if (f[i] === '1') ink.set(a - 1 + i % 3, b - 2 + (i / 3 | 0), PAPER); };
  for (const d of drawers) letter(d.ch, Math.round(d.x - 3), Math.round(d.y - 10));
  // windows up in the records office
  for (const [a, b] of [[31, 104], [31, 114], [31, 124], [38, 114], [38, 124], [45, 124]]) { ink.rect(a, b, 4, 6, INK); ink.frame(a, b, 4, 6, PAPER); }
  ink.rect(139, 116, 24, 11, INK);
  // the storm drain, where the night ends
  for (let j = 350; j < H; j++) for (let i = 24; i < 170; i++) { tex[j * W + i] = 0; cut[j * W + i] = 9; if (j === 350 || (i % 6 < 2 && j > 351)) ink.set(i, j, PAPER, j === 350 ? 16 : 8); }

  // ---- the grave: a stone, the hole and the earth beside it
  const { x: gx, y: gy } = grave;
  ink.ell(gx, gy, 10, 7.5, PAPER); ink.ell(gx, gy, 9, 6.5, INK);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28; ink.set(gx + Math.cos(a) * (11 + r() * 3), gy + Math.sin(a) * (8 + r() * 2.5), PAPER); }
  ink.poly([[gx - 6, gy - 9], [gx - 6, gy - 17], [gx - 4, gy - 20], [gx + 4, gy - 20], [gx + 6, gy - 17], [gx + 6, gy - 9]], PAPER);
  ink.poly([[gx - 5, gy - 9], [gx - 5, gy - 17], [gx - 3, gy - 19], [gx + 3, gy - 19], [gx + 5, gy - 17], [gx + 5, gy - 9]], INK);
  ink.rect(gx - 1, gy - 17, 1, 6, PAPER); ink.rect(gx - 3, gy - 15, 5, 1, PAPER);
  // ---- the hole at the foot of the phone booth (the booth itself shakes, so view.js draws it)
  ink.ell(phone.x, phone.y, 8.5, 6.5, PAPER); ink.ell(phone.x, phone.y, 7.5, 5.5, INK);
  return { ink, tex, cut };
}
