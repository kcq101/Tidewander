// How the river looks: a ribbon of water that streams downhill, foam around boulders, and the colors of the valley.
import * as THREE from 'three';
import { RIVER } from './data/river.js';
import { shore as lakeShore } from './lake.js';
import { samples as P, step as DS, rocks, valley } from './river.js';
import { U, smooth, noise } from './util.js';

const G = Object.fromEntries(Object.entries(RIVER.ground).map(([k, v]) => [k, new THREE.Color(v)]));
// s comes from terrain.js sample()
const PATH = new THREE.Color(0xa8946f);
export function valleyColor(s, x, z, c) {
  const { t, q, alt, patch, h } = s, n = noise(x * .5, z * .5), m = noise(x * .17 + 20, z * .17);
  c.copy(G.grass).lerp(G.grassWarm, smooth(.35, .8, n) * .55 + smooth(.55, .8, m) * .3).lerp(G.moss, smooth(.5, .2, m) * .55 + smooth(-2, 3, q) * .25);
  c.lerp(G.rock, smooth(2.2, 6, q + (n - .5) * 5) * .85); c.lerp(G.rockWarm, smooth(5, 10, alt) * smooth(.45, .7, m) * .6);
  c.lerp(G.snow, smooth(10.5, 13.5, alt + (n - .5) * 3 + patch * 1.5));
  if (s.worn) c.lerp(PATH, s.worn * .85); c.lerp(G.gravel, smooth(1.7, .5, t + (n - .5) * 1.6)); c.lerp(G.wet, smooth(.45, -.1, t) * .8); c.lerp(G.bed, smooth(-.3, -1.6, t));
  return c;
}

