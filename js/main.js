import * as THREE from 'three';
import { DIFFICULTY, CONTROLS, MOVE, VIEW } from './config.js';
import { LOOKS } from './data/characters.js';
import { SHORE } from './data/biomes.js';
import './villageprops.js';
import './swampprops.js';
import './emberprops.js';
import { World } from './world.js';
import { Village } from './village.js';
import { grade } from './grade.js';
import { Character } from './character.js';
import { Shoal } from './shoal.js';
import { Fishing } from './fishing.js';
import { Fx } from './fx.js';
import { Aim } from './aim.js';
import { Critters } from './critters.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import { Ui, ICON } from './ui.js';
import { Start } from './start.js';
import { Save, settings as store } from './save.js';
import { Keeper, Shop } from './shop.js';
import { Tackle } from './tackle.js';
import { Book } from './book.js';
import { Sky } from './sky.js';
import { Boat } from './boat.js';
import { SeaLife } from './sealife.js';
import { Balloons } from './balloon.js';
import { Atlas } from './atlas.js';
import { landing } from './leap.js';
import { Wildlife } from './wildlife.js';
import { inland, lakeside, near as riverNear, stoneAt } from './river.js';
import { shore as lakeShore } from './lake.js';
import { Pictures } from './pictures.js';
import { Talk } from './talk.js';
import { Games } from './games.js';
import { Tavern } from './tavern.js';
import { Reed } from './reed.js';
import { Tale } from './tale.js';
import { Marsh } from './marsh.js';
import { Bellows } from './bellows.js';
import { Song } from './song.js';
import { lay } from './ember.js';
import { BADGES } from './icons.js';
import { U, clamp, damp, lerp, smooth, angleTo } from './util.js';
import { room, canStand, hitGround, findCast, route, surface, height, level, platformAt, shoreZ, ride } from './terrain.js';

const $ = s => document.querySelector(s), canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
grade(renderer); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 1, 1600);
const world = new World(scene), player = new Character(scene), fx = new Fx(scene), audio = new Audio(), ui = new Ui(audio), input = new Input(canvas);
const shoal = new Shoal(scene, fx), critters = new Critters(scene, fx, audio), sky = new Sky(scene, world, fx, shoal), boat = new Boat(scene, fx, audio), sea = new SeaLife(scene, { shoal, fx, audio, critters, sky });
shoal.keen = id => sky.keen(id); fx.level = level; const village = new Village(scene, world, sky), wildlife = new Wildlife(scene, fx, audio);
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const aim3 = new Aim(scene, shoal), fishing = new Fishing({ aim: aim3, scene, player, shoal, fx, audio, ui, camera, buzz });
player.pos.set(SHORE.start[0], surface(...SHORE.start), SHORE.start[1]); fishing.hot = (x, z) => sea.hot(x, z);

// ---- who is playing, and the choices they made
let save = new Save(1); fishing.use(save); ui.purse(save);
let playing = false;
function setMode(m, tell) { fishing.mode = m; ui.mode(m); if (playing && save.mode !== m) { save.mode = m; save.write(); } if (tell) ui.toast(m, m === 'easy' ? 'Easy' : 'Angler'); }
if (store.get('sound') === 'off') { audio.on = false; document.body.classList.add('mute'); }

// Who you play as: arrows either side of the character, no reading needed. They show while a new player
// gets ready, and when someone comes back, until they walk or fish.
let fresh = false;
if (LOOKS[store.get('look')] && store.get('met.angler')) player.wear(store.get('look')); store.set('met.angler', '1');
function swapLook(by) { const ids = Object.keys(LOOKS); player.wear(ids[(ids.indexOf(player.look) + by + ids.length) % ids.length]); player.perform('twirl'); store.set('look', player.look); if (playing) { save.look = player.look; if (save.badge) save.write(); } audio.unlock(); audio.tap(); }
$('#prevLook').onclick = () => swapLook(-1); $('#nextLook').onclick = () => swapLook(1);
function placeSwap() {
  if (playing && (player.speed > .5 || ready || goTo || boat.aboard || balloons.trip)) fresh = false;
  const on = playing ? fresh : start.root.dataset.step === 'mode', e = $('#swap'); e.classList.toggle('show', on); if (!on) return;
  const s = screen(player.pos.x, player.pos.y + 1, player.pos.z); e.style.transform = `translate(${clamp(s.x, 118, size.w - 118)}px, ${s.y}px)`;
}

// ---- controls
// ready: fishing mode. Off, a thumb only ever walks or looks; on, the feet stay put and a thumb casts.
let region = 'shore', wild = false, ready = false, goTo = null, walked = 0, learned = { tap: false, holds: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), size = { w: 1, h: 1 };
const pick = (x, y) => { ndc.set(x / size.w * 2 - 1, 1 - y / size.h * 2); ray.setFromCamera(ndc, camera); return hitGround(ray.ray); };
function play(who) {
  if (playing) return; fresh = !!who.look; save = who; fishing.use(save); boat.equip(save.gear('boat')); sky.t = save.time; tale.use(save); marsh.use(save); song.use(save); atlas.use(save); ui.purse(save); setMode(DIFFICULTY[save.mode] ? save.mode : 'easy'); player.setColor?.(BADGES[save.badge]?.color ?? null);
  if (save.look && !store.get('met.' + save.slot)) { save.look = 'angler'; if (save.badge) save.write(); } if (save.badge) store.set('met.' + save.slot, '1'); /* everyone meets the new angler once; the arrows still change who you are */
  if (save.look) player.wear?.(save.look); else if (player.look) { save.look = player.look; if (save.badge) save.write(); } // each player keeps their own character
  if (save.species) { learned = { tap: true, holds: 9 }; walked = 9; learnedAim.casts = 2; } else { learned = { tap: false, holds: 0 }; walked = 0; learnedAim.casts = 0; } // someone who has caught a fish needs no hints
  audio.unlock(); audio.tap(); playing = true; input.enabled = true; document.body.classList.add('playing'); try { navigator.storage?.persist?.(); } catch {}
}
function leave() { stopFishing(); talk.hide(); games.hide(); hall().leave(player); balloons.trip = null; save.time = sky.t; atlas.store(); roam('shore', true); boat.home(); input.reset(); input.enabled = playing = false; goTo = null; player.pos.set(SHORE.start[0], surface(...SHORE.start), SHORE.start[1]); view.yaw = view.tilt = 0; snap = true; document.body.classList.remove('playing'); start.show(); }

