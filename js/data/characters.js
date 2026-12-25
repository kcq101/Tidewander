// The cast. Each look lists simple shapes for the same body, so every one of them walks, casts and dances alike.
// Pick one with CHARACTER.look in config.js. To add a friend, copy a look and change shapes and colors.
// `coat` is the color of the outfit; player.setColor(0x3fa7a0) dyes it.
// Faces point toward +z. `head` and `flop` are measured from the neck, `arm` from the shoulder, `leg` from the hip.
import * as THREE from 'three';
import { ball, box, cyl, cone, tint } from '../util.js';

const INK = 0x2f231d, BLUSH = 0xf28f7c, YELLOW = 0xffc935, ORANGE = 0xf58a2c, RED = 0xe4553c, CREAM = 0xfbe8c8;
const flat = o => ({ shade: 0, ...o }), both = fn => [-1, 1].flatMap(fn);
const pill = (r, h, c, o) => tint(new THREE.CapsuleGeometry(r, h, 5, 14), c, o);
const arc = (r, tube, angle, c, o) => tint(new THREE.TorusGeometry(r, tube, 6, 14, angle), c, flat(o));
const mix = (c, to, k) => new THREE.Color(c).lerp(new THREE.Color(to), k).getHex(), light = (c, k = .16) => mix(c, 0xffffff, k), dark = (c, k = .2) => mix(c, 0x3a2010, k);
const cheeks = (x, y, z, r = .085) => both(s => [ball(r, BLUSH, flat({ at: [s * x, y, z], rot: [0, s * .6, 0], scale: [1.1, .72, .35] }), 10)]);

