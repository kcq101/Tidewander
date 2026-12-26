// Company in the valley: deer that bound away, a bear fishing at the falls, butterflies by day, and the mayflies of a hatch.
import * as THREE from 'three';
import { RIVER } from './data/river.js';
import { surface, sample, canStand, level } from './terrain.js';
import { U, ball, cone, cyl, merge, rand, damp, angleTo, clamp } from './util.js';
const mat = () => new THREE.MeshLambertMaterial({ vertexColors: true });

export class Wildlife {
  constructor(scene, fx, audio) {
    Object.assign(this, { fx, audio }); this.root = new THREE.Group(); scene.add(this.root);
    const T = 0xc98a52, D = 0x9a6238, W = 0xfff3df, B = 0x2b2420;
    const deer = merge([ball(.34, T, { at: [0, .86, 0], scale: [.8, .85, 1.55], shade: .2 }, 12), ball(.2, W, { at: [0, .72, 0], scale: [.9, .7, 1.9], shade: 0 }, 10), cyl(.1, .16, .6, T, { at: [0, 1.22, .48], rot: [.5, 0, 0], shade: .05 }, 8), ball(.17, T, { at: [0, 1.55, .66], scale: [.9, .9, 1.15], shade: 0 }, 11), ball(.1, W, { at: [0, 1.49, .83], scale: [.9, .75, 1.1], shade: 0 }, 9), ball(.045, B, { at: [0, 1.52, .93], shade: 0 }, 7), ball(.1, W, { at: [0, .98, -.52], scale: [.7, 1.2, .7], shade: 0 }, 8),
      ...[-1, 1].flatMap(s => [ball(.09, T, { at: [s * .19, 1.68, .58], scale: [1.5, .7, .5], rot: [0, 0, s * .5], shade: 0 }, 8), ball(.036, B, { at: [s * .13, 1.59, .77], shade: 0 }, 7), cyl(.018, .026, .34, 0x7a5236, { at: [s * .1, 1.84, .56], rot: [-.2, 0, -s * .35], shade: 0 }, 5), cyl(.014, .018, .17, 0x7a5236, { at: [s * .19, 1.92, .57], rot: [.3, 0, -s * 1], shade: 0 }, 4), ...[-.36, .34].map(z => cyl(.055, .04, .72, D, { at: [s * .15, .34, z], shade: .25 }, 6)), ...[-.2, .02, .22].map((z, i) => ball(.035, W, { at: [s * (.255 - i % 2 * .02), 1 - (i % 2) * .08, z - .05], scale: [.5, 1, 1], shade: 0 }, 6))])]);
    this.deer = RIVER.deer.map(([x, z]) => { const m = new THREE.Mesh(deer, this.mat ??= mat()); m.castShadow = true; m.position.set(x, surface(x, z), z); this.root.add(m); return { m, x, z, hx: x, hz: z, a: rand(6.28), want: 0, v: 0, hop: 0, wait: rand(3), away: 0 }; });
    // the bear sits at the edge of the plunge pool and swipes at fish it never catches
    const F = 0x7a4d2e, F2 = 0x93603a, g = this.bear = new THREE.Group(), [bx, bz] = RIVER.bear.at, add = (l, p) => { const m = new THREE.Mesh(merge(l), this.mat); m.castShadow = true; p.add(m); return m; }; g.position.set(bx, surface(bx, bz) + .05, bz); g.rotation.y = RIVER.bear.turn; this.root.add(g);
    add([ball(.85, F, { at: [0, .8, 0], scale: [1, 1.1, .95], shade: .25 }, 16), ball(.58, 0xb98a5c, { at: [0, .75, .4], scale: [.95, 1.05, .8], shade: .1 }, 14), ...[-1, 1].flatMap(s => [ball(.32, F, { at: [s * .5, .2, .7], scale: [.9, .8, 1.4], shade: .2 }, 12), ball(.19, 0xd9b08a, { at: [s * .5, .24, 1.12], scale: [1, 1, .4], shade: 0 }, 10)]), ball(.3, F, { at: [-.74, .95, .35], scale: [.75, 1.5, .85], rot: [-.5, 0, -.3], shade: .15 }, 11)], g);
    const h = this.head = new THREE.Group(); h.position.set(0, 1.72, .15); g.add(h); add([ball(.55, F2, { at: [0, .2, 0], shade: .08 }, 16), ball(.27, 0xd9b08a, { at: [0, .08, .42], scale: [1.1, .85, .9], shade: 0 }, 12), ball(.11, B, { at: [0, .18, .66], scale: [1.25, .85, .7], shade: 0 }, 9), ...[-1, 1].flatMap(s => [ball(.18, F, { at: [s * .4, .62, -.05], shade: 0 }, 10), ball(.1, 0xd9b08a, { at: [s * .4, .62, .07], shade: 0 }, 8), ball(.062, B, { at: [s * .21, .31, .48], shade: 0 }, 8), ball(.02, 0xffffff, { at: [s * .2, .335, .54], shade: 0 }, 5)])], h);
    const p = this.paw = new THREE.Group(); p.position.set(.72, 1.25, .2); g.add(p); add([ball(.28, F, { at: [0, -.4, .15], scale: [.8, 1.75, .85], rot: [-.3, 0, 0], shade: .1 }, 11), ball(.2, F2, { at: [0, -.82, .32], shade: 0 }, 10)], p); this.swipe = 4;
    // butterflies: two wings that fold in the shader
    const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.11, 0, 0, .11, .22, 0, .16, 0, 0, -.11, .22, 0, .16, .24, 0, -.1, 0, 0, -.11, -.22, 0, .16, 0, 0, .11, 0, 0, -.11, -.24, 0, -.1, -.22, 0, .16], 3));
    const n = 46, G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', wing.attributes.position); const at = [], col = [], c = new THREE.Color(), spots = [];
    for (let i = 0; i < 4000 && spots.length < n; i++) { const x = rand(-108, -46), z = rand(-104, 16), s = sample(x, z); if (s.valley && s.t > 1 && s.q < 0 && s.patch > .5) spots.push([x, s.h + rand(.6, 1.3), z, rand(99)]); }
    for (const s of spots) { at.push(...s); c.set([0xc98f4a, 0xfff6e2, 0x8aa9c4, 0xc9939c][Math.floor(rand(4))]); col.push(c.r, c.g, c.b); } G.instanceCount = spots.length; G.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); G.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(col), 3));
    this.flutter = new THREE.Mesh(G, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: U.time, k: { value: 1 } }, vertexShader: 'attribute vec4 aAt; attribute vec3 aCol; uniform float t, k; varying vec3 c; void main(){ c = aCol * (position.x == 0. ? .55 : 1.); float s = aAt.w, f = sin(t * 13. + s) * .9 + .2, a = t * .5 + s; vec3 p = position * k; p.y = abs(p.x) * f; p.x *= cos(f); float h = a + 1.57, q = cos(h), n = sin(h); p = vec3(p.x * q + p.z * n, p.y, p.z * q - p.x * n); p += aAt.xyz + vec3(cos(a) * 1.3 + sin(t * 1.7 + s) * .3, sin(t * 2.1 + s) * .28, sin(a * 1.3) * 1.3); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' })); this.flutter.frustumCulled = false; this.root.add(this.flutter);
    // a hatch: a pale cloud of mayflies that goes wherever the hatch is
    const m = 60, q = [], s = []; for (let i = 0; i < m; i++) { const a = rand(6.28), d = Math.sqrt(Math.random()) * 4; q.push(Math.cos(a) * d, rand(.4, 2.2), Math.sin(a) * d); s.push(rand(99)); }
    const H = new THREE.BufferGeometry(); H.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); H.setAttribute('seed', new THREE.Float32BufferAttribute(s, 1)); this.k = { value: 0 };
    this.cloud = new THREE.Points(H, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time, k: this.k, s: { value: 900 } }, vertexShader: 'attribute float seed; uniform float t, k, s; void main(){ vec3 p = position + vec3(sin(t * 1.3 + seed) * .6, sin(t * 3.1 + seed * 2.) * .45, cos(t * 1.1 + seed * 1.7) * .6); vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = k * .17 * s / -m.z; }', fragmentShader: 'uniform float k; void main(){ float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(1., .97, .78, smoothstep(1., .5, r) * k); }' })); this.cloud.frustumCulled = false; this.cloud.visible = false; this.cloud.renderOrder = 6; this.root.add(this.cloud);
  }
  update(dt, wild, night, hatch, scale) {
    this.root.visible = wild; if (!wild) return; const P = U.player.value, t = U.time.value;
    for (const d of this.deer) {
      const dx = d.x - P.x, dz = d.z - P.z, l = Math.hypot(dx, dz) || 1; if (l > 45) { d.x = d.hx; d.z = d.hz; d.away = 0; continue; }
      if (l < 4.6 && d.away <= 0) { d.away = 2.6; d.want = Math.atan2(dx, dz) + rand(-.4, .4); } let v = 0;
      if (d.away > 0) { d.away -= dt; v = 6.5; } else if ((d.wait -= dt) < 0) { v = .8; if (d.wait < -2) { d.wait = rand(2, 6); d.want = Math.hypot(d.x - d.hx, d.z - d.hz) > 5 ? Math.atan2(d.hx - d.x, d.hz - d.z) : rand(6.28); } }
      d.v = damp(d.v, v, 7, dt); d.a += clamp(angleTo(d.a, d.want), -6 * dt, 6 * dt); const y = surface(d.x, d.z);
      if (d.v > .1) { let go = false; for (const o of [0, .6, -.6, 1.2, -1.2, 2, -2]) { const nx = d.x + Math.sin(d.a + o) * d.v * dt, nz = d.z + Math.cos(d.a + o) * d.v * dt; if (surface(nx, nz) > level(nx, nz) + .1 && canStand(nx, nz, y)) { d.x = nx; d.z = nz; d.want += o * .3; go = true; break; } } if (!go) d.want += 2; d.hop += dt * (d.v > 2 ? 9 : 5); }
      const k = Math.min(1, d.v / 6), b = Math.sin(d.hop), graze = d.v < .3 ? Math.max(0, Math.sin(t * .35 + d.hx)) : 0; d.m.position.set(d.x, surface(d.x, d.z) + Math.max(0, b) * .65 * k, d.z); d.m.rotation.set(Math.cos(d.hop) * -.28 * k + graze * .16, d.a, 0, 'YXZ');
    }
    if (Math.hypot(this.bear.position.x - P.x, this.bear.position.z - P.z) < 34) {
      const S = this.swipe -= dt, k = S < 0 ? Math.sin(Math.min(1, -S / .55) * Math.PI) : 0; this.paw.rotation.x = -.35 - Math.sin(t * 1.3) * .08 - k * 1.5; this.bear.rotation.x = k * .16; this.head.rotation.set(.22 + Math.sin(t * .9) * .05 - k * .2, Math.sin(t * .5) * .35 * (1 - k), 0);
      if (S < -.25 && !this.hit) { this.hit = true; const a = this.bear.rotation.y, x = this.bear.position.x + Math.sin(a) * 1.9, z = this.bear.position.z + Math.cos(a) * 1.9; this.fx.splash(x, z, .8); this.audio.splash(.3); } if (S < -.55) { this.swipe = rand(3, 8); this.hit = false; }
    }
    this.flutter.material.uniforms.k.value = damp(this.flutter.material.uniforms.k.value, night > .5 ? 0 : 1, 1.5, dt);
    this.k.value = damp(this.k.value, hatch ? 1 : 0, 1.2, dt); if (hatch) this.cloud.position.set(hatch.x, level(hatch.x, hatch.z), hatch.z); this.cloud.visible = this.k.value > .03; this.cloud.material.uniforms.s.value = scale;
  }
}