// ---- the journal and the shop. The angler stands still while one is open.
const keepers = { shore: new Keeper(scene), river: new Keeper(scene, 'river'), swamp: new Keeper(scene, 'swamp'), ember: new Keeper(scene, 'ember') }; let keeper = keepers.shore; // whoever is nearer
const pics = new Pictures(renderer, id => fishing.model(id), () => draw());
const closed = () => { input.enabled = playing; ui.purse(save); document.body.classList.remove('panel'); still = 0; };
const atlas = new Atlas({ audio, ui, player, boat, where: () => room.now ? { x: hall().door.out[0], z: hall().door.out[1] } : player.pos, onOpen: () => { if (free()) panel(atlas); }, onClose: () => closed() });
const book = new Book({ audio, ui, pics, atlas, onClose: closed, onSwitch: leave }), shop = new Shop({ audio, ui, pics, keeper, onClose: closed, onGear: () => { fishing.equip(); boat.equip(save.gear('boat')); }, onSold: () => fx.sparkle(keeper.at.x, keeper.at.y + 1.6, keeper.at.z + .6, 26, [0xdcb56a, 0xf6e6bd], 3.4) });
const tackle = new Tackle({ audio, pics, lure: () => fishing.wild ? 'fly' : 'bait', onGear: () => fishing.equip(), onClose: closed });
const start = new Start({ audio, onPlay: play }), free = () => playing && !balloons.trip && !book.open && !atlas.open && !shop.open && !tackle.open && !talk.open && !games.open && !tale.busy && !marsh.busy && !song.busy && !['reel', 'bite', 'land', 'show'].includes(fishing.state);
function panel(p) { fishing.cancel(); input.reset(); input.enabled = false; goTo = null; document.body.classList.add('panel'); p.show(save); }
// ---- the villages: conversations, games, the taverns' rooms and the three stories. story() is the one for where you are.
const hush = () => { stopFishing(); input.reset(); input.enabled = false; goTo = null; player.speed = 0; document.body.classList.add('panel'); }, calmed = () => { if (!talk.open && !games.open) closed(); };
const tavern = new Tavern(sky.scale), reed = new Reed(sky.scale), bellows = new Bellows(sky.scale), hall = () => ({ swamp: reed, ember: bellows })[region] || tavern, story = () => ({ swamp: marsh, ember: song })[region] || tale;
const talk = new Talk({ audio, pics, art: n => story().art(n), view: id => tale.view(id), icons: ICON, onOpen: hush, onClose: calmed });
const games = new Games({ audio, onOpen: hush, onClose: kind => { calmed(); story().after(kind); }, onEnd: (...a) => story().played(...a), onTurn: at => story().turned(at) });
const inside = () => fade(() => { fresh = false; $('#swap').classList.remove('show'); hall().enter(player); hall().hang(save.tale.views, id => tale.view(id)); view.yaw = view.tilt = 0; renderer.compile(hall().scene, camera); audio.step('wood'); });
const outside = then => fade(() => { hall().leave(player); const [x, z] = hall().door.out; player.pos.set(x, surface(x, z), z); player.want = player.heading = 0; view.yaw = 0; view.tilt = 0; then?.(); });
const parts = { scene, village, talk, games, audio, ui, sky, fx, player, boat, pics, book, fade, go: { in: inside, out: () => outside() }, onGear: () => fishing.equip() }, tale = new Tale({ ...parts, tavern }), marsh = new Marsh({ ...parts, tavern: reed, tale }), song = new Song({ ...parts, tavern: bellows, tale, screen: (...a) => screen(...a), onQuiet: on => { document.body.classList.toggle('panel', on); if (on) hush(); else closed(); } }); song.tone = sky.now?.tint ?? world.water.material.uniforms.uTint.value;
book.notes = () => { const here = story(), all = [[tale, save.hiked || !(save.waded || save.landed)], [marsh, save.waded], [song, save.landed]]; return here.notes() + all.filter(([s, been]) => s !== here && been).map(([s]) => s.notes()).join(''); }; book.where = atlas.where; fishing.snag = p => tale.snag(p); fishing.lamp = () => tale.lit; tale.use(save); marsh.use(save); song.use(save);
const folk = () => Object.values(room.now ? hall().people : region === 'swamp' ? marsh.people : region === 'ember' ? song.people : village.people);
// Walk up to someone, then talk.
function meet(p) { const P = player.pos; if (Math.hypot(P.x - p.x, P.z - p.z) < 2.7) return story().chat(p.id, p); if (boat.aboard) return; const to = p.stand ? { x: p.stand[0], z: p.stand[1] } : { x: p.x + Math.sin(p.home) * 1.7, z: p.z + Math.cos(p.home) * 1.7 }, way = route(P, to) || (room.now ? [to] : null); if (way) goTo = { ...way[0], way, t: 0, stuck: 0, tries: 9, meet: p }; }
const toShop = () => Math.hypot(player.pos.x - keeper.stand.x, player.pos.z - keeper.stand.z), begin = mode => { const s = new Save(1); s.mode = mode; play(s); };
let shopArmed = true;
// Walk there by itself, round the water and over the bridge.
function goShop() { if (!free()) return; if (room.now) return outside(); stopFishing(); if (toShop() < 1.6) return panel(shop); const way = boat.aboard ? null : route(player.pos, keeper.stand); if (!way) return goHome(); if (way) { shopArmed = true; goTo = { ...way[0], way, t: 0, stuck: 0, tries: 0 }; fx.mark(keeper.stand.x, surface(keeper.stand.x, keeper.stand.z) + .1, keeper.stand.z, 1.3, 2, .8); } }
function fade(then) { document.body.classList.add('fade'); input.reset(); input.enabled = false; setTimeout(() => { then(); snap = true; if (!room.now) world.stream(player.pos, true); document.body.classList.remove('fade'); input.enabled = playing; }, 450); }
// Out at sea, or on an island: a soft fade carries everyone home, boat and all.
function goHome() { stopFishing(); audio.page(); fade(() => { boat.home(region); const K = keeper.stand; player.pos.set(K.x - .8, surface(K.x - .8, K.z + .4), K.z + .4); shopArmed = true; }); }
// Crossing between the bay, the valley, the swamp and the island changes the keeper, the tackle, the light and the sounds.
// region: 'shore', 'river', 'swamp' or 'ember'. wild: the valley, for all that only happens there.
const balloons = new Balloons(scene, { audio, fade, onArrive: where => { roam(where, true); sky.wild = wild ? 1 : 0; sky.wet = region === 'swamp' ? 1 : 0; sky.warm = region === 'ember' ? 1 : 0; } });
const FLIGHTS = { shore: ['waves', 'The beach'], river: ['mountain', 'The mountains'], swamp: ['stilts', 'The swamp'], ember: ['grumble', 'The island'] };
function flights(b) { talk.start({ name: 'The balloon', icon: 'balloon' }, { text: 'The basket creaks. Where to?', wide: true, choices: [...Object.entries(FLIGHTS).filter(([k]) => k !== b.k).map(([k, [icon, name]]) => [icon, name, k === 'ember' && !save.landed ? { text: 'No rope is tied up there yet. Somebody has to sail over first. It is east of the boardwalk pier. Look for the smoke.', choices: [['boat', 'I\'ll sail there']] } : () => { talk.after = () => balloons.board(b, player, k); return null; }]), ['close', 'Stay here']] }); }
// Where a spot belongs. The path through the pines is still the shore; coming back out, the swamp holds on a little longer.
const regionAt = (x, z) => inland(x, z) > .5 ? 'river' : x > -44 && z > (region === 'swamp' ? 31 : 37) ? 'swamp' : z < -22 && x > (region === 'ember' ? 72 : 82) ? 'ember' : 'shore';
function roam(to, now) {
  if (to === region || !now && fishing.busy) return; region = audio.where = to; wild = to === 'river'; keeper = shop.keeper = keepers[to]; ui.keeper(to); if (!boat.aboard) boat.home(to); /* the island is reached by sailing */ sea.wild = to === 'river' || to === 'swamp';
  if (to === 'ember' && playing && !save.landed) { save.landed = true; if (save.badge) save.write(); ui.toast('grumble', 'A new island!'); audio.fanfare(2); }
  if (to === 'swamp' && playing && !save.waded) { save.waded = true; if (save.badge) save.write(); audio.fanfare(2); }
  if (wild && playing) { ui.toast('mountain', '!'); if (!save.hiked) { save.hiked = true; if (save.badge) save.write(); audio.fanfare(2); } }
}
let landAt = null, landT = 0;
function hop() { if (!free() || aiming || player.air) return; const it = story().near(player.pos, boat.aboard); stopFishing(); if (it) { goTo = null; landT = 0; return it.act(); } if (room.now) return; goTo = null; const up = !boat.aboard && balloons.near(player.pos); if (up) flights(up); else if (boat.aboard) { if (!landAt) return; boat.leave(player, landAt); audio.step('sand'); } else if (boat.near(player.pos)) { boat.board(player); audio.step('wood'); audio.splash(.3); const trip = { shore: 'sailed', river: 'rowed', swamp: 'waded', ember: 'landed' }[region]; if (!save[trip]) { save[trip] = true; if (save.badge) save.write(); } } landT = 0; }
// Swapping between walking and fishing.
function stopFishing() { ready = false; fishing.cancel(); if (aiming) { aiming = false; aim3.end(); player.setPose('idle'); } }
const canFish = () => free() && !room.now;
function swapMode() {
  if (!canFish() || player.air) return; goTo = null; audio.tap(); if (ready) return stopFishing();
  const w = waterNear(); if (!w) return ui.toast('easy', 'No water in reach'); ready = true; player.face(w.x, w.z);
  const to = Math.atan2(player.pos.x - w.x, player.pos.z - w.z); if (Math.abs(angleTo(view.yaw, to)) > .5) view.yaw = to; view.tilt = 0; // turn to the water, unless it is already in view
}
// Changing rod or lure on the spot. A line in the water comes in first; fishing mode stays as it was.
const canTackle = () => canFish() && !aiming, openTackle = () => { if (canTackle()) panel(tackle); };
input.through($('#tackleBtn'), openTackle); $('#tackleBtn').onclick = e => { if (!e.detail) openTackle(); }; canvas.addEventListener('pointerdown', () => tackle.hide());
addEventListener('keydown', e => { if (e.repeat || !playing) return; if (e.code === 'KeyT') tackle.open ? tackle.hide() : openTackle(); else if (e.code === 'Escape') tackle.hide(); });
// The closest castable water in any direction, starting with straight ahead.
function waterNear() {
  const P = player.pos, seen = nearWater(P); if (seen) return seen; const far = reach();
  for (const r of [4, 7, far]) for (let i = 0; i < 16; i++) { const a = view.yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3927, w = findCast(P.x, P.z, P.x + Math.sin(a) * r, P.z + Math.cos(a) * r, far); if (w) return w; }
  return null;
}
input.through($('#rod'), swapMode); $('#rod').onclick = e => { if (!e.detail) swapMode(); }; /* detail 0: pressed from a keyboard */ addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && playing) swapMode(); });
// Jump: to the next stone, up onto a dock, or just for fun. A press a moment too early waits for the landing.
let eager = 0;
const canJump = () => free() && !ready && !room.now && !boat.aboard && !aiming && !balloons.trip && ['idle', 'sad'].includes(fishing.state);
function jump(toward) {
  if (player.air) { eager = .25; return; } if (!canJump()) return; goTo = null; const stick = input.stick('walk'); let turn = typeof toward === 'number' ? toward : player.heading;
  if (stick && typeof toward !== 'number') { const y = steer(stick), c = Math.cos(y), s = Math.sin(y); turn = Math.atan2(stick.x * c + stick.y * s, -stick.x * s + stick.y * c); }
  player.leap(landing(player.pos, turn, stick ? 1.7 + 1.5 * clamp(player.speed / MOVE.speed, 0, 1) : 0)); audio.hush({ f: 420, to: 760, dur: .16, vol: .05, attack: .03 });
}
player.onLand = () => { const P = player.pos; player.onStep(1); if (!platformAt(P.x, P.z) && !stoneAt(P.x, P.z) && height(P.x, P.z) > level(P.x, P.z)) fx.puff(P.x, P.y, P.z); if (eager > 0) { eager = 0; jump(); } };
{ const b = $('#jump'), off = () => b.classList.remove('down'); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); jump(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, off); addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat && playing) jump(); }); document.body.classList.toggle('lefty', CONTROLS.walkSide === 'left'); }
$('#hop').onclick = hop; $('#sky').onclick = () => { if (!playing || sky.skip) return; sky.next(); audio.mallet(4, .14); audio.mallet(8, .14, .15); audio.mallet(11, .14, .3); }; $('#wish').onclick = () => { if (!free()) return; panel(book); book.page = save.wish; book.draw(); };
$('#bookBtn').onclick = () => { if (free()) panel(book); }; $('#shopBtn').onclick = () => { audio.tap(); goShop(); };
$('#keep').onclick = () => fishing.release(true); $('#letGo').onclick = () => fishing.release(false);
fishing.onRelease = () => ui.purse(save); fishing.onStow = () => ui.purse(save, true);
$('#mode').onclick = () => { if (fishing.state === 'reel' || fishing.state === 'bite') return; setMode(fishing.mode === 'easy' ? 'angler' : 'easy', true); audio.tap(); };
$('#sound').onclick = () => { const on = audio.toggle(); document.body.classList.toggle('mute', !on); store.set('sound', on ? 'on' : 'off'); if (on) audio.tap(); };
const rules = () => DIFFICULTY[fishing.mode], walkSide = x => (x > size.w / 2) === (CONTROLS.walkSide === 'right');
const view = { yaw: 0, tilt: 0, now: 0, rest: 0, pitch: VIEW.low.pitch }, learnedAim = { casts: 0 }; let aiming = false;
// What a finger is for, decided the moment it lands. During an Angler fight: walking side reels, looking side leans.
const fightRole = x => !rules().twoThumb || walkSide(x) ? 'reel' : 'lean';
input.roleFor = (x, y) => {
  audio.unlock(); const used = fishing.press(); if (used === 'hook') return fightRole(x); if (used) return fishing.state === 'reel' ? fightRole(x) : 'used'; if (x < 0) return 'used';
  if (ready) { // feet still: one thumb casts, the other looks
    if (!rules().split) return input.finger('look') ? 'used' : 'look';
    const p = screen(player.pos.x, player.pos.y + .9, player.pos.z);
    if ((walkSide(x) || Math.hypot(x - p.x, y - p.y) < 58) && !input.finger('aim') && !input.finger('line')) { if (fishing.state !== 'idle') return 'line'; aiming = true; return 'aim'; }
    return input.finger('look') ? 'used' : 'look';
  }
  if (!rules().split) return input.finger('walk') ? 'look' : 'walk';
  const r = walkSide(x) ? 'walk' : 'look'; return input.finger(r) ? 'used' : r;
};
// The moment a fish is hooked or landed, fingers already down change jobs, so nobody has to lift and press again.
fishing.onHook = () => input.reassign(fightRole);
input.onDrag = f => { goTo = null; if (f?.role === 'line' && fishing.state === 'wait') { fishing.cancel(); f.role = 'aim'; aiming = true; } };
input.onLook = (dx, dy) => { const L = CONTROLS.look, [lo, hi] = range(); view.yaw -= dx * L.speed; view.tilt = clamp(view.pitch + view.tilt + dy * L.speed * .7, lo, hi) - view.pitch; view.rest = L.rest; view.used = true; };
input.onAimEnd = (f, cancelled) => {
  aiming = false; const t = aim3.end(); player.setPose('idle'); if (fishing.state !== 'idle' || cancelled) return;
  if (t) { learnedAim.casts++; learned.tap = true; fishing.cast(t, true, aim3.soft); buzz(aim3.soft ? [15, 30, 15] : 20); } else if (!f.drag) input.onTap(f.x, f.y);
};
input.onTap = (x, y) => {
  if (player.air) return; if (ready) return castAt(x, y);
  for (const q of folk()) { const S = screen(q.root.position.x, q.root.position.y + 1.3, q.root.position.z); if (Math.hypot(x - S.x, y - S.y) < 52 && Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < 22) return meet(q); }
  if (room.now) { const p = pick(x, y); if (p) goTo = { x: p.x, z: p.z, t: 0, stuck: 0 }; return; }
  const p = pick(x, y), K = screen(keeper.at.x, keeper.at.y + 1.3, keeper.at.z); if (Math.hypot(x - K.x, y - K.y) < 56 && Math.hypot(player.pos.x - keeper.at.x, player.pos.z - keeper.at.z) < 25) return goShop(); const B = screen(boat.pos.x, boat.pos.y + .5, boat.pos.z); if (!boat.aboard && boat.near(player.pos) && Math.hypot(x - B.x, y - B.y) < 48) return hop(); if (!p) return;
  { const o = stoneAt(p.x, p.z), P = player.pos; if (o && canJump() && o !== stoneAt(P.x, P.z) && Math.hypot(o.x - P.x, o.z - P.z) < 3.9) return jump(Math.atan2(o.x - P.x, o.z - P.z)); } // tap a stone to jump to it
  fx.mark(p.x, p.y + .12, p.z, 1.3, 2, .5);
  if (p.water && !canStand(p.x, p.z, p.y)) return ui.nudge(); // deep water: casting needs the button
  goTo = { ...p, t: 0, stuck: 0 };
};
const reach = () => rules().castRange + fishing.rod.reach;
// Cast where a tap lands, or as far that way as the rod reaches.
function castAt(x, y) {
  const p = pick(x, y); if (fishing.twitch(p) || (fishing.busy && fishing.state !== 'wait') || p && !p.water) return;
  const P = player.pos, far = reach(), v = ray.ray.direction, dx = p ? p.x - P.x : v.x, dz = p ? p.z - P.z : v.z, l = Math.hypot(dx, dz) || 1, d = p ? Math.min(l, far) : far;
  const c = findCast(P.x, P.z, P.x + dx / l * d, P.z + dz / l * d, far); if (!c) return; fx.mark(c.x, level(c.x, c.z) + .12, c.z, 1.3, 2, .5); learned.tap = true; fishing.cast(c);
}
// The camera swings round behind the angler by itself, slowly, once they have settled on a new course.
// hold: how far it has swung since the thumb last changed direction. Steady thumb, steady course, however the view turns;
// as the thumb moves, "up" slides over to match the new view, so nothing ever jumps.
const follow = { t: 0, on: false, rate: 0, course: 0, hold: 0, thumb: 0 };
function steer(stick) {
  const a = Math.atan2(stick.x, -stick.y); if (Math.abs(follow.hold) < .02) follow.thumb = a;
  const d = angleTo(follow.thumb, a), past = Math.abs(d) - .1; if (past > 0) { follow.thumb += Math.sign(d) * past; follow.hold -= clamp(follow.hold, -past, past); }
  return view.now + follow.hold;
}
function trail(dt, moving) { // returns how far to turn the camera this frame
  const F = VIEW.follow, f = follow, off = angleTo(view.yaw, player.heading + Math.PI);
  if (Math.abs(angleTo(f.course, player.heading)) > .6) { f.course = player.heading; f.t = 0; f.on = false; } else f.course += angleTo(f.course, player.heading) * Math.min(1, dt * .8);
  if (view.rest > 0 || moving < 1) { f.t = 0; f.on = false; } else if (Math.abs(off) > F.slack) f.t += dt * Math.min(1, moving / 3); else if (!f.on) f.t = 0;
  if (f.t > F.after) f.on = true; if (f.on && Math.abs(off) < .05) { f.on = false; f.t = 0; }
  const side = Math.abs(off) > 2.5 && Math.abs(f.rate) > .05 ? Math.sign(f.rate) : Math.sign(off); // coming straight at the camera, it picks a side and keeps it
  f.rate = view.rest > 0 ? 0 : damp(f.rate, f.on ? side * Math.min(F.speed, Math.abs(off) * 1.1) : 0, F.ease, dt); return f.rate * dt;
}
function walk(dt) {
  let d = null; const stick = playing && !ready && !balloons.trip ? input.stick('walk') : null;
  if (stick) { const y = steer(stick), c = Math.cos(y), s = Math.sin(y); d = { x: stick.x * c + stick.y * s, z: -stick.x * s + stick.y * c, power: stick.power }; } else follow.hold = 0; // up is "away from the camera"
  if (aiming && fishing.state === 'idle') { const f = input.finger('aim'); if (!f) { aiming = false; aim3.end(); player.setPose('idle'); } else { aim3.update(player.pos, { x: f.x - f.ox, y: f.y - f.oy }, view.now, rules().aimRange + fishing.rod.reach); if (aim3.ready) { player.want = Math.atan2(aim3.dir.x, aim3.dir.z); player.draw = aim3.fly ? .15 + aim3.power * (.45 - .45 * Math.cos(aim3.phase * 6.283)) : aim3.power; player.setPose('aim'); } else player.setPose('idle'); } player.move(null, dt); return; }
  if (goTo?.meet && Math.hypot(player.pos.x - goTo.meet.x, player.pos.z - goTo.meet.z) < 2.3) { const p = goTo.meet; goTo = null; player.move(null, dt); return story().chat(p.id, p); }
  if (!d && goTo && !fishing.busy) {
    const P = player.pos, dx = goTo.x - P.x, dz = goTo.z - P.z, l = Math.hypot(dx, dz); goTo.t += dt;
    if (goTo.way) { // following a route: one point after another
      if (l < .45 || goTo.t > 40) { goTo.way.shift(); if (!goTo.way.length || goTo.t > 40) goTo = null; else Object.assign(goTo, { x: goTo.way[0].x, z: goTo.way[0].z, stuck: 0 }); } else d = { x: dx / l, z: dz / l, power: 1 };
    } else if (l < .25 || goTo.t > 12) goTo = null; else d = { x: dx / l, z: dz / l, power: Math.min(1, .3 + l * .5) };
  }
  eager -= dt; const free = boat.aboard ? boat.move(d, dt) : player.move(d, dt); if (boat.aboard) player.move(null, dt); if (d) walked += dt;
  if (goTo) { goTo.stuck = free ? Math.max(0, goTo.stuck - dt) : goTo.stuck + dt; if (goTo.stuck > .35) { const g = goTo; goTo = null; if (g.way && g.tries < 4) { const way = route(player.pos, keeper.stand); if (way) goTo = { ...way[0], way, t: g.t, stuck: 0, tries: g.tries + 1 }; } } }
}
player.onStep = side => {
  if (room.now) return audio.step('wood', player.speed / 5.4);
  const P = player.pos, plat = platformAt(P.x, P.z), h = height(P.x, P.z), a = player.heading, x = P.x + Math.cos(a) * .15 * side, z = P.z - Math.sin(a) * .15 * side;
  const l = level(P.x, P.z), kind = plat ? 'wood' : stoneAt(P.x, P.z) ? 'stone' : h < l + .02 ? 'water' : 'sand'; audio.step(plat && !plat.wood ? 'stone' : kind, player.speed / 5.4);
  if (kind === 'water') { fx.ripple(x, z, 1.1, .8); for (let i = 0; i < 3; i++) fx.drop(x, l + .1, z, (Math.random() - .5) * 2, 1.5 + Math.random() * 1.5, (Math.random() - .5) * 2, .05, 0xffffff, .5); }
  else if (kind === 'sand' && !wild && P.z - shoreZ(P.x) < 13 && (region !== 'ember' || h < .7)) { fx.mark(x, h + .035, z, .42, 1, 7, a); if (player.speed > 4) fx.puff(x, h, z); }
};

