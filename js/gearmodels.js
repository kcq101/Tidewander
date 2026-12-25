// Small models for the things in the shop. The bobbers and rods are also the ones used in the world.
import * as THREE from 'three';
import { ball, cyl, cone, merge, tint } from './util.js';
import { gear } from './data/gear.js';
import { geometry } from './props.js';

const flat = { shade: 0 }, S = (at, scale, rot) => ({ at, shade: .1, ...(scale && { scale }), ...(rot && { rot }) });
const eyes = (x, y, z, r = .035) => [-1, 1].flatMap(s => [ball(r, 0x2b2420, { at: [s * x, y, z], ...flat }, 7), ball(r * .4, 0xffffff, { at: [s * x + r * .3, y + r * .4, z + r * .8], ...flat }, 5)]);
const ring = (r, t, c, o, arc = 6.283) => tint(new THREE.TorusGeometry(r, t, 6, 14, arc), c, o);

// Bobbers float at y = 0 and face +z.
const BOBBER = {
  classic: () => [ball(.24, 0xe8483a, { at: [0, .06, 0], ...flat }, 14), cyl(.243, .2, .16, 0xfff6e6, { at: [0, -.05, 0], ...flat }, 14), cyl(.028, .028, .5, 0x4b3a30, { at: [0, .42, 0] }, 6), ball(.07, 0xffd34d, { at: [0, .68, 0], ...flat }, 8)],
  duck: () => [ball(.27, 0xffcf3a, S([0, .05, -.04], [1, .8, 1.25]), 14), cone(.13, .24, 0xffcf3a, S([0, .16, -.36], [1, 1, .6], [-1, 0, 0]), 8), ball(.19, 0xffd84f, S([0, .37, .16]), 14), ball(.09, 0xf0812e, S([0, .34, .35], [1.15, .45, 1]), 10), ...eyes(.09, .42, .32), ...[-1, 1].map(s => ball(.13, 0xf5bd2a, S([s * .24, .1, -.05], [.45, .7, 1.2]), 10))],
  ladybug: () => [ball(.29, 0xe33b32, S([0, .06, 0], [1, .85, 1.1]), 16), ball(.17, 0x2b2420, S([0, .1, .27], [1.1, .9, .8]), 12), ...[-1, 1].flatMap(s => [ball(.05, 0xffffff, { at: [s * .08, .17, .38], ...flat }, 7), ball(.025, 0x2b2420, { at: [s * .08, .17, .425], ...flat }, 5), ...[[.13, .27, .05, .06], [.2, .17, -.13, .055], [.1, .25, -.18, .045]].map(([x, y, z, r]) => ball(r, 0x2b2420, { at: [s * x, y, z], ...flat }, 8)), cyl(.012, .012, .2, 0x2b2420, { at: [s * .09, .3, .33], rot: [.4, 0, -s * .5], ...flat }, 5), ball(.03, 0xffd34d, { at: [s * .14, .39, .37], ...flat }, 6)])],
  whale: () => [ball(.3, 0x4a9fd8, S([0, .06, 0], [1, .82, 1.2]), 16), ball(.27, 0xf4fbff, S([0, -.02, .05], [1, .75, 1.2]), 14), ball(.08, 0x4a9fd8, S([0, .14, -.38], [.8, .8, 1.5], [.5, 0, 0]), 8), ...[-1, 1].map(s => ball(.13, 0x3f8fc6, S([s * .12, .25, -.47], [1, .3, .7], [.3, 0, s * .45]), 9)), ...eyes(.19, .13, .29, .04), cyl(.018, .025, .2, 0xbfeaff, { at: [0, .4, .02], ...flat }, 6), ...[-1, 1].map(s => ball(.05, 0xbfeaff, { at: [s * .06, .52, .02], ...flat }, 7))],
};
const along = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
const BAIT = {
  worm: () => [...along(15, (t, i) => ball(.105 - Math.abs(t - .45) * .05, i % 5 === 3 ? 0xd9707f : 0xf0909a, S([t * 1.1 - .55, Math.sin(t * 9) * .16, 0]), 10)), ball(.115, 0xf0909a, S([-.57, .02, .02]), 12), ...[-1, 1].map(s => ball(.026, 0x2b2420, { at: [-.6 + s * .045, .06, .12], ...flat }, 6)), ball(.02, 0xc9566a, { at: [-.6, 0, .13], scale: [1.8, .7, 1], ...flat }, 6)],
  shrimp: () => [...along(9, (t, i) => ball(.18 - t * .1, i % 2 ? 0xff9a7e : 0xffb59c, S([-.28 + Math.sin(t * 2.7) * .5, .22 - t * .62, 0]), 11)), ...[-1, 1].map(s => cone(.09, .24, 0xff7f66, S([-.12 + s * .02, -.47 + s * .07, 0], [1, 1, .4], [0, 0, 1.6 + s * .4]), 7)), ball(.035, 0x2b2420, { at: [-.36, .28, .15], ...flat }, 7), ...[0, 1].map(i => cyl(.01, .014, .6, 0xff7f66, { at: [-.6, .36 + i * .12, .03], rot: [0, 0, 1.1 - i * .35], ...flat }, 4)), ...[0, 1, 2].map(i => cyl(.014, .014, .18, 0xff7f66, { at: [-.1 + i * .08, -.02 - i * .09, .05], rot: [0, 0, -.7], ...flat }, 4))],
  crab: () => [ball(.3, 0xea6a45, S([0, 0, 0], [1.25, .75, .8]), 16), ...[-1, 1].flatMap(s => [cyl(.035, .035, .26, 0xd8583a, S([s * .42, .12, .08], 0, [0, 0, -s * .8]), 6), ball(.15, 0xf07a52, S([s * .54, .26, .1], [.85, 1.1, .7]), 11), cone(.05, .15, 0xfff0df, S([s * .49, .42, .1], [1, 1, .7], [0, 0, s * .3]), 6), cyl(.02, .02, .16, 0xd8583a, { at: [s * .11, .28, .12], ...flat }, 5), ball(.065, 0xffffff, { at: [s * .11, .38, .12], ...flat }, 9), ball(.034, 0x2b2420, { at: [s * .11, .38, .175], ...flat }, 6), ...[0, 1, 2].map(i => cyl(.022, .016, .26, 0xd8583a, S([s * (.36 - i * .07), -.18 - i * .04, .05], 0, [0, 0, s * (.9 - i * .25)]), 5))]), ball(.05, 0x9d3a26, { at: [0, -.04, .235], scale: [1.8, .5, .5], ...flat }, 8)],
  squid: () => [cone(.24, .62, 0xf39ac0, S([0, .3, 0]), 12), ball(.24, 0xf7b3d0, S([0, .02, 0], [1, .9, .9]), 14), ...[-1, 1].map(s => cone(.17, .3, 0xe57fae, S([s * .2, .42, 0], [1, 1, .35], [0, 0, -s * .9]), 7)), ...eyes(.11, .03, .2, .055), ...[-2, -1, 0, 1, 2].flatMap(i => along(5, t => ball(.05 - t * .02, i % 2 ? 0xf39ac0 : 0xf7b3d0, S([i * .08 + Math.sin(t * 3 + i) * .06, -.2 - t * .36, 0]), 7)))],
  spoon: () => [ball(.3, 0xd6e6ec, S([.02, .06, 0], [.62, 1.35, .22], [0, 0, -.45]), 18), ball(.22, 0xffffff, S([-.02, .1, .045], [.5, 1.2, .16], [0, 0, -.45]), 14), ball(.09, 0xe8483a, S([.23, .5, .02]), 10), ring(.05, .014, 0x8b99a0, { at: [.29, .61, 0], ...flat }), ...[-1, 1].map(s => ring(.1, .02, 0x7b8990, { at: [-.2 + s * .09, -.42, 0], rot: [0, 0, s > 0 ? 3.3 : 2.9], ...flat }, 3.6)), cyl(.018, .018, .2, 0x7b8990, { at: [-.19, -.36, 0], ...flat }, 5)],
  eel: () => [...along(24, t => ball(.13 * (1 - t * .72), 0x37508f, S([t * 1.15 - .6, Math.sin(t * 7.2) * .24 * (.4 + t), 0]), 10)), ...along(7, t => ball(.034, 0xfff2a0, { at: [t * .9 - .4, Math.sin((t * .9 + .2) / 1.15 * 7.2) * .24 * (.4 + (t * .9 + .2) / 1.15), .11 - t * .05], ...flat }, 7)), ball(.15, 0x3f5ba0, S([-.62, 0, .02]), 12), ball(.045, 0xfff2a0, { at: [-.64, .05, .15], ...flat }, 9), ball(.022, 0x2b2420, { at: [-.645, .05, .188], ...flat }, 6), ring(.13, .03, 0xfff2a0, { at: [.36, .5, -.1], rot: [0, 0, 1.1], ...flat }, 3.9)],
};
// One of the rod's six segments, base (i = 0) to tip.
export const rodPart = (rod, i) => merge([cyl(.04 - i * .0045, .045 - i * .0045, .44, rod.color, { at: [0, .21, 0], shade: 0 }, 6), cyl(.05 - i * .004, .05 - i * .004, .03, rod.band, { at: [0, .4, 0], shade: 0 }, 6)]);
const ROD = r => {
  const L = [cyl(.05, .05, .3, 0x4b3a30, { at: [-.5, -.42, 0], rot: [0, 0, -.85] }, 8), ball(.12, 0xe3e9ea, S([-.3, -.4, .08], [1, 1, .6]), 12), ball(.05, r.band, { at: [-.3, -.4, .16], ...flat }, 8)];
  let x = -.4, y = -.33, a = .85; for (let i = 0; i < 6; i++) { const l = .24; L.push(cyl(.034 - i * .004, .038 - i * .004, l, r.color, { at: [x + Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, 0], rot: [0, 0, -a], ...flat }, 7)); x += Math.sin(a) * l; y += Math.cos(a) * l; L.push(ball(.044 - i * .003, r.band, { at: [x, y, 0], ...flat }, 8)); a += .1 * (i > 1 ? i * .8 : 0); }
  L.push(cyl(.006, .006, .5, 0xffffff, { at: [x, y - .25, 0], ...flat }, 4), ball(.05, 0xe8483a, { at: [x, y - .5, 0], ...flat }, 9)); return L.map(g => g.translate(-.12, -.05, 0).scale(.84, .84, .84));
};
// Flies: bigger than life, so they can be seen on the water. They float at y = 0 and face +z.
const wings = (c, z = 0, l = .3, y = .14) => [-1, 1].map(s => ball(l, c, S([s * l * .85, y + .1, z], [1, .09, .42], [0, s * -.35, s * .45]), 10));
const FLY = {
  fuzzy: () => [ball(.13, 0xe8593f, S([0, .08, 0], [.8, .8, 1.7]), 12), ...along(12, t => cone(.035, .24, t > .5 ? 0xffd34d : 0xf5b041, S([Math.cos(t * 6.6) * .15, .1 + Math.sin(t * 6.6) * .14, .1], 0, [0, 0, t * 6.6 - 1.57]), 4)), ...wings(0xfff6e6, .02, .2), cyl(.012, .02, .3, 0xffd34d, S([0, .1, -.32], 0, [1.3, 0, 0]), 5)],
  ant: () => [ball(.15, 0x4a2a22, S([0, .1, -.22], [.95, .9, 1.25]), 12), ball(.1, 0x6b3a2c, S([0, .1, 0]), 10), ball(.12, 0x4a2a22, S([0, .12, .2]), 12), ...eyes(.06, .17, .29, .03), ...[-1, 1].flatMap(s => [...[-1, 0, 1].map(i => cyl(.016, .012, .28, 0x4a2a22, S([s * .17, .06, i * .11], 0, [i * .4, 0, s * 1.15]), 5)), cyl(.01, .01, .2, 0x4a2a22, S([s * .07, .27, .28], 0, [.6, 0, -s * .5]), 4)])],
  mayfly: () => [...along(6, t => ball(.085 - t * .045, t % .4 > .2 ? 0xf3e6a8 : 0xd8c86a, S([0, .1 + t * t * .2, .16 - t * .5]), 9)), ...eyes(.06, .13, .2, .035), ...wings(0xeafaff, .04, .3, .2), ...[-1, 1].map(s => cyl(.007, .012, .4, 0xd8c86a, S([s * .06, .38, -.5], 0, [-.9, 0, s * .2]), 4))],
  dragonfly: () => [...along(8, t => ball(.075 - t * .035, t % .28 > .14 ? 0x2f83bd : 0x55c1e0, S([0, .12, .1 - t * .62]), 9)), ball(.12, 0x2f83bd, S([0, .12, .1]), 12), ball(.1, 0x55c1e0, S([0, .14, .25]), 12), ...[-1, 1].map(s => ball(.065, 0xe8593f, S([s * .08, .18, .29]), 9)), ...wings(0xd6f7ff, .14, .33, .12), ...wings(0xc2eefa, -.04, .29, .1)],
  mouse: () => [ball(.2, 0x9b8f8a, S([0, .1, -.06], [.95, .8, 1.35]), 14), ball(.13, 0xa99d97, S([0, .13, .23], [.9, .85, 1.15]), 12), ball(.032, 0xf0909a, S([0, .13, .39]), 8), ...eyes(.065, .19, .3, .028), ...[-1, 1].map(s => ball(.085, 0xf3b5b8, S([s * .11, .27, .16], [1, 1, .35]), 10)), ...along(9, t => ball(.028 - t * .012, 0xf0a0a4, S([Math.sin(t * 5) * .1, .06, -.32 - t * .34]), 6))],
};
const cache = {};
export const flyGeometry = id => cache['fly' + id] ??= merge((FLY[id] || FLY.fuzzy)());
export const bobberGeometry = id => cache[id] ??= merge((BOBBER[id] || BOBBER.classic)());
export const gearGeometry = (kind, id) => kind === 'boat' ? geometry(gear('boat', id).prop).clone().rotateY(1.05).rotateX(.3).scale(...Array(3).fill({ rowboat: .5, skiff: .4 }[id] ?? .32)).translate(0, -.14, 0) : kind === 'fly' ? flyGeometry(id) : kind === 'bobber' ? bobberGeometry(id) : merge(kind === 'rod' ? ROD(gear('rod', id)) : BAIT[id]());
// Put a rod in the angler's hand.
export function dressRod(player, rod) { player.joints.forEach((j, i) => { const m = j.children[0]; if (m?.isMesh) { m.geometry.dispose(); m.geometry = rodPart(rod, i); } }); }
