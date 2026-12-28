// The pelican by the shack, the beaver up the river, the caiman in the swamp and the hermit crab on the island: they buy your fish and sell gear. Walk up to open, or tap the pelican from anywhere.
import * as THREE from 'three';
import { SHORE } from './data/biomes.js';
import { FISH } from './data/fish.js';
import { RIVER } from './data/river.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { GEAR, STOCK } from './data/gear.js';
import { coinsFor } from './save.js';
import { ART } from './icons.js';
import { stars } from './ui.js';
import { outline } from './fishmodel.js';
import { surface, obstacles } from './terrain.js';
import { ball, box, cone, cyl, merge, damp } from './util.js';
const STATS = { rod: [['reel', 'Reels faster'], ['reach', 'Casts farther'], ['line', 'Stronger line']], boat: [['speed', 'Goes faster'], ['gulls', 'Finds feeding frenzies farther away']] };
const $ = s => document.querySelector(s);

// What a piece of gear does, in pictures.
export function about(kind, g) {
  return g.shows ? `<div class="pips">${STATS[kind].map(([a, t], i) => `<div title="${t}">${ART[a]}${[1, 2, 3, 4].map(n => `<u class="${n <= g.shows[i] ? 'on' : ''}"></u>`).join('')}</div>`).join('')}</div>`
    : kind === 'bait' || kind === 'fly' ? `<div class="likes">${g.big ? '<svg viewBox="0 5 100 50" class="huge"><path d="' + outline('striped_bass') + '"/></svg><span>Calls big fish</span>' : g.rare ? `<b class="stars" style="--r:#a0668c;margin:0">${stars(4)}</b><span>Calls rare fish</span>` : g.likes.length ? g.likes.map(id => `<svg viewBox="0 5 100 50" style="--c:${FISH[id].paint.side}"><path d="${outline(id)}"/></svg>`).join('') + '<span>Calls these fish</span>' : '<span>For any fish</span>'}</div>` : '<div class="likes"><span>Just for fun</span></div>';
}

