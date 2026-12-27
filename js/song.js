// Runs the story on the volcanic island: the ember glass, the mallet, the verses, the chimes and what the Kettle was keeping.
// The words are in js/data/song.js, the stones in js/chimes.js. It has the same shape as js/tale.js and js/marsh.js.
import { EMBER } from './data/ember.js';
import { STEP, FOLK, VERSES, ORDER, FLOATS, VENTS, TALK, GOAL, LETTER, PAID } from './data/song.js';
import { ART } from './icons.js';
import { Chimes, bars } from './chimes.js';
import { Emberlife, CHEST } from './emberlife.js';
import { shut } from './lake.js';
import { room } from './terrain.js';

const TAVERN = [121.4, -75], INN = [137, -75.4], far = (P, [x, z]) => Math.hypot(P.x - x, P.z - z), who = id => ({ id, ...FOLK[id] });
export class Song {
  // g: the same as for Tale, plus tale itself, for the pages both share, and screen(x, y, z)
  constructor(g) {
    Object.assign(this, g); this.showing = null; this.life = new Emberlife(this.scene, this.fx, this.audio, this.sky.scale); this.chimes = new Chimes({ scene: this.scene, audio: this.audio, fx: this.fx, scale: this.sky.scale, screen: this.screen }); this.people = this.life.people;
    const P = this.tale.page;
    this.page = { news: () => this.news(), cheer: () => P.cheer(), sleep: P.sleep, play: k => { this.talk.after = () => this.games.play(k); return null; }, chimes: () => { this.talk.after = () => this.ring(); }, floats: () => this.thanks(), vents: () => ({ text: 'Two you can walk to: one on the west beach, one up on the mountain\'s shoulder. One is over the lava. The last two are on islets, west of the pier and round the back of the mountain. For those you want a boat.', art: 'vents', choices: [['chime', 'I\'ll listen at all of them']] }) };
  }
  get m() { return this.save.song; }
  get busy() { return !!this.showing || !!this.chimes.playing; }
  use(save) { this.save = save; this.showing = null; this.chimes.stop(); this.world(true); }
  world(now) { shut.gate = this.m.step < STEP.open; this.chimes.set(!shut.gate, now); }
  news() { document.body.classList.add('news'); this.save.write(); this.ui.purse(this.save); setTimeout(() => this.ui.toast('notes', 'New in your notes'), 500); }

  // What is within reach. aboard: standing in the boat.
  near(P, aboard) {
    const M = this.m, S = STEP;
    if (room.now) { const p = Object.values(this.tavern.people).map(p => [Math.hypot(P.x - p.x, P.z - p.z), p]).sort((a, b) => a[0] - b[0])[0]; if (p[0] < 2.75) return { kind: 'talk', act: () => this.chat(p[1].id, p[1]) }; return far(P, this.tavern.door.at) < 1.5 ? { kind: 'exit', act: () => this.go.out() } : null; }
    if (P.x < 78) return null;
    for (const f of FLOATS) if (!M.floats.includes(f.id) && far(P, f.at) < (aboard ? 5 : 2.4)) return { kind: 'float', act: () => this.pick(f) };
    if (!aboard) for (const p of Object.values(this.people)) if (Math.hypot(P.x - p.x, P.z - p.z) < 2.75) return { kind: 'talk', act: () => this.chat(p.id, p) };
    for (const v of this.chimes.vents) if (far(P, [v.x, v.z]) < (aboard ? 5.6 : 3)) return { kind: 'listen', act: () => this.listen(v) };
    if (aboard) return null;
    if (M.step === S.asked && far(P, EMBER.glass) < 2.6) return { kind: 'glass', act: () => { M.step = S.glass; this.page.cheer(); this.news(); this.talk.start({ name: 'Ember glass', icon: 'glass' }, { text: 'Black as a night with no moon, and there is a coal in the middle of it that has not gone out. A piece the size of your fist comes away in your hand. It is warm.', art: 'ember', choices: [['hammer', 'Take it to Petra']] }); } };
    if (M.step >= S.mallet && far(P, EMBER.chimes.at) < 2.7) return { kind: 'chime', act: () => this.ring() };
    if (M.step < S.mallet && far(P, EMBER.chimes.at) < 2.2) return { kind: 'eye', act: () => this.talk.start({ name: 'Five stone chimes', icon: 'chime' }, { text: 'Tall and thick on the left, short and thin on the right. You rap one with your knuckles. It says “tok”. Whatever makes them ring, it is not knuckles.', choices: [['close', 'Leave them']] }) };
    if (M.step === S.open && far(P, CHEST) < 2.4) return { kind: 'chest', act: () => this.open() };
    if (far(P, TAVERN) < 1.7) return { kind: 'enter', act: () => this.go.in() }; if (far(P, INN) < 1.7) return { kind: 'bed', act: () => this.chat('wyn', this.people.wyn) };
    return null;
  }
  chat(id, body) { this.player.face(body.x, body.z); this.talk.start(who(id), TALK[id]({ song: this.m, save: this.save, page: this.page }), body); }
  pick(f) {
    const M = this.m; M.floats.push(f.id); this.fx.sparkle(f.at[0], .7, f.at[1], 18); const n = M.floats.length; if (M.met.includes('calla')) { this.save.coins += PAID; this.page.cheer(); this.ui.toast('float', n < 5 ? `${n} of 5 floats` : 'All five floats'); if (n === 5) return this.talk.start(who('calla'), this.thanks()); this.news(); }
    else { this.save.write(); this.audio.mallet(7, .16); this.audio.mallet(11, .16, .12); this.talk.start({ name: 'A glass float', icon: 'float' }, { text: 'Hand-blown, tied up in net, and very pleased with itself. It belongs to somebody. There is a rack of them by the pier.', choices: [['float', 'Look after it']] }); }
  }
  thanks() { const M = this.m; if (!M.met.includes('calla')) M.met.push('calla'); if (!this.save.owned.bobber.includes('glass')) { this.save.give('bobber', 'glass'); this.onGear(); } this.news(); return { text: 'All five! Look at them, not even a chip. They had a holiday. Here, I made you a small one of your own. It fits on a line. Do not let it see the ocean without you.', art: 'bobber glass', choices: [['fun', 'Thank you']] }; }

