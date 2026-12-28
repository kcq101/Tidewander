// The shape of the land, as plain functions: no graphics here.
import { SHORE } from './data/biomes.js';
import { RIVER } from './data/river.js';
import { MOVE } from './config.js';
import { valley, lay, inland, levelAt, near, reach, rocks, stoneAt } from './river.js';
import { LAKE } from './data/lake.js';
import * as lake from './lake.js';
import { shut } from './lake.js';
import { SWAMP } from './data/swamp.js';
import * as swamp from './swamp.js';
import { EMBER } from './data/ember.js';
import * as ember from './ember.js';
import { clamp, lerp, smooth, noise } from './util.js';

const { bounds } = SHORE, platforms = [...SHORE.platforms, ...RIVER.platforms, ...SWAMP.platforms, ...EMBER.platforms];
export const shoreZ = x => -6 + 2.2 * Math.sin(x * .09 + .6) + 1.1 * Math.sin(x * .23);
const channelX = z => -16.5 + 1.6 * Math.sin(z * .25);
const islands = [[-31.5, 6.6, 1.7], [-24.5, 12, 1.5], [-34, 11.5, 1.4]];

const isleAt = (x, z) => { let h = -9; for (const [ix, iz, rx, rz, top] of SHORE.isles) h = Math.max(h, top - (top + 2.2) * (((x - ix) / rx) ** 2 + ((z - iz) / rz) ** 2)); return h; };
const valleySample = (x, z, h) => { const { r, t, q, lake: L } = lay(x, z), I = L && t < 0 && h > lake.LEVEL + .05; return { h, valley: true, lake: L, t: I ? .6 + (h - lake.LEVEL) * 4 : t, q: I ? -3 : q, v: L ? 0 : r.v + r.slope * 3, worn: lake.worn(x, z), kept: lake.flat(x, z), alt: h - (L ? lake.LEVEL : r.E), d: 99, marsh: 0, patch: noise(x * .22 + 40, z * .22 + 9) }; };
// Around the line where the valley meets the shore: what the ground would be on either side of it, and how much of it is valley, 0 to 1.
export function seam(x, z, h) {
  if (x > -40) return null; const k = inland(x, z); if (k < .02 || k > .98) return null;
  return { valley: valleySample(x, z, h), shore: { h, d: z - shoreZ(x), marsh: smooth(-12.5, -19, x), patch: noise(x * .22 + 40, z * .22 + 9) }, k: smooth(.1, .9, k + (noise(x * .35, z * .35 + 6) - .5) * .4 * smooth(0, .2, k) * smooth(1, .8, k)) };
}
export function sample(x, z) {
  if (inland(x, z) > .5) return valleySample(x, z, height(x, z));
  if (swamp.within(x, z)) return swamp.sample(x, z, height(x, z));
  if (ember.within(x, z)) return ember.sample(x, z, height(x, z));
  const d = z - shoreZ(x), marsh = smooth(-12.5, -19, x);
  const I = isleAt(x, z); if (I > .02) return { h: height(x, z), d: 8 + I * 6.5, marsh: 0, patch: noise(x * .22 + 40, z * .22 + 9) };
  return { h: height(x, z), d, marsh, worn: swamp.worn(x, z), patch: noise(x * .22 + 40, z * .22 + 9) };
}
export const height = (x, z) => x > reach ? shoreHeight(x, z) : valley(x, z, shoreHeight(x, z));
function shoreHeight(x, z) {
  const d = z - shoreZ(x), marsh = smooth(-12.5, -19, x);
  let h;
  if (d < 0) { const a = -d; h = -(a * .13 + 2.4 * smooth(7, 20, a)) + (noise(x * .3, z * .3) - .5) * .25 * smooth(2, 7, a); }
  else {
    h = Math.min(d, 12) * .07 + 1.5 * smooth(11, 17, d) * (1 - smooth(33, 39, x)) * (.45 + .9 * noise(x * .16 + 3, z * .16)) + smooth(24, 32, d) * .8;
    h = lerp(h, .26 + .2 * noise(x * .35, z * .35), marsh * smooth(5, 9, d));
  }
  // the inlet, then the lagoon behind it
  const dc = z < 9 ? Math.abs(x - channelX(z)) : Math.hypot(x - channelX(9), z - 9);
  h = Math.min(h, -1.4 + (dc / 2.6) ** 2 * 1.5);
  const e2 = ((x + 27.5) / 11) ** 2 + ((z - 9) / 7) ** 2;
  h = Math.min(h, -1.5 + 1.6 * e2 + .3 * (noise(x * .5, z * .5) - .5));
  for (const [ix, iz, r] of islands) h = Math.max(h, .42 - ((x - ix) ** 2 + (z - iz) ** 2) / (r * r) * .8);
  // under the cliffs in the west the seabed climbs too, so the water pales toward the rock as it does along the beach
  if (x < -38 && z < -8) { const c = x + 55.5 + (noise(x * .11 + 3, z * .11) - .5) * 5; h = Math.max(h, -(.55 + Math.max(0, c) * .2 + 2.6 * smooth(2.5, 12, c)) - 9 * smooth(-14, -8, z)); }
  if (z < -30) h = Math.max(h, isleAt(x, z) + (noise(x * .4, z * .4) - .5) * .2);
  h = Math.max(h, -5); if (ember.within(x, z)) return ember.carve(x, z, h); return z > 11 ? swamp.carve(x, z, h) : h;
}
// 1 in the open surf, 0 in the still back bay
export const exposure = (x, z) => smooth(4, -2, z - shoreZ(x));
// The water's surface here, and how deep it is. Negative depth is dry land.
export const level = levelAt;
export const depth = (x, z) => level(x, z) - height(x, z);

