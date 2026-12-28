// Everything too far away to walk to right now: the sky, the open sea out to the horizon, the land beyond the detailed
// ground, its trees, and the peaks and islands on the skyline. It is all coarse and cheap; js/data/horizon.js places it.
import * as THREE from 'three';
import { SKYLINE } from './data/horizon.js';
import { EMBER } from './data/ember.js';
import { sample } from './terrain.js';
import { geometry } from './props.js';
import { U, blob, box, cyl, merge, cone, hash, noise, seeded, smooth, lerp } from './util.js';

const F = SKYLINE.far, TILE = 64, FAR = ['spruce', 'pine', 'mangrove', 'cypress', 'palm', 'treeFern']; // plants tall enough to see from far off
// Plants are laid out per 16-unit chunk from a seed, so the far trees stand exactly where the near ones will.
export const chunkSeed = (cx, cz) => seeded(Math.floor(hash(cx, cz) * 1e9));

// The land climbs gently behind the map, starting farther out where the lake lies.
// Along the swamp it waits until the trees behind the Blue Eye.
const swell = (x, z) => { const wet = smooth(-46, -34, x) * smooth(104, 88, x); return lerp(smooth(...(x < -46 ? [112, 132] : [66, 110]), z), smooth(120, 134, z), wet) * (4 + 14 * noise(x * .03, z * .03)); };

