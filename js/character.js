// The angler. Placeholder built from simple shapes; set CHARACTER.model in config.js to swap in a .glb.
import * as THREE from 'three';
import { CHARACTER, MOVE } from './config.js';
import { RODS } from './data/gear.js';
import { ball, box, cyl, cone, blob, merge, damp, angleTo, clamp, tint } from './util.js';
import { canStand, surface } from './terrain.js';

const SKIN = 0xf2bd94, COAT = 0xf7bd3a, HAIR = 0x7a4a2c, BOOT = 0xe0573f, PANTS = 0x4a7f9b;
const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const part = (list, parent, at = [0, 0, 0]) => { const m = new THREE.Mesh(merge(list), mat); m.castShadow = true; m.position.set(...at); parent.add(m); return m; };

export class Character {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    this.pos = this.root.position; this.heading = Math.PI; this.want = Math.PI; this.speed = 0; this.phase = 0; this.pose = 'idle'; this.poseT = 0; this.t = 0;
    this.bend = 0; this.rodPitch = -.5; this.onStep = () => {};
    this.body = new THREE.Group(); this.root.add(this.body);
    this.buildPlaceholder(); this.buildRod();
    if (CHARACTER.model) this.loadModel(CHARACTER.model);
  }
  buildPlaceholder() {
    const b = this.puppet = new THREE.Group(); this.body.add(b);
    this.torso = part([tint(new THREE.CapsuleGeometry(.33, .32, 5, 12), COAT, { at: [0, .82, 0], scale: [1, 1, .88], shade: .3 }), cone(.46, .5, COAT, { at: [0, .62, 0], scale: [1, 1, .9], shade: .3 }, 12),
      cyl(.24, .27, .13, 0xe9674c, { at: [0, 1.17, 0] }, 12), box(.5, .5, .26, 0x3f8f8a, { at: [0, .88, -.36], shade: .3 }), box(.36, .2, .1, 0x5fb0a6, { at: [0, .78, -.52] }), cyl(.1, .1, .56, 0xf0e2c4, { at: [0, 1.2, -.37], rot: [0, 0, 1.57] }, 8), ...[.62, .82, 1].map(y => ball(.032, 0xfff3d6, { at: [0, y, .31 + (y < .7 ? .06 : 0)] }, 6))], b);
    this.head = part([ball(.36, SKIN, { at: [0, .3, 0], scale: [1, .95, .95], shade: .08 }, 16), blob(.375, HAIR, { at: [0, .36, -.05], scale: [1.02, .95, 1], shade: .2 }, 2), ball(.33, SKIN, { at: [0, .27, .075], scale: [.98, .88, .92], shade: 0 }, 16),
      ...[-1, 1].flatMap(s => [ball(.048, 0x33281f, { at: [s * .13, .29, .365], scale: [1, 1.35, .6], shade: 0 }, 8), ball(.016, 0xffffff, { at: [s * .13 + .015, .325, .395], shade: 0 }, 5), ball(.06, 0xee8f78, { at: [s * .215, .19, .315], scale: [1, .7, .4], shade: 0 }, 8)]), ball(.04, 0xe5a27c, { at: [0, .225, .385], shade: 0 }, 6),
      cyl(.5, .55, .06, 0xe9cd8c, { at: [0, .52, -.02], rot: [-.06, 0, 0], shade: 0 }, 18), cyl(.27, .37, .26, 0xf0d898, { at: [0, .65, -.03], rot: [-.06, 0, 0] }, 16), cyl(.375, .385, .09, 0xe0573f, { at: [0, .565, -.02], rot: [-.06, 0, 0], shade: 0 }, 16)], b, [0, 1.16, 0]);
    this.legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .16, .5, 0); b.add(g); part([cyl(.13, .12, .3, PANTS, { at: [0, -.12, 0] }), cyl(.135, .15, .26, BOOT, { at: [0, -.33, 0] }), ball(.15, BOOT, { at: [0, -.41, .06], scale: [1, .62, 1.4] })], g); return g; });
    this.arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .33, 1.04, 0); b.add(g); part([tint(new THREE.CapsuleGeometry(.105, .3, 4, 8), COAT, { at: [0, -.2, 0], shade: .2 }), ball(.11, SKIN, { at: [0, -.46, 0] })], g); g.rotation.z = s * .25; return g; });
  }
  buildRod() {
    this.rod = new THREE.Group(); this.rod.position.set(.4, .85, .22); this.body.add(this.rod);
    const col = RODS[0].color; this.joints = []; let p = this.rod;
    part([cyl(.05, .055, .5, 0x4b3a30, { at: [0, .02, 0] }), cyl(.11, .11, .08, 0xd9dfe0, { at: [0, .16, .1], rot: [0, 0, 1.57] }, 10), box(.12, .03, .03, 0x4b3a30, { at: [.1, .16, .16] })], this.rod);
    for (let i = 0; i < 6; i++) { const j = new THREE.Group(); j.position.y = i ? .42 : .2; p.add(j); part([cyl(.04 - i * .0045, .045 - i * .0045, .44, col, { at: [0, .21, 0], shade: 0 }, 6), cyl(.05 - i * .004, .05 - i * .004, .03, 0xe9674c, { at: [0, .4, 0], shade: 0 }, 6)], j); this.joints.push(j); p = j; }
    this.tip = new THREE.Object3D(); this.tip.position.y = .43; p.add(this.tip);
  }
  async loadModel(url) {
    try {
      const { GLTFLoader } = await import('../vendor/loaders/GLTFLoader.js');
      const g = await new GLTFLoader().loadAsync(url), m = g.scene, b = new THREE.Box3().setFromObject(m), s = CHARACTER.height / (b.max.y - b.min.y);
      m.scale.setScalar(s); m.position.y = -b.min.y * s; m.rotation.y = CHARACTER.turn; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      this.puppet.visible = false; this.body.add(m); this.model = m;
      if (g.animations.length) {
        this.mixer = new THREE.AnimationMixer(m); const find = n => g.animations.find(a => a.name.toLowerCase().includes(n));
        this.clips = { idle: find(CHARACTER.clips.idle), walk: find(CHARACTER.clips.walk) || g.animations[0] };
        for (const k in this.clips) if (this.clips[k]) { this.clips[k] = this.mixer.clipAction(this.clips[k]); this.clips[k].play().setEffectiveWeight(0); }
      }
    } catch (e) { console.warn('Character model did not load, keeping the placeholder.', e); }
  }
  setPose(p) { if (p !== this.pose) { this.pose = p; this.poseT = 0; } }
  // dir: {x, z, power 0..1}. Slides along edges instead of sticking. Returns false when blocked.
  move(dir, dt) {
    if (!dir || dir.power < .05) { this.speed = damp(this.speed, 0, 14, dt); return true; }
    this.want = Math.atan2(dir.x, dir.z); this.speed = damp(this.speed, MOVE.speed * dir.power, 10, dt);
    const y = surface(this.pos.x, this.pos.z), wade = y < -.02 ? .72 : 1, step = this.speed * dt * wade;
    for (const off of [0, .45, -.45, .9, -.9, 1.3, -1.3]) {
      const a = this.want + off, k = step * Math.cos(off * .85), nx = this.pos.x + Math.sin(a) * k, nz = this.pos.z + Math.cos(a) * k;
      // look a little ahead so feet stay off the very edge
      if (canStand(nx, nz, y) && canStand(nx + Math.sin(a) * .12, nz + Math.cos(a) * .12, y)) { this.pos.x = nx; this.pos.z = nz; return Math.abs(off) < 1; }
    }
    this.speed = 0; return false;
  }
  face(x, z) { this.want = Math.atan2(x - this.pos.x, z - this.pos.z); }
  update(dt) {
    this.t += dt; this.poseT += dt;
    this.heading += angleTo(this.heading, this.want) * (1 - Math.exp(-MOVE.turn * dt)); this.root.rotation.y = this.heading;
    this.pos.y = damp(this.pos.y, surface(this.pos.x, this.pos.z), 16, dt);
    const w = clamp(this.speed / MOVE.speed, 0, 1), was = Math.floor(this.phase / Math.PI); this.phase += dt * (5 + w * 8.5) * (w > .05 ? 1 : 0);
    if (w > .08 && Math.floor(this.phase / Math.PI) !== was) this.onStep(Math.floor(this.phase / Math.PI) % 2 ? 1 : -1);
    const s = Math.sin(this.phase), t = this.t, p = this.pose, pt = this.poseT;
    let armR = -.9 - s * .1 * w, armL = s * .75 * w + Math.sin(t * 1.6) * .04, rod = -.42, lean = w * .16, hop = Math.abs(s) * .1 * w, rz = 0;
    if (p === 'cast') { const k = clamp(pt / .28, 0, 1), f = clamp((pt - .28) / .16, 0, 1); rod = -.4 - k * .75 + f * 2.5; armR = -1 - k * 1.3 + f * 1.25; armL = -.8; lean = -.18 * k + .4 * f; }
    if (p === 'wait') { rod = 1.02 + Math.sin(t * 1.3) * .02; armR = -1.05; armL = -.55; lean = .04; }
    if (p === 'reel') { rod = .62 - this.bend * .3; armR = -1.15 - this.bend * .2; armL = -1.15 + Math.sin(t * 16) * .18 * (this.reeling ? 1 : .1); lean = -.1 - this.bend * .16; rz = Math.sin(t * 5) * .03 * this.bend; }
    if (p === 'aim') { const k = this.draw || 0; rod = -.45 - k * .95; armR = -1.1 - k * 1.25; armL = -.7; lean = -.06 - k * .16; }
    if (p === 'show') { armR = armL = -2.75 + Math.sin(t * 3) * .05; hop = Math.abs(Math.sin(pt * 7)) * .22 * Math.max(0, 1 - pt); lean = -.05; }
    if (p === 'shrug') { armR = -1; armL = -1; rod = -.3; lean = 0; rz = Math.sin(pt * 9) * .08 * Math.max(0, 1 - pt); }
    this.rod.visible = p !== 'show';
    const q = 1 - Math.exp(-(p === 'cast' ? 34 : 13) * dt), A = this.arms;
    A[1].rotation.x += (armR - A[1].rotation.x) * q; A[0].rotation.x += (armL - A[0].rotation.x) * q; this.rodPitch += (rod - this.rodPitch) * q;
    // side: the rod leans left or right while fighting a fish
    this.sideNow = damp(this.sideNow || 0, p === 'reel' ? this.side || 0 : 0, 12, dt); this.rod.rotation.x = this.rodPitch; this.rod.rotation.z = this.sideNow * .95; rz += this.sideNow * .2; this.joints.forEach((j, i) => j.rotation.x = this.bend * (.1 + i * .045));
    this.legs[0].rotation.x = s * .85 * w; this.legs[1].rotation.x = -s * .85 * w;
    this.body.rotation.x += (lean - this.body.rotation.x) * q; this.body.rotation.z = rz + s * .04 * w; this.body.position.y = hop + Math.sin(t * 2) * .012;
    this.head.rotation.x = -lean * .6 + (p === 'wait' ? .12 : 0); this.head.rotation.y = p === 'idle' && w < .05 ? Math.sin(t * .5) * .35 * smoothPulse(t) : 0;
    this.torso.scale.y = 1 + Math.sin(t * 2) * .012;
    if (this.mixer) { this.mixer.update(dt); this.clips.walk?.setEffectiveWeight?.(w); this.clips.idle?.setEffectiveWeight?.(1 - w); }
  }
  tipPosition(out) { this.root.updateWorldMatrix(true, true); return this.tip.getWorldPosition(out); }
}
const smoothPulse = t => Math.max(0, Math.sin(t * .23));
