// Runs the story at the lake: who you can talk to, what the lantern lights, what is still shut, and the notes in the journal.
// The words are in js/data/tale.js.
import * as THREE from 'three';
import { LAKE } from './data/lake.js';
import { PEOPLE } from './data/village.js';
import { STEP, GOAL, TALK, RIDDLE, CHART, VERSE, ORDER, BEACON, RINGS, VIEWS, FOUND, LETTER, PAID, PIKE } from './data/tale.js';
import { ART } from './icons.js';
import { CARVED } from './villageprops.js';
import { rings } from './games.js';
import { outline } from './fishmodel.js';
import { shut } from './lake.js';
import { surface, level, room } from './terrain.js';
import { U, clamp, damp, smooth, merge } from './util.js';

const INN = [-102.6, 7], WINDOW = [-97.6, 63.6], TAVERN = [-86.2, 9.8], far = (P, [x, z]) => Math.hypot(P.x - x, P.z - z), who = id => ({ id, ...PEOPLE[id] });
const stoneMat = new THREE.MeshLambertMaterial({ vertexColors: true });
export class Tale {
  // g: { scene, village, tavern, talk, games, audio, ui, sky, fx, player, boat, pics, book, fade, go: { in, out } }
  constructor(g) {
    Object.assign(this, g); this.showing = null; this.rise = null; this.guttering = null; this.wet = 0; this.moan = 0;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), k = x.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(255,214,140,1)'); k.addColorStop(.3, 'rgba(255,170,80,.42)'); k.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = k; x.fillRect(0, 0, 64, 64); const map = new THREE.CanvasTexture(c), o = { map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false };
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ ...o, opacity: 0 })); this.halo.scale.setScalar(1.5); this.pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ ...o, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.halo.renderOrder = this.pool.renderOrder = 7; this.scene.add(this.halo, this.pool);
    this.page = { news: () => this.news(), cheer: () => { this.audio.fanfare(3); this.ui.purse(this.save); }, play: k => { this.talk.after = () => this.games.play(k, k === 'stones' ? this.t.stones < 1 : null); return null; }, sleep: (t, kind) => { this.talk.after = () => this.sleep(t, kind); return null; } };
  }
  get t() { return this.save.tale; }
  get busy() { return !!(this.rise || this.showing); }
  // Someone sat down to play: put the world the way they left it.
  use(save) { this.save = save; this.rise = this.showing = this.guttering = null; this.village.box.visible = false; document.body.classList.remove('news'); this.world(); }
  world() { const s = this.t.step; shut.mist = s < STEP.cove; shut.door = s < STEP.tarn; this.village.light(s >= STEP.cove ? ORDER : this.t.lit); if (this.tavern.scene) this.tavern.hang(this.t.views, id => this.view(id)); }
  write() { this.save.write(); }
  news() { document.body.classList.add('news'); this.write(); this.world(); this.ui.purse(this.save); setTimeout(() => this.ui.toast('notes', 'New in your notes'), 500); }
  view(id) { return `assets/views/${id}.jpg`; }
  sleep(t, kind) { this.audio.page(); this.fade(() => { const S = this.sky; S.t = t; S.skip = 0; S.kind = kind; S.left = 170; const w = kind === 'rain' ? 1 : 0; S.rain = w; S.fog = 0; S.dim = w * .3; this.audio.mallet(4, .14, .6); this.audio.mallet(7, .14, .8); }); }

  // What is within reach. aboard: standing in the boat.
  near(P, aboard) {
    const T = this.t, S = STEP;
    if (room.now) { for (const p of Object.values(this.tavern.people)) if (Math.hypot(P.x - p.x, P.z - p.z) < 2.75) return { kind: 'talk', act: () => this.chat(p.id, p) }; return far(P, this.tavern.door.at) < 1.5 ? { kind: 'exit', act: () => this.go.out() } : null; }
    if (P.x > -58) return null;
    if (Math.abs(P.x - LAKE.door.at[0]) < 5 && P.z > 24 && P.z < 33 && T.step === S.cove) return { kind: 'stone', act: () => this.games.play('door', T.rings) };
    if (P.x < -138 && P.z < 10 && far(P, LAKE.props.find(p => p.prop === 'keeperChest').at) < (aboard ? 5.6 : 2.6) && T.step === S.tarn) return { kind: 'chest', act: () => this.open() };
    if (aboard) return null;
    for (const p of Object.values(this.village.people)) if (Math.hypot(P.x - p.x, P.z - p.z) < 2.75) return { kind: 'talk', act: () => this.chat(p.id, p) };
    if (far(P, TAVERN) < 1.7) return { kind: 'enter', act: () => this.go.in() };
    if (far(P, INN) < 1.7) return { kind: 'bed', act: () => this.chat('fenwick', this.village.people.fenwick) };
    for (const b of this.village.beacons) if (Math.hypot(P.x - b.x, P.z - b.z) < 2.9) { if (T.step === S.lantern) return T.lit.includes(b.id) || this.guttering ? null : { kind: 'lantern', act: () => this.kindle(b) }; return T.step < S.lantern ? { kind: 'eye', act: () => this.talk.start({ name: 'An old beacon', icon: 'flame' }, { text: `${BEACON[b.id]} The bowl is cold, and has been for years.`, choices: [['close', 'Leave it']] }) } : null; }
    if (far(P, WINDOW) < 4.4) return { kind: 'eye', act: () => { const first = !T.seen; T.seen = true; if (first) this.news(); this.talk.start({ name: 'The chapel window', icon: 'chapel' }, { text: 'There is no glass left, only three stone rings, one inside the other. Each still holds a single bead. The keeper kept hers polished.', art: 'window', choices: [['notes', 'Draw it in my notes']] }); } };
    if (T.met.includes('wren')) for (const v of VIEWS) if (!T.views.includes(v.id) && far(P, v.at) < v.r) return { kind: 'eye', act: () => { T.views.push(v.id); this.save.coins += PAID; this.page.cheer(); this.news(); this.talk.start({ name: v.name, icon: 'eye' }, FOUND(v)); } };
    return null;
  }
  chat(id, body) { this.player.face(body.x, body.z); this.talk.start(who(id), TALK[id]({ tale: this.t, save: this.save, page: this.page }), body); }

  // ---- the sunken box
  // Called when a line lands on the lake. True when it caught the box and not a fish.
  snag(p) {
    if (this.t.step !== STEP.chart || Math.hypot(p.x - LAKE.chest.at[0], p.z - LAKE.chest.at[1]) > LAKE.chest.r) return false;
    this.rise = { t: 0, x: p.x, z: p.z }; const b = this.village.box; b.visible = true; b.position.set(p.x, level(p.x, p.z) - 2, p.z); this.audio.hook(); this.fx.splash(p.x, p.z, .8); return true;
  }
  haul(dt) {
    const r = this.rise, P = this.player.pos, b = this.village.box, y = level(r.x, r.z); r.t += dt; const k = smooth(0, 1.6, r.t), m = smooth(1.7, 2.7, r.t), d = Math.hypot(P.x - r.x, P.z - r.z) || 1, x = P.x - (P.x - r.x) / d * 1.5, z = P.z - (P.z - r.z) / d * 1.5;
    b.position.set(r.x + (x - r.x) * m, y - 1.6 + k * 1.7 + (P.y + .55 - y - .1) * m + Math.sin(m * Math.PI) * 1.1, r.z + (z - r.z) * m); b.rotation.set(Math.sin(r.t * 5) * .08 * (1 - m), r.t * .5, 0); if (r.t < 2 && Math.random() < dt * 14) this.fx.ripple(r.x, r.z, 1.4); if (r.t < 1.8 && Math.random() < dt * 5) { this.fx.splash(r.x, r.z, .4); this.audio.splash(.3); } this.player.face(b.position.x, b.position.z);
    if (r.t > 3.1) { this.rise = null; this.fx.sparkle(b.position.x, b.position.y + .5, b.position.z, 26, [0xffd98a, 0xffffff], 3); this.audio.fanfare(3); this.t.step = STEP.lantern; this.news(); this.talk.after = () => { b.visible = false; }; this.talk.start({ name: 'The keeper\'s lantern', icon: 'lantern' }, { text: 'Wrapped in oilcloth, and it lights at the first try. Fish come to it in the dark. Cut into the lid of the box is a verse:', choices: [['notes', 'Read the lid', { verse: VERSE, choices: [['flame', 'Four beacons, four lines']] }]] }); }
  }

  // ---- the four beacons
  kindle(b) {
    const T = this.t; this.player.face(b.x, b.z); T.lit.push(b.id); this.village.light(T.lit); this.audio.whoosh(); this.fx.sparkle(b.fire[0], b.fire[1], b.fire[2], 18, [0xffb45a, 0xffe2a0], 2.6); this.write();
    if (T.lit.length < 4) return; let ok = 0; while (ok < 4 && T.lit[ok] === ORDER[ok]) ok++;
    if (ok < 4) { this.guttering = { t: 1.6, keep: ok }; return; }
    T.step = STEP.cove; this.village.light(ORDER); this.showing = { t: 6.5, wait: 1.2, x: -146, y: 3.4, z: 49, yaw: .12, pitch: .13, dist: 25 };
  }
  gutter(dt) { const G = this.guttering, T = this.t; if ((G.t -= dt) > 0) return; if (T.lit.length > G.keep) { T.lit.pop(); this.village.light(T.lit); this.audio.hush({ f: 900, to: 300, dur: .5, vol: .4 }); G.t = .45; return; } this.guttering = null; this.write(); this.ui.toast('flame', G.keep ? `${G.keep} still burning` : 'They all went out'); }

  // ---- the door, and what is behind it
  turned(at) { this.t.rings = at; }
  opened() { this.t.step = STEP.tarn; this.news(); this.showing = { t: 5, wait: 0, x: LAKE.door.at[0], y: 2.6, z: 25, yaw: 0, pitch: .1, dist: 13 }; this.audio.hush({ f: 180, to: 90, dur: 3, vol: .8, q: .6, attack: .4 }); this.audio.tone(55, { type: 'triangle', dur: 3, vol: .3, to: 42, attack: .3 }); }
  open() { this.audio.fanfare(3); this.t.step = STEP.rod; this.save.give('rod', 'keeper'); this.onGear(); this.news(); this.talk.start({ name: 'The keeper\'s chest', icon: 'chest' }, { ...LETTER, art: 'rod', choices: [['line', 'Take the Keeper\'s Rod']] }); }
  // After a game. Beating someone the first time earns something to fish with.
  played(kind, won, score) {
    if (kind === 'door') return this.opened(); const T = this.t, first = won && !T[kind]; if (won) T[kind] = kind === 'darts' ? Math.max(T.darts, score) : T.stones + 1;
    if (first) this.prize = kind; if (won) this.write();
  }
  after(kind) { // the panel closed
    if (!this.prize || this.prize !== kind) return; this.prize = null; const id = kind === 'darts' ? 'bell' : 'owl', p = kind === 'darts' ? 'joss' : 'ilse'; this.save.give('bobber', id); this.onGear(); this.talk.start(who(p), { text: kind === 'darts' ? 'Fair is fair. That is a very good hat. Here, I made this bobber from the last scrap of the old bell. It rings when they nibble. Well, it should.' : 'You did your homework. I carved this one during a very long winter. It is an owl. People say it looks like a potato.', art: 'bobber ' + id, choices: [['fun', 'Thank you']] }, this.tavern.people[p]);
  }

  // ---- drawings
  art(name) {
    const [kind, id] = name.split(' '), row = l => `<div class="strip">${l.join('')}</div>`, pic = (src, cap) => `<figure><img src="${src}" alt=""><figcaption>${cap}</figcaption></figure>`, ico = (i, cap = '') => `<figure>${ART[i]}<figcaption>${cap}</figcaption></figure>`;
    if (kind === 'burbot') return row([`<svg viewBox="0 5 100 50" class="ink"><path d="${outline('burbot')}"/><path d="M11 33q1 5 5 8" fill="none" stroke="#22373f" stroke-width="1.6"/></svg>`, ico('night', 'after dark'), ico('deep', 'deep water')]);
    if (kind === 'marks') return row([`<figure><svg viewBox="0 0 120 90"><path d="M0 74h120" stroke="#4b8a90" stroke-width="3"/><path d="M52 40L30 14M52 40L76 18M52 40L34 64M52 40L74 60" stroke="#a3815c" stroke-width="6"/><path d="M42 74l4-34h14l4 34z" fill="#b59a72"/><path d="M66 74V32h20v42zM62 34l14-20 14 20z" fill="#5f6b70"/><path d="M30 74V54h36v20z" fill="#84868a"/></svg><figcaption>mill behind chapel</figcaption></figure>`, `<figure><svg viewBox="0 0 120 90"><path d="M0 74h120" stroke="#4b8a90" stroke-width="3"/><path d="M52 74l3-44M68 74l-3-44" stroke="#74583f" stroke-width="4"/><path d="M48 18h24v14H48z" fill="#b8a27c"/><path d="M44 19l16-12 16 12z" fill="#8a4a38"/><path d="M22 74L36 26l12 6-4 42zM98 74L84 20l-12 10 4 44z" fill="#75726d"/></svg><figcaption>lookout in the split</figcaption></figure>`]);
    if (kind === 'cross') return this.book.chart('lake', [[LAKE.chest.at, [-60, 42]], [LAKE.chest.at, [-136, 27]]]);
    if (kind === 'day') return row([ico('dawn', 'first'), ico('day', 'second'), ico('dusk', 'third'), ico('night', 'last')]);
    if (kind === 'order1') return row([pic(this.carved('heron'), 'dawn'), ico('day', '?'), ico('dusk', '?'), ico('night', '?')]);
    if (kind === 'window') return `<div class="round-window">${rings(RINGS.want)}</div>`;
    if (kind === 'pairs') return `<svg viewBox="0 0 120 56">${[14, 40].map(y => [34, 58, 82].map(x => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="#75837f"/>`).join('')).join('')}</svg>`;
    if (kind === 'pike') return row([`<svg viewBox="0 5 100 50" class="ink"><path d="${outline('northern_pike')}"/></svg>`, ico('mill', 'the mill'), ico('drowned', 'the drowned wood')]);
    if (kind.startsWith('coins')) return `<div class="paid">${ART.coin}<b>${kind.slice(5) || 100}</b></div>`;
    if (kind === 'rod') return `<img src="${this.pics.gear('rod', 'keeper')}" alt="">`; if (kind === 'bobber') return `<img src="${this.pics.gear('bobber', id)}" alt="">`; return '';
  }
  carved(id) { return this.pics.cache['carved' + id] ??= this.pics.shoot(() => { const m = new THREE.Mesh(merge(CARVED[id]()), stoneMat); m.scale.setScalar(.52); m.position.y = -.5; m.rotation.y = -.7; return m; }, .57, 1); }
  // The notes page: what to do next, then every clue so far.
  notes() {
    const T = this.t, S = STEP, L = [], head = this.save.waded ? 'At the lake' : 'Next', verse = l => `<blockquote>${l.map(x => `<p>${x}</p>`).join('')}</blockquote>`; document.body.classList.remove('news');
    if (T.step === S.riddle) L.push(['Tobias\'s riddle', verse(RIDDLE)]); if (T.step === S.chart) L.push(['Where the box went down', verse(CHART)]);
    if (T.step >= S.lantern) { if (T.step < S.cove) L.push(['Cut into the lid', verse(VERSE)]); L.push(['The keeper\'s lantern', '<p>It lights itself at dusk. While it burns, fish find your bait twice as fast.</p>']); }
    if (T.seen && T.step < S.tarn) L.push(['The chapel window', this.art('window')]);
    const left = VIEWS.filter(v => !T.views.includes(v.id)); if (T.met.includes('wren') && left.length) L.push(['Wren\'s lost places', `<div class="strip">${left.map(v => `<figure><img class="painting" src="${this.view(v.id)}" alt=""></figure>`).join('')}</div>`]);
    if (T.met.includes('pike') && !T.pike) L.push(['Ada\'s pike', `<p>A northern pike, ${PIKE} inches or longer. By the mill, or in the Drowned Wood.</p>`]);
    return `<article class="notes"><header><h2>${head}</h2></header><p class="next">${GOAL[T.step] || GOAL.at(-1)}</p></article>${L.map(([h, b]) => `<article class="notes"><header><h2>${h}</h2></header>${b}</article>`).join('')}`;
  }

  update(dt) {
    const P = this.player.pos, T = this.t; if (!T) return;
    if (this.rise) this.haul(dt); if (this.guttering) this.gutter(dt);
    if (this.showing) { const s = this.showing; s.wait -= dt; if (s.wait < 0 && !s.went) { s.went = true; if (shut.mist && T.step >= STEP.cove) { this.news(); this.audio.fanfare(3); } } if ((s.t -= dt) < 0) this.showing = null; }
    const on = T.step >= STEP.lantern && !room.now ? smooth(.3, .8, this.sky.night) : 0, h = this.player.heading, F = 1 + Math.sin(U.time.value * 8) * .04; this.halo.material.opacity = on * .95 * F; this.pool.material.opacity = on * .34 * F; this.halo.visible = this.pool.visible = on > .01; this.halo.position.set(P.x - Math.cos(h) * .55, P.y + .72, P.z + Math.sin(h) * .55); this.pool.position.set(P.x, Math.max(surface(P.x, P.z), level(P.x, P.z)) + .12, P.z); this.lit = on > .5;
    if (room.now) return; const [cx, cz] = LAKE.chest.at, d = Math.hypot(P.x - cx, P.z - cz);
    if (T.step === STEP.chart && d < 9 && !this.rise && (this.wet -= dt) < 0) { this.wet = .5 + Math.random() * .8; this.fx.ripple(cx + Math.random() * 1.6 - .8, cz + Math.random() * 1.6 - .8, .5, .7); } // a few bubbles, for sharp eyes
    if (shut.mist && this.boat.aboard && P.z < 55.5 && P.x < -134 && P.x > -160) { if ((this.moan -= dt) < 0) { this.moan = 14; this.ui.toast('cove', 'The mist turns you back'); this.audio.hush({ f: 300, to: 200, dur: 1.4, vol: .3, attack: .5 }); } } else this.moan = Math.min(this.moan, 1);
  }
}