// ---- camera: low behind the angler while exploring, so the horizon shows, and high over the water to fish.
// It is kept as a point to look at, a direction, a steepness and a distance; each eases on its own, so a big turn swings round and never cuts through.
const cam = { x: 0, y: 0, z: 0, yaw: 0, pitch: .6, dist: 12, fov: 0, lift: 0 }, eye = new THREE.Vector3(); let snap = true, slide = 0, drift = 0, calm = 0, baseFov = 50;
const lining = () => fishing.state !== 'idle' && fishing.state !== 'sad' || aiming && !!aim3.target, range = () => lining() ? VIEW.fishRange : VIEW.range;
function aim(dt) {
  const P = player.pos, tall = camera.aspect < .8, D = tall ? 1 : .86, shown = fishing.state === 'show' || fishing.state === 'land', busy = lining(), held = !!input.finger('look');
  const moving = boat.aboard ? boat.speed : player.speed; calm = moving > .6 ? 0 : calm + dt; view.rest = held ? CONTROLS.look.rest : view.rest - dt;
  let x, y, z, yaw = view.yaw, pitch, dist, fov = 0, k = 2.6, turn = held ? 16 : 5;
  if (!playing) { drift += dt; x = P.x + .9 + Math.sin(drift * .12) * .6; y = P.y + 1.3; z = P.z - 1; yaw = .12 + Math.sin(drift * .1) * .1; pitch = .2; dist = tall ? 12.5 : 10; fov = VIEW.low.fov; k = 1.2; turn = 1.2; }
  else if (shop.open) { x = keeper.at.x + (tall ? -.7 : 3.4); y = keeper.at.y - (tall ? 2.1 : 0); z = keeper.at.z + (tall ? .6 : 0); yaw = 0; pitch = .6; dist = 9.9; k = turn = 4; }
  else if (talk.open && talk.body) { const q = talk.body, off = angleTo(0, Math.atan2(P.x - q.x, P.z - q.z)); yaw = off + .84; /* from the side, so nobody stands in front; indoors, whichever side is clearer, never through a wall */ if (room.now) { const X = lerp(q.x, P.x, .3), far = tall ? 6.4 : 5.6, fit = a => clamp(a, Math.max(-1, Math.asin(clamp((-5.7 - X) / far, -1, 0))), Math.min(1, Math.asin(clamp((5.7 - X) / far, 0, 1)))), a = fit(off + .8), b = fit(off - .8); yaw = Math.abs(a - off) > Math.abs(b - off) ? a : b; } x = lerp(q.x, P.x, .3); z = lerp(q.z, P.z, .3); y = q.root.position.y + (tall ? .55 : 1.2); if (!tall) { x += Math.cos(yaw) * 1.7; z -= Math.sin(yaw) * 1.7; } /* the card covers the right half */ pitch = .13; dist = tall ? 6.4 : 5.6; k = turn = 3.4; }
  else if (story().showing?.wait < 0) { ({ x, y, z, yaw, pitch, dist, k = 1.6, turn = 1.8 } = story().showing); }
  else if (room.now) { x = clamp(P.x, -3.9, 3.9) * (tall ? 1 : .6); y = 1.45; z = clamp(P.z, -2.2, 2) - .5; yaw = clamp(view.yaw = clamp(view.yaw, -.5, .5), -.5, .5); pitch = clamp(.32 + view.tilt, .12, .75); dist = tall ? 8.8 : 8; k = held ? 14 : 3.4; }
  else if (shown) { x = P.x; y = P.y + (tall ? 1.25 : 1.9); z = P.z; yaw = 0; pitch = tall ? .33 : .32; dist = tall ? clamp(2.9 + fishing.big(fishing.catch) * 1.5, 5.4, 7.4) : 6.6; /* close enough to see a smile, far enough for the whole fish */ k = turn = 4; }
  else {
    // behind the shoulder: the camera swings round to follow, unless a thumb turned it a moment ago
    if (!busy && !aiming) view.yaw += trail(dt, moving); else follow.rate = follow.t = 0;
    if (!held && moving > 1) view.tilt *= Math.exp(-CONTROLS.look.ease * dt); yaw = view.yaw;
    const fish = !busy && calm > .7 && shoal.nearest(P.x, P.z, 9.5), L = VIEW.low, S = VIEW.steep, [lo, hi] = range(); view.pitch = busy || aiming ? S.pitch : ready ? VIEW.ready : fish ? VIEW.read : L.pitch;
    pitch = clamp(view.pitch + view.tilt, lo, hi); const t = smooth(L.pitch, S.pitch, pitch), fx = -Math.sin(yaw), fz = -Math.cos(yaw), v = clamp(moving / 5, 0, 1); let ahead = lerp(L.ahead, S.ahead, t), side = [0, 0], zoom = boat.aboard ? 1.15 + boat.speed * .016 : 1;
    if (busy) { // look between the angler and the line
      const e = aiming ? aim3.target : fishing.end, dx = e.x - P.x, dz = e.z - P.z, q = fishing.state === 'reel' ? .4 : fishing.wild ? .58 : .42; side = [dx * q, dz * q]; ahead -= dx * fx + dz * fz > 0 ? 2 : 1; zoom = .84 + clamp(Math.hypot(dx, dz) / 12, 0, 1) * .2; k = 2.2;
      if (fishing.state === 'reel') { yaw += clamp(angleTo(yaw, Math.atan2(-dx, -dz)), -1, 1) * .42; turn = 1.6; }
    } else side = [Math.sin(player.heading) * v * t * 1.2, Math.cos(player.heading) * v * t * 1.2];
    x = P.x + fx * ahead + side[0]; y = (player.floor ?? P.y) + lerp(L.up, S.up, t); z = P.z + fz * ahead + side[1]; dist = lerp(L.dist, S.dist, t) * zoom * D; fov = lerp(L.fov, S.fov, t); if (moving > 1 && !busy) k = 5; if (held) k = 14;
  }
  if (snap) { Object.assign(cam, { x, y, z, yaw, pitch, dist, fov, lift: 0 }); follow.hold = 0; snap = false; }
  for (const [n, v] of [['x', x], ['y', y], ['z', z]]) cam[n] = damp(cam[n], v, k, dt); const slow = held ? 14 : Math.min(k, 2.6); cam.pitch = damp(cam.pitch, pitch, slow, dt); cam.dist = damp(cam.dist, dist, slow, dt); cam.fov = damp(cam.fov, fov, slow, dt); { const by = angleTo(cam.yaw, yaw) * (1 - Math.exp(-turn * dt)); cam.yaw += by; if (view.rest < 0) follow.hold -= by; } view.now = cam.yaw;
  // never under a dune or inside a bank: rise until the ground is out of the way
  const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); let need = cam.pitch; for (let i = 2; i <= 6; i++) { const r = cam.dist * i / 6, gx = cam.x + s * r, gz = cam.z + c * r; need = Math.max(need, Math.atan2(Math.max(surface(gx, gz), level(gx, gz)) + .7 - cam.y, r)); }
  const lift = Math.min(1.1, need - cam.pitch); cam.lift = damp(cam.lift, lift, lift > cam.lift ? 9 : 1.5, dt); const a = cam.pitch + cam.lift, h = Math.cos(a) * cam.dist; eye.set(cam.x + s * h, cam.y + Math.sin(a) * cam.dist, cam.z + c * h);
  U.thin.value.set(cam.dist * .35, cam.dist * .7); if (Math.abs(camera.fov - baseFov - cam.fov) > .01) { camera.fov = baseFov + cam.fov; camera.updateProjectionMatrix(); sky.scale.value = size.h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); }
  // the tackle tray covers part of the screen: slide the picture over, so the rod being changed stays in sight
  const by = tackle.open ? 1 : 0; if (Math.abs(slide - by) > .001) { slide = Math.abs(slide - by) < .004 ? by : damp(slide, by, 9, dt); } if (slide) camera.setViewOffset(size.w, size.h, tall ? 0 : size.w * .2 * slide, tall ? size.h * .24 * slide : 0, size.w, size.h); else if (camera.view?.enabled) camera.clearViewOffset();
  camera.position.copy(eye); camera.lookAt(cam.x, cam.y, cam.z); camera.updateMatrixWorld();
}
const v = new THREE.Vector3(), screen = (x, y, z) => { v.set(x, y, z).project(camera); if (v.z > 1) return { x: -999, y: -999 }; /* behind the camera */ return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h }; };

