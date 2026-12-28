// How the lake looks: still, deep water that takes on the color of the sky at a low angle. Also the mist, and the fall in the tarn.
import * as THREE from 'three';
import { LAKE } from './data/lake.js';
import { LEVEL, shore } from './lake.js';
import { height } from './terrain.js';
import { near, inland } from './river.js';
import { U, smooth, lerp } from './util.js';

const MAP = { x: -176, z: -8, w: 126, d: 126 };
export function lakeWater(sea) { // sea: the bay's uniforms, so all waters share the hour, the weather and the fog
  const n = 252, data = new Uint16Array(n * n * 2), half = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = MAP.x + (i + .5) * MAP.w / n, z = MAP.z + (j + .5) * MAP.d / n, o = (j * n + i) * 2, { e } = shore(x, z), ours = e < 3 && inland(x, z) > .5; let k = ours ? 1 : 0;
    if (ours && z < 30) { const r = near(x, z); k = smooth(-2.6, -.4, r.d - r.w); } // where the river's own ribbon ends
    data[o] = half(ours ? height(x, z) : 9); data[o + 1] = half(k);
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const C = LAKE.colors, col = c => ({ value: new THREE.Color(c) });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sea, uTime: U.time, uNoise: U.noise, uMap: { value: t }, cA: col(C.shallow), cB: col(C.mid), cC: col(C.deep), cF: col(C.foam) },
    vertexShader: `varying vec3 vP, vV; varying vec2 vU; varying float vD; void main(){ vP = position; vU = (position.xz - vec2(${MAP.x}., ${MAP.z}.)) / vec2(${MAP.w}., ${MAP.d}.); vV = cameraPosition - position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uTime; uniform sampler2D uNoise, uMap; uniform vec3 cA, cB, cC, cF, cH, uTint; uniform float uNight, uFar; uniform vec3 cS; uniform vec2 uFog; varying vec3 vP, vV; varying vec2 vU; varying float vD;
      void main(){ vec2 m = texture2D(uMap, vU).rg, p = vP.xz; float depth = vP.y - m.r; if (depth < -.06 || m.g < .01) discard;
        vec4 a = texture2D(uNoise, p * vec2(.035, .06) + uTime * vec2(.004, .007)), b = texture2D(uNoise, p * vec2(.075, .15) + vec2(-uTime * .009, uTime * .012) + a.rg * .1), s = texture2D(uNoise, p * vec2(.1, .36) + vec2(uTime * .008, -uTime * .011) + a.gb * .08);
        float dd = depth + (a.r - .5) * .8 * smoothstep(.1, 1.2, depth); vec3 c = mix(cA, cB, smoothstep(.05, 1.4, dd)); c = mix(c, cC, smoothstep(1.1, 3.8, dd)); c *= .92 + .16 * b.g;
        float cloud = smoothstep(.5, .66, texture2D(uNoise, p * .011 + uTime * vec2(.0045, .0016)).r); c *= mix(vec3(1.), vec3(.8, .86, .95), cloud);
        float net = smoothstep(.035, 0., abs(b.b - .5)) * smoothstep(1.6, .4, depth) * smoothstep(.08, .35, depth); c = mix(c, vec3(.93, 1., .92), net * .3);
        vec3 V = normalize(vV); float low = pow(1. - clamp(V.y, 0., 1.), 3.2), ruff = .55 + .9 * (s.r - .3); c *= uTint; c = mix(c, cS * vec3(.9, .97, 1.02), clamp(low * ruff, 0., .7));
        float dab = smoothstep(.62, .67, s.g) * smoothstep(.46, .6, a.b); c += vec3(.16, .2, .2) * uTint * dab * (1. - cloud * .6);
        float edge = smoothstep(.13, .06, depth + (b.r - .5) * .12) * .5; c = mix(c, cF * uTint, edge);
        float al = max(smoothstep(0., .1, depth) * mix(.55, .97, smoothstep(.1, 1.5, depth)), edge * smoothstep(-.02, .03, depth)) * m.g;
        if (uNight > .01) { vec2 g = p * .9 + a.rg * .4, i = floor(g), f = fract(g) - .5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5); c += vec3(.75, .85, 1.) * step(.9, h) * smoothstep(.14, .02, length(f + (vec2(fract(h * 71.), fract(h * 37.)) - .5) * .6)) * (.5 + .5 * sin(uTime * (1. + h * 2.) + h * 90.)) * uNight * smoothstep(.3, 1., depth) * .7; }
        c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD) * uFar); gl_FragColor = vec4(c, al);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.PlaneGeometry(MAP.w, MAP.d, 12, 12).rotateX(-Math.PI / 2).translate(MAP.x + MAP.w / 2, LEVEL + .03, MAP.z + MAP.d / 2), mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 1.1; return mesh;
}

// A bank of mist across the hidden cove: soft cards that drift and fade out when `k` goes to 0.
export function mistBank(sea) {
  const [mx, mz] = LAKE.mist.at, n = 26, pos = [], at = [], idx = []; let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const x = mx + (r() - .5) * 27, z = mz + 1 - r() * 11, w = 7 + r() * 6, y = LEVEL + .6 + r() * 3.4; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, z); at.push(a, b, w, i); } const k = i * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aAt', new THREE.Float32BufferAttribute(at, 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.time, uNoise: U.noise, cH: sea.cH, k: { value: 1 } },
    vertexShader: 'attribute vec4 aAt; uniform float uTime; varying vec2 u; varying float s, d; void main(){ u = aAt.xy; s = aAt.w; vec4 m = modelViewMatrix * vec4(position + vec3(sin(uTime * .13 + s) * 1.6, sin(uTime * .21 + s * 2.) * .3, 0.), 1.); d = -m.z; m.xy += aAt.xy * aAt.z * vec2(1., .5); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float uTime, k; uniform sampler2D uNoise; uniform vec3 cH; varying vec2 u; varying float s, d; void main(){ float n = texture2D(uNoise, u * .16 + vec2(s * .37 + uTime * .006, s * .21)).r, a = smoothstep(1., .15, length(u) + (n - .5) * .7) * smoothstep(2., 9., d) * .62 * k; if (a < .01) discard; gl_FragColor = vec4(mix(cH, vec3(1.), .28 * max(cH.r, .25)), a);\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}

// Water sliding down the back wall of the tarn.
export function tarnFall(sea) {
  const [cx, cz] = LAKE.tarn, z0 = cz - LAKE.tarn[3] - 1.6, pos = [], uv = [], idx = [], n = 18;
  for (let i = 0; i <= n; i++) { const t = i / n, z = lerp(z0 - 4.2, z0 + 1.5, t), y = Math.max(LEVEL, lerp(height(cx - 6, z), LEVEL, smooth(.55, 1, t))) + .22; for (const s of [-1, 0, 1]) { pos.push(cx - 6 + s * (1.1 + t * .5), y - Math.abs(s) * .12, z); uv.push(s, t * 5); } if (i) for (const c of [0, 1]) { const o = (i - 1) * 3 + c; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...sea, uTime: U.time, uNoise: U.noise }, vertexShader: 'varying vec2 u; varying float vD; void main(){ u = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float uTime; uniform sampler2D uNoise; uniform vec3 cH, uTint; uniform float uFar; uniform vec2 uFog; varying vec2 u; varying float vD; void main(){ float n = texture2D(uNoise, vec2(u.x * .3, u.y * .1 - uTime * .22)).r; vec3 c = mix(vec3(.3, .58, .66), vec3(.95, .99, 1.), smoothstep(.36, .62, n)) * uTint; c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD) * uFar); gl_FragColor = vec4(c, smoothstep(1., .7, abs(u.x) + (n - .5) * .5) * .92);\n#include <colorspace_fragment>\n}' })); m.renderOrder = 1.15; return m;
}
