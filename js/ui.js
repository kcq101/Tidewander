// Everything flat: buttons, hints, the tension arc and the catch card. Icons first, few words.
import { GAME } from './config.js';
import { FISH, RARITY } from './data/fish.js';
import { outline } from './fishmodel.js';
import { ART, medalArt } from './icons.js';
import { coinsFor } from './save.js';
const $ = s => document.querySelector(s), NS = 'viewBox="0 0 64 64" aria-hidden="true"';
const star = 'M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z';
export const stars = n => [1, 2, 3, 4].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="${star}"/></svg>`).join('');
// Shows where a finger goes: a soft fingertip, no cartoon hand.
const HAND = `<svg ${NS}><circle cx="32" cy="32" r="22" fill="#f3ecdc" fill-opacity=".28" stroke="#f3ecdc" stroke-width="2.5"/><circle cx="32" cy="32" r="12" fill="#f3ecdc"/></svg>`;
const L = (d, w = 4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ICON = {
  sound: `<svg ${NS}>${L('M10 25h9l14-11v36L19 39h-9z')}<g class="on">${L('M42 25q5 7 0 14M50 18q10 14 0 28')}</g><g class="off">${L('M44 26l12 12M56 26L44 38')}</g></svg>`,
  easy: `<svg ${NS}>${L('M8 32q12-15 27-11 8 2 13 8l9-7v20l-9-7q-5 6-13 8Q20 47 8 32zM30 23q5 9 0 18')}<circle cx="20" cy="30" r="2.6" fill="currentColor"/></svg>`,
  angler: `<svg ${NS}>${L('M10 56Q19 15 52 10')}${L('M52 10v28', 2)}${L('M52 38v8q0 7-6 7t-6-6', 3.4)}<circle cx="18" cy="42" r="5.500" fill="none" stroke="currentColor" stroke-width="4"/></svg>`,
};
const REEL = `<svg ${NS}>${L('M32 11a21 21 0 1 0 .1 0zM32 32L48 16M32 32v19M32 32L15 24', 3.6)}<circle cx="32" cy="32" r="5" fill="currentColor"/><circle cx="51" cy="13" r="5" fill="currentColor"/></svg>`;
const ARROW = `<svg ${NS}>${L('M12 32h38M36 17l15 15-15 15', 4.6)}</svg>`;
export class Ui {
  constructor(audio) {
    this.audio = audio; $('#title').textContent = document.title = GAME.title;
    $('#sound').innerHTML = ICON.sound; $('#mode').innerHTML = ICON.easy; $('#prevLook').innerHTML = $('#nextLook').innerHTML = ARROW; $('#hand').innerHTML = HAND;
    $('#pickEasy i').innerHTML = ICON.easy; $('#pickAngler i').innerHTML = ICON.angler; $('#padReel').innerHTML = REEL; $('#padLean s').innerHTML = ARROW; this.arc = $('#gauge .fill'); this.tire = $('#gauge .tire'); this.tireLen = this.tire.getTotalLength(); this.tire.style.strokeDasharray = this.tireLen; this.len = this.arc.getTotalLength(); this.arc.style.strokeDasharray = this.len;
    $('#bookBtn').innerHTML = ART.book; $('#notesBtn').innerHTML = ART.notes; $('#shopBtn').innerHTML = ART.pelican + '<em></em>'; $('#keep i').innerHTML = ART.basket; $('#letGo').innerHTML = `<i>${ART.waves}</i>`; $('#erase').innerHTML = ART.eraser; for (const b of document.querySelectorAll('[data-close]')) b.innerHTML = ART.close; for (const b of document.querySelectorAll('#startBack, #bookBack')) b.innerHTML = ART.back;
    for (const b of document.querySelectorAll('button')) b.addEventListener('pointerdown', e => e.stopPropagation());
  }
  // Coins in the purse, and how many fish are in the basket.
  purse(s, bump) { $('#purse').innerHTML = ART.coin + `<b>${s.coins}</b>`; const e = $('#shopBtn em'); e.textContent = s.basket.length || ''; $('#wish').innerHTML = ART.heart + `<svg viewBox="0 5 100 50" style="--c:${FISH[s.wish].paint.side}"><path d="${outline(s.wish)}"/></svg>`; if (bump) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
  sky(phase, rain) { const k = phase + (rain ? 1 : 0); if (k === this.skyNow) return; this.skyNow = k; $('#sky').innerHTML = ART[phase] + (rain ? `<i>${ART.rain}</i>` : ''); $('#sky').setAttribute('aria-label', `It is ${phase}. Skip ahead`); }
  // The big button that hops in or out of the boat.
  hop(kind) { if (kind === this.hopNow) return; this.hopNow = kind; const e = $('#hop'); e.classList.toggle('show', !!kind); if (kind) { e.innerHTML = { talk: ART.talk, enter: ART.tavern, exit: ART.feet, bed: ART.inn, lantern: ART.flame, eye: ART.eye, stone: ART.stone, chest: ART.chest, in: ART.boat, out: ART.feet, fly: ART.balloon, mirror: ART.mirror, listen: ART.vent, chime: ART.chime, glass: ART.glass, float: ART.float }[kind]; e.setAttribute('aria-label', { talk: 'Talk', enter: 'Go into the tavern', exit: 'Go outside', bed: 'Rest at the inn', lantern: 'Light the beacon', eye: 'Look closer', stone: 'Look at the door', chest: 'Open the chest', in: 'Get in the boat', out: 'Hop out', fly: 'Take the balloon', mirror: 'Turn the mirror', listen: 'Listen to the vent', chime: 'Play the chimes', glass: 'Break off a piece of ember glass', float: 'Pick up the glass float' }[kind]); } }
  // Walking (or sailing) or fishing: the button names the one it swaps to.
  rod(show, on, afloat) { const k = show + 2 * on + 4 * !!afloat; if (k === this.rodNow) return; this.rodNow = k; const e = $('#rod'); e.classList.toggle('show', show); e.classList.toggle('on', on); e.textContent = !on ? 'fish' : afloat ? 'move' : 'walk'; const go = afloat ? 'moving the boat' : 'walking'; e.setAttribute('aria-label', on ? `Fishing. Switch to ${go}` : `Now ${go}. Switch to fishing`); }
  // The tackle button wears a picture of the lure on the line.
  tackle(show, kind, g, pics) { const e = $('#tackleBtn'); if (show !== this.tackleOn) { this.tackleOn = show; e.classList.toggle('show', show); } if (!show || this.lureNow === kind + g.id) return; this.lureNow = kind + g.id; e.innerHTML = `<img src="${pics.gear(kind, g.id)}" alt="">`; e.setAttribute('aria-label', `Using ${g.name}. Change tackle`); }
  nudge() { const e = $('#rod'); e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
  jump(on) { if (on !== this.jumpOn) { this.jumpOn = on; $('#jump').classList.toggle('show', on); } }
  // Whose shop is near: the pelican's by the bay, the beaver's up the river, the caiman's in the swamp, the hermit crab's on the island.
  keeper(where) { $('#shopBtn').innerHTML = { river: ART.beaver, swamp: ART.caiman, ember: ART.hermit, shore: ART.pelican }[where] + `<em>${$('#shopBtn em').textContent}</em>`; }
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
    const t = Math.min(1, g.tension); this.arc.style.strokeDashoffset = this.len * (1 - t); this.arc.style.stroke = t > .93 ? '#d8543c' : t > .68 ? '#e0ac4e' : '#8cc4a4'; e.classList.toggle('hot', g.over > .05); this.tire.style.strokeDashoffset = this.tireLen * (1 - (g.strength ?? 1));
  }
  // Where things sit on screen: the arc hugs the player, the "!" sits over the bobber.
  place(player, bobber) { $('#gauge').style.transform = `translate(${player.x}px, ${player.y}px)`; $('#bite').style.transform = `translate(${bobber.x}px, ${bobber.y}px)`; }
  stick(s) { const e = $('#stick'); e.classList.toggle('show', !!s); if (s) { e.style.transform = `translate(${s.ox}px, ${s.oy}px)`; e.firstElementChild.style.transform = `translate(${s.x - s.ox}px, ${s.y - s.oy}px)`; } }
  // kind: drag, tap, press, lift or null. at is needed for tap.
  hint(kind, at) { const h = $('#hint'); if (kind !== this.kind) { h.className = kind || ''; this.kind = kind; } if (at) h.style.transform = `translate(${at.x}px, ${at.y}px)`; else h.style.transform = ''; }
  card(c) {
    const e = $('#card'); if (!c) { e.classList.remove('show'); return; } const { sp, inches } = c, r = RARITY[sp.rarity], [lo, hi] = sp.size, pct = Math.min(1, inches / hi);
    e.style.setProperty('--r', r.color); $('#name').textContent = sp.name; $('#size').innerHTML = `${inches}<small> in</small>`;
    $('#rare').innerHTML = stars(sp.rarity) + `<span>${r.name}</span>`;
    $('#ruler').innerHTML = `<div class="grow" style="width:${(22 + 78 * pct).toFixed(1)}%"><svg viewBox="0 5 100 50" preserveAspectRatio="xMinYMid meet"><path d="${outline(c.id)}"/></svg></div>`;
    $('#badge').className = c.first ? 'show new' : c.best ? 'show best' : ''; $('#badge').innerHTML = `<svg viewBox="0 0 24 24"><path d="${star}"/></svg>${c.first ? 'New' : 'Biggest'}`;
    $('#medal').innerHTML = medalArt(c.medal); $('#card').classList.toggle('wished', !!c.wish); $('#keep span').innerHTML = ART.coin + coinsFor(c.id, inches); e.classList.add('show');
  }
}