export const LOOKS = {
  angler: { name: 'Angler' }, // the 3D file named by CHARACTER.model in config.js
  otter: {
    name: 'Otter', coat: YELLOW, build: coat => ({
    head: [
      ball(.5, 0xa56b41, { at: [0, .42, 0], scale: [1.1, .87, .97], shade: .14 }, 22),
      ball(.37, CREAM, flat({ at: [0, .27, .17], scale: [1.12, .78, .92] }), 18),
      ...both(s => [ball(.13, 0xfff4de, flat({ at: [s * .1, .3, .47], scale: [1, .82, .9] }), 12), ball(.115, 0x8a5634, { at: [s * .43, .7, -.03], scale: [1, 1, .6] }, 12), ball(.07, 0xe9a184, flat({ at: [s * .43, .7, .035], scale: [1, 1, .5] }), 10),
        ...[0, 1].map(i => cyl(.008, .008, .26, 0x6d4630, flat({ at: [s * .34, .29 - i * .06, .46], rot: [0, s * .5, 1.57 + s * (i * .3 - .12)] }), 4))]),
      ball(.08, INK, flat({ at: [0, .385, .575], scale: [1.35, .85, .8] }), 12), ball(.02, 0xffffff, flat({ at: [.03, .42, .625] }), 6), ...cheeks(.33, .3, .385),
    ],
    flop: { at: [0, .83, .02], shapes: [cone(.05, .2, 0x8a5634, { at: [0, .06, 0], rot: [-.5, 0, 0] }), cone(.045, .16, 0x8a5634, { at: [.06, .04, 0], rot: [-.4, 0, -.6] }), cone(.045, .16, 0x8a5634, { at: [-.06, .04, 0], rot: [-.4, 0, .6] })] },
    eyes: { x: .215, y: .475, z: .425, r: .082 }, mouth: { y: .245, z: .55, r: .07 },
    torso: [ // a puffy life vest
      pill(.33, .22, 0xa56b41, { at: [0, .56, 0], scale: [1.02, 1, .95] }), ball(.27, CREAM, flat({ at: [0, .44, .13], scale: [1, .9, .8] }), 14),
      pill(.365, .1, coat, { at: [0, .7, 0], scale: [1.04, .82, 1], shade: .22 }), cyl(.392, .398, .065, 0x2f8f8a, flat({ at: [0, .74, 0], scale: [1, 1, .97] }), 20), cyl(.385, .39, .065, 0x2f8f8a, flat({ at: [0, .59, 0], scale: [1, 1, .97] }), 20),
      box(.13, .1, .06, 0xfff4de, flat({ at: [0, .74, .385] })), box(.13, .1, .06, 0xfff4de, flat({ at: [0, .59, .38] })), ball(.07, dark(RED), flat({ at: [0, .9, -.36] }), 10), ...both(s => [ball(.13, RED, { at: [s * .14, .92, -.37], rot: [0, 0, s * .35], scale: [1.1, .72, .4] }, 12), box(.09, .26, .035, RED, { at: [s * .06, .76, -.41], rot: [.12, 0, s * .22] })]),
      tint(new THREE.TorusGeometry(.27, .075, 8, 18), RED, { at: [0, .97, 0], rot: [1.57, 0, 0], shade: .1 }),
    ],
    tail: { at: [0, .4, -.27], shapes: [[.19, 0, -.05], [.175, -.04, -.2], [.155, -.05, -.35], [.13, -.02, -.5], [.1, .05, -.63], [.065, .13, -.73]].map(([r, y, z]) => ball(r, 0x96603a, { at: [0, y, z], scale: [1.15, .85, 1.2], shade: .08 }, 12)) },
    arm: () => [pill(.1, .2, 0xa56b41, { at: [0, -.17, 0] }), ball(.115, 0x8a5634, { at: [0, -.37, .01] })],
    leg: () => [cyl(.13, .13, .2, 0x96603a, { at: [0, -.08, 0] }, 10), ball(.15, 0x7c4d30, { at: [0, -.24, .07], scale: [1, .58, 1.4] }, 12)],
  }) },
  duckling: {
    name: 'Duckling coat', coat: YELLOW, build: coat => ({
    head: [
      ball(.54, coat, { at: [0, .44, -.05], scale: [1, .97, .98], shade: .16 }, 24), ball(.42, 0xf7c59d, flat({ at: [0, .37, .13], scale: [1, .92, .98] }), 20),
      tint(new THREE.TorusGeometry(.4, .065, 8, 26), light(coat), flat({ at: [0, .4, .3], rot: [-.08, 0, 0], scale: [1, .97, 1] })),
      ...[-.2, -.07, .07, .2].map((x, i) => ball(.095, 0x8a5130, flat({ at: [x, .645 - Math.abs(x) * .22, .42 - Math.abs(x) * .3], rot: [0, 0, i % 2 ? .5 : -.5], scale: [.95, 1.1, .7] }), 8)),
      ball(.27, ORANGE, { at: [0, .84, .37], rot: [.12, 0, 0], scale: [1.05, .24, .95], shade: .1 }, 16), ball(.235, 0xe2741c, flat({ at: [0, .79, .36], rot: [.2, 0, 0], scale: [1, .2, .9] }), 14),
      ...both(s => [ball(.075, INK, flat({ at: [s * .25, .87, .17], scale: [1, 1.1, .8] }), 10), ball(.025, 0xffffff, flat({ at: [s * .25 + .025, .925, .21] }), 6)]),
      ball(.045, 0xeaa77e, flat({ at: [0, .345, .55] }), 8), ...cheeks(.255, .27, .46),
    ],
    flop: { at: [0, .95, -.06], shapes: [cone(.055, .24, light(coat), { at: [0, .08, 0], rot: [-.5, 0, 0], shade: 0 }), cone(.05, .2, light(coat), { at: [.07, .05, 0], rot: [-.5, 0, -.6], shade: 0 }), cone(.05, .2, light(coat), { at: [-.07, .05, 0], rot: [-.5, 0, .6], shade: 0 })] },
    eyes: { x: .165, y: .42, z: .505, r: .075 }, mouth: { y: .245, z: .53, r: .075 },
    torso: [
      pill(.32, .2, coat, { at: [0, .68, 0], shade: .2 }), cyl(.33, .46, .42, coat, { at: [0, .52, 0], shade: .24 }, 20), cyl(.462, .468, .05, light(coat), flat({ at: [0, .33, 0] }), 20),
      ...[.5, .66, .82].map(y => ball(.036, 0xfff4de, flat({ at: [0, y, .435 - (y - .5) * .3] }), 8)), ...both(s => [box(.14, .11, .03, dark(coat), flat({ at: [s * .23, .5, .345], rot: [-.25, s * .55, 0] }))]),
    ],
    tail: { at: [0, .46, -.36], shapes: [cone(.15, .34, coat, { at: [0, .08, -.1], rot: [-1, 0, 0], scale: [1.1, 1, .8] }, 12), ...both(s => [cone(.09, .24, light(coat), { at: [s * .1, .05, -.07], rot: [-1.05, 0, -s * .45] }, 10)])] },
    arm: s => [pill(.115, .18, coat, { at: [0, -.15, 0], shade: .2 }), ball(.13, light(coat), flat({ at: [s * .02, -.27, 0], scale: [1, .5, 1] }), 10), ball(.1, 0xf7c59d, { at: [0, -.36, 0] })],
    leg: () => [cyl(.115, .13, .26, ORANGE, { at: [0, -.12, 0] }, 12), cyl(.14, .14, .05, 0xffab5c, flat({ at: [0, -.02, 0] }), 12), ball(.155, ORANGE, { at: [0, -.24, .06], scale: [1, .62, 1.4] }, 12)],
  }) },
  frog: {
    name: 'Frog', coat: 0x3d6f9e, build: coat => ({
    head: [
      ball(.53, 0x7cbc4b, { at: [0, .38, 0], scale: [1.1, .78, .98], shade: .14 }, 24), ball(.47, 0xe3efae, flat({ at: [0, .28, .075], scale: [1.08, .62, .98] }), 20),
      ...both(s => [ball(.205, 0x7cbc4b, { at: [s * .29, .72, .1], shade: .08 }, 16), ball(.018, 0x4d7f33, flat({ at: [s * .06, .47, .505] }), 6), ball(.06, 0x9ad164, flat({ at: [s * .24, .66, -.36], scale: [1, .7, .5] }), 8)]), ...cheeks(.4, .37, .36, .095),
      cyl(.25, .27, .035, 0xf1d28d, flat({ at: [0, .81, -.12], rot: [-.22, 0, 0] }), 20), cyl(.15, .165, .15, 0xf6dc9c, { at: [0, .89, -.14], rot: [-.22, 0, 0], shade: .08 }, 18), cyl(.17, .172, .055, RED, flat({ at: [0, .845, -.13], rot: [-.22, 0, 0] }), 18),
    ],
    eyes: { x: .29, y: .755, z: .35, r: .1, white: .15 }, mouth: { y: .37, z: .525, r: .15 },
    torso: [
      pill(.32, .2, 0xfff4de, { at: [0, .66, 0], shade: .1 }), ...[.72, .83].map((y, i) => cyl(.34 - i * .02, .34 - i * .008, .055, RED, flat({ at: [0, y, 0] }), 20)),
      pill(.355, .06, coat, { at: [0, .5, 0], shade: .2, scale: [1, .9, 1] }), box(.36, .24, .06, coat, flat({ at: [0, .7, .3], rot: [-.12, 0, 0] })), box(.17, .11, .03, light(coat, .2), flat({ at: [0, .69, .345], rot: [-.12, 0, 0] })),
      ...both(s => [box(.08, .44, .05, coat, flat({ at: [s * .13, .74, -.3], rot: [.12, 0, s * .12] })), ball(.035, 0xffd34d, flat({ at: [s * .13, .78, .335] }), 8)]),
    ],
    arm: () => [pill(.1, .06, 0xfff4de, { at: [0, -.07, 0] }), cyl(.108, .108, .045, RED, flat({ at: [0, -.12, 0] }), 12), pill(.08, .16, 0x7cbc4b, { at: [0, -.22, 0] }), ...[-1, 0, 1].map(i => ball(.062, 0x9ad164, flat({ at: [i * .065, -.38, .02] }), 8))],
    leg: () => [cyl(.13, .14, .14, coat, { at: [0, -.03, 0] }, 10), cyl(.08, .08, .18, 0x7cbc4b, { at: [0, -.14, 0] }), ball(.13, 0x7cbc4b, { at: [0, -.25, .06], scale: [1.1, .45, 1.3] }, 12), ...[-1, 0, 1].map(i => ball(.065, 0x9ad164, flat({ at: [i * .115, -.26, .22 - Math.abs(i) * .03], scale: [1, .7, 1.1] }), 8))],
  }) },
};

