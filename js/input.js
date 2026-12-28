// Thumbs. Each finger gets one job when it lands and keeps it until it lifts:
//   walk, look, aim (pull back to cast), line (a line is out: tap to wiggle it, pull back to cast again), reel, lean (the rod),
//   or used (already spent).
// `roleFor` decides which, so the rules for each mode live in one place, in main.js.
export class Input {
  constructor(el) {
    this.enabled = false; this.fingers = new Map(); this.keys = new Set(); this.space = false;
    this.roleFor = () => 'walk'; this.onTap = () => {}; this.onDrag = () => {}; this.onLook = () => {}; this.onAimEnd = () => {};
    // button: what a tap does, when the finger lands on a button that lets drags through to the game.
    const down = (e, button) => {
      if (!this.enabled) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {}
      this.fingers.set(e.pointerId, { role: this.roleFor(e.clientX, e.clientY), ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), drag: false, button });
    };
    el.addEventListener('pointerdown', e => down(e)); this.through = (b, tap) => b.addEventListener('pointerdown', e => down(e, tap));
    // Moves and lifts are heard on the window, whatever they land on: when a finger that began on a button is handed to the
    // canvas, Safari still gives the button the next event, which for a quick tap is the lift.
    addEventListener('pointermove', e => {
      const f = this.fingers.get(e.pointerId); if (!f) return; const mx = e.clientX - f.x, my = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
      if (!f.drag && Math.hypot(f.x - f.ox, f.y - f.oy) > 14) { f.drag = true; if (f.role === 'walk' || f.role === 'line') this.onDrag(f); }
      if (f.drag && f.role === 'look') this.onLook(mx, my);
      const R = { walk: 58, lean: 52 }[f.role], dx = f.x - f.ox, dy = f.y - f.oy, d = Math.hypot(dx, dy); if (R && f.drag && d > R) { f.ox += dx * (1 - R / d); f.oy += dy * (1 - R / d); }
    });
    const up = (e, cancelled) => {
      const f = this.fingers.get(e.pointerId); if (!f) return; this.fingers.delete(e.pointerId);
      if (f.button && !f.drag) { if (f.role === 'aim') this.onAimEnd(f, true); if (!cancelled) f.button(); }
      else if (f.role === 'aim') this.onAimEnd(f, cancelled); else if (!cancelled && !f.drag && ['walk', 'look', 'line'].includes(f.role) && performance.now() - f.t < 1200) this.onTap(f.x, f.y);
    };
    addEventListener('pointerup', e => up(e)); addEventListener('pointercancel', e => up(e, true));
    for (const n of ['contextmenu', 'selectstart', 'dblclick', 'gesturestart']) document.addEventListener(n, e => e.preventDefault());
    el.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    addEventListener('blur', () => this.reset());
    // Keyboard, for testing on a computer: arrows or WASD walk and lean, space hooks and reels, Q and E look.
    addEventListener('keydown', e => { if (!this.enabled) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { this.space = true; this.roleFor(-1, -1); } } else if (/^(Arrow|Key[WASDQE])/.test(e.code)) { this.keys.add(e.code); if (!/[QE]$/.test(e.code)) this.onDrag(); } });
    addEventListener('keyup', e => { if (e.code === 'Space') this.space = false; this.keys.delete(e.code); });
  }
  finger(role) { for (const f of this.fingers.values()) if (f.role === role) return f; return null; }
  // How far a finger has been pushed: { x, y, power }, or null. Up on the screen is negative y.
  stick(role) {
    const f = this.finger(role); if (f?.drag) { const dx = f.x - f.ox, dy = f.y - f.oy, d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d, power: Math.min(1, Math.max(0, d - 6) / 42) }; }
    const k = c => c.some(q => this.keys.has(q)) ? 1 : 0, x = k(['ArrowRight', 'KeyD']) - k(['ArrowLeft', 'KeyA']), y = k(['ArrowDown', 'KeyS']) - k(['ArrowUp', 'KeyW']), l = Math.hypot(x, y); return l ? { x: x / l, y: y / l, power: 1 } : null;
  }
  get reeling() { return this.space || !!this.finger('reel'); }
  // Give every finger already on the glass a new job, starting from where it is now.
  reassign(fn) { for (const f of this.fingers.values()) { f.role = fn(f.x, f.y); f.ox = f.x; f.oy = f.y; f.drag = false; } }
  reset() { this.fingers.clear(); this.keys.clear(); this.space = false; }
}
