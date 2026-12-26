import * as THREE from 'three';
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const angleTo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const pickWeighted = o => {
  let r = Math.random() * Object.values(o).reduce((a, b) => a + b, 0);
  for (const k in o) if ((r -= o[k]) <= 0) return k;
  return Object.keys(o)[0];
};
export const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b);
};
export const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Values shared by every custom shader.
export const U = {
  time: { value: 0 }, player: { value: new THREE.Vector3() }, noise: { value: null }, fade: { value: 1 }, thin: { value: new THREE.Vector2(7, 14) },
};

// Whatever stands between the camera and the angler thins out. Off (U.fade 0) for close-ups.
export function thin(s) {
  s.uniforms.uFade = U.fade; s.uniforms.uThin = U.thin;
  s.fragmentShader = 'uniform float uFade; uniform vec2 uThin;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (vViewPosition.z < uThin.y && uFade > 0.) { float k = mix(1., smoothstep(uThin.x, uThin.y, vViewPosition.z), uFade), n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))); if (n > k) discard; }`);
}
// Join simple shapes, each with its own colour, into one mesh: one prop is one draw call.
export function merge(list) {
  let n = 0; const parts = list.map(g => { const p = g.index ? g.toNonIndexed() : g; n += p.attributes.position.count; return p; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array, o); nor.set(p.attributes.normal.array, o);
    if (p.attributes.color) col.set(p.attributes.color.array, o); else col.fill(1, o, o + p.attributes.position.array.length);
    o += p.attributes.position.array.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export function tint(g, color, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], shade = .16 } = {}) {
  M.compose(new THREE.Vector3(...at), Q.setFromEuler(E.set(...rot)), new THREE.Vector3(...scale));
  g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M);
  const p = g.attributes.position, c = new Float32Array(p.count * 3); C.set(color);
  g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = Math.max(.001, g.boundingBox.max.y - y0);
  for (let i = 0; i < p.count; i++) { // darker toward the base: painted-on shading
    const s = 1 - shade + shade * 1.3 * (p.getY(i) - y0) / h;
    c[i * 3] = C.r * s; c[i * 3 + 1] = C.g * s; c[i * 3 + 2] = C.b * (s * .8 + .2);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export const box = (w, h, d, color, o) => tint(new THREE.BoxGeometry(w, h, d), color, o);
export const cyl = (a, b, h, color, o, seg = 8) => tint(new THREE.CylinderGeometry(a, b, h, seg), color, o);
export const ball = (r, color, o, seg = 10) => tint(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), color, o);
export const cone = (r, h, color, o, seg = 8) => tint(new THREE.ConeGeometry(r, h, seg), color, o);
export const blob = (r, color, o, detail = 1) => tint(new THREE.IcosahedronGeometry(r, detail), color, o);

export function paintTexture(size, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = size[0]; c.height = size[1];
  draw(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// Tiling soft noise, used by the water and the drifting cloud shadows.
export function noiseTexture(n = 128) {
  const d = new Uint8Array(n * n * 4);
  const per = (x, y, f, s) => { const X = x / n * f, Y = y / n * f, i = Math.floor(X), j = Math.floor(Y), u = smooth(0, 1, X - i), v = smooth(0, 1, Y - j), h = (a, b) => hash((a % f) + s, (b % f) + s * 3); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < 4; k++)
    d[(y * n + x) * 4 + k] = 255 * (.55 * per(x, y, 5, k * 17 + 3) + .3 * per(x, y, 11, k * 17 + 5) + .15 * per(x, y, 23, k * 17 + 9));
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
