// The shape of the river valley and the way its water moves, as plain functions: no graphics here.
import { stones } from './ember.js';
import { RIVER } from './data/river.js';
import * as lake from './lake.js';
import { clamp, lerp, smooth, noise } from './util.js';

const DS = .5, C = RIVER.course, P = []; // P: a sample every half step along the river
// Catmull-Rom between the course points, then evenly spaced.
{
  const at = (i, k) => C[clamp(i, 0, C.length - 1)][k], fine = [];
  for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < 40; j++) {
    const t = j / 40, cr = k => { const [a, b, c, d] = [-1, 0, 1, 2].map(o => at(i + o, k)); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }, e = t * t * (3 - 2 * t);
    fine.push({ x: cr(0), z: cr(1), u: i + t, w: lerp(at(i, 2), at(i + 1, 2), e), D: lerp(at(i, 3), at(i + 1, 3), e), v: lerp(at(i, 4), at(i + 1, 4), e) });
  }
  let next = 0, s = 0; for (let i = 0; i < fine.length - 1; i++) { const a = fine[i], b = fine[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); while (next <= s + l) { const t = (next - s) / l, o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); P.push(o); next += DS; } s += l; }
}
const N = P.length, sOf = u => { let i = 0; while (i < N - 1 && P[i].u < u) i++; return i * DS; };
export const LENGTH = (N - 1) * DS;
{
  const steps = RIVER.drops.map(([u, len, h]) => ({ s: sOf(u), len, h })), cliff = steps[0];
  P.forEach((p, i) => {
    const s = i * DS, a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
    p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l;
    p.lvl = 0; for (const q of steps) p.lvl += q.h * (1 - smooth(q.s - q.len / 2, q.s + q.len / 2, s));
    p.low = p.lvl - cliff.h * (1 - smooth(cliff.s - cliff.len / 2, cliff.s + cliff.len / 2, s)); // as if the cliff were not there
  });
  P.forEach((p, i) => { p.E = 0; for (let j = 0; j < N; j++) p.E = Math.max(p.E, P[j].low - .3 * Math.abs(j - i) * DS); p.slope = (P[Math.max(0, i - 1)].lvl - P[Math.min(N - 1, i + 1)].lvl) / (2 * DS); });
}
export const samples = P, step = DS;
// Smooth versions by z alone, for land far from the water.
const Z0 = -150, base = Array.from({ length: 200 }, (_, k) => { const z = Z0 + k; let n = 0, x = 0, E = 0; for (const p of P) { const q = Math.max(0, 1 - Math.abs(p.z - z) / 14); if (q) { n += q; x += p.x * q; E += p.E * q; } } if (!n) { const p = z < -100 ? P[0] : P[N - 1]; return z < -100 ? [p.x, p.E] : [-80, 0]; } return [x / n, E / n]; });
const byZ = (z, k) => { const f = clamp(z - Z0, 0, 198.99), i = Math.floor(f); return lerp(base[i][k], base[i + 1][k], f - i); };