const NIGHT = `if (uNight > .01) { c += vec3(.02, .13, .16) * foam * uNight; } c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD));`;
export function riverWater(sea) { // sea: the bay's uniforms, so both waters share the hour, the weather and the fog
  const W = RIVER.water, col = c => ({ value: new THREE.Color(c) }), shared = { uTime: U.time, uNoise: U.noise, cF: col(W.foam), cH: sea.cH, uTint: sea.uTint, uNight: sea.uNight, uFog: sea.uFog };
  const COLS = 14, at = [], flow = [], idx = [], out = [], rows = []; // finer rows where it falls
  for (let i = 0; i < P.length - 1; i++) { const n = P[i].slope > .5 ? 5 : 1; for (let k = 0; k < n; k++) rows.push(i + k / n); }
  const churn = f => { let c = 0; for (let k = 0; k < 13; k++) { const p = P[Math.max(0, Math.floor(f) - k)]; c = Math.max(c, smooth(.6, 1.6, p.slope) * (1 - (k + f % 1) * DS / 6)); } return c; }; // 1 at the foot of a fall, fading out downstream
  const mesh = (pos, a, ix, mat, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); for (const [n, v, k] of a) g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.renderOrder = order; return m; };
  rows.forEach((f, j) => {
    const i = Math.floor(f), k = f - i, a = P[i], b = P[i + 1], L = n => a[n] + (b[n] - a[n]) * k, w = L('w') + .5;
    for (let c = 0; c <= COLS; c++) { const e = c / COLS * 2 - 1, o = e * w, x = L('x') + L('tz') * o, z = L('z') - L('tx') * o, y = L('lvl') + .04; at.push(x, y, z); flow.push(f * DS, o, L('v') + Math.max(0, L('slope')) * 2.2, Math.max(0, L('slope'))); const aside = lakeShore(x, z).e < .3 ? smooth(1, .55, Math.abs(e)) : 1; /* where a stream leaves for the lake, the river thins out instead of stopping at a line */ out.push(y - valley(x, z, 9), Math.min(1, f * DS / 2) * smooth(P.length - 4, P.length - 26, f) * aside, churn(f)); }
    if (j) for (let c = 0; c < COLS; c++) { const o = (j - 1) * (COLS + 1) + c, q = o + COLS + 1; idx.push(o, o + 1, q, o + 1, q + 1, q); }
  });
  const water = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...shared, cA: col(W.shallow), cB: col(W.mid), cC: col(W.deep) },
    vertexShader: 'attribute vec4 aFlow; attribute vec3 aOut; varying vec4 vF; varying vec3 vO; varying float vD; varying vec3 vP; void main(){ vF = aFlow; vO = aOut; vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
    // The pattern is carried along by the current in two overlapping turns, so it never stretches however long you watch.
    fragmentShader: `uniform float uTime; uniform sampler2D uNoise; uniform vec3 cA, cB, cC, cF, cH, uTint; uniform float uNight; uniform vec2 uFog; varying vec4 vF; varying vec3 vO; varying float vD; varying vec3 vP;
      vec4 carried(vec2 k, float seed){ float t = uTime * .4 + seed, a = fract(t), b = fract(t + .5); vec2 q = vF.xy; vec4 A = texture2D(uNoise, (q - vec2(vF.z * (a - .5) * 2.5, 0.)) * k + floor(t) * .37), B = texture2D(uNoise, (q - vec2(vF.z * (b - .5) * 2.5, 0.)) * k + floor(t + .5) * .37 + .5); return mix(A, B, abs(a * 2. - 1.)); }
      void main(){ float depth = vO.x, fast = smoothstep(.9, 2.2, vF.z), fall = smoothstep(.35, 1.1, vF.w);
        vec4 a = carried(vec2(.05, .11), 0.), b = carried(vec2(.075, .34), .3);
        vec3 c = mix(cA, cB, smoothstep(.05, .85, depth + (a.r - .5) * .5)); c = mix(c, cC, smoothstep(.7, 1.9, depth + (a.g - .5) * .5));
        float cloud = smoothstep(.5, .66, texture2D(uNoise, vP.xz * .011 + uTime * vec2(.0045, .0016)).r); c *= mix(vec3(1.), vec3(.78, .84, .94), cloud);
        float dab = smoothstep(.57, .63, b.r); c = mix(c, c * 1.25 + vec3(.08, .16, .15), dab * .55); c *= 1. - smoothstep(.58, .66, b.b) * .16;
        float net = smoothstep(.04, .0, abs(a.b - .5)) * smoothstep(1.4, .4, depth) * smoothstep(.06, .25, depth) * (1. - fast); c = mix(c, vec3(.93, 1., .9), net * .3);
        float white = smoothstep(.66 - fast * .16, .74 - fast * .14, b.g + fast * .05 + smoothstep(.02, .3, vF.w) * .12);
        float edge = smoothstep(.16, .06, depth + (a.a - .5) * .16) * .7;
        float sheet = smoothstep(.3, .62, texture2D(uNoise, vec2(vF.y * .42, vP.y * .06 + uTime * .5)).r) * .55 + .45;
        float foam = max(max(white * (.35 + .65 * fast), edge), fall * sheet); foam = max(foam, smoothstep(.72 - vO.z * .62, .9 - vO.z * .52, b.g * .7 + a.g * .3) * smoothstep(0., .2, vO.z) * (1. - fall)); /* lather under a fall, breaking up as it drifts off */ c = mix(c, cF, foam * .92);
        float al = max(smoothstep(0., .09, depth) * mix(.62, .95, smoothstep(.1, 1.1, depth)), foam * smoothstep(-.02, .03, depth)); al = max(al, fall); c *= uTint; ${NIGHT}
        gl_FragColor = vec4(c, al * vO.y);
        #include <colorspace_fragment>
      }` });
  const ribbon = mesh(at, [['aFlow', flow, 4], ['aOut', out, 3]], idx, water, 1.2);
  // A white collar and a long V below every boulder. The dark, smooth slot inside the V is where fish rest.
  const rp = [], ru = [], ri = []; rocks.forEach((o, n) => { const L = o.r * 6.2, w = o.r * 3.4; for (const [a, b] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { const d = a * L - o.r * 1.7, e = b * w / 2; rp.push(o.x + o.tx * d + o.tz * e, o.lvl + .07, o.z + o.tz * d - o.tx * e); ru.push(d / o.r, e / o.r, n); } const k = n * 4; ri.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); });
  const wake = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, uniforms: shared,
    vertexShader: 'attribute vec3 aR; varying vec3 vR; varying float vD; void main(){ vR = aR; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float uTime; uniform sampler2D uNoise; uniform vec3 cF, cH, uTint; uniform float uNight; uniform vec2 uFog; varying vec3 vR; varying float vD;
      void main(){ vec2 p = vR.xy; float n = texture2D(uNoise, vec2(p.x * .16 - uTime * .3, p.y * .25) + vR.z * .13).r, r = length(p);
        float collar = smoothstep(1.42 + (n - .5) * .5, 1.2, r) * smoothstep(.8, 1., r), arm = abs(abs(p.y) - (.95 + max(0., p.x) * .1)); float tail = smoothstep(.24, .05, arm + (n - .5) * .5) * smoothstep(4.4, .8, p.x) * step(0., p.x);
        float slick = smoothstep(.9, .2, abs(p.y)) * smoothstep(4., 1., p.x) * step(.5, p.x); float foam = max(collar, tail * .8); vec3 c = mix(vec3(.05, .24, .32), cF, foam) * uTint; ${NIGHT}
        gl_FragColor = vec4(c, max(foam * .85, slick * .22));
        #include <colorspace_fragment>
      }` });
  return [ribbon, mesh(rp, [['aR', ru, 3]], ri, wake, 1.4)];
}
