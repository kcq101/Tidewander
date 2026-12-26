// The villagers: one body, many clothes. Who they are and where they stand is in js/data/village.js.
// Faces point toward +z. They breathe, look at whoever comes near, and move their hands when they talk.
import * as THREE from 'three';
import { ball, box, cyl, cone, tint, merge, angleTo, clamp, damp } from './util.js';

const INK = 0x2a211d, F = { shade: 0 }, both = f => [-1, 1].flatMap(f), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const pill = (r, h, c, o) => tint(new THREE.CapsuleGeometry(r, h, 5, 14), c, o), ring = (r, t, c, o, a = 6.283) => tint(new THREE.TorusGeometry(r, t, 7, 20, a), c, o);
const mix = (c, to, k) => new THREE.Color(c).lerp(new THREE.Color(to), k).getHex(), dark = (c, k = .28) => mix(c, 0x1c1410, k), pale = (c, k = .2) => mix(c, 0xffffff, k);

const HAIR = {
  short: c => [ball(.385, c, { at: [0, .1, -.045], scale: [1.02, .98, 1], shade: .2 }, 18), ...[-.2, -.06, .08, .2].map((x, i) => ball(.12, c, { at: [x, .3 - Math.abs(x) * .3, .26 - Math.abs(x) * .35], rot: [0, 0, i % 2 ? .5 : -.4], scale: [1.1, .7, .8], ...F }, 9)), ...both(s => [ball(.09, c, { at: [s * .33, .02, .08], scale: [.5, 1.3, .8], ...F }, 8)])],
  bun: c => [ball(.385, c, { at: [0, .1, -.05], scale: [1.02, 1, 1], shade: .2 }, 18), ball(.17, c, { at: [0, .42, -.2], shade: .15 }, 12), ...both(s => [ball(.2, c, { at: [s * .16, .23, .17], rot: [0, 0, s * .5], scale: [1.15, .55, .75], ...F }, 10), ball(.07, c, { at: [s * .34, -.06, .1], scale: [.5, 1.8, .7], ...F }, 8)])],
  long: c => [ball(.39, c, { at: [0, .1, -.05], scale: [1.03, 1, 1], shade: .2 }, 18), pill(.27, .36, c, { at: [0, -.2, -.16], scale: [1.25, 1, .7], shade: .25 }), ...both(s => [pill(.085, .36, c, { at: [s * .31, -.14, .08] }), ball(.18, c, { at: [s * .15, .26, .19], rot: [0, 0, s * .55], scale: [1.2, .5, .7], ...F }, 10)])],
  plait: c => [...HAIR.short(c), ...[0, 1, 2, 3, 4].map(i => ball(.1 - i * .009, c, { at: [.2 + i * .035, -.2 - i * .13, -.12 + i * .07], scale: [1, .85, 1], ...F }, 9))],
  bald: c => [...both(s => [ball(.13, c, { at: [s * .32, .02, -.08], scale: [.55, 1, 1.3], ...F }, 9)]), ball(.2, c, { at: [0, .0, -.29], scale: [1.4, .9, .5], ...F }, 10)],
};
const HAT = {
  cap: c => [ball(.41, c, { at: [0, .27, -.05], scale: [1.08, .5, 1.1], shade: .12 }, 16), box(.44, .05, .24, dark(c), { at: [0, .22, .37], rot: [.22, 0, 0], ...F }), ball(.04, dark(c), { at: [0, .48, -.05], ...F }, 6)],
  wide: c => [cyl(.62, .64, .045, c, { at: [0, .25, -.02], rot: [-.06, 0, 0], ...F }, 24), cyl(.31, .37, .28, c, { at: [0, .38, -.03], rot: [-.06, 0, 0], shade: .1 }, 18), cyl(.372, .378, .07, dark(c, .5), { at: [0, .29, -.03], rot: [-.06, 0, 0], ...F }, 18)],
  knit: c => [ball(.4, c, { at: [0, .2, -.04], scale: [1.03, .84, 1.03], shade: .1 }, 16), ring(.37, .065, dark(c, .18), { at: [0, .16, -.03], rot: [1.62, 0, 0], ...F })],
  beret: c => [ball(.43, c, { at: [.07, .33, -.05], rot: [0, 0, -.22], scale: [1.1, .3, 1.1], shade: .1 }, 16), cyl(.015, .015, .08, c, { at: [.1, .48, -.05], ...F }, 5)],
  scarf: c => [ball(.4, c, { at: [0, .13, -.06], scale: [1.03, 1, 1], shade: .12 }, 16), ball(.1, c, { at: [0, -.13, -.38], ...F }, 8), ...both(s => [cone(.08, .26, c, { at: [s * .07, -.27, -.4], rot: [0, 0, 3.14 + s * .3], ...F }, 6)])],
};
const BEARD = {
  full: c => [ball(.26, c, { at: [0, -.2, .15], scale: [1.12, 1, .82], shade: .14 }, 13), ...both(s => [ball(.1, c, { at: [s * .09, -.09, .335], rot: [0, 0, -s * .35], scale: [1.2, .55, .6], ...F }, 9), ball(.1, c, { at: [s * .29, -.06, .1], scale: [.6, 1.4, .9], ...F }, 8)])],
  tache: c => both(s => [ball(.095, c, { at: [s * .09, -.095, .34], rot: [0, 0, -s * .3], scale: [1.35, .5, .6], ...F }, 9)]),
};
const HELD = {
  pipe: () => [cyl(.014, .014, .2, 0x3a2a20, { at: [.11, -.13, .43], rot: [1.3, 0, -.3], ...F }, 5), cyl(.045, .035, .1, 0x5a3a26, { at: [.14, -.12, .53], ...F }, 8)],
};

