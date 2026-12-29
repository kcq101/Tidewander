// The mountain's song: vents that breathe a verse each through five stone pipes, five chimes to answer with, and the gate that listens.
// A low note comes from the longest pipe and makes a low jet; a high one from the shortest, and leaps. So it can be read with the sound off.
import * as THREE from 'three';
import { EMBER } from './data/ember.js';
import { VERSES, SONG } from './data/song.js';
import { ART } from './icons.js';
import { NOTE, tall, chimeGeometry, pipesGeometry, gatePillar } from './emberprops.js';
import { surface, obstacles } from './terrain.js';
import { U, damp, cyl, merge, rand } from './util.js';

const HZ = [261.63, 293.66, 329.63, 392, 440], BEAT = .62, PUFFS = 46, hue = n => '#' + NOTE[n].toString(16).padStart(6, '0');
export const strike = (audio, n, vol = .2, at = 0) => { const f = HZ[n]; audio.tone(f, { dur: 1.7, vol, at, echo: .5 }); audio.tone(f * 2.76, { dur: .5, vol: vol * .3, at }); audio.tone(f * 5.4, { dur: .1, vol: vol * .22, at }); };
const breathe = (audio, n, vol) => { audio.hush({ f: 900 + n * 500, to: 700 + n * 420, dur: BEAT * .95, vol: vol * .5, q: .7, attack: .05 }); audio.tone(HZ[n], { type: 'triangle', dur: BEAT * 1.25, vol: vol * .75, attack: .05, echo: .4 }); audio.tone(HZ[n] * 2, { dur: BEAT, vol: vol * .2, attack: .08 }); };
// Notes as bars: the taller, the higher. n = null leaves an empty place.
export const bars = (notes, { w = 15, h = 46, cls = '' } = {}) => `<svg class="bars ${cls}" viewBox="0 0 ${notes.length * w} ${h}">${notes.map((n, i) => n === null ? `<rect x="${i * w + 3}" y="${h - 7}" width="${w - 6}" height="4" rx="2" fill="currentColor" opacity=".35"/>` : `<rect x="${i * w + 2.500}" y="${h - 3 - (n + 1) * (h - 8) / 5}" width="${w - 5}" height="${(n + 1) * (h - 8) / 5}" rx="2.500" fill="${hue(n)}" stroke="rgba(20,30,34,.55)" stroke-width="1"/>`).join('')}</svg>`;

