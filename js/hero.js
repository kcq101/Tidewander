// The angler from a 3D file: a rigged .glb with Mixamo bone names and idle, walk and run clips.
// The clips move the legs. Everything to do with fishing is posed here, by reaching the hands to the rod.
import * as THREE from 'three';
import { CHARACTER, MOVE } from './config.js';
import { Face, MOODS, joy } from './face.js';
import { clamp, damp, lerp, smooth } from './util.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const a = V(), b = V(), c = V(), d = V(), n = V(), x = V(), y = V(), z = V(), q = Q(), r = Q(), ID = Q(), M = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0), ELBOW = { L: [.55, -.75, -.35], R: [-.55, -.75, -.35] };
// What it does when left alone: name -> seconds.
export const HERO_ANTICS = { wave: 2.4, scan: 3.4, stretch: 2.8 };

export class Hero {
  static async load(url) {
    const { GLTFLoader } = await import('../vendor/loaders/GLTFLoader.js');
    return new Hero(await new GLTFLoader().loadAsync(url));
  }
  constructor(g) {
    const m = this.group = g.scene, box = new THREE.Box3().setFromObject(m), s = 2 / (box.max.y - box.min.y); // two units tall here; Character scales the whole body, rod and all
    m.scale.setScalar(s); m.position.y = -box.min.y * s; m.rotation.y = CHARACTER.turn; this.bones = {};
    m.traverse(o => {
      if (o.isBone) this.bones[o.name.replace(/^mixamorig[:_]?/, '')] = o;
      if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = new THREE.MeshLambertMaterial({ map: o.material.map, color: o.material.color }); }
    });
    this.mixer = new THREE.AnimationMixer(m); this.clips = {};
    for (const k of ['idle', 'walk', 'run']) { const f = g.animations.find(q => q.name.toLowerCase().includes(k)); if (f) this.clips[k] = this.mixer.clipAction(f).play(); }
    const B = this.bones; this.rigged = !!(B.RightArm && B.RightForeArm && B.RightHand && B.LeftArm && B.LeftForeArm && B.LeftHand);
    let skin; m.traverse(o => { if (o.isSkinnedMesh) skin ??= o; }); if (CHARACTER.face && skin && B.Head) this.face = new Face(m, skin, B.Head);
    this.fingers = { L: this.curls('Left'), R: this.curls('Right') };
    this.w = { L: 0, sit: 0 }; this.grip = new THREE.Vector3(-.24, 1.18, .25); this.handL = new THREE.Vector3(.3, 1, .1); this.lean = 0; this.look = { x: 0, y: 0 };
  }
  curls(side) {
    const hand = this.bones[side + 'Hand'], out = []; if (!hand) return out;
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) for (let i = 1, turn = Q(); i < 4; i++) {
      const o = this.bones[`${side}Hand${f}${i}`]; if (!o) continue; turn.multiply(o.quaternion);
      out.push({ o, rest: o.quaternion.clone(), axis: new THREE.Vector3(1, 0, 0).applyQuaternion(turn.clone().invert()), k: f === 'Thumb' ? .35 : i === 1 ? 1.15 : 1.3 });
    }
    return out;
  }
  fist(side, k) { if (this['f' + side] === k) return; this['f' + side] = k; for (const f of this.fingers[side]) f.o.quaternion.copy(f.rest).multiply(q.setFromAxisAngle(f.axis, f.k * k)); }

  // Turn a bone by a world-space rotation, all the way or part of it.
  turn(o, rot, k = 1) { o.getWorldQuaternion(q); r.copy(ID).slerp(rot, k).multiply(q); o.parent.getWorldQuaternion(q).invert(); o.quaternion.copy(q.multiply(r)); o.updateWorldMatrix(false, true); }
  aim(o, child, dir, k) { o.getWorldPosition(x); child.getWorldPosition(y).sub(x).normalize(); this.turn(o, this.t1.setFromUnitVectors(y, dir), k); }
  t1 = Q();
  // Reach a hand to a world point, bending the elbow toward `pole`.
  reach(side, to, k) {
    if (k < .01) return; const B = this.bones, N = side === 'L' ? 'Left' : 'Right', U = B[N + 'Arm'], F = B[N + 'ForeArm'], H = B[N + 'Hand'];
    U.getWorldPosition(a); F.getWorldPosition(b); H.getWorldPosition(c); const l1 = a.distanceTo(b), l2 = b.distanceTo(c); n.subVectors(to, a); const D = clamp(n.length(), .08, (l1 + l2) * .995); n.normalize();
    const pole = d.set(...ELBOW[side]).applyQuaternion(this.facing); pole.addScaledVector(n, -pole.dot(n)).normalize();
    const cos = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), sin = Math.sqrt(1 - cos * cos); this.end.copy(a).addScaledVector(n, D);
    this.dir.copy(n).multiplyScalar(cos).addScaledVector(pole, sin); this.aim(U, F, this.dir, k); F.getWorldPosition(b); this.dir.subVectors(this.end, b).normalize(); this.aim(F, H, this.dir, k);
  }
  end = V(); dir = V(); facing = Q(); wrist = V(); eul = new THREE.Euler();
  // Close the right hand round the rod: thumb up the rod, palm against its side, fingers wrapping the front.
  hold(rod) {
    const H = this.bones.RightHand; rod.getWorldQuaternion(q); x.copy(UP).applyQuaternion(q); y.set(-.25, 0, 1).normalize().applyQuaternion(q); z.crossVectors(x, y); M.makeBasis(x, y, z); this.t2.setFromRotationMatrix(M);
    H.parent.getWorldQuaternion(q).invert(); H.quaternion.copy(q.multiply(this.t2)); H.updateWorldMatrix(false, true);
  }
  t2 = Q();
  // Turn an open hand: by default palms face each other with fingers up, to hold something between them.
  // palm and up, if given, are directions in the body's own space.
  cup(side, k, palm, up) {
    if (k < .01) return; const N = side === 'L' ? 'Left' : 'Right', s = side === 'L' ? 1 : -1, H = this.bones[N + 'Hand'], F = this.bones[N + 'ForeArm'];
    if (up) y.set(...up).normalize(); else y.set(-s * .08, 1, .1).normalize(); if (palm) z.set(...palm); else z.set(-s, 0, 0);
    z.addScaledVector(y, -y.dot(z)).normalize(); x.crossVectors(y, z); M.makeBasis(x, y, z); this.t2.setFromRotationMatrix(M).premultiply(this.facing);
    // the forearm takes half of the twist, so the wrist doesn't wring
    H.getWorldPosition(b); F.getWorldPosition(c); n.subVectors(b, c).normalize(); H.getWorldQuaternion(q).invert().premultiply(this.t2); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    this.turn(F, this.t1.setFromAxisAngle(n, Math.atan2(q.x * n.x + q.y * n.y + q.z * n.z, q.w) * k));
    H.getWorldQuaternion(q).slerp(this.t2, k); r.copy(q); H.parent.getWorldQuaternion(q).invert(); H.quaternion.copy(q.multiply(r)); H.updateWorldMatrix(false, true);
  }
  bend(o, rx, ry, rz = 0) { if (!o) return; this.turn(o, this.t1.setFromEuler(this.eul.set(rx, ry, rz)).premultiply(this.facing).multiply(this.t2.copy(this.facing).invert())); }

  // What the face shows, from what is going on.
  mood(P) {
    const p = P.pose, pt = P.poseT, M = MOODS;
    if (P.air) return M.glad;
    if (p === 'show') return P.thrill === null ? M.oh : joy(P.thrill, pt);
    if (p === 'shrug') return M.oops;
    if (P.startleT < .5 && (p === 'wait' || p === 'reel')) return M.oh;
    if (p === 'reel') return P.fighting ? M.brave : M.keen; if (p === 'wait' || p === 'aim' || p === 'cast') return M.keen;
    if (P.antic === 'wave') return M.glad; if (P.antic === 'stretch' && P.anticT > .5 && P.anticT < 2) return M.yawn; if (P.antic === 'sit') return M.content; if (P.sail > 6) return M.glad;
    return P.regret > 0 ? M.sheepish : P.afterglow > 0 ? M.glad : M.calm;
  }
  // How much of the run is mixed into the walk at this share of full speed.
  jog(w) { return clamp((w - .27) / .73, 0, 1); }
  // How far the legs move on, so the feet keep pace with the ground: radians, two steps to a turn.
  stride(dt, pace) { const S = CHARACTER.gait; return pace < .25 ? 0 : dt * Math.PI * 2 * pace / lerp(S.walk, S.run, this.jog(pace / MOVE.speed)); }

  update(dt, P, w) {
    const p = P.pose, pt = P.poseT, t = P.t, an = P.antic, at = P.anticT, sailing = p === 'idle' && P.sail > .6, walk = smooth(.05, .3, w), run = this.jog(w), beat = P.phase * 2, stir = walk * (.4 + run * .6);
    // ---- where the rod, the free hand and the body want to be. The rod is carried over the shoulder.
    let grip = [-.25, 1.2, .24], rod = -.72, tilt = .24, left = 0, L = null, fist = .25, lean = w * .1, hop = 0, rz = 0, sink = 0, sit = 0, hx = 0, hy = 0, rock = 0, fast = 11;
    // the arm with the rod gives with every step and swings a little against the legs; the rod nods after it
    if (p === 'idle' && walk > .01) { grip = [-.25 + Math.cos(P.phase) * .018 * stir, 1.2 + Math.sin(beat - .5) * .034 * stir, .24 + Math.cos(P.phase) * .055 * stir]; rod += Math.sin(beat - 1.3) * .045 * stir; tilt += Math.cos(P.phase - .4) * .03 * stir; rz = (P.bank || 0) + Math.cos(P.phase) * .016 * stir; fast = lerp(11, 24, walk); }
    if (p === 'idle' && walk < .1 && !an) { if (P.glance) { hy = P.toward(P.glance); hx = .12; } }
    if (an) {
      const k = smooth(0, .4, at) * (an === 'sit' ? 1 : smooth(0, .4, HERO_ANTICS[an] - at));
      if (an === 'wave') { left = k; L = [.5 + Math.sin(at * 9) * .1, 1.78, .16]; hx = -.18 * k; fist = 0; }
      if (an === 'scan') { left = k; L = [.29, 1.79, .3]; fist = 0; hy = Math.sin(at * 1.7) * .6 * k; hx = -.1 * k; }
      if (an === 'stretch') { left = k; L = [.22, 1.95, -.08]; lean = -.16 * k; hx = -.25 * k; }
      if (an === 'sit') { sit = 1; sink = -.76; hy = Math.sin(t * .4) * .35; hx = -.05; left = k; L = [.27, 1.02, .42]; lean = .14; }
    }
    if (sailing) { hy = Math.sin(t * .6) * .3; if (!P.helm) { sit = 2; sink = -.42; left = 1; L = [.24, .98, .34]; lean = .05; } else { left = 1; L = [.16, 1.12, .44]; } rock = Math.sin(t * 1.7) * .03; }
    const air = P.air, up = air ? smooth(0, .22, air.s) * smooth(1, .72, air.s) : 0, far = air && air.d > .3;
    if (air) { left = 1; L = [.52, 1.12 + .5 * up, .1]; fist = 0; lean = far ? .16 : .04; hx = -.06; fast = 20; } sink -= .13 * P.thud; lean += .12 * P.thud;
    if (p === 'cast') { const k = smooth(0, .28, pt), f = smooth(.28, .44, pt); grip = [lerp(-.3, -.18, f), lerp(lerp(1.2, 1.46, k), 1.18, f), lerp(lerp(.24, .02, k), .33, f)]; rod = -.6 - k * .7 + f * 2.2; tilt = .2 - f * .15; lean = -.14 * k + .32 * f * smooth(1.1, .5, pt); left = 1; L = [.34, 1.05 + k * .12, .26]; fast = 34; }
    if (p === 'wait') { grip = [-.08, 1.04, .28]; rod = 1 + Math.sin(t * 1.3) * .02; tilt = 0; left = 1; fist = .8; hx = .12; hy = Math.sin(t * .5) * .12; lean = .04; }
    if (p === 'reel') { grip = [-.08, 1.08 + P.bend * .07, .29 - P.bend * .06]; rod = .62 - P.bend * .3; tilt = 0; left = 1; fist = .9; rock = -.07 - P.bend * .16; lean = .1; rz = Math.sin(t * 5) * .03 * P.bend; hx = .05; sink = -.05 * P.bend; }
    if (p === 'aim') { const k = P.draw || 0; grip = [-.26, 1.2 + k * .28, .24 - k * .26]; rod = -.55 - k * .75; tilt = .2; lean = -.04 - k * .12; left = 1; L = [.32, 1.12, .32]; hx = .08; }
    if (p === 'show') { const b = Math.sin(pt * 3.2); left = 1; L = [.38, 1.95, .26]; fist = .15; hop = Math.sin(clamp(pt * 2.6, 0, 1) * Math.PI) * .14; hx = -.22; rz = b * .025 * (.6 + (P.thrill ?? .3) * 1.4); }
    if (p === 'shrug') { left = smooth(0, .2, pt) * smooth(1, .75, pt); L = [.48, 1.12, .3]; fist = 0; hy = Math.sin(pt * 9) * .35 * (1 - pt); hx = .15; }
    if (P.startleT < .5 && (p === 'wait' || p === 'reel')) { const k = Math.sin(P.startleT * 2 * Math.PI); rod -= .5 * k; rock = -.1 * k; hop = .05 * k; }

    this.face?.update(dt, this.mood(P), p === 'shrug' || P.startleT < .5 ? 20 : p === 'show' ? 12 : 7);

    // ---- the clips: feet keep time with the footsteps you hear
    const cyc = P.phase / (Math.PI * 2), A = this.clips; if (A.idle) A.idle.setEffectiveWeight(1 - walk);
    for (const [k, v] of [['walk', walk * (1 - run)], ['run', walk * run]]) if (A[k]) { const T = A[k].getClip().duration; A[k].setEffectiveWeight(v); A[k].timeScale = 0; A[k].time = (((cyc - (k === 'run' ? CHARACTER.gait.runLag : 0)) % 1) + 1) % 1 * T; }
    this.mixer.update(dt);

    const e = 1 - Math.exp(-fast * dt), G = this.grip; G.x += (grip[0] - G.x) * e; G.y += (grip[1] - G.y) * e; G.z += (grip[2] - G.z) * e;
    P.rod.position.copy(G); P.rodPitch += (rod - P.rodPitch) * e; this.tilt = lerp(this.tilt ?? tilt, tilt, e); P.rod.rotation.set(P.rodPitch, 0, P.sideNow * .95 + this.tilt); P.rod.visible = !P.stowed && (p !== 'show');
    this.lean = lerp(this.lean, lean, e); this.look.x = damp(this.look.x, hx - lean * .6, 8, dt); this.look.y = damp(this.look.y, hy, 6, dt); this.w.L = damp(this.w.L, left, 14, dt);
    this.w.sit = damp(this.w.sit, sit ? 1 : 0, 9, dt); if (sit) this.seat = sit; this.sink = damp(this.sink || 0, sink, 10, dt); this.rock = damp(this.rock || 0, rock, 10, dt);
    P.body.rotation.set(this.rock, 0, rz + P.sideNow * .12); P.body.position.y = hop + this.sink; if (!this.rigged) return;

    // ---- bones on top of the clips
    P.root.updateWorldMatrix(true, true); P.body.getWorldQuaternion(this.facing); const B = this.bones, W = v => P.body.localToWorld(v);
    this.bend(B.Spine1 || B.Spine, this.lean, 0); if (this.look.x || this.look.y) { this.bend(B.Neck, this.look.x * .4, this.look.y * .4); this.bend(B.Head, this.look.x * .6, this.look.y * .6); }
    if (this.w.sit > .01) for (const [N, s] of [['Left', 1], ['Right', -1]]) {
      const ground = this.seat === 1, U = B[N + 'UpLeg'], K = B[N + 'Leg'], F = B[N + 'Foot'], sway = Math.sin(t * 1.1 + s) * .03;
      this.aim(U, K, this.dir.set(...(ground ? [s * .3, .42 + sway, .85] : [s * .22, .02, 1])).normalize().applyQuaternion(this.facing), this.w.sit); this.aim(K, F, this.dir.set(...(ground ? [s * -.02, -.72, .62] : [0, -1, .22])).normalize().applyQuaternion(this.facing), this.w.sit); this.aim(F, B[N + 'ToeBase'], this.dir.set(s * .15, -.25, 1).normalize().applyQuaternion(this.facing), this.w.sit);
    }
    // in the air: a stride over a gap, or both knees up for a hop on the spot
    if (up > .01) for (const [N, s] of [['Left', 1], ['Right', -1]]) {
      const U = B[N + 'UpLeg'], K = B[N + 'Leg'], F = B[N + 'Foot'], T = !far ? [[s * .16, -.55, .75], [0, -1, -.35]] : s > 0 ? [[.1, -.25, 1], [0, -1, .2]] : [[-.08, -1, -.45], [0, -.55, -.9]];
      this.aim(U, K, this.dir.set(...T[0]).normalize().applyQuaternion(this.facing), up); this.aim(K, F, this.dir.set(...T[1]).normalize().applyQuaternion(this.facing), up);
    }
    P.rod.updateWorldMatrix(true, true);
    if (p === 'show') { this.reach('R', W(this.wrist.set(-.38, 1.95, .26)), 1); this.cup('R', smooth(0, .18, pt)); this.fist('R', .15); }
    else { // the wrist sits a palm's width behind the handle
      this.reach('R', P.rod.localToWorld(this.wrist.set(-.035, -.06, -.115)), 1); this.hold(P.rod); this.fist('R', 1);
    }
    const reel = p === 'wait' || p === 'reel';
    if (reel) { const s = p === 'reel' ? (P.crank = (P.crank || 0) + dt * (P.reeling ? 15 : 1)) : .6; P.rod.localToWorld(this.wrist.set(.15, .13 + Math.sin(s) * .045, .02 + Math.cos(s) * .045)); this.handL.lerp(P.body.worldToLocal(this.wrist), 1 - Math.exp(-22 * dt)); }
    else if (L) this.handL.lerp(this.wrist.set(...L), 1 - Math.exp(-16 * dt));
    if (this.w.L > .01) this.reach('L', W(this.wrist.copy(this.handL)), this.w.L); if (p === 'show') this.cup('L', smooth(0, .18, pt));
    if (an === 'wave') this.cup('L', this.w.L, [0, 0, 1], [.12 + Math.sin(at * 9 - .5) * .26, 1, .08]); // a friendly palm to whoever is watching, thumb toward the head
    if (an === 'scan') this.cup('L', this.w.L, [0, -1, .25], [-1, .12, .3]); // a flat hand shading the eyes
    if (an === 'stretch') this.cup('L', this.w.L, [-.5, 0, 1], [-.1, 1, 0]);
    this.fist('L', fist);
  }
}
