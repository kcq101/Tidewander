// The title screen: pick your animal, and the first time, how you want to fish.
import { Save, SLOTS, settings, canSave } from './save.js';
import { BADGES, ART } from './icons.js';
import { FISH } from './data/fish.js';
const KINDS = Object.keys(FISH).length;
const $ = s => document.querySelector(s), HOLD = 1500;

export class Start {
  constructor({ audio, onPlay }) {
    Object.assign(this, { audio, onPlay }); this.root = $('#start'); this.root.addEventListener('click', e => this.click(e));
    // Erasing takes a long press, so a small child can't do it by tapping around.
    this.root.addEventListener('pointerdown', e => { const b = e.target.closest('.slot[data-slot]'); if (!b || !this.erasing || b.classList.contains('empty')) return; b.classList.add('holding'); this.timer = setTimeout(() => { Save.erase(+b.dataset.slot); this.audio.lost(); this.held = true; this.erasing = false; this.show(); }, HOLD); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) this.root.addEventListener(n, () => { clearTimeout(this.timer); $('.holding')?.classList.remove('holding'); });
    $('#noSave').hidden = canSave(); this.show();
  }
  step(s) { this.root.dataset.step = s; }
  show() {
    const saves = Array.from({ length: SLOTS }, (_, i) => Save.load(i + 1)), any = saves.some(s => s?.badge); this.root.classList.toggle('erasing', !!this.erasing); this.step('who');
    $('#who').innerHTML = saves.map((s, i) => { const b = s && BADGES[s.badge]; return `<button class="slot ${b ? '' : 'empty'}" data-slot="${i + 1}" ${b ? `style="--b:${b.color}"` : ''} aria-label="${b ? `${b.name}, ${s.species} kinds of fish, ${s.coins} coins` : 'New player'}"><i>${b ? b.art : ART.plus}</i>${b ? `<span><u style="width:${s.species / KINDS * 100}%"></u></span><b>${ART.coin}${s.coins}</b>` : ''}</button>`; }).join('');
    $('#erase').hidden = !any;
  }
  click(e) {
    const t = e.target.closest('button'); if (!t) return; if (this.held) { this.held = false; return; } this.audio.unlock();
    if (t.id === 'erase') { this.erasing = !this.erasing; this.audio.tap(); return this.show(); }
    if (t.id === 'startBack') { this.audio.tap(); return this.show(); }
    if (t.dataset.slot) {
      if (this.erasing) { if (t.classList.contains('empty')) { this.erasing = false; this.show(); } return; }
      const n = +t.dataset.slot; this.save = Save.load(n) || new Save(n); if (this.save.badge && this.save.mode) return this.onPlay(this.save); this.audio.tap(); if (this.save.badge) return this.step('mode');
      const used = Array.from({ length: SLOTS }, (_, i) => Save.load(i + 1)?.badge); $('#animals').innerHTML = Object.entries(BADGES).map(([id, b]) => `<button data-badge="${id}" style="--b:${b.color}" aria-label="${b.name}" ${used.includes(id) ? 'disabled' : ''}><i>${b.art}</i></button>`).join(''); return this.step('badge');
    }
    if (t.dataset.badge) { this.save.badge = t.dataset.badge; this.audio.mallet(8, .16); return this.step('mode'); }
    if (t.dataset.mode) { this.save.mode = t.dataset.mode; this.save.write(); this.onPlay(this.save); }
  }
}
export { settings };
