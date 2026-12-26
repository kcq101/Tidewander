// How the swamp looks: dark still water with weed along the edges, bright in the lagoon and glass-clear in the Blue Eye, and the colors of its ground.
import * as THREE from 'three';
import { SWAMP } from './data/swamp.js';
import { shore, within } from './swamp.js';
import { height } from './terrain.js';
import { U, smooth, noise } from './util.js';

const G = Object.fromEntries(Object.entries(SWAMP.ground).map(([k, v]) => [k, new THREE.Color(v)]));
// s comes from terrain.js sample()
export function swampColor(s, x, z, c) {
  const { h, t, q, patch } = s, n = noise(x * .5, z * .5), m = noise(x * .17 + 20, z * .17);
  c.copy(G.moss).lerp(G.leaf, smooth(.4, .8, n) * .7).lerp(G.litter, smooth(.45, .75, m) * .6 + smooth(0, 8, q) * .15);
  c.lerp(G.mud, smooth(1.9, .5, t + (n - .5) * 1.8) * .85); if (s.rim > .1) c.lerp(G.rock, s.rim * smooth(.7, 1.8, h)).lerp(G.rockDark, s.rim * smooth(.45, .8, n) * .7);
  if (s.worn) c.lerp(G.path, s.worn * .9); c.lerp(G.silt, smooth(-.05, -.9, h)); if (s.spring && h < 0) c.lerp(G.rock, s.spring * .9); return c;
}
const MAP = { x: -40, z: 36, w: 116, d: 92 };
export function swampWater(sea) { // sea: the bay's uniforms, so all waters share the hour, the weather and the fog
  const w = 232, d = 184, data = new Uint16Array(w * d * 2), half = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const x = MAP.x + (i + .5) * MAP.w / w, z = MAP.z + (j + .5) * MAP.d / d, o = (j * w + i) * 2, ours = within(x, z) && shore(x, z).e < 3; data[o] = half(ours ? height(x, z) : 9); data[o + 1] = half(smooth(4.5, .5, shore(x, z).eye)); }
  const t = new THREE.DataTexture(data, w, d, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const C = SWAMP.colors, col = c => ({ value: new THREE.Color(c) });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sea, uTime: U.time, uNoise: U.noise, uMap: { value: t }, cA: col(C.shallow), cB: col(C.mid), cC: col(C.deep), cF: col(C.foam), cT: col(C.tea), cW: col(C.weed), cE: col(C.spring), cD: col(C.well) },
    vertexShader: `varying vec3 vP, vV; varying vec2 vU; varying float vD; void main(){ vP = position; vU = (position.xz - vec2(${MAP.x}., ${MAP.z}.)) / vec2(${MAP.w}., ${MAP.d}.); vV = cameraPosition - position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uTime; uniform sampler2D uNoise, uMap; uniform vec3 cA, cB, cC, cF, cT, cW, cE, cD, cH, uTint; uniform float uNight, uFar; uniform vec3 cS; uniform vec2 uFog; varying vec3 vP, vV; varying vec2 vU; varying float vD;
      void main(){ vec2 m = texture2D(uMap, vU).rg, p = vP.xz; float depth = vP.y - m.r; if (depth < -.05) discard;
        vec4 a = texture2D(uNoise, p * vec2(.04, .055) + uTime * vec2(.002, .0035)), b = texture2D(uNoise, p * vec2(.08, .13) + vec2(-uTime * .005, uTime * .007) + a.rg * .1), s = texture2D(uNoise, p * vec2(.1, .3) + vec2(uTime * .005, -uTime * .008) + a.gb * .08);
        float shade = 1. - smoothstep(17., 30., length((p - vec2(20., 84.)) * vec2(.72, 1.15))); shade = 1. - shade; // under the trees, away from the open lagoon, the water is brown as tea
        float dd = depth + (a.r - .5) * .7 * smoothstep(.1, 1.2, depth); vec3 c = mix(cA, cB, smoothstep(.05, 1.3, dd)); c = mix(c, cC, smoothstep(1., 3.6, dd)); c = mix(c, mix(cT * 1.5, cT * .62, smoothstep(.1, 1.7, dd)), shade * .68); c *= .92 + .16 * b.g;
        float cloud = smoothstep(.5, .66, texture2D(uNoise, p * .011 + uTime * vec2(.0045, .0016)).r); c *= mix(vec3(1.), vec3(.8, .86, .95), cloud);
        vec3 V = normalize(vV); float low = pow(1. - clamp(V.y, 0., 1.), 3.2), ruff = .5 + .9 * (s.r - .3);
        vec3 spring = mix(cE, cD, smoothstep(.7, 4.6, depth)); float net = smoothstep(.05, 0., abs(b.b - .5)) * smoothstep(4., .4, depth); spring = mix(spring, vec3(.86, 1., .97), net * .4); c = mix(c, spring, m.g);
        c *= uTint * mix(1., 1.12, m.g) ; c = mix(c, cS * vec3(.9, .97, .94), clamp(low * ruff, 0., .72) * (1. - m.g * .5));
        float dab = smoothstep(.63, .67, s.g) * smoothstep(.46, .6, a.b); c += vec3(.15, .18, .13) * uTint * dab * (1. - cloud * .6);
        // duckweed: a green skin that gathers where the water is shallow and nothing stirs it
        float grain = texture2D(uNoise, p * .9).g, w = smoothstep(.5, .57, texture2D(uNoise, p * .035 + 3.1).b + (grain - .5) * .22 + smoothstep(1.5, .1, depth) * .06 - .015 - (1. - shade) * .2) * smoothstep(.42, .5, texture2D(uNoise, p * vec2(.13, .19) + uTime * .001).g + (grain - .5) * .3) * (1. - m.g) * step(.03, depth); c = mix(c, cW * uTint * (.7 + .55 * grain) * mix(vec3(1.), vec3(.8, .86, .95), cloud), w * .88);
        float edge = smoothstep(.12, .05, depth + (b.r - .5) * .1) * .3; c = mix(c, cF * uTint, edge);
        float al = max(max(smoothstep(0., .1, depth) * mix(.6, mix(.97, .9, m.g), smoothstep(.1, 1.2, depth)), edge * smoothstep(-.02, .03, depth)), w * .9);
        if (uNight > .01) { vec2 g = p * .9 + a.rg * .4, i = floor(g), f = fract(g) - .5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5); c += vec3(.75, .9, .8) * step(.91, h) * smoothstep(.14, .02, length(f + (vec2(fract(h * 71.), fract(h * 37.)) - .5) * .6)) * (.5 + .5 * sin(uTime * (1. + h * 2.) + h * 90.)) * uNight * smoothstep(.3, 1., depth) * (1. - w) * .6; c += vec3(.02, .3, .34) * m.g * uNight * smoothstep(0., 2., depth) * .7; }
        c = mix(toneMapping(c), cH, smoothstep(uFog.x, uFog.y, vD) * uFar); gl_FragColor = vec4(c, al);
        #include <colorspace_fragment>
      }` });
  const g = new THREE.PlaneGeometry(MAP.w, MAP.d, 12, 10).rotateX(-Math.PI / 2).translate(MAP.x + MAP.w / 2, .02, MAP.z + MAP.d / 2), mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 1.1; return mesh;
}