export function platformAt(x, z, pad = 0) {
  for (const p of platforms) { const r = p.rect; if (x > r[0] - pad && x < r[1] + pad && z > r[2] - pad && z < r[3] + pad) return p; }
  return null;
}
// While someone is aboard, the boat is the ground under their feet.
export const ride = { on: false, x: 0, z: 0, y: .3 };
// Indoors, a room stands in for the whole world: { surface, canStand }. Set by js/tavern.js.
export const room = { now: null };
export const surface = (x, z) => { if (room.now) return room.now.surface(x, z); if (ride.on && Math.abs(x - ride.x) < .6 && Math.abs(z - ride.z) < .6) return ride.y; const p = platformAt(x, z); return p ? p.y : stoneAt(x, z)?.top ?? height(x, z); };
const clearOf = (x, z, r) => swamp.within(x, z) ? swamp.clearOf(x, z, r) : ember.within(x, z) ? ember.clearOf(x, z, r) : x < reach ? lake.clearOf(x, z, r) && rocks.every(o => (x - o.x) ** 2 + (z - o.z) ** 2 > (o.r + r) ** 2) : SHORE.wrecks.every(w => (x - w[0]) ** 2 + (z - w[1]) ** 2 > (w[2] + r) ** 2);
export const canFloat = (x, z) => swamp.within(x, z) ? height(x, z) < -.42 && swamp.sails(x, z) && !platformAt(x, z, .95) : x < reach ? depth(x, z) > .42 && lake.sails(x, z) && !platformAt(x, z, .95) : (x > SHORE.sea.x[0] && x < SHORE.sea.x[1] && z > SHORE.sea.z[0] && z < SHORE.sea.z[1] || ember.afloat(x, z)) && !(ember.within(x, z) && ember.inPool(x, z)) && height(x, z) < -.42 && !platformAt(x, z, .95) && !(x > 24 && x < 32 && z > -28 && z < 2) && clearOf(x, z, 1);
export const castable = (x, z) => depth(x, z) > .4 && (x > reach || z > 30 || near(x, z).slope < .3) && clearOf(x, z, .1) && !platformAt(x, z, .45) && !(shut.roots && swamp.inEye(x, z)) && !(shut.gate && ember.inPool(x, z)) && !(x > 25.2 && x < 30.8 && z > -26.5 && z < 0);

