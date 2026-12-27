// Time of day and weather: light, fog, rain, the lamps that come on at dusk, and fireflies over the marsh.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { RIVER } from './data/river.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { DAY, WEATHER } from './data/sky.js';
import { SKYLINE } from './data/horizon.js';
import { FISH } from './data/fish.js';
import { surface, level } from './terrain.js';
import { U, clamp, damp, lerp, rand, pickWeighted, cyl, box, merge } from './util.js';

const KEYS = DAY.keys.map(([t, sun, power, sky, bounce, fill, haze, tint, glow, top]) => ({ top: new THREE.Color(top), t, power, fill, glow, sun: new THREE.Color(sun), sky: new THREE.Color(sky), bounce: new THREE.Color(bounce), haze: new THREE.Color(haze), tint: new THREE.Vector3(...tint) }));
const tones = L => ({ haze: new THREE.Color(L.haze), bounce: new THREE.Color(L.bounce) }), VALLEY = tones(RIVER.light), JUNGLE = tones(SWAMP.light), WARM = tones(EMBER.light), v3 = new THREE.Color();
const GREY = new THREE.Color(0x8fa3ae), additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

export class Sky {
  constructor(scene, world, fx, shoal) {
    Object.assign(this, { scene, world, fx, shoal }); this.t = .1; this.kind = 'clear'; this.left = 150; this.rain = this.fog = this.dim = 0; this.skip = 0; this.wild = 0; this.wet = 0; this.warm = 0; this.glow = { value: 0 }; this.scale = { value: 900 };
    this.c = { top: new THREE.Color(), sun: new THREE.Color(), sky: new THREE.Color(), bounce: new THREE.Color(), haze: new THREE.Color(), tint: new THREE.Vector3() };
    this.lamps(); this.beam(); this.wheel(); this.flies(); this.makeRain();
  }
  get phase() { let p = 'night'; for (const [n, t] of DAY.phases) if (this.t >= t) p = n; return p; }
  // How keen a kind of fish is right now.
  keen(id) { const a = FISH[id].active; return a[this.phase] * lerp(1, a.rain, this.rain); }
  // Hurry on to the next part of the day.
  next() { if (this.skip) return; const n = DAY.phases.find(p => p[1] > this.t + .005) || [0, 1]; this.skip = n[1] + .012 - this.t; }

