// One thumb: drag anywhere to walk, tap to do things, press and hold to reel.
export class Input {
  constructor(el) {
    this.el = el; this.dir = null; this.hold = false; this.enabled = false; this.onPress = () => false; this.onTap = () => {}; this.onDrag = () => {};
    this.down = new Set(); this.main = null; this.keys = new Set();
    el.addEventListener('pointerdown', e => {
      if (!this.enabled) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {}
      this.down.add(e.pointerId); this.hold = true; const used = this.onPress(); if (this.main === null) this.main = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, t: performance.now(), used, drag: false };
    });
    el.addEventListener('pointermove', e => {
      const m = this.main; if (!m || m.id !== e.pointerId || m.used) return; const dx = e.clientX - m.ox, dy = e.clientY - m.oy, d = Math.hypot(dx, dy);
      if (!m.drag && d > 14) { m.drag = true; this.onDrag(); }
      if (m.drag) { const R = 58; this.dir = { x: dx / (d || 1), z: dy / (d || 1), power: Math.min(1, Math.max(0, d - 6) / (R - 14)) }; if (d > R) { m.ox += dx * (1 - R / d); m.oy += dy * (1 - R / d); } this.stick = { x: m.ox, y: m.oy, px: e.clientX, py: e.clientY }; }
    });
    const up = (e, cancelled) => {
      this.down.delete(e.pointerId); this.hold = this.down.size > 0; const m = this.main; if (!m || m.id !== e.pointerId) return; this.main = null; this.dir = this.stick = null;
      if (!cancelled && !m.used && !m.drag && performance.now() - m.t < 1200) this.onTap(e.clientX, e.clientY);
    };
    el.addEventListener('pointerup', e => up(e)); el.addEventListener('pointercancel', e => up(e, true));
    for (const n of ['contextmenu', 'selectstart', 'dblclick', 'gesturestart']) document.addEventListener(n, e => e.preventDefault());
    el.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    addEventListener('blur', () => this.reset());
    // Keyboard, handy when testing on a computer: arrows or WASD to walk, space to hook and reel.
    addEventListener('keydown', e => { if (!this.enabled) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { this.hold = true; this.onPress(); } } else if (/^(Arrow|Key[WASD])/.test(e.code)) { this.keys.add(e.code); this.onDrag(); this.fromKeys(); } });
    addEventListener('keyup', e => { if (e.code === 'Space') this.hold = this.down.size > 0; if (this.keys.delete(e.code)) this.fromKeys(); });
  }
  fromKeys() { const k = c => c.some(q => this.keys.has(q)) ? 1 : 0, x = k(['ArrowRight', 'KeyD']) - k(['ArrowLeft', 'KeyA']), z = k(['ArrowDown', 'KeyS']) - k(['ArrowUp', 'KeyW']), d = Math.hypot(x, z); this.dir = d ? { x: x / d, z: z / d, power: 1 } : null; }
  reset() { this.down.clear(); this.keys.clear(); this.main = null; this.dir = this.stick = null; this.hold = false; }
}
