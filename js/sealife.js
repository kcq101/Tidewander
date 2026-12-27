// Things worth chasing on the water: feeding frenzies, where fish boil at the surface under diving gulls, and dolphins.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { FISH } from './data/fish.js';
import { height } from './terrain.js';
import { waters as river } from './river.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { ball, cone, merge, rand, pickWeighted } from './util.js';
const still = [...river, ...[...LAKE.waters, ...SWAMP.waters].filter(w => !w.secret)], LAST = 80, KINDS = ['bluefish', 'striped_bass', 'false_albacore', 'mahi', 'bluefin', 'barracuda', 'giant_trevally'], salt = [...SHORE.waters, ...EMBER.waters];

export class SeaLife {
  constructor(scene, g) { // g: { shoal, fx, audio, critters, sky }
    Object.assign(this, g); this.now = null; this.wait = 45; this.pod = null; this.podWait = 30;
    const L = [ball(.42, 0x7d9bb0, { scale: [.8, .85, 2.3], shade: .3 }, 14), ball(.36, 0xe9f1f4, { at: [0, -.12, .1], scale: [.75, .7, 2.1], shade: 0 }, 12), cone(.13, .5, 0x7d9bb0, { at: [0, -.03, 1.05], rot: [1.57, 0, 0], scale: [1, 1, .7] }, 8), cone(.2, .45, 0x6a889e, { at: [0, .45, -.1], rot: [-.5, 0, 0], scale: [.3, 1, 1] }, 6), ...[-1, 1].flatMap(s => [cone(.14, .5, 0x6a889e, { at: [s * .36, -.15, .25], rot: [-.6, 0, -s * 2], scale: [1, 1, .35] }, 6), ball(.2, 0x6a889e, { at: [s * .2, 0, -1.05], scale: [1.2, .2, .6], rot: [0, s * .5, 0] }, 8), ball(.04, 0x222222, { at: [s * .27, .04, .68], shade: 0 }, 6)])];
    this.fins = new THREE.InstancedMesh(merge(L), new THREE.MeshLambertMaterial({ vertexColors: true }), 3); this.fins.visible = false; this.fins.frustumCulled = false; scene.add(this.fins); this.O = new THREE.Object3D(); this.O.rotation.order = 'YXZ';
  }
  // Is this spot inside the frenzy?
  hot(x, z) { const n = this.now; return !!n && Math.hypot(x - n.x, z - n.z) < 5; }
  // Away from the sea it is a hatch: mayflies dance over a pool, and every fish there looks up.
  hatch(P, aboard) {
    const spots = still.filter(w => aboard || !w.boat).map(w => ({ w, d: Math.hypot(w.at[0] - P.x, w.at[1] - P.z) })).filter(s => s.w.r > 5 && s.d > 7 && s.d < 48); if (!spots.length) return;
    const { w } = spots[Math.floor(rand(spots.length))], id = pickWeighted(Object.fromEntries(Object.entries(w.fish).map(([i, n]) => [i, n * this.sky.keen(i)]))); this.now = { x: w.at[0], z: w.at[1], id, t: LAST, w, found: false, pop: 0, hatch: true }; for (let i = 0; i < 4; i++) this.feed(1); this.audio.chirp();
  }
  start(P, aboard, finder) {
    const spots = salt.map(w => ({ w, d: Math.hypot(w.at[0] - P.x, w.at[1] - P.z), ids: KINDS.filter(id => w.fish[id]) })).filter(s => s.ids.length && s.d > (aboard ? 14 : 8) && s.d < finder && (aboard || !s.w.boat)); if (!spots.length) return;
    const s = spots[Math.floor(rand(spots.length))], id = pickWeighted(Object.fromEntries(s.ids.map(i => [i, .2 + this.sky.keen(i)]))), [x, z] = s.w.at, w = { ...s.w, r: 3 }; this.now = { x, z, id, t: LAST, w, found: false, pop: 0 };
    for (let i = 0; i < 7; i++) this.feed(1); this.critters.flock = this.now; this.audio.gull(1);
  }
  feed(show) { const n = this.now, f = this.shoal.add(n.w, null, show, n.id, 1.1); if (f) { f.guest = f.frenzy = true; f.age = -n.t; } }
  update(dt, P, aboard, finder, playing) {
    const n = this.now, fx = this.fx; if (!playing) return;
    if (!n) { if ((this.wait -= dt) < 0) { this.wild ? this.hatch(P, aboard) : this.start(P, aboard, finder); this.wait = this.now ? rand(35, 70) : 8; } }
    else {
      n.t -= dt; const d = Math.hypot(n.x - P.x, n.z - P.z); if (d < 34) { if ((n.pop -= dt) < 0) { n.pop = rand(.1, .32); const a = rand(6.28), r = rand(3.4), x = n.x + Math.cos(a) * r, z = n.z + Math.sin(a) * r; Math.random() < .4 && height(x, z) < fx.level(x, z) - .1 ? fx.splash(x, z, rand(.2, .7) * (n.hatch ? .4 : 1)) : fx.ripple(x, z, rand(.8, 1.8)); if (d < 16 && Math.random() < .3) this.audio.splash(.25); } if (Math.random() < dt * .7 && this.shoal.list.filter(f => f.frenzy).length < 6) this.feed(1); }
      if (n.t < 0 || d > finder + 45 || !!n.hatch !== !!this.wild) { for (const f of this.shoal.list) if (f.frenzy && f.mode === 'roam') f.age = 30; this.now = this.critters.flock = null; }
    }
    // dolphins come alongside, out past the sandbar
    if (!this.pod) { if (aboard && P.z < -34 && (this.podWait -= dt) < 0) { const a = rand(6.28), s = Math.random() < .5 ? 1 : -1; this.pod = { x: P.x + Math.cos(a) * 9 - Math.sin(a) * 17 * s, z: P.z + Math.sin(a) * 9 + Math.cos(a) * 17 * s, a: Math.atan2(Math.sin(a) * s, -Math.cos(a) * s), t: 0, up: [0, 0, 0] }; this.podWait = rand(50, 100); } return; }
    const p = this.pod; p.t += dt; p.x += Math.sin(p.a) * 5.2 * dt; p.z += Math.cos(p.a) * 5.2 * dt; this.fins.visible = true;
    for (let i = 0; i < 3; i++) { const k = p.t * 2.1 - i * .9, y = Math.sin(k), o = this.O, x = p.x + Math.cos(p.a) * (i - 1) * 1.7 - Math.sin(p.a) * i * 1.1, z = p.z - Math.sin(p.a) * (i - 1) * 1.7 - Math.cos(p.a) * i * 1.1; o.position.set(x, y * 1.5 - .45, z); o.rotation.set(-Math.cos(k) * .75, p.a, 0); o.scale.setScalar(height(x, z) < -.9 ? 1 : 0); o.updateMatrix(); this.fins.setMatrixAt(i, o.matrix); const up = y > .3; if (up !== p.up[i]) { p.up[i] = up; if (o.scale.x) { fx.splash(x, z, .7); this.audio.splash(.35); } } }
    this.fins.instanceMatrix.needsUpdate = true; if (p.t > 9) { this.pod = null; this.fins.visible = false; }
  }
}
