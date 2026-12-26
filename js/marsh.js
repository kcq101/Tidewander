// Runs the story in the swamp: the eel for the lamp, the mirrors, and what the roots were holding. The words are in js/data/marsh.js,
// the light in js/mirrors.js. It has the same shape as js/tale.js, and js/main.js asks whichever of the two you are near.
import { SWAMP } from './data/swamp.js';
import { STEP, FOLK, LIGHT, CREATURES, TALK, GOAL, FOUND, LETTER, PAID } from './data/marsh.js';
import { ART } from './icons.js';
import { Mirrors, trace } from './mirrors.js';
import { Marshlife, BEAST } from './marshlife.js';
import { shut } from './lake.js';
import { outline } from './fishmodel.js';
import { room } from './terrain.js';
import { merge } from './util.js';
import * as THREE from 'three';

const TAVERN = [-9.7, 53.3], INN = [17, 53], far = (P, [x, z]) => Math.hypot(P.x - x, P.z - z), who = id => ({ id, ...FOLK[id] });
export class Marsh {
  // g: the same as for Tale, plus tale itself, for the pages both share
  constructor(g) {
    Object.assign(this, g); this.showing = null; this.life = new Marshlife(this.scene, this.fx, this.audio); this.mirrors = new Mirrors(this.scene, this.sky); this.people = this.life.people;
    const P = this.tale.page; this.page = { news: () => this.news(), cheer: () => P.cheer(), play: k => { this.talk.after = () => this.games.play(k); return null; }, sleep: P.sleep, lamp: () => { this.talk.after = () => this.light(); } };
  }
  get m() { return this.save.marsh; }
  get busy() { return !!this.showing; }
  use(save) { this.save = save; this.showing = null; this.m.turns ??= [...LIGHT.start]; this.world(true); }
  world(now) { const M = this.m; shut.roots = M.step < STEP.open; if (M.step >= STEP.open) M.turns = [...LIGHT.answer]; this.mirrors.set(M.turns, M.step >= STEP.lamp, now); }
  news() { document.body.classList.add('news'); this.save.write(); this.ui.purse(this.save); setTimeout(() => this.ui.toast('notes', 'New in your notes'), 500); }

  // What is within reach. aboard: standing in the boat.
  near(P, aboard) {
    const M = this.m, S = STEP;
    if (room.now) { const p = Object.values(this.tavern.people).map(p => [Math.hypot(P.x - p.x, P.z - p.z), p]).sort((a, b) => a[0] - b[0])[0]; if (p[0] < 2.75) return { kind: 'talk', act: () => this.chat(p[1].id, p[1]) }; return far(P, this.tavern.door.at) < 1.5 ? { kind: 'exit', act: () => this.go.out() } : null; }
    if (P.z < 40) return null;
    if (M.step === S.open && far(P, SWAMP.basket.at) < (aboard ? 5.4 : 2.6)) return { kind: 'chest', act: () => this.open() };
    if (M.step < S.open) { let b = null, bd = aboard ? 4.8 : 3.2; this.mirrors.dishes.forEach((d, i) => { const q = far(P, [d.x, d.z]); if (q < bd) { bd = q; b = i; } }); if (b !== null) return M.step < S.lamp ? { kind: 'eye', act: () => this.talk.start({ name: 'A bronze mirror', icon: 'mirror' }, { text: 'Polished on both sides, on a post cut with eight notches. It turns easily. There is nothing for it to catch: the lamp across the lagoon is dark.', choices: [['close', 'Leave it']] }) } : { kind: 'mirror', act: () => this.turn(b) }; }
    if (M.met.includes('linnea')) for (const c of CREATURES) { if (M.seen.includes(c.id) || c.id === 'spoonbill' && !this.life.here) continue; const at = c.id === 'manatee' ? [this.life.cow.x ?? c.at[0], this.life.cow.z ?? c.at[1]] : c.at; if (far(P, at) < c.r) return { kind: 'eye', act: () => { M.seen.push(c.id); this.save.coins += PAID; this.page.cheer(); this.news(); if (M.seen.length === CREATURES.length) this.talk.after = () => this.thanks(); this.talk.start({ name: c.name, icon: 'eye' }, FOUND(c)); } }; }
    if (aboard) return null;
    for (const p of Object.values(this.people)) if (Math.hypot(P.x - p.x, P.z - p.z) < 2.75) return { kind: 'talk', act: () => this.chat(p.id, p) };
    if (far(P, TAVERN) < 1.7) return { kind: 'enter', act: () => this.go.in() }; if (far(P, INN) < 1.9) return { kind: 'bed', act: () => this.chat('perpetua', this.people.perpetua) };
    return null;
  }
  chat(id, body) { this.player.face(body.x, body.z); this.talk.start(who(id), TALK[id]({ marsh: this.m, save: this.save, page: this.page }), body); }
  thanks() { this.save.give('bobber', 'lily'); this.onGear(); this.news(); this.talk.start(who('linnea'), { text: 'All three! I could see you from here, I was jumping. Take this, I carved it from memory. It floats, which is more than I can say for my other carvings.', art: 'bobber lily', choices: [['fun', 'Thank you']] }); }