// ---- wordless hints: each shows until the player has done it, and comes back if they seem stuck
let still = 0;
function hints(dt) {
  const s = fishing.state, P = player.pos; still = playing && s === 'idle' && !input.stick('walk') && !goTo && !aiming && boat.speed < .5 ? still + dt : 0;
  if (!playing || shop.open || tackle.open || talk.open || games.open || room.now) return ui.hint(null);
  if (s === 'idle' && still > 1.5 && !save.sold && save.basket.length > 2) return ui.hint('tap', ui.center('#shopBtn'));
  if (s === 'bite' && ui.ask) return ui.hint('tap', screen(fishing.target.x, level(fishing.target.x, fishing.target.z) + .1, fishing.target.z));
  if (s === 'reel') return ui.hint(!rules().twoThumb && !input.reeling && (learned.holds < 6 || fishing.idle > 1.2) ? 'press' : null);
  if (aiming) return ui.hint(null);
  if (s === 'idle' && !ready && walked < .6 && still > .8) return ui.hint('drag');
  if (s === 'idle' && !ready) return ui.hint(!learned.tap && still > 1.2 && nearWater(P) ? 'tap' : null, ui.center('#rod'));
  if (s === 'idle' && rules().split && learnedAim.casts < 2 && still > 1 && nearWater(P)) return ui.hint('pull', screen(P.x, P.y + .9, P.z));
  if (s === 'idle' && still > (learned.tap ? 14 : 1.2)) { const c = nearWater(P); if (c) return ui.hint('tap', screen(c.x, level(c.x, c.z), c.z)); return ui.hint('drag'); }
  ui.hint(null);
}
const nearWater = P => { const s = Math.sin(view.now), c = Math.cos(view.now), f = shoal.nearest(P.x, P.z, 11); if (f && (f.x - P.x) * -s + (f.z - P.z) * -c > -2) { const w = findCast(P.x, P.z, f.x, f.z, 11); if (w) return w; } for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const a = o - view.now, w = findCast(P.x, P.z, P.x + Math.sin(a) * 6.5, P.z - Math.cos(a) * 6.5, 9); if (w) return w; } return null; };

