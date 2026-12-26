// The lamp, the six bronze mirrors, the moon lilies and the living roots. trace() is the puzzle; the rest shows it.
import * as THREE from 'three';
import { LIGHT } from './data/marsh.js';
import { SWAMP } from './data/swamp.js';
import { geometry, material } from './props.js';
import { rootsGeometry, petalGeometry, DISH } from './swampprops.js';
import { Lights } from './village.js';
import { posts } from './swamp.js';
import { shut } from './lake.js';
import { height, obstacles } from './terrain.js';
import { U, damp, angleTo, merge } from './util.js';

const DX = [1, 1, 0, -1, -1, -1, 0, 1], DZ = [0, 1, 1, 1, 0, -1, -1, -1], same = (a, u, v) => a[0] === u && a[1] === v;
export const spot = ([u, v]) => [-10 + 6 * u, 68 + 6 * v];
// Follow the light. turns: how each mirror stands, 0 to 7. Returns its path as nodes, the lilies it wakes, and whether it ends at the roots.
export function trace(turns) {
  let [u, v] = LIGHT.lamp, d = LIGHT.dir, far = -2; const path = [[u, v]], woke = [], met = [];
  for (let n = 0; n < 90; n++) {
    u += DX[d]; v += DZ[d]; far++; if (same(LIGHT.gate, u, v)) return { path: [...path, [u, v]], woke, met, gate: true };
    const l = LIGHT.lilies.findIndex(q => same(q, u, v)); if (l >= 0 && !woke.includes(l)) woke.push(l);
    const m = LIGHT.mirrors.findIndex(q => same(q, u, v)); if (m >= 0) { const e = (turns[m] - d + 16) % 8; if (e !== d) { path.push([u, v]); met.push(m); far = 0; if (e === (d + 4) % 8 || met.length > 12) return { path, woke, met, gate: false }; d = e; continue; } }
    if (far > 4 || u < -5 || u > 14 || v < -3 || v > 8) return { path: [...path, [u, v]], woke, met, gate: false, lost: true }; // it fades out
  }
  return { path, woke, met, gate: false };
}
for (const q of LIGHT.mirrors) posts.push([...spot(q), .9]); for (const q of LIGHT.lilies) posts.push([...spot(q), .7]);

