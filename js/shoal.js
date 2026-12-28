// The fish you can see: shadows under the surface that roam, notice a bobber and come to look.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { FISH } from './data/fish.js';
import { castable, depth, level } from './terrain.js';
import { waters as river, lie, flowAt } from './river.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { fishLength } from './fishmodel.js';
import { U, rand, pickWeighted, angleTo, clamp, damp, paintTexture } from './util.js';

const MAX = 64, ROWS = 10;
function shadowAtlas() { // soft top-down silhouettes, nose at the left
  return paintTexture([128, ROWS * 64], (c, W) => {
    c.clearRect(0, 0, W, ROWS * 64); const e = (x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
    const draw = (row, f) => { for (let k = 5; k >= 0; k--) { c.fillStyle = c.strokeStyle = `rgba(255,255,255,${k ? .13 : .8})`; c.lineWidth = k * 2.4; c.save(); c.translate(0, row * 64 + 32); f((x, y, a, b, r) => { e(x, y, a, b, r); if (k) c.stroke(); }); c.restore(); } };
    draw(0, e => { e(50, 0, 36, 8.5); e(34, 0, 20, 9); e(100, 0, 14, 3); e(46, 12, 9, 3, .6); e(46, -12, 9, 3, -.6); });
    draw(1, e => { e(50, 0, 36, 20); e(46, 0, 26, 22); e(98, 0, 14, 8); });
    draw(2, e => { e(52, 0, 40, 7); e(104, 6, 13, 3, .5); e(104, -6, 13, 3, -.5); e(44, 9, 9, 2.5, .6); e(44, -9, 9, 2.5, -.6); });
    draw(3, e => { e(46, 0, 32, 11.5); e(92, 0, 16, 5); e(42, 15, 12, 5, .7); e(42, -15, 12, 5, -.7); });
    draw(4, e => { e(46, 0, 25, 15); e(34, 0, 17, 13); e(88, 0, 18, 4.5); e(44, 18, 7, 4, .8); e(44, -18, 7, 4, -.8); });
    draw(5, e => { e(50, 0, 38, 7.5); e(32, 0, 18, 7); e(100, 0, 13, 4); e(42, 11, 9, 3, .7); e(42, -11, 9, 3, -.7); });
    draw(6, e => { e(48, 0, 34, 13); e(94, 0, 15, 5.5); e(42, 15, 11, 5, .8); e(42, -15, 11, 5, -.8); });
    draw(7, e => { e(32, 0, 22, 17); e(60, 0, 32, 9); e(98, 0, 12, 4); e(40, 20, 12, 7, .9); e(40, -20, 12, 7, -.9); });
    draw(8, e => { e(48, 0, 36, 11.5); e(86, 0, 18, 3); e(108, 9, 13, 3, .9); e(108, -9, 13, 3, -.9); e(44, 14, 14, 3, .7); e(44, -14, 14, 3, -.7); });
    draw(9, e => { e(28, 0, 18, 9.5); e(56, 0, 40, 7); e(107, 9, 14, 3, .8); e(107, -9, 14, 3, -.8); e(36, 12, 11, 3, .7); e(36, -12, 11, 3, -.7); });
  }, false);
}
export class Shoal {
  constructor(scene, fx) {
    this.fx = fx; this.list = []; this.respawn = [];
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, .5, 1, 1).rotateX(-Math.PI / 2); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute('aA', this.a); g.setAttribute('aB', this.b);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uN: { value: 0 }, uT: { value: shadowAtlas() } },
      vertexShader: `attribute vec4 aA, aB; varying vec2 vU; varying vec3 vB; void main(){ vU = uv; vB = vec3(aB.y, aB.z, aB.w); float c = cos(aA.z), s = sin(aA.z); vec2 p = position.xz * aA.w; p.y *= 1.15;
        vec3 w = vec3(aA.x + p.x * c + p.y * s, aB.x, aA.y - p.x * s + p.y * c); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: `uniform sampler2D uT; uniform float uN; varying vec2 vU; varying vec3 vB; void main(){ vec2 u = vU; u.y += sin(u.x * 5. - vB.z) * .09 * u.x * u.x; if (u.y < 0. || u.y > 1.) discard;
        float a = texture2D(uT, vec2(u.x, 1. - (vB.x + 1. - u.y) / ${ROWS}.)).a; gl_FragColor = vec4(mix(vec3(.03, .13, .2), vec3(.3, .92, .9), uN), a * vB.y * mix(1., .8, uN)); /* they glow at night */ }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
    for (const w of [...SHORE.waters, ...river, ...LAKE.waters, ...SWAMP.waters, ...EMBER.waters]) for (let i = 0; i < w.count; i++) this.add(w, null, 1);
  }
  // Pick a kind that lives here and is about at this hour.
  choose(fish) { return pickWeighted(Object.fromEntries(Object.entries(fish).map(([id, n]) => [id, n * (this.keen ? this.keen(id) : 1)]))); }
  spot(w, c = w.at, r = w.r) { if (w.river) return lie({ at: c, r }, (x, z) => castable(x, z) && depth(x, z) > .5); for (let i = 0; i < 30; i++) { const a = rand(6.28), d = Math.sqrt(Math.random()) * r, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d; if (castable(x, z) && depth(x, z) > .45) return [x, z]; } return null; }
  // big: 0 for the usual sizes, more for bigger fish
  add(w, at, alpha = 0, id, big = 0) {
    id ??= this.choose(w.fish); const sp = FISH[id], [lo, hi] = sp.size, p = at || this.spot(w); if (!p) return null;
    const inches = Math.round(lo + (hi - lo) * Math.pow(Math.random(), 1.9 / (1 + big))); // most are modest, a few are whoppers
    const f = { id, sp, w, inches, len: fishLength(inches), x: p[0], z: p[1], a: rand(6.28), goal: this.spot(w) || p, v: 0, phase: rand(9), alpha: 0, show: alpha, mode: 'roam', wait: rand(3), blip: rand(3, 12) };
    this.list.push(f); return f;
  }
  remove(f, delay = 9) { this.list.splice(this.list.indexOf(f), 1); if (!f.guest) this.respawn.push({ w: f.home || f.w, t: delay }); }
  // Swim toward (x, z) at a speed, curving like a fish.
  steer(f, x, z, v, dt, turn = 2.6) {
    const want = Math.atan2(-(z - f.z), x - f.x), d = angleTo(f.a, want); f.a += clamp(d, -turn * dt, turn * dt); f.v = damp(f.v, v * (1 - Math.min(.6, Math.abs(d) * .3)), 4, dt);
    const nx = f.x + Math.cos(f.a) * f.v * dt, nz = f.z - Math.sin(f.a) * f.v * dt;
    if (depth(nx, nz) > .22) { f.x = nx; f.z = nz; } else if (f.mode === 'roam') { f.goal = f.w.at; f.a += turn * dt; } else { f.a += turn * 1.5 * dt; }
  }
  // River fish face the current and hold still behind something, now and then changing places.
  hold(f, dt) {
    const d = Math.hypot(f.goal[0] - f.x, f.goal[1] - f.z); f.wait -= dt;
    if (d > .5 && !f.settled || f.fright > 0) { f.settled = false; this.steer(f, f.goal[0], f.goal[1], f.fright > 0 ? 4 : 1.5, dt); if ((f.lost = (f.lost || 0) + dt) > 7) { f.goal = [f.x, f.z]; f.lost = 0; } return; }
    f.settled = true; f.lost = 0; f.v = damp(f.v, .3, 3, dt); const w = flowAt(f.x, f.z), m = Math.hypot(w.x, w.z); if (m > .03) f.a += angleTo(f.a, Math.atan2(w.z, -w.x) + Math.sin(f.phase * .23) * .12) * Math.min(1, dt * 3);
    if (f.wait < 0) { f.goal = this.spot(f.w) || f.goal; f.wait = rand(9, 22); f.settled = false; }
  }
  // bait: what is on the hook. Fish that like it notice from farther away.
  nearest(x, z, max, bait) { let b = null, bd = max; for (const f of this.list) { if (f.mode !== 'roam' || f.gone || f.fright > 0) continue; const d = Math.hypot(f.x - x, f.z - z) - (f.curious || 0) - (bait ? (bait.likes.includes(f.id) ? 4 : 0) + (bait.rare ? (f.sp.rarity - 1) * 2 : 0) + bait.big * 4 * (f.inches - f.sp.size[0]) / (f.sp.size[1] - f.sp.size[0]) : 0); if (d < bd) { bd = d; b = f; } } return b; }
  update(dt) {
    for (const r of [...this.respawn]) if ((r.t -= dt) < 0) { this.respawn.splice(this.respawn.indexOf(r), 1); this.add(r.w, null, 1); }
    let n = 0; const P = U.player.value;
    // As the hour changes, fish that have had enough drift off and others take their place.
    if (this.keen && (this.turn = (this.turn || 0) - dt) < 0) { this.turn = .4; const f = this.list[Math.floor(Math.random() * this.list.length)]; if (f && !f.guest && f.mode === 'roam' && !f.curious && f.alpha > .5) { const odds = Object.entries(f.w.fish), best = Math.max(...odds.map(([id]) => this.keen(id))); if (Math.random() > this.keen(f.id) / best + .12) f.gone = true; } }
    for (const f of [...this.list]) {
      f.phase += dt * (2.2 + f.v * 5); f.alpha = damp(f.alpha, f.show, 1.6, dt); f.curious = Math.max(0, (f.curious || 0) - dt * .3);
      if (f.mode === 'roam') {
        if (f.gone) { f.show = 0; if (f.alpha < .04) { this.remove(f, .1); continue; } } if (Math.hypot(f.x - P.x, f.z - P.z) > 44) { if (f.guest && (f.age = (f.age || 0) + dt) > 25) this.list.splice(this.list.indexOf(f), 1); else if (f.gone) this.remove(f, .1); continue; } // too far away to matter
        if (f.guest && (f.age = (f.age || 0) + dt) > 25) { f.show = 0; if (f.alpha < .03) { this.list.splice(this.list.indexOf(f), 1); continue; } } // visitors move on
        f.fright = Math.max(0, (f.fright || 0) - dt); f.shy = Math.max(0, (f.shy || 0) - dt);
        if (f.w.river) this.hold(f, dt); else {
        if ((f.wait -= dt) < 0) { const d = Math.hypot(f.goal[0] - f.x, f.goal[1] - f.z); if (d < .8 || Math.random() < dt * .03) { f.goal = this.spot(f.w) || f.goal; if (f.id !== 'bluefish' && !f.frenzy) f.wait = rand(0, 3.5); } }
        this.steer(f, f.goal[0], f.goal[1], f.fright > 0 ? 4.5 : f.frenzy ? 3.2 : f.wait > 0 ? .12 : f.sp.speed, dt); }
        if ((f.blip -= dt) < 0) { f.blip = rand(5, 14); if (Math.hypot(f.x - P.x, f.z - P.z) < 24) { this.fx.ripple(f.x, f.z, rand(.7, 1.2)); if (f.w.river && Math.random() < .5) this.fx.splash(f.x, f.z, .12); } }
      }
      if (f.hidden || n >= MAX || Math.hypot(f.x - P.x, f.z - P.z) > 32) continue;
      this.a.setXYZW(n, f.x, f.z, f.a + Math.PI, f.len * f.sp.shadow.stretch * 1.45 * (1 - .22 * (f.deep || 0))); this.b.setXYZW(n, (f.y ?? .1) + (f.x < -44 ? level(f.x, f.z) : 0), f.sp.shadow.row, f.alpha * (f.mode === 'roam' ? .5 : .66) * (1 - .45 * (f.deep || 0)), f.phase * 2.2); n++;
    }
    this.mesh.geometry.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true;
  }
}