export class Person {
  // look: { skin, hair, cut, hat, hatColor, beard, top, under, legs, apron, coat, scarf, skirt, glasses, tall, wide, face, holds }
  constructor(L) {
    const root = this.root = new THREE.Group(), part = (list, parent, at = [0, 0, 0]) => { const g = new THREE.Group(), m = new THREE.Mesh(merge(list), mat); m.castShadow = m.receiveShadow = true; g.position.set(...at); g.add(m); parent.add(g); return g; };
    const S = L.skin, W = L.wide || 1, T = L.top, body = this.body = new THREE.Group(); root.add(body); root.scale.setScalar(L.tall || 1);
    part([...(L.skirt ? [cyl(.3 * W, .5 * W, .82, L.skirt, { at: [0, .58, 0], shade: .25 }, 18), cyl(.505 * W, .51 * W, .05, dark(L.skirt), { at: [0, .19, 0], ...F }, 18)] : both(s => [pill(.155 * W, .34, L.legs, { at: [s * .16 * W, .5, 0], shade: .2 })])), ...both(s => [cyl(.13, .15, .26, dark(L.boots || 0x5a4030, .1), { at: [s * .16, .17, 0] }, 10), ball(.16, L.boots || 0x5a4030, { at: [s * .165, .08, .07], scale: [.92, .6, 1.4], shade: .15 }, 11)])], root);
    // torso: shirt, then whatever goes over it
    const B = [pill(.29 * W, .34, L.under || T, { at: [0, 1.08, 0], scale: [1.04, 1, .82], shade: .16 }), cyl(.09, .11, .14, S, { at: [0, 1.47, 0], ...F }, 9)];
    if (L.coat) B.push(cyl(.32 * W, .43 * W, .84, L.coat, { at: [0, .92, -.02], scale: [1.03, 1, .84], shade: .24 }, 18), pill(.305 * W, .2, L.coat, { at: [0, 1.17, -.015], scale: [1.05, 1, .84], shade: .1 }), box(.1, .92, .05, dark(L.coat, .14), { at: [0, .96, .3 * W], rot: [-.09, 0, 0], ...F }), ...[.74, .94, 1.14].map(y => ball(.03, 0xc9a45c, { at: [.075, y, .345 * W - (y - .74) * .1], ...F }, 7)), ...both(s => [box(.17, .3, .05, dark(L.coat, .14), { at: [s * .13, 1.32, .235], rot: [-.2, 0, -s * .5], ...F })]));
    else if (T !== L.under && L.under) B.push(pill(.305 * W, .26, T, { at: [0, 1.06, -.01], scale: [1.05, 1, .84], shade: .18 }), box(.13, .5, .04, L.under, { at: [0, 1.2, .252 * W], rot: [-.06, 0, 0], ...F }), ...[.92, 1.05, 1.18].map(y => ball(.026, 0xc9a45c, { at: [.1, y, .265 * W], ...F }, 7)));
    if (!L.coat) B.push(cyl(.302 * W, .302 * W, .085, 0x4d3828, { at: [0, .8, 0], scale: [1.06, 1, .88], ...F }, 18), box(.11, .09, .04, 0xc9a45c, { at: [0, .8, .275 * W], ...F }));
    if (L.apron) B.push(box(.44 * W, .5, .04, L.apron, { at: [0, 1.06, .275 * W], rot: [-.05, 0, 0], shade: .06 }), cyl(.33 * W, .47 * W, .62, L.apron, { at: [0, .56, .035], scale: [.92, 1, .98], shade: .14 }, 18), ...both(s => [box(.05, .36, .03, L.apron, { at: [s * .16, 1.36, .19], rot: [-.55, 0, s * .15], ...F })]));
    if (L.scarf) B.push(ring(.185, .085, L.scarf, { at: [0, 1.44, .01], rot: [1.45, 0, 0], shade: .1 }), box(.15, .36, .06, L.scarf, { at: [.13, 1.24, .27], rot: [-.12, 0, .12], shade: .1 }));
    part(B, body);
    const head = this.head = part([ball(.35, S, { at: [0, .05, .02], scale: [1, 1.03, .98], shade: .1 }, 20), ball(.2, S, { at: [0, -.17, .11], scale: [1.15, .72, .95], ...F }, 12), ball(.062, mix(S, 0xc9604a, .22), { at: [0, -.015, .375], scale: [.9, .9, 1], ...F }, 9), ...both(s => [ball(.075, S, { at: [s * .345, .01, -.01], scale: [.5, 1, .8], ...F }, 9),
      ball(.052, INK, { at: [s * .135, .06, .328], scale: [.82, 1.25, .5], ...F }, 10), ball(.016, 0xffffff, { at: [s * .135 + .015, .085, .356], ...F }, 6), box(.12, .026, .03, L.brow || dark(L.hair, .25), { at: [s * .138, .165, .33], rot: [-.1, s * .3, -s * (L.stern ? -.16 : .12)], ...F }), ball(.07, mix(S, 0xd06a50, .35), { at: [s * .21, -.07, .27], scale: [1, .6, .4], ...F }, 8)]),
      ...(L.beard ? [] : [box(.1, .016, .02, mix(S, 0x7a2f26, .6), { at: [0, -.135, .325], ...F }), ...both(s => [box(.035, .015, .02, mix(S, 0x7a2f26, .6), { at: [s * .06, -.128, .32], rot: [0, s * .3, s * .5], ...F })])]),
      ...HAIR[L.cut || 'short'](L.hair), ...(L.beard ? BEARD[L.beard](L.hair) : []), ...(L.hat ? HAT[L.hat](L.hatColor) : []), ...(L.holds && HELD[L.holds] ? HELD[L.holds]() : []),
      ...(L.glasses ? both(s => [ring(.085, .012, 0xb08a4a, { at: [s * .135, .06, .355], ...F })]).concat(box(.09, .014, .014, 0xb08a4a, { at: [0, .07, .37], ...F })) : [])], body, [0, 1.76, .02]);
    const sleeve = L.coat || L.sleeve || L.under || T;
    this.arms = [-1, 1].map(s => part([pill(.098, .26, sleeve, { at: [s * .02, -.17, 0], shade: .15 }), cyl(.105, .105, .06, dark(sleeve, .12), { at: [s * .02, -.34, 0], ...F }, 11), pill(.07, .12, S, { at: [s * .02, -.42, .01], ...F }), ball(.09, S, { at: [s * .02, -.56, .03], scale: [.85, 1.1, .95], ...F }, 10), ...(s > 0 && L.tool ? L.tool() : [])], body, [s * .34 * W, 1.32, 0]));
    this.t = Math.random() * 9; this.talk = 0; this.home = 0; this.pose = L.pose || 'stand';
  }
  put(x, y, z, turn) { this.root.position.set(x, y, z); this.root.rotation.y = this.home = this.turn = turn; return this; }
  // who: the player's position, or null
  update(dt, who) {
    const t = this.t += dt, P = this.root.position, near = who && Math.hypot(who.x - P.x, who.z - P.z) < 6.5; this.talk = Math.max(0, this.talk - dt);
    const to = near ? Math.atan2(who.x - P.x, who.z - P.z) : this.home, off = angleTo(this.home, to), body = near && (this.talk > 0 || Math.abs(off) > .9) ? this.home + clamp(off, -1.5, 1.5) * .8 : this.home;
    this.turn += angleTo(this.turn, body) * (1 - Math.exp(-4 * dt)); this.root.rotation.y = this.turn; const look = near ? clamp(angleTo(this.turn, to), -1, 1) : Math.sin(t * .37) * .45;
    this.head.rotation.y = damp(this.head.rotation.y, look, 5, dt); this.head.rotation.x = Math.sin(t * 1.1) * .03 + (this.talk > 0 ? Math.sin(t * 7) * .05 : 0); this.body.scale.y = 1 + Math.sin(t * 1.7) * .008;
    const g = this.talk > 0 ? 1 : 0, [l, r] = this.arms, busy = this.pose; let lx = 0, rx = 0, lz = -.13, rz = .13;
    if (busy === 'work' && !near) { rx = -1.05 + Math.sin(t * 2.6) * .22; rz = -.12; lx = -.7; lz = .2; } if (busy === 'paint' && !near) { rx = -1.45 + Math.sin(t * 1.9) * .13; rz = Math.sin(t * .8) * .2; } if (busy === 'folded') { lx = rx = -.85; lz = .55; rz = -.55; } if (busy === 'mug') { rx = -1.15 + Math.max(0, Math.sin(t * .5) - .8) * -3; rz = -.2; }
    if (g) { rx = -.75 + Math.sin(t * 4.1) * .3; rz = .22 + Math.sin(t * 2.9) * .15; if (busy !== 'mug') { lx = -.4 + Math.sin(t * 3.3 + 1) * .25; lz = -.2; } }
    r.rotation.x = damp(r.rotation.x, rx, 7, dt); r.rotation.z = damp(r.rotation.z, rz, 7, dt); l.rotation.x = damp(l.rotation.x, lx, 7, dt); l.rotation.z = damp(l.rotation.z, lz, 7, dt);
    if (busy === 'sit') this.root.rotation.z = 0;
  }
}
