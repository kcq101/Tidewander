// Fly fishing, in the river: the fly rides the current, and a fish only takes it if it drifts past its nose.
import { depth, level } from './terrain.js';
import { flowAt } from './river.js';
import { rand } from './util.js';
const CARRY = .85, STEP = .3;

// The way a fly will go from here: a point every 0.3 seconds, until it runs aground.
export function drift(x, z, seconds) {
  const out = [{ x, z, y: level(x, z) }];
  for (let t = 0; t < seconds; t += STEP) { for (let i = 0; i < 2; i++) { const f = flowAt(x, z); x += f.x * CARRY * STEP / 2; z += f.z * CARRY * STEP / 2; } if (depth(x, z) < .2) break; out.push({ x, z, y: level(x, z) }); }
  return out;
}
export class Fly {
  constructor(fishing) { this.f = fishing; }
  get rule() { return this.f.rules.fly; }
  // Does this fish, facing the current, see something floating here?
  sees(f, x, z, wide = 1) {
    if (f.mode !== 'roam' || !f.w.river || f.gone || f.fright > 0 || f.shy > 0 || f.alpha < .3) return false;
    const hx = Math.cos(f.a), hz = -Math.sin(f.a), dx = x - f.x, dz = z - f.z, ahead = dx * hx + dz * hz, R = this.rule; return ahead > -.1 && ahead < R.see * wide && Math.abs(dx * hz - dz * hx) < R.lane * wide;
  }
  // The first fish along a drift that would see it.
  taker(path) { for (const p of path) for (const f of this.f.shoal.list) if (this.sees(f, p.x, p.z)) return f; return null; }
  land(T, soft) {
    const g = this.f, R = this.rule; this.t = 0; this.done = 0; this.soft = soft; this.late = rand(2, 5);
    if (soft) { g.fx.sparkle(T.x, T.y + .4, T.z, 14, [0xffd23f, 0xffffff], 2.4); g.audio.perfect(); g.ui.nice(); g.perfects = (g.perfects || 0) + 1; }
    else if (R.scare) for (const f of g.shoal.list) if (f.w.river && f.mode === 'roam' && Math.hypot(f.x - T.x, f.z - T.z) < R.scare) { const s = g.shoal.spot(f.w); if (s) f.goal = s; f.fright = 1.1; f.shy = 3; } // a splashy landing sends them off
  }
  // Every frame while the fly is on the water and no fish has come. Returns a fish that rises to it, 'over' when the drift has run out, or null.
  update(dt, T, P) {
    const g = this.f, R = this.rule, hot = g.hot?.(T.x, T.z), lucky = g.quick || hot; this.t += dt;
    if (!this.done) {
      const w = flowAt(T.x, T.z), nx = T.x + w.x * CARRY * dt, nz = T.z + w.z * CARRY * dt; if (depth(nx, nz) > .2) { T.x = nx; T.z = nz; T.y = level(nx, nz); } else if (this.t > 1) this.done = this.t;
      if (this.t > (R.helps ? 5 : 9) || Math.hypot(T.x - P.x, T.z - P.z) > g.rules.castRange + g.rod.reach + 5) this.done = this.t;
    }
    for (const f of g.shoal.list) if (this.sees(f, T.x, T.z, lucky ? 1.6 : 1)) {
      const yes = R.takes + (this.soft ? R.soft || 0 : 0) + (g.bait.likes.includes(f.id) ? R.likes || 0 : 0) + (lucky ? .5 : 0);
      if (Math.random() < yes) return f; f.shy = 4; g.fx.ripple(f.x, f.z, 1.6, .9); g.audio.nibble(0); // it looked, and said no thanks
    }
    // now and then something rises that nobody saw
    if (!this.done && this.t > this.late) { this.late = 99; if (Math.random() < (R.helps ? .8 : lucky ? .7 : .22)) { const f = g.guest(3); if (f) return f; } }
    if (this.done && R.helps && this.t > this.done + .6) return g.guest(2.5) || 'over';
    return this.done && !R.helps && this.t > this.done + .25 ? 'over' : null;
  }
  // A tap by the fly makes it skate, and may wake a fish close by.
  skate(T) { const f = this.f.shoal.list.filter(f => f.mode === 'roam' && f.w.river && !(f.fright > 0) && !(f.shy > 0)).map(f => [Math.hypot(f.x - T.x, f.z - T.z), f]).filter(q => q[0] < 3.2).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!f) return null; if (Math.random() < .5) return f; f.shy = 3; return null; }
}
