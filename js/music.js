// The songs: one for each part of the world, streamed from files and faded into one another.
import { MUSIC } from './config.js';

export class Music {
  // Make this during a tap: phones only let a player start by itself later if it was touched off by a finger once.
  constructor(c) {
    this.c = c; this.quiet = 0; this.low = 1; this.songs = {};
    for (const [where, src] of Object.entries(MUSIC.songs)) {
      const el = new window.Audio(); el.loop = true; el.load(); // no src yet: a song is only downloaded once it is needed
      const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(el).connect(g).connect(c.destination);
      this.songs[where] = { el, src, g: g.gain, to: 0, off: 0, retry: 0 };
    }
  }
  // Is a song really sounding, or still loading (or missing)?
  get heard() { return Object.values(this.songs).some(s => s.to && !s.el.paused && !s.el.error && s.el.readyState > 2); }
  // Step back for a moment, so something else can be heard. low: how much is left.
  duck(seconds, low = MUSIC.duck) { this.quiet = this.c.currentTime + seconds; this.low = low; }
  start(s) {
    if (!s.el.paused && !s.el.error || this.c.currentTime < s.retry) return; // a failed download still counts as playing
    s.retry = this.c.currentTime + 4;
    if (!s.el.src) s.el.src = s.src; else if (s.el.error) s.el.load(); s.el.play().catch(() => {}); // refused or offline: try again in a while
  }
  play(where) {
    const now = this.c.currentTime;
    for (const [k, s] of Object.entries(this.songs)) {
      const to = k === where ? MUSIC.volume * (now < this.quiet ? this.low : 1) : 0;
      if (to) this.start(s);
      if (to !== s.to) { s.g.cancelScheduledValues(now); s.g.setTargetAtTime(to, now, to && s.to ? .25 : MUSIC.fade / 3); if (!to) s.off = now + MUSIC.fade * 2; s.to = to; }
      if (!to && !s.el.paused && now > s.off) s.el.pause(); // it carries on from here next time
    }
  }
  // A finger just touched the screen, so a refused song may be allowed now.
  wake() { for (const s of Object.values(this.songs)) if (s.to && (s.el.paused || s.el.error)) { s.retry = 0; this.start(s); } }
  // Muted, or the game is out of sight.
  stop() { for (const s of Object.values(this.songs)) { s.el.pause(); s.retry = 0; } }
}
