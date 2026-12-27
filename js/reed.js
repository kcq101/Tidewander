// The Hollow Reed from the inside: the same kind of stage as the Drowned Bell, in split reed and lantern light, with the lagoon outside.
import * as THREE from 'three';
import { Tavern } from './tavern.js';
import { FOLK } from './data/marsh.js';
import { Lights } from './village.js';
import { Person } from './people.js';
import { box, cyl, ball, blob, cone, merge, tint, seeded, U } from './util.js';
const W = 6.4, D = 4.7, F = { shade: 0 }, POLE = 0x5f4835, REED = 0xc0a56a, REED2 = 0xa98d55, DECK = [0x8a6c4c, 0x7d6144, 0x967755, 0x836848], IRON = 0x33393b, both = f => [-1, 1].flatMap(f), r = seeded(21);

export class Reed extends Tavern {
  door = { at: [-5.7, 2.6], out: [-9.7, 54] };
  solid = [[-6.4, -2.55, -2.5, -1.5], [-.9, 2.3, -4.7, -3.9], [1.7, 3.5, .9, 2.4], [-2.6, -.6, .6, 2.1], [5.2, 6.4, 2.6, 4.7]];
  hang() {}
  build() {
    const S = this.scene = new THREE.Scene(); S.background = new THREE.Color(0x10160f); const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), L = [];
    S.add(new THREE.HemisphereLight(0xfff0d0, 0x5c6a48, 1.8)); const sun = new THREE.DirectionalLight(0xffdfae, 1.7); sun.position.set(3, 9, 6); sun.target.position.set(0, 0, -.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 20 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03; S.add(sun, sun.target);
    this.fire = new THREE.PointLight(0xffb45c, 22, 11, 1.7); this.fire.position.set(2.6, 2.7, 1.6); this.lamp = new THREE.PointLight(0xffc070, 20, 10, 1.6); this.lamp.position.set(-2.6, 2.7, .6); S.add(this.fire, this.lamp);
    for (let i = 0; i < 16; i++) for (let z = -D - r(); z < D + 3;) { const l = 2 + r() * 1.6; L.push(box(W / 8 - .05, .1, l - .04, DECK[Math.floor(r() * 4)], { at: [-W + (i + .5) * W / 8, -.05, z + l / 2], ...F })); z += l; }
    // walls: reed mats between poles, and an opening at the back that looks out over the water
    const wall = (w, x, z, rot, gap) => { const c = Math.cos(rot), s = Math.sin(rot), at = (u, y, o) => [x + u * c + o * s, y, z - u * s + o * c], q = { rot: [0, rot, 0] }, slab = (a, b, y0, y1) => { L.push(box(b - a, y1 - y0, .12, REED, { at: at((a + b) / 2, (y0 + y1) / 2, 0), ...q, shade: .16 })); for (let u = a + .09; u < b; u += .18) L.push(cyl(.055, .055, y1 - y0, r() < .3 ? REED2 : REED, { at: at(u, (y0 + y1) / 2, .07), ...q, ...F }, 5)); };
      if (gap) { slab(-w / 2, gap[0], 0, 4.4); slab(gap[1], w / 2, 0, 4.4); slab(gap[0], gap[1], 0, 1.35); slab(gap[0], gap[1], 3.1, 4.4); L.push(box(gap[1] - gap[0] + .3, .12, .45, POLE, { at: at((gap[0] + gap[1]) / 2, 1.38, .05), ...q, ...F }), box(gap[1] - gap[0] + .3, .14, .25, POLE, { at: at((gap[0] + gap[1]) / 2, 3.1, .05), ...q, ...F })); } else slab(-w / 2, w / 2, 0, 4.4);
      for (const y of [.5, 2.2, 3.7]) for (const [a, b] of gap && y === 2.2 ? [[-w / 2, gap[0]], [gap[1], w / 2]] : [[-w / 2, w / 2]]) L.push(box(b - a, .08, .1, 0xcdb98c, { at: at((a + b) / 2, y, .12), ...q, ...F })); for (let i = 0; i <= Math.round(w / 2.6); i++) { const u = -w / 2 + i * w / Math.round(w / 2.6); if (gap && u > gap[0] + .1 && u < gap[1] - .1) continue; L.push(cyl(.13, .15, 4.5, POLE, { at: at(u, 2.2, .1), shade: .1 }, 8)); } };
    wall(W * 2, 0, -D, 0, [-2.3, 3.3]); wall(D * 2, -W, 0, Math.PI / 2); wall(D * 2, W, 0, -Math.PI / 2, [-1.6, 1.2]);
    for (const x of [-4.3, 0, 4.3]) L.push(cyl(.14, .14, D * 2, POLE, { at: [x, 4.2, 0], rot: [1.57, 0, 0] }, 8)); for (let i = 0; i < 9; i++) L.push(box(W * 2, .1, .34, i % 2 ? 0x8f7646 : 0xa58a55, { at: [0, 4.45 + i * .02, -D + .3 + i * .36], ...F }));
    // outside the opening: dusk over the lagoon, far trees and a few lights
    const far = []; far.push(box(14, 2.6, .1, 0x7fa39a, { at: [1, 3, -8], ...F }), box(14, 1.6, .1, 0x3f6f68, { at: [1, .9, -7.9], ...F })); for (let i = 0; i < 16; i++) far.push(blob(.5 + r() * .5, i % 2 ? 0x3f5f42 : 0x4d7049, { at: [-5 + i * .75, 1.95 + r() * .25, -7.7], scale: [1.3, .8, .3], ...F })); for (let i = 0; i < 6; i++) far.push(box(.7 + r(), .03, .02, 0x9fc4bc, { at: [-3 + r() * 8, .6 + r() * .9, -7.8], ...F }));
    const view = new THREE.Mesh(merge(far), new THREE.MeshBasicMaterial({ vertexColors: true })); S.add(view); const side = view.clone(); side.rotation.y = -Math.PI / 2; side.position.x = .4; S.add(side);
    // the way out: a curtain of beads in a frame
    L.push(box(.2, 2.6, 1.6, POLE, { at: [-W + .12, 1.3, 2.6], ...F }), box(.22, 2.3, 1.3, 0x24352c, { at: [-W + .14, 1.15, 2.6], ...F }), ...Array.from({ length: 9 }, (_, i) => cyl(.028, .028, 1.9 - (i % 3) * .12, [0xb8653f, 0xdcb56a, 0x6f9f8c][i % 3], { at: [-W + .3, 1.35, 2.04 + i * .14], ...F }, 5)), box(1.1, .03, 1.5, 0x4f7a6a, { at: [-5.6, .02, 2.6], ...F }), box(.8, .04, 1.2, 0xc09a5a, { at: [-5.6, .02, 2.6], ...F }));
    // the bar is an old boat, with shelves in the reeds behind it
    L.push(box(3.9, .9, .8, 0x4f7a6a, { at: [-4.5, .5, -2], shade: .24 }), box(3.94, .1, .84, 0xe3d7b4, { at: [-4.5, .8, -2], ...F }), box(4.05, .12, 1, 0x9a7a55, { at: [-4.45, 1.06, -2], ...F }), cone(.5, .8, 0x4f7a6a, { at: [-2.5, .52, -2], rot: [0, 0, -1.57], scale: [.88, 1, .8], shade: .1 }, 8));
    for (const y of [1.7, 2.45, 3.2]) { L.push(box(3.4, .07, .36, POLE, { at: [-4.5, y, -4.4], ...F })); for (let i = 0; i < 13; i++) { const x = -6 + i * .25 + r() * .05, c = [0x3f6a5a, 0xb8653f, 0xdcb56a, 0x4e7480, 0x8fae48, 0xd8cdb4][Math.floor(r() * 6)], h = .18 + r() * .2; if (r() < .14) continue; L.push(r() < .3 ? ball(.11, c, { at: [x, y + .14, -4.38], ...F }, 9) : cyl(.06, .08, h, c, { at: [x, y + .04 + h / 2, -4.38], ...F }, 8), cyl(.025, .035, .1, c, { at: [x, y + h + .08, -4.38], ...F }, 6)); } }
    for (const [x, z] of [[-5.5, -1.9], [-3.2, -1.85]]) L.push(cyl(.09, .07, .2, 0xb98148, { at: [x, 1.22, z], ...F }, 10)); L.push(cyl(.3, .22, .12, 0xb98a50, { at: [-4.3, 1.18, -1.8], ...F }, 14), ...[[-.1, 0, 0xe2a13f], [.1, .04, 0xc8573c], [0, .12, 0xdcc04a]].map(([x, z, c]) => ball(.1, c, { at: [-4.3 + x, 1.28, -1.8 + z], ...F }, 9)));
    for (const x of [-5.4, -4.2, -3.1]) L.push(cyl(.24, .24, .08, 0x9a7a55, { at: [x, .72, -.95], ...F }, 12), ...[0, 1, 2].map(i => cyl(.035, .045, .72, POLE, { at: [x + Math.sin(i * 2.1) * .15, .35, -.95 + Math.cos(i * 2.1) * .15], ...F }, 6)));
    // a bench under the window with a tank of glass frogs on it
    L.push(box(3, .12, .6, 0x9a7a55, { at: [.7, .62, -4.3], ...F }), ...[-.6, .7, 2].map(x => box(.12, .6, .5, POLE, { at: [x, .3, -4.3], ...F })), ...both(s => [box(1, .1, .45, s > 0 ? 0xb8653f : 0x4f7a6a, { at: [.7 + s * .75, .72, -4.3], ...F })]));
    const table = (x, z, R) => L.push(cyl(R, R, .1, 0x9a7a55, { at: [x, .92, z], ...F }, 20), cyl(.2, .3, .85, POLE, { at: [x, .45, z] }, 8)), stool = (x, z) => L.push(cyl(.27, .24, .55, 0xb39a63, { at: [x, .28, z], shade: .2 }, 12), cyl(.28, .28, .06, 0x8f7646, { at: [x, .56, z], ...F }, 12));
    table(2.6, 1.65, .85); stool(1.3, 1.2); stool(1.5, 2.6); table(-1.6, 1.35, .9); stool(-2.8, .8); stool(-.4, 2); stool(-1.7, 2.6); stool(5.6, -2.6); stool(3.3, -2.9);
    // Pim's race course: a long tray of water with pads
    L.push(box(1.2, .1, .62, 0x6b4c36, { at: [2.6, 1.02, 1.6], ...F }), box(1.08, .02, .5, 0x4f8f8a, { at: [2.6, 1.075, 1.6], ...F }), ...[-.4, -.1, .18, .42].map((x, i) => cyl(.09, .09, .02, 0x7a9a4a, { at: [2.6 + x, 1.09, 1.6 + (i % 2 ? .1 : -.08)], ...F }, 10)), ball(.06, 0x7fc08a, { at: [2.2, 1.14, 1.52], scale: [1, .8, 1.2], ...F }, 8), ball(.07, 0xb98148, { at: [2.5, 1.14, 1.7], scale: [1, .8, 1.2], ...F }, 8), cyl(.09, .07, .2, 0xb98148, { at: [-1.9, 1.07, 1.5], ...F }, 10), cyl(.24, .16, .1, 0xb98a50, { at: [-1.3, 1.02, 1.2], ...F }, 12));
    // on the wall: an oar, a net, and the big one that did not get away
    L.push(box(.1, .1, 2.7, 0x9a7a55, { at: [W - .3, 3.45, 2.6], rot: [.12, 0, 0], ...F }), box(.08, .3, .7, 0x4f7a6a, { at: [W - .3, 3.62, 1.1], rot: [.12, 0, 0], ...F }), ...[[5.8, 3.2], [5.8, 4.1]].flatMap(([x, z]) => [cyl(.42, .3, .8, 0xb39a63, { at: [x, .4, z], shade: .2 }, 12), cyl(.43, .43, .06, 0x8f7646, { at: [x, .8, z], ...F }, 12)]), ball(.3, 0x4f8240, { at: [5.8, 1.1, 3.2], scale: [1, .9, 1], shade: .2 }, 9));
    // hanging lamps of woven reed
    const lamps = [[-2.6, .6], [2.6, 1.6], [.4, -2.4]]; for (const [x, z] of lamps) L.push(cyl(.015, .015, 1.1, IRON, { at: [x, 3.75, z], ...F }, 4), ball(.3, 0xe2b45c, { at: [x, 2.95, z], scale: [1, .8, 1], ...F }, 12), ...[0, 1, 2, 3].map(i => tint(new THREE.TorusGeometry(.305, .018, 5, 18), 0x8a6a3c, { at: [x, 2.95, z], rot: [0, i * .785, 0], scale: [1, .8, 1], ...F })), cyl(.12, .2, .1, 0x8a6a3c, { at: [x, 3.2, z], ...F }, 10));
    const m = new THREE.Mesh(merge(L), mat); m.castShadow = m.receiveShadow = true; S.add(m);
    this.glow = new Lights(S, [...lamps.map(([x, z]) => [x, 2.95, z, 2.2, 0xffbe62]), ...Array.from({ length: 7 }, () => [-2 + r() * 5, 1.8 + r() * 1.1, -6.9, .4, 0xd6f06a])], this.scale); for (let i = 0; i < 10; i++) { this.glow.set(i, 1); this.glow.k.array[i] = 1; }
    this.people = {}; for (const [id, p] of Object.entries(FOLK)) if (p.room) { const q = new Person(p.look).put(p.at[0], 0, p.at[1], p.turn); S.add(q.root); this.people[id] = Object.assign(q, { id, x: p.at[0], z: p.at[1], stand: p.stand, name: p.name }); }
  }
  update(dt, P) { const t = U.time.value; this.fire.intensity = 21 + Math.sin(t * 2.3) * 1.2; this.glow.update(dt); for (const p of Object.values(this.people)) p.update(dt, P); }
}