export class Horizon {
  constructor(scene, world) {
    this.scene = scene; this.world = world; this.near = { value: new THREE.Vector4() }; this.haze = { value: SKYLINE.haze };
    this.land(); this.trees(); this.peaks(); this.landmarks(); this.dome();
  }
  // The same ground as up close, a point every few steps. Under the detailed ground it sinks out of sight.
  land() {
    const { x: [x0, x1], z: [z0, z1], step: k } = F, W = Math.round((x1 - x0) / k) + 1, D = Math.round((z1 - z0) / k) + 1, pos = [], col = [], uv = [], idx = [], c = new THREE.Color();
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
      const x = x0 + i * k, z = z0 + j * k, s = sample(x, z); let h = s.h + swell(x, z);
      if (s.valley && s.t > 0 && s.t < k * .75) h = Math.min(h, s.h - .8); // banks stay below the river's surface
      pos.push(x, h - .12, z); this.world.color(s, x, z, c); col.push(c.r, c.g, c.b); uv.push(x * .11, z * .11);
    }
    for (let j = 0; j < D - 1; j++) for (let i = 0; i < W - 1; i++) { const o = j * W + i; if (Math.max(pos[o * 3 + 1], pos[o * 3 + 4], pos[(o + W) * 3 + 1], pos[(o + W) * 3 + 4]) > (pos[o * 3] > EMBER.box.x && pos[o * 3 + 2] < -26 ? -4.9 : -2.5) /* the reef's water is clear, so its bed shows deeper */) idx.push(o, o + W, o + 1, o + 1, o + W, o + W + 1); }
    const g = new THREE.BufferGeometry(); g.setIndex(idx); for (const [n, a, q] of [['position', pos, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)); g.computeVertexNormals();
    const m = this.world.groundMaterial(this.near), mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh); this.ground = mesh;
  }
  trees() {
    const S = 16, tiles = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), V = new THREE.Vector3(), [ax, bx] = F.trees.x, [az, bz] = F.trees.z;
    for (let cx = Math.floor(ax / S); cx < bx / S; cx++) for (let cz = Math.floor(az / S); cz < bz / S; cz++) {
      const r = chunkSeed(cx, cz), list = this.world.rules(cx, cz);
      for (const [rule, land] of list) for (let i = Math.floor(rule.per * S * S + r()); i--;) {
        const x = cx * S + r() * S, z = cz * S + r() * S; r(); const b = r(); if (!FAR.includes(rule.prop)) continue;
        const s = sample(x, z); if (!this.world.grows(rule, land, s, x, z)) continue; const y = s.h + swell(x, z), sc = lerp(...rule.scale, b);
        (tiles[rule.prop + Math.floor(x / TILE) + ',' + Math.floor(z / TILE)] ??= []).push(M.compose(P.set(x, y, z), Q, V.setScalar(sc)).clone());
      }
    }
    const tufts = l => merge(l.map(([r, y, c, k]) => blob(r, c, { at: [0, y, 0], scale: [1, k, 1], shade: .4 }, 0))), tree = l => merge(l.map(([r, h, y, c]) => cone(r, h, c, { at: [0, y, 0], shade: .4 }, 5))), geo = { spruce: tree([[1.2, 2.6, 2, 0x337062], [.75, 2.4, 3.5, 0x49896f]]), pine: tree([[1.1, 2, 1.9, 0x54824e], [.7, 1.8, 2.9, 0x659453]]), mangrove: tufts([[1.75, 3.5, 0x4c7a3f, .75], [.9, 1.2, 0x55483a, 1.2]]), cypress: tufts([[1.7, 5.7, 0x5d8250, .6], [.32, 2.6, 0x7a6a58, 9]]), treeFern: tufts([[1.25, 2.7, 0x5c8a44, .4], [.13, 1.3, 0x5a4636, 10]]), palm: tufts([[1.5, 4.3, 0x6f9a4c, .35], [.15, 2, 0x9a8468, 14]]) }, near = this.near;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.onBeforeCompile = s => { s.uniforms.uNear = near; s.vertexShader = 'uniform vec4 uNear;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec3 ip = instanceMatrix[3].xyz; if (ip.x > uNear.x && ip.x < uNear.y && ip.z > uNear.z && ip.z < uNear.w) transformed *= 0.; }'); };
    this.woods = Object.entries(tiles).map(([k, L]) => { const m = new THREE.InstancedMesh(geo[k.match(/^[a-z]+/)[0]], mat, L.length); L.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); this.scene.add(m); return m; });
  }
  // Mountains and islands beyond the map, on rings that widen with distance.
  peaks() {
    const K = SKYLINE, [ox, oz] = K.center, N = K.around, R = K.rings, pos = [], col = [], idx = [], c = new THREE.Color(), C = Object.fromEntries(Object.entries(K.colors).map(([k, v]) => [k, new THREE.Color(v)]));
    const ridge = (x, z) => 1 - Math.abs(noise(x, z) * 2 - 1), land = (x, z) => Math.max(smooth(-60, -110, x + noise(z * .02, 4) * 40 - 20), smooth(30, 70, z));
    const H = (x, z) => {
      if (x > F.x[0] + 12 && x < F.x[1] - 12 && z > F.z[0] + 12 && z < F.z[1] - 12) return -30;
      const L = land(x, z), far = smooth(200, 460, Math.hypot(x - ox, z - oz)), rough = ridge(x * .018, z * .018) * .65 + ridge(x * .045 + 7, z * .045) * .35;
      let h = lerp(-14, 5 + far * (z > 40 && x > -120 ? 26 : 58) * rough ** 1.6, L);
      for (const [px, pz, r, top, sharp = 1.25] of K.peaks) { const d = Math.hypot(x - px, z - pz) / r; if (d < 1) h = Math.max(h, -4 + (top + 4) * (1 - d) ** sharp * (.8 + .4 * rough * Math.min(1, d * 3) + (d < .15 ? .15 : 0))); }
      return h;
    };
    R.forEach((r, j) => { for (let i = 0; i < N; i++) { const a = (i + (j % 2) * .5) / N * 6.28319, x = ox + Math.sin(a) * r, z = oz - Math.cos(a) * r, h = H(x, z), n = noise(x * .06, z * .06); pos.push(x, h, z); c.copy(C.forest).lerp(C.meadow, smooth(.5, .8, n)).lerp(C.rock, smooth(26, 48, h + n * 16)).lerp(C.snow, smooth(56, 72, h + n * 18)); if (h < 3) c.lerp(C.sand, smooth(3, 0, h)); col.push(c.r, c.g, c.b); } });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, d = a + N, e = b + N, t = j % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]; for (const q of t) if (Math.max(...q.map(k => pos[k * 3 + 1])) > -3) idx.push(...q); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
    this.misty = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); // it fades with distance, but on a clear day never quite away
    this.misty.onBeforeCompile = s => { s.uniforms.uHaze = this.haze; s.fragmentShader = 'uniform float uHaze;\n' + s.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, uHaze * smoothstep(fogNear, fogFar, vFogDepth));'); };
    const m = new THREE.Mesh(g, this.misty); m.frustumCulled = false; this.scene.add(m);
  }
  landmarks() {
    const L = [], put = (g, x, y, z, s = 1, turn = 0, tall = 1) => { g = g.clone(); g.rotateY(turn); g.scale(s, s * tall, s); g.translate(x, y, z); L.push(g); };
    for (const [x, z, s, tall] of SKYLINE.stacks) put(geometry('rock'), x, s * tall * .3, z, s, x, tall);
    for (const [x, y, z, s] of SKYLINE.lights) put(geometry('lighthouse'), x, y, z, s);
    const m = new THREE.Mesh(merge(L), this.misty); m.frustumCulled = false; this.scene.add(m);
    const W = 0xf1eadc, D = 0x5b4435, sail = (w, h, y, z) => box(w, h, .15, W, { at: [0, y, z], rot: [.06, 0, 0], shade: .2 }), ship = [box(3.2, 2, 13, D, { at: [0, .8, 0] }), box(3, 1.6, 3.4, D, { at: [0, 2.3, -5] }), cyl(.1, .16, 5, D, { at: [0, 2.6, 8], rot: [1.25, 0, 0] }, 5)];
    for (const [z, h] of [[-3.6, 11], [.6, 13.5], [4.4, 11]]) ship.push(cyl(.14, .2, h + 1, D, { at: [0, h / 2 + 1, z] }, 5), sail(6.4, h * .36, h * .36, z + .3), sail(5, h * .28, h * .72, z + .3), sail(3.4, h * .15, h * .96, z + .3));
    this.ship = new THREE.Mesh(merge(ship), this.misty); this.scene.add(this.ship);
  }
  dome() {
    const col = () => ({ value: new THREE.Color() }), u = this.u = { uNoise: U.noise, uTime: U.time, cHaze: col(), cTop: col(), cSun: col(), uSun: { value: new THREE.Vector3(0, 1, 0) }, uNight: { value: 0 }, uCover: { value: 0 }, uThick: { value: 0 } };
    const m = this.sky = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `uniform sampler2D uNoise; uniform float uTime, uNight, uCover, uThick; uniform vec3 cHaze, cTop, cSun, uSun; varying vec3 vP;
        void main(){ vec3 d = normalize(vP); float h = max(d.y, 0.); vec3 c = mix(cHaze, cTop, smoothstep(0., .42, h) * .75 + smoothstep(.2, .9, h) * .25);
          float toward = max(0., dot(d, uSun)); c += cSun * (pow(toward, 6.) * .16 + pow(toward, 60.) * .2) * (1. - uCover * .8);
          if (uNight > .05) { vec2 g = d.xz / (d.y + .35) * 26., i = floor(g), f = fract(g) - .5; float r = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5); c += vec3(.8, .88, 1.) * step(.86, r) * smoothstep(.13, .02, length(f + (vec2(fract(r * 71.), fract(r * 37.)) - .5) * .6)) * uNight * smoothstep(.04, .2, h) * (1. - uCover); }
          c = mix(c, mix(cSun, vec3(1.), .4), smoothstep(.9989, .9993, toward) * (1. - uCover));
          vec3 lit = mix(cHaze, vec3(1., .98, .94), .62 - uNight * .55) * mix(vec3(1.), .55 + cSun * .5, .5), dim = mix(cHaze, cTop, .35);
          // high thin cloud overhead, and heaped banks standing on the horizon
          vec2 q = d.xz / (h + .16); float n = textureLod(uNoise, q * vec2(.05, .11) + uTime * vec2(.0011, .0004), 0.).r; c = mix(c, mix(lit, dim, smoothstep(.6, .8, n)), smoothstep(.6 - uCover * .25, .74 - uCover * .2, n) * smoothstep(.06, .24, h) * .7);
          float a = atan(d.x, -d.z) / 6.28319, b = textureLod(uNoise, vec2(a * 3. + uTime * .0003, .31), 0.).r, e = textureLod(uNoise, vec2(a * 9. + uTime * .0004, h * 3.), 0.).g, top = max(0., (b - .44 + uCover * .15)) * .62 + (e - .5) * .1;
          c = mix(c, mix(dim, lit, smoothstep(top - .1, top, h + (e - .5) * .08)), smoothstep(top, top - .012, h) * smoothstep(.0, .035, h) * .8);
          c = mix(c, cHaze, uThick); gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = .5; this.scene.add(m); // after the solid things, so only sky you can see is painted
  }
  setTrees(on) { for (const m of this.woods) m.visible = on; }
  // box: the ground the detailed chunks cover. c: the sky's colors. thick: fog, 0 to 1
  update(near, c, sun, night, cover, thick) {
    this.near.value.set(...near); this.haze.value = lerp(SKYLINE.haze, 1, thick); const u = this.u; u.cHaze.value.copy(c.haze); u.cTop.value.copy(c.top); u.cSun.value.copy(c.sun); u.uSun.value.set(sun[0], sun[1] * .42, sun[2]).normalize(); u.uNight.value = night; u.uCover.value = cover; u.uThick.value = thick;
    const S = SKYLINE.ship, t = (U.time.value / S.lap) % 1, a = lerp(S.arc[0], S.arc[1], t); this.ship.position.set(Math.sin(a) * S.r, Math.sin(U.time.value * .5) * .25, SKYLINE.center[1] - Math.cos(a) * S.r); this.ship.rotation.set(0, Math.PI / 2 - a, Math.sin(U.time.value * .6) * .03, 'YXZ'); this.ship.scale.setScalar(S.size * smooth(0, .02, t) * smooth(1, .98, t));
  }
}
