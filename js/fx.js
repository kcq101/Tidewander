// Ripples, footprints, tap marks, splashes and sparkles. Everything is pooled: nothing is created mid-play.
import * as THREE from 'three';
import { rand } from './util.js';
const N = 90, D = 220;

export class Fx {
  constructor(scene) {
    this.level = () => 0; // the height of the water, set by main.js
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4).fill(1), 4); g.setAttribute('aA', this.a); g.setAttribute('aB', this.b); g.instanceCount = N;
    // aA: x, y, z, size    aB: age 0..1, kind (0 ripple, 1 footprint, 2 tap mark), angle, strength
    this.marks = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 aA, aB; varying vec2 vU; varying vec3 vB; void main(){ vU = uv * 2. - 1.; vB = vec3(aB.x, aB.y, aB.w); float s = aA.w * (aB.y < .5 ? .15 + .85 * sqrt(aB.x) : aB.y > 1.5 ? 1. - .35 * aB.x : 1.); if (aB.x >= 1.) s = 0.;
        float c = cos(aB.z), n = sin(aB.z); vec2 p = position.xz * s; gl_Position = projectionMatrix * viewMatrix * vec4(aA.x + p.x * c + p.y * n, aA.y, aA.z - p.x * n + p.y * c, 1.); }`,
      fragmentShader: `varying vec2 vU; varying vec3 vB; void main(){ float r = length(vU), a; vec3 c = vec3(1., .985, .93);
        if (vB.y < .5) { a = smoothstep(.72, .86, r) * smoothstep(1., .9, r) + .55 * smoothstep(.36, .46, r) * smoothstep(.58, .5, r); a *= (1. - vB.x) * vB.z; }
        else if (vB.y < 1.5) { vec2 e = vU * vec2(2.1, 1.25); a = smoothstep(1., .75, length(e)) * .3 * smoothstep(1., .6, vB.x); c = vec3(.42, .27, .13); }
        else { a = smoothstep(.6, .72, r) * smoothstep(1., .9, r) * (1. - vB.x); }
        if (a < .01) discard; gl_FragColor = vec4(c, a); }` }));
    this.marks.frustumCulled = false; this.marks.renderOrder = 3; scene.add(this.marks); this.life = new Float32Array(N).fill(1); this.at = 0;

    this.drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial(), D); this.drops.frustumCulled = false; this.drops.renderOrder = 4;
    this.p = Array.from({ length: D }, () => ({ t: 1, l: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0 })); this.pi = 0; this.M = new THREE.Matrix4(); this.c = new THREE.Color();
    for (let i = 0; i < D; i++) { this.drops.setMatrixAt(i, this.M.makeScale(0, 0, 0)); this.drops.setColorAt(i, this.c.set(0xffffff)); } scene.add(this.drops);
  }
  mark(x, y, z, size, kind, life, angle = 0, strength = 1) { const i = this.at = (this.at + 1) % N; this.a.setXYZW(i, x, y, z, size); this.b.setXYZW(i, 0, kind, angle, strength); this.life[i] = life; this.a.needsUpdate = true; }
  ripple(x, z, size = 1.4, strength = .8) { this.mark(x, this.level(x, z) + .12, z, size, 0, 1.1 + size * .35, 0, strength); }
  drop(x, y, z, vx, vy, vz, size, color, life = .8, g = 13) { const p = this.p[this.pi]; this.drops.setColorAt(this.pi, this.c.set(color)); this.drops.instanceColor.needsUpdate = true; Object.assign(p, { x, y, z, vx, vy, vz, s: size, l: life, t: 0, g }); this.pi = (this.pi + 1) % D; }
  splash(x, z, k = 1) {
    const y = this.level(x, z) + .1; this.ripple(x, z, 1.6 + k * 1.5, 1); this.ripple(x, z, .9 + k, .8);
    for (let i = 0; i < 6 + k * 13; i++) { const a = rand(6.28), v = rand(.6, 2.2) * (.6 + k * .4); this.drop(x, y, z, Math.cos(a) * v, rand(2.5, 5) * (.55 + k * .4), Math.sin(a) * v, rand(.05, .11) * (.75 + k * .3), Math.random() < .6 ? 0xffffff : 0xbdeee6, rand(.6, 1)); }
  }
  sparkle(x, y, z, n = 26, colors = [0xffe28a, 0xffffff, 0xff9d7a, 0x8fe3d2], v = 4) { for (let i = 0; i < n; i++) { const a = rand(6.28), s = rand(.5, 1) * v; this.drop(x, y, z, Math.cos(a) * s, rand(-.2, 1) * v, Math.sin(a) * s * .5, rand(.05, .1), colors[i % colors.length], rand(.8, 1.5), 4.5); } }
  puff(x, y, z) { for (let i = 0; i < 3; i++) this.drop(x + rand(-.1, .1), y + .05, z, rand(-.6, .6), rand(.5, 1.2), rand(-.6, .6), rand(.03, .06), 0xf6e2b6, .45, 5); }
  update(dt) {
    for (let i = 0; i < N; i++) { const t = this.b.getX(i); if (t < 1) this.b.setX(i, Math.min(1, t + dt / this.life[i])); } this.b.needsUpdate = true;
    for (let i = 0; i < D; i++) { const p = this.p[i]; if (p.t >= 1) continue; p.t += dt / p.l; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.t >= 1 ? 0 : p.s * Math.min(1, (1 - p.t) * 2.2); this.M.makeScale(s, s, s).setPosition(p.x, p.y, p.z); this.drops.setMatrixAt(i, this.M); }
    this.drops.instanceMatrix.needsUpdate = true;
  }
}
