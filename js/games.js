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
export class Games {
  // g: { audio, onEnd(kind, won, score), onTurn(at), onOpen, onClose }
  constructor(g) {
    Object.assign(this, g); this.all = { darts: new Darts(g), stones: new Stones(g), door: new Door(g) }; this.now = null;
    // Presses are read from the finger itself: right after a drag, such as a throw, phones swallow the next click.
    const root = $('#game'), on = e => e.target.closest?.('button, [data-ring]'); let down = null; root.addEventListener('pointerdown', e => { down = on(e); }); root.addEventListener('pointerup', e => { const u = document.elementFromPoint(e.clientX, e.clientY)?.closest('button, [data-ring]'); if (u && u === down) this.press(u); down = null; }); root.addEventListener('click', e => { if (e.detail === 0 && on(e)) this.press(on(e)); }); // detail 0: a keyboard
  }
  press(t) { const n = this.now; if (!n) return; const r = t.closest('[data-ring]'), b = t.closest('button'); if (r && n.turn) return n.turn(+r.dataset.ring); if (!b) return; const d = b.dataset; if ('close' in d) { this.audio.tap(); return this.hide(); } if ('again' in d) { this.audio.tap(); return n.start(); } if (d.stone) return n.choose(d.stone); if ('take' in d && !b.disabled) return n.take(); }
  get open() { return !!this.now; }
  play(kind, arg) { this.now = this.all[kind]; if (kind === 'stones') this.now.easy = arg; this.onOpen(); this.now.start(arg); }
  hide() { const n = this.now; if (!n) return; n.end(); this.now = null; this.onClose(n.kind); }
  update(dt) { this.now?.update(dt); if (this.now && !this.now.open) this.hide(); }
}
