// Things to do with your hands: darts, the stones game, and the rings of the stone door. One panel, one at a time.
import { ART } from './icons.js';
import { RINGS } from './data/tale.js';
import { clamp, damp, rand } from './util.js';
const $ = s => document.querySelector(s), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.4;

class Panel {
  constructor(g) { Object.assign(this, g); this.root = $('#game'); this.open = false; }
  begin(title, icon, body, foot) { this.open = true; this.root.dataset.kind = this.kind; this.root.innerHTML = `<header><i>${ART[icon]}</i><h2>${title}</h2><button class="round" data-close aria-label="Leave">${ART.close}</button></header><div class="play">${body}</div><footer>${foot}</footer>`; this.root.classList.add('show'); this.foot = this.root.querySelector('footer'); }
  end() { this.open = false; this.root.classList.remove('show'); }
}
const RINGED = [[9, 50], [24, 25], [48, 15], [74, 10], [100, 5]], points = (x, y) => { const d = Math.hypot(x, y); for (const [r, n] of RINGED) if (d <= r) return n; return 0; };
// Darts: slide a thumb to steer, the hand sways, holding on steadies it for a while. Let go to throw.
class Darts extends Panel {
  kind = 'darts';
  start() {
    const seg = Array.from({ length: 20 }, (_, i) => { const a = (i - .5) * .31416, b = a + .31416, p = (r, t) => `${(Math.sin(t) * r).toFixed(1)} ${(-Math.cos(t) * r).toFixed(1)}`; return `<path d="M${p(24, a)}L${p(100, a)}A100 100 0 0 1 ${p(100, b)}L${p(24, b)}A24 24 0 0 0 ${p(24, a)}" fill="${i % 2 ? '#e4d8bd' : '#2f3f42'}"/>`; }).join('');
    this.begin('Darts', 'darts', `<svg id="board" viewBox="-130 -130 260 260"><circle r="122" fill="#4a3426"/><circle r="112" fill="#1d2a2d"/>${seg}<circle r="74" fill="none" stroke="#a8482f" stroke-width="5"/><circle r="48" fill="none" stroke="#4d7a68" stroke-width="5"/><circle r="24" fill="#4d7a68"/><circle r="9" fill="#a8482f"/>${RINGED.map(([r]) => `<circle r="${r}" fill="none" stroke="#b9a67c" stroke-width="1"/>`).join('')}<g id="stuck"></g><g id="sight"><circle r="15" fill="none" stroke="#f3ecdc" stroke-width="2.5"/><circle r="15" fill="none" stroke="#12313c" stroke-width="1"/><path d="M-22 0h14M8 0h14M0 -22v14M0 8v14" stroke="#f3ecdc" stroke-width="2.5"/></g></svg>`, '');
    this.mine = []; this.theirs = []; this.turn = 'me'; this.stray(); this.t = rand(9); this.held = 0; this.calm = 1; this.finger = null; this.score();
    const pad = this.root.querySelector('.play'); pad.onpointerdown = e => { if (this.turn !== 'me') return; this.finger = { x: e.clientX, y: e.clientY, ox: this.x, oy: this.y }; this.held = 0; pad.setPointerCapture?.(e.pointerId); }; pad.onpointermove = e => { const f = this.finger; if (!f) return; const k = 260 / $('#board').getBoundingClientRect().width * .8; this.x = clamp(f.ox + (e.clientX - f.x) * k, -110, 110); this.y = clamp(f.oy + (e.clientY - f.y) * k, -110, 110); };
    pad.onpointerup = () => { if (this.finger && this.held > .12) this.throwIt(); this.finger = null; }; pad.onpointercancel = () => { this.finger = null; };
  }
  stray() { const a = rand(6.28); this.x = Math.cos(a) * 62; this.y = Math.sin(a) * 62; } // every throw starts off the mark
  sum(l) { return l.reduce((a, b) => a + b, 0); }
  score(note) { const row = (n, l) => `<div><span>${n}</span>${[0, 1, 2].map(i => `<u>${l[i] ?? '&middot;'}</u>`).join('')}<b>${this.sum(l)}</b></div>`; this.foot.innerHTML = `<div class="tally">${row('You', this.mine)}${row('Joss', this.theirs)}</div><p>${note || 'Slide to aim. Holding on steadies your hand, but not for long. Let go to throw.'}</p>`; }
  stick(x, y, c) { const n = points(x, y); $('#stuck').insertAdjacentHTML('beforeend', `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0l11 13" stroke="#12181a" stroke-width="3.5" stroke-linecap="round"/><path d="M9 9l12 4-5 1-1 6z" fill="${c}"/><circle r="2.5" fill="#f3ecdc"/></g>`); this.audio.hush({ f: 420, dur: .09, vol: .45 }); this.audio.tone(170, { dur: .08, to: 90, vol: .25 }); if (n >= 25) this.audio.mallet(9, .16, .05); return n; }
  throwIt() { const [x, y] = this.sway(); this.mine.push(this.stick(x, y, '#dcb56a')); this.turn = 'wait'; this.wait = .9; this.score(this.mine.at(-1) >= 25 ? 'Good arm.' : ' '); }
  sway() { const t = this.t, a = this.calm; return [this.x + (Math.sin(t * 1.9) * 46 + Math.sin(t * 3.1 + 1) * 20) * a, this.y + (Math.cos(t * 1.5 + 2) * 42 + Math.sin(t * 3.7) * 18) * a]; }
  update(dt) {
    this.t += dt; if (this.finger) this.held += dt; const h = this.held; this.calm = damp(this.calm, this.finger ? (h < 1.7 ? .2 : Math.min(1.1, .2 + (h - 1.7) * .4)) : .8, this.finger ? 2.6 : 4, dt); const s = $('#sight'); if (s) { const [x, y] = this.sway(); s.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); s.style.opacity = this.turn === 'me' ? 1 : 0; }
    if (this.turn !== 'me' && this.turn !== 'over' && (this.wait -= dt) < 0) { if (this.turn === 'wait') { this.theirs.push(this.stick(gauss() * 34, gauss() * 34, '#b9c6c3')); this.turn = 'next'; this.wait = .6; this.score(' '); } else if (this.mine.length < 3) { this.turn = 'me'; this.stray(); this.score(); } else { this.turn = 'over'; const won = this.sum(this.mine) > this.sum(this.theirs); this.score(won ? 'You win this one.' : this.sum(this.mine) === this.sum(this.theirs) ? 'All square.' : 'Joss takes it.'); this.foot.insertAdjacentHTML('beforeend', `<div class="answers"><button data-again>${ART.darts}<b>Again</b></button><button data-close>${ART.close}<b>Done</b></button></div>`); if (won) this.audio.fanfare(1); this.onEnd('darts', won, this.sum(this.mine)); } }
  }
}
// Stones: take any number from one row; whoever takes the last one wins. There is always a way to win from the start.
class Stones extends Panel {
  kind = 'stones';
  start() { do { this.rows = [3, 4, 5].map(n => n + Math.floor(rand(3)) - 1); } while (!(this.rows[0] ^ this.rows[1] ^ this.rows[2]) || new Set(this.rows).size < 2); this.pick = null; this.turn = 'me'; this.begin('Stones', 'stones', '<div id="rows"></div>', ''); this.draw(); }
  draw(note) {
    $('#rows').innerHTML = this.rows.map((n, r) => `<div>${Array.from({ length: n }, (_, i) => { const s = (r * 7 + i * 5) % 4, on = this.pick?.r === r && i >= n - this.pick.n; return `<button data-stone="${r},${n - i}" class="${on ? 'on' : ''}" aria-label="Row ${r + 1}, take ${n - i}"><svg viewBox="0 0 48 40"><ellipse cx="25" cy="24" rx="20" ry="14" fill="#1a2528" opacity=".35"/><ellipse cx="24" cy="19" rx="${19 - s}" ry="${15 - s % 2}" transform="rotate(${s * 9 - 12} 24 19)" fill="${['#8f8b82', '#7d8b8c', '#a39a88', '#6f7d7a'][s]}"/><ellipse cx="19" cy="13" rx="7" ry="3.500" fill="#fff" opacity=".22"/></svg></button>`; }).join('')}</div>`).join('');
    const over = this.turn === 'over'; this.foot.innerHTML = `<p>${note || (this.turn === 'me' ? 'Your turn. Take any number of stones from one row. The last stone wins.' : 'Ilse is thinking.')}</p><div class="answers">${over ? `<button data-again>${ART.stones}<b>Again</b></button><button data-close>${ART.close}<b>Done</b></button>` : `<button data-take ${this.pick && this.turn === 'me' ? '' : 'disabled'}>${ART.stones}<b>${this.pick ? `Take ${this.pick.n}` : 'Choose stones'}</b></button>`}</div>`;
  }
  choose(d) { if (this.turn !== 'me') return; const [r, n] = d.split(',').map(Number); this.pick = this.pick?.r === r && this.pick.n === n ? null : { r, n }; this.audio.tone(300 + n * 40, { type: 'triangle', dur: .06, vol: .14 }); this.draw(); }
  remove(r, n) { this.rows[r] -= n; for (let i = 0; i < n; i++) this.audio.tone(rand(520, 640), { type: 'triangle', at: i * .07, dur: .05, vol: .16, to: 300 }); return !this.rows.some(k => k); }
  take() { if (this.turn !== 'me' || !this.pick) return; const last = this.remove(this.pick.r, this.pick.n); this.pick = null; if (last) return this.finish(true); this.turn = 'her'; this.wait = 1.1; this.draw(); }
  finish(won) { this.turn = 'over'; this.draw(won ? '“Well. Somebody was listening.”' : '“The last stone is mine. Look at the rows before you look at the stones.”'); if (won) this.audio.fanfare(2); else this.audio.mallet(2, .14); this.onEnd('stones', won, 1); }
  update(dt) {
    if (this.turn !== 'her' || (this.wait -= dt) > 0) return; const R = this.rows, x = R[0] ^ R[1] ^ R[2]; let m = null; if (x && !(this.easy && Math.random() < .3)) R.forEach((n, r) => { if (!m && (n ^ x) < n) m = [r, n - (n ^ x)]; }); if (!m) { const live = R.map((n, r) => [n, r]).filter(([n]) => n); const [n, r] = live[Math.floor(rand(live.length))]; m = [r, Math.max(1, Math.min(n, live.length === 1 && !this.easy ? n : 1))]; }
    if (this.remove(...m)) return this.finish(false); this.turn = 'me'; this.draw(`Ilse takes ${m[1]} from row ${m[0] + 1}. Your turn.`);
  }
}
const RING = [[88, 26, '#8b877e'], [60, 26, '#77736c'], [32, 26, '#a09c92']], TONE = ['#7fb7c4', '#dcb56a', '#c8674a'];
// Three rings with a bead each. at: eighths of a turn. Used for the door and for the drawing of the window.
export const rings = (at, big) => `<svg viewBox="-112 -112 224 224" class="rings"><circle r="108" fill="#5b5a55"/>${RING.map(([r, w, c], i) => `<g data-ring="${i}" style="transform: rotate(${at[i] * 45}deg)"><circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/><circle r="${r + w / 2}" fill="none" stroke="#3f3e3b" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M0 ${-r - 9}v5" transform="rotate(${k * 45})" stroke="#3f3e3b" stroke-width="2"/>`).join('')}<circle cy="${-r}" r="8.500" fill="${TONE[i]}" stroke="#2d2c2a" stroke-width="2.5"/></g>`).join('')}<circle r="18" fill="#3f3e3b"/></svg>`;
// The door: the outer ring drags the middle one along, the middle one pushes the inner one back, and the inner one turns alone.
class Door extends Panel {
  kind = 'door';
  start(at) { this.at = [...(at || RINGS.start)]; this.begin('The stone door', 'stone', rings(this.at), '<p>Three rings, each with a bead of glass. Tap a ring to turn it. They do not all move alone.</p>'); this.done = false; }
  turn(i) {
    if (this.done) return; const m = [[1, 1, 0], [0, 1, -1], [0, 0, 1]][i]; this.at = this.at.map((a, k) => a + m[k]); this.root.querySelectorAll('[data-ring]').forEach((g, k) => { g.style.transform = `rotate(${this.at[k] * 45}deg)`; }); this.audio.hush({ f: 260, to: 180, dur: .4, vol: .6, q: 1.2 }); this.audio.tone(90, { type: 'triangle', dur: .3, vol: .2, to: 60 });
    const at = this.at.map(a => (a % 8 + 8) % 8); this.onTurn(at); if (at.every((a, k) => a === RINGS.want[k])) { this.done = true; this.wait = 1; this.audio.fanfare(3); }
  }
  update(dt) { if (this.done && this.open && (this.wait -= dt) < 0) { this.end(); this.onEnd('door', true); } }
}
// Frogs: hold to crouch, let go to jump. Too short or too long and she is in the water. First over the pads wins.
class Frogs extends Panel {
  kind = 'frog';
  start() {
    const lane = () => { const L = [0]; while (L.at(-1) < 760) L.push(L.at(-1) + 62 + Math.round(rand(74))); return L; }; this.goal = 0; this.pads = lane(); this.n = this.pads.length - 1;
    this.me = { i: 0, x: 0, y: 0, st: 'sit' }; this.her = { i: 0, x: 0, y: 0, st: 'sit', wait: 2.1 }; this.cam = 0; this.power = 0; this.held = false; this.over = false; this.t = 0;
    this.begin('Frog race', 'frog', '<svg id="race" viewBox="0 0 300 300"></svg>', ''); this.say('Hold to crouch, let go to jump. The arc shows how far.'); this.draw();
    const pad = this.root.querySelector('.play'); pad.onpointerdown = e => { if (this.over || this.me.st !== 'sit') return; this.held = true; this.power = 0; pad.setPointerCapture?.(e.pointerId); }; pad.onpointerup = () => { if (this.held) this.leap(this.me, this.reach); this.held = false; }; pad.onpointercancel = () => { this.held = false; };
  }
  say(t) { this.foot.innerHTML = `<p>${t}</p>${this.over ? `<div class="answers"><button data-again>${ART.frog}<b>Again</b></button><button data-close>${ART.close}<b>Done</b></button></div>` : ''}`; }
  get reach() { const k = this.power % 2; return 30 + 135 * (k > 1 ? 2 - k : k); } // it swings up, then down again: too eager is as bad as too slow
  leap(f, by) { f.from = f.x; f.to = Math.min(f.x + by, this.pads.at(-1)); f.k = 0; f.st = 'air'; this.audio.tone(f === this.me ? 300 : 210, { type: 'triangle', dur: .16, to: 620, vol: .14 }); }
  move(f, dt) {
    if (f.st === 'air') { f.k += dt / .46; f.x = f.from + (f.to - f.from) * Math.min(1, f.k); f.y = Math.sin(Math.min(1, f.k) * Math.PI) * 46; if (f.k >= 1) { f.y = 0; const i = this.pads.findIndex((p, n) => n > f.i && Math.abs(p - f.x) < 21), near = Math.abs(this.pads[f.i] - f.x) < 21; if (i > 0 || near) { if (i > 0) f.i = i; f.x = this.pads[f.i]; f.st = 'sit'; f.wait = rand(.45, 1.05); if (f === this.me) this.audio.mallet(4 + f.i % 6, .1); } else { f.st = 'wet'; f.wait = 1; if (f === this.me) this.audio.splash(.35); } } }
    else if (f.st === 'wet' && (f.wait -= dt) < 0) { f.x = this.pads[f.i]; f.st = 'sit'; f.wait = .7; }
  }
  update(dt) {
    if (this.over) return; this.t += dt; if (this.held) this.power += dt * .95; const H = this.her, M = this.me; this.move(M, dt); this.move(H, dt);
    if (H.st === 'sit' && (H.wait -= dt) < 0 && H.i < this.n) { const gap = this.pads[H.i + 1] - H.x; this.leap(H, gap + (Math.random() < .2 ? 30 * (Math.random() < .5 ? -1 : 1) : rand(-10, 10))); }
    this.cam = damp(this.cam, M.x, 5, dt); const won = M.i === this.n && M.st === 'sit', lost = H.i === this.n && H.st === 'sit';
    if (won || lost) { this.over = true; this.say(won ? 'Yours is over! Duchess is pretending not to care.' : 'Duchess is over first. She always bows, it is unbearable.'); if (won) this.audio.fanfare(2); else this.audio.mallet(2, .14); this.onEnd('frog', won, 1); } this.draw();
  }
  draw() {
    const X = x => 78 + x - this.cam, lane = (y, f, c, d) => { const s = f.st === 'wet' ? .4 : 1, squat = f === this.me && this.held ? .75 : 1; return `${this.pads.map((p, i) => X(p) < -60 || X(p) > 380 ? '' : i === this.n ? `<path d="M${X(p) - 24} ${y + 16}q4-26 30-26h400v40H${X(p) - 24}z" fill="#8a7a4c"/><path d="M${X(p) - 14} ${y - 4}q10-8 22-7h400v8z" fill="#7a9a4a"/>` : `<ellipse cx="${X(p)}" cy="${y + 8}" rx="24" ry="9" fill="${i % 2 ? '#6f9a48' : '#5e8a40'}"/><path d="M${X(p)} ${y + 8}l22-6v7z" fill="#2f6a66"/>`).join('')}<g transform="translate(${X(f.x).toFixed(1)} ${(y - f.y + (f.st === 'wet' ? 12 : 0)).toFixed(1)}) scale(1 ${squat})" opacity="${s}"><path d="M-16 4q-4-10 4-15 8-8 18-5 12 1 12 9 0 8-9 11z" fill="${c}"/><path d="M-12 5q-10 0-8-6t10-4M4 5l3-7" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="9" cy="-15" r="5" fill="${c}"/><circle cx="10" cy="-16" r="2.600" fill="#e8c04a"/><circle cx="11" cy="-16" r="1.300" fill="#1a1518"/></g>`; };
    const r = this.held ? this.reach : 0, a = X(this.me.x); $('#race').innerHTML = `<rect width="300" height="300" rx="14" fill="#2f6a66"/>${[40, 130, 245, 280].map((y, i) => `<path d="M${(20 + i * 63 - this.cam * .6 % 60)} ${y}q9-7 18 0t18 0" stroke="#7fb0a6" stroke-width="2.500" fill="none" opacity=".5"/>`).join('')}${lane(96, this.her, '#b98148', '#8a5a30')}${lane(212, this.me, '#7fc08a', '#4f9060')}${r ? `<path d="M${a} 200q${r / 2}-92 ${r} 0" fill="none" stroke="#f3ecdc" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="${a + r}" cy="214" r="6" fill="none" stroke="#f3ecdc" stroke-width="3"/>` : ''}<text x="14" y="26" fill="#e3d7b4" font-size="15">Duchess</text><text x="14" y="150" fill="#e3d7b4" font-size="15">You</text>`;
  }
}
// Drums: beats come down two tracks, low on the left and high on the right. Hit each as it crosses the line. A steady tune, a little fuller each time round.
const TUNES = ['L.R.L.R.L.LRL.R.L.R.LLR.L.LRLRR.', 'L.LRL.R.LLR.L.RRL.LRL.RRLRLRL.R.', 'LLR.LRR.L.RLLRR.LRLRL.R.LLRRLRR.'], STEPB = .27, LEAD = 1.9, LATE = .15;
class Drums extends Panel {
  kind = 'drum';
  start() {
    const tune = TUNES[this.round = ((this.round ?? -1) + 1) % TUNES.length]; this.beats = [...tune].flatMap((c, i) => c === '.' ? [] : [{ side: c === 'L' ? 0 : 1, t: i * STEPB }]); this.t = -LEAD - .7; this.good = 0; this.past = 0; this.streak = 0; this.over = false; this.flash = [0, 0]; this.pulse = -8;
    this.begin('Drums', 'drum', '<svg id="drums" viewBox="0 0 300 330"></svg>', ''); this.say('Hit each beat as it reaches its drum. Left thumb low, right thumb high.');
    const pad = this.root.querySelector('.play'); pad.onpointerdown = e => { const r = pad.getBoundingClientRect(); this.hit(e.clientX < r.x + r.width / 2 ? 0 : 1); }; this.keys ??= addEventListener('keydown', e => { if (!this.open || e.repeat) return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.hit(0); if (e.code === 'ArrowRight' || e.code === 'KeyD') this.hit(1); }) || 1; this.draw();
  }
  say(t) { this.foot.innerHTML = `<p>${t}</p>${this.over ? `<div class="answers"><button data-again>${ART.drum}<b>Again</b></button><button data-close>${ART.close}<b>Done</b></button></div>` : ''}`; }
  thump(side, vol = 1) { this.audio.tone(side ? 210 : 105, { type: 'triangle', dur: side ? .2 : .32, to: side ? 150 : 58, vol: .5 * vol }); this.audio.hush({ f: side ? 1500 : 500, dur: .06, vol: .3 * vol }); }
  hit(side) {
    if (this.over) return; this.flash[side] = 1; this.thump(side); const b = this.beats.filter(b => !b.done && b.side === side).sort((a, c) => Math.abs(a.t - this.t) - Math.abs(c.t - this.t))[0]; if (!b || Math.abs(b.t - this.t) > LATE * 1.7) { this.streak = 0; return; }
    b.done = Math.abs(b.t - this.t) < LATE ? 'good' : 'near'; b.at = this.t; if (b.done === 'good') { this.good++; this.streak++; if (this.streak % 8 === 0) this.audio.mallet(7 + this.streak / 8, .16); } else { this.good += .5; this.streak = 0; }
  }
  update(dt) {
    if (this.over) return; this.audio.listen(); this.t += dt; this.flash = this.flash.map(f => Math.max(0, f - dt * 6)); const k = Math.floor(this.t / (STEPB * 4)); if (k !== this.pulse) { this.pulse = k; this.audio.hush({ f: 5200, dur: .04, vol: .09 }); } // Rafferty keeps time on the rim
    for (const b of this.beats) if (!b.done && this.t > b.t + LATE * 1.7) { b.done = 'missed'; b.at = this.t; this.streak = 0; }
    if (this.t > this.beats.at(-1).t + 1) { const share = this.good / this.beats.length, won = share >= .72; this.over = true; this.say(won ? `${Math.round(share * 100)} in a hundred on the beat. The mountain joined in on the last bar.` : `${Math.round(share * 100)} in a hundred on the beat. It takes 72. Rafferty says your left hand is talking over your right.`); if (won) this.audio.fanfare(2); this.onEnd('drum', won, share); } this.draw();
  }
  draw() {
    const line = 262, X = [85, 215], C = ['#c8573c', '#dcb56a'], y = b => line - (b.t - this.t) / LEAD * 270, e = document.querySelector('#drums'); if (!e) return;
    e.innerHTML = `<rect width="300" height="330" rx="14" fill="#33262a"/>${X.map((x, i) => `<path d="M${x - 14} 0h28l12 ${line}h-52z" fill="#fff" opacity=".05"/><ellipse cx="${x}" cy="${line + 16}" rx="50" ry="30" fill="#6b4634"/><ellipse cx="${x}" cy="${line}" rx="${50 + this.flash[i] * 5}" ry="${27 + this.flash[i] * 3}" fill="#ead9b8" stroke="${C[i]}" stroke-width="${5 + this.flash[i] * 5}"/><ellipse cx="${x}" cy="${line}" rx="25" ry="12" fill="none" stroke="#b79f7a" stroke-width="2.500"/>`).join('')}${this.beats.map(b => { const at = b.done ? line : y(b), age = b.done ? this.t - b.at : 0; if (at < -20 || b.done && age > .35) return ''; const good = b.done === 'good', miss = b.done === 'missed'; return `<ellipse cx="${X[b.side]}" cy="${(miss ? line + age * 90 : at).toFixed(1)}" rx="${(23 + (good ? age * 90 : 0)).toFixed(1)}" ry="${(11 + (good ? age * 45 : 0)).toFixed(1)}" fill="${good ? 'none' : miss ? '#77696a' : C[b.side]}" stroke="${good ? '#fff3d6' : '#1f1719'}" stroke-width="${good ? 4 : 2}" opacity="${b.done ? 1 - age / .35 : 1}"/>`; }).join('')}<text x="150" y="${line + 8}" text-anchor="middle" fill="#ead9b8" font-size="22">${Math.floor(this.good)}</text>`;
  }
}
export class Games {
  // g: { audio, onEnd(kind, won, score), onTurn(at), onOpen, onClose }
  constructor(g) {
    Object.assign(this, g); this.all = { darts: new Darts(g), stones: new Stones(g), door: new Door(g), frog: new Frogs(g), drum: new Drums(g) }; this.now = null;
    // Presses are read from the finger itself: right after a drag, such as a throw, phones swallow the next click.
    const root = $('#game'), on = e => e.target.closest?.('button, [data-ring]'); let down = null; root.addEventListener('pointerdown', e => { down = on(e); }); root.addEventListener('pointerup', e => { const u = document.elementFromPoint(e.clientX, e.clientY)?.closest('button, [data-ring]'); if (u && u === down) this.press(u); down = null; }); root.addEventListener('click', e => { if (e.detail === 0 && on(e)) this.press(on(e)); }); // detail 0: a keyboard
  }
  press(t) { const n = this.now; if (!n) return; const r = t.closest('[data-ring]'), b = t.closest('button'); if (r && n.turn) return n.turn(+r.dataset.ring); if (!b) return; const d = b.dataset; if ('close' in d) { this.audio.tap(); return this.hide(); } if ('again' in d) { this.audio.tap(); return n.start(); } if (d.stone) return n.choose(d.stone); if ('take' in d && !b.disabled) return n.take(); }
  get open() { return !!this.now; }
  play(kind, arg) { this.now = this.all[kind]; if (kind === 'stones') this.now.easy = arg; this.onOpen(); this.now.start(arg); }
  hide() { const n = this.now; if (!n) return; n.end(); this.now = null; this.onClose(n.kind); }
  update(dt) { this.now?.update(dt); if (this.now && !this.now.open) this.hide(); }
}
