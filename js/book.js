// The fish journal: a page of every kind, and a page for each with its best size, where and when, on a map.
import { SHORE } from './data/biomes.js';
import { FISH, RARITY, medal } from './data/fish.js';
import { ART, BADGES, medalArt } from './icons.js';
import { outline } from './fishmodel.js';
import { height, level, sample, platformAt, shoreZ } from './terrain.js';
import { waters as river, lakeside } from './river.js';
import { LAKE } from './data/lake.js';
import { placeAt, PLACES } from './save.js';
import { stars } from './ui.js';
const $ = s => document.querySelector(s), MAPS = { shore: { x: -46, z: -112, w: 120, d: 133 }, river: { x: -120, z: -114, w: 84, d: 135 }, lake: { x: -173, z: -6, w: 128, d: 130 } }, ALL = [...SHORE.waters, ...river, ...LAKE.waters.filter(w => !w.secret)], AREA = { shore: 'bay', river: 'river valley', lake: 'mountain lake' };
const areaOf = (x, z) => x > -46 ? 'shore' : lakeside(x, z) ? 'lake' : 'river', markArea = p => LAKE.places.includes(p) ? 'lake' : areaOf(...p.mark);
const pct = (MAP, x, z) => `left:${((x - MAP.x) / MAP.w * 100).toFixed(1)}%;top:${((z - MAP.z) / MAP.d * 100).toFixed(1)}%`;
const when = t => { const d = new Date(t), h = d.getHours(), now = new Date(); return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) })}, ${h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'}`; };

export class Book {
  // g: { audio, ui, pics, onClose, onSwitch }
  constructor(g) { Object.assign(this, g); this.root = $('#book'); this.open = false; this.root.addEventListener('click', e => this.click(e)); }
  show(save) { this.save = save; this.open = true; this.page = null; this.draw(); this.root.classList.add('show'); this.audio.page(); }
  hide() { if (!this.open) return; this.open = false; this.root.classList.remove('show'); this.onClose(); }
  // The land seen from above, painted once from its real shape.
  map(name) {
    const MAP = MAPS[name]; this.urls ??= {}; if (this.urls[name]) return this.urls[name]; const c = document.createElement('canvas'), k = 2.5, W = c.width = Math.floor(MAP.w * k), H = c.height = Math.floor(MAP.d * k), x = c.getContext('2d'), im = x.createImageData(W, H), rgb = h => [h >> 16, h >> 8 & 255, h & 255], P = Object.fromEntries(Object.entries({ deep: 0x5f8f9b, mid: 0x82aeb2, low: 0xaecbc4, sand: 0xe6d9b8, dune: 0xd8c79d, scrub: 0xb0b684, marsh: 0xa3ab78, wood: 0x8d745a, meadow: 0xb0ba88, hill: 0x8fa077, cliff: 0xaaa9b0, snow: 0xf3f6fa, rock: 0x9a948c }).map(([a, b]) => [a, rgb(b)]));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const X = MAP.x + i / k, Z = MAP.z + j / k, p = platformAt(X, Z), h = height(X, Z), d = Z - shoreZ(X), l = level(X, Z), s = X < -44 ? sample(X, Z) : null; if (s?.valley && !p) { im.data.set([...(h < l - .8 ? P.mid : h < l ? P.low : s.alt > 10 ? P.snow : s.q > 5 ? P.cliff : s.q > 1.5 ? P.hill : P.meadow), 255], (j * W + i) * 4); continue; } (p ? (p.wood ? P.wood : P.rock) : h < -2 ? P.deep : h < -.8 ? P.mid : h < 0 ? P.low : X < -17 && d > 5 && Z > -30 ? P.marsh : d > 20 ? P.scrub : d > 12 ? P.dune : P.sand).forEach((v, n) => { im.data[(j * W + i) * 4 + n] = v; }); im.data[(j * W + i) * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return this.urls[name] = c.toDataURL();
  }
  // A map on its own, with where you are, and lines drawn on it: [[from, to], ...]
  chart(name, lines = []) {
    const M = MAPS[name], P = this.where(), at = ([x, z]) => `${(x - M.x).toFixed(1)} ${(z - M.z).toFixed(1)}`, here = P && P.x > M.x && P.x < M.x + M.w && P.z > M.z && P.z < M.z + M.d;
    return `<div class="map ${name}"><img src="${this.map(name)}" alt="Map of the ${AREA[name]}">${lines.length ? `<svg viewBox="0 0 ${M.w} ${M.d}">${lines.map(([a, b]) => `<path d="M${at(a)}L${at(b)}" stroke="#a8482f" stroke-width="1" stroke-dasharray="3 2"/>`).join('')}<circle cx="${lines[0][0][0] - M.x}" cy="${lines[0][0][1] - M.z}" r="4" fill="none" stroke="#a8482f" stroke-width="1.4"/></svg>` : ''}${PLACES.filter(p => p.mark && markArea(p) === name).map(p => `<i class="mark" style="${pct(M, ...p.mark)}">${ART[p.id]}</i>`).join('')}${here ? `<i class="here" style="${pct(M, P.x, P.z)}"></i>` : ''}</div>`;
  }
  draw() {
    const s = this.save, b = BADGES[s.badge], ids = Object.keys(FISH); $('#who2').innerHTML = b ? b.art : ART.back; $('#who2').style.setProperty('--b', b?.color || ''); $('#bookBack').hidden = !this.page; $('#who2').hidden = $('#notesBtn').hidden = !!this.page;
    $('#bookCount').innerHTML = this.page ? '' : `<b>${s.species}</b> / ${ids.length}${s.golds ? `<i>${medalArt(3)}${s.golds}</i>` : ''}`; $('#pages').innerHTML = this.page === 'notes' ? this.notes() + `<article class="notes"><header><h2>The lake</h2></header>${this.chart('lake')}</article>` : this.page ? this.one(this.page) : `<div class="grid">${ids.map(id => this.cell(id)).join('')}</div>`; $('#pages').scrollTop = 0;
  }
  cell(id) {
    const sp = FISH[id], r = this.save.fish[id];
    return r ? `<button class="fish" data-fish="${id}" style="--r:${RARITY[sp.rarity].color}" aria-label="${sp.name}"><img src="${this.pics.fish(id)}" alt="">${medal(id, r.best) ? `<em>${medalArt(medal(id, r.best))}</em>` : ''}<b>${sp.name}</b><span>${r.best}<small> in</small></span></button>`
      : `<button class="fish no" data-fish="${id}" aria-label="Not caught yet"><svg viewBox="0 0 100 60"><path d="${outline(id)}"/></svg><b>?</b><span class="where">${this.homes(id).map(p => ART[p.id]).join('')}</span></button>`;
  }
  homes(id) { return [...new Set(ALL.filter(w => w.fish[id]).sort((a, b) => b.fish[id] / Object.values(b.fish).reduce((p, q) => p + q) - a.fish[id] / Object.values(a.fish).reduce((p, q) => p + q)).map(w => placeAt(...w.at)))].slice(0, 2); }
  one(id) {
    const sp = FISH[id], r = this.save.fish[id], R = RARITY[sp.rarity], at = r?.at, where = at ? areaOf(at.x, at.z) : river.some(w => w.fish[id]) ? 'river' : SHORE.waters.some(w => w.fish[id]) ? 'shore' : 'lake', M = MAPS[where], place = at ? placeAt(at.x, at.z) : null, marks = r ? (at ? `<i class="pin" style="${pct(M, at.x, at.z)}">${ART.pin}</i>` : '') : ALL.filter(w => w.fish[id] && areaOf(...w.at) === where).map(w => `<i class="spot" style="${pct(M, ...w.at)};width:${w.r * 2 / M.w * 100}%"></i>`).join('');
    return `<article style="--r:${R.color}"><div class="art ${r ? '' : 'no'}">${r ? `<img src="${this.pics.fish(id)}" alt="">` : `<svg viewBox="0 0 100 60"><path d="${outline(id)}"/></svg>`}</div>
      ${r ? `<header><h2>${sp.name}</h2></header><div class="stars">${stars(sp.rarity)}<span>${R.name}</span></div>
      <div class="facts"><div><b>${r.best}<small> in</small></b><span>Biggest</span></div><div><b>${r.count}</b><span>Caught</span></div><div class="medals">${[1, 2, 3].map(n => `<i class="${medal(id, r.best) >= n ? '' : 'no'}">${medalArt(n)}</i>`).join('')}<span>Size medals</span></div></div>` : '<header><h2>Not caught yet</h2></header>'}
      <p class="times">${['dawn', 'day', 'dusk', 'night', 'rain'].map(t => `<i class="${sp.active[t] >= 1.2 ? '' : 'no'}">${ART[t]}</i>`).join('')}<span>Bites best</span></p>
      <div class="map ${where}"><img src="${this.map(where)}" alt="Map of the ${AREA[where]}">${PLACES.filter(p => p.mark && markArea(p) === where).map(p => `<i class="mark" style="${pct(M, ...p.mark)}">${ART[p.id]}</i>`).join('')}${marks}</div>
      ${r ? (place ? `<p>${ART[place.id]}<span>${place.name}</span></p><p>${ART.clock}<span>${when(at.t)}</span></p>` : '') : `<p>${this.homes(id).map(p => ART[p.id]).join('')}<span>${this.homes(id).length ? 'Look in the glowing water' : 'Nobody in the village will say where'}</span></p>`}</article>`;
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    if ('close' in b.dataset) { this.audio.tap(); return this.hide(); }
    if (b.id === 'bookBack') { this.page = null; this.audio.page(); return this.draw(); }
    if (b.id === 'who2') { this.audio.tap(); this.hide(); return this.onSwitch(); }
    if (b.id === 'notesBtn') { this.page = 'notes'; this.audio.page(); return this.draw(); }
    if (b.dataset.fish) { this.page = b.dataset.fish; this.audio.page(); this.draw(); }
  }
}
