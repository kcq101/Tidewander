// Everything in the swamp that isn't ground: trees standing in the water, the people of Stiltwater outdoors, a manatee, spoonbills and a caiman.
import * as THREE from 'three';
import { SWAMP } from './data/swamp.js';
import { FOLK, CREATURES } from './data/marsh.js';
import { geometry, material } from './props.js';
import { surface, obstacles } from './terrain.js';
import { Person } from './people.js';
import { U, ball, box, cone, cyl, merge, rand, damp } from './util.js';
const F = { shade: 0 }, both = f => [-1, 1].flatMap(f), at = id => CREATURES.find(c => c.id === id).at;

// Noses point to +z.
export const BEAST = {
  manatee: () => [ball(.75, 0x7f8784, { at: [0, 0, 0], scale: [1, .82, 1.75], shade: .22 }, 18), ball(.46, 0x868e8a, { at: [0, .02, 1.3], scale: [.95, .85, 1], shade: .15 }, 14), ball(.3, 0x969c95, { at: [0, -.08, 1.68], scale: [1.05, .8, .75], shade: .05 }, 12), ball(.5, 0x7f8784, { at: [0, 0, -1.25], scale: [.8, .55, 1.4], shade: .2 }, 13), ball(.62, 0x747c79, { at: [0, .02, -2.15], scale: [1, .14, .72], ...F }, 16), ...both(s => [ball(.3, 0x747c79, { at: [s * .72, -.25, .55], scale: [.45, .28, 1.1], rot: [0, s * .6, s * .4], ...F }, 9), ball(.032, 0x22201d, { at: [s * .3, .16, 1.58], ...F }, 7), ball(.03, 0x4a4f4c, { at: [s * .09, .08, 1.9], ...F }, 6)]), ...[[.2, .5, .4], [-.3, .52, -.4], [.1, .58, -.1]].map(([x, y, z]) => ball(.16, 0x6f8a5c, { at: [x, y, z], scale: [1.4, .3, 1], ...F }, 8))],
  spoonbill: () => [ball(.24, 0xe59aa4, { at: [0, .78, 0], scale: [.82, .85, 1.35], shade: .12 }, 13), ...both(s => [ball(.2, 0xd9788a, { at: [s * .13, .8, -.06], scale: [.5, .7, 1.45], ...F }, 10), cyl(.018, .018, .66, 0xb0566a, { at: [s * .08, .32, 0], ...F }, 5), ball(.022, 0xa8283c, { at: [s * .062, 1.33, .34], ...F }, 6)]), cone(.1, .24, 0xc85a6e, { at: [0, .78, -.38], rot: [-1.8, 0, 0], scale: [1, 1, .5], ...F }, 6), cyl(.045, .075, .44, 0xf6e4e2, { at: [0, 1.08, .2], rot: [.42, 0, 0], ...F }, 8), ball(.08, 0xe6e2d0, { at: [0, 1.32, .31], scale: [.9, .9, 1.2], ...F }, 9), cyl(.018, .026, .34, 0xa9a892, { at: [0, 1.22, .5], rot: [2, 0, 0], scale: [1.6, 1, 1], ...F }, 6), ball(.055, 0xa9a892, { at: [0, 1.145, .67], scale: [1.25, .4, 1.1], rot: [.4, 0, 0], ...F }, 9)],
  caiman: () => [ball(.34, 0x5a6244, { at: [0, .06, 0], scale: [1, .62, 2.1], shade: .25 }, 14), ...Array.from({ length: 6 }, (_, i) => ball(.25 - i * .034, 0x5a6244, { at: [Math.sin(i * .5) * .16, .03, -.75 - i * .27], scale: [1, .7, 1.1], shade: .2 }, 9)), ball(.24, 0x626b4a, { at: [0, .08, .78], scale: [1.05, .62, 1.1], shade: .12 }, 12), ball(.17, 0x626b4a, { at: [0, .04, 1.15], scale: [1, .5, 1.9], shade: .1 }, 11), ...both(s => [ball(.07, 0x626b4a, { at: [s * .12, .22, .84], ...F }, 9), ball(.04, 0xd9b84a, { at: [s * .15, .23, .87], ...F }, 8), ball(.024, 0x39402c, { at: [s * .05, .125, 1.44], ...F }, 6), ball(.13, 0x535b3e, { at: [s * .36, -.06, .4], scale: [1.4, .5, .8], ...F }, 8), ball(.14, 0x535b3e, { at: [s * .36, -.06, -.45], scale: [1.4, .5, .9], ...F }, 8)]), ...Array.from({ length: 9 }, (_, i) => both(s => [cone(.045, .1, 0x434a33, { at: [s * .1, .27 - Math.abs(i - 3) * .014, .45 - i * .15], ...F }, 4)])).flat()],
};
export class Marshlife {
  constructor(world, fx, audio) {
    const scene = this.root = new THREE.Group(); world.add(scene);
    Object.assign(this, { fx, audio }); this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); const O = this.O = new THREE.Object3D();
    for (const [name, L, k] of [['cypress', SWAMP.cypress, 1.35], ['mangrove', SWAMP.mangroves, 1.3]]) { const m = new THREE.InstancedMesh(geometry(name), material(name), L.length); L.forEach(([x, z, r], i) => { O.position.set(x, name === 'cypress' ? -.35 : -.1, z); O.rotation.set(0, i * 2.3, 0); O.scale.setScalar(k * (.75 + r * .35)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); world.add(m); }
    this.people = {}; for (const [id, p] of Object.entries(FOLK)) if (!p.room) { const [x, z] = p.at, q = new Person(p.look).put(x, surface(x, z), z, p.turn); scene.add(q.root); obstacles.push({ x, z, r: .55, fixed: true }); this.people[id] = Object.assign(q, { id, x, z, name: p.name }); }
    const one = (id, k = 1) => { const m = new THREE.Mesh(merge(BEAST[id]()), this.mat); m.castShadow = true; m.scale.setScalar(k); scene.add(m); return m; };
    this.cow = { m: one('manatee', 1.15), a: 0, breath: 6 }; this.log = { m: one('caiman', 1.25), a: -1.2 }; this.log.m.position.set(...[at('caiman')[0], .02, at('caiman')[1]]);
    const [bx, bz] = at('spoonbill'); this.birds = [[-1.4, .8, .4], [.3, -1, 2.2], [1.7, .5, -1], [.2, 1.3, 1.2]].map(([x, z, a], i) => ({ m: one('spoonbill', 1.05), x: bx + x, z: bz + z, a, i })); this.away = 0; this.flown = 0;
  }
  get here() { return this.away <= 0 && this.flown < .02; } // are the spoonbills on their island?
  update(dt, P) {
    if (!(this.root.visible = Math.hypot(P.x - 18, P.z - 78) < 66)) return; const t = U.time.value; for (const p of Object.values(this.people)) if (p.root.visible = Math.hypot(P.x - p.x, P.z - p.z) < 60) p.update(dt, P);
    // the manatee drifts in a slow ring and comes up to breathe
    { const c = this.cow, [x, z] = at('manatee'); c.a += dt * .07; c.breath -= dt; const up = Math.max(0, Math.sin(Math.min(1, Math.max(0, 2.5 - Math.abs(c.breath)) / 2.5) * 1.57)); if (c.breath < -2.5) c.breath = rand(4, 8); const X = x + Math.cos(c.a) * 3.4, Z = z + Math.sin(c.a) * 2.6; c.m.position.set(X, -.62 + up * .3 + Math.sin(t * .9) * .04, Z); c.m.rotation.set(-up * .16, Math.atan2(-Math.sin(c.a) * 3.4, Math.cos(c.a) * 2.6), Math.sin(t * .6) * .04); c.x = X; c.z = Z; if (up > .96 && !c.blew) { c.blew = true; if (Math.hypot(X - P.x, Z - P.z) < 26) { this.fx.ripple(X, Z, 2.4, .9); this.audio.hush({ f: 700, to: 300, dur: .6, vol: .12, attack: .06 }); } } if (up < .3) c.blew = false; }
    this.log.m.rotation.y = this.log.a + Math.sin(t * .13) * .1; this.log.m.position.y = .02 + Math.sin(t * .8) * .03; if (Math.random() < dt * .25 && Math.hypot(P.x - 55, P.z - 73) < 26) this.fx.ripple(55.4, 73, 1.6, .5);
    const [bx, bz] = at('spoonbill'), d = Math.hypot(P.x - bx, P.z - bz); if (d < 5 && this.away <= 0) { this.away = 16; this.audio.swish(); this.audio.swish(); } if (this.away > 0 && (d > 12 || this.away > 1)) this.away -= dt; this.flown = damp(this.flown, this.away > 0 ? 1 : 0, this.away > 0 ? .55 : .8, dt);
    for (const b of this.birds) { const k = this.flown, o = b.i * .5, y = Math.max(0, surface(b.x, b.z)) - .05; b.m.visible = k < .97; b.m.position.set(b.x + k * (18 + o * 3), y + k * 13 + (k > .02 ? Math.abs(Math.sin(t * 9 + b.i)) * .35 * (1 - k) : 0), b.z + k * (14 - o * 5)); const feed = k < .02 ? Math.max(0, Math.sin(t * .5 + b.i * 1.9)) : 0; b.m.rotation.set(feed * .62 + k * .5, k > .02 ? 1 : b.a + Math.sin(t * 2.4 + b.i) * .22 * feed, 0, 'YXZ'); }
  }
}