  // ---- the song
  listen(v) {
    const M = this.m, yaw = v.turn; this.player.face(v.x, v.z); this.chimes.sing(v, 2, 1, () => { this.showing = { ...this.showing, t: 1e9, hold: true, x: v.x + (this.tall() ? 0 : Math.cos(yaw) * 2), z: v.z - (this.tall() ? 0 : Math.sin(yaw) * 2), y: v.y + (this.tall() ? -.75 : 1) }; const first = !M.heard.includes(v.id); if (first) { M.heard.push(v.id); this.news(); }
      this.talk.start({ name: 'The mountain breathes', icon: 'vent' }, { text: first ? `Three notes, then quiet. That makes ${M.heard.length} of the five verses.` : 'The same three notes. The mountain does not improvise.', art: `verse ${v.id}`, choices: [['chime', first ? 'Write it down' : 'I remember'], ['vent', 'Listen again', () => { this.talk.after = () => this.listen(v); return null; }]] }); });
    this.showing = { t: 9, wait: .01, x: v.x, y: v.y + 1.2, z: v.z, yaw, pitch: .16, dist: this.tall() ? 7.4 : 6, k: 3, turn: 3.4, solo: true };
  }
  tall() { return innerWidth / innerHeight < .8; }
  ring() {
    const [x, z] = EMBER.chimes.at, M = this.m, tall = this.tall(); this.player.pos.x = x; this.player.pos.z = z + 2.1; this.player.face(x, z - 4); this.player.speed = 0; this.onQuiet(true); this.chimes.play({ heard: M.heard, free: M.step >= STEP.open, solved: () => this.freed(), closed: () => { this.showing = null; this.onQuiet(false); } });
    this.showing = { t: 1e9, wait: .01, x, y: this.chimes.stones[2].y + (tall ? .75 : .9), z: z - 2, yaw: 0, pitch: tall ? .3 : .24, dist: tall ? Math.min(17, 7.7 / (innerWidth / innerHeight)) : 10.5, k: 4, turn: 4 };
  }
  freed() { this.m.step = STEP.open; this.world(); this.save.write(); const [x, z] = EMBER.gate; this.showing = { t: 7, wait: .5, x, y: 2, z, yaw: .1, pitch: .24, dist: 14, then: true }; this.audio.hush({ f: 170, to: 70, dur: 4.6, vol: .9, q: .6, attack: .6 }); this.audio.tone(55, { type: 'triangle', dur: 4, vol: .3, to: 38, attack: .4 }); }
  open() { this.audio.fanfare(3); this.m.step = STEP.heart; this.save.give('rod', 'emberglass'); this.onGear(); this.news(); this.talk.start({ name: 'A stone box', icon: 'chest' }, { ...LETTER, art: 'rod emberglass', choices: [['fun', 'Take the Emberglass Rod']] }); }

  // ---- the drums
  played(kind, won) { if (kind === 'drum' && won) { this.prize = !this.m.drums; this.m.drums++; this.save.write(); } }
  after(kind) { if (!this.prize || kind !== 'drum') return; this.prize = false; this.save.give('bobber', 'volcano'); this.onGear(); this.talk.start(who('rafferty'), { text: 'You kept up! Nobody keeps up! Here, a small Old Grumble, for your line. It smokes a little when a fish is thinking about it. No, it does not. But you will look, won\'t you?', art: 'bobber volcano', choices: [['fun', 'Thank you']] }, this.tavern.people.rafferty); }
  turned() {}

