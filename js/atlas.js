// The map: a small one in the corner, and the same one full size. Both start as blank paper. Land seen from afar is sketched
// in ink, land you have been close to is painted, and places are marked once you have found them.
import { SHORE } from './data/biomes.js';
import { RIVER } from './data/river.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { SHEET as S, SIGHT, LANDMARKS, ROOFS } from './data/map.js';
import { FISH } from './data/fish.js';
import { STEP } from './data/tale.js';
import { ART } from './icons.js';
import { outline } from './fishmodel.js';
import { height, level, sample, platformAt, shoreZ } from './terrain.js';
import { shut } from './lake.js';
import { reach } from './river.js';
import { clamp, hash, lerp, noise } from './util.js';
const $ = s => document.querySelector(s), K = 3, C = S.cell, NX = S.w / C, NZ = S.d / C, T = C * K; // K: dots per world unit
const PAPER = '#eae4d5', INK = '#22373f', rgb = h => [h >> 16, h >> 8 & 255, h & 255], css = h => '#' + h.toString(16).padStart(6, '0');
const P = Object.fromEntries(Object.entries({ deep: 0x5b8a97, mid: 0x7fadb1, low: 0xb3d0c8, sand: 0xe8dbb9, dune: 0xdccb9f, scrub: 0xb4ba87, marsh: 0xa7af7b, wood: 0x9a8067, meadow: 0xb7c08d, hill: 0x92a37a, cliff: 0xaeadb2, snow: 0xf3f6fa, rock: 0xa09a92, moss: 0xa3b080, jungle: 0x869a6c, tea: 0x9aa57c, bog: 0x6f8f7c, lagoon: 0x4f8f8a, eye: 0x3f9fc4, turq: 0x8fcfc4, reef: 0x6fb8b8, ash: 0x8d827c, scoria: 0xa8705c, lava: 0xe0703a, black: 0x7f7873 }).map(([a, b]) => [a, rgb(b)]));
const canvas = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', o)]; };
const mix = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t)), HOUSES = [...SHORE.props, ...RIVER.props, ...SWAMP.props, ...EMBER.props].filter(p => ROOFS[p.prop]);

// One bit for every square of the sheet, written as text in the save.
const pack = a => { const b = new Uint8Array(Math.ceil(a.length / 8)); a.forEach((v, i) => { if (v) b[i >> 3] |= 1 << (i & 7); }); return btoa(String.fromCharCode(...b)); };
const unpack = (text, n) => { const a = new Uint8Array(n); try { const b = atob(text); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i >> 3) >> (i & 7) & 1; } catch {} return a; };

