// Everything on the volcanic island that isn't ground or stone chimes: the people outdoors, smoke and steam, lights, lost floats, and what the Kettle keeps.
import * as THREE from 'three';
import { EMBER } from './data/ember.js';
import { FOLK, FLOATS } from './data/song.js';
import { Lights } from './village.js';
import { Person } from './people.js';
import { geometry, material } from './props.js';
import { surface, height, obstacles } from './terrain.js';
import { U, ball, box, cyl, merge, tint, rand } from './util.js';
const F = { shade: 0 }, V = EMBER.volcano, K = EMBER.pool, LIP = V.top * (1 - V.lip / V.r) ** 1.55;
export const CHEST = [K[0], K[1] - 6.3];

export class Emberlife {
  constructor(world, fx, audio, scale) {
    const scene = this.root = new THREE.Group(); world.add(scene); Object.assign(this, { fx, audio }); const mat = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.people = {}; for (const [id, p] of Object.entries(FOLK)) if (!p.room) { const [x, z] = p.at, q = new Person(p.look).put(x, surface(x, z), z, p.turn); scene.add(q.root); obstacles.push({ x, z, r: .55, fixed: true }); this.people[id] = Object.assign(q, { id, x, z, name: p.name }); }
    const put = (geo, x, y, z, turn = 0, m = mat) => { const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true; q.position.set(x, y, z); q.rotation.y = turn; scene.add(q); return q; };
    { const [x, z] = EMBER.glass; put(geometry('emberGlass'), x, surface(x, z) - .05, z, .3, material('emberGlass')); obstacles.push({ x, z, r: .9, fixed: true }); }
    // a stone box on the far side of the Kettle
    { const [x, z] = CHEST, y = surface(x, z); put(merge([box(1.1, .55, .7, 0x57525a, { at: [0, .27, 0] }), box(1.2, .16, .8, 0x6d6770, { at: [0, .6, 0], ...F }), box(.24, .24, .06, 0xd9603a, { at: [0, .36, .36], ...F })]), x, y, z); this.lid = null; obstacles.push({ x, z, r: .6, fixed: true }); }
    this.floats = FLOATS.map((f, i) => { const m = put(merge([ball(.34, f.color, { shade: .3 }, 16), ...[0, 1.05, 2.1].map(a => tint(new THREE.TorusGeometry(.35, .02, 4, 18), 0xcdb98c, { rot: [0, a, 0], ...F })), tint(new THREE.TorusGeometry(.35, .02, 4, 18), 0xcdb98c, { rot: [1.57, 0, 0], ...F }), ball(.05, 0xffffff, { at: [-.13, .16, .26], ...F }, 6), cyl(.05, .07, .08, 0xcdb98c, { at: [0, .35, 0], ...F }, 8)]), f.at[0], 0, f.at[1]); return { ...f, m, i, y: Math.max(.08, surface(...f.at) + .3) }; });
    this.smoke(world, scale);
    const down = EMBER.lava.path, glow = [[V.at[0], LIP + 1.2, V.at[1], 30, 0xff5a20], [V.at[0] + 1, LIP + 4, V.at[1], 22, 0xb8401c]]; for (let i = 1; i < down.length; i++) for (const t of [.2, .7]) { const x = down[i - 1][0] + (down[i][0] - down[i - 1][0]) * t, z = down[i - 1][1] + (down[i][1] - down[i - 1][1]) * t; glow.push([x, Math.max(.4, height(x, z)) + 1, z, 9, 0xff6a28]); }
    const cool = Array.from({ length: 7 }, (_, i) => [K[0] + Math.cos(i * 2.4) * (1 + i * .55), .25, K[1] + Math.sin(i * 2.4) * (1 + i * .55), 2.6, i % 2 ? 0x4fd0d8 : 0x7f9cff]); this.hot = glow.length; this.lights = new Lights(world, [...glow, ...cool, [EMBER.glass[0], 1, EMBER.glass[1], 2.6, 0xff7a3a]], scale);
  }
  // Soft puffs: a tall plume from the crater, steam where the lava meets the sea, and a breath of it over the Kettle.
  smoke(world, scale) {
    const end = EMBER.lava.path.at(-1), S = [], P = [], seed = [], n = (count, x, y, z, w, rise, size, speed, dark) => { for (let i = 0; i < count; i++) { P.push(x + rand(-w, w), y, z + rand(-w, w)); S.push(rise, size, speed, dark); seed.push(Math.random(), Math.random()); } };
    n(34, V.at[0], LIP - 1, V.at[1], 2, 34, 9, .035, 1); n(16, end[0] - 1.4, .3, end[1] - .6, 1.7, 6, 2.6, .16, 0); n(7, K[0], .2, K[1], 3.4, 2.2, 2.2, .1, 0); for (const v of EMBER.vents) n(3, v.at[0], surface(...v.at) + .7, v.at[1], .5, 1.5, .8, .22, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(S, 4)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 2));
    this.puffs = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time, s: scale, uC: { value: new THREE.Color(0xd8d4d0) }, uH: { value: new THREE.Color() }, uGlow: { value: 0 } },
      vertexShader: `attribute vec4 kind; attribute vec2 seed; uniform float t, s, uGlow; varying float a, d, g; varying float r; void main(){ float k = fract(seed.x + t * kind.z), e = pow(k, .8); vec3 p = position; p.y += e * kind.x; p.x += (e * e * .55 + sin(t * .4 + seed.y * 20.) * .05 * k) * kind.x * (.8 + .4 * seed.y); p.z += (seed.y - .5) * kind.x * .25 * k;
        a = smoothstep(0., .12, k) * (1. - k) * (kind.w > .5 ? .5 : .34); d = kind.w * (1. - k * .7); g = kind.w * uGlow * smoothstep(.3, 0., k); r = seed.y * 6.28; vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(kind.y * (.45 + e * 1.1) * s / -m.z, 400.); }`,
      fragmentShader: `uniform vec3 uC, uH; varying float a, d, g, r; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float l = length(q), w = l + .16 * sin(atan(q.y, q.x) * 5. + r) + .09 * sin(atan(q.y, q.x) * 9. - r * 2.); float k = a * smoothstep(1., .25, w) * step(l, 1.); if (k < .008) discard; vec3 c = mix(uC, uC * vec3(.55, .52, .53), d * .75) * (1. + (-q.y) * .12); c = mix(c, vec3(1., .42, .14), g * .8); gl_FragColor = vec4(c, k);
        #include <colorspace_fragment>
      }` })); this.puffs.frustumCulled = false; this.puffs.renderOrder = 3; world.add(this.puffs);
  }
  // left: ids of the floats still adrift
  update(dt, P, night, tone, floats) {
    const t = U.time.value, d = Math.hypot(P.x - 130, P.z + 90), near = d < 74; this.root.visible = near; const u = this.puffs.material.uniforms; this.puffs.visible = d < 330; u.uGlow.value = night; u.uC.value.set(0xd8d4d0).multiply(tone);
    for (let i = 0; i < this.lights.want.length; i++) this.lights.set(i, i < this.hot ? .12 + night * .75 : i < this.lights.want.length - 1 ? night : .35); this.lights.update(dt);
    if (!near) return; for (const p of Object.values(this.people)) if (p.root.visible = Math.hypot(P.x - p.x, P.z - p.z) < 60) p.update(dt, P);
    for (const f of this.floats) if (f.m.visible = !floats.includes(f.id)) { f.m.position.y = f.y + Math.sin(t * 1.5 + f.i * 2) * .06; f.m.rotation.set(Math.sin(t * .9 + f.i) * .25, t * .2 + f.i, Math.sin(t * 1.1 + f.i * 3) * .25); if (f.i !== 1 && Math.random() < dt * .3) this.fx.ripple(f.at[0], f.at[1], 1.2, .5); }
  }
}
