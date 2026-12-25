// Angler casting: press the angler, pull back, let go. The dots show the flight, the ring shows the landing.
import * as THREE from 'three';
import { findCast, level } from './terrain.js';
import { drift } from './fly.js';
import { clamp, lerp, U } from './util.js';
const DOTS = 13, TRAIL = 18;
export const BEAT = 1.05; // seconds for one back-and-forth of the fly line

export class Aim {
  constructor(scene, shoal) {
    this.shoal = shoal; this.on = false; this.target = null; this.M = new THREE.Matrix4();
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6e2 }), DOTS); this.dots.frustumCulled = false; this.dots.visible = false; this.dots.renderOrder = 6; scene.add(this.dots);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.5, .66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff6e2, transparent: true, opacity: .95, depthWrite: false })); this.ring.renderOrder = 6; this.ring.visible = false; scene.add(this.ring);
    this.beat = new THREE.Mesh(new THREE.RingGeometry(.6, .68, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); this.trail = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85 }), TRAIL); this.trail.frustumCulled = false; for (const m of [this.beat, this.trail]) { m.renderOrder = 6; m.visible = false; scene.add(m); }
  }
  // Fly fishing: the outer ring closes once per beat. Let go as it meets the inner ring and the fly lands like a feather.
  get phase() { return this.since === undefined ? 0 : ((U.time.value - this.since) / BEAT) % 1; }
  get swinging() { return this.on && this.ready && this.fly; }
  // pull: { x, y } in pixels; yaw: which way the camera faces
  update(P, pull, yaw, range) {
    const px = Math.hypot(pull.x, pull.y); this.on = true; this.ready = px > 26; this.power = clamp((px - 26) / 112, 0, 1); this.target = null;
    this.dots.visible = this.ring.visible = this.ready; this.beat.visible = this.trail.visible = false; if (!this.ready) { this.since = undefined; return; } this.since ??= U.time.value;
    const sx = -pull.x / px, sz = -pull.y / px, c = Math.cos(yaw), s = Math.sin(yaw), dx = sx * c + sz * s, dz = -sx * s + sz * c, d = lerp(3, range, this.power);
    this.dir = { x: dx, z: dz }; const x = P.x + dx * d, z = P.z + dz * d; this.target = findCast(P.x, P.z, x, z, range, 1.3);
    const T = this.target || { x, z, d }; const fish = this.fly && this.target ? drift(T.x, T.z, 4.2) : null; this.sweet = !this.target ? null : fish ? this.fly.taker(fish) : this.lead(T.x, T.z, 1); const col = this.sweet ? 0xffd23f : this.target ? 0xfff6e2 : 0x8b93a0;
    this.dots.material.color.set(col); this.ring.material.color.set(col); this.ring.position.set(T.x, this.target ? .16 : Math.max(.2, P.y + .1), T.z); this.ring.scale.setScalar((this.sweet ? 1.25 : 1) * (1 + Math.sin(U.time.value * 9) * .07)); const y = this.target ? level(T.x, T.z) + .1 : P.y;
    if (this.fly) this.showDrift(T, fish); if (this.target) this.ring.position.y = y + .06;
    for (let i = 0; i < DOTS; i++) { const t = (i + 1) / (DOTS + 1), r = this.target ? .085 : .055; this.M.makeScale(r, r, r).setPosition(lerp(P.x, T.x, t), lerp(P.y + 1.7, y, t) + Math.sin(t * Math.PI) * (1.6 + T.d * .12), lerp(P.z, T.z, t)); this.dots.setMatrixAt(i, this.M); } this.dots.instanceMatrix.needsUpdate = true;
  }
  // Where the current will take the fly, as a line of small dots on the water.
  showDrift(T, path) {
    this.beat.visible = this.trail.visible = !!path; if (!path) return; const col = this.ring.material.color; this.trail.material.color.copy(col); this.beat.material.color.copy(col); if (this.now) { this.beat.material.color.set(0x7dffa8); this.ring.material.color.set(0x7dffa8); }
    this.beat.position.set(T.x, level(T.x, T.z) + .17, T.z); this.beat.scale.setScalar(1 + 1.9 * (1 - this.phase)); this.beat.material.opacity = .25 + .7 * this.phase;
    for (let i = 0; i < TRAIL; i++) { const p = path[Math.min(path.length - 1, Math.round((i + 1) / TRAIL * (path.length - 1)))], r = i / TRAIL > (path.length - 1) / 14 ? 0 : .1 * (1 - i / TRAIL * .55); this.M.makeScale(r, r * .5, r).setPosition(p.x, p.y + .14, p.z); this.trail.setMatrixAt(i, this.M); } this.trail.instanceMatrix.needsUpdate = true;
  }
  // The moment to let go: both rings turn green.
  get now() { return U.time.value - this.since > .5 && (this.phase > .8 || this.phase < .12); }
  end() { this.soft = !!this.swinging && this.now; this.on = false; this.dots.visible = this.ring.visible = this.beat.visible = this.trail.visible = false; this.since = undefined; const t = this.target; this.target = null; return this.ready ? t : null; }
  // Is this spot just ahead of a swimming fish? `later` looks that many seconds into the future.
  lead(x, z, later = 0) {
    for (const f of this.shoal.list) { if (f.mode !== 'roam') continue; const hx = Math.cos(f.a), hz = -Math.sin(f.a), dx = x - f.x - hx * f.v * later, dz = z - f.z - hz * f.v * later, d = Math.hypot(dx, dz); if (d > f.len * .45 && d < 2.9 + f.len * .4 && (dx * hx + dz * hz) / d > .55) return f; }
    return null;
  }
  // Did it land on a fish's head?
  bonk(x, z) { return this.shoal.list.find(f => f.mode === 'roam' && Math.hypot(f.x - x, f.z - z) < f.len * .5) || null; }
}
