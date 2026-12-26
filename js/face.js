// A mouth and eyelids for the angler. The 3D file has only a painted face, so these are small patches that follow its
// curve and ride on the head; a shader draws them, and every expression is a handful of numbers that ease into each other.
import * as THREE from 'three';
import { CHARACTER } from './config.js';
import { damp, lerp, smooth, rand, clamp } from './util.js';

// smile: corners up (below 0, down). wide: how wide. open: how far open. round: toward an "oh".
// side: one corner lifted on its own, for a half smile. lid: eyes closing. merry: cheeks pushing the eyes into smiling arcs.
const mood = (smile, wide, open = 0, round = 0, lid = 0, merry = 0, side = 0) => ({ smile, wide, open, round, lid, merry, side });
export const MOODS = {
  calm: mood(.12, .46, 0, 0, 0, 0, .45), glad: mood(.85, .62, .3, 0, 0, .25), keen: mood(.28, .42), brave: mood(.02, .52, .2, 0, 0, .18), content: mood(.6, .5, 0, 0, .22, .1),
  yawn: mood(0, .3, .62, .85, .8), oh: mood(0, .24, .42, 1), oops: mood(-.1, .27, .5, 1), sheepish: mood(-.42, .4),
};
// The catch, from a quiet smile (0) to pure delight (1). t: seconds of holding it up; at the very top the eyes laugh shut now and then.
export function joy(k, t = 0) { return mood(lerp(.72, .95, k), lerp(.56, .82, k), .54 * smooth(.08, 1, k), 0, 0, k > .85 && t % 4.2 < 2.4 ? 1 : .36 * smooth(.3, .85, k)); }
// How exciting a catch is: a rare kind, a big one for its kind (0 to 3 medals) and a first meeting all add up.
export const thrill = (rarity, medal, first) => clamp(((rarity - 1) * 1.15 + medal * .75 + (first ? 1.1 : 0)) / 4.6, 0, 1);

