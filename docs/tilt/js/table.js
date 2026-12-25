// TILT: the shape of the table, in pixels: 208 wide, 360 deep, y goes down.
// The ball bounces off these walls and the painter fills the same ones in, so they can never disagree.
export const W = 208, H = 360, R = 4.5;

const ARCH = { x: 105, y: 102, rx: 97, ry: 94 };
const curve = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (a + ((b - a) * i) / n) * Math.PI / 180;
  return [ARCH.x + ARCH.rx * Math.cos(t), ARCH.y + ARCH.ry * Math.sin(t)];
});
const flip = (list, axis) => list.map(([x, y]) => [axis * 2 - x, y]);
const MID = 96, BLOCKS = 96.5;

// the two buildings: the records office on the left, the bar on the right; each has a slanted front
const block = [[25, 96], [28, 90], [33, 92], [62, 134], [62, 142], [27, 178], [25, 176]];
const guide = [[21, 262], [22, 260.5], [23, 262], [23, 291], [58, 312], [57, 322], [21, 301]];
const sling = [[36, 254], [36, 283], [56, 295]];
// what comes down the side streets is turned in towards the flippers, not into the gutter
const kerb = [[8, 204], [17, 231], [17, 236], [8, 250]];
const post = (x) => [[x - 1.5, 48], [x, 46], [x + 1.5, 48], [x + 1.5, 61], [x, 63], [x - 1.5, 61]];

export const walls = [
  { id: 'left', p: [[-20, -20], [105, -20], ...curve(270, 180, 40), [8, 400], [-20, 400]] },
  { id: 'right', p: [[228, -20], [105, -20], ...curve(270, 360, 40), [202, 400], [228, 400]] },
  { id: 'records', p: block }, { id: 'bar', p: flip(block, BLOCKS) },
  { id: 'guide', p: guide }, { id: 'guide', p: flip([[17, 262], [20, 260.5], ...guide.slice(2, 6), [17, 299]], MID) },
  { id: 'kerb', p: kerb }, { id: 'kerb', p: flip(kerb, 97) },
  ...[78, 96, 114, 132].map((x) => ({ id: 'post', p: post(x) })),
  { id: 'lane', p: [[186, 121], [187.5, 118], [189, 121], [189, 400], [186, 400]] },
  { id: 'floor', p: [[189, 346], [202, 346], [202, 400], [189, 400]] },
];
export const slings = [sling, flip(sling, MID)].map((p, i) => {
  const dx = p[2][0] - p[0][0], dy = p[2][1] - p[0][1], l = Math.hypot(dx, dy), s = i ? 1 : -1;
  return { p, face: [p[0], p[2]], out: [(-s * dy) / l, (s * dx) / l] };
});
// one way: out of the shooter lane, never back into it
export const gate = { a: [187.5, 118], b: [202, 104], n: [-0.695, -0.719] };

// angles are measured from straight out towards the middle; down is positive
export const flippers = [{ x: 62, y: 318, s: 1, len: 28 }, { x: 130, y: 318, s: -1, len: 28 }];
export const REST = 0.5, UP = -0.52;

export const lamps = [{ x: 84, y: 98, r: 10 }, { x: 126, y: 98, r: 10 }, { x: 103, y: 130, r: 10 }];
export const lanes = [87, 105, 123].map((x, i) => ({ x, y: 55, ch: '3AM'[i] }));
export const suspect = { x: 97, y: 188, r: 8 };
export const grave = { x: 36, y: 216, r: 6 };
export const phone = { x: 160, y: 214, r: 6 };
export const spinner = { x: 16.5, y: 138, w: 9 };
export const laps = [{ x: 16.5, a: 8, b: 25, y: 112 }, { x: 177, a: 168, b: 186, y: 112 }];
export const steam = [14.5, 180.5];
export const start = { x: 195.5, y: 341 };

// targets standing on a slanted front: n points out of the wall, u runs along it
function bank(from, to, n, half, word) {
  const dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l];
  const out = u[0] * -u[1] > 0 ? [-u[1], u[0]] : [-u[1], u[0]];
  const k = out[1] < 0 ? [-out[0], -out[1]] : out, gap = l / n;
  return Array.from({ length: n }, (_, i) => {
    const t = gap * (i + 0.5), x = from[0] + u[0] * t, y = from[1] + u[1] * t;
    const at = (a, b) => [x + u[0] * a + k[0] * b, y + u[1] * a + k[1] * b];
    return { x: x + k[0] * 2, y: y + k[1] * 2, u, n: k, half, ch: word[i], p: [at(-half, 0), at(-half, 4), at(half, 4), at(half, 0)] };
  });
}
export const drawers = bank([27, 178], [62, 142], 4, 5, 'CASE');
export const drinks = bank([131, 142], [166, 178], 3, 6, 'BAR');

export const edges = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01);
const off = ([x, y]) => x < 0 || x > W || y < 0 || y > H + 30;
export const segments = walls.flatMap((w) => edges(w.p).filter(([a, b]) => !(off(a) && off(b))).map(([a, b]) => ({ a, b, id: w.id })));
