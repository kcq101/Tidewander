// Every object in the bay, built from simple shapes. Swap any of these for a model later.
import * as THREE from 'three';
import { box, cyl, ball, cone, blob, merge, seeded, thin, U } from './util.js';

const WOOD = 0xa08a6e, WOOD2 = 0x857058, WHITE = 0xf1eadc, RED = 0xae4a38, TEAL = 0x4e8785, NAVY = 0x2f4a5e;
const r = seeded(7), j = (a, b) => a + r() * (b - a);

export function blades(n, h, spread, base, tip, width = .07, lean = .35) {
  const p = [], c = [], a = new THREE.Color(base), b = new THREE.Color(tip), k = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const t = r() * 6.28, d = Math.sqrt(r()) * spread, x = Math.cos(t) * d, z = Math.sin(t) * d, H = h * j(.65, 1.1), f = r() * 6.28;
    const wx = Math.cos(f) * width, wz = Math.sin(f) * width, lx = Math.cos(t) * lean * H, lz = Math.sin(t) * lean * H;
    const m = [x + lx * .35, H * .55, z + lz * .35], T = [x + lx, H, z + lz];
    p.push(x - wx, -.08, z - wz, x + wx, -.08, z + wz, m[0] + wx * .7, m[1], m[2] + wz * .7,
      x - wx, -.08, z - wz, m[0] + wx * .7, m[1], m[2] + wz * .7, m[0] - wx * .7, m[1], m[2] - wz * .7,
      m[0] - wx * .7, m[1], m[2] - wz * .7, m[0] + wx * .7, m[1], m[2] + wz * .7, ...T);
    const v = j(.88, 1.1); for (const s of [0, 0, .6, 0, .6, .6, .6, .6, 1]) { k.copy(a).lerp(b, s).multiplyScalar(v); c.push(k.r, k.g, k.b); }
  }
  const g = new THREE.BufferGeometry(), nrm = new Float32Array(p.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
}

function house(w, h, d, wall, roof, door) {
  const L = [box(w + .3, .3, d + .3, 0x9b8a78, { at: [0, .1, 0] }), box(w, h, d, wall, { at: [0, h / 2 + .2, 0], shade: .22 })];
  for (let i = 1; i < 5; i++) L.push(box(w + .04, .045, d + .04, 0x8b7866, { at: [0, .2 + h * i / 5, 0] }));
  const run = Math.hypot(d / 2 + .35, d * .36), a = Math.atan2(d * .36, d / 2 + .35);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) L.push(box(w + .6, .11, run / 4 + .1, roof[i % 2], { at: [0, h + .22 + d * .36 * (i + .5) / 4 - i * .015, s * (d / 2 + .35) * (1 - (i + .5) / 4)], rot: [s * a, 0, 0], shade: .05 }));
  for (const s of [1, -1]) { // gable ends
    const g = new THREE.BufferGeometry(), x = s * w / 2, y = h + .2, H = d * .34;
    g.setAttribute('position', new THREE.Float32BufferAttribute(s > 0 ? [x, y, d / 2, x, y, -d / 2, x, y + H, 0] : [x, y, -d / 2, x, y, d / 2, x, y + H, 0], 3)); g.computeVertexNormals(); L.push(paint(g, wall));
  }
  // The camera mostly sees the south roof and wall
  L.push(box(.85, 1.5, .1, door, { at: [-w * .2, .95, d / 2 + .02] }), ball(.06, 0xf6d27a, { at: [-w * .2 + .28, .95, d / 2 + .1] }));
  L.push(box(1, .85, .1, WHITE, { at: [w * .22, 1.35, d / 2 + .02] }), box(.8, .65, .12, 0xffd98a, { at: [w * .22, 1.35, d / 2 + .03], shade: 0 }), box(.06, .7, .14, WHITE, { at: [w * .22, 1.35, d / 2 + .03] }));
  L.push(box(1, .85, .1, WHITE, { at: [0, 1.35, -d / 2 - .02] }), box(.8, .65, .12, 0xffd98a, { at: [0, 1.35, -d / 2 - .03], shade: 0 }));
  return L;
}
const paint = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

function umbrella(a, b) {
  const L = [cyl(.05, .05, 2.4, WHITE, { at: [0, 1.2, 0] })];
  for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.5, .65, 3, 1, true, i * Math.PI / 4, Math.PI / 4 + .01); g.translate(0, 2.4, 0); g.computeVertexNormals(); L.push(paint(g.toNonIndexed(), i % 2 ? a : b)); }
  L.push(ball(.09, a, { at: [0, 2.75, 0] })); return merge(L).rotateZ(.16);
}
const buoy = c => merge([cyl(.55, .65, .5, 0x3c4a50, { at: [0, .05, 0] }, 12), cyl(.3, .5, 1.1, c, { at: [0, .85, 0] }, 12), cyl(.31, .33, .18, WHITE, { at: [0, 1.1, 0] }, 12), ball(.17, 0xffe39a, { at: [0, 1.55, 0], shade: 0 })]);

