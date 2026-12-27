// Three players, each with their own save on this device. Everything is written the moment it changes.
import { SHORE } from './data/biomes.js';
import { RIVER } from './data/river.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { FISH, medal } from './data/fish.js';
import { GEAR, gear } from './data/gear.js';
import { DIFFICULTY } from './config.js';
import { clamp, lerp } from './util.js';

export const SLOTS = 3;
const KEY = 'tidewander.', VERSION = 1;
const raw = {
  get: k => { try { return localStorage.getItem(KEY + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(KEY + k, v); return true; } catch { return false; } },
  del: k => { try { localStorage.removeItem(KEY + k); } catch {} },
};
export const settings = raw;
export const canSave = () => { const ok = raw.set('test', '1') && raw.get('test') === '1'; raw.del('test'); return ok; };

export const coinsFor = (id, inches) => { const { size: [a, b], coins: [lo, hi] } = FISH[id]; return Math.round(lerp(lo, hi, clamp((inches - a) / (b - a), 0, 1))); };
export const PLACES = [...SWAMP.places, ...EMBER.places, ...RIVER.places, ...SHORE.places];
// Every fish that lives in the river.
export const RIVER_FISH = [...new Set(RIVER.waters.flatMap(w => Object.keys(w.fish)))];
export const LAKE_FISH = [...new Set(LAKE.waters.flatMap(w => Object.keys(w.fish)))].filter(id => !RIVER_FISH.includes(id));
export const SWAMP_FISH = [...new Set(SWAMP.waters.flatMap(w => Object.keys(w.fish)))];
export const REEF_FISH = [...new Set(EMBER.waters.flatMap(w => Object.keys(w.fish)))];
const HIDDEN = ['arctic_char', 'lake_sturgeon', 'arapaima', 'coelacanth']; // behind the stone door, the roots and the gate: never wished for
export const placeAt = (x, z) => PLACES.find(({ rect: r }) => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]);

const num = (v, d = 0) => Number.isFinite(v) && v >= 0 ? v : d, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
// How far the story at the lake has come. step counts up through js/data/tale.js; everything else is what has been found, lit or won.
const list = (v, ok) => (Array.isArray(v) ? v : []).filter(ok);
const tidy = d => { d = obj(d); return { step: Math.min(99, Math.floor(num(d.step))), lit: list(d.lit, s => typeof s === 'string'), rings: list(d.rings, Number.isInteger).length === 3 ? d.rings : null, seen: !!d.seen, lamp: d.lamp !== false, views: list(d.views, s => typeof s === 'string'), pike: !!d.pike, met: list(d.met, s => typeof s === 'string'), darts: num(d.darts), stones: num(d.stones) }; };
// The story in the swamp, the same way: js/data/marsh.js. turns: how each mirror stands.
const tidyMarsh = d => { d = obj(d); return { step: Math.min(99, Math.floor(num(d.step))), turns: list(d.turns, n => Number.isInteger(n) && n >= 0 && n < 8).length === 6 ? d.turns : null, seen: list(d.seen, s => typeof s === 'string'), met: list(d.met, s => typeof s === 'string'), frogs: num(d.frogs) }; };
// The story on the island: js/data/song.js. heard: the vents listened to. floats: the glass ones brought back.
const tidySong = d => { d = obj(d); const names = v => [...new Set(list(v, s => typeof s === 'string'))]; return { step: Math.min(99, Math.floor(num(d.step))), heard: names(d.heard), met: names(d.met), floats: names(d.floats), drums: num(d.drums) }; };
// What the map shows so far, or null for a player from before there was one. See js/atlas.js.
const sheet = d => d && ['x', 'z', 'w', 'd'].every(k => Number.isInteger(d[k]) && d[k] % 4 === 0) && d.w > 0 && d.d > 0 && d.w * d.d < 4e6 && typeof d.near === 'string' && typeof d.far === 'string' ? { ...d, found: list(d.found, s => typeof s === 'string') } : null;
export class Save {
  // Read a slot. Anything missing or damaged falls back to a sensible start, piece by piece.
  constructor(slot, data = {}) {
    data = obj(data); this.slot = slot; this.badge = typeof data.badge === 'string' ? data.badge : null; this.mode = DIFFICULTY[data.mode] ? data.mode : null; this.look = typeof data.look === 'string' ? data.look : null;
    this.coins = Math.floor(num(data.coins)); this.sold = num(data.sold); this.time = num(data.time, .1) % 1; this.wish = FISH[data.wish] ? data.wish : 'fluke'; this.wishes = num(data.wishes); this.sailed = !!data.sailed; this.hiked = !!data.hiked; this.rowed = !!data.rowed; this.waded = !!data.waded; this.landed = !!data.landed; this.tale = tidy(data.tale); this.marsh = tidyMarsh(data.marsh); this.song = tidySong(data.song); this.map = sheet(data.map);
    this.basket = (Array.isArray(data.basket) ? data.basket : []).filter(f => FISH[f?.id] && num(f.inches));
    this.fish = {}; for (const [id, r] of Object.entries(obj(data.fish))) if (r && num(r.count)) this.fish[id] = { count: r.count, best: num(r.best), first: num(r.first), at: r.at && Number.isFinite(r.at.x) && Number.isFinite(r.at.z) ? r.at : null };
    this.owned = {}; this.using = {};
    for (const kind in GEAR) { const own = obj(data.owned)[kind], ids = GEAR[kind].map(g => g.id); this.owned[kind] = [...new Set([ids[0], ...(Array.isArray(own) ? own : [])])].filter(id => ids.includes(id)); const on = obj(data.using)[kind]; this.using[kind] = this.owned[kind].includes(on) ? on : ids[0]; }
  }
  static load(slot) {
    const s = raw.get('save.' + slot); if (!s) return null;
    try { return new Save(slot, JSON.parse(s)); } catch { raw.set('damaged.' + slot, s); return null; } // keep the damaged text, in case it can be rescued
  }
  static erase(slot) { raw.del('save.' + slot); }
  write() { const { badge, mode, look, time, wish, wishes, sailed, hiked, rowed, waded, landed, tale, marsh, song, map, coins, sold, basket, fish, owned, using } = this; return raw.set('save.' + this.slot, JSON.stringify({ v: VERSION, badge, mode, look, time, wish, wishes, sailed, hiked, rowed, waded, landed, tale, marsh, song, map, coins, sold, basket, fish, owned, using })); }

