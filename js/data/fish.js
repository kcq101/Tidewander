// One entry per species. Add a fish here, then list its id in a biome's `waters`.
// size: inches [smallest, biggest]. coins: what the shop pays for the smallest and the biggest.
// rarity: 1 common .. 4 legendary.
// fight: rest/run are seconds [min, max]; pull is how fast a run strains the line;
//        reel is how willingly it comes in (1 = about 4 seconds of holding);
//        weave is sideways swimming; flip is how many seconds before it changes
//        direction mid-run (0 = never); style picks the way it moves on the line.
// body:  outline as [position from nose 0..1, half-height]; thick is width / height.
export const RARITY = {
  1: { name: 'Common', color: '#5fae8b' },
  2: { name: 'Uncommon', color: '#3f93c9' },
  3: { name: 'Rare', color: '#e58a2e' },
  4: { name: 'Legendary', color: '#c9569b' },
};

export const FISH = {
  striped_bass: {
    name: 'Striped Bass', rarity: 3, size: [18, 46], coins: [6, 20], speed: 1.0,
    shadow: { row: 0, stretch: 1.25 },
    fight: { style: 'bulldog', pull: 1.24, reel: 0.8, rest: [1.6, 2.6], run: [1.9, 2.8], weave: 0.5, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .012], [.05, .05], [.16, .098], [.34, .135], [.52, .13], [.7, .095], [.86, .05], [1, .042]],
      bottom: [[0, .012], [.05, .045], [.16, .088], [.34, .118], [.52, .112], [.7, .08], [.86, .045], [1, .04]],
      thick: .62, tail: { len: .17, spread: .15, fork: .45 },
      fins: [
        { on: 'top', from: .34, to: .56, h: .1, kind: 'spiny' }, { on: 'top', from: .6, to: .8, h: .085, kind: 'soft' },
        { on: 'bottom', from: .64, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .3, to: .38, h: .08, kind: 'soft' },
        { on: 'side', from: .3, len: .13 }],
    },
    paint: { back: '#4c6b62', side: '#cfdcd2', belly: '#fbf6ea', fin: '#6f8a80', eye: '#e9c65a',
      stripes: { count: 7, color: '#2d3f45' }, scales: true },
  },
  fluke: {
    name: 'Fluke', rarity: 1, size: [12, 30], coins: [2, 6], speed: 0.6,
    shadow: { row: 1, stretch: 1 },
    fight: { style: 'headshake', pull: 1.14, reel: 0.95, rest: [1.8, 2.8], run: [1.1, 1.6], weave: 0.25, flip: 0 },
    reveal: 'chameleon',
    body: {
      top: [[0, .02], [.05, .055], [.16, .135], [.34, .205], [.52, .21], [.7, .155], [.88, .06], [1, .042]],
      bottom: [[0, .02], [.05, .06], [.16, .14], [.34, .205], [.52, .205], [.7, .15], [.88, .058], [1, .042]],
      thick: .2, tail: { len: .15, spread: .11, fork: -.35 }, bothEyes: true,
      fins: [
        { on: 'top', from: .1, to: .92, h: .075, kind: 'fringe' }, { on: 'bottom', from: .26, to: .92, h: .075, kind: 'fringe' },
        { on: 'side', from: .3, len: .1 }],
    },
    paint: { back: '#8a6b46', side: '#a98758', belly: '#97774c', fin: '#b7986a', eye: '#f0c96a',
      spots: { count: 46, color: '#6a4d30', ring: '#e8d3a2' } },
  },
  bluefish: {
    name: 'Bluefish', rarity: 1, size: [10, 32], coins: [2, 7], speed: 1.7,
    shadow: { row: 2, stretch: 1.1 },
    fight: { style: 'sprinter', pull: 1.27, reel: 1.15, rest: [0.9, 1.5], run: [1.3, 2.0], weave: 1.0, flip: 1.3 },
    reveal: 'chomp',
    body: {
      top: [[0, .02], [.05, .055], [.16, .09], [.36, .112], [.54, .104], [.72, .072], [.88, .034], [1, .028]],
      bottom: [[0, .03], [.05, .06], [.16, .092], [.36, .108], [.54, .1], [.72, .068], [.88, .032], [1, .028]],
      thick: .55, tail: { len: .19, spread: .17, fork: .75 }, teeth: true,
      fins: [
        { on: 'top', from: .32, to: .48, h: .05, kind: 'spiny' }, { on: 'top', from: .52, to: .86, h: .07, kind: 'sweep' },
        { on: 'bottom', from: .56, to: .86, h: .06, kind: 'sweep' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#2f6f8f', side: '#9cc9d2', belly: '#f4f8f1', fin: '#3f7f96', eye: '#f3d05c', scales: true },
  },
  black_sea_bass: {
    name: 'Black Sea Bass', rarity: 2, size: [8, 24], coins: [4, 9], speed: 0.8,
    shadow: { row: 3, stretch: .95 },
    fight: { style: 'diver', pull: 1.2, reel: 0.95, rest: [1.2, 2.0], run: [1.2, 1.8], weave: 0.35, flip: 0 },
    reveal: 'flourish',
    body: {
      top: [[0, .02], [.05, .06], [.16, .125], [.3, .175], [.48, .165], [.68, .11], [.86, .062], [1, .055]],
      bottom: [[0, .025], [.05, .06], [.16, .112], [.3, .135], [.48, .13], [.68, .095], [.86, .058], [1, .055]],
      thick: .58, tail: { len: .18, spread: .13, fork: -.2, streamer: .1 },
      fins: [
        { on: 'top', from: .26, to: .6, h: .13, kind: 'spiny' }, { on: 'top', from: .6, to: .84, h: .14, kind: 'soft' },
        { on: 'bottom', from: .6, to: .8, h: .12, kind: 'soft' }, { on: 'bottom', from: .28, to: .38, h: .11, kind: 'soft' },
        { on: 'side', from: .3, len: .17 }],
    },
    paint: { back: '#25323f', side: '#41566b', belly: '#6d8395', fin: '#33475a', eye: '#f2a24a',
      flecks: { color: '#a9d2e6' }, crown: '#3f8fc4' },
  },
  puffer: {
    name: 'Northern Puffer', rarity: 2, size: [5, 11], coins: [4, 9], speed: 0.5,
    shadow: { row: 4, stretch: .8 },
    fight: { style: 'spinner', pull: 1.06, reel: 1.2, rest: [1.6, 2.4], run: [1.0, 1.5], weave: 0.8, flip: 1.0 },
    reveal: 'inflate',
    body: {
      top: [[0, .035], [.05, .06], [.16, .1], [.34, .125], [.52, .115], [.7, .075], [.88, .042], [1, .036]],
      bottom: [[0, .035], [.05, .06], [.16, .105], [.34, .135], [.52, .125], [.7, .078], [.88, .042], [1, .036]],
      thick: .95, puff: .3, tail: { len: .15, spread: .085, fork: -.25 },
      fins: [
        { on: 'top', from: .7, to: .82, h: .09, kind: 'soft' }, { on: 'bottom', from: .72, to: .83, h: .08, kind: 'soft' },
        { on: 'side', from: .34, len: .11 }],
    },
    paint: { back: '#7d7a45', side: '#e3bf56', belly: '#fffaf0', fin: '#e6b84e', eye: '#7fc7b0',
      bars: { count: 6, color: '#5b5a34' }, spots: { count: 30, color: '#5e5c35' } },
  },
};