// The nearest point of the river: s along it, d away from its middle, lat with a sign (+ is the left bank looking downstream).
let mx, mz, memo = null;
export function near(x, z) {
  if (x === mx && z === mz) return memo;
  let b = 0, bd = 1e9; for (let i = 0; i < N; i += 7) { const p = P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = i; } }
  const c = b; for (let i = Math.max(0, c - 7), e = Math.min(N - 1, c + 7); i <= e; i++) { const p = P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; b = i; } }
  const p = P[b], along = clamp(((x - p.x) * p.tx + (z - p.z) * p.tz) / DS, -1, 1), q = P[clamp(b + (along < 0 ? -1 : 1), 0, N - 1)], t = Math.abs(along), L = k => p[k] + (q[k] - p[k]) * t;
  const cx = L('x'), cz = L('z'), tx = L('tx'), tz = L('tz'), lat = (x - cx) * tz - (z - cz) * tx, d = Math.hypot(x - cx, z - cz);
  mx = x; mz = z; return memo = { s: (b + along) * DS, d, lat, tx, tz, w: L('w'), D: L('D'), v: L('v'), lvl: L('lvl'), E: L('E'), slope: L('slope'), u: L('u') };
}
export const reach = -36; // nothing here matters east of this line
// How far this spot belongs to the valley rather than the shore: 0 to 1.
export const inland = (x, z) => { if (x > -41) return 0; const a = lerp(-54, -41, smooth(-14, -4, z)); return smooth(a, a - 9, x); };
// t: steps from the water's edge. q: how far up the valley wall, below 0 on the floor.
export function lay(x, z) {
  if (lake.belongs(x, z) > .5) { const { e } = lake.shore(x, z); return { r: near(x, z), t: e, q: lake.rise(x, z), lake: true }; }
  const r = near(x, z), t = r.d - r.w; let room = 0; for (const [cx, cz, cr] of RIVER.clearings) { const d = Math.hypot(x - cx, z - cz); if (d < cr + 5) room = Math.max(room, (cr + 1) * smooth(cr + 5, cr - 2, d)); }
  const q = t - 4.6 - 3.4 * noise(x * .07 + 50, z * .07) - room, v = lake.flat(x, z), e = v > 0 ? lake.shore(x, z).e : 99;
  return { r, t: Math.min(t, e), q: v > 0 ? lerp(q, Math.min(q, -3), v) : q };
}
// Height of the ground, given what the shore would have been here.
export function valley(x, z, shore) {
  const k = inland(x, z); if (k === 1 && z > 32) return lake.carve(x, z, 9); // far from the river
  const { r, q } = lay(x, z), t = r.d - r.w; let h = shore;
  if (k > 0) {
    const E = lerp(r.E, byZ(z, 1), smooth(7, 18, t) * smooth(6, -8, z)), calm = smooth(24, 8, z); let g = E + .35 + noise(x * .13, z * .13) * .55 * smooth(1, 5, t);
    if (q > 0) {
      const side = Math.abs(x - byZ(z, 0)); g += (5 * (1 - Math.exp(-q * .2)) + 3 * noise(x * .19 + 9, z * .19) * smooth(0, 5, q)) * lerp(.25, 1, calm);
      g += smooth(17, 40, side) * (5 + 15 * noise(x * .055 + 4, z * .055)) * calm * smooth(0, 10, q);
    }
    if (z < -106) { const c = smooth(-108.6, -110.4, z - noise(x * .3, 2) * 1.6), top = 13.7 + noise(x * .22, z * .22) * 2.2 + smooth(-114, -135, z) * (6 + 16 * noise(x * .06 + 8, z * .06)); g = lerp(g, Math.max(g, top), c); }
    h = lerp(shore, z > -8 ? lake.carve(x, z, g) : g, k);
  }
  if (t < 5) { const a = Math.min(1, r.d / r.w); h = Math.min(h, t < 0 ? r.lvl + .06 - r.D * (1 - a ** 2.6) + (noise(x * .7, z * .7) - .5) * .12 * (1 - a) : r.lvl + .06 + t * .9 + Math.max(0, t - 2) * 3); }
  return h;
}
// The height of the water's surface: 0 for the sea, higher up the valley.
export function levelAt(x, z) { if (x > reach) return 0; const e = z > -8 ? lake.shore(x, z).e : 99; if (z > 32) return e < 2 ? lake.LEVEL : inland(x, z) > .5 ? -50 : 0; const r = near(x, z), t = r.d - r.w; return t < 2 && t < e + 1 ? r.lvl : e < 2 ? lake.LEVEL : t < 2 ? r.lvl : inland(x, z) > .5 ? -50 : 0; }
// Closer to the lake than to the river?
export const lakeside = (x, z) => { if (x > -44 || z < -6) return false; const r = near(x, z); return lake.shore(x, z).e < r.d - r.w; };

// tall: how much the boulder shape is stretched upward. top: where feet rest on it.
export const rocks = [...RIVER.rocks, ...RIVER.crossings.flatMap(([u, gap, r]) => [-gap, 0, gap].map(side => [u, side, r, .68]))].map(([u, side, r, flat], i) => { const p = P[Math.round(sOf(u) / DS)], o = side * p.w, tall = flat || r * (1 + i % 3 * .18); return { x: p.x + p.tz * o, z: p.z - p.tx * o, r, tall, top: p.lvl - .13 + tall * .67, tx: p.tx, tz: p.tz, lvl: p.lvl }; });
export const stoneAt = (x, z) => { if (x > reach ? x < 90 || z > -40 : z > 14) return null; for (const o of x > reach ? stones : rocks) if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r * .72) ** 2) return o; return null; };
// Which way and how fast the water carries things. Slow at the edges, and nearly still in the lee of a boulder.
export function flowAt(x, z) {
  if (x > reach) return { x: 0, z: 0, v: 0 }; const r = near(x, z), a = r.d / r.w; if (a >= 1) return { x: 0, z: 0, v: 0 };
  let v = (r.v + Math.min(1.2, Math.max(0, r.slope) * 3)) * (1 - a ** 3), px = 0, pz = 0;
  for (const o of rocks) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d > o.r * 4.5) continue; const down = dx * o.tx + dz * o.tz, across = Math.abs(dx * o.tz - dz * o.tx); if (down > 0) v *= lerp(1, lerp(.22, 1, smooth(o.r, o.r * 4.5, down)), smooth(o.r * 1.5, o.r * .7, across)); if (d < o.r + .8) { const k = (o.r + .8 - d) * 1.6; px += dx / d * k; pz += dz / d * k; } }
  return { x: r.tx * v + px, z: r.tz * v + pz, v };
}
// Pools and runs, with their middle worked out from the course.
export const waters = RIVER.waters.map(w => { const p = P[Math.round(sOf(w.u) / DS)]; return { ...w, at: [p.x, p.z], river: true }; });
// A good place for a fish to hold: behind a boulder, or anywhere the current is kind.
export function lie(w, ok) {
  const by = rocks.filter(o => Math.hypot(o.x - w.at[0], o.z - w.at[1]) < w.r + 2);
  for (let i = 0; i < 40; i++) {
    let x, z; if (by.length && i < 12 && Math.random() < .4) { const o = by[Math.floor(Math.random() * by.length)], d = o.r + .9 + Math.random() * 1.2, c = (Math.random() - .5) * o.r; x = o.x + o.tx * d + o.tz * c; z = o.z + o.tz * d - o.tx * c; } else { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * w.r; x = w.at[0] + Math.cos(a) * d; z = w.at[1] + Math.sin(a) * d; }
    if (ok(x, z) && flowAt(x, z).v < 1.25) return [x, z];
  }
  return null;
}
export { byZ };