  gear(kind) { return gear(kind, this.using[kind]); }
  get species() { return Object.keys(this.fish).filter(id => FISH[id]).length; }
  // A fish was caught. Returns whether it is the first or the biggest of its kind.
  record(id, inches, x, z) {
    const now = Date.now(), first = !this.fish[id], r = this.fish[id] ??= { count: 0, best: 0, first: now, at: null }, best = inches > r.best;
    r.count++; if (best) { r.best = inches; r.at = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, t: now }; }
    this.write(); return { first, best: best && !first };
  }
  keep(id, inches) { this.basket.push({ id, inches }); this.write(); }
  get golds() { return Object.keys(this.fish).filter(id => FISH[id] && medal(id, this.fish[id].best) === 3).length; }
  // What the pelican is hoping for, and the coins it adds. Fish near home come first; the open sea joins once they have sailed, the river once they have been there.
  get bonus() { return [0, 10, 18, 35][FISH[this.wish].rarity]; }
  newWish() { const far = ['false_albacore', 'mahi', 'bluefin'], ids = Object.keys(FISH).filter(id => id !== this.wish && (this.sailed || !far.includes(id)) && (this.hiked || !RIVER_FISH.includes(id)) && (this.rowed || !LAKE_FISH.includes(id)) && (this.waded || !SWAMP_FISH.includes(id)) && (this.landed || !REEF_FISH.includes(id)) && !HIDDEN.includes(id)); this.wish = ids[Math.floor(Math.random() * ids.length)]; }
  // Sell one kind of fish, or everything. Returns the coins earned.
  sell(id) {
    const out = this.basket.filter(f => !id || f.id === id), granted = out.some(f => f.id === this.wish), sum = out.reduce((a, f) => a + coinsFor(f.id, f.inches), granted ? this.bonus : 0); if (granted) { this.wishes++; this.newWish(); } this.granted = granted;
    this.basket = this.basket.filter(f => !out.includes(f)); this.coins += sum; this.sold += out.length; this.write(); return sum;
  }
  buy(kind, id) {
    const g = GEAR[kind].find(g => g.id === id); if (!g || this.owned[kind].includes(id) || this.coins < g.price) return false;
    this.coins -= g.price; this.owned[kind].push(id); this.using[kind] = id; this.write(); return true;
  }
  // A gift: owned at once, and in hand.
  give(kind, id) { if (!this.owned[kind].includes(id)) this.owned[kind].push(id); this.using[kind] = id; this.write(); }
  use(kind, id) { if (!this.owned[kind].includes(id)) return false; this.using[kind] = id; this.write(); return true; }
}
