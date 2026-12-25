// Gulls and crabs: company for wandering. Gulls circling over the water mean bluefish.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { surface, canStand } from './terrain.js';
import { ball, cone, cyl, merge, rand, pick, damp, angleTo, clamp, U } from './util.js';

function gullGeometry() {
  const wing = s => { const v = [0, .02, -.16, s * .5, .05, -.2, s * .48, .05, .1, 0, .02, -.16, s * .48, .05, .1, 0, .02, .16, s * .5, .05, -.2, s * 1.05, .02, .16, s * .48, .05, .1]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([...Array(9)].flatMap(() => [0, 1, 0]), 3)); const a = new THREE.Color(0xaebfc9), b = new THREE.Color(0x46525c); g.setAttribute('color', new THREE.Float32BufferAttribute([a, a, a, a, a, a, a, b, a].flatMap(c => [c.r, c.g, c.b]), 3)); return g; };
  const parts = [ball(.17, 0xffffff, { scale: [.85, .85, 1.75], shade: .15 }), ball(.12, 0xffffff, { at: [0, .13, -.28], shade: 0 }), cone(.035, .15, 0xf5a62e, { at: [0, .12, -.44], rot: [-1.57, 0, 0], shade: 0 }, 6), ball(.02, 0x222222, { at: [.08, .17, -.35] }, 5), ball(.02, 0x222222, { at: [-.08, .17, -.35] }, 5), cone(.1, .22, 0xffffff, { at: [0, .02, .36], rot: [1.57, 0, 0], scale: [1, 1, .4], shade: 0 }, 5)];
  const body = merge(parts), g = merge([body, wing(1), wing(-1)]), n = body.attributes.position.count, w = new Float32Array(g.attributes.position.count);
  for (let i = n; i < w.length; i++) w[i] = g.attributes.position.getX(i); g.setAttribute('wing', new THREE.BufferAttribute(w, 1)); return g;
}
export class Critters {
  constructor(scene, fx, audio) {
    this.fx = fx; this.audio = audio; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.P = new THREE.Vector3(); this.S = new THREE.Vector3();
    const school = SHORE.waters.find(w => w.birds); this.school = school;
    this.gulls = [...SHORE.gullSpots.map(([x, z]) => ({ mode: 'sit', x, z, y: surface(x, z), a: rand(6.28), flap: 0, open: 0, wait: rand(2, 8) })), ...Array.from({ length: 6 }, (_, i) => ({ mode: 'circle', k: i * 1.57 + rand(.4), r: rand(1.6, 3.6), x: 0, y: 5, z: 0, a: 0, flap: 0, open: 1, dive: rand(4, 14) }))];
    const g = gullGeometry(); this.flap = new THREE.InstancedBufferAttribute(new Float32Array(this.gulls.length * 2), 2); g.setAttribute('aFlap', this.flap);
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = s => { s.vertexShader = 'attribute float wing; attribute vec2 aFlap;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n if (wing != 0.) { transformed.x *= mix(.16, 1., aFlap.y); transformed.y += abs(wing) * aFlap.x * aFlap.y + (1. - aFlap.y) * .09; transformed.z += (1. - aFlap.y) * abs(wing) * .3; }'); };
    this.birds = new THREE.InstancedMesh(g, m, this.gulls.length); this.birds.frustumCulled = false; scene.add(this.birds);
    this.crabs = SHORE.crabs.filter(([x, z]) => surface(x, z) > 0).map(([x, z]) => ({ x, z, hx: x, hz: z, a: rand(6.28), up: 1, dir: 1, wait: rand(3), hide: 0 }));
    const RED = 0xe4603f, cg = merge([ball(.17, RED, { at: [0, .12, 0], scale: [1.3, .65, 1] }), ...[-1, 1].flatMap(s => [ball(.075, 0xf08a5c, { at: [s * .24, .13, .17], scale: [1, .8, 1.3] }, 7), cyl(.012, .012, .1, RED, { at: [s * .07, .24, .1] }, 4), ball(.03, 0x2a2020, { at: [s * .07, .3, .1], shade: 0 }, 6), ...[-1, 0, 1].map(k => cyl(.016, .012, .2, RED, { at: [s * .25, .07, k * .09 - .03], rot: [0, 0, s * .95] }, 4))])]);
    this.crabMesh = new THREE.InstancedMesh(cg, new THREE.MeshLambertMaterial({ vertexColors: true }), this.crabs.length); this.crabMesh.frustumCulled = false; this.crabMesh.castShadow = true; scene.add(this.crabMesh);
  }
  update(dt) {
    const p = U.player.value, t = U.time.value;
    this.gulls.forEach((g, i) => {
      let bank = 0;
      if (g.mode === 'sit') {
        g.open = damp(g.open, 0, 8, dt); if ((g.wait -= dt) < 0) { g.wait = rand(2, 7); g.a += rand(-1.4, 1.4); }
        if (Math.hypot(g.x - p.x, g.z - p.z) < 2.6) { const free = SHORE.gullSpots.filter(([x, z]) => Math.hypot(x - p.x, z - p.z) > 9 && !this.gulls.some(o => (o.to?.[0] ?? o.x) === x)); g.to = pick(free.length ? free : [[g.x, g.z - 14]]); g.mode = 'fly'; g.t = 0; g.from = [g.x, g.y, g.z]; g.len = Math.hypot(g.to[0] - g.x, g.to[1] - g.z) / 6 + 1; g.a = Math.atan2(-(g.to[0] - g.x), -(g.to[1] - g.z)); this.audio.gull(1); }
      } else if (g.mode === 'fly') {
        g.t += dt / g.len; const k = Math.min(1, g.t), e = k * k * (3 - 2 * k), y1 = surface(...g.to); g.open = damp(g.open, 1, 12, dt); g.flap = Math.sin(t * (k < .4 || k > .85 ? 19 : 9)) * .75;
        g.x = g.from[0] + (g.to[0] - g.from[0]) * e; g.z = g.from[2] + (g.to[1] - g.from[2]) * e; g.y = g.from[1] + (y1 - g.from[1]) * e + Math.sin(k * 3.1416) ** .8 * 4.5; if (k >= 1) { g.mode = 'sit'; g.wait = 2; g.to = null; }
      } else {
        g.k += dt * .62; const to = this.flock ? [this.flock.x, this.flock.z] : this.school.at, w = this.mid ??= [...this.school.at]; if (i === this.gulls.length - 1) for (const q of [0, 1]) w[q] = damp(w[q], to[q], .55, dt); if (this.flock) g.dive = Math.min(g.dive, 3); let y = 4.3 + Math.sin(t * .7 + i) * .6; g.dive -= dt;
        if (g.dive < 0) { const d = -g.dive; y = d < .7 ? y - (y - .15) * (d / .7) : .15 + (y - .15) * Math.min(1, (d - .7) / 1.2); if (d >= .7 && !g.hit) { g.hit = 1; this.fx.splash(g.x, g.z, .5); } if (d > 1.9) { g.dive = rand(7, 16); g.hit = 0; } }
        const nx = w[0] + Math.cos(g.k) * g.r, nz = w[1] + Math.sin(g.k) * g.r; g.a = Math.atan2(-(nx - g.x), -(nz - g.z)); g.x = nx; g.z = nz; g.y = y; bank = .3; g.flap = Math.sin(t * 7 + i * 2) * .5 * (Math.sin(t * .8 + i) > -.2 ? 1 : .15) + .12;
      }
      this.M.compose(this.P.set(g.x, g.y + .17, g.z), this.Q.setFromEuler(this.E.set(0, g.a, bank)), this.S.setScalar(1.15)); this.birds.setMatrixAt(i, this.M); this.flap.setXY(i, g.flap, g.open);
    });
    this.birds.instanceMatrix.needsUpdate = this.flap.needsUpdate = true;
    this.crabs.forEach((c, i) => {
      const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); let v = 0;
      if (c.hide > 0) { c.hide = d < 3.5 ? 2 : c.hide - dt; c.up = damp(c.up, 0, 9, dt); if (c.hide <= 0) { c.x = c.hx; c.z = c.hz; } }
      else { c.up = damp(c.up, 1, 6, dt); if (d < 2.6) { v = 3.4; c.a += clamp(angleTo(c.a, Math.atan2(dx, dz) + Math.PI / 2), -9 * dt, 9 * dt); c.dir = -1; if (d < .85) c.hide = 2; } else if ((c.wait -= dt) < 0) { v = .7; if (c.wait < -1) { c.wait = rand(1, 4); c.a += rand(-1, 1); c.dir = Math.random() < .5 ? 1 : -1; } } }
      if (v) { const nx = c.x + Math.cos(c.a) * c.dir * v * dt, nz = c.z - Math.sin(c.a) * c.dir * v * dt; if (surface(nx, nz) > .03 && canStand(nx, nz, surface(c.x, c.z)) && Math.hypot(nx - c.hx, nz - c.hz) < 5) { c.x = nx; c.z = nz; } else { c.dir *= -1; if (v > 1) c.hide = 2; } }
      this.M.compose(this.P.set(c.x, surface(c.x, c.z) - (1 - c.up) * .25 + (v ? Math.abs(Math.sin(t * 22)) * .04 : 0), c.z), this.Q.setFromEuler(this.E.set(0, c.a, 0)), this.S.setScalar(.2 + c.up)); this.crabMesh.setMatrixAt(i, this.M);
    });
    this.crabMesh.instanceMatrix.needsUpdate = true;
  }
}
