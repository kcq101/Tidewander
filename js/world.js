// Draws the bay: land in chunks near the player, scattered plants, placed props and the water.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { RIVER } from './data/river.js';
import { inland, rocks } from './river.js';
import { shore as lakeShore } from './lake.js';
import { SWAMP } from './data/swamp.js';
import { cleared } from './swamp.js';
import { swampWater, swampColor } from './swampwater.js';
import { EMBER } from './data/ember.js';
import { cleared as bare, stones } from './ember.js';
import { emberColor, lavaFlow } from './emberland.js';
import { riverWater, valleyColor } from './riverwater.js';
import { sample, seam, height, surface, exposure, platformAt, obstacles } from './terrain.js';
import { PROPS, geometry, material, deck } from './props.js';
import { Horizon, chunkSeed } from './horizon.js';
import { SKYLINE } from './data/horizon.js';
import { U, smooth, noise, seeded, noiseTexture, paintTexture, lerp, merge } from './util.js';

const SIZE = 16, STEP = 20, MAP = { x: -88, z: -144, w: 192, d: 192 };
const G = Object.fromEntries(Object.entries(SHORE.ground).map(([k, v]) => [k, new THREE.Color(v)]));
const SHADE = new THREE.Color();

export class World {
  constructor(scene) {
    this.scene = scene; this.chunks = new Map(); this.grass = 1; this.floats = []; this.at = new THREE.Vector3();
    U.noise.value = noiseTexture();
    this.ground = this.groundMaterial();
    const L = SHORE.light;
    scene.background = new THREE.Color(L.haze); scene.fog = new THREE.Fog(L.haze, ...SKYLINE.fog);
    scene.add(this.hemi = new THREE.HemisphereLight(L.sky, L.bounce, L.fill));
    const sun = this.sun = new THREE.DirectionalLight(L.sun, L.sunPower); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 18, bottom: -17, near: 1, far: 64 });
    sun.shadow.bias = -.0012; sun.shadow.normalBias = .04; sun.shadow.radius = 2.5; sun.shadow.intensity = .72; scene.add(sun, sun.target);
    this.place(); this.water = this.makeWater(MAP, SHORE.water, 384, 110, EMBER.box); this.reef = this.makeWater(EMBER.box, { ...SHORE.water, ...EMBER.colors }, 264, 76); this.lava = lavaFlow(this.water.material.uniforms); scene.add(this.water, this.openSea(), this.reef, ...this.lava, ...riverWater(this.water.material.uniforms), swampWater(this.water.material.uniforms)); this.horizon = new Horizon(scene, this);
  }
  // sink: the box, if any, inside which this ground drops out of sight because finer ground covers it
  groundMaterial(sink) {
    const map = this.dabs ??= paintTexture([256, 256], (c, w, h) => { // brush dabs
      c.fillStyle = '#efefef'; c.fillRect(0, 0, w, h); const r = seeded(3);
      for (let i = 0; i < 900; i++) { const v = 214 + r() * 41 | 0, x = r() * w, y = r() * h, a = -.5 + r() * .7, l = 8 + r() * 24; c.fillStyle = `rgba(${v},${v - 3},${v - 9},.38)`; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.beginPath(); c.ellipse(x + ox, y + oy, l, 2 + l * .13, a, 0, 7); c.fill(); } }
    });
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, map });
    m.onBeforeCompile = s => {
      s.uniforms.uTime = U.time; s.uniforms.uNoise = U.noise;
      s.vertexShader = 'varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = position.xz;' + (sink ? ' if (vW.x > uNear.x + 3. && vW.x < uNear.y - 3. && vW.y > uNear.z + 3. && vW.y < uNear.w - 3.) transformed.y -= 40.;' : ''));
      if (sink) { s.uniforms.uNear = sink; s.vertexShader = 'uniform vec4 uNear;\n' + s.vertexShader; }
      s.fragmentShader = 'uniform float uTime; uniform sampler2D uNoise; varying vec2 vW;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float cloud = smoothstep(.5, .66, texture2D(uNoise, vW * .011 + uTime * vec2(.0045, .0016)).r);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .79, .92), cloud);`);
    };
    m.customProgramCacheKey = () => 'ground' + !!sink; return m;
  }
  color(s, x, z, out) {
    const m = seam(x, z, s.h); if (m) return valleyColor(m.valley, x, z, out).lerp(this.shoreColor(m.shore, x, z, SHADE), 1 - m.k);
    if (s.valley) return valleyColor(s, x, z, out); if (s.ember) return emberColor(s, x, z, out, this.shoreColor); if (s.swamp) { swampColor(s, x, z, out); if (z < 44) out.lerp(this.shoreColor(s, x, z, new THREE.Color()), smooth(44, 40, z)); return out; }
    return this.shoreColor(s, x, z, out);
  }
  shoreColor(s, x, z, out) {
    const { h, d, marsh, patch } = s, n = noise(x * .6, z * .6), c = out;
    c.copy(G.sand).lerp(G.sandWarm, smooth(.35, .75, n) * .7);
    c.lerp(G.dune, smooth(10, 15, d)); c.lerp(G.scrub, smooth(17, 26, d + patch * 6 - 3) * (1 - marsh * .5));
    const inland = marsh * smooth(4.5, 8, d);
    if (inland > 0) { const m = G.marsh.clone().lerp(G.marshGold, smooth(.3, .7, n)); c.lerp(m, inland); c.lerp(G.mud, inland * smooth(.24, .02, h)); }
    if (s.worn && !s.swamp) c.lerp(G.sandWarm, s.worn * .9); c.lerp(G.wet, smooth(.3, .04, h) * (1 - inland) * .85); c.lerp(G.seabed, smooth(-.05, -.6, h));
    return c;
  }
  // Which planting rules apply in a chunk, and whether one of them lets something grow at a spot.
  rules(cx, cz) { const x0 = cx * SIZE, wild = inland(x0 + SIZE / 2, cz * SIZE + SIZE / 2), mixed = x0 < -36 && x0 > -80, z0 = cz * SIZE, wet = x0 > -50 && z0 > 30, hot = x0 >= 80 && z0 < -30; if (hot) return EMBER.scatter.map(r => [r, 'ember']); return [[SHORE.scatter, 'shore', mixed || wild <= .5 && (!wet || z0 < 40 || x0 < -36)], [RIVER.scatter, 'valley', mixed || wild > .5], [SWAMP.scatter, 'swamp', wet]].filter(q => q[2]).flatMap(([rules, land]) => rules.map(r => [r, land])); }
  grows(rule, land, s, x, z) {
    if ((s.valley ? 'valley' : s.ember ? 'ember' : s.swamp ? 'swamp' : 'shore') !== land || s.worn > .3) return false; for (const f in rule.where) { const q = rule.where[f]; if (s[f] < q[0] || s[f] > q[1]) return false; }
    if (land === 'ember' && (s.lava < 1 || s.wall > .1 || s.k < 7.4 && !rule.sunk || (rule.solid || rule.prop === 'hibiscus' || rule.prop === 'basalt') && bare(x, z))) return false; if (land === 'swamp' && (rule.solid || rule.prop === 'taro') && (cleared(x, z) || s.rim > .15 && s.h < 1.5)) return false; if (rule.solid && land === 'valley' && RIVER.open.some(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or)) return false;
    return !platformAt(x, z, .25) && !obstacles.some(o => o.fixed && Math.hypot(x - o.x, z - o.z) < o.r + .2);
  }
  build(cx, cz) {
    const grp = new THREE.Group(), x0 = cx * SIZE, z0 = cz * SIZE, n = STEP + 1, k = SIZE / STEP;
    const pos = new Float32Array(n * n * 3), nor = pos.slice(), col = pos.slice(), uv = new Float32Array(n * n * 2), idx = [], c = new THREE.Color(), v = new THREE.Vector3();
    // Up in the valley the shape costs more to work out, so slopes come from the grid itself.
    const W = n + 2, grid = x0 < -36 || x0 >= 80 && z0 < -30 ? Float32Array.from({ length: W * W }, (_, o) => height(x0 + (o % W - 1) * k, z0 + (Math.floor(o / W) - 1) * k)) : null;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = j * n + i, x = x0 + i * k, z = z0 + j * k, s = sample(x, z); pos.set([x, s.h, z], o * 3);
      if (grid) { const q = (j + 1) * W + i + 1; v.set(grid[q - 1] - grid[q + 1], 2 * k, grid[q - W] - grid[q + W]).normalize().toArray(nor, o * 3); }
      else v.set(height(x - .3, z) - height(x + .3, z), .6, height(x, z - .3) - height(x, z + .3)).normalize().toArray(nor, o * 3);
      this.color(s, x, z, c).toArray(col, o * 3); uv.set([x * .11, z * .11], o * 2);
      if (i < STEP && j < STEP) idx.push(o, o + n, o + 1, o + 1, o + n, o + n + 1);
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx);
    for (const [a, b, m] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(a, new THREE.BufferAttribute(b, m));
    const land = new THREE.Mesh(g, this.ground); land.receiveShadow = true; grp.add(land);
    // plants and small things, by rule
    const r = chunkSeed(cx, cz), lists = {}; grp.solids = [];
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3();
    for (const [rule, land] of this.rules(cx, cz)) for (let i = Math.floor(rule.per * SIZE * SIZE + r()); i--;) {
      const x = x0 + r() * SIZE, z = z0 + r() * SIZE, a = r(), b = r(), s = sample(x, z);
      if (!this.grows(rule, land, s, x, z)) continue;
      const sc = lerp(...rule.scale, b) * (1 - .45 * (s.kept || 0)); /* the villagers cut their grass */
      M.compose(P.set(x, rule.float ? .02 : s.h, z), Q.setFromAxisAngle(UP, a * 6.283), S.setScalar(sc)); (lists[rule.prop] ??= []).push(M.clone());
      if (rule.solid && (z < SHORE.bounds.z[1] + 1 || x < -44 || land !== 'shore')) { const o = { x, z, r: rule.solid * sc * .7 }; obstacles.push(o); grp.solids.push(o); }
    }
    for (const name in lists) {
      const L = lists[name], m = new THREE.InstancedMesh(geometry(name), material(name), L.length); L.forEach((q, i) => m.setMatrixAt(i, q));
      m.castShadow = !!PROPS[name].cast; m.receiveShadow = true; m.full = L.length; m.isGrass = PROPS[name].grass >= 1; if (m.isGrass) m.count = Math.ceil(m.full * this.grass);
      m.computeBoundingSphere(); grp.add(m);
    }
    return grp;
  }
  setGrass(f) { this.grass = f; for (const g of this.chunks.values()) for (const m of g.children) if (m.isGrass) m.count = Math.ceil(m.full * f); }
  // One chunk a frame, nearest first, so walking never hitches.
  stream(p, all = false) {
    const pcx = Math.floor(p.x / SIZE), pcz = Math.floor(p.z / SIZE), want = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const cx = pcx + i, cz = pcz + j; if (!this.chunks.has(cx + ',' + cz)) want.push([Math.hypot((cx + .5) * SIZE - p.x, (cz + .5) * SIZE - p.z), cx, cz]); }
    want.sort((a, b) => a[0] - b[0]);
    for (const [, cx, cz] of all ? want : want.slice(0, 1)) { const g = this.build(cx, cz); this.chunks.set(cx + ',' + cz, g); this.scene.add(g); }
    for (const [key, g] of this.chunks) {
      const [cx, cz] = key.split(',').map(Number);
      if (Math.abs(cx - pcx) > 2 || Math.abs(cz - pcz) > 2) { this.scene.remove(g); g.children[0].geometry.dispose(); g.children.slice(1).forEach(m => m.dispose()); for (const o of g.solids) obstacles.splice(obstacles.indexOf(o), 1); this.chunks.delete(key); }
    }
  }
  // Things that never move are joined by neighborhood, so a whole boardwalk costs a draw or two.
  place() {
    const still = {}, keep = (g, x, y, z, turn) => { g = g.clone(); g.rotateY(turn); g.translate(x, y, z); g.computeBoundingBox(); const b = g.boundingBox, k = Math.round((b.min.x + b.max.x) / 72) + ',' + Math.round((b.min.z + b.max.z) / 72); (still[k] ??= []).push(g); };
    const add = (g, name) => { const m = new THREE.Mesh(g, material(name)); m.castShadow = m.receiveShadow = true; this.scene.add(m); return m; };
    for (const p of [...SHORE.platforms, ...RIVER.platforms, ...SWAMP.platforms, ...EMBER.platforms]) if (p.wood) keep(deck(p), 0, 0, 0, 0);
    for (const p of [...SHORE.props, ...RIVER.props, ...SWAMP.props, ...EMBER.props]) {
      const [x, z] = p.at; keep(geometry(p.prop), x, p.y ?? surface(x, z), z, p.turn || 0);
      if (p.block) obstacles.push({ x, z, r: p.block, fixed: true });
      if (p.box) { const [w, d] = p.box; for (let i = 0; i <= Math.ceil(w * 1.5); i++) for (const s of [-1, 0, 1]) obstacles.push({ x: x - w + .55 + i / Math.ceil(w * 1.5) * (w * 2 - 1.1), z: z + s * (d - .55), r: s ? .6 : d - .6, fixed: true }); } // a building's four sides, as a row of rounds
    }
    for (const [i, o] of stones.entries()) keep(o.hot ? geometry('hotStone').clone().scale(o.r * .95, 1.6, o.r * .95) : geometry('basalt').clone().scale(o.r * 1.5, 1.5, o.r * 1.5), o.x, o.top - (o.hot ? 1.36 : 1.48), o.z, i * 1.3);
    for (const L of Object.values(still)) add(merge(L), 'deck');
    for (const p of SHORE.floats) { const m = add(geometry(p.prop), p.prop); m.position.set(p.at[0], 0, p.at[1]); m.rotation.y = p.turn; this.floats.push(m); }
    { const L = rocks.map((o, i) => new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.lvl - .1, o.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 2.4), new THREE.Vector3(o.r * 1.12, o.tall, o.r * 1.12))), m = new THREE.InstancedMesh(geometry('boulder'), material('boulder'), L.length); L.forEach((k, i) => m.setMatrixAt(i, k)); m.castShadow = m.receiveShadow = true; this.scene.add(m); }
    // the jetty: a flat path of stone with boulders tumbling off both sides
    const J = SHORE.platforms.find(p => p.id === 'jetty').rect, r = seeded(21), L = [], e = new THREE.Euler(), M = new THREE.Matrix4(), q = new THREE.Quaternion();
    const rock = (x, y, z, s, sy = 1) => L.push(M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(sy < 1 ? 0 : r() * .5, r() * 6.28, sy < 1 ? 0 : r() * .5)), new THREE.Vector3(s, s * sy, s)).clone());
    for (let z = J[2]; z < J[3]; z += .95) { for (let x = J[0] + .4; x < J[1]; x += 1) rock(x + r() * .2, .62 + r() * .05, z + r() * .3, .82 + r() * .1, .56); for (const s of [-1, 1]) { const m = s < 0 ? J[0] : J[1]; rock(m + s * .25, .35, z + r() * .4, .8 + r() * .35); rock(m + s * 1.15, -.15 - r() * .2, z + r() * .5, .8 + r() * .5); } }
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, d = 2.3 + (i % 2) * .9; rock(28 + Math.cos(a) * d, .2 - (i % 2) * .4, -23.2 + Math.sin(a) * d * 1.15, .9 + r() * .4); }
    for (let i = 0; i < 9; i++) rock(26.6 + (i % 3) * 1.35, .35 + r() * .2, -17.6 - Math.floor(i / 3) * 1.1, 1 + r() * .3);
    const m = new THREE.InstancedMesh(geometry('rock'), material('rock'), L.length); L.forEach((k, i) => m.setMatrixAt(i, k)); m.castShadow = m.receiveShadow = true; this.scene.add(m);
  }
  // box: the piece of sea. C: its colors. n: points of the map of depths along each side. cells: how finely the surface moves. hole: a box left open, where another water lies
  makeWater(MAP, W, n, cells, hole) {
    const w = n, d = n, sea = this.water?.material.uniforms, data = new Uint16Array(w * d * 2), half = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const x = MAP.x + (i + .5) * MAP.w / w, z = MAP.z + (j + .5) * MAP.d / d, o = (j * w + i) * 2; data[o] = half(x < -40 && lakeShore(x, z).e < 5 || z > 34 ? 9 : height(x, z)); /* the lake and the swamp have water of their own */ data[o + 1] = half(exposure(x, z)); }
    const t = new THREE.DataTexture(data, w, d, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    const col = c => ({ value: new THREE.Color(c) });
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: U.time, uNoise: U.noise, uMap: { value: t }, cA: col(W.shallow), cB: col(W.mid), cC: col(W.deep), cF: col(W.foam), cM: col(W.marsh), cH: col(SHORE.light.haze), uTint: { value: new THREE.Vector3(1, 1, 1) }, uNight: { value: 0 }, uFog: { value: new THREE.Vector2(...SKYLINE.fog) }, uFar: { value: .9 }, cS: col(0x9fc2dc), ...(sea && Object.fromEntries(['uTint', 'uNight', 'uFog', 'uFar', 'cS', 'cH'].map(k => [k, sea[k]]))), /* one hour, one weather for all the sea */ uBox: { value: new THREE.Vector4(MAP.x, MAP.z, MAP.w, MAP.d) }, uHole: { value: hole ? new THREE.Vector4(hole.x, hole.x + hole.w, hole.z, hole.z + hole.d) : new THREE.Vector4(1e6, 1e6, 1e6, 1e6) }, uClear: { value: hole ? 0 : 1 } },
      vertexShader: `uniform float uTime; uniform vec4 uBox, uHole; uniform sampler2D uMap; varying vec3 vP; varying vec2 vU; varying float vD;
        void main(){ vec3 p = position; vU = (p.xz - uBox.xy) / uBox.zw; vec2 o = max(uHole.xz - p.xz, p.xz - uHole.yw);
          vec2 k = min(vU, 1. - vU); float e = texture2D(uMap, vU).g * smoothstep(.004, .04, min(k.x, k.y)) * smoothstep(1., 9., max(o.x, o.y)); /* flat at the edges, to meet the next piece of sea */ p.y = e * (.045 + .075 * sin(uTime * .75 + p.x * .13) + .05 * sin(uTime * 1.1 + p.z * .5 + p.x * .2));
          vP = p; vec4 m = modelViewMatrix * vec4(p, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform float uTime; uniform sampler2D uNoise, uMap; uniform vec3 cA, cB, cC, cF, cM, cH, uTint; uniform float uNight, uFar, uClear; uniform vec4 uHole; uniform vec3 cS; uniform vec2 uFog; varying vec3 vP; varying vec2 vU; varying float vD;
        void main(){ vec2 q = min(vP.xz - uHole.xz, uHole.yw - vP.xz); if (min(q.x, q.y) > .4) discard; /* the two waters overlap a little, so no gap shows between them */ vec2 m = texture2D(uMap, vU).rg; if (vU.x > 1. || vU.y < 0.) m = mix(vec2(-5., 1.), m, smoothstep(-27., -25.5, vP.z)); /* the open sea is deep, whatever lies at the map's edge */ float e = m.g, depth = vP.y - m.r; vec2 p = vP.xz;
          vec4 a = texture2D(uNoise, p * vec2(.045, .075) + uTime * vec2(.006, .011)), b = texture2D(uNoise, p * vec2(.09, .16) + vec2(-uTime * .012, uTime * .016) + a.rg * .12);
          vec4 broad = texture2D(uNoise, p * .013);
          float dd = depth + (a.r - .5) * .9 * smoothstep(.1, 1.2, depth);
          vec3 c = mix(cA, cB, smoothstep(.05, 1.5, dd)); c = mix(c, cC, smoothstep(1.3, 4.6, dd)); c = mix(c, cM, (1. - e) * .5);
          c *= .9 + .2 * b.g; c = mix(c, c * vec3(1.06, 1.1, .98), smoothstep(.45, .6, broad.g));
          float cloud = smoothstep(.5, .66, texture2D(uNoise, p * .011 + uTime * vec2(.0045, .0016)).r); c *= mix(vec3(1.), vec3(.78, .84, .94), cloud);
          vec4 s = texture2D(uNoise, p * vec2(.12, .34) + vec2(uTime * .01, -uTime * .013) + a.gb * .1);
          // short sunlit brush strokes, and a net of light over the shallows
          float dab = smoothstep(.61, .65, s.r) * smoothstep(.46, .6, a.b); c = mix(c, mix(c * 1.3 + vec3(.07, .16, .15), vec3(.88, 1., .95), .45), dab * mix(.35, .62, e) * (1. - cloud * .6));
          float dark = smoothstep(.62, .66, s.b) * smoothstep(.5, .62, b.a); c *= 1. - dark * .13;
          float net = smoothstep(.035, .0, abs(b.b - .5)) * smoothstep(1.9, .5, depth) * smoothstep(.08, .35, depth); c = mix(c, vec3(.93, 1., .9), net * .4);
          // surf: lines of foam that roll in and break up
          float ph = depth * 3.4 + uTime * .85 + (a.g - .5) * 5.; float ln = sin(ph);
          float roll = smoothstep(.8, .95, ln) * smoothstep(1.75, .5, depth) * step(.38, b.a + (1. - smoothstep(.3, 1.6, depth)) * .16);
          float lace = smoothstep(.0, .8, ln) * smoothstep(1.1, .1, depth) * smoothstep(.55, .6, b.g) * .6;
          float edge = smoothstep(.17, .1, depth + (b.r - .5) * .16);
          float foam = max(max(roll, lace) * e, edge * mix(.35, 1., e));
          c = mix(c, cF, foam * .92);
          float al = max(smoothstep(0., .1, depth) * mix(.55, .95, smoothstep(.1, 1.7 + uClear * 2.4, depth)) + .05 * smoothstep(2.8, 4.5, depth), foam * smoothstep(-.02, .03, depth));
          float graze = 1. - normalize(cameraPosition - vP).y; graze *= graze; graze *= graze * graze; c = mix(c, mix(cS, vec3(1.), dab * .4), graze * .5 * smoothstep(.2, 1.5, depth) * (1. - foam)); // seen low, the sea takes the color of the sky
          c *= uTint;
          if (uNight > .01) { // starlight on the water
            vec2 g = p * 1.15 + a.rg * .5, i = floor(g), f = fract(g) - .5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5);
            float tw = step(.86, h) * smoothstep(.16, .02, length(f + (vec2(fract(h * 71.), fract(h * 37.)) - .5) * .6)) * (.5 + .5 * sin(uTime * (1.5 + h * 3.) + h * 90.));
            c += vec3(.75, .85, 1.) * tw * uNight * smoothstep(.3, 1., depth) * .8 * smoothstep(90., 30., vD); c += vec3(.02, .16, .18) * max(foam, dab * .6) * uNight; }
          c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD) * uFar);
          gl_FragColor = vec4(c, al);
          #include <colorspace_fragment>
        }`,
    });
    const g = new THREE.PlaneGeometry(MAP.w, MAP.d, cells, cells).rotateX(-Math.PI / 2).translate(MAP.x + MAP.w / 2, 0, MAP.z + MAP.d / 2);
    const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 1; mesh.frustumCulled = false; return mesh;
  }
  // The sea beyond the map, all the way out: flat panes to the north and east of the detailed one, in the same paint. West and south is land.
  openSea() {
    const X = [MAP.x - 1300, MAP.x, MAP.x + MAP.w - .03, MAP.x + MAP.w + 1300], Z = [MAP.z - 1300, MAP.z + .3, /* a slight overlap, so no gap shows */ MAP.z + MAP.d, MAP.z + MAP.d + 1300], pos = [], idx = []; for (const z of Z) for (const x of X) pos.push(x, 0, z);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (j === 0 || j === 1 && i === 2) { const o = j * 4 + i; idx.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, this.water.material); m.renderOrder = 1; m.frustumCulled = false; return m;
  }
  // The ground covered in detail: x from, x to, z from, z to
  get near() { const cx = Math.floor(this.at.x / SIZE), cz = Math.floor(this.at.z / SIZE); return [(cx - 2) * SIZE, (cx + 3) * SIZE, (cz - 2) * SIZE, (cz + 3) * SIZE]; }
  // yaw: which way the camera faces, so shadows are drawn where they will be seen
  update(p, yaw = 0) {
    this.at.copy(p); this.stream(p);
    const f = this.sunFrom || SHORE.light.sunFrom, s = this.sun, q = 34 / 1024 * 4, x = Math.round((p.x - Math.sin(yaw) * 6) / q) * q, z = Math.round((p.z - Math.cos(yaw) * 6) / q) * q, y = p.x < -44 || p.x > 90 ? Math.round(p.y * 2) / 2 : 0; s.target.position.set(x, y, z); s.position.set(x + f[0] * 1.6, y + f[1] * 1.6, z + f[2] * 1.6);
    const t = U.time.value; this.floats.forEach((m, i) => { m.position.y = -.08 + .09 * Math.sin(t * 1.2 + i * 2); m.rotation.z = .07 * Math.sin(t + i); m.rotation.x = .05 * Math.sin(t * .8 + i * 3); });
  }
}
