// Everything at the lake that isn't ground: its water, mist, beacons, the mill's sails, the sealed door and the villagers outdoors.
import * as THREE from 'three';
import { LAKE } from './data/lake.js';
import { PEOPLE } from './data/village.js';
import { RIVER } from './data/river.js';
import './villageprops.js';
import { sailsGeometry } from './villageprops.js';
import { geometry, material } from './props.js';
import { lakeWater, mistBank, tarnFall } from './lakewater.js';
import { LEVEL, shut } from './lake.js';
import { surface, height, level, obstacles, platformAt } from './terrain.js';
import { Person } from './people.js';
import { RINGS } from './data/tale.js';
import { U, damp, rand, tint, ball, box, merge } from './util.js';

const FLAME = 0xffb45a;
// Soft lights that don't wait for dusk: [x, y, z, size, color]. Each can be turned up or down.
export class Lights {
  constructor(parent, list, scale) {
    const n = list.length, g = this.g = new THREE.BufferGeometry(), c = new THREE.Color(); this.k = new THREE.Float32BufferAttribute(new Float32Array(n), 1); this.want = new Float32Array(n);
    g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(l => l.slice(0, 3)), 3)); g.setAttribute('size', new THREE.Float32BufferAttribute(list.map(l => l[3]), 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap(l => c.set(l[4]).toArray()), 3)); g.setAttribute('on', this.k);
    const m = this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { s: scale, t: U.time }, vertexShader: 'attribute float size, on; attribute vec3 color; uniform float s, t; varying vec3 c; void main(){ c = color * on * (.92 + .08 * sin(t * 9. + position.x * 7.) * sin(t * 5.3 + position.z)); vec4 m = modelViewMatrix * vec4(position, 1.); m.z += .5; gl_Position = projectionMatrix * m; gl_PointSize = on > .01 ? size * s / -m.z : 0.; }', fragmentShader: 'varying vec3 c; void main(){ float r = length(gl_PointCoord * 2. - 1.); float a = pow(max(0., 1. - r), 2.4) * .7 + smoothstep(.17, .05, r); gl_FragColor = vec4(c * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 7; parent.add(m);
  }
  set(i, on) { this.want[i] = on; }
  update(dt) { for (let i = 0; i < this.want.length; i++) { const v = this.k.array[i]; if (v !== this.want[i]) { this.k.array[i] = Math.abs(v - this.want[i]) < .01 ? this.want[i] : damp(v, this.want[i], 3, dt); this.k.needsUpdate = true; } } }
}
export class Village {
  constructor(scene, world, sky) {
    this.scene = scene; const sea = world.water.material.uniforms, add = (name, x, y, z, turn = 0, parent = scene) => { const m = new THREE.Mesh(geometry(name), material(name)); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.rotation.y = turn; parent.add(m); return m; };
    scene.add(lakeWater(sea), this.mist = mistBank(sea), tarnFall(sea)); this.beam = 0;
    const many = (name, L) => { const m = new THREE.InstancedMesh(geometry(name), material(name), L.length), O = new THREE.Object3D(); L.forEach(([x, y, z, s, a], i) => { O.position.set(x, y, z); O.rotation.set(0, a, 0); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); };
    many('boulder', LAKE.rocks.slice(1).map(([x, z, r], i) => [x, LEVEL - .1, z, r * 1.3, i * 2.1])); many('deadTree', LAKE.dead.map(([x, z], i) => [x, LEVEL - .3, z, .8 + (i * .37) % .5, i * 1.7]));
    const M = LAKE.props.find(p => p.prop === 'mill'); this.sails = new THREE.Mesh(sailsGeometry(), material('mill')); this.sails.castShadow = true; const hub = new THREE.Group(); hub.position.set(M.at[0], surface(...M.at), M.at[1]); hub.rotation.y = M.turn; this.sails.position.set(0, 5.1, 2.75); hub.add(this.sails); scene.add(hub);
    this.beacons = LAKE.beacons.map((b, i) => { const [x, z] = b.at, y = surface(x, z) - .1, turn = Math.atan2(-108 - x, 70 - z); add('beacon_' + b.id, x, y, z, turn); obstacles.push({ x, z, r: 1.1, fixed: true }); const c = Math.cos(turn), s = Math.sin(turn); return { ...b, i, x, z, fire: [x + .62 * c - .3 * s, y + 3.65, z - .62 * s - .3 * c] }; });
    const [dx, dz] = LAKE.door.at; this.door = add('stoneDoor', dx, LEVEL + 1, dz); this.doorY = this.door.position.y; add('doorPosts', dx, LEVEL - .4, dz);
    const [cx, cz] = LAKE.tarn;
    this.lights = new Lights(scene, [...this.beacons.map(b => [...b.fire, 4.6, FLAME]), ...[[cx - 7, cz - 3], [cx + 7.4, cz + 1], [cx - 6, cz + 5], [cx + 4.5, cz - 5.5], [cx + 1, cz + 6], [cx - 1.5, cz - 1]].map(([x, z], i) => [x, LEVEL + .35, z, 3.4, i % 2 ? 0x5fd8d0 : 0x8fb6ff])], sky.scale);
    this.people = {}; for (const [id, p] of Object.entries(PEOPLE)) if (!p.room) { const [x, z] = p.at, q = new Person(p.look).put(x, surface(x, z), z, p.turn); scene.add(q.root); obstacles.push({ x, z, r: .55, fixed: true }); this.people[id] = Object.assign(q, { id, x, z, name: p.name }); }
    // the round window in the chapel: three rings, a bead in each. The stone door is locked with the same pattern.
    const C = LAKE.props.find(p => p.prop === 'chapel').at, cy = surface(...C); { const L = []; [[1.3, 0x8b877e, 0x7fd0e4], [.88, 0x77736c, 0xffc560], [.47, 0xa09c92, 0xff6f4a]].forEach(([r, c, b], i) => { const a = RINGS.want[i] * Math.PI / 4; L.push(tint(new THREE.TorusGeometry(r, .075, 6, 32), c, { shade: 0 }), ball(.15, b, { at: [Math.sin(a) * r, Math.cos(a) * r, 0], shade: 0 }, 12)); }); for (let i = 0; i < 4; i++) L.push(box(.05, 2.9, .05, 0x55524d, { rot: [0, 0, i * Math.PI / 4], shade: 0 })); const m = new THREE.Mesh(merge(L), material('mill')); m.castShadow = true; m.position.set(C[0], cy + 2.95, C[1] - 3); scene.add(m); }
    for (const [x, z, r] of [...[-3, -2, -1, 0, 1, 2, 3].map(x => [x, -3, .5]), ...[-2, -.9, .2, 1.3, 2.3].flatMap(z => [[-3, z, .45], [3, z, .45]]), [3.7, -3.9, 1.3]]) obstacles.push({ x: C[0] + x, z: C[1] + z, r, fixed: true });
    this.box = add('strongbox', 0, -20, 0); this.box.visible = false;
  }
  light(ids) { this.beacons.forEach((b, i) => this.lights.set(i, ids.includes(b.id) ? 1 : 0)); }
  update(dt, P, tide) {
    const far = Math.hypot(P.x + 110, P.z - 50) > 190; this.sails.rotation.z -= dt * .45; if (far) return;
    for (let i = 4; i < 10; i++) this.lights.set(i, shut.door ? 0 : .8 + .2 * Math.sin(U.time.value * .8 + i)); this.lights.update(dt);
    const k = this.mist.material.uniforms.k; k.value = damp(k.value, shut.mist ? 1 : 0, .7, dt); this.mist.visible = k.value > .01;
    this.door.position.y = damp(this.door.position.y, this.doorY - (shut.door ? 0 : 5.2), .8, dt);
    for (const p of Object.values(this.people)) if (p.root.visible = Math.hypot(P.x - p.x, P.z - p.z) < 60) p.update(dt, P);
  }
}
