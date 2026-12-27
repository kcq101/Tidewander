// How the volcanic island looks: black sand, green flanks and rust-red rock, and the lava that runs down to the sea.
import * as THREE from 'three';
import { EMBER } from './data/ember.js';
import { lay } from './ember.js';
import { height } from './terrain.js';
import { U, lerp, smooth, noise } from './util.js';

const G = Object.fromEntries(Object.entries(EMBER.ground).map(([k, v]) => [k, new THREE.Color(v)]));
// s comes from terrain.js sample()
export function emberColor(s, x, z, c) {
  const { h, t, up, patch, lava, wall } = s, n = noise(x * .5, z * .5), m = noise(x * .17 + 20, z * .17);
  c.copy(G.grass).lerp(G.lush, smooth(.35, .75, m) * .8 + up).lerp(G.gold, smooth(.6, .9, n) * .5 * (1 - up));
  c.lerp(G.ash, smooth(.24, .42, up + (n - .5) * .16)); c.lerp(G.scoria, smooth(.42, .66, up + (m - .5) * .2) * .75); c.lerp(G.basalt, smooth(.72, .8, up) * .6);
  if (wall > .1) c.lerp(G.basalt, wall * .85); c.lerp(s.isle ? G.coral : G.sand, smooth(2.6, 1.5, t + (n - .5) * 1.3)); if (!s.isle) c.lerp(G.sandLight, smooth(2.6, 1.5, t) * smooth(.45, .8, n) * .7);
  c.lerp(G.crust, smooth(3, 1, lava + (n - .5) * .8)); if (s.worn) c.lerp(G.path, s.worn * .85);
  if (h < .1) { c.lerp(G.bed, smooth(.02, -.45, h)); if (h < -.6) c.lerp(G.bedDark, smooth(.45, .75, patch) * .55 + smooth(-2.2, -4.5, h) * .5); }
  return c;
}
// The lava: a bright river with a dark skin that cracks as it moves, and a lake of it in the crater.
export function lavaFlow(sea) {
  const V = EMBER.volcano, P = EMBER.lava.path, N = 44, pos = [], uv = [], idx = [], across = 6, len = P.slice(1).reduce((a, p, i) => [...a, a.at(-1) + Math.hypot(p[0] - P[i][0], p[1] - P[i][1])], [0]), all = len.at(-1);
  const at = s => { let i = 1; while (i < P.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1]), a = P[i - 1], b = P[i], l = len[i] - len[i - 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i <= N; i++) { const s = 3.2 + i / N * (all - 3.2), [x, z, tx, tz] = at(s), f = s / all, w = lerp(...EMBER.lava.w, smooth(.45, .72, f)) + .9 * smooth(0, .1, f); const W = w * (1 - .85 * smooth(.9, 1, f) ** 2); let y = 0; for (let k = -2; k <= 2; k++) y = Math.max(y, height(x - tz * k * .4, z + tx * k * .4)); const end = lay(x, z).e; y = Math.max(y + .42, end > 0 ? .5 * smooth(0, 4, end) - .1 : -.1 + .3 * Math.max(-4, end));
    for (let j = 0; j <= across; j++) { const o = (j / across * 2 - 1); pos.push(x - tz * o * W, y - o * o * .12, z + tx * o * W); uv.push(o, s); if (i < N && j < across) { const q = i * (across + 1) + j; idx.push(q, q + 1, q + across + 1, q + 1, q + across + 2, q + across + 1); } } }
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.time, uNoise: U.noise, uTint: sea.uTint, uNight: sea.uNight, uFog: sea.uFog, cH: sea.cH, uFar: sea.uFar, uFlow: { value: 1 } },
    vertexShader: 'varying vec2 vU; varying vec3 vP; varying float vD; void main(){ vU = uv; vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float uTime, uNight, uFar, uFlow; uniform sampler2D uNoise; uniform vec3 uTint, cH; uniform vec2 uFog; varying vec2 vU; varying vec3 vP; varying float vD;
      void main(){ float t = uTime * .02 * uFlow; vec4 a = texture2D(uNoise, vec2(vU.x * .16, vU.y * .055 - t)), b = texture2D(uNoise, vec2(vU.x * .4 + a.g * .3, vU.y * .16 - t * 2.2)), d = texture2D(uNoise, vec2(vU.x * .8, vU.y * .3 - t * 3.) + a.rb * .3);
        float heat = smoothstep(.5, .78, a.r * .55 + b.g * .5 + (1. - abs(vU.x)) * .08), crack = smoothstep(.045, .0, abs(d.r - .5)) * .7;
        vec3 crust = mix(vec3(.09, .06, .07), vec3(.2, .1, .09), d.g) * mix(vec3(1.), uTint, .7), glow = mix(vec3(.62, .035, .008), vec3(.95, .2, .02), smoothstep(.2, .8, heat + crack * .3)); glow = mix(glow, vec3(1., .5, .12), smoothstep(.8, 1.2, heat + b.b * .3));
        float k = clamp(max(heat, crack * .85) * smoothstep(.97, .62, abs(vU.x) + (a.g - .5) * .3), 0., 1.); vec3 c = mix(mix(crust, vec3(.016, .013, .013) * uTint, smoothstep(.5, .85, abs(vU.x) + (d.g - .5) * .35)), glow * (1.05 + .25 * uNight) * (.94 + .06 * sin(uTime * 1.7 + vU.y * .6)), k);
        c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD) * uFar * (1. - k * .5)); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
  const pool = new THREE.CircleGeometry(V.lip - .3, 26).rotateX(-Math.PI / 2), pu = pool.attributes.uv; for (let i = 0; i < pu.count; i++) pu.setXY(i, (pu.getX(i) - .5) * 1.5, pu.getY(i) * 9);
  const still = mat.clone(); still.uniforms = { ...mat.uniforms, uFlow: { value: .35 } }; const lake = new THREE.Mesh(pool, still); lake.position.set(V.at[0], V.top * (1 - V.lip / V.r) ** 1.55 - 2.2, V.at[1]);
  return [new THREE.Mesh(g, mat), lake];
}
