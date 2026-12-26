// Takes small see-through pictures of fish and gear with the game's own renderer, once each, when a panel first needs them.
import * as THREE from 'three';
import { gearGeometry } from './gearmodels.js';

export class Pictures {
  constructor(renderer, fishModel, redraw) {
    Object.assign(this, { r: renderer, fishModel, redraw }); this.cache = {};
    this.scene = new THREE.Scene(); this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe9c9a0, 2.3)); const s = new THREE.DirectionalLight(0xfff0d0, 2.2); s.position.set(-2, 4, 5); this.scene.add(s);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20); this.cam.position.set(0, 0, 8); this.paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  }
  fish(id) {
    return this.cache[id] ??= this.shoot(() => { const m = this.fishModel(id), u = m.userData; u.puff(0); u.hue(0xffffff); u.blink(1); u.swim(.6, .05); m.position.set(0, 0, 0); m.rotation.set(0, .12, 0); m.scale.setScalar(1); return m; }, .57, .6);
  }
  gear(kind, id) {
    return this.cache[kind + id] ??= this.shoot(() => { const m = new THREE.Mesh(gearGeometry(kind, id), this.paint); if (kind === 'fly') { m.rotation.set(.65, -.7, 0); m.position.y = -.08; } if (kind === 'bobber') { m.rotation.set(.3, -.55, 0); m.position.y = -.17; } return m; }, kind === 'bobber' ? .52 : kind === 'fly' ? .62 : .78, 1);
  }
  // Several pictures at once: the game is redrawn a single time, at the end.
  batch(fn) { const redraw = this.redraw; let shot = false; this.redraw = () => { shot = true; }; try { fn(); } finally { this.redraw = redraw; } if (shot) redraw(); }
  // Draw on black, then on white: where the two differ is see-through.
  shoot(make, half, tall) {
    const { r, scene, cam } = this, cv = r.domElement, w = Math.floor(Math.min(cv.width, cv.height / tall, 384)), h = Math.round(w * tall), k = r.getPixelRatio(), size = r.getSize(new THREE.Vector2()), auto = r.shadowMap.needsUpdate, obj = make(), out = document.createElement('canvas'); out.width = w; out.height = h; const c = out.getContext('2d', { willReadFrequently: true });
    Object.assign(cam, { left: -half, right: half, top: half * tall, bottom: -half * tall }); cam.updateProjectionMatrix(); scene.add(obj); r.shadowMap.needsUpdate = false; r.setViewport(0, 0, w / k, h / k);
    const [a, b] = [0x000000, 0xffffff].map(bg => { scene.background = new THREE.Color(bg); r.render(scene, cam); c.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); return c.getImageData(0, 0, w, h); });
    for (let i = 0; i < a.data.length; i += 4) { const al = 255 - (b.data[i] - a.data[i] + b.data[i + 1] - a.data[i + 1] + b.data[i + 2] - a.data[i + 2]) / 3; for (let j = 0; j < 3; j++) a.data[i + j] = al > 4 ? Math.min(255, a.data[i + j] * 255 / al) : 0; a.data[i + 3] = al > 4 ? al : 0; }
    c.putImageData(a, 0, 0); scene.remove(obj); r.setViewport(0, 0, size.x, size.y); r.shadowMap.needsUpdate = auto; this.redraw(); return out.toDataURL();
  }
}
