// How a hooked fish fights: the moves it can make, and when in the fight it is strongest.
// Each species lists its moves in js/data/fish.js. The heaviest one comes first in every fight, so a fish shows its character early.
import { pickWeighted, rand } from './util.js';

// time: how long it lasts, next to the fish's `run` seconds. pull: added to the strain while you hold.
// gives: how much line it takes while you let go (1 = a plain run). reel: how well it still comes in while you hold.
// drift: how far it swims sideways. tire: how much leaning wears it out.
// says: for the journal. tip: what works in Angler.
export const MOVES = {
  run:    { time: 1,    pull: 0,    gives: 1,   reel: 1,   drift: 1,   tire: 1,   says: 'Bolts to the side', tip: 'Let go and lean the other way' },
  leap:   { time: 1.1,  pull: 0,    gives: .8,  reel: 1,   drift: .7,  tire: 1,   says: 'Leaps clear of the water', tip: 'Let go while it is in the air' },
  dive:   { time: .85,  pull: -.12, gives: 2,   reel: 1,   drift: 0,   tire: 1,   says: 'Dives straight for cover', tip: 'Lean back and hold as long as you dare' },
  shake:  { time: 1.2,  pull: .35,  gives: .3,  reel: 1.6, drift: .35, tire: 1,   says: 'Shakes its head in beats', tip: 'Reel between the beats' },
  sulk:   { time: .9,   pull: -.1,  gives: 0,   reel: 1,   drift: .15, tire: 1.6, says: 'Sits heavy and will not budge', tip: 'Lean to wear it down' },
  charge: { time: .6,   pull: 0,    gives: 0,   reel: 1,   drift: 0,   tire: 0,   says: 'Rushes at you, then bolts', tip: 'Reel fast to keep the line tight' },
};
export const TEMPER = {
  early: 'strongest at the start', late: 'saves its strength for the end', steady: 'never lets up', wild: 'hard to predict',
};
export const LEAP = { first: .35, every: 1.2, air: .75 }; // seconds
export const BEAT = { time: 1.1, pull: .66 }; // one head shake, in seconds, and how much of it pulls

// A line for the journal.
export function habit(F, tips) { const m = MOVES[signature(F)]; return `${m.says}, ${TEMPER[F.temper]}.${tips ? ` ${m.tip}.` : ''}`; }
const signature = F => Object.entries(F.moves).reduce((a, b) => b[1] > a[1] ? b : a)[0];
export const nextMove = (F, n) => n === 1 ? signature(F) : pickWeighted(F.moves);
// How long the nth run lasts for this kind of fish, next to a usual one.
export function stamina(F, n) {
  return F.temper === 'early' ? [1.35, 1, .7][n - 1] ?? .6 : F.temper === 'late' ? [.7, .85, 1][n - 1] ?? 1.1 : F.temper === 'wild' ? rand(.6, 1.4) : 1;
}
// How far through a leap it is (0..1), t seconds into the move. 0 when it is in the water.
export function airborne(t) { const k = ((t - LEAP.first) % LEAP.every) / LEAP.air; return t > LEAP.first && k < 1 ? k : 0; }