// ---- picture quality follows the phone: resolution first, then shadows and grass
const LEVELS = [2, 1.7, 1.4, 1.15, .95, .8, .7]; const Q = { level: 0, avg: 16, t: 0, cool: 0, ceiling: 0, stat: 0 };
{ const d = Math.min(devicePixelRatio || 1, 2); while (LEVELS[Q.level] > d + .01 && Q.level < 4) Q.level++; Q.ceiling = Q.level; }
function quality() { renderer.setPixelRatio(Math.min(LEVELS[Q.level], devicePixelRatio || 1)); renderer.shadowMap.needsUpdate = true; sky.scale.value = innerHeight * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); world.setGrass([1, 1, .9, .75, .6, .45, .35][Q.level]); world.sun.castShadow = Q.level < 6; world.horizon.setTrees(Q.level < 6); }
function watch(ms) {
  if (ms > 200) return; Q.avg += (ms - Q.avg) * .04; Q.t += ms; Q.cool -= ms; if (Q.cool > 0 || Q.t < 1500) return;
  if (Q.avg > 20.5 && Q.level < LEVELS.length - 1) { Q.level += Q.avg > 32 ? 2 : 1; Q.level = Math.min(Q.level, LEVELS.length - 1); Q.failed = Q.level; quality(); Q.cool = 1600; Q.avg = 17; Q.t = 0; }
  else if (Q.avg < 17.3 && Q.t > 25000 && Q.level > Math.max(Q.ceiling, (Q.failed ?? 0))) { Q.level--; quality(); Q.cool = 3000; Q.t = 0; }
}
function resize() { size.w = innerWidth; size.h = innerHeight; renderer.setSize(size.w, size.h, false); camera.aspect = size.w / size.h; baseFov = camera.aspect < .8 ? clamp(60 - (camera.aspect - .42) * 32, 48, 62) : 42; camera.fov = baseFov + cam.fov; camera.updateProjectionMatrix(); sky.scale.value = size.h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); }
addEventListener('resize', resize); quality(); resize();