export class Mirrors {
  constructor(world, sky) {
    const scene = this.root = new THREE.Group(); world.add(scene); const many = (name, L) => merge(L.map(q => { const [x, z] = spot(q); return geometry(name).clone().translate(x, 0, z); }));
    const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); scene.add(o); return o; }, mat = material('mill');
    this.dishes = LIGHT.mirrors.map(q => { const [x, z] = spot(q); obstacles.push({ x, z, r: .8, fixed: true }); return Object.assign(add(geometry('mirrorDish'), mat, x, 0, z), { x, z }); });
    // lilies: a pad and a stem, and petals that open one by one
    const petal = petalGeometry(), pm = this.petalMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x9fc8ff, emissiveIntensity: 0 }), P = this.petals = new THREE.InstancedMesh(petal, pm, LIGHT.lilies.length * 14); P.frustumCulled = false; scene.add(P);
    this.lilies = LIGHT.lilies.map(q => { const [x, z] = spot(q); return { x, z, open: 0, want: 0 }; });
    add(many('mirrorPost', LIGHT.mirrors), mat, 0, 0, 0); add(many('lilyPad', LIGHT.lilies), mat, 0, 0, 0);
    // the roots across the channel
    const [gx, gz] = SWAMP.gate.at; this.roots = [-1, 1].map(s => Object.assign(add(rootsGeometry(s), mat, gx, 0, gz + .6), { s })); this.gone = 0; this.shake = 0;
    // the beam: one round shaft for each stretch, brightest along its middle
    const shaft = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5); this.power = { value: 0 };
    this.beam = new THREE.InstancedMesh(shaft, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: U.time, k: this.power, n: sky.glow }, vertexShader: 'attribute vec2 ends; varying vec3 vN, vV, vP; varying float vA; void main(){ vec3 axis = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)); vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(instanceMatrix) * vec3(position.xy * 9., 0.)); vV = cameraPosition - p.xyz; vV -= axis * dot(vV, axis); vA = mix(ends.x, ends.y, position.z); gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: 'uniform float t, k, n; varying vec3 vN, vV, vP; varying float vA; void main(){ float f = abs(dot(normalize(vN), normalize(vV))), core = smoothstep(.72, .98, f), dust = .82 + .18 * sin(vP.x * 1.7 + vP.z * 1.3 - t * 2.4) * sin(vP.x * .6 - vP.z * .8 + t); float a = (pow(f, 3.) * .34 + core * .5) * vA * k * dust; gl_FragColor = vec4(mix(vec3(1., .78, .36), vec3(1., .96, .8), core) * a * 1.15, a * mix(.75, .2, n)); }' }), 14); this.beam.count = 0; this.beam.frustumCulled = false; this.beam.renderOrder = 6; this.ends = new THREE.InstancedBufferAttribute(new Float32Array(28), 2); shaft.setAttribute('ends', this.ends); scene.add(this.beam);
    const [lx, lz] = spot(LIGHT.lamp); this.lights = new Lights(scene, [[lx + 1.9, DISH, lz, 5, 0xffd27a], ...this.lilies.map(l => [l.x, 1.75, l.z, 3.6, 0x9fd0ff]), ...this.dishes.map(d => [d.x, DISH, d.z, 2.6, 0xffd890])], sky.scale); this.O = new THREE.Object3D(); this.set(LIGHT.start, false, true);
  }
  // turns: how the mirrors stand. lit: is the lamp burning? now: no swinging into place.
  set(turns, lit, now) {
    this.turns = [...turns]; this.lit = lit; const T = this.now = lit ? trace(turns) : { path: [], woke: [], met: [], gate: false }; this.dishes.forEach((d, i) => { d.want = -turns[i] * Math.PI / 8; if (now) d.rotation.y = d.want; });
    let n = 0; const O = this.O; for (let i = 1; i < T.path.length; i++) { const [ax, az] = spot(T.path[i - 1]), [bx, bz] = spot(T.path[i]), first = i === 1 ? 1.7 : 0, l = Math.hypot(bx - ax, bz - az) - first, last = i === T.path.length - 1 && (T.lost || T.gate && !shut.roots); O.position.set(ax - first, DISH, az); O.rotation.set(0, Math.atan2(bx - ax, bz - az), 0); O.scale.set(.42, .42, l); O.updateMatrix(); this.beam.setMatrixAt(n, O.matrix); this.ends.setXY(n, 1, last ? 0 : 1); n++; } this.beam.count = n; this.beam.instanceMatrix.needsUpdate = this.ends.needsUpdate = true;
    this.lights.set(0, lit ? 1 : 0); this.lilies.forEach((l, i) => { l.want = T.woke.includes(i) ? 1 : 0; if (now) l.open = l.want; this.lights.set(1 + i, l.want); }); this.dishes.forEach((d, i) => this.lights.set(4 + i, T.met.includes(i) ? .8 : 0)); if (now) this.gone = shut.roots ? 0 : 1; this.moved = true; return T;
  }
  get solved() { return this.now.gate && this.now.woke.length === LIGHT.lilies.length; }
  update(dt) {
    const t = U.time.value, O = this.O; this.power.value = damp(this.power.value, this.lit ? 1 : 0, 2, dt); this.lights.update(dt); this.beam.visible = this.power.value > .01; this.shake = Math.max(0, this.shake - dt);
    for (const d of this.dishes) d.rotation.y += angleTo(d.rotation.y, d.want) * (1 - Math.exp(-9 * dt));
    let live = this.moved; for (const l of this.lilies) { if (Math.abs(l.open - l.want) > .002) live = true; l.open = damp(l.open, l.want, 1.5, dt); }
    if (live) { this.moved = false; let n = 0; for (const l of this.lilies) for (let i = 0; i < 14; i++) { const inner = i > 7, a = i * (inner ? 1.047 : .785) + (inner ? .3 : 0), k = l.open; O.position.set(l.x, 1.52 + (inner ? .05 : 0), l.z); O.rotation.set(-1.45 + (inner ? .75 : 1.25) * k, a, 0, 'YXZ'); O.scale.setScalar((inner ? .85 : 1.05) * (.8 + .35 * k)); O.updateMatrix(); this.petals.setMatrixAt(n++, O.matrix); } this.petals.instanceMatrix.needsUpdate = true; O.rotation.order = 'XYZ'; }
    this.petalMat.emissiveIntensity = .28 * Math.max(...this.lilies.map(l => l.open));
    this.gone = damp(this.gone, shut.roots ? 0 : 1, .7, dt); const g = this.gone; for (const r of this.roots) { r.position.x = SWAMP.gate.at[0] + r.s * g * 3.6; r.position.y = -g * 1.9; r.rotation.z = -r.s * g * .55 + Math.sin(t * 30) * .012 * Math.min(1, this.shake) + Math.sin(t * .8 + r.s) * .006; }
  }
}
