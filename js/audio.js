// All sound except the songs (js/music.js) is made here, in code.
import { rand, pick, clamp } from './util.js';
import { Music } from './music.js';
import { EFFECTS, MUSIC } from './config.js';
const SCALE = [0, 2, 4, 7, 9], note = (n, base = 293.66) => base * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

export class Audio {
  constructor() { this.on = true; this.where = 'shore'; this.surf = .5; this.next = 0; this.beat = 0; }
  // Browsers only allow sound after a touch.
  unlock() {
    if (!this.on) return; if (this.c) { if (this.c.state !== 'running') this.c.resume(); this.music.wake(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); c.resume();
    this.out = c.createGain(); this.out.gain.value = .9; const comp = c.createDynamicsCompressor(); const level = c.createGain(); level.gain.value = EFFECTS.volume; this.out.connect(comp).connect(level).connect(c.destination); // after the compressor, or it would only squeeze less
    this.echo = c.createDelay(1); this.echo.delayTime.value = .34; const fb = c.createGain(); fb.gain.value = .34; const lp = c.createBiquadFilter(); lp.frequency.value = 1700; this.echo.connect(lp).connect(fb).connect(this.echo); const wet = c.createGain(); wet.gain.value = .5; lp.connect(wet).connect(this.out);
    const n = c.sampleRate * 3, b = this.buf = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = l * .82 + w * .18; d[i] = l * 1.9; }
    const bed = (type, f, q) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(F).connect(g).connect(this.out); s.start(0, rand(2)); return { g: g.gain, f: F.frequency }; };
    this.sea = bed('lowpass', 520, .3); this.hiss = bed('bandpass', 3200, .4); this.wind = bed('bandpass', 380, .8); this.wet = bed('highpass', 2600, .3); this.night = 0; this.rain = 0;
    const o = c.createOscillator(), F = c.createBiquadFilter(), m = this.engine = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 40; F.type = 'lowpass'; F.frequency.value = 210; m.gain.value = 0; o.connect(F).connect(m).connect(this.out); o.start(); this.hum = o.frequency; this.next = c.currentTime + 1;
    this.music = new Music(c);
  }
  toggle() { this.on = !this.on; if (this.on) this.unlock(); if (this.c) this.out.gain.setTargetAtTime(this.on ? .9 : 0, this.c.currentTime, .05); if (!this.on) this.music?.stop(); return this.on; }
  pause(p) { if (!this.c) return; if (p) { this.music.stop(); this.c.suspend(); } else this.c.resume(); }
  tone(f, { type = 'sine', at = 0, dur = .2, vol = .2, to, attack = .005, echo = 0 } = {}) {
    if (!this.c || !this.on) return; const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(this.out); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e).connect(this.echo); } o.start(t); o.stop(t + dur + .02);
  }
  hush({ f = 1000, to, q = .8, at = 0, dur = .2, vol = .3, type = 'bandpass', attack = .01 } = {}) {
    if (!this.c || !this.on) return; const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; F.type = type; F.Q.value = q; F.frequency.setValueAtTime(f, t); if (to) F.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(F).connect(g).connect(this.out); s.start(t, rand(2)); s.stop(t + dur + .02);
  }
  mallet(n, vol = .16, at = 0, echo = .5) { const f = note(n); this.tone(f, { dur: .9, vol, at, echo }); this.tone(f * 3.98, { dur: .16, vol: vol * .28, at }); }
  // Footsteps stay low and soft, under the music and the sea. k: 0 a stroll, 1 a run.
  step(kind, k = 1) {
    const v = (.6 + .4 * k) * rand(.8, 1.1), low = (f, to, dur, vol, attack = .015) => this.hush({ type: 'lowpass', q: .3, f: f * rand(.9, 1.1), to, dur, vol: vol * v, attack });
    if (kind === 'water') { low(430, 210, .26, .15, .045); this.tone(rand(95, 115), { dur: .13, vol: .03 * v, to: 62, attack: .02 }); }
    else if (kind === 'wood') { this.tone(rand(98, 118), { dur: .11, vol: .095 * v, to: 66, attack: .008 }); low(360, 200, .07, .07, .008); }
    else if (kind === 'stone') { this.tone(rand(120, 138), { dur: .07, vol: .05 * v, to: 80, attack: .006 }); low(520, 260, .06, .07, .006); }
    else low(560, 260, .13, .1);
  }
  gull(vol = .5) { const f = rand(1050, 1300); for (let i = 0, n = 2 + Math.random() * 3 | 0; i < n; i++) this.tone(f * (1 - i * .03), { type: 'sawtooth', at: i * .24, dur: .2, to: f * .66, vol: .022 * vol, attack: .04, echo: .8 }); }
  cast() { this.hush({ f: 500, to: 2600, dur: .32, vol: .3, at: .28, attack: .12 }); for (let i = 0; i < 9; i++) this.tone(1500 - i * 60, { type: 'square', at: .4 + i * .05, dur: .02, vol: .02 }); }
  plop(k = 1) { this.tone(420, { dur: .16, to: 900, vol: .22 * k }); this.hush({ f: 1200, to: 500, dur: .28, vol: .3 * k }); }
  nibble(i) { this.tone(620 + i * 90, { dur: .09, to: 860 + i * 90, vol: .2 }); this.mallet(5 + i, .09); }
  bite() { this.hush({ f: 700, to: 2200, dur: .4, vol: .55 }); this.mallet(9, .22); this.mallet(12, .22, .09); this.tone(180, { dur: .25, to: 70, vol: .4 }); }
  hook() { this.mallet(7, .18); this.mallet(10, .2, .07); }
  click(t) { this.tone(1250 + t * 900, { type: 'square', dur: .022, vol: .03 + t * .02 }); this.hush({ f: 3500, dur: .02, vol: .08 }); }
  strain(t) { this.tone(230 + t * 240, { type: 'triangle', dur: .16, vol: .055 * t, to: 260 + t * 300, attack: .05 }); }
  run() { for (let i = 0; i < 12; i++) this.tone(2100, { type: 'square', at: i * .035, dur: .018, vol: .022 }); this.hush({ f: 900, to: 1900, dur: .4, vol: .3 }); }
  splash(k = 1) { this.hush({ f: 1500, to: 500, dur: .55 * k, vol: .55 * k, q: .4 }); this.tone(240, { dur: .2, to: 80, vol: .25 * k }); }
  lost() { [7, 5, 4].forEach((n, i) => this.mallet(n - 3, .13, i * .16)); this.splash(.7); }
  // Something worth listening to is playing: call it again for as long as it lasts.
  listen() { this.music?.duck(.6, MUSIC.hush); }
  fanfare(rarity) { this.music?.duck(3); const m = [[0, 2, 4, 5, 7], [0, 2, 4, 7, 9, 10], [0, 3, 5, 7, 9, 10, 12, 14]][Math.min(2, rarity - 1)]; m.forEach((n, i) => this.mallet(n + 2, .2, i * .095, .7)); [0, 2, 4].forEach(n => this.tone(note(n), { type: 'triangle', at: m.length * .095, dur: 1.8, vol: .07, attack: .05, echo: .5 })); }
  inflate() { this.tone(150, { type: 'sawtooth', dur: .5, to: 520, vol: .07, attack: .1 }); this.hush({ f: 500, to: 1800, dur: .5, vol: .25, attack: .2 }); this.tone(700, { at: .52, dur: .12, to: 1200, vol: .22 }); }
  chomp() { [0, .16, .32].forEach(t => { this.hush({ f: 2400, at: t, dur: .05, vol: .5 }); this.tone(320, { type: 'square', at: t, dur: .05, vol: .07, to: 140 }); }); }
  whoosh() { for (const t of [0, .7]) this.hush({ f: 240, to: 520, at: t, dur: .6, vol: .4, attack: .08, q: .4 }); this.mallet(4, .1); this.mallet(7, .1, .2); this.mallet(9, .1, .4); }
  swish() { this.hush({ f: 700, to: 2300, dur: .26, vol: .1, attack: .1, q: .6 }); }
  chirp() { const f = rand(2300, 3300), n = 2 + Math.random() * 4 | 0, up = Math.random() < .5; for (let i = 0; i < n; i++) this.tone(f * (1 + (i % 2) * .12), { at: i * .11, dur: .08, to: f * (up ? 1.25 : .82), vol: .016, attack: .012, echo: .9 }); }
  croak() { const f = pick([118, 150, 420, 460, 1650]), n = f > 1000 ? 5 : 2, v = rand(.3, 1); for (let i = 0; i < n; i++) this.tone(f * rand(.97, 1.03), { type: f > 1000 ? 'sine' : 'sawtooth', at: i * (f > 1000 ? .07 : .2), dur: f > 1000 ? .05 : .14, to: f * (f > 1000 ? 1.1 : .8), vol: (f > 1000 ? .012 : .02) * v, attack: .02, echo: .7 }); }
  owl() { [[0, .22], [.34, .12], [.52, .5]].forEach(([at, dur]) => this.tone(392, { at, dur, to: 360, vol: .035, attack: .05, echo: .9 })); }
  perfect() { [9, 11, 14].forEach((n, i) => this.mallet(n, .17, i * .06, .7)); }
  motor(k, pitch) { if (!this.c || (k === 0 && !this.k)) return; this.k = k; const t = this.c.currentTime; this.engine.gain.setTargetAtTime(k ? .05 + k * .05 : 0, t, .15); this.hum.setTargetAtTime((34 + k * 42) * pitch, t, .2); }
  cricket() { const f = 3900 + Math.random() * 500; for (let i = 0; i < 4; i++) this.tone(f, { at: i * .055, dur: .04, vol: .012, attack: .01 }); }
  // A few soft syllables, pitched to whoever is speaking.
  voice(w) { if (!w.id) return this.page(); const base = 150 + (w.id.charCodeAt(0) * 37 + w.id.length * 53) % 150; for (let i = 0; i < 4; i++) this.tone(base * rand(.9, 1.15), { type: 'triangle', at: i * .1, dur: .09, to: base * rand(.85, 1.1), vol: .075, attack: .015 }); }
  tap() { this.mallet(7, .1); }
  coin(i) { this.tone(1180 + i * 45, { type: 'triangle', dur: .12, vol: .1 }); this.tone(1770 + i * 60, { dur: .2, vol: .07, at: .03 }); }
  page() { this.hush({ f: 2600, to: 1300, dur: .2, vol: .16, q: .5 }); this.mallet(4, .07); }
  stow() { this.tone(300, { type: 'triangle', dur: .1, to: 190, vol: .2 }); this.mallet(6, .12, .05); }
  // Swell of the sea by distance, and the song of the place. Until a song has loaded, a slow scatter of soft notes.
  // river: null at the bay; in the valley, how loud the water is (0..1) and how fast it runs (0..1).
  // wet: in the swamp, where frogs take over at night.
  update(t, shore, inland, river, wet) {
    if (!this.c || !this.on) return; this.music.play(this.where); const k = clamp(1 - shore / 26, .12, 1), s = .5 + .5 * Math.sin(t * .75), now = this.c.currentTime;
    this.sea.g.setTargetAtTime((.1 + .16 * s) * k, now, .2); this.sea.f.setTargetAtTime(380 + 420 * s, now, .3); this.hiss.g.setTargetAtTime(.045 * s * s * k, now, .2); this.wind.g.setTargetAtTime(.05 + .04 * Math.sin(t * .31) + inland * .04, now, .4);
    this.wet.g.setTargetAtTime(this.rain * .1, now, .5); if (this.night > .5 && shore > 5 && Math.random() < .02) this.cricket();
    if (river) { this.sea.g.setTargetAtTime(.05 + .12 * river.near, now, .3); this.sea.f.setTargetAtTime(420 + 500 * river.fast, now, .3); this.hiss.g.setTargetAtTime((.02 + .1 * river.fast) * river.near, now, .3); this.hiss.f.setTargetAtTime(2200 + 300 * Math.sin(t * 2.3), now, .3); if (this.night > .5) { if (wet ? Math.random() < .03 : Math.random() < .0012) wet ? this.croak() : this.owl(); } else if (this.rain < .4 && Math.random() < .005) this.chirp(); } else this.hiss.f.setTargetAtTime(3200, now, .3);
    if (now > this.next) { const b = this.beat++; const root = (river ? [-1, 1, -3, -2] : [0, -2, 1, -1])[(b >> 3) % 4]; this.next = now + (river ? .72 : .62); const bare = !this.music.heard; if (bare && b % 8 === 0) { this.tone(note(root - 5), { dur: 4.6, vol: .06, attack: .7, type: 'triangle' }); this.tone(note(root - 2), { dur: 4.6, vol: .028, attack: 1 }); } if (bare && Math.random() < (b % 2 ? .22 : .5)) this.mallet(root + pick([0, 2, 4, 5, 7]), rand(.022, .05), 0, .8); if (!river && Math.random() < .012) this.gull(.4); }
  }
}