  dots(list, parent) { // soft lights: [x, y, z, size, color]
    const g = new THREE.BufferGeometry(), c = new THREE.Color(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('size', new THREE.Float32BufferAttribute(list.map(l => l[3]), 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap(l => c.set(l[4]).toArray()), 3));
    const p = new THREE.Points(g, this.dotMat ??= new THREE.ShaderMaterial({ ...additive, uniforms: { g: this.glow, s: this.scale }, vertexShader: 'attribute float size; attribute vec3 color; uniform float g, s; varying vec3 c; void main(){ c = color * g; vec4 m = modelViewMatrix * vec4(position, 1.); m.z += .4; gl_Position = projectionMatrix * m; gl_PointSize = g > .01 ? size * s / -m.z : 0.; }', fragmentShader: 'varying vec3 c; void main(){ float r = length(gl_PointCoord * 2. - 1.); float a = pow(max(0., 1. - r), 2.2) * .75 + smoothstep(.2, .08, r) * .8; gl_FragColor = vec4(c * a, 1.); }' }));
    p.frustumCulled = false; p.renderOrder = 7; parent.add(p); return p;
  }
  lamps() {
    const posts = SHORE.props.filter(p => p.prop === 'lamp').map(p => [p.at[0], surface(...p.at) + 2.6, p.at[1], 3.6, 0xffcf86]), all = [...posts, ...SHORE.glows, ...RIVER.glows, ...SWAMP.glows, ...EMBER.glows]; this.dots([...all, ...SKYLINE.glows], this.scene);
    // pools of light on the ground below
    const pos = [], uv = [], col = [], c = new THREE.Color(); for (const [x, y, z, s, k] of all) { if (y > 5) continue; const r = s * .85, h = Math.max(.14, surface(x, z)) + .07; if (z > 44 && x > -40 && h < .9) continue; /* over the swamp's water a glow is enough */ c.set(k); for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pos.push(x + a * r, h, z + b * r); uv.push(a, b); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...additive, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { g: this.glow }, vertexShader: 'attribute vec3 color; varying vec3 c; varying vec2 u; void main(){ u = uv; c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float g; varying vec3 c; varying vec2 u; void main(){ float a = max(0., 1. - length(u)); gl_FragColor = vec4(c * a * a * .55 * g, 1.); }' })); m.renderOrder = 3; m.frustumCulled = false; this.scene.add(m); this.pools = m;
  }
  beam() {
    const [x, y, z] = SHORE.lighthouse, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -4.5, -2.5, 34, 4.5, -2.5, 34, 0, 0, 0, 4.5, -2.5, -34, -4.5, -2.5, -34], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([.5, 0, 0, 1, 1, 1, .5, 0, 0, 1, 1, 1], 2));
    this.ray = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...additive, side: THREE.DoubleSide, uniforms: { g: this.glow }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float g; varying vec2 u; void main(){ float w = abs(u.x - .5) / max(.02, u.y * .5); gl_FragColor = vec4(vec3(1., .9, .62) * (1. - smoothstep(.2, 1., w)) * pow(1. - u.y, 1.3) * .5 * g, 1.); }' })); this.ray.position.set(x, y, z); this.ray.renderOrder = 7; this.scene.add(this.ray);
  }
  wheel() { // the Ferris wheel turns slowly, its cabins stay level
    const W = SHORE.wheel, [x, z] = W.at, R = W.r, y = 1.35 + R + .9, mat = new THREE.MeshLambertMaterial({ vertexColors: true }), root = new THREE.Group(), add = (l, p) => { const m = new THREE.Mesh(merge(l), mat); m.castShadow = true; p.add(m); return m; }; root.position.set(x, y, z); this.scene.add(root);
    add([-1, 1].flatMap(s => [-1, 1].map(k => cyl(.12, .16, y - 1.2, 0xefe7d6, { at: [s * 1.25, -(y - 1.35) / 2, k * .75], rot: [k * -.12, 0, s * .45] }, 7))).concat(cyl(.22, .22, 2, 0x2f4a5e, { rot: [1.57, 0, 0], shade: 0 }, 10), box(4.4, .3, 2.6, 0xa84836, { at: [0, -y + 1.5, 0] })), root);
    const rim = this.rim = new THREE.Group(), L = []; root.add(rim); for (const s of [-.5, .5]) { for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * 6.2832; L.push(box(R * .3165, .12, .1, i % 2 ? 0xa84836 : 0xefe7d6, { at: [Math.cos(a) * R, Math.sin(a) * R, s], rot: [0, 0, a + 1.5708], shade: 0 })); } for (let i = 0; i < 5; i++) L.push(cyl(.035, .035, R * 2, 0x4e8785, { at: [0, 0, s], rot: [0, 0, i * .6283], shade: 0 }, 5)); } add(L, rim);
    this.cabins = Array.from({ length: 10 }, (_, i) => { const c = add([box(.95, .5, .8, [0xa84836, 0xd0aa58, 0x56809a, 0xc39088, 0x6f957c][i % 5], { at: [0, -.75, 0] }), box(1.1, .08, .95, 0xefe7d6, { at: [0, -.05, 0], shade: 0 }), ...[-1, 1].map(s => cyl(.03, .03, .6, 0xefe7d6, { at: [s * .42, -.35, 0] }, 4))], root); c.userData.a = i * .6283; return c; });
    this.dots(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.2832; return [Math.cos(a) * R, Math.sin(a) * R, .6, 1.1, [0xffd36a, 0xff7a8a, 0x7fd8ff][i % 3]]; }), rim); this.R = R; this.wheelAt = root.position;
  }
  flies() {
    const n = 230, p = [], s = []; for (let i = 0; i < n; i++) { const x = i >= 130 ? rand(-28, 66) : i < 50 ? rand(-37, -14) : i < 70 ? rand(-10, 30) : i < 100 ? rand(-103, -72) : rand(-106, -68), z = i >= 130 ? rand(47, 106) : i < 50 ? rand(1, 17) : i < 70 ? rand(9, 18) : i < 100 ? rand(-8, 14) : rand(-75, -12); // the marsh, the dunes, then the valley, and most of all the lagoon
      p.push(x, Math.max(.1, surface(x, z)) + rand(.4, 1.7), z); s.push(rand(99)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(s, 1));
    this.fly = new THREE.Points(g, new THREE.ShaderMaterial({ ...additive, uniforms: { t: U.time, g: this.glow, s: this.scale }, vertexShader: 'attribute float seed; uniform float t, g, s; varying float a; void main(){ vec3 p = position + vec3(sin(t * .5 + seed) * 1.3, sin(t * .9 + seed * 2.) * .35, cos(t * .43 + seed * 1.7) * 1.3); a = g * smoothstep(.2, .9, sin(t * 1.5 + seed * 5.)); vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = a > .01 ? .55 * s / -m.z : 0.; }', fragmentShader: 'varying float a; void main(){ float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vec3(.8, 1., .35) * (pow(max(0., 1. - r), 2.5) + smoothstep(.3, .15, r)) * a, 1.); }' })); this.fly.frustumCulled = false; this.fly.renderOrder = 7; this.scene.add(this.fly);
  }
  makeRain() {
    const n = 260, p = [], e = []; for (let i = 0; i < n; i++) { const a = [rand(30), rand(16), rand(30)]; p.push(...a, ...a); e.push(0, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('end', new THREE.Float32BufferAttribute(e, 1));
    this.drops = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time, k: { value: 0 }, at: U.player }, vertexShader: 'attribute float end; uniform float t; uniform vec3 at; void main(){ vec3 o = vec3(at.x - 15., 0., at.z - 15.); vec3 p = position; p.x -= t * 2.5; p.y -= t * 19.; p = vec3(mod(p.x - o.x, 30.) + o.x, mod(p.y, 16.), mod(p.z - o.z, 30.) + o.z); p += vec3(.08, .62, 0.) * end; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float k; void main(){ gl_FragColor = vec4(.86, .94, 1., .42 * k); }' })); this.drops.frustumCulled = false; this.drops.renderOrder = 8; this.scene.add(this.drops);
  }
  // Up in the valley the air is cooler and the light bounces off grass; in the swamp it is green and heavy.
  mountain(c, L, k) { c.haze.lerp(v3.copy(L.haze).multiplyScalar(Math.max(.18, c.haze.r * .3 + c.haze.g * .5 + c.haze.b * .2) * 1.15), k * .5); c.bounce.lerp(v3.copy(L.bounce).multiplyScalar(Math.max(.25, c.bounce.g)), k * .5); }
  update(dt) {
    let step = dt / (DAY.minutes * 60); if (this.skip) { const s = Math.min(this.skip, dt * .16); this.skip = this.skip - s < 1e-4 ? 0 : this.skip - s; step = s; } this.t = (this.t + step) % 1;
    if ((this.left -= dt) < 0) { const kinds = Object.fromEntries(Object.entries(WEATHER).filter(([k]) => k !== this.kind).map(([k, w]) => [k, w.odds])); this.kind = pickWeighted(kinds); this.left = rand(...WEATHER[this.kind].last); }
    const w = WEATHER[this.kind], c = this.c; this.rain = damp(this.rain, w.rain || 0, .5, dt); this.fog = damp(this.fog, w.fog || 0, .4, dt); this.dim = damp(this.dim, w.dim || 0, .5, dt);
    let i = 0; while (KEYS[i + 2] && KEYS[i + 1].t <= this.t) i++; const a = KEYS[i], b = KEYS[i + 1], k = clamp((this.t - a.t) / (b.t - a.t), 0, 1), night = this.night = this.glow.value = clamp(lerp(a.glow, b.glow, k) + this.dim * .8 * (this.rain + this.fog), 0, 1);
    for (const n of ['sun', 'sky', 'bounce', 'haze', 'top']) c[n].lerpColors(a[n], b[n], k); c.tint.lerpVectors(a.tint, b.tint, k); if (this.wild > .01) this.mountain(c, VALLEY, this.wild); if (this.wet > .01) this.mountain(c, JUNGLE, this.wet); if (this.warm > .01) this.mountain(c, WARM, this.warm); const lum = c.haze.r * .3 + c.haze.g * .5 + c.haze.b * .2; c.haze.lerp(GREY.clone().multiplyScalar(clamp(lum * 1.5, .25, 1)), Math.min(.8, this.dim * 2.2)); c.top.lerp(GREY.clone().multiplyScalar(clamp(lum * 1.15, .1, .85)), Math.min(.85, this.dim * 2.6)); c.tint.multiplyScalar(1 - this.dim * .55);
    const W = this.world, S = this.scene; W.sun.color.copy(c.sun); W.sun.intensity = lerp(a.power, b.power, k) * (1 - this.dim * 1.7); W.hemi.color.copy(c.sky); W.hemi.groundColor.copy(c.bounce); W.hemi.intensity = lerp(a.fill, b.fill, k) * (1 - this.dim * .35); S.background.copy(c.haze); S.fog.color.copy(c.haze); const thick = Math.max(this.fog, this.rain * .55); S.fog.near = lerp(SKYLINE.fog[0], 13, thick); S.fog.far = lerp(SKYLINE.fog[1], 48, thick ** .6);
    // The sun crosses from one side to the other; the moon stands still.
    const q = clamp(this.t / .62, 0, 1), up = Math.sin(clamp(q, .12, .88) * 3.1416); W.sunFrom = this.t < .65 ? [lerp(11, -13, q), 7 + 8.5 * up, 6] : [-8, 14, 6];
    const u = W.water.material.uniforms; u.cH.value.copy(c.haze); u.cS.value.copy(c.haze).lerp(c.top, .45); u.uFar.value = lerp(.9, 1, thick); W.horizon.update(W.near, c, W.sunFrom, night > .05 ? Math.max(0, night * 1.25 - .25) : 0, clamp(this.dim * 4, 0, 1), thick); u.uTint.value.copy(c.tint); u.uNight.value = Math.max(0, night * 1.25 - .25) * (1 - this.rain * .7); u.uFog.value.set(S.fog.near, S.fog.far); this.shoal.mesh.material.uniforms.uN.value = night; this.fx.drops.material.color.setRGB(lerp(1, .5, night), 1, 1);
    this.ray.rotation.y += dt * .55; this.ray.visible = this.pools.visible = this.fly.visible = night > .02; this.drops.visible = this.rain > .02; this.drops.material.uniforms.k.value = this.rain;
    this.rim.rotation.z += dt * .13; for (const m of this.cabins) { const r = m.userData.a + this.rim.rotation.z; m.position.set(Math.cos(r) * this.R, Math.sin(r) * this.R, 0); m.rotation.z = Math.sin(U.time.value * 1.3 + m.userData.a) * .06; }
    const P = U.player.value; if (this.rain > .3) for (let n = 0; n < 2; n++) if (Math.random() < dt * 22) { const x = P.x + rand(-9, 9), z = P.z + rand(-16, 4); if (surface(x, z) < level(x, z) - .05) this.fx.ripple(x, z, .5, .5); }
  }
}
