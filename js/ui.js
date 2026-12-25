// Everything flat: buttons, hints, the tension arc and the catch card. Icons first, few words.
import { GAME } from './config.js';
import { FISH, RARITY } from './data/fish.js';
import { outline } from './fishmodel.js';
import { ART, medalArt } from './icons.js';
import { coinsFor } from './save.js';
const $ = s => document.querySelector(s), NS = 'viewBox="0 0 64 64" aria-hidden="true"';
const star = 'M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z';
export const stars = n => [1, 2, 3, 4].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="${star}"/></svg>`).join('');
const HAND = `<svg ${NS}><path d="M25 58c-6-3-11-11-14-17-2-4 2-7 5-4l6 6V14c0-6 8-6 8 0v15c0-4 8-4 8 1v2c1-4 8-3 8 1v3c1-3 7-3 7 2v8c0 7-3 12-7 16z" fill="#fff6e2" stroke="#4a3526" stroke-width="3" stroke-linejoin="round"/></svg>`;
export const ICON = {
  sound: `<svg ${NS}><path d="M10 25h10l14-12v38L20 39H10z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><g class="on" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M43 24q6 8 0 16M51 17q11 15 0 30"/></g><path class="off" d="M44 25l13 14M57 25L44 39" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`,
  easy: `<svg ${NS}><path d="M8 32q12-15 28-12 8 2 13 8l9-7v22l-9-7q-5 6-13 8Q20 47 8 32z" fill="currentColor"/><circle cx="21" cy="30" r="3" fill="#fff6e2"/><path d="M27 38q5 3 9-1" stroke="#fff6e2" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  angler: `<svg ${NS}><path d="M10 56Q20 14 52 10" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M52 10v28" stroke="currentColor" stroke-width="2.6"/><path d="M52 38v8q0 7-6 7t-6-6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="19" cy="42" r="7" fill="currentColor"/></svg>`,
  say: `<svg ${NS}><path d="M10 12h44v30H32L20 54V42H10z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M22 23v8M32 19v16M42 23v8" stroke="#fff6e2" stroke-width="4.5" stroke-linecap="round"/></svg>`,
};
const REEL = `<svg ${NS}><circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="32" cy="32" r="6" fill="currentColor"/><path d="M32 32L49 15M32 32v18M32 32L16 24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="12" r="7" fill="currentColor"/></svg>`;
const ARROW = `<svg ${NS}><path d="M10 32h38M34 15l18 17-18 17" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export class Ui {
  constructor(audio) {
    this.audio = audio; $('#title').textContent = document.title = GAME.title;
    $('#sound').innerHTML = ICON.sound; $('#mode').innerHTML = ICON.easy; $('#say').innerHTML = ICON.say; $('#prevLook').innerHTML = $('#nextLook').innerHTML = ARROW; $('#hand').innerHTML = HAND;
    $('#pickEasy i').innerHTML = ICON.easy; $('#pickAngler i').innerHTML = ICON.angler; $('#padReel').innerHTML = REEL; $('#padLean s').innerHTML = ARROW; this.arc = $('#gauge .fill'); this.tire = $('#gauge .tire'); this.tireLen = this.tire.getTotalLength(); this.tire.style.strokeDasharray = this.tireLen; this.len = this.arc.getTotalLength(); this.arc.style.strokeDasharray = this.len;
    $('#bookBtn').innerHTML = ART.book; $('#shopBtn').innerHTML = ART.pelican + '<em></em>'; $('#keep i').innerHTML = ART.basket; $('#letGo').innerHTML = `<i>${ART.waves}</i>`; $('#erase').innerHTML = ART.eraser; for (const b of document.querySelectorAll('[data-close]')) b.innerHTML = ART.close; for (const b of document.querySelectorAll('#startBack, #bookBack')) b.innerHTML = ART.back; this.sayIcon = ICON.say;
    $('#say').onclick = () => this.speak(this.name, true);
    for (const b of document.querySelectorAll('button')) b.addEventListener('pointerdown', e => e.stopPropagation());
  }
  // Coins in the purse, and how many fish are in the basket.
  purse(s, bump) { $('#purse').innerHTML = ART.coin + `<b>${s.coins}</b>`; const e = $('#shopBtn em'); e.textContent = s.basket.length || ''; $('#wish').innerHTML = ART.heart + `<svg viewBox="0 5 100 50" style="--c:${FISH[s.wish].paint.side}"><path d="${outline(s.wish)}"/></svg>`; if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
  sky(phase, rain) { const k = phase + (rain ? 1 : 0); if (k === this.skyNow) return; this.skyNow = k; $('#sky').innerHTML = ART[phase] + (rain ? `<i>${ART.rain}</i>` : ''); $('#sky').setAttribute('aria-label', `It is ${phase}. Skip ahead`); }
  // The big button that hops in or out of the boat.
  hop(kind) { if (kind === this.hopNow) return; this.hopNow = kind; const e = $('#hop'); e.classList.toggle('show', !!kind); if (kind) { e.innerHTML = { in: ART.boat, out: ART.feet, up: ART.balloon + `<i>${ART.mountain}</i>`, down: ART.balloon + `<i>${ART.waves}</i>` }[kind]; e.setAttribute('aria-label', { in: 'Get in the boat', out: 'Hop out', up: 'Fly to the mountain river', down: 'Fly to the bay' }[kind]); } }
  // Whose shop is near: the pelican's by the bay, the beaver's up the river.
  keeper(where) { $('#shopBtn').innerHTML = (where === 'river' ? ART.beaver : ART.pelican) + `<em>${$('#shopBtn em').textContent}</em>`; }
  // Gulls (or mayflies) at the edge of the screen, toward a feeding frenzy.
  point(at, w, h, icon = 'gulls') {
    const e = $('#point'); if (this.pointIcon !== icon) { this.pointIcon = icon; e.innerHTML = ''; } e.classList.toggle('show', !!at); if (!at) return; if (!e.firstChild) e.innerHTML = ART[icon] + '<i></i>';
    const cx = w / 2, cy = h * .5, dx = at.x - cx, dy = at.y - cy, k = Math.min(1, (w / 2 - 44) / Math.max(1, Math.abs(dx)), (h / 2 - (dy < 0 ? 172 : 90)) / Math.max(1, Math.abs(dy))); e.style.transform = `translate(${cx + dx * k}px, ${cy + dy * k}px)`; e.lastChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad) translateX(40px)`;
  }
  center(sel) { const r = $(sel).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }
  mode(m) { $('#mode').innerHTML = ICON[m]; $('#mode').setAttribute('aria-label', m === 'easy' ? 'Easy mode. Switch to Angler' : 'Angler mode. Switch to Easy'); document.body.dataset.mode = m; }
  toast(icon, text) { const t = $('#toast'); t.innerHTML = (ICON[icon] || ART[icon]) + `<b>${text}</b>`; t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); }
  bite(on, ask) { $('#bite').classList.toggle('show', !!on); this.ask = on && ask; }
  nice() { this.toast('angler', '&#9733; &#9733; &#9733;'); }
  // A quiet ring round the angler: press here and pull back to cast.
  ring(at) { const e = $('#ring'); e.classList.toggle('show', !!at); if (at) e.style.transform = `translate(${at.x}px, ${at.y}px)`; }
  // The two thumb pads in an Angler fight. The arrow says which way to lean; the reel says hold or let go.
  pads(g, side) {
    const e = $('#pads'); e.classList.toggle('show', !!g); if (!g) return; e.classList.toggle('left', side === 'left');
    const need = g.run && g.dir, L = $('#padLean'), R = $('#padReel'); L.classList.toggle('need', !!need); L.classList.toggle('good', !!need && g.match > .45); L.classList.toggle('bad', !!need && g.match < -.25);
    if (need) $('#padLean s').style.transform = `rotate(${Math.atan2(-g.dir.y, -g.dir.x)}rad) translateX(33px)`; $('#padLean i').style.transform = `translate(${g.lean.x * 44}px, ${g.lean.y * 44}px)`;
    R.classList.toggle('hold', g.hold); R.classList.toggle('now', !g.run && !g.hold); R.classList.toggle('stop', g.hold && g.tension > .8); this.spin = (this.spin || 0) + (g.hold ? (g.run ? 4 : 13) : 0); R.firstElementChild.style.transform = `rotate(${this.spin}deg)`;
  }
  lost() { this.toast('easy', '~ ~ ~'); }
  gauge(g) {
    const e = $('#gauge'); this.reeling = g; e.classList.toggle('show', !!g?.canLose); if (!g) return;
    const t = Math.min(1, g.tension); this.arc.style.strokeDashoffset = this.len * (1 - t); this.arc.style.stroke = t > .93 ? '#e8442f' : t > .68 ? '#f6b02f' : '#53c08f'; e.classList.toggle('hot', g.over > .05); this.tire.style.strokeDashoffset = this.tireLen * (1 - (g.strength ?? 1));
  }
  // Where things sit on screen: the arc hugs the player, the "!" sits over the bobber.
  place(player, bobber) { $('#gauge').style.transform = `translate(${player.x}px, ${player.y}px)`; $('#bite').style.transform = `translate(${bobber.x}px, ${bobber.y}px)`; }
  stick(s) { const e = $('#stick'); e.classList.toggle('show', !!s); if (s) { e.style.transform = `translate(${s.ox}px, ${s.oy}px)`; e.firstElementChild.style.transform = `translate(${s.x - s.ox}px, ${s.y - s.oy}px)`; } }
  // kind: drag, tap, press, lift or null. at is needed for tap.
  hint(kind, at) { const h = $('#hint'); if (kind !== this.kind) { h.className = kind || ''; this.kind = kind; } if (at) h.style.transform = `translate(${at.x}px, ${at.y}px)`; else h.style.transform = ''; }
  card(c) {
    const e = $('#card'); if (!c) { e.classList.remove('show'); return; } const { sp, inches } = c, r = RARITY[sp.rarity], [lo, hi] = sp.size, pct = Math.min(1, inches / hi);
    e.style.setProperty('--r', r.color); $('#name').textContent = this.name = sp.name; $('#size').innerHTML = `${inches}<small> in</small>`;
    $('#rare').innerHTML = stars(sp.rarity) + `<span>${r.name}</span>`;
    $('#ruler').innerHTML = `<div class="grow" style="width:${(22 + 78 * pct).toFixed(1)}%"><svg viewBox="0 5 100 50" preserveAspectRatio="xMinYMid meet"><path d="${outline(c.id)}"/></svg></div>`;
    $('#badge').className = c.first ? 'show new' : c.best ? 'show best' : ''; $('#badge').innerHTML = `<svg viewBox="0 0 24 24"><path d="${star}"/></svg>${c.first ? 'New' : 'Biggest'}`;
    $('#medal').innerHTML = medalArt(c.medal); $('#card').classList.toggle('wished', !!c.wish); $('#keep span').innerHTML = ART.coin + coinsFor(c.id, inches); e.classList.add('show'); if (c.first) setTimeout(() => this.speak(this.name), 1100);
  }
  speak(text, force) { try { if (!this.audio.on && !force) return; const s = window.speechSynthesis; if (!s || !text) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .88; u.pitch = 1.15; u.lang = 'en-US'; s.speak(u); } catch {} }
}
