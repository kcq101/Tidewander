// A conversation: a paper card with a face, a few lines, a drawing if someone made one, and what you can answer.
import * as THREE from 'three';
import { ART } from './icons.js';
import { Person } from './people.js';
const $ = s => document.querySelector(s);

export class Talk {
  // g: { audio, pics, art(name), view(id), onOpen, onClose }
  constructor(g) { Object.assign(this, g); this.root = $('#talk'); this.open = false; this.root.addEventListener('click', e => { const b = e.target.closest('button'); if (b && this.open) this.click(b); }); }
  face(p) { return this.pics.cache['face' + p.id] ??= this.pics.shoot(() => { const q = new Person(p.look).root; q.scale.setScalar(.92); q.position.set(0, -1.6, 0); q.rotation.y = .28; return q; }, .57, 1); }
  // who: { id, name, role, look }, or { name, icon } for a thing.
  start(who, page, body) { this.who = who; this.body = body || null; if (!this.open) { this.open = true; this.onOpen(); this.root.classList.add('show'); } this.say(page); }
  say(p) {
    if (!p) return this.hide(); this.page = p; this.list = p.choices || [['close', 'Goodbye']]; const w = this.who; if (this.body) this.body.talk = Math.min(4, 1 + (p.text || '').length / 45); this.audio.voice?.(w);
    this.root.innerHTML = `<header>${w.look ? `<img src="${this.face(w)}" alt="">` : `<i>${ART[w.icon]}</i>`}<div><h2>${w.name}</h2>${w.role ? `<span>${w.role}</span>` : ''}</div></header><div class="said">${p.text ? `<p>${p.text}</p>` : ''}${p.verse ? `<blockquote>${p.verse.map(l => `<p>${l}</p>`).join('')}</blockquote>` : ''}${p.art ? `<div class="drawn">${this.art(p.art)}</div>` : ''}${p.view ? `<img class="painting" src="${this.view(p.view)}" alt="A painting of a place by the lake">` : ''}</div>
      <div class="answers ${p.wide ? 'wide' : ''}">${this.list.map(([icon, t], i) => `<button data-n="${i}">${ART[icon] || this.icons?.[icon] || ''}<b>${t}</b></button>`).join('')}</div>`; this.root.querySelector('.said').scrollTop = 0;
  }
  click(b) { const [, , go] = this.list[+b.dataset.n] || []; this.audio.tap(); this.say(typeof go === 'function' ? go() : go); }
  hide() { if (!this.open) return; this.open = false; this.root.classList.remove('show'); const f = this.after; this.after = null; this.onClose(); f?.(); }
}