export class Chimes {
  // g: { scene, audio, fx, scale }
  constructor(g) {
    Object.assign(this, g); const mat = this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }), root = this.root = new THREE.Group(); this.scene.add(root); const add = (geo, x, y, z, turn = 0) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); m.rotation.y = turn; root.add(m); return m; };
    const [cx, cz] = EMBER.chimes.at, R = EMBER.chimes.r;
    this.stones = [0, 1, 2, 3, 4].map(n => { const a = (n - 2) * .5, x = cx + Math.sin(a) * R, z = cz - Math.cos(a) * R * .75 + .4, y = surface(x, z); obstacles.push({ x, z, r: .3, fixed: true }); return { n, x, y, z, m: add(chimeGeometry(n), x, y, z, -a), ring: 0 }; });
    const pipes = pipesGeometry(); this.vents = EMBER.vents.map(v => { const [x, z] = v.at, y = Math.min(surface(x, z), surface(x + 1, z), surface(x - 1, z)) - .04; for (const k of [-1.2, 0, 1.2]) obstacles.push({ x: x + Math.cos(v.turn) * k, z: z - Math.sin(v.turn) * k, r: .55, fixed: true }); add(pipes, x, y, z, v.turn); return { ...v, x, y, z, wait: rand(2, 6) }; });
    const [gx, gz] = EMBER.gate, post = gatePillar(); this.gate = [-1.95, -1.15, -.38, .38, 1.15, 1.95, -1.5, -.76, 0, .76, 1.5].map((k, i) => { const z = gz + (i > 5 ? .62 : 0), x = gx + k, m = add(post, x, 0, z, i * 1.3), y = surface(gx, gz) - .3 - (i * .37 % .8); m.position.y = y; m.scale.set(1, .8 + (i * .29 % .35), 1); return { m, y, i }; }); this.sunk = 0; this.open = false;
    this.mallet = new THREE.Mesh(merge([cyl(.035, .04, .9, 0x94704e, { at: [0, .45, 0], shade: 0 }, 7), cyl(.17, .17, .42, 0x221c28, { at: [0, .95, 0], rot: [0, 0, 1.57], shade: 0 }, 6), cyl(.175, .175, .07, 0xd9603a, { at: [0, .95, 0], rot: [0, 0, 1.57], shade: 0 }, 6)]), mat); this.mallet.visible = false; root.add(this.mallet);
    this.steam(); this.song = null; this.overlay();
  }
  // One plume of steam, moved to whichever pipe is singing.
  steam() {
    const g = new THREE.BufferGeometry(), s = new Float32Array(PUFFS * 3).map(() => Math.random()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 3));
    this.jet = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time, s: this.scale, uAt: { value: new THREE.Vector3() }, uRise: { value: 1 }, uOn: { value: 0 }, uC: { value: new THREE.Color() } },
      vertexShader: 'attribute vec3 seed; uniform float t, s, uRise, uOn; uniform vec3 uAt; varying float a; void main(){ float k = fract(seed.x + t * (1.1 + seed.y * .5)), e = 1. - (1. - k) * (1. - k); vec3 p = uAt + vec3((seed.y - .5) * (.12 + e * .5), e * uRise * (.75 + .25 * seed.z), (seed.z - .5) * (.12 + e * .5)); a = uOn * smoothstep(0., .08, k) * pow(1. - k, .8); vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = (.3 + e * .62) * s / -m.z; }',
      fragmentShader: 'uniform vec3 uC; varying float a; void main(){ float r = length(gl_PointCoord * 2. - 1.), k = a * smoothstep(1., .15, r) * .62; if (k < .01) discard; gl_FragColor = vec4(mix(vec3(1.), uC, .28), k); \n#include <colorspace_fragment>\n}' })); this.jet.frustumCulled = false; this.jet.renderOrder = 4; this.jet.visible = false; this.scene.add(this.jet);
  }
  top(v, n) { const x = (n - 2) * .62; return [v.x + Math.cos(v.turn) * x, v.y + tall(n) * .62 + .04, v.z - Math.sin(v.turn) * x]; }
  // A vent breathes its verse, `times` over. loud: close up, on purpose.
  sing(v, times = 1, loud = 1, done) { this.song = { v, notes: Array.from({ length: times }, (_, i) => i ? [null, ...VERSES[v.id]] : VERSES[v.id]).flat(), i: -1, t: 0, loud, done }; }
  set(open, now) { this.open = open; if (now) this.sunk = open ? 1 : 0; }

  // ---- playing: the camera faces the stones, and a thumb rings whichever one it touches
  overlay() {
    const e = this.panel = document.createElement('section'); e.id = 'song'; e.setAttribute('aria-label', 'Stone chimes'); document.querySelector('#game').before(e); this.playing = null;
    e.addEventListener('pointerdown', q => { if (!this.playing || q.target.closest('button')) return; q.preventDefault(); let b = null, d = 1e9; for (const s of this.stones) { const p = this.screen(s.x, s.y + tall(s.n) * .5, s.z), k = Math.abs(p.x - q.clientX); if (k < d) { d = k; b = s; } } if (d < innerWidth * .16) this.hit(b.n); });
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b || !this.playing) return; if ('close' in b.dataset) { this.audio.tap(); return this.stop(); } if ('undo' in b.dataset) { this.audio.tap(); this.rung.pop(); return this.draw(); } if ('clear' in b.dataset) { this.audio.tap(); this.rung = []; this.draw(); } if (b.dataset.note && q.detail === 0) this.hit(+b.dataset.note); });
    addEventListener('keydown', q => { if (!this.playing || q.repeat) return; if (/^Digit[1-5]$/.test(q.code)) this.hit(+q.code[5] - 1); else if (q.code === 'Escape') this.stop(); });
  }
  // o: { heard: verse ids so far, free: just for pleasure, solved(), closed() }
  play(o) { this.playing = o; this.rung = []; this.note = ''; this.draw(); this.panel.classList.add('show'); this.mallet.visible = true; this.mallet.position.set(this.stones[2].x, this.stones[2].y + 1.6, this.stones[2].z + .8); }
  stop() { if (!this.playing) return; const o = this.playing; this.playing = null; this.mallet.visible = false; this.panel.classList.remove('show'); o.closed(); }
  draw() {
    const o = this.playing, R = this.rung, left = Array.from({ length: SONG.length }, (_, i) => R[i] ?? null);
    this.panel.innerHTML = `<header><i>${ART.chime}</i><h2>Stone chimes</h2><button class="round" data-close aria-label="Leave">${ART.close}</button></header>${o.free ? '' : `<div class="verses">${EMBER.vents.map(v => o.heard.includes(v.id) ? `<figure aria-label="A verse: notes ${VERSES[v.id].map(n => n + 1).join(', ')}">${bars(VERSES[v.id])}</figure>` : '<figure class="no" aria-label="A verse you have not heard yet">?</figure>').join('')}</div>`}
      <footer>${o.free ? '<p>Play what you like. The mountain is listening.</p>' : `<div class="rung" aria-label="Notes rung: ${R.map(n => n + 1).join(', ') || 'none'}">${bars(left)}</div><p>${this.note || (o.heard.length < 5 ? `${o.heard.length} of 5 verses heard so far.` : 'All five verses, in one long song. Oswin knows how they join.')}</p><div class="answers"><button data-undo ${R.length ? '' : 'disabled'}>${ART.back}<b>Undo</b></button><button data-clear ${R.length ? '' : 'disabled'}>${ART.close}<b>Start over</b></button></div>`}</footer><div class="keys">${[0, 1, 2, 3, 4].map(n => `<button data-note="${n}" aria-label="Ring chime ${n + 1} of 5, low to high"></button>`).join('')}</div>`;
  }
  hit(n) {
    const s = this.stones[n], o = this.playing; if (!o || this.hold > 0) return; s.ring = 1; this.swing = 1; this.over = n; strike(this.audio, n, .26); try { navigator.vibrate?.(12); } catch {} this.fx.sparkle(s.x, s.y + tall(n), s.z + .2, 7, [NOTE[n], 0xfff4dc], 2); if (o.free) return;
    if (this.rung.at(-1) !== n) this.rung.push(n); this.note = ''; if (this.rung.length < SONG.length) return this.draw(); // the same stone twice is one long note
    if (this.rung.every((q, i) => q === SONG[i])) { this.draw(); this.hold = 1.4; this.then = () => { this.stop(); o.solved(); }; } else { this.draw(); this.hold = 1.5; this.then = () => { this.audio.hush({ f: 130, to: 60, dur: 1.5, vol: .7, attack: .15 }); this.shake = 1; this.rung = []; this.note = 'The last note fades. The gate has not moved.'; this.draw(); }; }
  }
  update(dt, P) {
    if (this.playing || this.song?.loud === 1) this.audio.listen(); const t = U.time.value; if (this.hold > 0 && (this.hold -= dt) <= 0) { const f = this.then; this.then = null; if (this.playing) f(); }
    for (const s of this.stones) { s.ring = Math.max(0, s.ring - dt * 1.5); s.m.rotation.z = Math.sin(t * 46) * .02 * s.ring; }
    if (this.mallet.visible) { const s = this.stones[this.over ?? 2], m = this.mallet; this.swing = Math.max(0, (this.swing || 0) - dt * 4); m.position.x = damp(m.position.x, s.x + .1, 26, dt); m.position.y = damp(m.position.y, s.y + tall(s.n) - .75, 26, dt); m.position.z = damp(m.position.z, s.z + 1.15, 26, dt); m.rotation.x = -.15 - Math.sin(this.swing * 3.14) * .75; }
    const want = this.open ? 1 : 0; if (this.sunk !== want) this.sunk = Math.min(1, this.sunk + dt * .2); this.shake = Math.max(0, (this.shake || 0) - dt * .8); for (const g of this.gate) { const k = Math.min(1, Math.max(0, this.sunk * 1.7 - g.i * .064)), e = k * k * (3 - 2 * k); g.m.position.y = g.y - e * 5.4; g.m.rotation.z = (this.shake + (k > 0 && k < 1 ? .5 : 0)) * Math.sin(t * 38 + g.i * 2) * .014; g.m.visible = e < .99; }
    // the vents: now and then the nearest one breathes by itself
    const j = this.jet.material.uniforms, S = this.song; if (!S) { let b = null, d = 26; for (const v of this.vents) { const q = Math.hypot(P.x - v.x, P.z - v.z); if (q < d) { d = q; b = v; } } if (b && (b.wait -= dt) < 0) { b.wait = rand(7, 11); this.sing(b, 1, Math.max(.12, 1 - d / 20) * .5); } }
    else if ((S.t -= dt) < 0) { S.i++; if (S.i >= S.notes.length) { this.song = null; this.jet.visible = false; S.done?.(); } else { S.t = BEAT; const n = S.notes[S.i]; this.now = n; if (n !== null) { breathe(this.audio, n, .3 * S.loud); j.uAt.value.set(...this.top(S.v, n)); j.uRise.value = 1 + n * .42; j.uC.value.set(NOTE[n]); this.jet.visible = true; } } }
    if (this.jet.visible) { const s = this.song; j.uOn.value = s && this.now !== null ? Math.min(1, (BEAT - s.t) * 9) * Math.min(1, s.t * 7) : 0; }
  }
}
