// The shape of the swamp, as plain functions: no graphics here. js/terrain.js folds this into the land behind the beach.
import { SWAMP } from './data/swamp.js';
import { shut } from './lake.js';
import { clamp, lerp, smooth, noise } from './util.js';

// Everything south of the pines and east of the lake's hills.
export const within = (x, z) => x > -36 && z > 40;
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const oval = (x, z, [cx, cz, rx, rz]) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz);
const line = (x, z, path) => { let d = 99; for (let i = 1; i < path.length; i++) { const [ax, az] = path[i - 1], [bx, bz] = path[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; };

// Steps to the water's edge: below 0 is water. eye: the same, for the sinkhole alone.
let mx, mz, memo;
export function shore(x, z) {
  if (x === mx && z === mz) return memo; mx = x; mz = z; if (x < -50 || z < 30 || z > 170 || x > 110) return memo = { e: 99, eye: 99 };
  let e = 99; for (const o of SWAMP.water) e = melt(e, oval(x, z, o), 5); e += (noise(x * .17 + 3, z * .17) - .5) * 2.4;
  const eye = oval(x, z, SWAMP.eye) + (noise(x * .35, z * .35 + 5) - .5) * .9, c = SWAMP.channels[0];
  return memo = { e: Math.min(e, eye, line(x, z, c.path) - c.w), eye };
}
const isle = (x, z) => { let h = -9; for (const [ix, iz, rx, rz, top] of SWAMP.isles) { if (Math.abs(x - ix) > 9 || Math.abs(z - iz) > 9) continue; h = Math.max(h, top - (top + 1.2) * (((x - ix) / rx) ** 2 + ((z - iz) / rz) ** 2)); } return h; };
// How far the rock rim round the sinkhole reaches here: 0 to 1.
const rim = (x, z) => { const [cx, cz, rx, rz] = SWAMP.eye; return smooth(1, .8, Math.hypot((x - cx) / (rx + 6), (z - cz) / (rz + 5.6))) * smooth(104.4, 106, z); };
export const trail = (x, z) => line(x, z, SWAMP.trail);
// How trodden the ground is: 1 on the path, 0 a step beside it.
export const worn = (x, z) => x < -2 || x > 16 || z < 11 || z > 50 ? 0 : smooth(1.7, .7, trail(x, z) + (noise(x * 1.1, z * 1.1) - .5) * .9) * smooth(11, 16, z);
// How far this spot belongs to the swamp rather than the shore: 0 to 1.
export const belongs = (x, z) => smooth(32, 43, z) * smooth(-41, -34, x);
export function carve(x, z, h) {
  const k = belongs(x, z), path = z > 12 && z < 46 ? worn(x, z) : 0; if (path) h = lerp(h, Math.min(h, 1.5), path * .7); if (!k) return h;
  const { e, eye } = shore(x, z), far = smooth(9, 26, e); let g = .12 + clamp(e, 0, 8) * .06 + noise(x * .15, z * .15) * .45 * smooth(1, 5, e) + far * (1.2 + 3 * noise(x * .06 + 4, z * .06));
  const r = rim(x, z); if (r > 0) g += r * smooth(.7, 2.6, e) * (3 + 2.2 * noise(x * .25, z * .25 + 7));
  h = lerp(h, g, k); if (e >= 0) return Math.min(h, .1 + e * .32 + Math.max(0, e - 1.2) * 4);
  const a = -e; let b = -(a * .26 + 1.9 * smooth(3, 12, a)); if (z < 66) b = Math.max(b, lerp(-1.35, b, smooth(60, 66, z)) - .1 * noise(x * .4, z * .4)); // shallow under the village
  if (z > 97 && Math.abs(x - 14) < 2.7) b = Math.min(b, -1.5 * smooth(0, 1.2, a) * smooth(2.7, 1.4, Math.abs(x - 14)) * smooth(97, 101, z)); if (eye < 0) b = Math.min(b, -(.5 + 5 * smooth(.2, 3.4, -eye))); b += (noise(x * .4, z * .4) - .5) * .2 * smooth(1, 4, a);
  const i = isle(x, z); return Math.max(b, i + (noise(x * .5, z * .5) - .5) * .2 * smooth(-.6, .1, i));
}
export function sample(x, z, h) {
  const { e, eye } = shore(x, z), i = e < 0 && h > .04; /* an island counts as shore */
  return { h, swamp: true, t: i ? .5 + h * 4 : e, q: i ? -3 : e - 9 - 3 * noise(x * .08 + 9, z * .08), west: smooth(-4, -10, x), east: smooth(42, 48, x), spring: smooth(4, 0, eye), rim: rim(x, z), worn: worn(x, z), patch: noise(x * .22 + 40, z * .22 + 9), d: 99, marsh: 0 };
}
export const cleared = (x, z) => SWAMP.open.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
// Round things in the water that boats and casts go around. js/marsh.js adds the mirrors.
export const posts = [...SWAMP.cypress, ...SWAMP.mangroves];
export const clearOf = (x, z, r) => posts.every(o => (x - o[0]) ** 2 + (z - o[1]) ** 2 > (o[2] + r) ** 2);
export const inEye = (x, z) => z > 105.4 && x > 2 && x < 26;
export const sails = (x, z) => shore(x, z).e < -.6 && clearOf(x, z, .9) && !(shut.roots && z > 102.6 && Math.abs(x - 14) < 5);
// Rock rings the Blue Eye: only a boat gets in, once the roots have let go.
export const walled = (x, z) => { const [cx, cz, rx, rz] = SWAMP.eye; return z > 105.4 && Math.hypot((x - cx) / (rx + 5.4), (z - cz) / (rz + 5)) < 1 && (shore(x, z).e > .9 || shut.roots); };
// The way in from the beach: thick scrub on either side keeps you to the path.
export const passage = (x, z) => z > 20 && z < 42 && trail(x, z) < 3.4;
export const standable = (x, z) => { const B = SWAMP.bounds; return passage(x, z) || x > B.x[0] && x < B.x[1] && z > B.z[0] && z < B.z[1]; };