  // ---- the light
  light() {
    this.m.step = STEP.lamp; this.audio.tone(60, { type: 'sawtooth', dur: 1.6, vol: .12, to: 240, attack: .3 }); this.audio.fanfare(2); this.world(); this.news(); this.showing = { t: 6, wait: .3, x: 29, y: 1.5, z: 69, yaw: -.35, pitch: .3, dist: 24 };
  }
  turn(i) {
    const T = this.m.turns, d = this.mirrors.dishes[i], was = this.mirrors.now; T[i] = (T[i] + 1) % 8; this.player.face(d.x, d.z); this.audio.hush({ f: 320, to: 210, dur: .28, vol: .4, q: 1.2 }); this.audio.tone(130, { type: 'triangle', dur: .2, vol: .16, to: 95 });
    const now = this.mirrors.set(T, true); this.save.write(); if (now.woke.some(l => !was.woke.includes(l))) { this.audio.mallet(9, .14, .15); this.audio.mallet(12, .14, .3); }
    if (this.mirrors.solved) return this.freed(); if (now.gate && !was.gate) { this.mirrors.shake = 1.6; this.audio.hush({ f: 160, to: 90, dur: 1.4, vol: .7, attack: .2 }); this.ui.toast('mirror', `The roots stir. ${now.woke.length ? `Only ${now.woke.length === 1 ? 'one lily is' : 'two lilies are'} awake` : 'No lilies are awake'}`); }
  }
  freed() { this.m.step = STEP.open; shut.roots = false; this.mirrors.set(this.m.turns, true); this.save.write(); this.mirrors.shake = 2; this.showing = { t: 7.5, wait: .8, x: 14, y: 1.8, z: 103, yaw: 3.4, pitch: .3, dist: 17, then: true }; this.audio.hush({ f: 180, to: 80, dur: 3.4, vol: .9, q: .6, attack: .5 }); this.audio.tone(55, { type: 'triangle', dur: 3, vol: .3, to: 40, attack: .3 }); }
  open() { this.audio.fanfare(3); this.m.step = STEP.eye; this.save.give('bait', 'glimmer'); this.onGear(); this.news(); this.talk.start({ name: 'A basket on the ledge', icon: 'basket' }, { ...LETTER, art: 'bait glimmer', choices: [['fun', 'Take the Glimmer Jar']] }); }

  // ---- the frog race
  played(kind, won) { if (kind !== 'frog') return; if (won) { this.prize = !this.m.frogs; this.m.frogs++; this.save.write(); } }
  after(kind) { if (!this.prize || kind !== 'frog') return; this.prize = false; this.save.give('bobber', 'frog'); this.onGear(); this.talk.start(who('pim'), { text: 'Duchess is sulking under the bar. Take this. It is glass, so you can see what it is thinking, which is nothing.', art: 'bobber frog', choices: [['fun', 'Thank you']] }, this.tavern.people.pim); }
  turned() {}

