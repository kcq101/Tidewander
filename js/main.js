import * as THREE from 'three';
import { DIFFICULTY } from './config.js';
import { SHORE } from './data/biomes.js';
import { World } from './world.js';
import { Character } from './character.js';
import { Shoal } from './shoal.js';
import { Fishing } from './fishing.js';
import { Fx } from './fx.js';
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
const fishing = new Fishing({ scene, player, shoal, fx, audio, ui, camera, buzz });
player.pos.set(SHORE.start[0], surface(...SHORE.start), SHORE.start[1]);

// ---- remembered choices (catches are not saved until stage 2)
const store = { get: k => { try { return localStorage.getItem('tidewander.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('tidewander.' + k, v); } catch {} } };
function setMode(m, tell) { fishing.mode = m; ui.mode(m); store.set('mode', m); if (tell) ui.toast(m, m === 'easy' ? 'Easy' : 'Angler'); }
setMode(DIFFICULTY[store.get('mode')] ? store.get('mode') : 'easy');
if (store.get('sound') === 'off') { audio.on = false; document.body.classList.add('mute'); }

// ---- controls
let playing = false, goTo = null, walked = 0, learned = { tap: false, holds: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), size = { w: 1, h: 1 };
const pick = (x, y) => { ndc.set(x / size.w * 2 - 1, 1 - y / size.h * 2); ray.setFromCamera(ndc, camera); return hitGround(ray.ray); };
function begin(mode) { if (playing) return; setMode(mode); audio.unlock(); audio.tap(); playing = true; input.enabled = true; document.body.classList.add('playing'); }
$('#pickEasy').onclick = () => begin('easy'); $('#pickAngler').onclick = () => begin('angler');
$('#mode').onclick = () => { if (fishing.state === 'reel' || fishing.state === 'bite') return; setMode(fishing.mode === 'easy' ? 'angler' : 'easy', true); audio.tap(); };
$('#sound').onclick = () => { const on = audio.toggle(); document.body.classList.toggle('mute', !on); store.set('sound', on ? 'on' : 'off'); if (on) audio.tap(); };
input.onPress = () => { audio.unlock(); return fishing.press(); };
input.onDrag = () => { goTo = null; if (fishing.state === 'wait') fishing.cancel(); };
input.onTap = (x, y) => {
  const p = pick(x, y); if (fishing.twitch(p) || !p || (fishing.busy && fishing.state !== 'wait')) return;
  fx.mark(p.x, p.y + .12, p.z, 1.3, 2, .5);
  if (!tryCast(p)) { fishing.cancel(); goTo = { ...p, t: 0, stuck: 0 }; }
};
function tryCast(p, force) {
  if (!p.water) return false; const P = player.pos, d = Math.hypot(p.x - P.x, p.z - P.z); if (d > fishing.rod.range + (force ? 9 : 1)) return false;
  const c = findCast(P.x, P.z, p.x, p.z, fishing.rod.range) || (force && findCast(P.x, P.z, P.x + (p.x - P.x) / d * 7, P.z + (p.z - P.z) / d * 7, fishing.rod.range)); if (!c) return false; goTo = null; learned.tap = true; fishing.cast(c); return true;
}
function walk(dt) {
  let d = playing && !fishing.busy ? input.dir : null;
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
    if (fishing.state !== 'idle' && fishing.state !== 'sad') { const e = fishing.end, d = Math.hypot(e.x - P.x, e.z - P.z), reel = fishing.state === 'reel'; const q = reel ? .4 : .42; wantL.x += (e.x - P.x) * q; wantL.z += (e.z - P.z) * q + (e.z < P.z ? 2 : 1); zoom = .84 + clamp(d / 12, 0, 1) * .2; k = 2.2; }
    wantE.set(wantL.x, wantL.y + 15.1 * D * zoom, wantL.z + 13.2 * D * zoom);
  }
  if (snap) { look.copy(wantL); eye.copy(wantE); snap = false; }
  look.x = damp(look.x, wantL.x, k, dt); look.y = damp(look.y, wantL.y, k, dt); look.z = damp(look.z, wantL.z, k, dt); eye.x = damp(eye.x, wantE.x, k, dt); eye.y = damp(eye.y, wantE.y, k, dt); eye.z = damp(eye.z, wantE.z, k, dt);
  camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld();
}
const screen = (x, y, z) => { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }; };

// ---- wordless hints: each shows until the player has done it, and comes back if they seem stuck
let still = 0;
function hints(dt) {
  const s = fishing.state, P = player.pos; still = playing && s === 'idle' && !input.dir && !goTo ? still + dt : 0;
  if (!playing) return ui.hint(null);
  if (s === 'bite' && ui.ask) return ui.hint('tap', screen(fishing.target.x, .1, fishing.target.z));
  if (s === 'reel') { const g = ui.reeling, angler = fishing.mode === 'angler'; if (angler && g?.run && (g.hold || learned.holds < 6)) return ui.hint('lift'); if (!input.hold && !(angler && g?.run) && (learned.holds < 6 || fishing.idle > 1.2)) return ui.hint('press'); return ui.hint(null); }
  if (s === 'idle' && walked < .6 && still > .8) return ui.hint('drag');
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
function step(dt) {
  U.time.value += dt; walk(dt); player.update(dt); U.player.value.copy(player.pos);
  fishing.update(dt, input.hold && playing); shoal.update(dt); critters.update(dt); fx.update(dt); world.update(player.pos); aim(dt);
  const e = fishing.end; ui.place(screen(player.pos.x, player.pos.y + 1, player.pos.z), screen(e.x, e.y + .7, e.z)); ui.stick(input.stick); hints(dt);
  audio.update(U.time.value, Math.max(0, player.pos.z - shoreZ(player.pos.x)), smooth(8, 20, player.pos.z));
  if (input.hold && fishing.state === 'reel' && !step.was) learned.holds++; step.was = input.hold && fishing.state === 'reel';
}
function draw() { if (frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
let last = 0, running = true;
function loop(now) { if (!running) return; requestAnimationFrame(loop); const ms = now - last; last = now; if (ms > 0) { watch(ms); step(Math.min(.05, ms / 1000)); draw(); } }
document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); input.reset(); last = performance.now(); });
canvas.addEventListener('webglcontextlost', e => e.preventDefault());

world.stream(player.pos, true); step(.016); renderer.compile(scene, camera); draw(); document.body.classList.add('ready');
requestAnimationFrame(t => { last = t; loop(t); });
// A handle for testing from the console.
window.game = { find: findCast, surface, world, player, fishing, shoal, critters, input, ui, audio, renderer, camera, scene, Q, step, draw, begin, screen, pause: p => { running = !p; if (!p) { last = performance.now(); requestAnimationFrame(loop); } } };
