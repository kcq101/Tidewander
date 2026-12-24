// Angler casting: press the angler, pull back, let go. The dots show the flight, the ring shows the landing.
import * as THREE from 'three';
import { findCast } from './terrain.js';
import { clamp, lerp, U } from './util.js';
const DOTS = 13;

export class Aim {
  constructor(scene, shoal) {
    this.shoal = shoal; this.on = false; this.target = null; this.M = new THREE.Matrix4();
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6e2 }), DOTS); this.dots.frustumCulled = false; this.dots.visible = false; this.dots.renderOrder = 6; scene.add(this.dots);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.5, .66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff6e2, transparent: true, opacity: .95, depthWrite: false })); this.ring.renderOrder = 6; this.ring.visible = false; scene.add(this.ring);
  }
  // pull: { x, y } in pixels; yaw: which way the camera faces
  update(P, pull, yaw, range) {
    const px = Math.hypot(pull.x, pull.y); this.on = true; this.ready = px > 26; this.power = clamp((px - 26) / 112, 0, 1); this.target = null;
    this.dots.visible = this.ring.visible = this.ready; if (!this.ready) return;
    const sx = -pull.x / px, sz = -pull.y / px, c = Math.cos(yaw), s = Math.sin(yaw), dx = sx * c + sz * s, dz = -sx * s + sz * c, d = lerp(3, range, this.power);
    this.dir = { x: dx, z: dz }; const x = P.x + dx * d, z = P.z + dz * d; this.target = findCast(P.x, P.z, x, z, range, 1.3);
    const T = this.target || { x, z, d }; this.sweet = this.target ? this.lead(T.x, T.z, 1) : null; const col = this.sweet ? 0xffd23f : this.target ? 0xfff6e2 : 0x8b93a0;
    this.dots.material.color.set(col); this.ring.material.color.set(col); this.ring.position.set(T.x, this.target ? .16 : Math.max(.2, P.y + .1), T.z); this.ring.scale.setScalar((this.sweet ? 1.25 : 1) * (1 + Math.sin(U.time.value * 9) * .07));
    for (let i = 0; i < DOTS; i++) { const t = (i + 1) / (DOTS + 1), r = this.target ? .085 : .055; this.M.makeScale(r, r, r).setPosition(lerp(P.x, T.x, t), lerp(P.y + 1.7, .1, t) + Math.sin(t * Math.PI) * (1.6 + T.d * .12), lerp(P.z, T.z, t)); this.dots.setMatrixAt(i, this.M); } this.dots.instanceMatrix.needsUpdate = true;
  }
  end() { this.on = false; this.dots.visible = this.ring.visible = false; const t = this.target; this.target = null; return this.ready ? t : null; }
  // Is this spot just ahead of a swimming fish? `later` looks that many seconds into the future.
  lead(x, z, later = 0) {
    for (const f of this.shoal.list) { if (f.mode !== 'roam') continue; const hx = Math.cos(f.a), hz = -Math.sin(f.a), dx = x - f.x - hx * f.v * later, dz = z - f.z - hz * f.v * later, d = Math.hypot(dx, dz); if (d > f.len * .45 && d < 2.9 + f.len * .4 && (dx * hx + dz * hz) / d > .55) return f; }
    return null;
  }
  // Did it land on a fish's head?
  bonk(x, z) { return this.shoal.list.find(f => f.mode === 'roam' && Math.hypot(f.x - x, f.z - z) < f.len * .5) || null; }
}