export const PROPS = {
  marshGrass: { grass: 1, make: () => blades(11, .95, .34, 0x7d9a42, 0xecdc7c, .05, .3) },
  duneGrass: { grass: 1, make: () => blades(9, .85, .22, 0x9dac5c, 0xf5e6a6, .045, .65) },
  cattail: { grass: .7, make: () => merge([blades(5, 1.3, .15, 0x5f7f3a, 0xa9b95a, .05, .2), ...[[0, 0], [.16, .1], [-.12, .12]].flatMap(([x, z], i) => [cyl(.02, .02, 1.5 - i * .15, 0x8a9a4c, { at: [x, .7, z] }, 4), cyl(.065, .065, .34, 0x7a4a2a, { at: [x, 1.4 - i * .15, z] }, 6)])]) },
  bush: { grass: .12, cast: 1, make: () => merge([[0, .38, 0, .6, 0x86ab50], [.42, .3, .2, .42, 0xa0bf58], [-.4, .3, .1, .44, 0x769e4c], [.05, .3, -.42, .4, 0x93b653]].map(([x, y, z, s, c]) => blob(s, c, { at: [x, y, z], scale: [1, .82, 1], shade: .4 }))) },
  // The same bush with fewer faces, for the deep scrub where there are hundreds
  thicket: { grass: .12, cast: 1, make: () => merge([[0, .4, 0, .64, 0x86ab50, 1], [.44, .3, .2, .46, 0xa0bf58, 0], [-.42, .3, .1, .48, 0x769e4c, 0], [.05, .3, -.44, .44, 0x93b653, 0]].map(([x, y, z, s, c, d]) => blob(s, c, { at: [x, y, z], scale: [1, .82, 1], shade: .3 }, d))) },
  pine: { grass: .05, cast: 1, make: () => merge([cyl(.12, .2, 1.4, 0x8a6244, { at: [0, .6, 0] }, 6), cone(1.15, 1.3, 0x4d7a4c, { at: [0, 1.6, 0], shade: .4 }, 9), cone(.9, 1.2, 0x5b8a50, { at: [.05, 2.4, 0], shade: .4 }, 9), cone(.58, 1.1, 0x6f9c56, { at: [0, 3.15, .03], shade: .4 }, 9)]) },
  rose: { grass: .15, cast: 1, make: () => merge([blob(.5, 0x76a652, { at: [0, .28, 0], scale: [1.2, .8, 1.1], shade: .4 }), ...Array.from({ length: 8 }, () => { const t = r() * 6.28, d = j(.15, .5); return blob(.1, r() < .7 ? 0xc97a8a : 0xecd0cf, { at: [Math.cos(t) * d, .62 - d * .4, Math.sin(t) * d], shade: 0 }, 0); })]) },
  goldenrod: { grass: .6, make: () => merge([blades(5, .6, .15, 0x5f7f3a, 0x9bb050, .05, .3), ...[[0, 0, .95], [.15, .08, .8], [-.13, .1, .75]].map(([x, z, y]) => cone(.1, .42, 0xd2aa48, { at: [x, y, z], shade: 0 }, 5))]) },
  shell: { make: () => merge([ball(.13, 0xfff1df, { scale: [1, .45, 1.15], at: [0, .04, 0] }, 7), ball(.05, 0xf0b8a4, { at: [0, .05, -.13] }, 5)]) },
  pebble: { make: () => blob(.16, 0xa8a49b, { scale: [1.2, .55, 1], at: [0, .03, 0] }) },
  rock: { cast: 1, make: () => { const g = new THREE.IcosahedronGeometry(.95, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = .86 + .28 * Math.abs(Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + y)); p.setXYZ(i, x * s, y * s * .8, z * s); } g.computeVertexNormals(); return merge([blobColor(g)]); } },

  // the river valley
  meadowGrass: { grass: 1, make: () => blades(9, .72, .36, 0x7ba348, 0xe3d774, .045, .42) },
  reeds: { grass: 1, make: () => blades(9, 1.15, .24, 0x5f8f3f, 0xbfd06a, .045, .22) },
  fern: { grass: .4, make: () => blades(9, .62, .1, 0x3f7f45, 0x8cc05a, .12, 1.15) },
  flowers: { grass: .7, make: () => merge([blades(4, .4, .22, 0x6f9c46, 0x9dbb5a, .04, .3), ...Array.from({ length: 6 }, (_, i) => { const t = i * 1.05 + r() * .5, d = .1 + r() * .28; return ball(.075, [0xffffff, 0xdcb964, 0xd3a0a6][i % 3], { at: [Math.cos(t) * d, .34 + r() * .16, Math.sin(t) * d], scale: [1, .55, 1], shade: 0 }, 6); })]) },
  fireweed: { grass: .6, make: () => merge([blades(5, .7, .16, 0x5f8f4a, 0x9bb050, .05, .3), ...[[0, 0, .95], [.17, .06, .78], [-.13, .12, .84]].map(([x, z, y]) => cone(.095, .56, 0xa8628e, { at: [x, y, z], shade: .1 }, 5))]) },
  spruce: { grass: .04, cast: 1, make: () => merge([cyl(.12, .22, 1.2, 0x6f5140, { at: [0, .5, 0] }, 6), cone(1.2, 1.5, 0x2f6658, { at: [0, 1.5, 0], shade: .45 }, 8), cone(.98, 1.4, 0x377362, { at: [.04, 2.35, 0], shade: .45 }, 8), cone(.72, 1.25, 0x43836b, { at: [-.03, 3.2, 0], shade: .4 }, 8), cone(.42, 1.1, 0x569677, { at: [0, 4, 0], shade: .35 }, 8)]) },
  birch: { grass: .07, cast: 1, make: () => merge([cyl(.07, .11, 2.5, 0xf4efe6, { at: [0, 1.2, 0], rot: [0, 0, .05], shade: .05 }, 6), ...[.5, 1.05, 1.5].map((y, i) => box(.15, .05, .14, 0x4a4340, { at: [-y * .05 + .02, y, .04 * (i % 2)], shade: 0 })), ...[[0, 2.75, 0, .72, 0xf2c040], [.45, 2.35, .15, .5, 0xe8a838], [-.45, 2.4, -.1, .52, 0xf6d05c], [.05, 3.3, -.05, .48, 0xf9dc78]].map(([x, y, z, s, c]) => blob(s, c, { at: [x, y, z], scale: [1, .9, 1], shade: .3 }))]) },
  boulder: { cast: 1, make: () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = .84 + .26 * Math.abs(Math.sin(x * 4 + y * 3) * Math.cos(z * 3.4 + y)); p.setXYZ(i, x * s, y * s * .78, z * s); } g.computeVertexNormals(); const n = blobColor(g, 0x6b6c78, 0xb9bcc2), c = n.attributes.color; for (let i = 0; i < p.count; i++) if (p.getY(i) > .52 && Math.sin(p.getX(i) * 7 + p.getZ(i) * 5) > -.2) c.setXYZ(i, .32, .47, .16); return merge([n]); } },
  mushroom: { make: () => merge([[0, 0, .3, .17], [.2, .08, .2, .11], [-.13, .14, .16, .09]].flatMap(([x, z, h, s]) => [cyl(s * .32, s * .42, h, 0xfbf1df, { at: [x, h / 2, z], shade: .1 }, 6), ball(s, 0xa84836, { at: [x, h, z], scale: [1, .62, 1], shade: .1 }, 9), ...[0, 2.1, 4.2].map(a => ball(s * .17, 0xffffff, { at: [x + Math.cos(a) * s * .55, h + s * .5, z + Math.sin(a) * s * .55], shade: 0 }, 5))])) },
  cabin: { cast: 1, make: () => { const L = [box(4.4, .3, 3.6, 0x8d8781, { at: [0, .1, 0] })]; for (let i = 0; i < 6; i++) { const y = .42 + i * .34, c = i % 2 ? 0x9b6d46 : 0x8a5f3c; for (const s of [-1, 1]) L.push(cyl(.18, .18, 4.5, c, { at: [0, y, s * 1.5], rot: [0, 0, 1.5708], shade: 0 }, 7), cyl(.18, .18, 3.4, c, { at: [s * 1.95, y, 0], rot: [1.5708, 0, 0], shade: 0 }, 7)); } L.push(box(3.9, 2, 2.9, 0x6f4c31, { at: [0, 1.3, 0] })); for (const s of [1, -1]) for (let i = 0; i < 4; i++) L.push(box(5, .12, .68, [0x3f7f6a, 0x397462][i % 2], { at: [0, 2.35 + i * .36, s * (1.95 - i * .5)], rot: [s * .62, 0, 0], shade: .05 })); for (const s of [1, -1]) L.push(cone(1.55, 1.3, 0x8a5f3c, { at: [s * 1.9, 2.85, 0], scale: [.12, 1, 1.05] }, 4)); L.push(box(.8, 1.45, .1, 0xc9503c, { at: [-.7, 1.05, 1.72] }), box(.95, .75, .1, 0xffd98a, { at: [.85, 1.35, 1.72], shade: 0 }), box(.07, .8, .13, WHITE, { at: [.85, 1.35, 1.73] }), box(.95, .07, .13, WHITE, { at: [.85, 1.35, 1.73] }), box(.7, 1.9, .7, 0x9a948f, { at: [1.3, 3.4, -.5] }), box(.85, .15, .85, 0x7d7873, { at: [1.3, 4.35, -.5] })); return merge(L); } },
  campfire: { cast: 1, make: () => merge([...Array.from({ length: 8 }, (_, i) => blob(.17, 0x8f8d96, { at: [Math.cos(i * .785) * .55, .06, Math.sin(i * .785) * .55] }, 0)), ...[0, 1, 2].map(i => cyl(.08, .08, .95, 0x7a5236, { at: [0, .16, 0], rot: [1.3, i * 1.05, 0] }, 6)), cone(.26, .75, 0xff8a2e, { at: [0, .5, 0], shade: 0 }, 7), cone(.15, .5, 0xffe06a, { at: [.03, .45, .1], shade: 0 }, 6)]) },
  logSeat: { cast: 1, make: () => merge([cyl(.27, .3, 1.8, 0x8a6244, { at: [0, .25, 0], rot: [0, 0, 1.5708] }, 9), ...[-1, 1].map(s => cyl(.24, .24, .03, 0xe7c89a, { at: [s * .91, .25, 0], rot: [0, 0, 1.5708], shade: 0 }, 9))]) },
  bigLog: { cast: 1, make: () => merge([cyl(.34, .45, 5, 0x7a5f4a, { at: [0, .3, 0], rot: [0, 0, 1.53] }, 9), cyl(.32, .32, .04, 0xe0c398, { at: [-2.5, .4, 0], rot: [0, 0, 1.53], shade: 0 }, 9), cyl(.06, .12, 1.1, 0x7a5f4a, { at: [.8, .8, .2], rot: [.5, 0, -.4] }, 5), ...[-1.4, -.2, 1.3].map(x => blob(.27, 0x6f9c4a, { at: [x, .62, .05], scale: [1.6, .35, 1] }))]) },
  tent: { cast: 1, make: () => { const L = []; for (const s of [-1, 1]) L.push(box(.06, 2.05, 2.7, s > 0 ? 0xb9824a : 0xc99560, { at: [s * .66, .82, 0], rot: [0, 0, s * .68], shade: .12 })); L.push(cone(1.28, 1.5, 0x7a4a2a, { at: [0, .75, -1.2], scale: [1, 1, .06] }, 4), box(1.1, .05, 2.2, 0x3f8fc6, { at: [0, .05, .1] }), cyl(.04, .04, 1.75, WHITE, { at: [0, .85, 1.35] }, 5)); return merge(L); } },
  signpost: { cast: 1, make: () => merge([cyl(.08, .1, 2, WOOD2, { at: [0, .95, 0] }, 6), box(1.2, .42, .1, 0xf3dfb6, { at: [.12, 1.65, .06], rot: [0, 0, .04] }), cone(.17, .28, 0x4f8f94, { at: [-.12, 1.66, .13], scale: [1, 1, .2], shade: 0 }, 3), cone(.12, .2, 0x87a7a2, { at: [.1, 1.63, .14], scale: [1, 1, .2], shade: 0 }, 3), box(.34, .08, .04, 0xa84836, { at: [.47, 1.66, .13], shade: 0 })]) },
  shack: { cast: 1, make: () => merge([...house(3.4, 1.9, 2.6, 0x87a7a2, [0x9c5442, 0x8c4a3a], 0xcfa85a),
    box(1.9, .6, .08, 0xfff3d6, { at: [0, 2.35, 1.85], rot: [-.5, 0, 0], shade: 0 }), ball(.2, 0x35586c, { at: [-.1, 2.38, 1.92], scale: [1.9, .9, .3], shade: 0 }), cone(.17, .3, 0x35586c, { at: [.42, 2.38, 1.92], rot: [0, 0, 1.57], scale: [1, 1, .3], shade: 0 }),
    ...[0, 1, 2].map(i => ball(.15, [RED, 0xd0aa58, WHITE][i], { at: [-1.76, 1.2 - i * .02, -.7 + i * .5] })), box(.8, .45, .5, 0x5b7f95, { at: [2.1, .25, .8] }), box(.84, .1, .54, WHITE, { at: [2.1, .5, .8] })]) },
  cottage: { cast: 1, make: () => merge([...house(5.4, 2.4, 3.6, 0xb9a890, [0x6f7f8a, 0x647480], 0x3f717c), box(.7, 1.3, .7, 0xb5705a, { at: [1.5, 3.8, -.4] }), box(5.6, .14, 1.4, 0xcbb18c, { at: [0, .3, -2.4] })]) },
  cottage2: { cast: 1, make: () => merge([...house(4.8, 2.3, 3.4, 0xdccfbd, [0x4f8f94, 0x47858a], RED), box(5, .14, 1.4, 0xcbb18c, { at: [0, .3, -2.3] })]) },
  lifeguard: { cast: 1, make: () => { const L = []; for (const x of [-.6, .6]) for (const z of [-.55, .55]) L.push(cyl(.07, .07, 2.3, WHITE, { at: [x * 1.05, 1.1, z * 1.15], rot: [z * .16, 0, -x * .12] }, 6)); L.push(box(1.35, .12, 1.2, WHITE, { at: [0, 2, 0] }), box(1.35, .8, .1, RED, { at: [0, 2.45, -.55] }), box(.1, .3, 1.1, WHITE, { at: [.65, 2.3, 0] }), box(.1, .3, 1.1, WHITE, { at: [-.65, 2.3, 0] })); for (let i = 1; i < 4; i++) L.push(box(1.3, .08, .1, WHITE, { at: [0, i * .5, .72 - i * .04] })); L.push(cyl(.34, .34, .1, 0xf28a3c, { at: [.78, 1.2, .2], rot: [0, 0, 1.57] }, 14), cyl(.17, .17, .12, WHITE, { at: [.79, 1.2, .2], rot: [0, 0, 1.57] }, 12)); return merge(L); } },
  umbrella: { cast: 1, make: () => umbrella(0xb9573f, WHITE) },
  umbrella2: { cast: 1, make: () => umbrella(0xd2ab5c, TEAL) },
  towels: { make: () => merge([-.75, 0, .75].flatMap(x => [0, 1, 2, 3, 4].map(i => box(.95, .03, .34, (i % 2 ? WHITE : [TEAL, 0, 0xcc9450][x / .75 + 1]) || 0xcc9450, { at: [x * 1.35, .06, i * .34 - .7], shade: 0 }))).filter((_, i) => i < 5 || i > 9).concat(box(.6, .42, .42, RED, { at: [0, .24, .1] }), box(.62, .1, .44, WHITE, { at: [0, .48, .1] }))) },
  surfboard: { cast: 1, make: () => merge([ball(1, 0xfdf1d8, { scale: [.36, 1.25, .07], at: [0, 1.1, 0], shade: 0 }, 14), ball(1, 0xb85a42, { scale: [.09, 1.2, .078], at: [0, 1.1, 0], shade: 0 }, 12)]).rotateX(-.16) },
  traps: { cast: 1, make: () => merge([[0, .3, 0, 0], [.95, .3, .1, .2], [.45, .85, .05, .1]].flatMap(([x, y, z, a]) => [box(.8, .5, .6, 0x6f8f86, { at: [x, y, z], rot: [0, a, 0] }), ...[-.4, 0, .4].map(k => box(.06, .55, .66, WOOD2, { at: [x + k * Math.cos(a), y, z - k * Math.sin(a)], rot: [0, a, 0] }))]).concat(ball(.2, RED, { at: [.45, 1.2, .1] }), ball(.18, 0xd0aa58, { at: [1.1, .72, .15] }))) },
  castle: { cast: 1, make: () => merge([[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]].flatMap(([x, z]) => [cyl(.2, .25, .6, 0xe2bd7c, { at: [x, .3, z] }), cone(.24, .28, 0xd8ae6b, { at: [x, .72, z] })]).concat(box(.85, .4, .85, 0xe6c385, { at: [0, .2, 0] }), cyl(.24, .3, .85, 0xe6c385, { at: [0, .5, 0] }), cyl(.02, .02, .6, WOOD2, { at: [0, 1.15, 0] }, 4), box(.32, .2, .03, RED, { at: [.17, 1.33, 0] }), cyl(.2, .15, .32, 0x4a9fd0, { at: [.95, .16, .3] }, 10))) },
  driftwood: { cast: 1, make: () => merge([cyl(.13, .2, 2.2, 0xc9b79e, { at: [0, .16, 0], rot: [0, 0, 1.5] }, 7), cyl(.05, .1, .9, 0xbfac92, { at: [.4, .4, .1], rot: [.5, 0, -.7] }, 6), cyl(.04, .08, .6, 0xd2c1a8, { at: [-.5, .35, -.1], rot: [-.6, 0, .5] }, 5)]) },
  osprey: { cast: 1, make: () => { const L = [cyl(.09, .12, 4, WOOD2, { at: [0, 2, 0] }), box(1.2, .1, 1.2, WOOD, { at: [0, 4, 0] })]; for (let i = 0; i < 22; i++) { const a = r() * 6.28; L.push(cyl(.025, .025, 1, 0x8f7455, { at: [Math.cos(a) * .42, 4.1 + r() * .28, Math.sin(a) * .42], rot: [1.57, 0, a + j(-.5, .5)] }, 4)); } L.push(ball(.22, 0x6b4a34, { at: [0, 4.5, 0], scale: [.9, 1.2, .9] }), ball(.15, WHITE, { at: [0, 4.82, .06] }), cone(.05, .14, 0x4a4038, { at: [0, 4.8, .23], rot: [1.57, 0, 0] })); return merge(L); } },
  canoe: { cast: 1, make: () => merge([hull(3, .42, .4, 0x9c5238, 0xc9a676), box(.7, .05, .2, WOOD, { at: [0, .36, .6] }), box(.7, .05, .2, WOOD, { at: [0, .36, -.6] })]).rotateZ(.12) },
  rowboat: { cast: 1, make: () => merge([hull(3.2, .72, .5, 0x4a97b5, 0xd9b283, true), box(1.25, .07, .32, WOOD, { at: [0, .34, .5] }), box(1.25, .07, .32, WOOD, { at: [0, .34, -.5] }), cyl(.035, .035, 2.4, 0xd9b283, { at: [.45, .5, 0], rot: [1.45, .15, 0] }, 5), ball(.2, RED, { at: [-.72, .35, .9] })]) },
  skiff: { cast: 1, make: () => merge([hull(4, .86, .56, 0xf25c4c, 0xfff3dc, true), box(1.5, .07, .34, WOOD, { at: [0, .4, -1] }), box(1.25, .42, .06, 0xbfe9f2, { at: [0, .78, .78], rot: [-.35, 0, 0], shade: 0 }), box(1.35, .08, .3, WHITE, { at: [0, .56, .85] }), box(.34, .62, .3, NAVY, { at: [0, .74, -2.14] }), box(.12, .7, .12, 0x222c33, { at: [0, .16, -2.2] }), ball(.2, 0xd0aa58, { at: [.86, .3, -.4], scale: [.5, 1, 1] }), ball(.2, 0xd0aa58, { at: [-.86, .3, -.4], scale: [.5, 1, 1] })]) },
  cruiser: { cast: 1, make: () => merge([hull(5.2, 1.12, .66, 0x2f7f9c, 0xf3e2bf, true), ...[-.36, .36].flatMap(x => [box(.36, .62, .34, NAVY, { at: [x, .95, -2.74] }), box(.12, .8, .12, 0x222c33, { at: [x, .3, -2.78] })]), box(1.5, .95, 1.1, WHITE, { at: [0, .85, 1.05] }), box(1.54, .42, .9, 0x9fdcea, { at: [0, 1, 1.05], shade: 0 }), box(1.2, .42, 1.14, 0x9fdcea, { at: [0, 1, 1.05], shade: 0 }), box(1.75, .1, 1.35, 0xcfa85a, { at: [0, 1.38, 1.03], shade: 0 }), cyl(.04, .04, 1.1, WHITE, { at: [0, 1.9, 1.2] }, 6), box(.5, .28, .03, RED, { at: [.26, 2.28, 1.2], shade: 0 }), box(1.7, .08, .4, WOOD, { at: [0, .46, -1.6] }), ...[-1, 1].flatMap(s => [cyl(.12, .12, .1, 0xf28a3c, { at: [s * .78, .95, .75], rot: [0, 0, 1.57] }, 12), cyl(.03, .03, .5, WHITE, { at: [s * .92, .75, -.6] }, 5), cyl(.03, .03, .5, WHITE, { at: [s * .8, .8, -1.6] }, 5)])]) },
  seal: { cast: 1, make: () => merge([ball(.34, 0x7d8a94, { at: [0, .18, 0], scale: [1, 1, 1.25] }, 14), ball(.3, 0x8b98a1, { at: [0, .48, .12] }, 14), ball(.15, 0xb9c2c7, { at: [0, .42, .36], scale: [1.2, .8, .9], shade: 0 }, 10), ball(.05, 0x26282c, { at: [0, .47, .5], shade: 0 }, 7), ...[-1, 1].map(s => ball(.05, 0x26282c, { at: [s * .15, .57, .34], shade: 0 }, 7))]) },
  lamp: { cast: 1, make: () => merge([cyl(.05, .08, 2.5, 0x2f5f66, { at: [0, 1.25, 0] }, 7), cyl(.15, .18, .16, 0x2f5f66, { at: [0, .08, 0] }, 8), ball(.2, 0xfff0c2, { at: [0, 2.6, 0], shade: 0 }, 10), cone(.24, .16, 0x2f5f66, { at: [0, 2.8, 0] }, 8)]) },
  booth: { cast: 1, make: () => booth(RED, 0xdcb964) }, booth2: { cast: 1, make: () => booth(0x3f8fc6, 0xff9fb8) },
  wreck: { cast: 1, make: () => { const L = [hull(8.5, 1.9, 1.5, 0x6a5140, 0x8d7258)]; for (let i = 0; i < 6; i++) L.push(cyl(.07, .09, 2, 0x5b4435, { at: [(i % 2 ? 1 : -1) * 1.35, .9, -2.6 + i * .9], rot: [0, 0, (i % 2 ? -1 : 1) * .22] }, 5)); L.push(cyl(.13, .17, 5.2, 0x6f5644, { at: [.1, 2.5, .5], rot: [.12, 0, .1] }, 7), cyl(.07, .08, 2.6, 0x6f5644, { at: [-.1, 3.7, .65], rot: [0, .3, 1.5] }, 6), box(1.7, 1.1, .05, 0xe9ddc3, { at: [-.25, 3, .72], rot: [.1, .2, .16], shade: .3 }), box(1.9, .1, 2, 0x7c6350, { at: [0, .75, -2.6] }), ball(.3, 0x6f9c56, { at: [1.3, .5, 2.2] }), ball(.4, 0x5b8a50, { at: [-1.3, .35, 1.6] })); return merge(L).rotateZ(.2).rotateX(-.1); } },
  buoyRed: { cast: 1, make: () => buoy(RED) }, buoyGreen: { cast: 1, make: () => buoy(0x3f9a68) },
  fence: { cast: 1, make: () => merge(Array.from({ length: 26 }, (_, i) => box(.09, j(.85, 1.05), .035, i % 6 ? 0xd2a47c : 0x9b7450, { at: [(i - 13) * .24, .4, Math.sin(i * .4) * .22], rot: [j(-.08, .08), j(-.3, .3), j(-.09, .09)] }))) },
  lighthouse: { cast: 1, make: () => { const L = [cyl(2.1, 2.5, 1, 0xa29a90, { at: [0, .3, 0] }, 14)], h = 1.35, R = y => 1.25 - y * .072; for (let i = 0; i < 6; i++) L.push(cyl(R((i + 1) * h), R(i * h), h, i % 2 ? WHITE : 0xd8503e, { at: [0, .8 + h * (i + .5), 0], shade: .06 }, 16)); const y = .8 + h * 6; L.push(cyl(1.05, .9, .22, 0x3d4a52, { at: [0, y + .1, 0] }, 16), cyl(.52, .52, .85, 0xffe08c, { at: [0, y + .62, 0], shade: 0 }, 10), cone(.8, .7, 0xc9452f, { at: [0, y + 1.38, 0] }, 14), ball(.12, 0x3d4a52, { at: [0, y + 1.8, 0] }), box(.55, 1, .2, 0x35566f, { at: [0, 1.3, 1.18] })); for (let i = 0; i < 10; i++) L.push(cyl(.025, .025, .4, 0x3d4a52, { at: [Math.cos(i * .628) * .98, y + .4, Math.sin(i * .628) * .98] }, 4)); return merge(L); } },
};
function booth(a, b) {
  const L = [box(2.2, .95, 1.1, 0xfff3dc, { at: [0, .48, 0] }), box(2.4, .1, 1.3, WOOD, { at: [0, .98, 0], shade: 0 })]; for (const x of [-1.05, 1.05]) for (const z of [-.5, .5]) L.push(cyl(.05, .05, 2.3, WHITE, { at: [x, 1.15, z] }, 5));
  for (let i = 0; i < 6; i++) L.push(box(.43, .07, 1.75, i % 2 ? a : WHITE, { at: [-1.08 + i * .43, 2.32, .1], rot: [.22, 0, 0], shade: 0 }));
  for (let i = 0; i < 5; i++) L.push(ball(.15, [a, b, 0x8fe3d2, b, a][i], { at: [-.8 + i * .4, 1.16, .2], shade: .1 }, 8)); return merge(L);
}
function blobColor(g, lo = 0x6d6a68, hi = 0xbdb4a8) { const n = g.attributes.position, c = new Float32Array(n.count * 3), a = new THREE.Color(lo), b = new THREE.Color(hi), k = new THREE.Color(); for (let i = 0; i < n.count; i++) { k.copy(a).lerp(b, THREE.MathUtils.clamp(n.getY(i) * .7 + .5, 0, 1)); k.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// The bow is at +z. transom: a high sharp bow and a wide flat stern, so it is plain which way the boat goes; without it, both ends are alike.
export function hull(len, wide, deep, out, inside, transom = false) {
  const p = [], c = [], A = new THREE.Color(out), B = new THREE.Color(inside), n = 12, R = 7;
  const at = (i, k, s) => { const t = i / n * 2 - 1, w = wide * (transom && t < 0 ? 1 - .2 * t * t : Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.4), transom ? .75 : .6)) * s + .001, a = k / R * Math.PI; return [Math.cos(a) * w, deep * (1 + (!transom ? .35 : t < 0 ? .22 : .75) * t * t) - Math.sin(a) * deep * 1.1 * s, t * len / 2]; };
  const quad = (a, b, d, e, K, v) => { p.push(...a, ...b, ...d, ...a, ...d, ...e); for (let i = 0; i < 6; i++) c.push(K.r * v, K.g * v, K.b * v); };
  for (let i = 0; i < n; i++) for (let k = 0; k < R; k++) {
    const v = .85 + .15 * Math.abs(k / R * 2 - 1);
    quad(at(i, k, 1), at(i, k + 1, 1), at(i + 1, k + 1, 1), at(i + 1, k, 1), A, v);
    quad(at(i, k, .9), at(i + 1, k, .9), at(i + 1, k + 1, .9), at(i, k + 1, .9), B, v);
  }
  if (transom) for (let k = 0; k < R; k++) { // the flat board across the stern, seen from behind and from inside
    const a = at(0, k, 1), b = at(0, k + 1, 1), top = q => [q[0], a0, q[2]], a0 = at(0, 0, 1)[1], fore = q => [q[0], q[1], q[2] + .07];
    quad(a, top(a), top(b), b, B, .92); quad(fore(a), fore(b), fore(top(b)), fore(top(a)), B, .8);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  // merge() reads the colours directly
  return g;
}

// Planked decks and their pilings, straight from the platform list.
export function deck(p) {
  const [x0, x1, z0, z1] = p.rect, L = [], w = x1 - x0, d = z1 - z0, along = d >= w, len = along ? d : w, wide = along ? w : d, n = Math.round(len / .48);
  const put = (a, y, b, sa, sy, sb, col, o = {}) => L.push(box(...(along ? [sb, sy, sa] : [sa, sy, sb]), col, { at: along ? [x0 + wide / 2 + b, y, z0 + a] : [x0 + a, y, z0 + wide / 2 + b], shade: .08, ...o }));
  for (let i = 0; i < n; i++) put((i + .5) * len / n, p.y - .05 + j(-.012, .012), j(-.05, .05), len / n - .05, .1, wide + .1, [0xb29c80, 0xa48d71, 0xbda98d, 0x988168][Math.floor(r() * 4)]);
  for (const s of [-1, 1]) put(len / 2, p.y - .18, s * (wide / 2 - .15), len, .16, .16, WOOD2);
  const m = Math.max(1, Math.round(len / 3.4));
  for (let i = 0; i <= m; i++) for (const s of [-1, 1]) {
    const a = .25 + i * (len - .5) / m, b = s * (wide / 2 + .02), tall = p.id.startsWith('dock') ? .62 : .2, at = along ? [x0 + wide / 2 + b, 0, z0 + a] : [x0 + a, 0, z0 + wide / 2 + b];
    if (p.id === 'dockEnd' && at[2] > z1 - .6 && at[0] > 5 && at[0] < 9) continue;
    at[1] = p.y + tall - 2; L.push(cyl(.15, .17, 4, 0x786450, { at, shade: .3 }, 8), cyl(.17, .17, .1, 0xf1e3c8, { at: [at[0], p.y + tall + .04, at[2]], shade: 0 }, 8));
  }
  return merge(L);
}

const cache = {};
export const geometry = n => cache[n] ??= PROPS[n].make();
// Soft wind, and grass that parts around the player.
function sway(mat, amount) {
  mat.onBeforeCompile = s => {
    s.uniforms.uTime = U.time; s.uniforms.uPlayer = U.player;
    s.vertexShader = 'uniform float uTime; uniform vec3 uPlayer;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 ip = instanceMatrix[3].xyz; float hh = max(0., position.y); hh *= hh;
        float g = sin(uTime * 1.3 + ip.x * .35 + ip.z * .2) + .5 * sin(uTime * 2.7 + ip.x * 1.1 - ip.z * .7);
        vec2 off = vec2(.13, .05) * g * hh * ${amount.toFixed(2)};
        vec2 dp = ip.xz - uPlayer.xz; float l = length(dp);
        off += dp / max(l, .1) * smoothstep(1.25, .2, l) * min(hh, 1.) * .75 * ${amount.toFixed(2)};
        vec3 local = vec3(off.x, -length(off) * .4, off.y) * mat3(instanceMatrix); transformed += local / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);${amount >= .3 ? ' transformed *= smoothstep(34., 25., l); /* small plants grow in as you come near */' : ''} }
      #endif`);
    thin(s);
  };
  mat.customProgramCacheKey = () => 'sway' + amount; return mat;
}
const mats = {};
export const material = n => {
  const g = PROPS[n]?.grass || 0;
  return mats[g] ??= g ? sway(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), g) : Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { onBeforeCompile: thin });
};
