// Hot-air balloons: one by the bay, one in the valley, one at the edge of the swamp, one on the volcanic island. Step up to one and it carries you to another.
import * as THREE from 'three';
import { RIVER } from './data/river.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { surface, obstacles, ride } from './terrain.js';
import { U, box, cyl, ball, merge, tint, smooth, lerp, thin } from './util.js';
const UP = 1.5, DOWN = 1.7, HIGH = 9, FLOOR = .3;

function shapes() {
  const colors = [0xa84836, 0xd6b05c, 0xf1eadc, 0x3fa7a0], L = [], n = 12;
  for (let i = 0; i < n; i++) L.push(tint(new THREE.SphereGeometry(1.75, 2, 12, i / n * 6.2832, 6.2832 / n, 0, 2.35), colors[i % 4], { at: [0, 4.7, 0], scale: [1, 1.12, 1], shade: .1 }));
  L.push(cyl(1.27, .5, .85, 0xa84836, { at: [0, 2.92, 0], shade: .2 }, 12), cyl(.5, .5, .1, 0x7a4a2a, { at: [0, 2.48, 0] }, 12));
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(cyl(.018, .018, 1.75, 0x6b4a34, { at: [x * .5, 1.66, z * .5], rot: [z * -.08, 0, x * .08] }, 4));
  for (const [w, d, x, z] of [[1.4, .12, 0, .64], [1.4, .12, 0, -.64], [.12, 1.4, .64, 0], [.12, 1.4, -.64, 0]]) L.push(box(w, .72, d, 0xc08f5a, { at: [x, .5, z], shade: .25 }), box(w + .06, .1, d + .06, 0x8c5f38, { at: [x, .86, z], shade: 0 }), box(w + .02, .05, d + .02, 0x9c744c, { at: [x, .45, z], shade: 0 }));
  L.push(box(1.3, .1, 1.3, 0x9c744c, { at: [0, .16, 0] }), ...[-1, 1].map(s => ball(.17, 0xe3cfa4, { at: [s * .78, .5, .35], scale: [.8, 1.3, .8] }, 8))); return merge(L);
}
export class Balloons {
  // g: { audio, fade(fn), onArrive(where) }
  constructor(scene, g) {
    Object.assign(this, g); const geo = shapes(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.onBeforeCompile = thin; this.trip = null; this.at = {};
    for (const [k, b] of Object.entries({ ...RIVER.balloons, swamp: SWAMP.balloon, ember: EMBER.balloon })) { const m = new THREE.Mesh(geo, mat), [x, z] = b.at; m.castShadow = m.receiveShadow = true; m.position.set(x, this.ground(x, z), z); scene.add(m); this.at[k] = { k, m, x, z, y: m.position.y, off: b.off }; obstacles.push({ x, z, r: .95, fixed: true }); }
  }
  ground(x, z) { return Math.max(surface(x, z), surface(x + .6, z), surface(x - .6, z), surface(x, z + .6), surface(x, z - .6)) - .06; }
  near(P) { for (const b of Object.values(this.at)) if (Math.hypot(P.x - b.x, P.z - b.z) < 2.5) return b; return null; }
  board(b, player, where) { b.to = where; this.trip = { b, t: 0, player, leg: 0 }; player.face(b.x, b.z + 5); this.audio.whoosh(); }
  seat(b, y) { const P = this.trip.player.pos; ride.on = true; ride.x = P.x = b.x; ride.z = P.z = b.z; ride.y = y + FLOOR; b.m.position.y = y; }
  update(dt) {
    const t = U.time.value, T = this.trip; for (const b of Object.values(this.at)) { b.m.rotation.z = Math.sin(t * .7 + b.x) * .025; b.m.rotation.x = Math.sin(t * .55 + b.z) * .02; if (T?.b !== b) b.m.position.y = b.y + (T && !T.leg && b === this.at[T.b.to] ? HIGH : 0); }
    if (!T) return; T.t += dt; const b = T.b;
    if (!T.leg) { const k = Math.max(0, T.t - .25) / UP; this.seat(b, b.y + HIGH * k * k); if (k > .55 && !T.fading) { T.fading = true; this.fade(() => { const to = this.at[b.to]; b.m.position.y = b.y; T.b = to; T.leg = 1; T.t = 0; this.seat(to, to.y + HIGH); T.player.pos.y = to.y + HIGH + FLOOR; this.onArrive(b.to); }); } return; }
    const k = smooth(0, DOWN, T.t); this.seat(b, b.y + lerp(HIGH, 0, k)); if (T.t > DOWN + .1) { ride.on = false; const P = T.player.pos; P.x = b.off[0]; P.z = b.off[1]; P.y = b.y + .9; T.player.face(b.off[0] * 2 - b.x, b.off[1] * 2 - b.z); this.trip = null; this.audio.step('sand'); }
  }
}