export class Face {
  constructor(group, mesh, head) {
    const F = CHARACTER.face; this.now = { ...MOODS.calm }; this.blink = 2; this.u = { uMouth: { value: new THREE.Vector4() }, uSide: { value: 0 }, uEyes: { value: new THREE.Vector2() }, uSkin: { value: new THREE.Color(F.skin) } };
    group.updateMatrixWorld(true); const back = head.matrixWorld.clone().invert(), pos = [], nor = [], at = [], idx = [];
    const patches = [[...F.mouth, F.size, .72, 0], ...F.eyes.map(e => [...e, F.eye, 1, 1])], tris = this.front(mesh, patches), v = new THREE.Vector3(), n = new THREE.Vector3(), N = new THREE.Matrix3().getNormalMatrix(back);
    for (const [cx, cy, s, tall, kind] of patches) {
      const W = 16, H = 12, o = pos.length / 3; for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const x = i / W * 2 - 1, y = (j / H * 2 - 1) * tall; this.drop(tris, cx + x * s, cy + y * s, v, n); v.addScaledVector(n, kind ? .0032 : .002).applyMatrix4(back); n.applyMatrix3(N).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); at.push(x, y, kind); }
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = o + j * (W + 1) + i; idx.push(a, a + 1, a + W + 1, a + 1, a + W + 2, a + W + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx); for (const [k, a] of [['position', pos], ['normal', nor], ['aAt', at]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
    const m = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u); s.vertexShader = 'attribute vec3 aAt; varying vec3 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAt = aAt;');
      s.fragmentShader = `uniform vec4 uMouth; uniform float uSide; uniform vec2 uEyes; uniform vec3 uSkin; varying vec3 vAt;
        vec4 over(vec4 a, vec3 c, float k){ float o = k + a.a * (1. - k); return vec4(o > 0. ? (c * k + a.rgb * a.a * (1. - k)) / o : c, o); }
        vec4 mouth(vec2 p, float px){
          float smile = uMouth.x, w = uMouth.y, open = uMouth.z, rnd = uMouth.w, t = (p.x - uSide * .37) / w, q = max(0., t + .45) / 1.45, e = sqrt(max(0., 1. - t * t));
          float mid = smile * (.36 * min(t * t, 1.4) - .17) * (.4 + w * .8) + uSide * (.36 * q * q - .25), top = mid + open * mix(.1, .5, rnd) * e, low = mid - open * mix(.9, .5, rnd) * e;
          vec4 c = vec4(uSkin, 1. - smoothstep(.6, 1., length((p + vec2(0., .1)) / vec2(1., .56)))); float slope = 1. / sqrt(1. + pow(2. * smile * .36 * (.4 + w * .8) * t / w + uSide * .5 * q / w, 2.));
          float in_ = smoothstep(px, -px, max(p.y - top, low - p.y) * slope) * step(abs(t), 1.) * smoothstep(.02, .08, open);
          vec3 deep = mix(vec3(.16, .035, .04), vec3(.62, .17, .15), smoothstep(.1, -.12, (p.y - low) / max(open, .1) - .28 + t * t * .3)); // the tongue, then the dark
          deep = mix(deep, vec3(1.12, 1.05, .96), smoothstep(px, -px, top - .17 * min(1., open * 2.2) * (1. - t * t * .35) - p.y) * (1. - smoothstep(.1, .4, rnd)) * smoothstep(.12, .22, open)); // upper teeth
          c = over(c, deep, in_);
          float thick = (.044 + .016 * (1. - open)) * (.45 + .55 * e) * step(abs(t), 1.06), d = min(abs(p.y - top), mix(9., abs(p.y - low), step(.05, open))) * slope;
          c = over(c, vec3(.2, .055, .04), smoothstep(thick + px, thick - px, d) * smoothstep(1.06, .96, abs(t)));
          float lip = smoothstep(.1, .0, abs(p.y - (low - .15)) ) * smoothstep(.55, .0, abs(p.x)); return over(c, uSkin * vec3(.8, .62, .56), lip * .22 * (1. - open)); /* a hint of a lower lip */
        }
        vec4 eye(vec2 p, float px){
          float lid = uEyes.x, merry = uEyes.y, r = length(p), inside = smoothstep(1., .9, r), x2 = p.x * p.x; vec4 c = vec4(uSkin, 0.);
          float up = mix(1.05, -.6, lid) - x2 * mix(.55, -.35, lid), low = mix(-1.05, .42, merry) - x2 * mix(-.4, .75, merry); up = mix(up, min(up, low), smoothstep(.72, .95, merry));
          c = over(c, uSkin, inside * smoothstep(-px, px, p.y - up) * smoothstep(.0, .06, lid + smoothstep(.72, .8, merry))); c = over(c, uSkin, inside * smoothstep(px, -px, p.y - low) * smoothstep(.0, .08, merry));
          float shut = max(smoothstep(.02, .2, lid), smoothstep(.72, .95, merry)), line = .085 * (1. - x2 * .6);
          c = over(c, vec3(.03, .012, .01), smoothstep(line + px, line - px, abs(p.y - up)) * shut * smoothstep(.84, .74, abs(p.x))); return over(c, uSkin * vec3(.55, .4, .35), smoothstep(.05 + px, .05 - px, abs(p.y - low)) * smoothstep(.05, .3, merry) * (1. - smoothstep(.72, .95, merry)) * .55 * smoothstep(.85, .6, abs(p.x)));
        }\n` + s.fragmentShader.replace('#include <color_fragment>', '{ float px = max(length(fwidth(vAt.xy)) * .6, .004); vec4 f = vAt.z < .5 ? mouth(vAt.xy, px) : eye(vAt.xy, px); if (f.a < .004) discard; diffuseColor = f; }');
    };
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = .6; head.add(this.mesh);
  }
  // The triangles of the face near the patches, in the pose the file was made in.
  front(mesh, patches) {
    const G = mesh.geometry, ix = G.index, P = G.attributes.position, V = [], out = []; for (let i = 0; i < P.count; i++) V.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    const a = new THREE.Vector3(), b = new THREE.Vector3(), soft = {}, key = p => p.toArray().map(q => Math.round(q * 2000)).join();
    for (let t = 0; t < ix.count; t += 3) { const q = [0, 1, 2].map(k => V[ix.getX(t + k)]); if (!patches.some(([x, y, s]) => q.some(p => Math.hypot(p.x - x, p.y - y) < s * 2.5) || Math.hypot((q[0].x + q[1].x + q[2].x) / 3 - x, (q[0].y + q[1].y + q[2].y) / 3 - y) < s * 2)) continue; a.subVectors(q[1], q[0]).cross(b.subVectors(q[2], q[0])); if (a.z <= 0) continue; for (const p of q) (soft[key(p)] ??= new THREE.Vector3()).add(a); out.push(q); }
    for (const k in soft) soft[k].normalize(); return out.map(q => ({ q, n: q.map(p => soft[key(p)]) }));
  }
  // Straight back from the front onto the face.
  drop(tris, x, y, v, n) {
    v.set(x, y, -9); for (const { q: [a, b, c], n: [i, j, k] } of tris) { const d = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y), l = ((b.y - c.y) * (x - c.x) + (c.x - b.x) * (y - c.y)) / d, m = ((c.y - a.y) * (x - c.x) + (a.x - c.x) * (y - c.y)) / d, o = 1 - l - m; if (l < -1e-3 || m < -1e-3 || o < -1e-3) continue; const z = l * a.z + m * b.z + o * c.z; if (z > v.z) { v.z = z; n.set(0, 0, 0).addScaledVector(i, l).addScaledVector(j, m).addScaledVector(k, o).normalize(); } }
    if (v.z < -1) { v.z = 0; n.set(0, 0, 1); }
  }
  update(dt, want, quick = 9) {
    const N = this.now; for (const k in N) N[k] = damp(N[k], want[k], quick, dt); if ((this.blink -= dt) < -.16) this.blink = Math.random() < .18 ? .16 : rand(2, 5);
    const shut = this.blink < 0 ? Math.sin(clamp(-this.blink / .16, 0, 1) * Math.PI) : 0; this.u.uMouth.value.set(N.smile, N.wide, N.open, N.round); this.u.uSide.value = N.side; this.u.uEyes.value.set(Math.max(N.lid, shut * (1 - smooth(.5, .8, N.merry))), N.merry);
  }
}