export class Atlas {
  // g: { audio, ui, player, boat, where, onOpen, onClose }
  constructor(g) {
    Object.assign(this, g); this.open = false; this.t = 0; this.idle = 0; this.queue = []; this.done = new Uint8Array(NX * NZ); this.pics = {}; this.near = new Uint8Array(NX * NZ); this.far = new Uint8Array(NX * NZ); this.found = new Set();
    const soft = { willReadFrequently: true }; [this.ink, this.inkX] = canvas(S.w * K, S.d * K, soft); [this.color, this.colorX] = canvas(S.w * K, S.d * K, soft); [this.nearC, this.nearX] = canvas(NX, NZ, soft); [this.farC, this.farX] = canvas(NX, NZ, soft); [this.tmp, this.tmpX] = canvas(8, 8);
    this.mini = $('#mini canvas'); this.miniX = this.mini.getContext('2d'); this.mini.width = this.mini.height = 192; this.big = $('#atlas canvas'); this.bigX = this.big.getContext('2d'); this.at = { x: 0, z: 0, s: 3 };
    $('#mini').onclick = () => this.onOpen(); $('#atlas [data-close]').onclick = () => { this.audio.tap(); this.hide(); }; $('#atlasFit').onclick = () => { this.audio.tap(); this.whole() ? this.focus() : this.fit(); };
    for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) this.big.addEventListener(k, e => this.touch(e)); this.big.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY); }, { passive: false }); this.fingers = new Map(); addEventListener('resize', () => { if (this.open) this.size(); });
  }

  // ---- what has been seen
  use(save) {
    this.save = save; const m = save.map; this.near.fill(0); this.far.fill(0); this.found = new Set(m?.found.filter(id => LANDMARKS.some(l => l.id === id))); this.last = null; this.picked = null;
    if (m) { const w = m.w / C, d = m.d / C, ox = (m.x - S.x) / C, oz = (m.z - S.z) / C, a = unpack(m.near, w * d), b = unpack(m.far, w * d); for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const I = i + ox, J = j + oz; if (I < 0 || J < 0 || I >= NX || J >= NZ) continue; this.near[J * NX + I] = a[j * w + i]; this.far[J * NX + I] = b[j * w + i]; } }
    else { // a player from before there was a map: what their journal proves they have seen
      if (save.hiked) this.look(...RIVER.balloons.river.off); // they may never have noticed the village, so it stays a question mark
      const been = [SHORE.start, ...(save.rowed ? [LAKE.boat.at] : []), ...Object.values(save.fish).filter(r => r.at).map(r => [r.at.x, r.at.z])];
      for (const [x, z] of been) { this.look(x, z, 1); this.visit(x, z, true); }
    }
    this.masks(); this.plan();
  }
  store() { this.dirty = false; this.save.map = { x: S.x, z: S.z, w: S.w, d: S.d, near: pack(this.near), far: pack(this.far), found: [...this.found] }; if (this.save.badge) this.save.write(); }
  hidden(x, z) { return shut.roots && z > 104.6 && x > 1 && x < 27 || x < -130 && x > -162 && (z < 26 ? z > -10 && shut.door : z < 52 && shut.mist); } // behind the mist, the stone door or the roots
  look(x, z, afloat) {
    let news = false; const n = SIGHT.near[+!!afloat], f = SIGHT.far[+!!afloat], r = Math.ceil(f / C), ci = Math.floor((x - S.x) / C), cj = Math.floor((z - S.z) / C);
    for (let j = Math.max(0, cj - r); j <= Math.min(NZ - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(NX - 1, ci + r); i++) {
      const k = j * NX + i; if (this.near[k]) continue; const X = S.x + (i + .5) * C, Z = S.z + (j + .5) * C, d = Math.hypot(X - x, Z - z) + (hash(i, j) - .5) * 3; if (d > f || this.hidden(X, Z)) continue;
      if (d < n) this.near[k] = this.far[k] = 1; else if (!this.far[k]) this.far[k] = 1; else continue; news = true;
    }
    return news && [Math.max(0, ci - r - 1), Math.max(0, cj - r - 1), Math.min(NX - 1, ci + r + 1), Math.min(NZ - 1, cj + r + 1)]; // the squares that may look different now
  }
  visit(x, z, quiet) {
    let news = false; for (const l of LANDMARKS) { if (this.found.has(l.id) || Math.hypot(l.at[0] - x, l.at[1] - z) > l.r || l.shut && shut[l.shut]) continue; this.found.add(l.id); news = true; if (l.area && !quiet) this.greet = l; }
    return news;
  }
  masks(i0 = 0, j0 = 0, i1 = NX - 1, j1 = NZ - 1) { // softened, so the paint fades out like a wash instead of showing the squares
    for (const [bits, x] of [[this.near, this.nearX], [this.far, this.farX]]) { const w = i1 - i0 + 1, im = x.createImageData(w, j1 - j0 + 1), at = (i, j) => bits[clamp(j, 0, NZ - 1) * NX + clamp(i, 0, NX - 1)]; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { let v = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) v += at(i + a, j + b) * (a ? 1 : 2) * (b ? 1 : 2); im.data[((j - j0) * w + i - i0) * 4 + 3] = clamp(v / 16 * 1.5 - .3, 0, 1) * 255; } x.putImageData(im, i0, j0); }
  }
  // Every square that shows, and the ones beside it, need drawing once.
  plan(P = this.where(), [i0, j0, i1, j1] = [0, 0, NX - 1, NZ - 1]) {
    const want = new Set(this.queue); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (this.far[j * NX + i]) for (let b = Math.max(0, j - 1); b <= Math.min(NZ - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(NX - 1, i + 1); a++) if (!this.done[b * NX + a]) want.add(b * NX + a);
    const far = k => Math.hypot(S.x + (k % NX) * C - P.x, S.z + Math.floor(k / NX) * C - P.z); this.queue = [...want].map(k => [far(k), k]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  }
  work(ms) { const end = performance.now() + ms; let n = 0; while (this.queue.length && performance.now() < end) { this.tile(this.queue.pop()); n++; } return n; }

  // ---- drawing the land, one square at a time
  tile(k) {
    if (this.done[k]) return; this.done[k] = 1; const ci = k % NX, cj = Math.floor(k / NX), W = T + 2, H = new Float32Array(W * W), D = new Float32Array(W * W), x0 = S.x + ci * C, z0 = S.z + cj * C;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = x0 + (i - .5) / K, z = z0 + (j - .5) / K, h = H[j * W + i] = height(x, z); D[j * W + i] = clamp(level(x, z) - h, -.6, 5); }
    const a = this.colorX.createImageData(T, T), b = this.inkX.createImageData(T, T);
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      const q = (j + 1) * W + i + 1, n = (j * T + i) * 4, x = x0 + (i + .5) / K, z = z0 + (j + .5) / K, h = H[q], d = D[q], p = platformAt(x, z), gx = H[q + 1] - H[q - 1], gz = H[q + W] - H[q - W], shade = clamp((gx + gz) * -.28, -.2, .16); let c, line = 0, v = null;
      if (p) c = p.wood ? P.wood : P.rock;
      else if (z > 40 && x > -40) { v = sample(x, z); const open = clamp((v.swamp ? 1 - Math.max(v.west || 0, v.east || 0) : 1), 0, 1); c = !v.swamp ? P.scrub : d > 0 ? mix(mix(P.tea, d < 1 ? P.tea : P.bog, clamp(d - .5, 0, 1)), v.spring > .5 ? P.eye : P.lagoon, Math.max(v.spring, open * clamp((d - .5) / 1.6, 0, 1))) : v.worn > .4 ? P.dune : v.rim > .3 && h > 1.4 ? P.rock : mix(P.moss, P.jungle, clamp((v.q + 1) / 6, 0, 1)); }
      else if (x > EMBER.box.x && z < -26 && (v = sample(x, z)).ember) c = d > 0 ? v.k < 6 ? P.eye : mix(mix(P.turq, P.reef, clamp(d / 2, 0, 1)), P.deep, clamp((d - 2) / 2.4, 0, 1)) : v.lava < .1 ? P.lava : v.worn > .4 ? P.dune : v.isle ? P.sand : v.up > .1 ? mix(P.ash, P.scoria, clamp((v.up - .25) * 2.4, 0, 1)) : v.wall > .3 ? P.rock : mix(P.black, P.moss, clamp((v.t - 1.4) / 1.6, 0, 1));
      else if (d > 0) c = d < .9 ? mix(P.low, P.mid, d / .9) : mix(P.mid, P.deep, clamp((d - .9) / 2.2, 0, 1));
      else if (x < -44 && (v = sample(x, z)).valley) c = v.alt > 10 ? mix(P.cliff, P.snow, clamp((v.alt - 10) / 3, 0, 1)) : v.worn > .4 ? P.dune : mix(P.meadow, v.q > 5 ? P.cliff : P.hill, clamp((v.q - .5) / 5, 0, 1));
      else { const s = z - shoreZ(x), w = z > 12 ? sample(x, z).worn || 0 : 0; c = w > .4 ? P.dune : x < -17 && s > 5 && z > -30 ? P.marsh : s > 12 ? mix(P.dune, P.scrub, clamp((s - 12) / 9, 0, 1)) : P.sand; }
      const e = (Math.abs(clamp(D[q + 1], -.6, .6) - clamp(D[q - 1], -.6, .6)) + Math.abs(clamp(D[q + W], -.6, .6) - clamp(D[q - W], -.6, .6))) * .5; if (!p && e > .012 && Math.abs(d) < .24) line = clamp(1.5 - Math.abs(d) / e, 0, 1); // the water's edge
      const slope = (Math.abs(gx) + Math.abs(gz)) * .5, m = Math.abs((h / 3.2 + 100) % 1 - .5) * 3.2, hill = d < -.5 && slope > .02 && slope < 1.6 ? clamp(1.1 - (1.6 - m) / Math.max(slope, .06), 0, 1) * .4 : 0; // a contour every few steps up
      const wash = 1 + (d > 0 ? 0 : shade) + (noise(x * .5, z * .5) - .5) * .07, edge = p ? 0 : line * .62; for (let o = 0; o < 3; o++) { a.data[n + o] = lerp(c[o] * wash, [34, 55, 63][o], edge); b.data[n + o] = [34, 55, 63][o]; } a.data[n + 3] = 255; b.data[n + 3] = Math.max(line * .62, hill, p ? .5 : 0) * 255;
    }
    this.colorX.putImageData(a, ci * T, cj * T); this.inkX.putImageData(b, ci * T, cj * T); this.details(ci, cj);
  }
  // Trees and roofs, cut off at the edge of the square; its neighbor draws the rest.
  details(ci, cj) {
    const x = this.colorX, X0 = S.x + ci * C, Z0 = S.z + cj * C; x.save(); x.beginPath(); x.rect(ci * T, cj * T, T, T); x.clip(); x.scale(K, K); x.translate(-S.x, -S.z);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const n = hash(i * 3 + 1, j * 7), X = S.x + (i + .2 + hash(i, j + 9) * .6) * C, Z = S.z + (j + .2 + hash(i + 5, j) * .6) * C; if (n > .72 || level(X, Z) - height(X, Z) > -.25) continue; const v = sample(X, Z), pine = v.ember ? v.t > 3 && v.up < .2 && v.wall < .1 && v.lava > 1.5 && v.worn < .1 : v.swamp ? v.q > 0 && v.rim < .2 : v.worn > .2 ? false : v.valley ? v.q > 1.2 && v.alt < 11 : X > reach && v.d > 30; if (!pine) continue; const r = 1 + n * .7; x.fillStyle = n > .36 ? '#6f8a68' : '#5f7d63'; x.beginPath(); if (v.swamp || v.ember) { x.arc(X, Z, r * .95, 0, 7); x.fill(); continue; } x.moveTo(X, Z - r * 1.5); x.lineTo(X + r, Z + r * .7); x.lineTo(X - r, Z + r * .7); x.fill(); }
    for (const p of HOUSES) { const [w, d, c] = ROOFS[p.prop], [X, Z] = p.at; if (Math.abs(X - X0 - C / 2) > 8 || Math.abs(Z - Z0 - C / 2) > 8) continue; x.save(); x.translate(X, Z); x.rotate(-(p.turn || 0)); x.beginPath(); if (d) x.rect(-w, -d, w * 2, d * 2); else x.arc(0, 0, w, 0, 7); x.fillStyle = css(c); x.fill(); x.lineWidth = .3; x.strokeStyle = INK; x.stroke(); if (d > 1.5) { x.beginPath(); x.moveTo(-w, 0); x.lineTo(w, 0); x.globalAlpha = .5; x.stroke(); } x.restore(); }
    x.restore();
  }

  // ---- showing it: x, z is the middle, s is dots per world unit
  land(X, w, h, x, z, s, full) {
    const sx = x - w / 2 / s, sz = z - h / 2 / s, t = this.tmp, q = this.tmpX; X.fillStyle = PAPER; X.fillRect(0, 0, w, h);
    X.strokeStyle = 'rgba(34,55,63,.09)'; X.lineWidth = 1; X.beginPath(); for (let g = Math.ceil(sx / 16) * 16; g < sx + w / s; g += 16) { X.moveTo((g - sx) * s, 0); X.lineTo((g - sx) * s, h); } for (let g = Math.ceil(sz / 16) * 16; g < sz + h / s; g += 16) { X.moveTo(0, (g - sz) * s); X.lineTo(w, (g - sz) * s); } X.stroke();
    if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } const place = (ctx, src, k) => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(src, (S.x - sx) * s, (S.z - sz) * s, src.width / k * s, src.height / k * s); };
    for (const [pic, mask] of [[this.ink, this.farC], [this.color, this.nearC]]) { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); place(q, pic, K); if (!full) { q.globalCompositeOperation = 'destination-in'; place(q, mask, 1 / C); } X.drawImage(t, 0, 0); }
  }
  // A picture of one part of the land for the journal: as far as it is known, or whole when a villager draws it.
  picture(M, full) {
    const k = 2.5; for (let j = Math.max(0, Math.floor((M.z - S.z) / C)); j < Math.min(NZ, (M.z + M.d - S.z) / C); j++) for (let i = Math.max(0, Math.floor((M.x - S.x) / C)); i < Math.min(NX, (M.x + M.w - S.x) / C); i++) if (full || this.far[j * NX + i]) this.tile(j * NX + i);
    const [c, x] = canvas(Math.floor(M.w * k), Math.floor(M.d * k)); this.land(x, c.width, c.height, M.x + M.w / 2, M.z + M.d / 2, k, full); return c.toDataURL();
  }
  pic(icon) { return this.pics[icon] ??= (() => { const i = new Image(); i.onload = () => { i.ok = true; this.stale = true; if (this.open) this.draw(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(ART[icon].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace(/currentColor/g, INK).replace(/var\(--cut, #12313c\)/g, '#f5f1e6')); return i; })(); }
  medal(X, icon, x, y, r, ring = INK) { X.beginPath(); X.arc(x, y, r, 0, 7); X.fillStyle = '#f5f1e6'; X.fill(); X.lineWidth = r * .1; X.strokeStyle = ring; X.stroke(); const i = this.pic(icon), d = r * 1.36; if (i.ok) X.drawImage(i, x - d / 2, y - d / 2, d, d); }
  arrow(X, x, y, r) { const h = this.player.heading; X.save(); X.translate(x, y); X.rotate(Math.PI - h); X.beginPath(); X.moveTo(0, -r); X.lineTo(r * .72, r * .8); X.lineTo(0, r * .42); X.lineTo(-r * .72, r * .8); X.closePath(); X.lineJoin = 'round'; X.lineWidth = r * .42; X.strokeStyle = '#fffdf6'; X.stroke(); X.fillStyle = '#a8482f'; X.fill(); X.restore(); }
  marks() { const T = this.save.tale; return LANDMARKS.filter(l => this.found.has(l.id)).map(l => ({ ...l, lit: l.beacon && (T.step >= STEP.cove || T.lit.includes(l.beacon)) })); }
  corner() {
    const X = this.miniX, w = 192, s = 3.1, P = this.where(), taken = [[w / 2, w / 2]]; this.land(X, w, w, P.x, P.z, s);
    const put = (icon, [x, z], ring, r = 15) => { const a = w / 2 + (x - P.x) * s, b = w / 2 + (z - P.z) * s; if (Math.hypot(a - w / 2, b - w / 2) > w / 2 - 4 || taken.some(q => Math.hypot(q[0] - a, q[1] - b) < 27)) return; taken.push([a, b]); this.medal(X, icon, a, b, r, ring); };
    if (!this.boat.aboard) put('boat', [this.boat.pos.x, this.boat.pos.z]); const L = this.marks(); for (const l of [...L.filter(l => l.icon === 'balloon'), ...L.filter(l => !l.area), ...L.filter(l => l.area)]) put(l.icon, l.at, l.lit ? '#dc8a2c' : undefined); this.arrow(X, w / 2, w / 2, 15);
  }

  // ---- the big one
  show() { this.open = true; this.picked = null; const P = this.where(); this.plan(P); $('#atlasFit').innerHTML = ART.whole; $('#atlas').classList.add('show'); this.size(); this.focus(); $('#atlasCount').innerHTML = `<b>${this.found.size}</b> / ${LANDMARKS.length}`; this.name(); this.audio.page(); const paint = () => { if (this.open && this.work(10)) this.draw(); if (this.open && this.queue.length) requestAnimationFrame(paint); }; requestAnimationFrame(paint); }
  hide() { if (!this.open) return; this.open = false; this.fingers.clear(); $('#atlas').classList.remove('show'); this.last = null; this.onClose(); }
  size() { const r = this.big.parentNode, d = Math.min(devicePixelRatio || 1, 2); this.w = r.clientWidth; this.h = r.clientHeight; this.big.width = this.w * d; this.big.height = this.h * d; this.dpr = d; this.move(); }
  least() { return Math.min(this.w / S.w, this.h / S.d) * .98; }
  whole() { return this.at.s < this.least() * 1.15; }
  fit() { this.at = { x: S.x + S.w / 2, z: S.z + S.d / 2, s: this.least() }; this.move(); }
  focus() { const P = this.where(); this.at = { x: P.x, z: P.z, s: Math.max(3.4, this.least() * 1.6) }; this.move(); }
  move() { const A = this.at; A.s = clamp(A.s, this.least(), 9); for (const [k, o, size, px] of [['x', S.x, S.w, this.w], ['z', S.z, S.d, this.h]]) { const m = Math.min(size / 2, px / 2 / A.s - 14); A[k] = clamp(A[k], o + Math.max(0, m), o + size - Math.max(0, m)); } $('#atlasFit').innerHTML = this.whole() ? ART.here : ART.whole; $('#atlasFit').setAttribute('aria-label', this.whole() ? 'Show where I am' : 'Show the whole map'); this.draw(); }
  zoom(k, px, py) { const A = this.at, s = clamp(A.s * k, this.least(), 9), wx = A.x + (px - this.w / 2) / A.s, wz = A.z + (py - this.h / 2) / A.s; A.s = s; A.x = wx - (px - this.w / 2) / s; A.z = wz - (py - this.h / 2) / s; this.move(); }
  touch(e) {
    const F = this.fingers, b = this.big.getBoundingClientRect(), x = e.clientX - b.x, y = e.clientY - b.y;
    if (e.type === 'pointerdown') { try { this.big.setPointerCapture(e.pointerId); } catch {} F.set(e.pointerId, { x, y }); this.tapped = F.size === 1 ? { x, y, moved: 0 } : null; return; }
    const f = F.get(e.pointerId); if (!f) return; if (e.type !== 'pointermove') { F.delete(e.pointerId); if (e.type === 'pointerup' && this.tapped && this.tapped.moved < 9) this.tap(x, y); this.tapped = null; return; }
    if (F.size === 1) { this.at.x -= (x - f.x) / this.at.s; this.at.z -= (y - f.y) / this.at.s; if (this.tapped) this.tapped.moved += Math.hypot(x - f.x, y - f.y); f.x = x; f.y = y; this.move(); }
    else { const o = [...F.values()].find(q => q !== f), was = Math.hypot(f.x - o.x, f.y - o.y), mx = (f.x + o.x) / 2, my = (f.y + o.y) / 2; f.x = x; f.y = y; const nx = (x + o.x) / 2, ny = (y + o.y) / 2; this.at.x -= (nx - mx) / this.at.s; this.at.z -= (ny - my) / this.at.s; this.zoom(Math.hypot(x - o.x, y - o.y) / Math.max(20, was), nx, ny); }
  }
  tap(x, y) { let b = null, bd = 30; for (const q of this.shown) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = q; } } this.picked = b?.key ?? null; if (b) this.audio.tap(); this.name(b); this.draw(); }
  name(q) { $('#atlasName').innerHTML = q ? `${ART[q.icon] || ''}<span>${q.name}</span>` : `<span>${LANDMARKS.length - this.found.size ? 'Explore to fill in the map' : 'Every place found'}</span>`; }
  draw() { if (this.waiting) return; this.waiting = true; requestAnimationFrame(() => { this.waiting = false; if (this.open) this.paint(); }); }
  paint() {
    const X = this.bigX, { x, z, s } = this.at, d = this.dpr, W = this.w, H = this.h, at = ([a, b]) => [W / 2 + (a - x) * s, H / 2 + (b - z) * s], taken = [], names = []; X.setTransform(1, 0, 0, 1, 0, 0); this.land(X, this.big.width, this.big.height, x, z, s * d); X.setTransform(d, 0, 0, d, 0, 0); this.shown = [];
    const big = s > 2.4, L = this.marks(), P = this.where(), put = (key, icon, name, p, r, ring) => { const [a, b] = at(p); if (a < -20 || b < -20 || a > W + 20 || b > H + 20 || this.picked !== key && taken.some(q => Math.hypot(q[0] - a, q[1] - b) < q[2] + r - 2)) return; taken.push([a, b, r]); this.medal(X, icon, a, b, this.picked === key ? r * 1.25 : r, ring); this.shown.push({ key, icon, name, x: a, y: b }); return [a, b]; };
    for (const l of [...L].sort((a, b) => (b.id === this.picked) - (a.id === this.picked) || !!b.area - !!a.area)) { if (!l.area && !big && l.id !== this.picked && l.icon !== 'balloon') continue; const p = put(l.id, l.icon, l.beacon ? l.lit ? 'Stone beacon, lit' : 'Stone beacon, dark' : l.name, l.at, l.area ? big ? 17 : 13 : big ? 13 : 11, l.lit ? '#dc8a2c' : INK); if (p && l.area && s > 2) names.push([l.name, p]); }
    if (!this.boat.aboard) put('boat', 'boat', 'Your boat', [this.boat.pos.x, this.boat.pos.z], 12);
    for (const l of LANDMARKS) { if (!l.area || this.found.has(l.id) || l.shut && shut[l.shut]) continue; const i = Math.floor((l.at[0] - S.x) / C), j = Math.floor((l.at[1] - S.z) / C); if (!this.far[j * NX + i]) continue; const [a, b] = at(l.at); if (taken.some(q => Math.hypot(q[0] - a, q[1] - b) < 26)) continue; taken.push([a, b, 12]); X.beginPath(); X.arc(a, b, 12, 0, 7); X.setLineDash([3, 3]); X.lineWidth = 1.2; X.strokeStyle = 'rgba(34,55,63,.6)'; X.stroke(); X.setLineDash([]); X.fillStyle = 'rgba(34,55,63,.7)'; X.font = '600 16px Grandstander, sans-serif'; X.textAlign = 'center'; X.fillText('?', a, b + 6); this.shown.push({ key: '?' + l.id, icon: '', name: 'Something is over there', x: a, y: b }); }
    if (s > 3) for (const [id, r] of Object.entries(this.save.fish)) { if (!r.at) continue; const [a, b] = at([r.at.x, r.at.z]); if (a < 0 || b < 0 || a > W || b > H || taken.some(q => Math.hypot(q[0] - a, q[1] - b) < q[2] + 11)) continue; taken.push([a, b, 9]); X.save(); X.translate(a - 12, b - 7); X.scale(.24, .24); X.fillStyle = '#a8482f'; X.strokeStyle = '#f5f1e6'; X.lineWidth = 8; X.lineJoin = 'round'; const f = new Path2D(outline(id)); X.stroke(f); X.fill(f); X.restore(); this.shown.push({ key: 'fish' + id, icon: '', name: `Your biggest ${FISH[id].name}: ${r.best} in`, x: a, y: b }); }
    X.textAlign = 'center'; X.font = '600 14px Grandstander, sans-serif'; X.lineJoin = 'round'; const put2 = []; for (const [n, [a, b]] of names) { const w = X.measureText(n).width / 2 + 4, y = b + 32; if (put2.some(q => Math.abs(q[0] - a) < q[2] + w && Math.abs(q[1] - y) < 17) || taken.some(q => Math.abs(q[0] - a) < q[2] + w - 6 && Math.abs(q[1] - y + 5) < q[2] + 6)) continue; put2.push([a, y, w]); X.lineWidth = 4; X.strokeStyle = 'rgba(245,241,230,.92)'; X.strokeText(n, a, y); X.fillStyle = INK; X.fillText(n, a, y); }
    this.arrow(X, ...at([P.x, P.z]), 13); X.save(); X.translate(W - 34, 40); X.fillStyle = INK; X.beginPath(); X.moveTo(0, -20); X.lineTo(6, 6); X.lineTo(0, 2); X.lineTo(-6, 6); X.fill(); X.font = '600 15px Grandstander, sans-serif'; X.fillText('N', 0, 21); X.restore();
  }

  // ---- as you go. quiet: up in the balloon, or busy with a fish
  update(dt, quiet) {
    if (!this.save) return; if ((this.t -= dt) > 0) { if (this.fresh) { this.masks(...this.fresh); this.plan(this.where(), this.fresh); this.fresh = null; } else if (this.queue.length) this.work(1.6); return; } /* a little each frame */ this.t = .12; const P = this.where();
    if (!quiet && (!this.last || Math.hypot(P.x - this.last.x, P.z - this.last.z) > 1.2)) { this.last = { x: P.x, z: P.z }; const seen = this.look(P.x, P.z, this.boat.aboard); if (seen) { this.fresh = seen; this.dirty = true; } if (this.visit(P.x, P.z)) { this.store(); this.stale = true; } }
    if (this.greet && !quiet) { this.ui.toast(this.greet.icon, this.greet.name); this.audio.mallet(4, .1); this.audio.mallet(9, .1, .14); this.greet = null; }
    if (this.dirty && (this.idle += .12) > 8) { this.idle = 0; this.store(); }
    const h = this.player.heading, m = this.drawn; if (this.stale || this.queue.length || !m || Math.hypot(P.x - m.x, P.z - m.z) > .25 || Math.abs(h - m.h) > .05) { this.stale = false; this.drawn = { x: P.x, z: P.z, h }; this.corner(); }
  }
}
