import * as THREE from 'three';
import { DIFFICULTY, CONTROLS } from './config.js';
import { LOOKS } from './data/characters.js';
import { SHORE } from './data/biomes.js';
import { World } from './world.js';
import { Character } from './character.js';
import { Shoal } from './shoal.js';
import { Fishing } from './fishing.js';
import { Fx } from './fx.js';
import { Aim } from './aim.js';
import { Critters } from './critters.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import { Ui } from './ui.js';
import { U, clamp, damp, smooth } from './util.js';
import { hitGround, findCast, surface, height, platformAt, shoreZ } from './terrain.js';

const $ = s => document.querySelector(s), canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 1, 90);
const world = new World(scene), player = new Character(scene), fx = new Fx(scene), audio = new Audio(), ui = new Ui(audio), input = new Input(canvas);
const shoal = new Shoal(scene, fx), critters = new Critters(scene, fx, audio);
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const aim3 = new Aim(scene, shoal), fishing = new Fishing({ aim: aim3, scene, player, shoal, fx, audio, ui, camera, buzz });
player.pos.set(SHORE.start[0], surface(...SHORE.start), SHORE.start[1]);

// ---- remembered choices (catches are not saved until stage 2)
const store = { get: k => { try { return localStorage.getItem('tidewander.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('tidewander.' + k, v); } catch {} } };
function setMode(m, tell) { fishing.mode = m; ui.mode(m); store.set('mode', m); if (tell) ui.toast(m, m === 'easy' ? 'Easy' : 'Angler'); }
setMode(DIFFICULTY[store.get('mode')] ? store.get('mode') : 'easy');
if (store.get('sound') === 'off') { audio.on = false; document.body.classList.add('mute'); }

// Who you play as: arrows either side of the character on the start screen, no reading needed.
if (LOOKS[store.get('look')]) player.wear(store.get('look'));
function swapLook(by) { const ids = Object.keys(LOOKS); player.wear(ids[(ids.indexOf(player.look) + by + ids.length) % ids.length]); player.perform('twirl'); store.set('look', player.look); audio.unlock(); audio.tap(); }
$('#prevLook').onclick = () => swapLook(-1); $('#nextLook').onclick = () => swapLook(1);

// ---- controls
let playing = false, goTo = null, walked = 0, learned = { tap: false, holds: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), size = { w: 1, h: 1 };
const pick = (x, y) => { ndc.set(x / size.w * 2 - 1, 1 - y / size.h * 2); ray.setFromCamera(ndc, camera); return hitGround(ray.ray); };
function begin(mode) { if (playing) return; setMode(mode); audio.unlock(); audio.tap(); playing = true; input.enabled = true; document.body.classList.add('playing'); }
$('#pickEasy').onclick = () => begin('easy'); $('#pickAngler').onclick = () => begin('angler');
$('#mode').onclick = () => { if (fishing.state === 'reel' || fishing.state === 'bite') return; setMode(fishing.mode === 'easy' ? 'angler' : 'easy', true); audio.tap(); };
$('#sound').onclick = () => { const on = audio.toggle(); document.body.classList.toggle('mute', !on); store.set('sound', on ? 'on' : 'off'); if (on) audio.tap(); };
const rules = () => DIFFICULTY[fishing.mode], walkSide = x => (x > size.w / 2) === (CONTROLS.walkSide === 'right');
const view = { yaw: 0, tilt: 0, now: 0, nowTilt: 0 }, learnedAim = { casts: 0 }; let aiming = false;
// What a finger is for, decided the moment it lands. During an Angler fight: walking side reels, looking side leans.
const fightRole = x => !rules().twoThumb || walkSide(x) ? 'reel' : 'lean';
input.roleFor = (x, y) => {
  audio.unlock(); const used = fishing.press(); if (used === 'hook') return fightRole(x); if (used) return fishing.state === 'reel' ? fightRole(x) : 'used'; if (x < 0) return 'used';
  if (!rules().split) return input.finger('walk') ? 'look' : 'walk';
  const p = screen(player.pos.x, player.pos.y + .9, player.pos.z); if (fishing.state === 'idle' && !input.finger('walk') && !input.finger('aim') && Math.hypot(x - p.x, y - p.y) < 58) { aiming = true; goTo = null; return 'aim'; }
  const r = walkSide(x) ? 'walk' : 'look'; return input.finger(r) ? 'used' : r;
};
// The moment a fish is hooked or landed, fingers already down change jobs, so nobody has to lift and press again.
fishing.onHook = () => input.reassign(fightRole);
input.onDrag = () => { goTo = null; if (fishing.state === 'wait') fishing.cancel(); };
input.onLook = (dx, dy) => { const L = CONTROLS.look; view.yaw = clamp(view.yaw - dx * L.speed, -L.turn, L.turn); view.tilt = clamp(view.tilt + dy * L.speed * .6, -L.down, L.up); view.used = true; };
input.onAimEnd = (f, cancelled) => {
  aiming = false; const t = aim3.end(); player.setPose('idle'); if (fishing.state !== 'idle' || cancelled) return;
  if (t) { learnedAim.casts++; learned.tap = true; fishing.cast(t, true); buzz(20); } else if (!f.drag) input.onTap(f.x, f.y);
};
input.onTap = (x, y) => {
  const p = pick(x, y); if (fishing.twitch(p) || !p || (fishing.busy && fishing.state !== 'wait')) return;
  fx.mark(p.x, p.y + .12, p.z, 1.3, 2, .5);
  if (!tryCast(p)) { fishing.cancel(); goTo = { ...p, t: 0, stuck: 0 }; }
};
function tryCast(p, force) {
  if (!p.water) return false; const P = player.pos, d = Math.hypot(p.x - P.x, p.z - P.z); if (d > rules().castRange + (force ? 9 : 1)) return false;
  const c = findCast(P.x, P.z, p.x, p.z, rules().castRange) || (force && findCast(P.x, P.z, P.x + (p.x - P.x) / d * 7, P.z + (p.z - P.z) / d * 7, rules().castRange)); if (!c) return false; goTo = null; learned.tap = true; fishing.cast(c); return true;
}
function walk(dt) {
  let d = null; const stick = playing && !fishing.busy && !aiming ? input.stick('walk') : null;
  if (stick) { const c = Math.cos(view.now), s = Math.sin(view.now); d = { x: stick.x * c + stick.y * s, z: -stick.x * s + stick.y * c, power: stick.power }; } // up is always "away from the camera"
  if (aiming && fishing.state === 'idle') { const f = input.finger('aim'); if (!f) { aiming = false; aim3.end(); player.setPose('idle'); } else { aim3.update(player.pos, { x: f.x - f.ox, y: f.y - f.oy }, view.now, rules().aimRange); if (aim3.ready) { player.want = Math.atan2(aim3.dir.x, aim3.dir.z); player.draw = aim3.power; player.setPose('aim'); } else player.setPose('idle'); } player.move(null, dt); return; }
  if (!d && goTo && !fishing.busy) {
    const P = player.pos, dx = goTo.x - P.x, dz = goTo.z - P.z, l = Math.hypot(dx, dz); goTo.t += dt;
    if (tryCast(goTo)) return; if (l < .25 || goTo.t > 12) goTo = null; else d = { x: dx / l, z: dz / l, power: Math.min(1, .3 + l * .5) };
  }
  const free = player.move(d, dt); if (d) walked += dt;
  if (goTo) { goTo.stuck = free ? Math.max(0, goTo.stuck - dt) : goTo.stuck + dt; if (goTo.stuck > .35) { const g = goTo; goTo = null; if (g.water) tryCast(g, true); } }
}
player.onStep = side => {
  const P = player.pos, plat = platformAt(P.x, P.z), h = height(P.x, P.z), a = player.heading, x = P.x + Math.cos(a) * .15 * side, z = P.z - Math.sin(a) * .15 * side;
  const kind = plat ? 'wood' : h < .02 ? 'water' : 'sand'; audio.step(plat && !plat.wood ? 'stone' : kind);
  if (kind === 'water') { fx.ripple(x, z, 1.1, .8); for (let i = 0; i < 3; i++) fx.drop(x, .1, z, (Math.random() - .5) * 2, 1.5 + Math.random() * 1.5, (Math.random() - .5) * 2, .05, 0xffffff, .5); }
  else if (kind === 'sand' && P.z - shoreZ(P.x) < 13) { fx.mark(x, h + .035, z, .42, 1, 7, a); if (player.speed > 4) fx.puff(x, h, z); }
};

// ---- camera: a tilted diorama view that leans toward whatever matters
const look = new THREE.Vector3().copy(player.pos), eye = new THREE.Vector3(), wantL = new THREE.Vector3(), wantE = new THREE.Vector3(), v = new THREE.Vector3(); let snap = true, drift = 0;
function aim(dt) {
  const P = player.pos, tall = camera.aspect < .8, D = tall ? 1 : .86; let k = 2.6;
  if (!playing) { drift += dt; wantL.set(P.x + 1.1 + Math.sin(drift * .12) * .8, .5, P.z - 4.5); wantE.set(wantL.x + Math.sin(drift * .1) * 2.5, 11.5, wantL.z + 15.5); k = 1.2; }
  else if (fishing.state === 'show' || fishing.state === 'land') { wantL.set(P.x, P.y + (tall ? 1.25 : 1.9), P.z); wantE.set(P.x + .4, P.y + 4.1, P.z + (tall ? 7 : 6.6)); k = 4; }
  else {
    const f = Math.sin(player.heading), g = Math.cos(player.heading), s = clamp(player.speed / 5, 0, 1); wantL.set(P.x + f * 1.1 * s, P.y * .6 + .7, P.z - 2.9 + g * 1.3 * s); let zoom = 1;
    const out = aiming && aim3.target; if (fishing.state !== 'idle' && fishing.state !== 'sad' || out) { const e = out || fishing.end, d = Math.hypot(e.x - P.x, e.z - P.z), reel = fishing.state === 'reel'; const q = reel ? .4 : .42; wantL.x += (e.x - P.x) * q; wantL.z += (e.z - P.z) * q + (e.z < P.z ? 2 : 1); zoom = .84 + clamp(d / 12, 0, 1) * .2; k = 2.2; }
    wantE.set(wantL.x, wantL.y + 15.1 * D * zoom, wantL.z + 13.2 * D * zoom);
  }
  // turn and tilt around the point of interest
  const fight = fishing.state === 'reel', show = !playing || fishing.state === 'show' || fishing.state === 'land', L = CONTROLS.look; let yaw = view.yaw;
  if (!input.finger('look') && player.speed > 1) { const q = Math.exp(-L.ease * dt); view.yaw *= q; view.tilt *= q; }
  if (fight) yaw = clamp(view.yaw * .4 + clamp(Math.atan2(-(fishing.end.x - P.x), -(fishing.end.z - P.z)), -1, 1) * .42, -L.turn, L.turn);
  view.now = damp(view.now, show ? 0 : yaw, input.finger('look') ? 16 : fight ? 1.6 : 5, dt); view.nowTilt = damp(view.nowTilt, show ? 0 : view.tilt, input.finger('look') ? 16 : 4, dt);
  if (!show || Math.abs(view.now) > .002) {
    const c = Math.cos(view.now), s = Math.sin(view.now), turn = (v, ox, oz) => { const x = v.x - ox, z = v.z - oz; v.x = ox + x * c + z * s; v.z = oz - x * s + z * c; }, busy = fishing.state !== 'idle' && fishing.state !== 'sad' || aiming;
    const lx = wantL.x, lz = wantL.z; if (!busy) turn(wantL, P.x, P.z); wantE.x += wantL.x - lx; wantE.z += wantL.z - lz; turn(wantE, wantL.x, wantL.z);
    const h = Math.hypot(wantE.x - wantL.x, wantE.z - wantL.z), y = wantE.y - wantL.y, r = Math.hypot(h, y), a = Math.atan2(y, h) + view.nowTilt, m = r * Math.cos(a) / h; wantE.x = wantL.x + (wantE.x - wantL.x) * m; wantE.z = wantL.z + (wantE.z - wantL.z) * m; wantE.y = wantL.y + r * Math.sin(a);
    if (input.finger('look')) k = 14;
  }
  if (snap) { look.copy(wantL); eye.copy(wantE); snap = false; }
  look.x = damp(look.x, wantL.x, k, dt); look.y = damp(look.y, wantL.y, k, dt); look.z = damp(look.z, wantL.z, k, dt); eye.x = damp(eye.x, wantE.x, k, dt); eye.y = damp(eye.y, wantE.y, k, dt); eye.z = damp(eye.z, wantE.z, k, dt);
  camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld();
}
const screen = (x, y, z) => { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }; };

// ---- wordless hints: each shows until the player has done it, and comes back if they seem stuck
let still = 0;
function hints(dt) {
  const s = fishing.state, P = player.pos; still = playing && s === 'idle' && !input.stick('walk') && !goTo && !aiming ? still + dt : 0;
  if (!playing) return ui.hint(null);
  if (s === 'bite' && ui.ask) return ui.hint('tap', screen(fishing.target.x, .1, fishing.target.z));
  if (s === 'reel') return ui.hint(!rules().twoThumb && !input.reeling && (learned.holds < 6 || fishing.idle > 1.2) ? 'press' : null);
  if (aiming) return ui.hint(null);
  if (s === 'idle' && walked < .6 && still > .8) return ui.hint('drag');
  if (s === 'idle' && rules().split && learnedAim.casts < 2 && still > 1 && nearWater(P)) return ui.hint('pull', screen(P.x, P.y + .9, P.z));
  if (s === 'idle' && still > (learned.tap ? 14 : 1.2)) { const c = nearWater(P); if (c) return ui.hint('tap', screen(c.x, 0, c.z)); return ui.hint('drag'); }
  ui.hint(null);
}
const nearWater = P => { const f = shoal.nearest(P.x, P.z, 11); if (f && f.z < P.z + 2) { const c = findCast(P.x, P.z, f.x, f.z, 11); if (c) return c; } for (const a of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const c = findCast(P.x, P.z, P.x + Math.sin(a) * 6.5, P.z - Math.cos(a) * 6.5, 9); if (c) return c; } return null; };

// ---- picture quality follows the phone: resolution first, then shadows and grass
const LEVELS = [2, 1.7, 1.4, 1.15, .95, .8, .7]; const Q = { level: 0, avg: 16, t: 0, cool: 0, ceiling: 0, stat: 0 };
{ const d = Math.min(devicePixelRatio || 1, 2); while (LEVELS[Q.level] > d + .01 && Q.level < 4) Q.level++; Q.ceiling = Q.level; }
function quality() { renderer.setPixelRatio(Math.min(LEVELS[Q.level], devicePixelRatio || 1)); renderer.shadowMap.needsUpdate = true; world.setGrass([1, 1, .9, .75, .6, .45, .35][Q.level]); world.sun.castShadow = Q.level < 6; }
function watch(ms) {
  if (ms > 200) return; Q.avg += (ms - Q.avg) * .04; Q.t += ms; Q.cool -= ms; if (Q.cool > 0 || Q.t < 1500) return;
  if (Q.avg > 20.5 && Q.level < LEVELS.length - 1) { Q.level += Q.avg > 32 ? 2 : 1; Q.level = Math.min(Q.level, LEVELS.length - 1); Q.failed = Q.level; quality(); Q.cool = 1600; Q.avg = 17; Q.t = 0; }
  else if (Q.avg < 17.3 && Q.t > 25000 && Q.level > Math.max(Q.ceiling, (Q.failed ?? 0))) { Q.level--; quality(); Q.cool = 3000; Q.t = 0; }
}
function resize() { size.w = innerWidth; size.h = innerHeight; renderer.setSize(size.w, size.h, false); camera.aspect = size.w / size.h; camera.fov = camera.aspect < .8 ? clamp(60 - (camera.aspect - .42) * 32, 48, 62) : 42; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); quality(); resize();

// ---- the loop
let frame = 0;
const s0 = () => fishing.state === 'idle' && !aiming && player.speed < .3 && nearWater(player.pos);
// The rod leans toward the thumb as seen on screen, whichever way the angler is facing.
const leanSide = () => { const x = fishing.leanX || 0, y = fishing.leanY || 0, c = Math.cos(view.now), s = Math.sin(view.now), wx = x * c + y * s, wz = -x * s + y * c, h = player.heading; return -(wx * Math.cos(h) - wz * Math.sin(h)); };
function step(dt) {
  U.time.value += dt; walk(dt); player.notice(fishing, view.now, playing ? shoal.nearest(player.pos.x, player.pos.z, 9) : null); player.update(dt); U.player.value.copy(player.pos);
  const lean = fishing.state === 'reel' && rules().twoThumb ? input.stick('lean') : null; player.side = fishing.state === 'reel' && rules().twoThumb ? leanSide() : 0; fishing.update(dt, input.reeling && playing, lean, view.now); shoal.update(dt); critters.update(dt); fx.update(dt); world.update(player.pos); aim(dt);
  if (!playing) { const s = screen(player.pos.x, player.pos.y + 1, player.pos.z); $('#swap').style.transform = `translate(${clamp(s.x, 118, size.w - 118)}px, ${s.y}px)`; }
  const e = fishing.end; ui.place(screen(player.pos.x, player.pos.y + 1, player.pos.z), screen(e.x, e.y + .7, e.z)); ui.stick(input.finger('walk')?.drag ? input.finger('walk') : null); ui.pads(fishing.state === 'reel' && rules().twoThumb ? ui.reeling : null, CONTROLS.walkSide, fishing.landed || 0); ui.ring(playing && rules().split && s0() ? screen(player.pos.x, player.pos.y + .9, player.pos.z) : null); hints(dt);
  audio.update(U.time.value, Math.max(0, player.pos.z - shoreZ(player.pos.x)), smooth(8, 20, player.pos.z));
  if (input.reeling && fishing.state === 'reel' && !step.was) learned.holds++; step.was = input.reeling && fishing.state === 'reel';
}
function draw() { if (frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
let last = 0, running = true;
function loop(now) { if (!running) return; requestAnimationFrame(loop); const ms = now - last; last = now; if (ms > 0) { watch(ms); step(Math.min(.05, ms / 1000)); draw(); } }
document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); input.reset(); last = performance.now(); });
canvas.addEventListener('webglcontextlost', e => e.preventDefault());

world.stream(player.pos, true); step(.016); renderer.compile(scene, camera); draw(); document.body.classList.add('ready');
requestAnimationFrame(t => { last = t; loop(t); });
// A handle for testing from the console.
window.game = { view, aim: aim3, DIFFICULTY, find: findCast, surface, world, player, fishing, shoal, critters, input, ui, audio, renderer, camera, scene, Q, step, draw, begin, screen, pause: p => { running = !p; if (!p) { last = performance.now(); requestAnimationFrame(loop); } } };
