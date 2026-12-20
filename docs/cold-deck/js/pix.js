// COLD DECK: an indexed pixel buffer and the few ways to draw into it. Pure: runs the same in the browser and in
// Node (the golden check hashes these buffers), so no canvas here; toCanvas() is the only door to the page.

// the palette: COLD CASE's paper, ink and grey, and blood as the one colour
export const PAL = [null, '#ece6d6', '#0b0b0c', '#8d887d', '#d3121c', '#3b3832', '#c9c1ac'];
export const T = 0, PAPER = 1, INK = 2, GREY = 3, RED = 4, DARK = 5, SHADE = 6;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x, y, level) => BAYER[(y & 3) * 4 + (x & 3)] < level; // level 0..16

// a tiny seeded random (mulberry32), so every texture is the same on every run
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Pix {
  constructor(w, h, c = T) { this.w = w; this.h = h; this.d = new Uint8Array(w * h).fill(c); this.ox = 0; this.oy = 0; }
  at(ox, oy) { this.ox = ox; this.oy = oy; return this; } // draw from here on with this origin
  set(x, y, c, level = 16) {
    x = Math.floor(x) + this.ox; y = Math.floor(y) + this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    if (level < 16 && !dith(x, y, level)) return;
    this.d[y * this.w + x] = c;
  }
  get(x, y) {
    x += this.ox; y += this.oy;
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? T : this.d[y * this.w + x];
  }
  rect(x, y, w, h, c, level = 16) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c, level); }
  frame(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c, level = 16) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.set(x0, y0, c, level);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // a filled ellipse; pixel centres inside it are set
  ell(cx, cy, rx, ry, c, level = 16) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) this.set(x, y, c, level);
      }
  }
  // any shape: inside(u, v) on [-1, 1]², sampled at pixel centres of the box
  shape(x0, y0, w, h, inside, c, level = 16) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (inside(((x + 0.5) / w) * 2 - 1, ((y + 0.5) / h) * 2 - 1)) this.set(x0 + x, y0 + y, c, level);
  }
  // a filled polygon, [[x, y], ...], even-odd at pixel centres
  poly(pts, c, level = 16) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c, level);
    }
  }
  // a bitmap of strings ('#' = c), optionally turned half round
  bits(rows, x, y, c, flip = false) {
    const h = rows.length;
    rows.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch !== '#') return;
      if (flip) this.set(x + r.length - 1 - i, y + h - 1 - j, c); else this.set(x + i, y + j, c);
    }));
  }
  // a glyph of masks: one number a row, `width` bits, high bit on the left
  glyph(rows, width, x, y, c, flip = false) {
    const h = rows.length;
    rows.forEach((m, j) => { for (let i = 0; i < width; i++) if (m & (1 << (width - 1 - i))) {
      if (flip) this.set(x + width - 1 - i, y + h - 1 - j, c); else this.set(x + i, y + j, c);
    } });
  }
  // paste another buffer (its T pixels are see-through), optionally turned half round
  blit(src, x, y, flip = false) {
    for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
      const c = src.d[j * src.w + i];
      if (c === T) continue;
      if (flip) this.set(x + src.w - 1 - i, y + src.h - 1 - j, c); else this.set(x + i, y + j, c);
    }
  }
  // a colour swap inside a box
  swap(x, y, w, h, from, to, level = 16) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.get(i, j) === from) this.set(i, j, to, level);
  }
  // FNV-1a over the pixels, for the golden check
  hash() {
    let h = 0x811c9dc5;
    for (const b of this.d) { h ^= b; h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }
}

// the page's door: a canvas scaled by `s` whole pixels a cell
export function toCanvas(p, s = 1, cv = document.createElement('canvas')) {
  cv.width = p.w * s; cv.height = p.h * s;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(p.w, p.h);
  const rgb = PAL.map((h) => h && [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  for (let i = 0; i < p.d.length; i++) {
    const c = rgb[p.d[i]];
    if (!c) continue;
    img.data.set([c[0], c[1], c[2], 255], i * 4);
  }
  if (s === 1) { ctx.putImageData(img, 0, 0); return cv; }
  const tmp = document.createElement('canvas');
  tmp.width = p.w; tmp.height = p.h;
  tmp.getContext('2d').putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, p.w * s, p.h * s);
  return cv;
}
