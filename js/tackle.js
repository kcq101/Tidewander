// The tackle tray: change rod, lure or bobber anywhere, from what you already own. A tap puts it to use at once.
import { GEAR } from './data/gear.js';
import { ART } from './icons.js';
import { about } from './shop.js';
const $ = s => document.querySelector(s), NAMES = { rod: 'Rods', bait: 'Bait', fly: 'River flies', bobber: 'Bobbers' };

export class Tackle {
  // g: { audio, pics, lure() -> 'bait' or 'fly', whichever works here, onGear, onClose }
  constructor(g) { Object.assign(this, g); this.root = $('#tackle'); this.open = false; this.root.addEventListener('click', e => this.click(e)); }
  show(save) { this.save = save; this.open = true; const lure = this.lure(); this.kinds = lure === 'fly' ? ['rod', 'fly'] : ['rod', 'bait', 'bobber']; this.last = lure; this.draw(); $('#tackleRows').scrollTop = 0; this.root.classList.add('show'); this.audio.tap(); }
  hide() { if (!this.open) return; this.open = false; this.root.classList.remove('show'); this.onClose(); }
  draw() {
    const s = this.save, g = s.gear(this.last), mine = kind => GEAR[kind].filter(q => s.owned[kind].includes(q.id));
    this.pics.batch(() => {
      $('#tackleNow').innerHTML = `<h2>${g.name}</h2>${about(this.last, g)}`;
      $('#tackleRows').innerHTML = this.kinds.map(kind => `<h3>${NAMES[kind]}</h3><div class="set">${mine(kind).map(q => { const on = s.using[kind] === q.id; return `<button data-kind="${kind}" data-id="${q.id}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="${q.name}"><img src="${this.pics.gear(kind, q.id)}" alt="">${on ? `<em>${ART.check}</em>` : ''}</button>`; }).join('')}</div>`).join('');
    });
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) { this.audio.tap(); return this.hide(); }
    const { kind, id } = b.dataset; this.last = kind; if (this.save.using[kind] === id) this.audio.tap(); else { this.save.use(kind, id); this.audio.mallet(7, .16); this.onGear(); } this.draw();
  }
}