export class Keeper {
  constructor(scene, where = 'shore') {
    this.where = where; const S = { river: RIVER, swamp: SWAMP, ember: EMBER, shore: SHORE }[where].shop, [x, z] = S.at, mat = new THREE.MeshLambertMaterial({ vertexColors: true }), y = surface(x, z), add = (L, p) => { const m = new THREE.Mesh(merge(L), mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    this.at = new THREE.Vector3(x, y, z); this.stand = { x: S.stand[0], z: S.stand[1] }; this.hop = 0; obstacles.push({ x, z, r: .95, fixed: true });
    const g = this.root = new THREE.Group(); g.position.copy(this.at); g.rotation.y = S.turn; scene.add(g);
    // a crate counter with a coin sign and a basket for fish
    add([box(1.7, .85, .8, 0xc79c6c, { at: [0, .38, .1] }), ...[-.28, 0, .28].map(k => box(1.74, .05, .84, 0x9c744c, { at: [0, .4 + k, .1] })), box(1.95, .1, 1, 0xd9b283, { at: [0, .85, .1], shade: 0 }),
      cyl(.05, .05, 2.5, 0x9c744c, { at: [.92, 1.2, -.3] }, 6), cyl(.42, .42, .1, 0xdd9a1c, { at: [.92, 2.55, -.28], rot: [1.57, 0, 0], shade: 0 }, 20), cyl(.34, .34, .13, 0xffcf45, { at: [.92, 2.55, -.28], rot: [1.57, 0, 0], shade: 0 }, 20), ball(.14, 0xd08f17, { at: [.89, 2.55, -.21], scale: [1.3, .8, .3], shade: 0 }), cone(.1, .15, 0xd08f17, { at: [1.1, 2.55, -.21], rot: [0, 0, 1.57], scale: [1, 1, .3], shade: 0 }, 6),
      cyl(.27, .21, .24, 0xb98a52, { at: [-.6, 1.02, .22] }, 10), ball(.13, 0x9cc9d2, { at: [-.66, 1.16, .2], scale: [1.5, .7, .7], rot: [0, 0, .4] }), ball(.13, 0xf5a13c, { at: [-.52, 1.15, .27], scale: [1.5, .7, .7], rot: [0, .5, -.4] })], g);
    const b = this.bird = new THREE.Group(); b.position.set(.1, .9, .05); g.add(b);
    if (where === 'river') return this.beaver(add, b); if (where === 'swamp') return this.caiman(add, b); if (where === 'ember') return this.hermit(add, b);
    add([ball(.36, 0xfffaf0, { at: [0, .42, -.06], scale: [.95, 1.05, 1.1], shade: .14 }, 16), ...[-1, 1].map(s => ball(.24, 0xe6dccb, { at: [s * .27, .44, -.12], scale: [.4, .8, 1.25], rot: [.45, 0, 0] }, 12)), ...[-1, 1].flatMap(s => [cyl(.03, .03, .16, 0xf0923a, { at: [s * .13, .06, 0] }, 6), ball(.09, 0xf0923a, { at: [s * .13, .01, .07], scale: [1, .3, 1.4], shade: 0 }, 8)]), cone(.16, .3, 0xe6dccb, { at: [0, .34, -.45], rot: [-1.9, 0, 0], scale: [1, 1, .5] }, 8)], b);
    const h = this.head = new THREE.Group(); h.position.set(0, .72, .08); b.add(h);
    add([cyl(.1, .15, .42, 0xfffaf0, { at: [0, .1, 0], shade: .08 }, 10), ball(.19, 0xfffaf0, { at: [0, .36, .03], shade: 0 }, 14), cone(.12, .6, 0xf6a93f, { at: [0, .3, .42], rot: [1.62, 0, 0], scale: [1, 1, .55], shade: 0 }, 9), ball(.17, 0xf28c3c, { at: [0, .2, .34], scale: [.7, .72, 1.45], shade: .1 }, 12), ...[-1, 1].flatMap(s => [ball(.05, 0x2b2420, { at: [s * .13, .42, .14], shade: 0 }, 8), ball(.017, 0xffffff, { at: [s * .15, .445, .175], shade: 0 }, 5)]),
      cyl(.2, .22, .1, 0x35566f, { at: [0, .52, -.01], rot: [-.1, 0, 0], shade: 0 }, 14), ball(.2, 0xfffaf0, { at: [0, .56, -.02], scale: [1.05, .5, 1.05], shade: 0 }, 12), box(.26, .03, .16, 0x24404f, { at: [0, .49, .19], rot: [.15, 0, 0], shade: 0 }), ball(.035, 0xffd34d, { at: [0, .54, .2], shade: 0 }, 6)], h);
  }
  beaver(add, b) {
    const F = 0xa56a3c, F2 = 0x8a5530, C = 0xe3bd8c;
    add([ball(.4, F, { at: [0, .38, -.05], scale: [1, 1.05, .95], shade: .16 }, 16), ball(.29, C, { at: [0, .36, .13], scale: [.95, 1.05, .8], shade: .1 }, 14), box(.42, .5, .06, 0x3f8a6a, { at: [-.25, .42, .28], rot: [0, -.5, 0] }), box(.42, .5, .06, 0x3f8a6a, { at: [.25, .42, .28], rot: [0, .5, 0] }), ...[-1, 1].flatMap(s => [ball(.12, F2, { at: [s * .4, .42, .12], scale: [.8, 1.5, .9], rot: [-.5, 0, s * .4] }, 10), ball(.12, F2, { at: [s * .19, .05, .2], scale: [1, .5, 1.5] }, 9)]), ball(.27, 0x5c3c2a, { at: [.34, .2, -.45], scale: [.8, 1.4, .22], rot: [-.5, .4, -.5], shade: .1 }, 12)], b);
    const h = this.head = new THREE.Group(); h.position.set(0, .82, .06); b.add(h);
    add([ball(.31, F, { at: [0, .16, 0], scale: [1.08, .98, 1], shade: .06 }, 16), ball(.17, C, { at: [0, .06, .24], scale: [1.25, .85, .8], shade: 0 }, 12), ball(.065, 0x33281f, { at: [0, .15, .37], scale: [1.3, .8, .8], shade: 0 }, 9), box(.13, .14, .05, 0xffffff, { at: [0, -.06, .34], shade: 0 }), box(.012, .14, .055, 0xb9a88c, { at: [0, -.06, .342], shade: 0 }), ...[-1, 1].flatMap(s => [ball(.09, F2, { at: [s * .27, .4, -.03], scale: [1, 1, .6] }, 9), ball(.045, 0x2b2420, { at: [s * .14, .22, .27], shade: 0 }, 8), ball(.016, 0xffffff, { at: [s * .125, .24, .31], shade: 0 }, 5)]),
      cyl(.36, .38, .06, 0x3f8a6a, { at: [0, .37, 0], rot: [-.08, 0, 0], shade: 0 }, 16), cyl(.2, .26, .2, 0x4f9c78, { at: [0, .48, -.01], rot: [-.08, 0, 0], shade: 0 }, 14), cyl(.265, .27, .05, 0xf0c052, { at: [0, .41, 0], rot: [-.08, 0, 0], shade: 0 }, 14), ball(.05, 0xe8593f, { at: [.2, .47, .15], scale: [1, 1.5, .6], shade: 0 }, 7)], h);
  }
  caiman(add, b) {
    const G = 0x64784a, G2 = 0x4d5f3a, C = 0xd8cc98;
    add([ball(.38, G, { at: [0, .38, -.06], scale: [1, 1.08, .92], shade: .16 }, 16), ball(.28, C, { at: [0, .36, .12], scale: [.95, 1.1, .8], shade: .1 }, 14), box(.4, .5, .06, 0x3f6a78, { at: [-.25, .42, .27], rot: [0, -.5, 0] }), box(.4, .5, .06, 0x3f6a78, { at: [.25, .42, .27], rot: [0, .5, 0] }), ...[-1, 1].flatMap(s => [ball(.11, G2, { at: [s * .39, .42, .14], scale: [.8, 1.5, .9], rot: [-.6, 0, s * .4] }, 10), ball(.12, G2, { at: [s * .19, .05, .2], scale: [1, .5, 1.5] }, 9)]), ...[0, 1, 2, 3, 4].map(i => ball(.2 - i * .034, G, { at: [.2 + i * .15, .12 - i * .01, -.42 - i * .05], shade: .1 }, 9)), ...[0, 1, 2, 3].map(i => cone(.05, .1, G2, { at: [0, .7 - i * .13, -.38 - i * .02], rot: [-1.1, 0, 0], shade: 0 }, 4))], b);
    const h = this.head = new THREE.Group(); h.position.set(0, .82, .04); b.add(h);
    add([ball(.27, G, { at: [0, .14, 0], scale: [1.08, .9, 1], shade: .06 }, 16), ball(.2, G, { at: [0, .08, .38], scale: [.95, .45, 1.65], shade: .05 }, 13), ball(.19, C, { at: [0, .01, .35], scale: [.92, .4, 1.6], shade: 0 }, 13), ...[-1, 1].flatMap(s => [ball(.035, 0x39422c, { at: [s * .07, .17, .66], shade: 0 }, 7), ball(.09, G, { at: [s * .15, .3, .13], shade: 0 }, 10), ball(.055, 0xe2bd5a, { at: [s * .165, .31, .195], shade: 0 }, 9), box(.018, .07, .02, 0x2b2420, { at: [s * .17, .31, .243], shade: 0 }), ...[.3, .44, .56].map(z => cone(.02, .055, 0xfffaf0, { at: [s * (.19 - (z - .3) * .16), .035, z], rot: [3.14, 0, 0], shade: 0 }, 4))]),
      cyl(.5, .53, .045, 0xd9b871, { at: [0, .4, -.06], rot: [-.1, 0, 0], shade: 0 }, 22), cyl(.22, .27, .22, 0xd9b871, { at: [0, .51, -.07], rot: [-.1, 0, 0], shade: .06 }, 16), cyl(.275, .28, .06, 0xa8503c, { at: [0, .43, -.06], rot: [-.1, 0, 0], shade: 0 }, 16)], h);
  }
  // Between shells, so he wears a copper kettle.
  hermit(add, b) {
    const R = 0xc8593f, R2 = 0xa8452f, P = 0xf0b48c, C = 0xb8743f, C2 = 0xd99a5a;
    add([ball(.44, C, { at: [0, .5, -.2], scale: [1.05, .95, 1.05], shade: .22 }, 18), cyl(.24, .3, .1, C2, { at: [0, .92, -.24], shade: 0 }, 16), ball(.07, 0x3a2a20, { at: [0, 1.02, -.24], shade: 0 }, 8), cone(.13, .5, C2, { at: [.5, .66, -.3], rot: [0, 0, -.9], shade: .1 }, 9), cyl(.46, .46, .05, C2, { at: [0, .36, -.2], shade: 0 }, 18), ...[-1, 1].flatMap(s => [0, 1, 2].flatMap(i => [cyl(.045, .06, .4, R, { at: [s * (.36 + i * .03), .16, .22 - i * .2], rot: [.2 - i * .2, 0, s * .95], shade: .1 }, 6), cone(.045, .24, R2, { at: [s * (.56 + i * .03), .06, .24 - i * .24], rot: [0, 0, s * 2.7], shade: 0 }, 6)])),
      ball(.2, R, { at: [-.42, .4, .32], scale: [1, .8, 1.3], shade: .1 }, 11), ball(.13, R2, { at: [-.5, .47, .54], scale: [.6, .7, 1.4], rot: [-.2, .2, 0], shade: 0 }, 9), ball(.1, R2, { at: [-.34, .36, .56], scale: [.6, .6, 1.3], shade: 0 }, 8), ball(.13, R, { at: [.4, .36, .36], scale: [1, .8, 1.2], shade: .1 }, 9)], b);
    const h = this.head = new THREE.Group(); h.position.set(0, .5, .2); b.add(h);
    add([ball(.24, R, { at: [0, .02, .04], scale: [1.05, .85, .9], shade: .08 }, 14), ball(.15, P, { at: [0, -.06, .2], scale: [1.1, .7, .7], shade: 0 }, 10), ...[-1, 1].flatMap(s => [cyl(.028, .036, .34, R, { at: [s * .11, .28, .1], rot: [.12, 0, -s * .14], shade: 0 }, 6), ball(.085, 0xfdf6e6, { at: [s * .135, .48, .13], shade: 0 }, 11), ball(.045, 0x2b2420, { at: [s * .14, .485, .195], shade: 0 }, 8), ball(.015, 0xffffff, { at: [s * .155, .51, .23], shade: 0 }, 5), cyl(.008, .012, .5, R2, { at: [s * .2, .14, .34], rot: [1.1, 0, -s * .7], shade: 0 }, 4), box(.1, .016, .03, R2, { at: [s * .135, .59, .14], rot: [0, 0, -s * .22], shade: 0 })])], h);
  }
  cheer() { this.hop = 1; }
  update(t, dt, player) {
    this.hop = Math.max(0, this.hop - dt * 1.6); const near = Math.hypot(player.x - this.at.x, player.z - this.at.z) < 7, want = near ? Math.max(-1.1, Math.min(1.1, Math.atan2(player.x - this.at.x, player.z - this.at.z) - this.root.rotation.y)) : Math.sin(t * .4) * .7;
    this.head.rotation.y = damp(this.head.rotation.y, want, 5, dt); this.head.rotation.x = Math.sin(t * 1.4) * .05 - this.hop * .35; this.bird.position.y = .9 + Math.abs(Math.sin(this.hop * 9)) * .22 * this.hop + Math.sin(t * 2) * .012; this.bird.rotation.z = Math.sin(t * 1.1) * .03;
  }
}

export class Shop {
  // g: { audio, ui, pics, keeper, onGear(kind), onClose, onSold }
  constructor(g) { Object.assign(this, g); this.root = $('#shop'); this.open = false; this.pick = {}; this.root.addEventListener('click', e => this.click(e)); }
  show(save) {
    this.save = save; this.open = true; for (const k in GEAR) this.pick[k] = save.using[k]; this.tabs = ['sell', ...STOCK[this.keeper.where]]; this.root.dataset.where = this.keeper.where; this.seen = save.coins; this.tab = 'sell'; this.draw(); this.root.classList.add('show'); this.audio.mallet(5, .15); this.audio.mallet(9, .15, .1); this.keeper.cheer();
  }
  // What this shop puts on the counter, and anything of the kind you already have.
  goods(kind) { return GEAR[kind].filter(g => this.save.owned[kind].includes(g.id) || !g.secret && (!g.where || g.where === this.keeper.where)); }
  hide() { if (!this.open) return; this.open = false; clearInterval(this.count); this.root.classList.remove('show'); this.onClose(); }
  icon(tab) { return tab === 'sell' ? ART.basket : `<img src="${this.pics.gear(tab, this.save.using[tab])}" alt="">`; }
  draw() {
    const was = $('#shopBody .row'); this.at = was && { tab: this.drawn, top: was.scrollTop }; this.drawn = this.tab; // a long counter stays where it was scrolled to
    const s = this.save; $('#tabs').innerHTML = this.tabs.map(t => `<button data-tab="${t}" class="${t === this.tab ? 'on' : ''}" aria-label="${{ sell: 'Sell fish', rod: 'Rods', bait: 'Bait', fly: 'Flies', bobber: 'Bobbers', boat: 'Boats' }[t] || t}">${this.icon(t)}${t !== 'sell' && this.goods(t).some(g => !s.owned[t].includes(g.id) && g.price <= s.coins) ? '<em></em>' : ''}</button>`).join('');
    $('#shopBody').innerHTML = this.tab === 'sell' ? this.sellTab() : this.gearTab(this.tab); this.money(s.coins);
    const row = $('#shopBody .row'), on = row?.querySelector('.on'); if (on) { row.scrollTop = this.at?.tab === this.tab ? this.at.top : 0; const R = row.getBoundingClientRect(), B = on.getBoundingClientRect(); row.scrollTop += Math.max(0, B.bottom - R.bottom) - Math.max(0, R.top - B.top); }
  }
  sellTab() {
    const groups = {}; for (const f of this.save.basket) (groups[f.id] ??= []).push(f); const ids = Object.keys(groups), worth = l => l.reduce((a, f) => a + coinsFor(f.id, f.inches), 0);
    const wish = `<div class="wants">${ART.heart}<img src="${this.pics.fish(this.save.wish)}" alt=""><b>${FISH[this.save.wish].name}</b><span class="price">+${ART.coin}${this.save.bonus}</span></div>`;
    if (!ids.length) return `${wish}<div class="none">${ART.basket}<p>Your basket is empty</p></div><button class="big go" data-close>${ART.waves}<b>Go fishing</b></button>`;
    const more = id => groups[this.save.wish] && (!id || id === this.save.wish) ? this.save.bonus : 0;
    return `${wish}<div class="tiles">${ids.map(id => `<button class="tile ${more(id) ? 'loved' : ''}" data-sell="${id}" aria-label="Sell ${groups[id].length} ${FISH[id].name}"><img src="${this.pics.fish(id)}" alt="">${groups[id].length > 1 ? `<em>${groups[id].length}</em>` : ''}<span class="price">${ART.coin}${worth(groups[id]) + more(id)}</span></button>`).join('')}</div><button class="big go" data-sell="">${ART.basket}<b>Sell all</b><span class="price">${ART.coin}${worth(this.save.basket) + more()}</span></button>`;
  }
  gearTab(kind) {
    const s = this.save, g = GEAR[kind].find(q => q.id === this.pick[kind]), own = s.owned[kind].includes(g.id), on = s.using[kind] === g.id, can = s.coins >= g.price;
    const says = about(kind, g), goods = this.goods(kind), n = goods.length, across = n < 6 ? n : n < 9 ? Math.ceil(n / 2) : 5; // never so many across that a price won't fit
    const act = on ? `<button class="big done" disabled>${ART.check}<b>Using it</b></button>` : own ? `<button class="big go" data-use="${g.id}">${ART.check}<b>Use it</b></button>` : `<button class="big ${can ? 'go' : 'wait'}" data-buy="${g.id}" aria-label="Buy ${g.name} for ${g.price} coins"><s style="width:${Math.min(100, s.coins / g.price * 100)}%"></s><b>${can ? 'Buy' : `${s.coins} /`}</b><span class="price">${ART.coin}${g.price}</span></button>`;
    return `<div class="look ${n > 10 ? 'slim' : ''}"><img src="${this.pics.gear(kind, g.id)}" alt=""><div><header><h2>${g.name}</h2></header>${says}</div></div>
      <div class="row" style="--n:${across}">${goods.map(q => { const o = s.owned[kind].includes(q.id); return `<button data-pick="${q.id}" class="${q.id === g.id ? 'on' : ''} ${o ? 'own' : ''}" aria-label="${q.name}"><img src="${this.pics.gear(kind, q.id)}" alt="">${s.using[kind] === q.id ? `<em>${ART.check}</em>` : ''}${o ? '' : `<span class="price">${ART.coin}${q.price}</span>`}</button>`; }).join('')}</div>${act}`;
  }
  // Coins tick up one by one, so even a big sale can be watched.
  money(to) { const e = $('#shopCoins'), from = this.seen; this.seen = to; clearInterval(this.count); const set = n => { e.innerHTML = ART.coin + `<b>${n}</b>`; }; if (to <= from) return set(to); let i = 0; const n = Math.min(14, to - from); set(from); this.count = setInterval(() => { i++; set(Math.round(from + (to - from) * i / n)); this.audio.coin(i); if (i >= n) clearInterval(this.count); }, 65); }
  click(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = this.save;
    if ('close' in d) { this.audio.tap(); return this.hide(); }
    if (d.tab) { this.tab = d.tab; this.audio.tap(); return this.draw(); }
    if ('sell' in d) { if (!s.sell(d.sell || null)) return; this.keeper.cheer(); this.onSold(); if (s.granted) this.audio.fanfare(3); this.ui.purse(s); return this.draw(); }
    if (d.pick) { this.pick[this.tab] = d.pick; this.audio.tap(); return this.draw(); }
    if (d.use) { s.use(this.tab, d.use); this.audio.mallet(7, .16); this.onGear(this.tab); return this.draw(); }
    if (d.buy) { if (!s.buy(this.tab, d.buy)) { this.audio.nibble(0); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; } this.audio.fanfare(2); this.keeper.cheer(); this.onGear(this.tab); this.ui.purse(s); return this.draw(); }
  }
}
