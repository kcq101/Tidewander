// The fishing loop: cast, wait, nibble, hook, reel, reveal. Losing a fish costs nothing.
import * as THREE from 'three';
import { DIFFICULTY } from './config.js';
import { thrill } from './face.js';
import { FISH, medal } from './data/fish.js';
import { SHORE } from './data/biomes.js';
import { bobberGeometry, flyGeometry, dressRod } from './gearmodels.js';
import { makeFish, fishLength } from './fishmodel.js';
import { depth, level } from './terrain.js';
import { waters as river, flowAt } from './river.js';
import { LAKE } from './data/lake.js';
import { SWAMP } from './data/swamp.js';
import { EMBER } from './data/ember.js';
import { Fly } from './fly.js';
import { MOVES, BEAT, nextMove, stamina, airborne } from './fight.js';
import { rand, lerp, pickWeighted, clamp, damp, angleTo, smooth } from './util.js';

const PTS = 18, V = () => new THREE.Vector3();
export class Fishing {
  constructor(g) { // g: { scene, player, shoal, fx, audio, ui, camera, buzz }
    Object.assign(this, g); this.state = 'idle'; this.mode = 'easy'; this.t = 0; this.tension = 0; this.casts = 0; this.fly = new Fly(this); this.wild = false;
    this.bobber = new THREE.Mesh(bobberGeometry('classic'), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x332211 })); this.bobber.visible = false; this.scene.add(this.bobber);
    this.lineGeo = new THREE.BufferGeometry(); this.lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PTS * 6), 3)); const ix = []; for (let i = 0; i < PTS - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); this.lineGeo.setIndex(ix);
    this.line = new THREE.Mesh(this.lineGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .9 })); this.line.frustumCulled = false; this.line.renderOrder = 5; this.line.visible = false; this.scene.add(this.line);
    this.tip = V(); this.end = V(); this.a = V(); this.side3 = V(); this.b2 = V(); this.c = V(); this.models = {}; this.toss = null; this.sag = 1;
    this.rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, uniforms: { t: { value: 0 }, k: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float t, k; uniform vec3 c; varying vec2 u; void main(){ float r = length(u), a = atan(u.y, u.x); float s = .5 + .25 * sin(a * 7. + t * .3) + .25 * sin(a * 11. - t * .22); float g = pow(max(0., 1. - r), 1.6); gl_FragColor = vec4(mix(c, vec3(1., .97, .88), smoothstep(.6, 0., r)), k * g * (.62 + .3 * s)); }' })); this.rays.visible = false; this.rays.renderOrder = 6; this.scene.add(this.rays);
  }
  // Who is fishing, and with what.
  use(save) { this.save = save; this.luck = 0; this.equip(); }
  equip() { const s = this.save; this.rod = s.gear('rod'); this.bait = s.gear(this.wild ? 'fly' : 'bait'); this.bobber.geometry = this.wild ? flyGeometry(this.bait.id) : bobberGeometry(s.gear('bobber').id); if (this.aim) this.aim.fly = this.wild ? this.fly : null; dressRod(this.player, this.rod); }
  // wild: up in the river valley, where the line carries a fly instead of a bobber.
  roam(wild) { if (wild === this.wild) return; this.wild = wild; if (this.save) this.equip(); }
  get caught() { return this.save.fish; }
  get rules() { return DIFFICULTY[this.mode]; }
  get busy() { return this.state !== 'idle'; }
  set(s) { this.state = s; this.t = 0; }

  // soft: a fly let go on the beat
  cast(p, aimed = false, soft = false) {
    this.cancel(); this.set('cast'); this.casts++; this.target = p; p.y = level(p.x, p.z); this.soft = soft; this.aimed = aimed; this.player.face(p.x, p.z); this.player.setPose('cast'); this.audio.cast(); this.thrown = false; this.line.visible = true;
  }
  cancel() {
    this.splashdown();
    if (this.visitor) { this.visitor.mode = 'roam'; this.visitor.y = undefined; this.visitor.deep = 0; this.visitor = null; }
    this.bobber.visible = this.line.visible = false; this.player.bend = 0; this.tension = 0; if (this.state !== 'idle') { this.set('idle'); this.player.setPose('idle'); } this.ui.bite(false); this.ui.gauge(null);
  }
  // A press anywhere. Returns true when it was used up.
  press() {
    if (this.state === 'bite') { this.hook(); return 'hook'; }
    if (this.state === 'reel' || this.state === 'land' || this.state === 'cast') return true;
    if (this.state === 'show') { if (this.t > 1.5) this.release(true); return true; }
    return false;
  }
  // A tap while the line is out: wiggle the bobber, or say no so the tap recasts.
  twitch(p) {
    if (this.state !== 'wait') return false;
    const near = p && Math.hypot(p.x - this.bobber.position.x, p.z - this.bobber.position.z) < 3; if (!near && !this.visitor && this.t > .5) return false;
    this.wiggle = 1; this.fx.ripple(this.bobber.position.x, this.bobber.position.z, 1.5); this.audio.nibble(0); this.lure = Math.max(0, this.lure - 1); if (this.wild && !this.visitor) { const f = this.fly.skate(this.target); if (f) this.rise(f); } return true;
  }
  guest(dist, called) { // nobody around? someone swims in from the blue. called: one that likes the bait, if any live here
    const b = this.bobber.position, w = (this.wild ? river : b.x < -44 ? LAKE.waters : b.z > 40 ? SWAMP.waters : b.x > 78 ? EMBER.waters : SHORE.waters).reduce((m, q) => { const d = Math.hypot(q.at[0] - b.x, q.at[1] - b.z) - q.r; return d < m[0] ? [d, q] : m; }, [1e9])[1], at = this.shoal.spot(w, [b.x, b.z], dist) || [b.x, b.z];
    const B = this.bait, likes = Object.keys(w.fish).filter(id => B.likes.includes(id)); if (called && !likes.length && !B.big && !B.rare) return null;
    const id = pickWeighted(Object.fromEntries(Object.entries(w.fish).filter(([id]) => !called || !likes.length || likes.includes(id)).map(([id, n]) => [id, n * (likes.includes(id) ? 3 : 1) * (B.rare ? [0, .25, 1, 3, 5][FISH[id].rarity] : 1) * (this.shoal.keen?.(id) ?? 1)]))), f = this.shoal.add(w, at, 1, id, B.big); if (f) f.guest = true; return f;
  }
  invite(f) { this.visitor = f; f.mode = 'come'; f.show = 1; f.wait = 0; this.visitT = 0; this.nibbles = 1 + Math.floor(rand(3)); this.nibbleT = rand(.5, .9) * this.bait.wait; this.near = false; }
  // A river fish comes up for the fly: no nibbling, one gulp.
  rise(f) { this.invite(f); this.nibbles = 0; this.nibbleT = .12; f.fright = 0; }
  hook() {
    const f = this.visitor, P = this.player.pos; this.set('reel'); this.ui.bite(false); this.audio.hook(); this.buzz(40); this.player.setPose('reel'); f.mode = 'hooked'; f.y = .1;
    this.dist = Math.hypot(f.x - P.x, f.z - P.z); this.start = this.dist; this.ang = this.base = Math.atan2(f.x - P.x, f.z - P.z); this.tension = .3; this.over = 0; this.run = false; this.strength = 1; this.match = 0; this.home = this.ang; this.held = false; this.onHook?.(); this.phaseT = rand(...f.sp.fight.rest) * .8; this.clickT = 0; this.runs = 0; this.idle = 0; this.move = this.queued = null; this.moveT = this.leap = 0; this.surged = false; this.wound = 0; this.circle = null; this.circles = 1 + Math.floor(rand(2));
    // Where the water gets too thin to swim. Reel time is set by the fish, not by how far you cast.
    for (this.shore = this.dist; this.shore > 1.9 && depth(P.x + Math.sin(this.ang) * this.shore, P.z + Math.cos(this.ang) * this.shore) > .24;) this.shore -= .1;
    this.pace = Math.max(.6, this.start - this.shore) / 4.2; this.fx.splash(f.x, f.z, .8);
  }
  reel(dt, hold, lean, yaw) {
    const f = this.visitor, F = f.sp.fight, R = this.rules, P = this.player.pos, big = clamp((f.inches - f.sp.size[0]) / (f.sp.size[1] - f.sp.size[0]), 0, 1);
    this.player.reeling = hold; this.idle = hold ? 0 : this.idle + dt;
    if (F.temper === 'late' && !this.surged && !this.run && !this.circle && this.dist < this.shore + this.pace * 1.5) { this.surged = true; this.phaseT = 0; } // it sees you, and finds one more run
    if ((this.phaseT -= dt) < 0) {
      this.run = (!this.run || !!this.queued) && this.dist > this.shore + this.pace * .6 && this.strength > .06; const tired = R.twoThumb ? .55 + .45 * this.strength : Math.max(.45, 1 - this.runs * .16);
      if (this.run) { this.move = this.queued || nextMove(F, this.runs + 1); this.queued = this.move === 'charge' ? 'run' : null; this.moveT = 0; this.beat = false; this.airs = 0; } else this.move = this.queued = null;
      this.phaseT = this.run ? rand(...F.run) * MOVES[this.move].time * stamina(F, this.runs + 1) * tired * (R.canLose ? 1 : .75) : rand(...F.rest);
      if (this.run) { this.runs++; this.audio.run(); this.fx.splash(f.x, f.z, .6 + big * .5); this.buzz([20, 30, 20]); this.side = Math.random() < .5 ? -1 : 1; if (f.w.river && Math.random() < .7) { const w = flowAt(f.x, f.z); this.side = w.x * Math.cos(this.ang) - w.z * Math.sin(this.ang) > 0 ? 1 : -1; } /* downstream, mostly */ this.flips = F.flip || (big > .5 ? 1.5 : 0); this.flipT = this.flips * rand(.85, 1.3); }
      this.circle = F.style === 'spinner' && !this.run && this.circles > 0 ? this.startCircle(f) : null;
    }
    const move = this.move, M = MOVES[move], charge = move === 'charge', air = this.leap = move === 'leap' ? airborne(this.moveT += dt) : (this.moveT += dt, 0), beat = move === 'shake' && this.moveT % BEAT.time < BEAT.pull;
    if (beat && !this.beat) { this.fx.splash(f.x, f.z, .3); this.buzz(18); } this.beat = beat;
    if (air) this.gripped = (this.airs ? this.gripped : 0) + (hold ? dt : 0), this.airs = 1; else if (this.airs) { this.airs = 0; if (this.gripped < .25) this.strength = Math.max(0, this.strength - .12); } // gave it slack in the air: the leap wore it out
    // Hold while it rests: safe forever. Hold while it runs: the line strains.
    let goal = hold ? (this.run && !charge ? F.pull + M.pull + big * .08 : .55) : (this.run && !charge ? .34 : .12), help = 0;
    if (R.twoThumb) { // the other thumb: lean the rod against the run and the line eases while the fish tires
      const K = R.fight, c = Math.cos(yaw), n = Math.sin(yaw), away = move === 'dive', tx = away ? Math.sin(this.ang) : Math.cos(this.ang) * (this.side || 1), tz = away ? Math.cos(this.ang) : -Math.sin(this.ang) * (this.side || 1); this.runDir = { x: tx * c - tz * n, y: tx * n + tz * c };
      this.leanX = damp(this.leanX || 0, lean ? lean.x * lean.power : 0, 12, dt); this.leanY = damp(this.leanY || 0, lean ? lean.y * lean.power : 0, 12, dt);
      const m = this.match = this.run && !charge && !air ? clamp(-(this.leanX * this.runDir.x + this.leanY * this.runDir.y), -1, 1) : 0; help = Math.max(0, m);
      if (charge) { if (!hold) this.strength = Math.min(1, this.strength + dt * .15); } // a slack line lets it catch its breath
      else if (air) goal = hold ? F.pull + .3 + big * K.bigHold : .2;
      else if (move === 'shake' && !beat) goal = hold ? .75 : .25;
      else if (this.run) { goal = (hold ? F.pull + M.pull + big * K.bigHold : K.slack + big * K.bigSlack) - (m > 0 ? m * K.lean : m * K.wrong); this.phaseT -= help * dt * .7; if (this.flips && (this.flipT -= dt) < 0) { this.side *= -1; this.flipT = this.flips * rand(.85, 1.3); this.fx.splash(f.x, f.z, .4); } }
      this.strength = Math.max(0, this.strength - dt * (help * K.tire * (M?.tire ?? 1) / (1 + big * .7) + (hold && !this.run ? .035 : 0)));
    }
    if (f.w.river) { const w = flowAt(f.x, f.z), push = w.x * Math.cos(this.ang) - w.z * Math.sin(this.ang); this.base = clamp(this.base + push * dt * .3 * (1 - help) / Math.max(2.5, this.dist), this.home - .62, this.home + .62); if (R.canLose) goal += Math.min(.16, w.v * .08) * (hold ? 1 : .5); } // the current pulls too
    this.tension = Math.min(R.maxTension, lerp(this.tension, goal, 1 - Math.exp(-dt * (goal > this.tension ? (this.run && hold ? 1.9 : 2.6) : 5))));
    const v = this.pace * this.rod.reel * F.reel * R.speed / (1 + big * .55) * (R.twoThumb ? 1 + (1 - this.strength) * .7 : 1); let speed = hold ? (this.run ? v * lerp(R.runReel, .55, help) : v) : (this.run ? (R.canLose ? -.55 * this.pace * (1 - help) : 0) : (this.idle > 1.2 ? v * R.idleReel : 0));
    if (F.style === 'headshake' && hold) speed *= .72 + .45 * Math.sin(this.t * 7); // fluke: thump, thump
    if (F.style === 'diver' && hold) speed *= Math.sin(this.t * 3.2) > -.55 ? 1.12 : .3; // sea bass: short, stubborn dives
    if (this.run) speed = charge ? (hold ? 1.4 : .4) * this.pace : speed * (speed < 0 ? M.gives : M.reel);
    this.dist = Math.min(this.dist - speed * dt, Math.max(15, this.start));
    const wv = F.weave * (this.run ? M.drift : .4), swing = F.style === 'sprinter' ? Math.sin(this.t * 2.6) * .22 * wv : Math.sin(this.t * 1.3) * .16 * wv;
    if (R.twoThumb) { // a run really goes somewhere, unless you hold it
      const to = this.run ? clamp(this.base + this.side * M.drift * R.fight.swerve * (.7 + big * .5) * (1 - help * .75) * dt, this.home - .62, this.home + .62) : damp(this.base, this.home, .5, dt);
      if (depth(P.x + Math.sin(to) * this.dist, P.z + Math.cos(to) * this.dist) > .24 || !this.run) this.base = to; else if (F.flip) this.side *= -1;
    }
    this.ang = damp(this.ang, this.base + (swing + (this.run ? this.side * .12 * wv : 0)) * smooth(1, 4, this.dist), 4, dt);
    let nx = P.x + Math.sin(this.ang) * this.dist, nz = P.z + Math.cos(this.ang) * this.dist, out = Math.atan2(-Math.cos(this.ang), Math.sin(this.ang));
    const wag = (rate, by) => Math.sin(this.t * rate) * by, along = Math.atan2(Math.sin(this.ang) * this.side, Math.cos(this.ang) * this.side);
    let face = !this.run ? out + Math.PI + wag(F.style === 'headshake' ? 14 : 6, .45) : charge ? out + Math.PI + wag(12, .2) : move === 'dive' ? out + wag(12, .25) : move === 'shake' ? out + Math.PI * .5 * this.side + wag(14, beat ? 1.1 : .2) : move === 'sulk' ? out + wag(2, .3) : R.twoThumb ? along + wag(11, .25) : out + wag(9, .4);
    f.deep = damp(f.deep || 0, move === 'dive' ? 1 : move === 'sulk' ? .6 : 0, 4, dt);
    const C = this.circle;
    if (C) { // swim once around, nose along the curve, and come back to the line it left
      C.t = Math.min(C.time, C.t + dt); const u = C.t / C.time, turn = Math.PI * (u + smooth(0, 1, u)), rate = Math.PI * (1 + 6 * u * (1 - u)) / C.time, [ox, oz] = this.onCircle(C, out + Math.PI, turn);
      nx += ox; nz += oz; face = out + Math.PI + C.side * (turn + rate / 9); // a little ahead, because the body follows late
      if (C.t >= C.time) this.circle = null;
    }
    // Turn like something with a body: no faster than it could swim, and back the way it came, so about-faces never add up to spinning.
    let d = angleTo(f.a, face); if (!C && Math.abs(d) > 2 && Math.abs(this.wound) > 2 && d * this.wound > 0) d -= Math.sign(d) * Math.PI * 2;
    d = clamp(d * Math.min(1, dt * 9), -6 * dt, 6 * dt); f.a += d; if (!C) this.wound += d;
    f.x = nx; f.z = nz; f.v = this.run ? 3 : 1.4; this.player.face(nx, nz); if (Math.random() < dt * (this.run ? 7 : 2.5)) this.fx.ripple(nx, nz, rand(.8, 1.6)); if (this.run && Math.random() < dt * 5) this.fx.splash(nx, nz, .25);
    this.player.bend = damp(this.player.bend, clamp(this.tension, .1, 1.15) * (.75 + big * .35), 8, dt);
    if (hold && (this.clickT -= dt * (this.run ? .8 : 1.5)) < 0) { this.clickT = .11; this.audio.click(this.tension); }
    if (this.tension > .82 && (this.strainT = (this.strainT || 0) - dt) < 0) { this.strainT = .15; this.audio.strain(this.tension); if (R.canLose) this.buzz(15); }
    this.over = this.tension >= 1 ? this.over + dt / (R.grace * this.rod.forgive) : Math.max(0, this.over - dt * 1.5);
    this.ui.gauge({ tension: this.tension, over: this.over, hold, run: this.run && !charge && !(move === 'shake' && !beat), canLose: R.canLose, strength: this.strength, match: this.match, dir: this.run && !charge && !air ? this.runDir : null, lean: { x: this.leanX || 0, y: this.leanY || 0 } });
    if (R.canLose && this.over >= 1) return this.lose();
    if (this.dist <= this.shore + .02) this.land();
  }
  // Some fish swim a circle or two per fight, while they rest. It lasts no longer than the rest, and needs deep enough water all the way round.
  startCircle(f) {
    if (this.phaseT < 1.5) return null;
    const P = this.player.pos, C = { t: 0, time: Math.min(this.phaseT, 2.3), r: clamp(f.len * .5, .5, 1), side: Math.random() < .5 ? 1 : -1 }, a = Math.atan2(Math.cos(this.ang), -Math.sin(this.ang));
    for (const d of [this.dist, Math.max(this.shore, this.dist - this.pace)]) for (let k = 0; k < 8; k++) { const [ox, oz] = this.onCircle(C, a, k * Math.PI / 4); if (depth(P.x + Math.sin(this.ang) * d + ox, P.z + Math.cos(this.ang) * d + oz) < .24) return null; }
    this.circles--; return C;
  }
  // How far off its line a fish is, part of the way round a circle that starts out in direction a.
  onCircle(C, a, turn) { const along = Math.sin(turn) * C.r, aside = (1 - Math.cos(turn)) * C.r * C.side; return [Math.cos(a) * along - Math.sin(a) * aside, -Math.sin(a) * along - Math.cos(a) * aside]; }
  lose() {
    this.splashdown(); const f = this.visitor, b = f; this.fx.splash(b.x, b.z, 1); this.audio.lost(); this.visitor = null; this.bobber.visible = this.line.visible = false; this.player.bend = 0; this.tension = 0;
    // it stays close by, still curious: cast again and it is first in line
    Object.assign(f, { mode: 'roam', y: undefined, curious: 9, wait: 0, deep: 0 }); const s = this.shoal.spot(f.w, [f.x, f.z], 3.5); if (s) f.goal = s; f.home ??= f.w; f.w = { ...f.w, at: s || f.w.at, r: 3 };
    this.ui.gauge(null); this.ui.lost(); this.player.want = this.player.camYaw; this.player.regret = 3; this.player.setPose('shrug'); this.set('sad');
  }
  big(f) { return Math.min(f.len * 1.55, 2.2 + f.len * .13); } // how large it is held up: whoppers still fit the screen
  model(id) { return this.models[id] ??= makeFish(id); }
  land() {
    this.splashdown(); const f = this.visitor, P = this.player.pos; this.ui.gauge(null); this.set('land'); this.fish = this.model(f.id); if (this.toss?.fish === this.fish) this.toss = null; this.fish.userData.puff(0); this.fish.userData.hue(0xffffff); this.fish.userData.blink(1); this.fish.scale.setScalar(this.big(f)); this.scene.add(this.fish); this.from = V().set(f.x, level(f.x, f.z), f.z);
    f.hidden = true; this.catch = f; this.fx.splash(f.x, f.z, 1.2); this.audio.splash(1); this.buzz(60); this.player.bend = 0; this.player.want = 0; this.player.thrill = null; this.player.setPose('show'); this.line.visible = this.bobber.visible = false; this.back = this.from.clone(); if (Math.hypot(f.x - P.x, f.z - P.z) < .1) this.back.z -= 2;
  }
  // keep: into the basket to sell. Otherwise back to the sea, and word gets around: the next bite comes quickly.
  release(keep) {
    const P = this.player.pos, f = this.catch; if (this.state !== 'show') return;
    this.toss = { fish: this.fish, t: 0, from: this.fish.position.clone(), to: keep ? V().set(P.x, P.y + 1, P.z - .5) : this.back, s: this.fish.scale.x, keep }; if (keep) this.save.keep(f.id, f.inches); else { this.luck = 1; this.fx.sparkle(this.fish.position.x, this.fish.position.y, this.fish.position.z + .3, 12, [0xe6cd92, 0xffffff], 2.4); } this.onRelease?.(keep);
    this.shoal.remove(f, 14); this.visitor = null; this.rays.visible = false; this.ui.card(null); this.audio.tap(); this.player.afterglow = 2 + (this.player.thrill || 0) * 5; this.player.setPose('idle'); this.set('idle'); this.fish = null; }
  hold(out) { const P = this.player.pos; return out.set(P.x, P.y + (this.player.heroic ? 2.02 * this.player.body.scale.y : 2.5) + this.big(this.catch) * .232, P.z + .15); }

  // hold: the reeling thumb is down. lean: where the other thumb pushes the rod. yaw: which way the camera faces.
  update(dt, hold, lean = null, yaw = 0) {
    this.t += dt; const P = this.player.pos, B = this.bobber.position, s = this.state;
    this.player.tipPosition(this.tip);
    if (s === 'cast') {
      const f = clamp((this.t - .4) / .75, 0, 1), T = this.target;
      if (this.t < .4) { this.end.copy(this.tip); this.end.y -= .35; } else { if (!this.thrown) { this.thrown = true; this.a.copy(this.tip); this.bobber.visible = true; } const e = 1 - (1 - f) ** 1.6; B.set(lerp(this.a.x, T.x, e), lerp(this.a.y, T.y + .1, e) + Math.sin(f * Math.PI) * (1.6 + T.d * .12), lerp(this.a.z, T.z, e)); this.end.copy(B); }
      this.sag = -.25;
      if (f >= 1 && this.wild) { this.set('wait'); this.player.setPose('wait'); this.lure = 99; this.wiggle = this.soft ? .2 : .8; this.quick = !!this.luck; if (this.luck) { this.luck = 0; this.fx.sparkle(T.x, T.y + .4, T.z, 10, [0xe6cd92, 0xffffff], 2); } this.soft ? this.fx.ripple(T.x, T.z, 1) : this.fx.splash(T.x, T.z, .35); this.audio.plop(this.soft ? .25 : .6); this.fly.land(T, this.soft); }
      else if (f >= 1 && this.snag?.(T)) this.cancel();
      else if (f >= 1) { this.set('wait'); this.player.setPose('wait'); this.audio.plop(); this.fx.splash(T.x, T.z, .55); this.lure = rand(.5, 1.3); this.wiggle = .8; let near = this.shoal.nearest(T.x, T.z, 7.5, this.bait); this.quick = false; this.lure *= this.bait.wait * (this.lamp?.() ? .5 : 1); /* the Keeper's Lantern draws them in the dark */
        if (this.hot?.(T.x, T.z)) { this.lure = .1; this.quick = true; } // they bite at anything in a frenzy
        if (this.luck) { this.luck = 0; this.lure = .15; this.quick = true; this.fx.sparkle(T.x, T.y + .4, T.z, 10, [0xe6cd92, 0xffffff], 2); }
        if ((this.bait.likes.length || this.bait.big) && !this.bait.likes.includes(near?.id) && Math.random() < .5) near = this.guest(5, true) || near; // the bait calls
        if (this.aimed && this.aim) { // skill casting: just ahead of a fish is perfect, on its head is not
          const lead = this.aim.lead(T.x, T.z), hit = this.aim.bonk(T.x, T.z); if (lead) { near = lead; this.lure = .12; this.quick = true; this.fx.sparkle(T.x, T.y + .5, T.z, 16, [0xe9c878, 0xffffff], 2.6); this.audio.perfect(); this.ui.nice(); this.perfects = (this.perfects || 0) + 1; }
          else if (hit) { near = null; const s = this.shoal.spot(hit.w, [hit.x, hit.z], 5); if (s) hit.goal = s; hit.wait = 0; hit.fright = 1.2; this.audio.splash(.3); }
        }
        this.next = near; if (!near) this.lure = rand(1, 2) * this.bait.wait; }
    }
    if (s === 'wait' || s === 'bite') {
      const T = this.target, w = this.wiggle = Math.max(0, (this.wiggle || 0) - dt * 1.4); let dip = s === 'bite' ? -.55 : 0; const f = this.visitor;
      if (s === 'wait' && !f && this.wild) { const q = this.fly.update(dt, T, P); if (q === 'over') { this.audio.swish(); this.fx.ripple(T.x, T.z, 1.2); return this.cancel(); } if (q) this.rise(q); }
      if (s === 'wait' && !f && !this.wild && (this.lure -= dt) < 0) { let n = this.next && this.shoal.list.includes(this.next) && this.next.mode === 'roam' ? this.next : this.shoal.nearest(T.x, T.z, 7.5, this.bait) || this.guest(6); this.next = null; if (n) { this.invite(n); if (this.quick) { this.nibbles = Math.random() < .5 ? 0 : 1; this.nibbleT = .25; } } else this.lure = 1; }
      if (f) {
        this.visitT += dt; const gap = Math.hypot(T.x - f.x, T.z - f.z), snout = f.len * .72 + .12;
        if (s === 'wait' && !this.near) {
          if (this.wild) { const q = flowAt(T.x, T.z), x = T.x + q.x * dt * .6, z = T.z + q.z * dt * .6; if (depth(x, z) > .2) { T.x = x; T.z = z; T.y = level(x, z); } }
          this.shoal.steer(f, T.x, T.z, Math.min(3.9, 1.3 + gap * .7) * (gap < 2 ? .75 : 1) + (this.wild ? 1 : 0), dt, this.wild ? 7 : 4.5); if (gap < snout + .1) { this.near = true; }
          if (this.visitT > 4.5) { f.mode = 'roam'; this.visitor = null; f.shy = 3; if (this.wild) return; const g = this.guest(2.5); if (g) this.invite(g); }
        } else {
          const want = Math.atan2(-(T.z - f.z), T.x - f.x); f.a += angleTo(f.a, want) * Math.min(1, dt * 7); const k = this.peck = Math.max(0, (this.peck || 0) - dt * 4), hold = s === 'bite' ? snout * .5 : snout - k * .3 + .1; f.x = damp(f.x, T.x - Math.cos(f.a) * hold, 7, dt); f.z = damp(f.z, T.z + Math.sin(f.a) * hold, 7, dt); f.v = .4; dip = Math.min(dip, -k * .24);
          if (s === 'wait' && (this.nibbleT -= dt) < 0) {
            if (this.nibbles-- > 0) { this.nibbleT = rand(.42, .8) * this.bait.wait; this.peck = 1; this.fx.ripple(T.x, T.z, 1.3, .9); this.audio.nibble(3 - this.nibbles); this.buzz(12); }
            else { this.set('bite'); this.audio.bite(); this.fx.splash(T.x, T.z, .8); this.ui.bite(true, !this.rules.autoHook); this.buzz([40, 40, 60]); }
          }
        }
      }
      if (this.state === 'bite' && this.t > (this.rules.autoHook ? .55 : this.wild ? this.rules.fly.window : this.rules.biteWindow)) {
        if (this.rules.autoHook) this.hook(); else if (this.wild) { f.mode = 'roam'; f.shy = 6; this.visitor = null; this.ui.bite(false); this.set('wait'); this.audio.plop(.5); this.fx.splash(T.x, T.z, .3); this.missed = (this.missed || 0) + 1; } else { this.set('wait'); this.ui.bite(false); this.nibbles = 1; this.nibbleT = rand(1, 1.6); this.wiggle = .6; this.audio.plop(.5); this.missed = (this.missed || 0) + 1; }
      }
      const y = T.y + (this.wild ? .1 : .06) + Math.sin(this.t * 2.1) * (this.wild ? .02 : .05) + dip + Math.sin(w * 22) * w * .12; B.set(T.x + Math.sin(w * 30) * w * .06, damp(B.y, y, 18, dt), T.z); this.bobber.rotation.set(Math.sin(this.t * 1.7) * .1 + w * Math.sin(w * 25) * .4, 0, Math.sin(this.t * 1.3) * .1 + (dip ? .4 : 0)); this.end.copy(B); this.end.y += .1; this.sag = damp(this.sag, s === 'bite' ? .1 : 1, 5, dt);
      this.player.bend = damp(this.player.bend, s === 'bite' ? .5 : this.peck > 0 ? .16 : .03, 14, dt);
    }
    if (s === 'reel') { this.bobber.visible = false; this.reel(dt, hold, lean, yaw); if (this.state === 'reel') { this.end.set(this.visitor.x, level(this.visitor.x, this.visitor.z) + .08, this.visitor.z); this.sag = damp(this.sag, .55 * (1 - clamp(this.tension, 0, 1)), 8, dt); } this.jump(); } else if (this.jumper) { this.scene.remove(this.jumper); this.jumper = null; }
    if (s === 'sad' && this.t > 1) { this.player.setPose('idle'); this.set('idle'); }
    if (s === 'land') { const k = clamp(this.t / .62, 0, 1); this.hold(this.b2); this.fish.position.lerpVectors(this.from, this.b2, k * (2 - k)); this.fish.position.y += Math.sin(k * Math.PI) * 1.5; this.fish.rotation.set(0, (1 - k) * 5, Math.sin(k * 9) * .5 * (1 - k)); this.fish.userData.swim(this.t * 22, .3); if (k >= 1) this.reveal(); }
    if (s === 'show') this.show(dt);
    if (this.toss) { const q = this.toss; q.t += dt / (q.keep ? .45 : .7); const k = Math.min(1, q.t); q.fish.position.lerpVectors(q.from, q.to, k); q.fish.position.y += Math.sin(k * Math.PI) * 1.3 - (q.keep ? 0 : k * .3); if (q.keep) q.fish.scale.setScalar(q.s * (1 - k * .85)); q.fish.rotation.z = -k * 2.4; q.fish.userData.swim(q.t * 20, .3); if (k >= 1) { this.scene.remove(q.fish); if (q.keep) { this.audio.stow(); this.onStow?.(); } else { this.fx.splash(q.to.x, q.to.z, .9); this.audio.splash(.6); } this.toss = null; } }
    // false casting: the line loops back and forth while you aim
    if (this.aim?.swinging && s === 'idle') { const A = this.aim, c = Math.cos(A.phase * 6.283), D = A.dir; this.line.visible = true; this.end.set(this.tip.x + D.x * c * 3.6, this.tip.y + .5 - Math.abs(c) * .9, this.tip.z + D.z * c * 3.6); this.sag = -1.1 * (1 - Math.abs(c)) - .2; if (A.phase < (this.wasPhase ?? 0)) this.audio.swish(); this.wasPhase = A.phase; } else if (s === 'idle') this.line.visible = false;
    if (this.line.visible) this.drawLine();
  }
  splashdown() { this.leap = 0; this.jump(); } // a fight that ends mid-leap puts the leaper away
  jump() { // tarpon, trout and others leap when they run
    if (this.state !== 'reel') return; const f = this.visitor, k = this.leap; if (k > 0 && k < 1) { if (!this.jumper) { this.jumper = this.model(f.id); this.jumper.userData.puff(0); this.jumper.scale.setScalar(f.len); this.scene.add(this.jumper); } f.hidden = true; const y = level(f.x, f.z) + Math.sin(k * Math.PI) * 1.5; this.jumper.position.set(f.x, y, f.z); const right = this.runDir?.x > 0; this.jumper.rotation.set(-.5, right ? Math.PI - .3 : .3, (k - .5) * 2.2); this.jumper.userData.swim(this.t * 26, .3); this.end.y = y; this.leapt = true; }
    else { if (this.jumper) { this.scene.remove(this.jumper); this.jumper = null; } if (this.leapt) { this.leapt = false; this.fx.splash(f.x, f.z, .9); this.audio.splash(.5); } f.hidden = false; }
  }
  reveal() {
    const f = this.catch, { first, best } = this.save.record(f.id, f.inches, this.target.x, this.target.z);
    this.player.thrill = thrill(f.sp.rarity, medal(f.id, f.inches), first); this.set('show'); this.audio.fanfare(f.sp.rarity); this.fx.sparkle(this.fish.position.x, this.fish.position.y, this.fish.position.z + .3, 34); this.ui.card({ medal: medal(f.id, f.inches), wish: this.save.wish === f.id, id: f.id, sp: f.sp, inches: f.inches, first, best }); this.buzz([30, 50, 80]); this.cue = 0;
  }
  show(dt) {
    const F = this.fish, f = this.catch, t = this.t, u = F.userData, k = f.sp.reveal, pop = 1 + .35 * Math.max(0, 1 - t * 2.6) * Math.sin(t * 16); this.hold(this.b2); F.position.copy(this.b2); F.position.y += Math.sin(t * 2.2) * .05; F.rotation.set(0, Math.sin(t * 1.1) * .32, Math.sin(t * 2.6) * .06);
    let scale = this.big(f) * pop, wag = .1, tempo = 5; const once = (n, at, fn) => { if (this.cue === n && t > at) { this.cue++; fn(); } };
    if (k === 'inflate') { once(0, .55, () => this.audio.inflate()); once(1, 1.05, () => this.fx.sparkle(F.position.x, F.position.y, F.position.z + .4, 14, [0xfff6dd, 0xe9cf8e], 3)); const q = clamp((t - .55) / .5, 0, 1), e = q < 1 ? q * q * (3 - 2 * q) : 1 + Math.sin((t - 1.05) * 13) * .1 * Math.exp(-(t - 1.05) * 3); u.puff(e); F.position.y += e * .22; scale *= 1 + e * .3; tempo = 14; wag = .05; F.rotation.z += Math.sin(t * 5) * .08 * e; }
    if (k === 'chomp') { once(0, .6, () => this.audio.chomp()); const q = t > .6 && t < 1.1 ? Math.abs(Math.sin((t - .6) * 19)) : 0; F.position.x -= q * .3; F.rotation.z += q * .22; wag = .2; tempo = 16; }
    if (k === 'gleam') { once(0, .5, () => this.fx.sparkle(F.position.x - .5, F.position.y, F.position.z + .3, 10, [0xffffff], 2)); once(1, .85, () => this.fx.sparkle(F.position.x + .4, F.position.y, F.position.z + .3, 12, [0xffffff, 0xfff1b8], 2)); F.rotation.y = lerp(1.3, 0, smooth(0, .9, t)) + Math.sin(t * 1.1) * .25; }
    if (k === 'chameleon') { u.hue(new THREE.Color().setHSL(.07 + .5 * (.5 + .5 * Math.sin(t * 1.7)), .55 * smooth(.4, 1, t), .82)); u.blink(t % 1.7 < .14 ? .1 : 1); wag = .16; F.rotation.x = Math.sin(t * 5) * .12; }
    if (k === 'flourish') { F.rotation.y = smooth(.4, 1.3, t) * Math.PI * 2 + Math.sin(t * 1.1) * .25; once(0, .5, () => this.fx.sparkle(F.position.x, F.position.y, F.position.z, 14, [0x6fc3ee, 0xffffff], 3)); }
    F.scale.setScalar(scale); u.swim(t * tempo, wag); const r = this.rays; r.visible = true; r.position.copy(F.position); r.position.addScaledVector(this.side3.subVectors(F.position, this.camera.position).normalize(), .9); r.quaternion.copy(this.camera.quaternion); r.scale.setScalar(7.5 * smooth(0, .35, t)); r.material.uniforms.t.value = t; r.material.uniforms.k.value = .85; r.material.uniforms.c.value.set([0, 0xc9dccb, 0xb4d0e0, 0xe9c98c, 0xd9b3cf][f.sp.rarity]);
  }
  drawLine() {
    const p = this.lineGeo.attributes.position, A = this.tip, B = this.end, cam = this.camera.position, d = A.distanceTo(B), q = this.c, u = this.b2, tn = this.state === 'reel' ? this.tension : 0, floor = (this.state === 'idle' ? -9 : level(B.x, B.z)) + .06;
    for (let i = 0; i < PTS; i++) {
      const t = i / (PTS - 1); q.lerpVectors(A, B, t); q.y -= Math.sin(t * Math.PI) * this.sag * Math.min(1.5, d * .14); if (q.y < floor && t > .3) q.y = floor; if (tn > .8) q.x += Math.sin(t * 40 + this.t * 60) * .03 * Math.sin(t * 3.14);
      u.subVectors(B, A).cross(this.side3.subVectors(cam, q)).normalize().multiplyScalar(.017 + tn * .012); p.setXYZ(i * 2, q.x + u.x, q.y + u.y, q.z + u.z); p.setXYZ(i * 2 + 1, q.x - u.x, q.y - u.y, q.z - u.z);
    }
    p.needsUpdate = true; this.line.material.color.setRGB(1, 1 - smooth(.6, 1, tn) * .75, (this.wild ? .45 : 1) * (1 - smooth(.5, .95, tn) * .85));
  }
}
