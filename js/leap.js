// Where a jump comes down. Every jump is worked out before the feet leave the ground, so it always ends somewhere dry:
// on a stepping stone, up on a dock, over a gap, a few steps on, or straight back down when there is nowhere to go.
import { canStand, obstacles, platformAt, surface } from './terrain.js';
import { rocks, stoneAt } from './river.js';
import { walled as tarn } from './lake.js';
import { walled as sunk } from './swamp.js';
import { barred, stones } from './ember.js';
import { angleTo } from './util.js';
const walled = (x, z) => tarn(x, z) || x > -36 && sunk(x, z) || x > 80 && barred(x, z), FAR = 3.9, STEP = 1.35; // how far, and how high up or down. The same both ways, so you can always jump back

export const rise = (a, b, d) => .5 + d * .07 + Math.abs(b - a) * .5; // how far the arc bulges above the straight line
const ledge = (x, z, y) => [[.24, 0], [-.24, 0], [0, .24], [0, -.24]].every(([a, b]) => Math.abs(surface(x + a, z + b) - y) < .35);
function clear(P, y0, x, z, y1) {
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), H = rise(y0, y1, d), n = Math.ceil(d / .2);
  for (let i = 1; i < n; i++) { const s = i / n, X = P.x + dx * s, Z = P.z + dz * s; if (surface(X, Z) > y0 + (y1 - y0) * s + 4 * H * s * (1 - s) + .15) return false; if (walled(X, Z) || obstacles.some(o => (X - o.x) ** 2 + (Z - o.z) ** 2 < (o.r + .25) ** 2)) return false; }
  return true;
}
// P: where from. turn: which way. go: how far you would fly at this speed, or 0 when standing still.
export function landing(P, turn, go) {
  const y0 = surface(P.x, P.z), here = stoneAt(P.x, P.z), want = go || 1.9; let best = null, low = 9;
  const offer = (x, z, score) => { if (score >= low) return; const y = surface(x, z); if (Math.abs(y - y0) > STEP || !canStand(x, z, y) || !clear(P, y0, x, z, y)) return; low = score; best = { x, z, y }; };
  for (const o of P.x > 80 ? stones : rocks) { if (o === here) continue; const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > FAR || d < .7) continue; const off = Math.abs(angleTo(turn, Math.atan2(o.x - P.x, o.z - P.z))); if (off < .75) offer(o.x, o.z, off * 1.6 + Math.abs(d - want) * .3 - .9); }
  for (const off of [0, .15, -.15, .3, -.3, .45, -.45, .6, -.6]) for (let d = .8; d <= FAR - .3; d += .2) {
    const x = P.x + Math.sin(turn + off) * d, z = P.z + Math.cos(turn + off) * d, y = surface(x, z); if (!go && !here && !(platformAt(x, z) && y - y0 > .3)) continue; // standing still, only a step up is worth leaving for
    if (!stoneAt(x, z) && ledge(x, z, y)) offer(x, z, Math.abs(off) * 1.6 + Math.abs(d - want) * .5);
  }
  return best;
}
