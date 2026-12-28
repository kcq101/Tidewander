// The shape of the volcanic island and its reef, as plain functions: no graphics here. js/terrain.js folds this into the sea.
import { EMBER } from './data/ember.js';
import { shut } from './lake.js';
import { clamp, lerp, smooth, noise } from './util.js';

const B = EMBER.box, V = EMBER.volcano, K = EMBER.pool, CL = EMBER.climb;
export const within = (x, z) => x > B.x && x < B.x + B.w && z > B.z && z < B.z + B.d;
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const oval = (x, z, [cx, cz, rx, rz]) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz);
// How far off a line of points a spot is, and how far along it: 0 to 1.
const line = (x, z, path) => { let d = 99, at = 0; for (let i = 1; i < path.length; i++) { const [ax, az] = path[i - 1], [bx, bz] = path[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1), q = Math.hypot(x - ax - ux * t, z - az - uz * t); if (q < d) { d = q; at = (i - 1 + t) / (path.length - 1); } } return { d, at }; };

// Everything about a spot that the rest needs, worked out once. e: steps in from the water's edge of the island, below 0 is sea.
let mx, mz, memo;
export function lay(x, z) {
  if (x === mx && z === mz) return memo; mx = x; mz = z; let e = 99; for (const o of EMBER.land) e = melt(e, oval(x, z, o), 6); e = -e + (noise(x * .16 + 11, z * .16) - .5) * 3.4;
  // steps out from the island in a straight line, where e is stretched along the longer side of each ellipse
  let out = 99; if (e < -8) { for (const [cx, cz, rx, rz] of EMBER.land) { const X = (x - cx) / rx, Z = (z - cz) / rz, f = Math.hypot(X, Z); out = Math.min(out, (f - 1) * f / Math.hypot(X / rx, Z / rz)); } out += (noise(x * .1 + 11, z * .1) - .5) * 5; }
  let isle = -9; for (const [ix, iz, rx, rz, top] of EMBER.isles) { const q = Math.hypot((x - ix) / rx, (z - iz) / rz); if (q < 3) isle = Math.max(isle, top - (top + 1.1) * q * q); }
  const r = Math.hypot(x - V.at[0], z - V.at[1]) + (noise(x * .21, z * .21) - .5) * 2.4, up = clamp(1 - r / V.r, 0, 1), k = Math.hypot(x - K[0], z - K[1]) + (noise(x * .5, z * .5 + 3) - .5) * .7;
  const f = line(x, z, EMBER.lava.path), c = line(x, z, CL.path), lw = lerp(...EMBER.lava.w, smooth(.45, .72, f.at)) + (noise(x * .7, z * .7) - .5) * .5;
  return memo = { e, out, isle, r, up, k, lava: f.d - lw, run: f.at, climb: c.d, high: c.at };
}
// How trodden the ground is: 1 on a path, 0 a step beside it.
export const worn = (x, z) => { let d = 9; for (const p of EMBER.trails) d = Math.min(d, line(x, z, p).d); return smooth(1.5, .6, d + (noise(x * 1.1, z * 1.1) - .5) * .8); };
const climbing = p => { const H = CL.h, t = p.high * (H.length - 1), i = Math.min(H.length - 2, Math.floor(t)); return lerp(H[i], H[i + 1], t - i); };
const wide = p => lerp(1.5, CL.top, smooth(.82, 1, p.high)); // half the width of the climb
// The wall round the Kettle: 0 to 1, with a way through at the gate.
const wall = (x, z, p) => smooth(6.7, 8.1, p.k) * smooth(12, 9.6, p.k) * (z > K[1] ? smooth(1.4, 2.3, Math.abs(x - EMBER.gate[0])) : 1);
export function carve(x, z, h) {
  const p = lay(x, z), a = -p.e;
  // under water: a pale shelf, a crest of coral, then the drop to the open sea
  if (a > 0) { const crest = noise(x * .12, z * .12 + 40); let b = -(.12 + a * .2) + .2 * (noise(x * .35, z * .35) - .5) * smooth(1, 3, a); b = Math.max(b, -1.5 - .5 * noise(x * .1 + 5, z * .1)); b = lerp(b, -.62 - .5 * crest, smooth(10, 14, a) * smooth(20, 16, a) * smooth(.3, .55, crest)); b = lerp(b, -5, smooth(15, 28, a > 8 ? p.out : 0)); h = Math.max(h, b); if (p.isle > -4) h = Math.max(h, p.isle > -1.4 ? p.isle + (noise(x * .5, z * .5) - .5) * .2 : -5 + (p.isle + 4) * 1.38); }
  else {
    const e = p.e, [x0, x1, z0, z1] = EMBER.village, flat = smooth(x0 - 3, x0 + 1, x) * smooth(x1 + 3, x1 - 1, x) * smooth(z0 - 4, z0, z) * smooth(z1 + 5, z1, z);
    let g = .06 + Math.min(e, 5) * .2 + .5 * noise(x * .16, z * .16) * smooth(3, 8, e); g = lerp(g, .25 + Math.min(e, 3) * .28, flat);
    // the cone, its crater, and the shoulder where the path ends
    const rough = 1 + (noise(x * .3 + 9, z * .3) - .5) * .34 * smooth(0, .3, p.up) * smooth(V.lip, V.lip + 3, p.r); let cone = V.top * p.up ** 1.55 * rough; const lip = V.top * (1 - V.lip / V.r) ** 1.55; if (p.r < V.lip) cone = lip - (V.lip - p.r) * 1.7;
    g += cone * smooth(0, 3, e); g += wall(x, z, p) * (4.4 + 2.4 * noise(x * .4, z * .4)) * smooth(.4, 2, e) * smooth(4, 0, cone); if (p.climb < 4.5) g = lerp(g, climbing(p), smooth(wide(p) + 1, wide(p) - .3, p.climb));
    if (p.lava < 1.4) { const bed = g - .75; g = p.lava > 0 ? g + .5 * smooth(1.4, .5, p.lava) * smooth(3, 5, e) : lerp(g, Math.max(.18, bed), smooth(.1, -.5, p.lava)); }
    if (p.k < 8 && x < 116) g = lerp(g, p.k < K[2] ? -.1 - (K[2] - p.k) * .5 - 2.6 * smooth(.6, 3.4, K[2] - p.k) : .1 + (p.k - K[2]) * .3, smooth(8, 6.8, p.k)); // the sea lies still inside
    h = g;
  }
  return h;
}
export function sample(x, z, h) {
  const p = lay(x, z), i = p.isle > .02 && p.e < 0; // an islet counts as shore
  return { h, ember: true, t: i ? .6 + p.isle * 5 : p.k < 7.4 && p.e > 0 ? p.k - K[2] : p.e, up: i ? 0 : p.up, isle: i, lava: p.lava, k: p.k, run: p.run, wall: p.e > 0 ? wall(x, z, p) : 0, worn: p.e > 0 ? worn(x, z) : 0, patch: noise(x * .22 + 40, z * .22 + 9), d: 99, marsh: 0 };
}
export const cleared = (x, z) => EMBER.open.some(([a, b, c, d]) => x > a && x < b && z > c && z < d) || Math.hypot(x - K[0], z - K[1]) < 11.5;
export const inPool = (x, z) => Math.hypot(x - K[0], z - K[1]) < 9.4;
// Stones to jump on, in the same shape as the river's: js/river.js.
export const stones = EMBER.stones.map(([x, z, r], i) => ({ x, z, r, tall: 1, top: i < 2 ? 1.25 : .5, tx: 0, tz: 1, lvl: i < 2 ? .8 : 0, hot: i < 2 }));
// Rock no foot gets up, and the gate until the song opens it. Jumps can't cross these either, though they can cross lava.
export function barred(x, z) {
  if (!within(x, z)) return false; const p = lay(x, z); if (p.e < 0 || p.climb < wide(p) - .1) return false;
  return p.up > .1 && p.k > 9 && p.lava > .25 || wall(x, z, p) > .12 || shut.gate && z < EMBER.gate[1] + .9 && p.k < 10;
}
// Lava burns. A stone in it is safe.
export const walled = (x, z) => barred(x, z) || within(x, z) && lay(x, z).lava < .25 && lay(x, z).e > 0 && !stones.some(o => (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r * .8) ** 2);
export const standable = (x, z) => { const Q = EMBER.bounds; return x > Q.x[0] && x < Q.x[1] && z > Q.z[0] && z < Q.z[1]; };
export const clearOf = (x, z, r) => stones.every(o => o.hot || (x - o.x) ** 2 + (z - o.z) ** 2 > (o.r + r) ** 2);
export const afloat = (x, z) => { const S = EMBER.sea; return x > S.x[0] && x < S.x[1] && z > S.z[0] && z < S.z[1]; };