  // ---- drawings
  art(name) {
    const [kind, id] = name.split(' '), row = l => `<div class="strip">${l.join('')}</div>`, ico = (i, cap) => `<figure>${ART[i]}<figcaption>${cap}</figcaption></figure>`;
    if (kind === 'light') return this.chart(id === undefined ? null : +id); if (kind === 'eel') return row([`<svg viewBox="0 5 100 50" class="ink"><path d="${outline('electric_eel')}"/></svg>`, ico('maze', 'the maze'), ico('night', 'after dark')]);
    if (kind === 'creature') return `<img src="${this.beast(id)}" alt="">`; if (kind.startsWith('coins')) return `<div class="paid">${ART.coin}<b>${kind.slice(5)}</b></div>`; if (kind === 'bobber' || kind === 'bait') return `<img src="${this.pics.gear(kind, id)}" alt="">`; return '';
  }
  beast(id) { return this.pics.cache['beast' + id] ??= this.pics.shoot(() => { const m = new THREE.Mesh(merge(BEAST[id]()), this.life.mat); m.scale.setScalar({ manatee: .42, spoonbill: .82, caiman: .5 }[id]); m.position.y = id === 'spoonbill' ? -.62 : -.05; m.rotation.y = -1; return m; }, .57, 1); }
  // The lagoon from above, with every mirror as it stands and the light as it runs. legs: draw that much of the right way instead.
  chart(legs = null) {
    const M = this.m, turns = legs === null ? M.turns : LIGHT.answer, T = legs === null && M.step < STEP.lamp ? { path: [], woke: [], met: [] } : trace(turns), at = ([u, v]) => [30 + u * 26, 22 + v * 26], path = legs === null ? T.path : T.path.slice(0, legs + 1), reached = legs === null ? T.met : T.met.slice(0, legs);
    const seg = path.map(at), lit = path.length > 1 ? `<path d="M${seg.map(p => p.join(' ')).join('L')}" fill="none" stroke="#dc9a2c" stroke-width="3.500" stroke-linejoin="round" ${T.lost && legs === null ? 'stroke-linecap="butt"' : ''}/>` : '', on = (a, b, p) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs(Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.hypot(b[0] - p[0], b[1] - p[1]) - d) < .01; };
    return `<svg viewBox="0 0 262 206" class="light-chart"><defs><clipPath id="lc"><rect width="262" height="206" rx="8"/></clipPath></defs><g clip-path="url(#lc)"><rect width="262" height="206" fill="#c9d6c4"/><path d="M0 0h262v10q-60 8-130 4T0 14z" fill="#b3a67c"/><path d="M0 206v-24q30 12 62 6 40-2 60 8h20q30-10 60-4t60-6v20z" fill="#a3b080"/>${lit}
      ${LIGHT.lilies.map(q => { const p = at(q), a = path.some((_, i) => i && on(seg[i - 1], seg[i], p)); return `<g transform="translate(${p})"><circle r="9" fill="${a ? '#fffdf2' : '#8fa98f'}" stroke="#22373f" stroke-width="1.800"/>${[0, 60, 120].map(k => `<ellipse rx="2.600" ry="7.500" transform="rotate(${k})" fill="${a ? '#7fa9d8' : '#5f7a66'}"/>`).join('')}</g>`; }).join('')}
      ${LIGHT.mirrors.map((q, i) => { const known = legs === null || reached.includes(i); return `<g transform="translate(${at(q)})"><circle r="11" fill="#f5f1e6" stroke="#22373f" stroke-width="1.800"/>${known ? `<path d="M-9 0h18" transform="rotate(${turns[i] * 22.5})" stroke="#a8482f" stroke-width="4" stroke-linecap="round"/>` : '<text y="5" text-anchor="middle" font-size="14" fill="#22373f">?</text>'}</g>`; }).join('')}
      <g transform="translate(${at(LIGHT.lamp)})"><circle r="11" fill="#dc9a2c" stroke="#22373f" stroke-width="1.800"/><path d="M4-6L-8 0 4 6z" fill="#22373f"/></g><g transform="translate(${at(LIGHT.gate)})"><path d="M-13 10Q-9-10-2 9M13 10Q9-10 2 9M-8 10Q0-14 8 10" fill="none" stroke="#5f4a38" stroke-width="3.500" stroke-linecap="round"/></g></g></svg>`;
  }
  // Its part of the notes page.
  notes() {
    const M = this.m, S = STEP, L = [], left = CREATURES.filter(c => !M.seen.includes(c.id)); document.body.classList.remove('news');
    if (M.step === S.lamp) L.push(['The light, as it stands', `${this.chart()}<p>Go to a mirror and turn it, one notch at a time. The light must pass all three lilies on its way to the roots.</p>`]);
    if (M.step >= S.eye) L.push(['The Glimmer Jar', '<p>Rare fish come to it first, in any still water. You will find it with your bait.</p>']);
    if (M.met.includes('linnea') && left.length) L.push(['Linnea\'s list', left.map(c => `<p><b>${c.name}.</b> ${c.hint}</p>`).join('')]);
    return `<article class="notes"><header><h2>In the swamp</h2></header><p class="next">${GOAL[M.step] || GOAL.at(-1)}</p></article>${L.map(([h, b]) => `<article class="notes"><header><h2>${h}</h2></header>${b}</article>`).join('')}`;
  }
  update(dt) {
    if (!this.save) return; const P = this.player.pos; if (this.showing) { const s = this.showing; s.wait -= dt; if ((s.t -= dt) < 0) { this.showing = null; if (s.then) this.news(), this.audio.fanfare(3); } }
    if (this.mirrors.root.visible = Math.hypot(P.x - 14, P.z - 84) < 70) this.mirrors.update(dt); this.life.update(dt, P);
    if (shut.roots && this.boat.aboard && Math.abs(P.x - 14) < 4.5 && P.z > 99.2 && P.z < 105) { if ((this.moan = (this.moan || 0) - dt) < 0) { this.moan = 14; this.ui.toast('blueeye', 'The roots will not let you by'); } } else this.moan = Math.min(this.moan || 0, 1);
  }
}