export const obstacles = []; // {x, z, r}
export function canStand(x, z, fromY, step = MOVE.maxStep) {
  if (room.now) return room.now.canStand(x, z);
  const B = LAKE.bounds; if ((x < bounds.x[0] || x > bounds.x[1] || z < bounds.z[0] || z > bounds.z[1]) && (x < B.x[0] || x > B.x[1] || z < B.z[0] || z > B.z[1]) && !swamp.standable(x, z) && !ember.standable(x, z)) return false;
  const y = surface(x, z);
  if (x < -118 && lake.walled(x, z) || z > 105 && x > reach && swamp.walled(x, z) || x > 80 && ember.walled(x, z) || x < reach && (inland(x, z) > .35 && (lay(x, z).q > 1.6 || z < -106.5) || z < 30 && near(x, z).slope > .5 && y < level(x, z))) return false; // valley walls and falls
  if (y - level(x, z) < MOVE.wade || Math.abs(y - fromY) > step) return false;
  for (const o of obstacles) if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + .35) ** 2) return false;
  return true;
}
// Where a screen ray meets land, dock or water.
export function hitGround(ray) {
  const o = ray.origin, v = ray.direction;
  for (let t = 1; t < 70; t += .2) {
    const x = o.x + v.x * t, y = o.y + v.y * t, z = o.z + v.z * t, s = surface(x, z), l = x > reach ? 0 : level(x, z);
    if (y <= Math.max(s, l)) return { x, z, y: Math.max(s, l), water: s < l - .12 };
  }
  return null;
}
// The nearest good place to drop a line for a tap: on it, else a little further or closer.
export function findCast(px, pz, x, z, range, near = 4.5) {
  const dx = x - px, dz = z - pz, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
  const want = clamp(len, 2.8, range);
  for (let i = 0; i < 14; i++) for (const s of i ? [1, -1] : [1]) {
    const d = want + s * i * .5; if (d < 2.6 || d > range + .6) continue;
    const cx = px + ux * d, cz = pz + uz * d;
    if (castable(cx, cz) && Math.hypot(cx - x, cz - z) < near) return { x: cx, z: cz, d };
  }
  return null;
}
// A walkable way from one place to another, around water and over bridges: a list of points, or null.
export function route(from, to) {
  const easy = to.x < reach ? .46 : MOVE.maxStep, B = LAKE.bounds, out = to.x > 80 ? EMBER.bounds : bounds, f = Math.floor, c = Math.ceil, far = 40; /* only look a little way around the two ends */
  const x0 = Math.max(B.x[0], f(Math.min(from.x, to.x)) - far), x1 = Math.min(out.x[1], c(Math.max(from.x, to.x)) + far), z0 = Math.max(out.z[0], f(Math.min(from.z, to.z)) - far), z1 = Math.min(B.z[1], c(Math.max(from.z, to.z)) + far), W = x1 - x0 + 1, D = z1 - z0 + 1, cell = new Map(), key = (i, j) => j * W + i;
  const high = k => { if (!cell.has(k)) { const x = x0 + k % W, z = z0 + Math.floor(k / W), y = surface(x, z); cell.set(k, canStand(x, z, y) ? y : null); } return cell.get(k); };
  const clear = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, n = Math.ceil(l / .25), sx = (b.z - a.z) / l * .35, sz = -(b.x - a.x) / l * .35; let y = surface(a.x, a.z); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!canStand(x, z, y, easy) || !canStand(x + sx, z + sz, y, easy) || !canStand(x - sx, z - sz, y, easy)) return false; y = surface(x, z); } return true; }; // with room to spare on both sides
  if (clear(from, to)) return [to];
  const close = p => { let b = null, bd = 3; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const I = Math.round(p.x - x0) + i, J = Math.round(p.z - z0) + j; if (I < 0 || J < 0 || I >= W || J >= D) continue; const k = key(I, J), d = Math.hypot(x0 + I - p.x, z0 + J - p.z); if (d < bd && high(k) !== null) { bd = d; b = k; } } return b; };
  const s = close(from), e = close(to); if (s === null || e === null) return null;
  const cost = new Map([[s, 0]]), prev = new Map(), open = [[0, s]], ex = e % W, ez = Math.floor(e / W);
  while (open.length) {
    let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i; const [, k] = open.splice(b, 1)[0];
    if (k === e) { const P = [to]; for (let q = e; q !== undefined; q = prev.get(q)) P.unshift({ x: x0 + q % W, z: z0 + Math.floor(q / W) }); const out = []; let a = from; for (let i = 0; i < P.length;) { let j = P.length - 1; while (j > i && !clear(a, P[j])) j--; out.push(a = P[j]); i = j + 1; } return out; }
    const i = k % W, j = Math.floor(k / W), y = high(k);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= W || J >= D) continue; const n = key(I, J), h = high(n); if (h === null || Math.abs(h - y) > easy) continue;
      if (di && dj && (high(key(I, j)) === null || high(key(i, J)) === null)) continue; const c = cost.get(k) + Math.hypot(di, dj); if (c >= (cost.get(n) ?? Infinity)) continue; cost.set(n, c); prev.set(n, k); open.push([c + Math.hypot(I - ex, J - ez), n]);
    }
  }
  return null;
}
