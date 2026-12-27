// The boat: hop in from the dock or any shore, steer like walking, fish over the side, hop out wherever there is land.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { gear } from './data/gear.js';
import { geometry, material } from './props.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { canFloat, canStand, height, level, surface, platformAt, ride } from './terrain.js';
import { U, angleTo, damp, clamp, rand } from './util.js';

export class Boat {
  constructor(scene, fx, audio) {
    Object.assign(this, { fx, audio }); this.root = new THREE.Group(); this.hull = new THREE.Mesh(geometry('rowboat'), material('rowboat')); this.hull.castShadow = this.hull.receiveShadow = true; this.root.add(this.hull); scene.add(this.root); this.pos = this.root.position; this.aboard = false; this.speed = 0; this.wake = 0; this.spec = gear('boat', 'rowboat'); this.equip(this.spec); this.home();
  }
  equip(spec) { this.spec = spec; this.hull.geometry = geometry(spec.prop); this.hull.scale.setScalar(spec.id === 'rowboat' ? 1.12 : 1); this.hull.position.y = this.lift = { rowboat: .24, skiff: .2, outrigger: .2 }[spec.id] ?? .14; this.hull.position.z = spec.id === 'cruiser' ? .3 : 0; } // high enough to keep the sea out
  // Back to its mooring: the bay's dock, up at the mountain lake, by the lagoon, or at the island's pier.
  home(where = 'shore') { const b = { shore: SHORE, river: LAKE, swamp: SWAMP, ember: EMBER }[where].boat; this.aboard = ride.on = false; this.base = where === 'river' ? LAKE.level : 0; this.pos.set(b.at[0], this.base, b.at[1]); this.heading = this.want = b.turn; this.speed = 0; }
  near(p) { return Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 3.2; }
  board(player) { this.aboard = true; this.speed = 0; this.carry(player); player.pos.y = this.pos.y + 1.2; this.fx.splash(this.pos.x, this.pos.z, .4); }
  // The closest dry place to step out, or null.
  landing() {
    let b = null, bd = 99; for (let r = 1.4; r <= 3.6 && !b; r += .35) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r, y = surface(x, z); if (y > this.base - .15 && canStand(x, z, y)) { const d = Math.abs(angleTo(this.heading, a)); if (d < bd) { bd = d; b = { x, z }; } } } return b;
  }
  leave(player, at) { this.aboard = ride.on = false; this.speed = 0; player.pos.set(at.x, this.pos.y + .8, at.z); player.face(at.x + (at.x - this.pos.x), at.z + (at.z - this.pos.z)); }
  carry(player) { ride.on = true; ride.x = this.pos.x; ride.z = this.pos.z; ride.y = .18 + this.lift + this.pos.y; player.pos.x = this.pos.x; player.pos.z = this.pos.z; }
  move(dir, dt) {
    const s = this.spec; if (dir && dir.power > .05) { this.want = Math.atan2(dir.x, dir.z); const d = angleTo(this.heading, this.want); this.heading += clamp(d, -3.1 * dt, 3.1 * dt); this.speed = damp(this.speed, s.speed * dir.power * (Math.abs(d) > 1.2 ? .35 : 1), 1.8, dt); } else this.speed = damp(this.speed, 0, 1.5, dt);
    const step = this.speed * dt; if (step < 1e-4) return true;
    // Slide along whatever is in the way: right around piers and wrecks, but only a little along a beach, where people stop to hop out.
    if (!(this.slid > 0)) this.side = canFloat(this.pos.x + Math.sin(this.heading + .7), this.pos.z + Math.cos(this.heading + .7)) ? 1 : -1; this.slid -= dt; const m = this.side, beach = height(this.pos.x + Math.sin(this.heading) * 1.2, this.pos.z + Math.cos(this.heading) * 1.2) > this.base - .5;
    for (const off of [0, .4 * m, .8 * m, 1.2 * m, 1.6 * m, 2 * m, -.4 * m, -.8 * m, -1.2 * m, -1.6 * m, -2 * m]) { if (beach && Math.abs(off) > 1) continue; const a = this.heading + off, k = step * (1 - Math.abs(off) * .22), x = this.pos.x + Math.sin(a) * k, z = this.pos.z + Math.cos(a) * k; if (canFloat(x, z)) { this.pos.x = x; this.pos.z = z; if (off) { this.side = Math.sign(off); this.slid = 1; } return true; } }
    this.speed *= .3; return false;
  }
  update(dt, player) {
    const t = U.time.value, k = this.speed / 12; this.base = damp(this.base, Math.max(0, level(this.pos.x, this.pos.z)), 4, dt); this.pos.y = this.base + Math.sin(t * 1.3) * .05 + k * .06; this.root.rotation.set(-k * .07 + Math.sin(t * .9) * .025, this.heading, Math.sin(t * 1.1) * .045, 'YXZ');
    if (this.aboard) { this.carry(player); if (this.speed > .6) player.want = this.heading; }
    if (this.speed > 1.2 && (this.wake -= dt * this.speed) < 0) { // a wake, and spray when it is quick
      this.wake = 1.1; const s = Math.sin(this.heading), c = Math.cos(this.heading), x = this.pos.x - s * 1.9, z = this.pos.z - c * 1.9; this.fx.ripple(x, z, 1.2 + this.speed * .16, .75);
      if (this.speed > 5) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) this.fx.drop(this.pos.x + s * 1.2 + c * q * .7, this.base + .1, this.pos.z + c * 1.2 - s * q * .7, c * q * rand(1, 2.4), rand(1, 2 + this.speed * .12), -s * q * rand(1, 2.4), rand(.04, .08), 0xffffff, .55);
    }
    this.audio.motor?.(this.aboard && this.spec.motor ? .25 + this.speed / this.spec.speed : 0, this.spec.motor || 1);
    if (this.aboard && !this.spec.motor && this.speed > 1 && (this.oar = (this.oar || 0) - dt) < 0) { this.oar = .85; this.audio.splash(.22); }
  }
}