// ---- the loop
let frame = 0;
const s0 = () => ready && !room.now && fishing.state === 'idle' && !aiming && player.speed < .3 && nearWater(player.pos);
// The rod leans toward the thumb as seen on screen, whichever way the angler is facing.
const leanSide = () => { const x = fishing.leanX || 0, y = fishing.leanY || 0, c = Math.cos(view.now), s = Math.sin(view.now), wx = x * c + y * s, wz = -x * s + y * c, h = player.heading; return -(wx * Math.cos(h) - wz * Math.sin(h)); };
// Indoors only the room moves; outside waits, except for the hour.
function stepInside(dt) {
  U.time.value += dt; walk(dt); player.sail = 0; player.stowed = true; player.notice(fishing, view.now, null); player.update(dt); U.player.value.copy(player.pos); hall().update(dt, player.pos); sky.update(dt); save.time = sky.t; story().update(dt); games.update(dt); aim(dt);
  if ((landT -= dt) < 0) { landT = .2; ui.hop(free() ? story().near(player.pos)?.kind : null); } ui.stick(input.finger('walk')?.drag ? input.finger('walk') : null); ui.ring(null); ui.point(null); ui.sky(sky.phase, sky.rain > .4); hints(dt); audio.night = 0; audio.rain = sky.rain * .3; audio.update(U.time.value, 40, 0, { near: 0, fast: 0 }, region === 'swamp');
}
function step(dt) {
  if (playing) atlas.update(dt, !!balloons.trip || fishing.busy); if (room.now) { ui.jump(false); ui.rod(false, false); ui.tackle(false); return stepInside(dt); } tale.update(dt); marsh.update(dt); song.update(dt); games.update(dt);
  U.time.value += dt; walk(dt); boat.update(dt, player); balloons.update(dt); if (!balloons.trip) roam(regionAt(player.pos.x, player.pos.z)); if (!fishing.busy) fishing.roam(wild && !lakeside(player.pos.x, player.pos.z)); /* flies for the river, bait for still water */ sky.wild = damp(sky.wild, wild ? 1 : 0, .8, dt); sky.wet = damp(sky.wet, region === 'swamp' ? 1 : 0, .8, dt); sky.warm = damp(sky.warm, region === 'ember' ? 1 : 0, .8, dt); U.fade.value = damp(U.fade.value, !playing || shop.open || story().showing || balloons.trip || ['show', 'land'].includes(fishing.state) ? 0 : 1, 6, dt); if ((landT -= dt) < 0) { landT = .25; landAt = boat.aboard && free() ? boat.landing() : null; const it = playing && free() && !aiming && ['idle', 'wait'].includes(fishing.state) ? story().near(player.pos, boat.aboard) : null; ui.hop(it ? it.kind : !playing || !free() || aiming || fishing.state !== 'idle' ? null : boat.aboard ? (landAt && boat.speed < 7 ? 'out' : null) : boat.near(player.pos) ? 'in' : balloons.near(player.pos) ? 'fly' : null); } const near = toShop(); if (near > 3.4) shopArmed = true; else if (near < 1.3 && shopArmed && free() && fishing.state === 'idle') { shopArmed = false; player.face(keeper.at.x, keeper.at.z); player.speed = 0; panel(shop); } keeper.update(U.time.value, dt, player.pos); player.sail = boat.aboard ? boat.speed : 0; player.stowed = talk.open; player.helm = boat.spec.id === 'cruiser'; player.notice(fishing, view.now, playing ? shoal.nearest(player.pos.x, player.pos.z, 9) : null); player.update(dt); U.player.value.copy(player.pos);
  const lean = fishing.state === 'reel' && rules().twoThumb ? input.stick('lean') : null; player.side = fishing.state === 'reel' && rules().twoThumb ? leanSide() : 0; fishing.update(dt, input.reeling && playing, lean, view.now); shoal.update(dt); critters.update(dt); village.update(dt, player.pos); sky.update(dt); sea.update(dt, player.pos, boat.aboard, boat.spec.finder, playing); wildlife.update(dt, wild || sky.wild > .05, sky.night, sea.now?.hatch ? sea.now : null, sky.scale.value); audio.night = sky.night; audio.rain = sky.rain; fx.update(dt); world.update(player.pos, view.now); aim(dt);
  placeSwap(); ui.jump(canJump()); ui.rod(canFish(), ready, boat.aboard); ui.tackle(canTackle(), fishing.wild ? 'fly' : 'bait', fishing.bait, pics);
  const e = fishing.end; ui.place(screen(player.pos.x, player.pos.y + 1, player.pos.z), screen(e.x, e.y + .7, e.z)); ui.stick(input.finger('walk')?.drag ? input.finger('walk') : null); ui.pads(fishing.state === 'reel' && rules().twoThumb ? ui.reeling : null, CONTROLS.walkSide, fishing.landed || 0); ui.ring(playing && rules().split && s0() ? screen(player.pos.x, player.pos.y + .9, player.pos.z) : null); hints(dt);
  ui.sky(sky.phase, sky.rain > .4); if (playing) save.time = sky.t; { const n = playing && !shop.open && ['idle', 'wait', 'cast'].includes(fishing.state) ? sea.now : null, far = n && Math.hypot(n.x - player.pos.x, n.z - player.pos.z); let at = null; if (n && far > 9) { const c = Math.cos(view.now), q = Math.sin(view.now), dx = n.x - player.pos.x, dz = n.z - player.pos.z; at = { x: size.w / 2 + (dx * c - dz * q) * 32, y: size.h / 2 + (dx * q + dz * c) * 32 }; } ui.point(at, size.w, size.h, n?.hatch ? 'fly' : 'gulls'); if (n && !n.told) { n.told = true; ui.toast(n.hatch ? 'fly' : 'gulls', '!'); } }
  const ashore = region === 'ember' ? lay(player.pos.x, player.pos.z).e : player.pos.z - shoreZ(player.pos.x); audio.update(U.time.value, Math.max(0, ashore), region === 'ember' ? smooth(5, 14, ashore) : smooth(8, 20, player.pos.z), wild ? river() : region === 'swamp' ? { near: .12, fast: 0 } : null, region === 'swamp');
  if (input.reeling && fishing.state === 'reel' && !step.was) learned.holds++; step.was = input.reeling && fishing.state === 'reel';
}
// How near and how rough the water is, for the ears.
function river() { if (lakeside(player.pos.x, player.pos.z)) return { near: .2 + .4 * smooth(14, 0, lakeShore(player.pos.x, player.pos.z).e), fast: 0 }; const r = riverNear(player.pos.x, player.pos.z), falls = smooth(32, 6, Math.hypot(player.pos.x + 92, player.pos.z + 109)); return { near: Math.max(falls, .25 + .75 * smooth(14, 1, r.d - r.w)), fast: Math.max(falls, smooth(.6, 2.2, r.v + r.slope * 4)) }; }
function draw() { if (frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(hall().on ? hall().scene : scene, camera); }
let last = 0, running = true;
function loop(now) { if (!running) return; requestAnimationFrame(loop); const ms = now - last; last = now; if (ms > 0 && !book.open && !atlas.open) { watch(ms); step(Math.min(.05, ms / 1000)); draw(); } }
document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); if (document.hidden && playing && atlas.dirty) atlas.store(); input.reset(); last = performance.now(); });
canvas.addEventListener('webglcontextlost', e => e.preventDefault());

await Promise.race([player.ready, new Promise(r => setTimeout(r, 9000))]); world.stream(player.pos, true); step(.016); renderer.compile(scene, camera); draw(); document.body.classList.add('ready');
requestAnimationFrame(t => { last = t; loop(t); });
// A handle for testing from the console.
window.game = { marsh, reed, song, bellows, get region() { return region; }, tackle, swapMode, get ready() { return ready; }, jump, landing, atlas, route, canStand, tale, tavern, talk, games, inside, outside, meet, view, keepers, village, balloons, wildlife, roam, get wild() { return wild; }, sky, boat, sea, hop, goHome, get landAt() { return landAt; }, get save() { return save; }, play, leave, book, shop, get keeper() { return keeper; }, goShop, get goTo() { return goTo; }, view, aim: aim3, DIFFICULTY, find: findCast, surface, world, player, fishing, shoal, critters, input, ui, audio, renderer, camera, scene, Q, step, draw, begin, screen, pause: p => { running = !p; if (!p) { last = performance.now(); requestAnimationFrame(loop); } } };
