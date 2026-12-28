// The shape of the lake, as plain functions: no graphics here. js/river.js folds this into the valley.
import { LAKE } from './data/lake.js';
import { clamp, lerp, smooth, noise } from './util.js';

export const LEVEL = LAKE.level;
// What is still shut. Opened by the story, set from the save in js/tale.js.
export const shut = { mist: true, door: true, roots: true, gate: true }; // roots: the way into the Blue Eye, in the swamp. gate: into the Kettle, on the island
const near = (x, z) => x < -44 && z > -8 && x > -190 && z < 150;
const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const oval = (x, z, [cx, cz, rx, rz]) => (Math.hypot((x - cx) / rx, (z - cz) / rz) - 1) * Math.min(rx, rz);
const along = (x, z, { path, w }) => { let d = 99; for (let i = 1; i < path.length; i++) { const [ax, az] = path[i - 1], [bx, bz] = path[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d - w; };

// Steps to the water's edge: below 0 is water. `gap` is how much of that is the tarn and its cleft.
let mx, mz, memo;
export function shore(x, z) {
  if (x === mx && z === mz) return memo; mx = x; mz = z; if (!near(x, z)) return memo = { e: 99, open: 99, in: 99, tarn: 99 };
  let open = 99; for (const o of LAKE.water) open = melt(open, oval(x, z, o), 7); open += (noise(x * .13 + 7, z * .13) - .5) * 3.4 * smooth(26, 40, z);
  const inlet = along(x, z, LAKE.channels[0]), tarn = Math.min(oval(x, z, LAKE.tarn) + (noise(x * .3, z * .3 + 5) - .5) * 1.2, along(x, z, LAKE.channels[1]));
  return memo = { e: Math.min(melt(open, inlet, 3), tarn), open, in: inlet, tarn };
}
const isle = (x, z) => { let h = -9; for (const [ix, iz, rx, rz, top] of LAKE.isles) h = Math.max(h, top - (top + 2) * (((x - ix) / rx) ** 2 + ((z - iz) / rz) ** 2)); return h; };
const flat = (x, z) => { const [a, b, c, d] = LAKE.village; return smooth(a - 6, a, x) * smooth(b + 6, b, x) * smooth(c - 5, c + 1, z) * smooth(d + 9, d, z); };
export { flat };
// How trodden the ground is: 1 on a path, 0 a step beside it.
export const worn = (x, z) => { if (!near(x, z)) return 0; let d = 9; for (const p of LAKE.paths) d = Math.min(d, along(x, z, p)); return smooth(.9, -.3, d + (noise(x * 1.1, z * 1.1) - .5) * .9); };
// How far this spot belongs to the lake rather than the river valley: 0 to 1.
export function belongs(x, z) { if (!near(x, z)) return 0; const s = shore(x, z); return Math.max(smooth(15, 25, z), smooth(6, 2.5, s.tarn)); }
// How far up the hillside, below 0 on the level shore. Cliffs stand close around the hidden cove and the tarn.
export function rise(x, z) {
  const { e, tarn } = shore(x, z), cliff = Math.max(smooth(-128, -134, x) * smooth(58, 48, z) * smooth(-166, -160, x), smooth(9, 4, tarn)), q = e - 9 - 4 * noise(x * .07 + 50, z * .07);
  return lerp(lerp(q, e - 1.6, cliff), Math.min(q, -3), flat(x, z));
}
export function bed(x, z) { // the ground under the water
  const { e, in: inlet, open, tarn } = shore(x, z), a = -e; let h = LEVEL - (a * .2 + 2.9 * smooth(4, 16, a)); if (inlet < open && inlet < tarn) h = lerp(h, LEVEL - 1.3 * smooth(0, 1.6, a), smooth(0, 3, open - inlet)); // streams melt into the lake bed at their mouths
  if (tarn < open) h = lerp(h, LEVEL - (.3 + 1.6 * smooth(.2, 3, a)) * smooth(-.1, .7, a), smooth(0, 3, open - tarn)); h += (noise(x * .4, z * .4) - .5) * .25 * smooth(1, 5, a);
  const i = isle(x, z); return Math.max(h, LEVEL + i + (noise(x * .4, z * .4) - .5) * .25); // an island's foot slopes all the way down, or its edge shows as a line
}
export function land(x, z) {
  const { e } = shore(x, z), q = rise(x, z); let g = LEVEL + .1 + clamp(e, 0, 9) * .075 + noise(x * .13, z * .13) * .5 * smooth(1, 5, e);
  if (q > 0) { const k = lerp(1, .5, smooth(60, 96, z)) * lerp(1, .45, smooth(-78, -58, x)); g += (4.6 * (1 - Math.exp(-q * .3)) + 3 * noise(x * .19 + 9, z * .19) * smooth(0, 5, q)) * k + smooth(9, 34, q) * (6 + 15 * noise(x * .055 + 4, z * .055)) * k; }
  return g;
}
// Height of the ground, given what the valley would have been here.
export function carve(x, z, h) {
  const { e } = shore(x, z); if (e > 60) return h; const v = flat(x, z); if (v > 0) h = lerp(h, 1.5 + (noise(x * .13, z * .13) - .5) * .3, v);
  const k = belongs(x, z) * (1 - v); if (k > 0) h = lerp(h, land(x, z), k);
  if (e < 0) return bed(x, z); return Math.min(h, LEVEL + .1 + e * .3 + Math.max(0, e - 2) * 3);
}
export const rocks = [...LAKE.rocks, ...LAKE.dead.map(([x, z]) => [x, z, .35])];
const clear = (x, z, r) => rocks.every(o => (x - o[0]) ** 2 + (z - o[1]) ** 2 > (o[2] + r) ** 2);
export const clearOf = clear;
export const inMist = (x, z) => z < LAKE.mist.z && z > 24 && x < -132 && x > -160;
// Where the boat can go, apart from docks. The channel under the footbridge is too narrow.
export const sails = (x, z) => { const s = shore(x, z); return s.e < -.7 && (s.open < s.in || z > 24) && clear(x, z, 1) && !(shut.mist && inMist(x, z)) && !(shut.door && z < LAKE.door.at[1] + 2.2 && x < -130); };
// Cliffs ring the hidden cove and the tarn: only a boat gets in.
export const walled = (x, z) => x < -131 && x > -162 && z < 51 && !(z < 18.5 && shore(x, z).tarn < 2.4);
