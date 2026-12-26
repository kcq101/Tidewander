// The angler: walking, and all the little performances. Shapes live in data/characters.js.
// The 'angler' look is a 3D file (CHARACTER.model in config.js), posed in hero.js.
import * as THREE from 'three';
import { CHARACTER, MOVE } from './config.js';
import { RODS } from './data/gear.js';
import { LOOKS, face } from './data/characters.js';
import { Hero, HERO_ANTICS } from './hero.js';
import { cyl, box, merge, damp, angleTo, clamp, rand, smooth } from './util.js';
import { canStand, surface, level } from './terrain.js';
import { rise } from './leap.js';

const NECK = .94, HIP = .3, SHOULDER = [.335, .86];
const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const part = (list, parent, at = [0, 0, 0], shadow = true) => { const m = new THREE.Mesh(merge(list), mat); m.castShadow = shadow; m.position.set(...at); parent.add(m); return m; };
// What it does when left alone: name -> seconds. Any touch of the controls ends it.
const ANTICS = { wave: 2.4, stretch: 2.6, twirl: 1.5, dance: 3.2 };

export class Character {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    this.pos = this.root.position; this.heading = 0; this.want = 0; this.speed = 0; this.pace = 0; this.phase = 0; this.pose = 'idle'; this.poseT = 0; this.t = 0;
    this.bend = 0; this.rodPitch = -.5; this.onStep = this.onLand = () => {}; this.air = null; this.thud = 0; // air: a jump under way. thud: knees still bent from landing
    this.still = 2; this.antic = null; this.anticT = 0; this.nextAntic = 2.6; this.blinkT = 1.5; this.startleT = 9; this.camYaw = 0; this.glance = null; this.joy = 1; this.sail = 0; this.thrill = null; this.afterglow = this.regret = 0; // thrill: how exciting this catch is, 0 to 1, or null before it is known
    this.sway = { x: 0, v: 0 }; this.lift = { x: 0, v: 0 }; this.squash = { x: 0, v: 0 };
    this.body = new THREE.Group(); this.root.add(this.body);
    this.sideNow = 0; this.buildRod(); this.wear(CHARACTER.look); this.ready = this.loadModel();
  }
  // Change into another look at any time: player.wear('frog')
  wear(id) {
    this.look = LOOKS[id] ? id : CHARACTER.look; const K = LOOKS[this.look].build ? LOOKS[this.look] : LOOKS.otter, L = K.build(this.coat ?? K.coat), F = face(L);
    if (this.puppet) { this.body.remove(this.puppet); this.puppet.traverse(o => o.geometry?.dispose()); }
    const b = this.puppet = new THREE.Group(); b.visible = !this.heroic; if (this.hero) this.hero.group.visible = this.heroic; this.rod.visible = !this.heroic || !!this.hero; this.body.scale.setScalar(this.heroic ? CHARACTER.height / 2 : 1); this.rod.scale.set(this.heroic ? .72 : 1, 1, this.heroic ? .72 : 1); if (!this.heroic) this.rod.position.set(.5, .82, .24); this.body.add(b);
    this.torso = part(L.torso, b); this.head = new THREE.Group(); this.head.position.y = NECK; b.add(this.head); part(L.head, this.head);
    this.flop = L.flop ? part(L.flop.shapes, this.head, L.flop.at) : null; this.tail = L.tail ? part(L.tail.shapes, b, L.tail.at) : null;
    this.eyes = part(F.open, this.head, [0, L.eyes.y, 0], false); this.happy = part(F.happy, this.head, [0, L.eyes.y, 0], false);
    this.smile = part(F.smile, this.head, [0, L.mouth.y, L.mouth.z], false); this.wow = part(F.wow, this.head, [0, L.mouth.y - .02, L.mouth.z], false);
    const limb = (list, at) => { const g = new THREE.Group(); g.position.set(...at); b.add(g); part(list, g); return g; };
    this.legs = [-1, 1].map(s => limb(L.leg(s), [s * .16, HIP, 0]));
    this.arms = [-1, 1].map(s => limb(L.arm(s), [s * SHOULDER[0], SHOULDER[1], 0]));
  }
  buildRod() {
    this.rod = new THREE.Group(); this.rod.position.set(.5, .82, .24); this.body.add(this.rod);
    const col = RODS[0].color; this.joints = []; let p = this.rod;
    part([cyl(.05, .055, .5, 0x4b3a30, { at: [0, .02, 0] }), cyl(.11, .11, .08, 0xd9dfe0, { at: [0, .16, .1], rot: [0, 0, 1.57] }, 10), box(.12, .03, .03, 0x4b3a30, { at: [.1, .16, .16] })], this.rod);
    for (let i = 0; i < 6; i++) { const j = new THREE.Group(); j.position.y = i ? .42 : .2; p.add(j); part([cyl(.04 - i * .0045, .045 - i * .0045, .44, col, { at: [0, .21, 0], shade: 0 }, 6), cyl(.05 - i * .004, .05 - i * .004, .03, 0xe9674c, { at: [0, .4, 0], shade: 0 }, 6)], j); this.joints.push(j); p = j; }
    this.tip = new THREE.Object3D(); this.tip.position.y = .43; p.add(this.tip);
  }
  // The 3D file. Until it arrives nobody is shown; if it can't be read, a built-in look steps in.
  async loadModel() {
    try { this.hero = await Hero.load(CHARACTER.model); this.body.add(this.hero.group); }
    catch (e) { console.warn('Character model did not load, using a built-in one.', e); this.broken = true; }
    this.wear(this.look);
  }
  get heroic() { return this.look === 'angler' && !this.broken; }
  toward(at) { return clamp(angleTo(this.heading, Math.atan2(at.x - this.pos.x, at.z - this.pos.z)), -1, 1); }
  // Dye the outfit, e.g. one color per save slot. null goes back to the look's own color.
  setColor(hex) { if (hex !== this.coat) { this.coat = hex; this.wear(this.look); } }
  setPose(p) { if (p !== this.pose) { this.pose = p; this.poseT = 0; this.rest(); } }
  perform(antic) { if (this.heroic && !HERO_ANTICS[antic] && antic !== 'sit') antic = 'wave'; this.still = Math.max(this.still, .1); this.antic = antic; this.anticT = 0; }
  rest() { this.still = 0; this.antic = null; this.nextAntic = rand(3.5, 6); }
  // What is going on around it: the fishing, which way the camera faces, and something worth looking at.
  notice(fishing, camYaw, glance) {
    this.camYaw = camYaw; this.glance = glance; this.joy = fishing.catch?.sp.rarity || 1; this.fighting = !!fishing.run; this.strain = fishing.tension;
    const bite = fishing.state === 'bite'; if (bite && !this.bitten) this.startleT = 0; this.bitten = bite;
  }
  // dir: {x, z, power 0..1}. Slides along edges instead of sticking. Returns false when blocked.
  move(dir, dt) {
    if (this.air) { this.speed = dir ? this.speed : damp(this.speed, 0, 3, dt); this.pace = 0; return true; }
    if (!dir || dir.power < .05) { this.speed = damp(this.speed, 0, 11, dt); this.pace = this.speed; return true; }
    this.want = Math.atan2(dir.x, dir.z); const about = Math.abs(angleTo(this.heading, this.want)); this.speed = damp(this.speed, MOVE.speed * dir.power * (1 - .5 * smooth(.7, 2.4, about)), 8, dt); // slow into a sharp turn
    const y = surface(this.pos.x, this.pos.z), wade = y - level(this.pos.x, this.pos.z) < -.02 ? .72 : 1, step = this.speed * dt * wade; this.pace = this.speed * wade;
    for (const off of [0, .45, -.45, .9, -.9, 1.3, -1.3]) {
      const a = this.want + off, k = step * Math.cos(off * .85), nx = this.pos.x + Math.sin(a) * k, nz = this.pos.z + Math.cos(a) * k;
      // look a little ahead so feet stay off the very edge
      if (canStand(nx, nz, y) && canStand(nx + Math.sin(a) * .12, nz + Math.cos(a) * .12, y)) { this.pos.x = nx; this.pos.z = nz; return Math.abs(off) < 1; }
    }
    this.speed = this.pace = 0; return false;
  }
  // Jump along a worked-out arc (js/leap.js), or straight up when there is nowhere to land.
  leap(to) {
    const P = this.pos, x = to?.x ?? P.x, z = to?.z ?? P.z, y0 = P.y, y1 = to?.y ?? surface(P.x, P.z), d = Math.hypot(x - P.x, z - P.z); this.rest(); if (d > .1) this.heading = this.want = Math.atan2(x - P.x, z - P.z);
    this.air = { x0: P.x, z0: P.z, y0, x1: x, z1: z, y1, d, x: P.x, z: P.z, H: rise(y0, y1, d), T: .5 + d * .045, t: 0, s: 0 }; this.squash.v += 1.6;
  }
  fly(dt) {
    const A = this.air, P = this.pos; if (P.x !== A.x || P.z !== A.z) { this.air = null; return; } // someone carried them off
    A.t += dt; const s = A.s = Math.min(1, A.t / A.T); P.x = A.x = A.x0 + (A.x1 - A.x0) * s; P.z = A.z = A.z0 + (A.z1 - A.z0) * s; P.y = A.y0 + (A.y1 - A.y0) * s + 4 * A.H * s * (1 - s); this.floor = A.y0 + (A.y1 - A.y0) * s;
    if (s === 1) { this.air = null; this.thud = 1; this.squash.v -= 1.8; this.onLand(); }
  }
  face(x, z) { this.want = Math.atan2(x - this.pos.x, z - this.pos.z); }
  update(dt) {
    this.t += dt; this.poseT += dt; this.startleT += dt; this.afterglow -= dt; this.regret -= dt;
    const p = this.pose, pt = this.poseT, t = this.t, w = clamp(this.speed / MOVE.speed, 0, 1);

    // Left alone it looks for something to do: first a wave, then other antics, and after a while it sits down.
    const play = this.heroic ? HERO_ANTICS : ANTICS, sailing = p === 'idle' && this.sail > .6; // under way in the boat: sit down and watch the bow
    if (p !== 'idle' || w > .05 || sailing) { if (this.still) this.rest(); }
    else {
      this.still += dt; this.anticT += dt; const sitting = this.antic === 'sit';
      if (this.antic && !sitting && this.anticT > play[this.antic]) { this.antic = null; this.nextAntic = this.still + rand(2.5, 5); }
      if (!this.antic && this.still > this.nextAntic ) { this.antic = this.still < 8 ? 'wave' : this.still > 24 ? 'sit' : Object.keys(play)[Math.floor(rand(Object.keys(play).length))]; this.anticT = 0; }
      if (this.antic) this.want = this.camYaw; // play to the audience
    }
    const a = this.antic, at = this.anticT, last = this.heading;
    this.heading += angleTo(this.heading, this.want) * (1 - Math.exp(-(a ? 6 : MOVE.turn) * dt)); this.root.rotation.y = this.heading;
    this.thud = damp(this.thud, 0, 9, dt); if (this.air) this.fly(dt); else { this.pos.y = damp(this.pos.y, surface(this.pos.x, this.pos.z), 16, dt); this.floor = this.pos.y; }
    const was = Math.floor(this.phase / Math.PI); this.phase += this.air ? 0 : this.heroic && this.hero ? this.hero.stride(dt, this.pace) : dt * (6 + w * 8.5) * (w > .05 ? 1 : 0);
    const stepped = Math.floor(this.phase / Math.PI) !== was; if (w > .08 && stepped) this.onStep(Math.floor(this.phase / Math.PI) % 2 ? 1 : -1);

    if (this.heroic) { this.sideNow = damp(this.sideNow, p === 'reel' ? this.side || 0 : 0, 12, dt); this.joints.forEach((j, i) => j.rotation.x = this.bend * (.1 + i * .045)); this.bank = damp(this.bank || 0, clamp(angleTo(last, this.heading) / Math.max(dt, .001), -4, 4) * w * -.035, 6, dt); this.hero?.update(dt, this, clamp(this.pace / MOVE.speed, 0, 1)); return; }

    // Resting and walking: a bouncy waddle.
    const s = Math.sin(this.phase), up = Math.abs(s), breath = Math.sin(t * 2.2);
    let armR = -.9 - s * .1 * w, armL = s * .95 * w + Math.sin(t * 1.6) * .05, out = .3 + w * .25, outR = .22, reach = 1, reachL = 0, rod = -.42, lean = w * .14, hop = up * .17 * w, rz = s * .11 * w, spin = 0, sink = 0;
    let legL = s * 1.05 * w, legR = -legL, hx = 0, hy = 0, hz = -s * .05 * w, sq = w * (up - .55) * .09 + breath * .014, glad = false, wow = false, wide = 1;

    if (p === 'idle' && w < .05 && !a) { if (this.glance) { hy = clamp(angleTo(this.heading, Math.atan2(this.glance.x - this.pos.x, this.glance.z - this.pos.z)), -1, 1); hx = .12; } else hy = Math.sin(t * .5) * .35; }
    if (a) {
      const k = smooth(0, .3, at) * (a === 'sit' ? 1 : smooth(0, .3, ANTICS[a] - at)); hx = -.34 * k;
      if (a === 'wave') { armL = 0; out = .3 + k * (1.85 + Math.sin(at * 13) * .35); reachL = 1 + .35 * k; hz = .14 * k; hop = Math.max(0, Math.sin(at * 6.5)) * .1 * k; glad = at > .5 && at < 1.9; wow = glad; }
      if (a === 'stretch') { armL = -2.9 * k; out = .3 + .25 * k; sq = .1 * k; wow = at > .5 && at < 1.9; glad = wow; hx = -.5 * k; }
      if (a === 'twirl') { spin = smooth(.15, 1.15, at) * Math.PI * 2; hop = Math.sin(clamp((at - .15) / 1, 0, 1) * Math.PI) * .5; out = .3 + 1.2 * k; sq = -.12 * smooth(.15, 0, Math.abs(at - .1)); glad = wow = at > .3; }
      if (a === 'dance') { const b = Math.sin(at * 8.5); rz = b * .17 * k; hop = Math.abs(b) * .12 * k; armL = -1.4 * k + b * .7 * k; out = .3 + .5 * k; hz = -b * .2 * k; legL = Math.max(0, b) * -.7 * k; legR = Math.max(0, -b) * -.7 * k; glad = true; }
      if (a === 'sit') { sink = -.27 * k; legL = (-1.42 + Math.sin(t * 3) * .16) * k; legR = (-1.42 - Math.sin(t * 3) * .16) * k; armL = -.25; out = .5; hz = Math.sin(t * 1.5) * .09; hy = Math.sin(t * .4) * .3; glad = Math.sin(t * .45) > .55; }
    }
    if (sailing) { if (!this.helm) { sink = -.27; legL = legR = -1.42; } /* the cruiser is steered standing, to see over the cabin */ hop = 0; hy = Math.sin(t * .6) * .3; hx = -.08; rz = Math.sin(t * 1.7) * .05; glad = this.sail > 7; wow = glad; if (glad) { armL = 0; out = 2.1 + Math.sin(t * 9) * .15; } }
    if (this.air) { const k = Math.sin(this.air.s * Math.PI), j = this.air.d > .3 ? 1 : 0; legL = j ? -.9 * k : -.5 * k; legR = j ? .8 * k : -.5 * k; armL = -.4; out = .4 + 1.5 * k; hop = 0; lean = .12 * j; glad = wow = k > .3; }
    if (p === 'cast') { const k = clamp(pt / .28, 0, 1), f = clamp((pt - .28) / .16, 0, 1), e = smooth(1, .5, pt); rod = -.4 - k * .75 + f * 2.5; armR = -1 - k * 1.3 + f * 1.25; armL = -.8 - f * .5; out = .5 + f * .5; lean = -.2 * k + .46 * f * e; hop = Math.sin(f * Math.PI) * .16; sq = -.1 * k * (1 - f); spin = (k - f) * .5; wow = pt > .28 && pt < .9; }
    if (p === 'wait') { rod = 1.02 + Math.sin(t * 1.3) * .02; armR = -1.05; armL = -.6; lean = .04; hx = .1 + Math.sin(t * 1.1) * .03; hz = Math.sin(t * .8) * .1; rz = Math.sin(t * 1.6) * .025; legL = -Math.max(0, Math.sin(t * 5)) * .16 * smooth(1.5, 2.5, pt); }
    if (p === 'reel') { rod = .62 - this.bend * .3; armR = -1.15 - this.bend * .2; armL = -1.2 + Math.sin(t * 16) * .3 * (this.reeling ? 1 : .1); lean = -.1 - this.bend * .2; rz = Math.sin(t * 5) * .035 * this.bend; legL = -.35; legR = .3; hop = this.fighting ? Math.abs(Math.sin(t * 11)) * .05 : 0; hz = this.fighting ? Math.sin(t * 13) * .08 : 0; wow = this.fighting; wide = this.fighting ? 1.18 : 1; }
    if (p === 'aim') { const k = this.draw || 0; rod = -.45 - k * .95; armR = -1.1 - k * 1.25; armL = -.7; lean = -.06 - k * .16; sq = -.09 * k; hx = .1; }
    if (p === 'show') { const b = Math.sin(pt * 6.4), big = this.joy >= 3 ? 1.5 : 1; armR = armL = .5; out = outR = 2.45 + Math.sin(pt * 9) * .12; reach = 1.45; hop = Math.abs(b) * .1 * big + Math.abs(Math.sin(pt * 7)) * .24 * Math.max(0, 1 - pt); rz = b * .075 * big; hz = -b * .1; hx = -.12; lean = -.04; legL = Math.max(0, b) * -.45; legR = Math.max(0, -b) * -.45; if (big > 1) spin = smooth(.7, 1.5, pt) * Math.PI * 2; glad = pt % 3.2 < 2.3; wow = true; }
    if (p === 'shrug') { const k = Math.max(0, 1 - pt); armR = armL = -.9; out = outR = .85; rod = -.3; lean = 0; rz = Math.sin(pt * 9) * .06 * k; hy = Math.sin(pt * 11) * .4 * k; sq = -.04; }
    if (this.startleT < .5 && (p === 'wait' || p === 'reel')) { const k = this.startleT / .5; hop += Math.sin(k * Math.PI) * .34; sq += .1 * Math.sin(k * Math.PI); armL = -1.9; out = 1.1; wow = true; wide = 1.3; }

    // Loose bits (tail, tuft) and the squashy body trail behind on springs.
    const turning = angleTo(last, this.heading) / Math.max(dt, .001), spring = (o, goal, k, c) => { o.v += ((goal - o.x) * k - o.v * c) * dt; o.x += o.v * dt; };
    if (stepped && w > .3) this.squash.v -= .5; if (p !== this.wasPose) { this.squash.v -= .9; this.wasPose = p; }
    spring(this.sway, clamp(-turning * .09, -.8, .8), 130, 9); spring(this.lift, clamp(w * .35 + hop * 1.6, 0, .9), 150, 9); spring(this.squash, 0, 260, 13);

    const q = 1 - Math.exp(-(p === 'cast' ? 34 : 13) * dt), A = this.arms, ease = (o, k, v, r = q) => o[k] += (v - o[k]) * r;
    ease(A[1].rotation, 'x', armR); ease(A[0].rotation, 'x', armL); ease(A[0].rotation, 'z', -out, Math.min(1, q * 1.6)); ease(A[1].rotation, 'z', outR); A.forEach((m, i) => ease(m.scale, 'y', !i && reachL || reach));
    this.rod.visible = p !== 'show' && !this.stowed; this.rodPitch += (rod - this.rodPitch) * q;
    // side: the rod leans left or right while fighting a fish
    this.sideNow = damp(this.sideNow || 0, p === 'reel' ? this.side || 0 : 0, 12, dt); this.rod.rotation.x = this.rodPitch; this.rod.rotation.z = this.sideNow * .95 - (p === 'reel' ? 0 : .2); rz += this.sideNow * .2; this.joints.forEach((j, i) => j.rotation.x = this.bend * (.1 + i * .045));
    ease(this.legs[0].rotation, 'x', legL, w > .05 ? 1 : q); ease(this.legs[1].rotation, 'x', legR, w > .05 ? 1 : q);
    ease(this.body.rotation, 'x', lean); this.body.rotation.z = rz; this.body.rotation.y = spin; this.sink = damp(this.sink || 0, sink, 10, dt); this.body.position.y = hop + this.sink;
    const h = this.head.rotation; ease(h, 'x', hx - lean * .6); ease(h, 'y', hy, q * .6); ease(h, 'z', hz);
    const S = clamp(sq + this.squash.x, -.2, .2); this.puppet.scale.set(1 - S * .55, 1 + S, 1 - S * .55);
    if (this.tail) this.tail.rotation.set(this.lift.x * .7 + breath * .04, this.sway.x + Math.sin(t * (glad ? 13 : 2.4)) * (glad ? .4 : .14) + s * .3 * w, 0);
    if (this.flop) this.flop.rotation.set(-this.lift.x * .8, 0, this.sway.x * .8 + Math.sin(t * 2.7) * .06);

    // The face: blinks, happy eyes, open mouth.
    if ((this.blinkT -= dt) < -.13) this.blinkT = Math.random() < .2 ? .12 : rand(1.8, 4.5);
    this.happy.visible = glad; this.eyes.visible = !glad; this.eyes.scale.y = this.blinkT < 0 ? .12 : damp(Math.max(.5, this.eyes.scale.y), wide, 18, dt); this.wow.visible = wow; this.smile.visible = !wow;
  }
  tipPosition(out) { this.root.updateWorldMatrix(true, true); return this.tip.getWorldPosition(out); }
}
