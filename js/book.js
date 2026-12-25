// The fish journal: a page of every kind, and a page for each with its best size, where and when, on a map.
import { SHORE } from './data/biomes.js';
import { FISH, RARITY, medal } from './data/fish.js';
import { ART, BADGES, medalArt } from './icons.js';
import { outline } from './fishmodel.js';
import { height, platformAt, shoreZ } from './terrain.js';
import { placeAt } from './save.js';
import { stars } from './ui.js';
const $ = s => document.querySelector(s), MAP = { x: -58, z: -112, w: 132, d: 133 };
const pct = (x, z) => `left:${((x - MAP.x) / MAP.w * 100).toFixed(1)}%;top:${((z - MAP.z) / MAP.d * 100).toFixed(1)}%`;
const when = t => { const d = new Date(t), h = d.getHours(), now = new Date(); return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) })}, ${h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'}`; };

export class Book {
  // g: { audio, ui, pics, onClose, onSwitch }
  constructor(g) { Object.assign(this, g); this.root = $('#book'); this.open = false; this.root.addEventListener('click', e => this.click(e)); }
  show(save) { this.save = save; this.open = true; this.page = null; this.draw(); this.root.classList.add('show'); this.audio.page(); }
  hide() { if (!this.open) return; this.open = false; this.root.classList.remove('show'); this.onClose(); }
  // The bay seen from above, painted once from the real shape of the land.
  map() {
    if (this.mapUrl) return this.mapUrl; const c = document.createElement('canvas'), k = 2.5, W = c.width = MAP.w * k, H = c.height = MAP.d * k, x = c.getContext('2d'), im = x.createImageData(W, H), rgb = h => [h >> 16, h >> 8 & 255, h & 255], P = Object.fromEntries(Object.entries({ deep: 0x4b9fb5, mid: 0x69bfc4, low: 0xa6e0d4, sand: 0xf5dfae, dune: 0xe6cf95, scrub: 0xb9c878, marsh: 0xb4c46a, wood: 0xa9774a, rock: 0x9a948c }).map(([a, b]) => [a, rgb(b)]));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const X = MAP.x + i / k, Z = MAP.z + j / k, p = platformAt(X, Z), h = height(X, Z), d = Z - shoreZ(X); (p ? (p.wood ? P.wood : P.rock) : h < -2 ? P.deep : h < -.8 ? P.mid : h < 0 ? P.low : X < -17 && d > 5 && Z > -30 ? P.marsh : d > 20 ? P.scrub : d > 12 ? P.dune : P.sand).forEach((v, n) => { im.data[(j * W + i) * 4 + n] = v; }); im.data[(j * W + i) * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return this.mapUrl = c.toDataURL();
  }
  draw() {
    const s = this.save, b = BADGES[s.badge], ids = Object.keys(FISH); $('#who2').innerHTML = b ? b.art : ART.back; $('#who2').style.setProperty('--b', b?.color || ''); $('#bookBack').hidden = !this.page; $('#who2').hidden = !!this.page;
    $('#bookCount').innerHTML = this.page ? '' : `<b>${s.species}</b> / ${ids.length}${s.golds ? `<i>${medalArt(3)}${s.golds}</i>` : ''}`; $('#pages').innerHTML = this.page ? this.one(this.page) : `<div class="grid">${ids.map(id => this.cell(id)).join('')}</div>`; $('#pages').scrollTop = 0;
  }
  cell(id) {
    const sp = FISH[id], r = this.save.fish[id];
    return r ? `<button class="fish" data-fish="${id}" style="--r:${RARITY[sp.rarity].color}" aria-label="${sp.name}"><img src="${this.pics.fish(id)}" alt="">${medal(id, r.best) ? `<em>${medalArt(medal(id, r.best))}</em>` : ''}<b>${sp.name}</b><span>${r.best}<small> in</small></span></button>`
      : `<button class="fish no" data-fish="${id}" aria-label="Not caught yet"><svg viewBox="0 0 100 60"><path d="${outline(id)}"/></svg><b>?</b><span class="where">${this.homes(id).map(p => ART[p.id]).join('')}</span></button>`;
  }
  homes(id) { return [...new Set(SHORE.waters.filter(w => w.fish[id]).sort((a, b) => b.fish[id] / Object.values(b.fish).reduce((p, q) => p + q) - a.fish[id] / Object.values(a.fish).reduce((p, q) => p + q)).map(w => placeAt(...w.at)))].slice(0, 2); }
  one(id) {
    const sp = FISH[id], r = this.save.fish[id], R = RARITY[sp.rarity], at = r?.at, place = at ? placeAt(at.x, at.z) : null, marks = r ? (at ? `<i class="pin" style="${pct(at.x, at.z)}">${ART.pin}</i>` : '') : SHORE.waters.filter(w => w.fish[id]).map(w => `<i class="spot" style="${pct(...w.at)};width:${w.r * 2 / MAP.w * 100}%"></i>`).join('');
    return `<article style="--r:${R.color}"><div class="art ${r ? '' : 'no'}">${r ? `<img src="${this.pics.fish(id)}" alt="">` : `<svg viewBox="0 0 100 60"><path d="${outline(id)}"/></svg>`}</div>
      ${r ? `<header><h2>${sp.name}</h2><button class="say" data-say="${sp.name}" aria-label="Say the name">${this.ui.sayIcon}</button></header><div class="stars">${stars(sp.rarity)}<span>${R.name}</span></div>
      <div class="facts"><div><b>${r.best}<small> in</small></b><span>Biggest</span></div><div><b>${r.count}</b><span>Caught</span></div><div class="medals">${[1, 2, 3].map(n => `<i class="${medal(id, r.best) >= n ? '' : 'no'}">${medalArt(n)}</i>`).join('')}<span>Size medals</span></div></div>` : '<header><h2>Not caught yet</h2></header>'}
      <p class="times">${['dawn', 'day', 'dusk', 'night', 'rain'].map(t => `<i class="${sp.active[t] >= 1.2 ? '' : 'no'}">${ART[t]}</i>`).join('')}<span>Bites best</span></p>
      <div class="map"><img src="${this.map()}" alt="Map of the bay">${SHORE.places.filter(p => p.mark).map(p => `<i class="mark" style="${pct(...p.mark)}">${ART[p.id]}</i>`).join('')}${marks}</div>
      ${r ? (place ? `<p>${ART[place.id]}<span>${place.name}</span></p><p>${ART.clock}<span>${when(at.t)}</span></p>` : '') : `<p>${this.homes(id).map(p => ART[p.id]).join('')}<span>Look in the glowing water</span></p>`}</article>`;
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    if ('close' in b.dataset) { this.audio.tap(); return this.hide(); }
    if (b.id === 'bookBack') { this.page = null; this.audio.page(); return this.draw(); }
    if (b.id === 'who2') { this.audio.tap(); this.hide(); return this.onSwitch(); }
    if (b.dataset.say) return this.ui.speak(b.dataset.say, true);
    if (b.dataset.fish) { this.page = b.dataset.fish; this.audio.page(); this.draw(); if (this.save.fish[this.page]) this.ui.speak(FISH[this.page].name); }
  }
}