// Faces are shared: open eyes, happy eyes, a smile and an open mouth. Each list becomes one small mesh.
export function face({ eyes: e, mouth: m }) {
  return {
    open: both(s => [...(e.white ? [ball(e.white, 0xffffff, flat({ at: [s * e.x, 0, e.z - .12] }), 16)] : []), ball(e.r, INK, flat({ at: [s * e.x, 0, e.z], scale: [1, 1.22, .55] }), 14), ball(e.r * .36, 0xffffff, flat({ at: [s * e.x + e.r * .3, e.r * .5, e.z + e.r * .48] }), 8), ball(e.r * .18, 0xffffff, flat({ at: [s * e.x - e.r * .32, -e.r * .4, e.z + e.r * .52] }), 6)]),
    happy: both(s => [arc(e.r * 1.05, .024, Math.PI, INK, { at: [s * e.x, -.03, e.z + .045] })]),
    smile: [arc(m.r, .017, Math.PI, INK, { at: [0, m.r * .5, 0], rot: [0, 0, Math.PI], scale: [1, .75, 1] })],
    wow: [ball(m.r * 1.05, 0x8f2f2b, flat({ at: [0, 0, 0], scale: [1, .95, .35] }), 14), ball(m.r * .62, 0xf4877c, flat({ at: [0, -m.r * .42, m.r * .16], scale: [1, .6, .4] }), 10)],
  };
}
