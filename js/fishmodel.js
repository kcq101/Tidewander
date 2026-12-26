// Builds any fish from its entry in data/fish.js: a painted body, fins and eyes.
// The nose points to -x and the side you see faces +z. Length is 1.
import * as THREE from 'three';
import { FISH } from './data/fish.js';
import { paintTexture, seeded, lerp, clamp, smooth, merge, ball, cone } from './util.js';

const profile = (pts, u) => { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, y0] = pts[i - 1], [b, y1] = pts[i], t = (u - a) / (b - a), s = t * t * (3 - 2 * t); return lerp(y0, y1, lerp(t, s, .55)); } return pts.at(-1)[1]; };
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

function skin(f, id) {
  const p = f.paint, r = seeded(id.length * 99);
  return paintTexture([512, 256], (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.back); g.addColorStop(.26, p.back); g.addColorStop(.46, p.side); g.addColorStop(.68, p.side); g.addColorStop(.86, p.belly); g.addColorStop(1, p.belly);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const y = r() * H, t = y / H, base = t < .36 ? p.back : t < .74 ? p.side : p.belly; c.globalAlpha = .3; c.fillStyle = mix(base, r() < .5 ? '#ffffff' : p.back, .12 + r() * .16); c.beginPath(); c.ellipse(r() * W, y, 8 + r() * 22, 2 + r() * 4, -.12, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (p.band) { const k = c.createLinearGradient(0, 92, 0, 164); k.addColorStop(0, p.band + '00'); k.addColorStop(.5, p.band); k.addColorStop(1, p.band + '00'); c.globalAlpha = .8; c.fillStyle = k; c.fillRect(20, 92, W - 20, 72); c.globalAlpha = 1; }
    if (p.scales) { c.strokeStyle = 'rgba(255,255,255,.17)'; c.lineWidth = 1.4; for (let y = 60; y < 200; y += 9) for (let x = 110; x < W - 12; x += 11) { c.beginPath(); c.arc(x + (y / 9 % 2) * 5.5, y, 6, -1.3, 1.3); c.stroke(); } }
    if (p.stripes) { c.strokeStyle = p.stripes.color; c.lineCap = 'round'; for (let i = 0; i < p.stripes.count; i++) { const y = 58 + i * 17.5; c.lineWidth = 6.2 - i * .35; let x = 118 + i * 3; while (x < 500) { const l = 30 + r() * 95; c.globalAlpha = .78; c.beginPath(); c.moveTo(x, y + r() * 2 - 1); c.quadraticCurveTo(x + l / 2, y + r() * 4 - 2, Math.min(504, x + l), y + r() * 2 - 1); c.stroke(); x += l + (r() < .3 ? 11 : 5); } } }
    if (p.bars) { for (let i = 0; i < p.bars.count; i++) { const x = 150 + i * 58; c.globalAlpha = .55; c.fillStyle = p.bars.color; c.beginPath(); c.ellipse(x, 128, 10 + r() * 6, 38 + r() * 14, .1, 0, 7); c.fill(); } }
    if (p.spots) for (let i = 0; i < p.spots.count; i++) { const x = 60 + r() * 440, y = 14 + r() * (p.spots.ring ? 228 : 130), s = 3 + r() * (p.spots.ring ? 9 : 4); if (p.spots.ring) { c.globalAlpha = .6; c.fillStyle = p.spots.ring; c.beginPath(); c.arc(x, y, s + 3.5, 0, 7); c.fill(); } c.globalAlpha = .75; c.fillStyle = p.spots.color; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
    if (p.flecks) { c.fillStyle = p.flecks.color; for (let y = 46; y < 214; y += 14) for (let x = 124; x < 500; x += 15) { c.globalAlpha = .3 + r() * .5; c.beginPath(); c.ellipse(x + (y / 14 % 2) * 7, y, 3.6, 2.2, 0, 0, 7); c.fill(); } }
    if (p.crown) { const k = c.createRadialGradient(70, 20, 4, 70, 20, 95); k.addColorStop(0, p.crown); k.addColorStop(1, 'rgba(63,143,196,0)'); c.globalAlpha = .95; c.fillStyle = k; c.fillRect(0, 0, 190, 130); }
    // gill cover and mouth
    c.globalAlpha = .4; c.strokeStyle = mix(p.back, '#1c1a20', .5); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(82, 128, 44, -1.05, 1.15); c.stroke();
    c.globalAlpha = .75; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 142); c.quadraticCurveTo(22, 152, f.teeth ? 42 : 30, 170); c.stroke();
    if (f.teeth) { c.globalAlpha = 1; c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const x = 6 + i * 6.4, y = 143 + i * 3.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5.5, y + 2); c.lineTo(x + 1.5, y + 11); c.fill(); } }
  }, false);
}
function bodyGeometry(b, puff = 0) {
  const N = 40, R = 22, L = 1 - b.tail.len, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N; let t = profile(b.top, u), m = profile(b.bottom, u);
    if (puff) { const k = Math.sqrt(Math.max(0, 1 - ((u - .47) / .5) ** 2)); t = lerp(t, Math.max(t, puff * k), 1); m = Math.max(m, puff * 1.05 * k); }
    const w = (t + m) / 2 * (puff ? 1 : b.thick);
    for (let j = 0; j <= R; j++) { const a = j / R * 6.28318, cs = Math.cos(a), sn = Math.sin(a); pos.push(-.5 + u * L, cs * (cs > 0 ? t : m), Math.sign(sn) * Math.abs(sn) ** .9 * w); uv.push(u, cs * .5 + .5); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, c = a + R + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function fins(f, puffed) {
  const b = f.body, L = 1 - b.tail.len, p = [], c = [], dark = new THREE.Color(f.paint.fin).multiplyScalar(.62), light = new THREE.Color(f.paint.fin).lerp(new THREE.Color('#fff'), .22), k = new THREE.Color();
  const v = (x, y, z, t) => { p.push(x, y, z); k.copy(dark).lerp(light, t); c.push(k.r, k.g, k.b); };
  const strip = (n, at) => { for (let i = 0; i < n; i++) { const [a, A] = at(i / n), [q, Q] = at((i + 1) / n), s = i % 2 ? .25 : 0; v(...a, s); v(...q, s); v(...A, .75 + s); v(...q, s); v(...Q, .75 + s); v(...A, .75 + s); } };
  for (const n of b.fins) {
    if (n.on === 'side') { for (const s of [1, -1]) strip(7, t => { const a = -.75 + t * 1.35, x = -.5 + n.from * L, w = b.thick * profile(b.top, n.from) * .96 + (puffed ? b.puff * .8 : 0), l = n.len * (.75 + .25 * Math.sin(t * 3.14)); return [[x + t * .012, -.02 - t * .02, s * w], [x + Math.cos(a) * l, -.02 - Math.sin(a) * l * .8, s * (w + l * .45)]]; }); continue; }
    const s = n.on === 'top' ? 1 : -1, pr = n.on === 'top' ? b.top : b.bottom;
    strip(n.kind === 'fringe' ? 26 : 12, t => { const u = lerp(n.from, n.to, t), y = profile(pr, u) * .93, j = Math.round(t * 12) % 2;
      const h = n.h * { spiny: Math.sqrt(Math.sin(Math.min(1, t * .85 + .12) * 3.14)) * (j ? 1.05 : .82), soft: (1 - t * .55) * smooth(0, .25, t + .12), sweep: 1 - t * .85, fringe: Math.sin(t * 3.14) ** .7 * (Math.round(t * 26) % 2 ? 1 : .86) }[n.kind];
      return [[-.5 + u * L, s * y, 0], [-.5 + u * L + n.h * (.35 + t * .35), s * (y + h), 0]]; });
  }
  if (b.barbels) for (const [u, l] of b.barbels) for (const s of u > .03 && b.barbels.length === 1 ? [0] : [-.02, .02]) { const x = -.5 + u * L, y = -profile(b.bottom, u) * .95; v(x - .006, y, s, .1); v(x + .008, y, s, .1); v(x + l * .35, y - l, s * 1.6, .6); } // whiskers
  const T = b.tail, x0 = -.5 + L - .012, h0 = profile(b.top, 1);
  strip(14, t => { const s = t * 2 - 1, q = Math.abs(s); return [[x0, s * h0 * .95, 0], [x0 + T.len * (1 - T.fork * (1 - q) * .85 - (T.fork < 0 ? -T.fork * q * q * .5 : 0)) + (T.streamer && s > .8 ? T.streamer : 0), s * T.spread, 0]]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const swim = (m, u) => { m.onBeforeCompile = s => { s.uniforms.uSwim = u; s.vertexShader = 'uniform vec2 uSwim;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float k = position.x + .5; transformed.z += sin(position.x * 5. - uSwim.x) * uSwim.y * k * k; }'); }; m.customProgramCacheKey = () => 'swim'; return m; };

export function makeFish(id) {
  const f = FISH[id], b = f.body, g = new THREE.Group(), u = { value: new THREE.Vector2(0, .1) };
  const body = bodyGeometry(b), bm = swim(new THREE.MeshPhongMaterial({ map: skin(f, id), emissive: 0x4a4a4a, specular: 0x555048, shininess: 28 }), u);
  bm.emissiveMap = bm.map;
  if (b.puff) { const q = bodyGeometry(b, b.puff); body.morphAttributes.position = [q.attributes.position]; body.morphAttributes.normal = [q.attributes.normal]; }
  const mesh = new THREE.Mesh(body, bm); g.add(mesh);
  const fm = swim(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x181818 }), u); g.add(new THREE.Mesh(fins(f), fm));
  const eyes = new THREE.Group(), L = 1 - b.tail.len, eu = .13, ey = profile(b.top, eu) * .38, r = b.puff ? .04 : .027, vm = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xffffff, shininess: 90 });
  const eye = (x, y, z, s) => { const e = new THREE.Mesh(merge([ball(r, 0xfffdf4, { scale: [1, 1, .6], shade: 0 }, 12), ball(r * .8, f.paint.eye, { at: [0, 0, r * .24], scale: [1, 1, .6], shade: 0 }, 12), ball(r * .48, 0x1a1518, { at: [0, 0, r * .52], scale: [1, 1, .5], shade: 0 }, 10), ball(r * .17, 0xffffff, { at: [-r * .2, r * .26, r * .74], shade: 0 }, 6)]), vm); e.position.set(x, y, z * s); if (s < 0) e.rotation.y = Math.PI; eyes.add(e); return e; };
  const w = profile(b.top, eu) * b.thick;
  if (b.bothEyes) { eye(-.5 + .1 * L, .035, w * 1.05, 1); eye(-.5 + .17 * L, .085, w * 1.15, 1); } else { eye(-.5 + eu * L, ey, w * .88, 1); eye(-.5 + eu * L, ey, w * .88, -1); }
  g.add(eyes);
  let spikes;
  if (b.puff) { const list = [], n = 90; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), d = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q); if (d.x < -.75 || d.x > .8) continue; const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); list.push(cone(.009, .045, 0xfff6dd, { at: [-.5 + .47 * L + d.x * .43, d.y * .305, d.z * .305], rot: [e.x, e.y, e.z], shade: 0 }, 5)); } spikes = new THREE.Mesh(merge(list), new THREE.MeshLambertMaterial({ vertexColors: true })); spikes.visible = false; g.add(spikes); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  g.userData = {
    swim: (t, amp) => u.value.set(t, amp), blink: k => eyes.children.forEach(e => e.scale.y = Math.max(.08, k)),
    hue: c => { bm.color.set(c); bm.emissive.set(c).multiplyScalar(.09); },
    puff: k => { if (!b.puff) return; mesh.morphTargetInfluences[0] = k; spikes.visible = k > .55; spikes.scale.setScalar(.86 + .14 * k); eyes.position.z = 0; eyes.children[0].position.z = lerp(w * .88, b.puff * .72, k); eyes.children[1].position.z = -lerp(w * .88, b.puff * .72, k); eyes.children.forEach(e => e.position.y = lerp(ey, ey + .035, k)); },
  };
  return g;
}
// A flat outline for icons, facing left.
export function outline(id) {
  const b = FISH[id].body, L = 1 - b.tail.len, P = [], n = 18, x = u => (4 + u * 92).toFixed(1), y = v => (30 - v * 92).toFixed(1);
  for (let i = 0; i <= n; i++) P.push(x(i / n * L) + ' ' + y(profile(b.top, i / n) + (b.fins.filter(f => f.on === 'top' && i / n > f.from && i / n < f.to).length ? .035 : 0)));
  P.push(x(1) + ' ' + y(b.tail.spread), x(1 - Math.max(.0, b.tail.fork) * b.tail.len * .8) + ' ' + y(0), x(1) + ' ' + y(-b.tail.spread));
  for (let i = n; i >= 0; i--) P.push(x(i / n * L) + ' ' + y(-profile(b.bottom, i / n) - (b.fins.filter(f => f.on === 'bottom' && i / n > f.from && i / n < f.to).length ? .035 : 0)));
  return 'M' + P.join('L') + 'Z';
}
export const fishLength = inches => .5 + inches * .029; // world units: gently compressed so small fish still read