  // ---- drawings
  art(name) {
    const [kind, id] = name.split(' '); if (kind === 'verse') return `<div class="verse">${bars(VERSES[id])}</div>`; if (kind === 'order') return this.row(ORDER.slice(0, +id)); if (kind === 'vents') return this.chart();
    if (kind === 'mallet') return ART.hammer; if (kind === 'ember') return ART.glass; if (kind.startsWith('coins')) return `<div class="paid">${ART.coin}<b>${kind.slice(5)}</b></div>`; if (kind === 'bobber' || kind === 'rod') return `<img src="${this.pics.gear(kind, id)}" alt="">`; return '';
  }
  row(ids) { return `<div class="verses drawn-verses">${ids.map(id => `<figure>${bars(VERSES[id])}<figcaption>${VENTS[id]}</figcaption></figure>`).join('')}</div>`; }
  // The island from above, with the vents. Ones already heard are filled in.
  chart() {
    const at = (x, z) => [(x - 82) * 2.7, (z + 138) * 2.7]; return `<svg viewBox="0 0 252 226" class="light-chart"><rect width="252" height="226" rx="8" fill="#a9cdc6"/><g fill="#c9c6a4" stroke="#22373f" stroke-width="1.500"><path d="M${at(93, -92)}Q${at(94, -112)} ${at(108, -111)}Q${at(130, -122)} ${at(150, -112)}Q${at(162, -100)} ${at(158, -84)}Q${at(152, -68)} ${at(130, -67)}Q${at(108, -68)} ${at(98, -76)}Q${at(92, -82)} ${at(93, -92)}z"/>${EMBER.isles.map(([x, z, a, b]) => `<ellipse cx="${at(x, z)[0]}" cy="${at(x, z)[1]}" rx="${a * 2.4}" ry="${b * 2.4}"/>`).join('')}</g>
      <circle cx="${at(133, -104)[0]}" cy="${at(133, -104)[1]}" r="34" fill="#8a6a5c"/><circle cx="${at(133, -104)[0]}" cy="${at(133, -104)[1]}" r="9" fill="#d3593f"/><path d="M${EMBER.lava.path.map(p => at(...p)).join('L')}" fill="none" stroke="#d3593f" stroke-width="7" stroke-linecap="round"/><circle cx="${at(106, -99)[0]}" cy="${at(106, -99)[1]}" r="14" fill="#4f8f9a" stroke="#6f665c" stroke-width="5"/><path d="M${at(130.5, -66)}V${at(0, -50)[1]}" stroke="#7a5a40" stroke-width="5"/>
      ${EMBER.vents.map(v => `<g transform="translate(${at(...v.at)})"><circle r="10" fill="${this.m.heard.includes(v.id) ? '#dcb56a' : '#f5f1e6'}" stroke="#22373f" stroke-width="1.800"/><path d="M-4 4v-5M0 4v-9M4 4v-6" stroke="#22373f" stroke-width="2.400" stroke-linecap="round"/></g>`).join('')}</svg>`;
  }
  // Its part of the notes page.
  notes() {
    const M = this.m, S = STEP, L = [], left = FLOATS.filter(f => !M.floats.includes(f.id)), order = EMBER.vents.map(v => v.id).filter(id => M.heard.includes(id)); document.body.classList.remove('news');
    if (M.step < S.open && (M.heard.length || M.step === S.mallet)) L.push(['The mountain\'s song', `${order.length ? this.row(order) : ''}<p>${M.heard.length} of 5 verses heard. The taller the bar, the higher the note.</p>${M.step >= S.mallet && M.heard.length < 5 ? this.chart() : ''}`]);
    if (M.step >= S.heart) L.push(['The Emberglass Rod', '<p>It throws a line farther than any other. You will find it with your rods.</p>']);
    if (M.met.includes('calla') && left.length) L.push(['Calla\'s floats', left.map(f => `<p>${f.hint}</p>`).join('')]);
    return `<article class="notes"><header><h2>On the island</h2></header><p class="next">${GOAL[M.step] || GOAL.at(-1)}</p></article>${L.map(([h, b]) => `<article class="notes"><header><h2>${h}</h2></header>${b}</article>`).join('')}`;
  }
  update(dt) {
    if (!this.save) return; const P = this.player.pos; if (this.showing) { const s = this.showing; s.wait -= dt; if ((s.t -= dt) < 0 || s.hold && !this.talk.open) { this.showing = null; if (s.then) this.news(), this.audio.fanfare(3); } }
    this.player.root.visible = !(this.chimes.playing || this.showing?.solo); // nobody stands in front of the stones
    this.life.update(dt, P, this.sky.night, this.tone, this.m.floats); if (this.chimes.root.visible = Math.hypot(P.x - 124, P.z + 92) < 80) this.chimes.update(dt, P);
    if (shut.gate && this.m.step >= STEP.asked && Math.hypot(P.x - EMBER.gate[0], P.z - EMBER.gate[1]) < 2.6) { if ((this.moan = (this.moan || 0) - dt) < 0) { this.moan = 16; this.ui.toast('kettle', 'The gate is listening'); } } else this.moan = Math.min(this.moan || 0, 1);
  }
}
