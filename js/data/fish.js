// One entry per species. Add a fish here, then list its id in a biome's `waters`.
// size: inches [smallest, biggest]. coins: what the shop pays for the smallest and the biggest.
// rarity: 1 common .. 4 legendary.
// fight: rest/run are seconds [min, max]; pull is how fast a run strains the line;
//        reel is how willingly it comes in (1 = about 4 seconds of holding);
//        weave is sideways swimming; flip is how many seconds before it changes
//        direction mid-run (0 = never); style picks the way it moves on the line between runs;
//        moves are what it does when it pulls, with how often (see js/fight.js); temper is when it is strongest.
// active: how likely it is at dawn, day, dusk and night, and in rain (1 = normal).
// body:  outline as [position from nose 0..1, half-height]; thick is width / height.
export const RARITY = {
  1: { name: 'Common', color: '#6f9a84' },
  2: { name: 'Uncommon', color: '#5489a8' },
  3: { name: 'Rare', color: '#c28a3a' },
  4: { name: 'Legendary', color: '#a0668c' },
};

export const FISH = {
  striped_bass: {
    name: 'Striped Bass', rarity: 3, size: [18, 46], coins: [6, 20], speed: 1.0,
    active: { dawn: 2, day: 0.6, dusk: 2, night: 1.6, rain: 1.6 },
    shadow: { row: 0, stretch: 1.25 },
    fight: { style: 'bulldog', moves: { run: 3, shake: 1 }, temper: 'early', pull: 1.24, reel: 0.8, rest: [1.6, 2.6], run: [1.9, 2.8], weave: 0.5, flip: 0 },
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
    active: { dawn: 1, day: 1.4, dusk: 0.8, night: 0.2, rain: 0.8 },
    shadow: { row: 1, stretch: 1 },
    fight: { style: 'headshake', moves: { shake: 3, sulk: 1 }, temper: 'late', pull: 1.14, reel: 0.95, rest: [1.8, 2.8], run: [1.1, 1.6], weave: 0.25, flip: 0 },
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
    active: { dawn: 1.5, day: 1, dusk: 1.5, night: 0.5, rain: 1 },
    shadow: { row: 2, stretch: 1.1 },
    fight: { style: 'sprinter', moves: { leap: 3, run: 2, shake: 1 }, temper: 'wild', pull: 1.27, reel: 1.15, rest: [0.9, 1.5], run: [1.3, 2.0], weave: 1.0, flip: 1.3 },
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
    active: { dawn: 1, day: 1.3, dusk: 0.8, night: 0.3, rain: 1 },
    shadow: { row: 3, stretch: .95 },
    fight: { style: 'diver', moves: { dive: 3, shake: 1 }, temper: 'early', pull: 1.2, reel: 0.95, rest: [1.2, 2.0], run: [1.2, 1.8], weave: 0.35, flip: 0 },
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
    active: { dawn: 1, day: 1.5, dusk: 0.7, night: 0.1, rain: 0.7 },
    shadow: { row: 4, stretch: .8 },
    fight: { style: 'spinner', moves: { run: 2, sulk: 1 }, temper: 'steady', pull: 1.06, reel: 1.2, rest: [1.6, 2.4], run: [1.0, 1.5], weave: 0.8, flip: 1.0 },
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
  weakfish: {
    name: 'Weakfish', rarity: 2, size: [12, 34], coins: [7, 18], speed: 1.0,
    active: { dawn: 1, day: 0.15, dusk: 1.6, night: 2.2, rain: 1.4 },
    shadow: { row: 5, stretch: 1.15 },
    fight: { style: 'headshake', moves: { shake: 2, run: 1 }, temper: 'early', pull: 1.18, reel: 0.95, rest: [1.4, 2.2], run: [1.2, 1.9], weave: 0.6, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .015], [.05, .05], [.16, .095], [.34, .125], [.52, .115], [.7, .085], [.88, .042], [1, .038]],
      bottom: [[0, .02], [.05, .05], [.16, .085], [.34, .1], [.52, .096], [.7, .072], [.88, .04], [1, .036]],
      thick: .56, tail: { len: .16, spread: .12, fork: .1 }, teeth: true,
      fins: [
        { on: 'top', from: .28, to: .46, h: .1, kind: 'spiny' }, { on: 'top', from: .48, to: .84, h: .06, kind: 'soft' },
        { on: 'bottom', from: .62, to: .74, h: .07, kind: 'soft' }, { on: 'side', from: .29, len: .13 }],
    },
    paint: { back: '#6c5f9c', side: '#c6c3e6', belly: '#fdf4ea', fin: '#f0b24a', eye: '#f2d36a', spots: { count: 60, color: '#4c4577' }, scales: true },
  },
  tautog: {
    name: 'Tautog', rarity: 2, size: [12, 30], coins: [8, 22], speed: 0.5,
    active: { dawn: 1, day: 1.4, dusk: 0.8, night: 0.3, rain: 1 },
    shadow: { row: 6, stretch: .95 },
    fight: { style: 'diver', moves: { dive: 4, sulk: 1 }, temper: 'steady', pull: 1.3, reel: 0.75, rest: [1.1, 1.8], run: [1.4, 2.1], weave: 0.25, flip: 0 },
    reveal: 'chomp',
    body: {
      top: [[0, .05], [.05, .1], [.16, .155], [.34, .18], [.52, .17], [.7, .13], [.88, .082], [1, .078]],
      bottom: [[0, .05], [.05, .085], [.16, .125], [.34, .145], [.52, .14], [.7, .115], [.88, .078], [1, .074]],
      thick: .66, tail: { len: .13, spread: .1, fork: -.2 }, teeth: true,
      fins: [
        { on: 'top', from: .26, to: .84, h: .075, kind: 'spiny' }, { on: 'bottom', from: .58, to: .82, h: .08, kind: 'soft' }, { on: 'side', from: .3, len: .15 }],
    },
    paint: { back: '#3b3f3a', side: '#6b6d5d', belly: '#c9c4ad', fin: '#4a4d45', eye: '#8fd07a', bars: { count: 6, color: '#2c2f2b' } },
  },
  toadfish: {
    name: 'Oyster Toadfish', rarity: 1, size: [6, 15], coins: [3, 9], speed: 0.35,
    active: { dawn: 0.6, day: 0.1, dusk: 1, night: 2.4, rain: 1.5 },
    shadow: { row: 7, stretch: .85 },
    fight: { style: 'spinner', moves: { sulk: 2, dive: 1 }, temper: 'steady', pull: 1.05, reel: 1.2, rest: [1.5, 2.3], run: [.9, 1.3], weave: 0.5, flip: 0 },
    reveal: 'chameleon',
    body: {
      top: [[0, .07], [.05, .12], [.16, .165], [.34, .15], [.52, .115], [.7, .08], [.88, .05], [1, .042]],
      bottom: [[0, .07], [.05, .12], [.16, .16], [.34, .15], [.52, .11], [.7, .075], [.88, .048], [1, .04]],
      thick: 1.05, tail: { len: .13, spread: .085, fork: -.4 }, teeth: true,
      fins: [
        { on: 'top', from: .3, to: .92, h: .07, kind: 'fringe' }, { on: 'bottom', from: .5, to: .92, h: .06, kind: 'fringe' }, { on: 'side', from: .3, len: .18 }],
    },
    paint: { back: '#6f5a35', side: '#b08d4e', belly: '#e8d29a', fin: '#c29a55', eye: '#6fd0c0', spots: { count: 38, color: '#4c3b20', ring: '#d8b56c' } },
  },
  false_albacore: {
    name: 'False Albacore', rarity: 3, size: [18, 36], coins: [12, 28], speed: 2.3,
    active: { dawn: 2, day: 1, dusk: 1.4, night: 0.1, rain: 0.6 },
    shadow: { row: 8, stretch: 1.1 },
    fight: { style: 'sprinter', moves: { run: 3, charge: 2 }, temper: 'early', pull: 1.32, reel: 1.05, rest: [0.8, 1.3], run: [1.8, 2.6], weave: 1.0, flip: 1.1 },
    reveal: 'gleam',
    body: {
      top: [[0, .01], [.05, .05], [.16, .1], [.34, .135], [.52, .125], [.7, .08], [.88, .026], [1, .018]],
      bottom: [[0, .01], [.05, .05], [.16, .1], [.34, .13], [.52, .12], [.7, .076], [.88, .024], [1, .018]],
      thick: .78, tail: { len: .15, spread: .19, fork: .9 },
      fins: [
        { on: 'top', from: .3, to: .46, h: .1, kind: 'sweep' }, { on: 'top', from: .56, to: .66, h: .07, kind: 'sweep' }, { on: 'bottom', from: .6, to: .7, h: .07, kind: 'sweep' }, { on: 'side', from: .28, len: .14 }],
    },
    paint: { back: '#1f7f9c', side: '#b9e0e6', belly: '#ffffff', fin: '#2c6d86', eye: '#f7e27a', stripes: { count: 2, color: '#14485c' } },
  },
  mahi: {
    name: 'Mahi-Mahi', rarity: 3, size: [20, 55], coins: [15, 42], speed: 1.8,
    active: { dawn: 0.8, day: 2, dusk: 0.9, night: 0.2, rain: 0.5 },
    shadow: { row: 9, stretch: 1.15 },
    fight: { style: 'sprinter', moves: { leap: 3, run: 1, charge: 1 }, temper: 'wild', pull: 1.26, reel: 0.95, rest: [1.0, 1.6], run: [1.4, 2.2], weave: 1.2, flip: 1.5 },
    reveal: 'flourish',
    body: {
      top: [[0, .06], [.04, .15], [.12, .18], [.3, .165], [.52, .13], [.7, .09], [.88, .042], [1, .032]],
      bottom: [[0, .04], [.05, .07], [.16, .095], [.34, .105], [.52, .095], [.7, .07], [.88, .038], [1, .03]],
      thick: .42, tail: { len: .19, spread: .18, fork: .85 },
      fins: [
        { on: 'top', from: .08, to: .92, h: .095, kind: 'sweep' }, { on: 'bottom', from: .5, to: .9, h: .05, kind: 'sweep' }, { on: 'side', from: .26, len: .13 }],
    },
    paint: { back: '#1597b8', side: '#8fdc5a', belly: '#ffe25c', fin: '#1d7fd0', eye: '#fff0a8', spots: { count: 34, color: '#1580b8' } },
  },
  bluefin: {
    name: 'Bluefin Tuna', rarity: 3, size: [40, 100], coins: [30, 90], speed: 2.0,
    active: { dawn: 1.8, day: 0.7, dusk: 1.8, night: 1, rain: 1.2 },
    shadow: { row: 8, stretch: 1.05 },
    fight: { style: 'bulldog', moves: { run: 3, dive: 2, charge: 1 }, temper: 'late', pull: 1.34, reel: 0.55, rest: [1.3, 2.1], run: [2.2, 3.2], weave: 0.7, flip: 1.8 },
    reveal: 'gleam',
    body: {
      top: [[0, .012], [.05, .06], [.16, .12], [.34, .16], [.52, .145], [.7, .09], [.88, .028], [1, .02]],
      bottom: [[0, .012], [.05, .06], [.16, .115], [.34, .155], [.52, .14], [.7, .086], [.88, .027], [1, .02]],
      thick: .82, tail: { len: .15, spread: .21, fork: .95 },
      fins: [
        { on: 'top', from: .3, to: .48, h: .09, kind: 'sweep' }, { on: 'top', from: .54, to: .64, h: .13, kind: 'sweep' }, { on: 'bottom', from: .58, to: .68, h: .12, kind: 'sweep' }, { on: 'side', from: .28, len: .15 }],
    },
    paint: { back: '#15305e', side: '#8fb0cf', belly: '#f7fbff', fin: '#f2c53c', eye: '#ffffff', scales: true },
  },
  // ---- the mountain river
  rainbow_trout: {
    name: 'Rainbow Trout', rarity: 1, size: [8, 26], coins: [3, 10], speed: 1.4,
    active: { dawn: 1.5, day: 1.2, dusk: 1.5, night: 0.3, rain: 1.2 },
    shadow: { row: 5, stretch: 1.1 },
    fight: { style: 'sprinter', moves: { leap: 3, run: 2 }, temper: 'early', pull: 1.2, reel: 1.05, rest: [1.0, 1.7], run: [1.1, 1.8], weave: 0.9, flip: 1.4 },
    reveal: 'flourish',
    body: {
      top: [[0, .02], [.05, .055], [.16, .092], [.34, .118], [.52, .112], [.7, .084], [.88, .05], [1, .046]],
      bottom: [[0, .025], [.05, .055], [.16, .09], [.34, .112], [.52, .106], [.7, .08], [.88, .047], [1, .044]],
      thick: .56, tail: { len: .16, spread: .13, fork: .25 },
      fins: [
        { on: 'top', from: .4, to: .56, h: .1, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .46, to: .54, h: .07, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#5f8f62', side: '#cfe0cf', belly: '#fbfaf0', fin: '#8aa77a', eye: '#f0d060', band: '#f0628a', spots: { count: 95, color: '#2f4636' } },
  },
  smallmouth: {
    name: 'Smallmouth Bass', rarity: 1, size: [7, 22], coins: [3, 10], speed: 0.9,
    active: { dawn: 1.3, day: 1.2, dusk: 1.4, night: 0.5, rain: 1.3 },
    shadow: { row: 6, stretch: 1 },
    fight: { style: 'diver', moves: { leap: 2, dive: 1 }, temper: 'late', pull: 1.22, reel: 0.95, rest: [1.2, 1.9], run: [1.2, 1.9], weave: 0.6, flip: 1.6 },
    reveal: 'chomp',
    body: {
      top: [[0, .02], [.05, .065], [.16, .115], [.34, .145], [.52, .135], [.7, .1], [.88, .055], [1, .05]],
      bottom: [[0, .035], [.05, .075], [.16, .112], [.34, .13], [.52, .122], [.7, .09], [.88, .052], [1, .048]],
      thick: .6, tail: { len: .16, spread: .14, fork: .2 },
      fins: [
        { on: 'top', from: .3, to: .54, h: .075, kind: 'spiny' }, { on: 'top', from: .55, to: .76, h: .11, kind: 'soft' },
        { on: 'bottom', from: .62, to: .78, h: .09, kind: 'soft' }, { on: 'bottom', from: .3, to: .39, h: .08, kind: 'soft' }, { on: 'side', from: .3, len: .14 }],
    },
    paint: { back: '#5f5a2c', side: '#b59a48', belly: '#f3e8c4', fin: '#8d7a3c', eye: '#f0523c', bars: { count: 7, color: '#4f4622' } },
  },
  shad: {
    name: 'American Shad', rarity: 2, size: [12, 27], coins: [6, 15], speed: 1.5,
    active: { dawn: 1.8, day: 0.8, dusk: 1.7, night: 0.6, rain: 1 },
    shadow: { row: 3, stretch: 1.05 },
    fight: { style: 'sprinter', moves: { run: 3, leap: 1 }, temper: 'wild', pull: 1.26, reel: 1.0, rest: [0.9, 1.5], run: [1.5, 2.2], weave: 1.1, flip: 1.1 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.05, .06], [.16, .115], [.34, .15], [.52, .14], [.7, .095], [.88, .045], [1, .036]],
      bottom: [[0, .03], [.05, .075], [.16, .135], [.34, .175], [.52, .162], [.7, .108], [.88, .048], [1, .036]],
      thick: .38, tail: { len: .19, spread: .18, fork: .85 },
      fins: [
        { on: 'top', from: .38, to: .52, h: .1, kind: 'sweep' }, { on: 'bottom', from: .7, to: .84, h: .045, kind: 'sweep' }, { on: 'bottom', from: .44, to: .5, h: .06, kind: 'soft' }, { on: 'side', from: .27, len: .12 }],
    },
    paint: { back: '#2f7f8a', side: '#dbe8ea', belly: '#ffffff', fin: '#7fa9b0', eye: '#fff2b8', scales: true, spots: { count: 5, color: '#33505c' } },
  },
  brook_trout: {
    name: 'Brook Trout', rarity: 2, size: [6, 18], coins: [6, 16], speed: 1.1,
    active: { dawn: 1.4, day: 1, dusk: 1.3, night: 0.4, rain: 1.6 },
    shadow: { row: 0, stretch: 1.05 },
    fight: { style: 'headshake', moves: { shake: 2, dive: 1, run: 1 }, temper: 'steady', pull: 1.18, reel: 1.1, rest: [1.2, 1.9], run: [1.1, 1.7], weave: 0.7, flip: 1.3 },
    reveal: 'chameleon',
    body: {
      top: [[0, .02], [.05, .055], [.16, .092], [.34, .118], [.52, .112], [.7, .084], [.88, .05], [1, .046]],
      bottom: [[0, .025], [.05, .055], [.16, .09], [.34, .112], [.52, .106], [.7, .08], [.88, .047], [1, .044]],
      thick: .6, tail: { len: .15, spread: .13, fork: .05 },
      fins: [
        { on: 'top', from: .4, to: .56, h: .1, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .46, to: .54, h: .07, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#2f5a4c', side: '#5f8f7a', belly: '#ff9a4a', fin: '#f0703a', eye: '#f7e08a', spots: { count: 44, color: '#e8483a', ring: '#a9cfe8' } },
  },
  brown_trout: {
    name: 'Brown Trout', rarity: 3, size: [10, 34], coins: [10, 32], speed: 0.8,
    active: { dawn: 1.4, day: 0.35, dusk: 1.9, night: 2.1, rain: 1.6 },
    shadow: { row: 0, stretch: 1.25 },
    fight: { style: 'bulldog', moves: { dive: 2, run: 1, sulk: 1 }, temper: 'late', pull: 1.28, reel: 0.8, rest: [1.4, 2.2], run: [1.8, 2.7], weave: 0.6, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.05, .06], [.16, .102], [.34, .13], [.52, .124], [.7, .094], [.88, .058], [1, .054]],
      bottom: [[0, .03], [.05, .064], [.16, .1], [.34, .125], [.52, .118], [.7, .09], [.88, .055], [1, .052]],
      thick: .6, teeth: true, tail: { len: .15, spread: .13, fork: 0 },
      fins: [
        { on: 'top', from: .4, to: .56, h: .1, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .46, to: .54, h: .07, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#6b4a24', side: '#d69a3c', belly: '#ffe9ae', fin: '#b9782e', eye: '#fff0b8', spots: { count: 40, color: '#4a2a1c', ring: '#f3cf86' } },
  },
  golden_trout: {
    name: 'Golden Trout', rarity: 3, size: [7, 22], coins: [14, 36], speed: 1.3,
    active: { dawn: 1.2, day: 2, dusk: 0.8, night: 0.1, rain: 0.5 },
    shadow: { row: 2, stretch: 1.1 },
    fight: { style: 'sprinter', moves: { run: 2, leap: 1, charge: 1 }, temper: 'early', pull: 1.28, reel: 1.0, rest: [0.9, 1.5], run: [1.5, 2.3], weave: 1.1, flip: 1.1 },
    reveal: 'flourish',
    body: {
      top: [[0, .02], [.05, .055], [.16, .092], [.34, .118], [.52, .112], [.7, .084], [.88, .05], [1, .046]],
      bottom: [[0, .025], [.05, .055], [.16, .09], [.34, .112], [.52, .106], [.7, .08], [.88, .047], [1, .044]],
      thick: .56, tail: { len: .16, spread: .135, fork: .2 },
      fins: [
        { on: 'top', from: .4, to: .56, h: .1, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .46, to: .54, h: .07, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#d99a1e', side: '#ffd34d', belly: '#fff2b0', fin: '#f28c2e', eye: '#ffffff', band: '#ee5a3a', spots: { count: 16, color: '#5a4320' } },
  },
  // ---- the mountain lake
  yellow_perch: {
    name: 'Yellow Perch', rarity: 1, size: [5, 15], coins: [2, 7], speed: 0.8,
    active: { dawn: 1.3, day: 1.4, dusk: 1.2, night: 0.3, rain: 1 },
    shadow: { row: 6, stretch: 1 },
    fight: { style: 'headshake', moves: { shake: 3, run: 1 }, temper: 'steady', pull: 1.08, reel: 1.2, rest: [1.4, 2.2], run: [.8, 1.3], weave: 0.5, flip: 0 },
    reveal: 'flourish',
    body: {
      top: [[0, .015], [.05, .05], [.16, .11], [.3, .152], [.5, .138], [.7, .092], [.88, .048], [1, .042]],
      bottom: [[0, .025], [.05, .055], [.16, .095], [.34, .118], [.52, .112], [.7, .08], [.88, .045], [1, .04]],
      thick: .56, tail: { len: .15, spread: .12, fork: .3 },
      fins: [
        { on: 'top', from: .26, to: .56, h: .12, kind: 'spiny' }, { on: 'top', from: .6, to: .8, h: .085, kind: 'soft' },
        { on: 'bottom', from: .64, to: .78, h: .09, kind: 'soft' }, { on: 'bottom', from: .3, to: .39, h: .09, kind: 'soft' }, { on: 'side', from: .29, len: .12 }],
    },
    paint: { back: '#5b6a2c', side: '#d9b13c', belly: '#fbf0cc', fin: '#d9702e', eye: '#f2d066', bars: { count: 6, color: '#3c4a20' } },
  },
  walleye: {
    name: 'Walleye', rarity: 2, size: [12, 32], coins: [9, 24], speed: 0.8,
    active: { dawn: 1.8, day: 0.3, dusk: 2.2, night: 1.7, rain: 1.8 },
    shadow: { row: 0, stretch: 1.25 },
    fight: { style: 'bulldog', moves: { shake: 2, sulk: 1 }, temper: 'late', pull: 1.18, reel: 0.95, rest: [1.4, 2.3], run: [1.3, 2], weave: 0.4, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .018], [.05, .05], [.16, .088], [.34, .112], [.52, .105], [.7, .08], [.88, .047], [1, .042]],
      bottom: [[0, .025], [.05, .052], [.16, .08], [.34, .1], [.52, .094], [.7, .072], [.88, .044], [1, .04]],
      thick: .64, teeth: true, tail: { len: .15, spread: .125, fork: .4 },
      fins: [
        { on: 'top', from: .28, to: .52, h: .105, kind: 'spiny' }, { on: 'top', from: .58, to: .78, h: .09, kind: 'soft' },
        { on: 'bottom', from: .62, to: .76, h: .08, kind: 'soft' }, { on: 'bottom', from: .28, to: .37, h: .08, kind: 'soft' }, { on: 'side', from: .27, len: .12 }],
    },
    paint: { back: '#4d4a24', side: '#b8963c', belly: '#f6efd8', fin: '#a88a44', eye: '#cfe6e2', flecks: { color: '#5a4c1e' } },
  },
  burbot: {
    name: 'Burbot', rarity: 2, size: [14, 36], coins: [10, 26], speed: 0.45,
    active: { dawn: 0.6, day: 0.08, dusk: 0.9, night: 2.8, rain: 1.5 },
    shadow: { row: 9, stretch: 1.3 },
    fight: { style: 'spinner', moves: { sulk: 2, dive: 1 }, temper: 'steady', pull: 1.12, reel: 0.95, rest: [1.6, 2.4], run: [1.1, 1.7], weave: 0.7, flip: 0 },
    reveal: 'chameleon',
    body: {
      top: [[0, .03], [.05, .062], [.16, .092], [.3, .1], [.5, .084], [.7, .064], [.88, .042], [1, .03]],
      bottom: [[0, .035], [.05, .062], [.16, .09], [.32, .112], [.5, .088], [.7, .06], [.88, .038], [1, .028]],
      thick: .9, tail: { len: .09, spread: .065, fork: -.6 }, barbels: [[.055, .085]],
      fins: [
        { on: 'top', from: .32, to: .4, h: .05, kind: 'soft' }, { on: 'top', from: .44, to: .98, h: .062, kind: 'fringe' }, { on: 'bottom', from: .5, to: .98, h: .055, kind: 'fringe' }, { on: 'side', from: .24, len: .13 }],
    },
    paint: { back: '#4a3f26', side: '#94793c', belly: '#eadfb8', fin: '#7d6534', eye: '#e8d48a', spots: { count: 60, color: '#33290f', ring: '#a98c4a' } },
  },
  northern_pike: {
    name: 'Northern Pike', rarity: 3, size: [20, 52], coins: [14, 40], speed: 0.7,
    active: { dawn: 1.6, day: 1.1, dusk: 1.3, night: 0.3, rain: 1.4 },
    shadow: { row: 2, stretch: 1.3 },
    fight: { style: 'sprinter', moves: { charge: 2, run: 1, shake: 1 }, temper: 'late', pull: 1.32, reel: 0.8, rest: [1.6, 2.6], run: [1.5, 2.4], weave: 0.9, flip: 1.5 },
    reveal: 'chomp',
    body: {
      top: [[0, .012], [.06, .02], [.14, .036], [.22, .07], [.36, .088], [.6, .088], [.76, .074], [.9, .042], [1, .036]],
      bottom: [[0, .022], [.06, .034], [.14, .05], [.22, .072], [.36, .088], [.6, .086], [.76, .068], [.9, .04], [1, .034]],
      thick: .72, teeth: true, tail: { len: .13, spread: .12, fork: .45 },
      fins: [
        { on: 'top', from: .74, to: .9, h: .1, kind: 'soft' }, { on: 'bottom', from: .75, to: .89, h: .09, kind: 'soft' },
        { on: 'bottom', from: .5, to: .57, h: .065, kind: 'soft' }, { on: 'side', from: .27, len: .09 }],
    },
    paint: { back: '#3d5a34', side: '#6f8f4a', belly: '#f2eed2', fin: '#b0713c', eye: '#f0c84a', flecks: { color: '#e6e8ac' } },
  },
  lake_trout: {
    name: 'Lake Trout', rarity: 3, size: [16, 44], coins: [14, 40], speed: 0.7,
    active: { dawn: 1.4, day: 0.8, dusk: 1.4, night: 0.9, rain: 1.3 },
    shadow: { row: 0, stretch: 1.3 },
    fight: { style: 'bulldog', moves: { dive: 2, sulk: 1, shake: 1 }, temper: 'late', pull: 1.3, reel: 0.72, rest: [1.5, 2.3], run: [2, 3], weave: 0.4, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.05, .055], [.16, .098], [.34, .125], [.52, .118], [.7, .088], [.88, .05], [1, .044]],
      bottom: [[0, .03], [.05, .06], [.16, .1], [.34, .126], [.52, .118], [.7, .086], [.88, .048], [1, .042]],
      thick: .62, teeth: true, tail: { len: .16, spread: .135, fork: .55 },
      fins: [
        { on: 'top', from: .42, to: .56, h: .095, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .08, kind: 'soft' }, { on: 'bottom', from: .47, to: .55, h: .07, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#33463f', side: '#6d8478', belly: '#eceadb', fin: '#a8743f', eye: '#e8cf80', spots: { count: 70, color: '#d8dcc0', ring: '#5c7468' } },
  },
  arctic_char: {
    name: 'Arctic Char', rarity: 3, size: [12, 32], coins: [20, 52], speed: 1.0,
    active: { dawn: 1.2, day: 1, dusk: 1.2, night: 1.3, rain: 1.1 },
    shadow: { row: 0, stretch: 1.25 },
    fight: { style: 'sprinter', moves: { run: 3, dive: 1, charge: 1 }, temper: 'late', pull: 1.3, reel: 0.85, rest: [1.2, 1.9], run: [1.5, 2.3], weave: 0.9, flip: 1.3 },
    reveal: 'flourish',
    body: {
      top: [[0, .02], [.05, .058], [.16, .1], [.34, .128], [.52, .12], [.7, .088], [.88, .048], [1, .042]],
      bottom: [[0, .032], [.05, .062], [.16, .1], [.34, .128], [.52, .12], [.7, .086], [.88, .046], [1, .04]],
      thick: .6, tail: { len: .16, spread: .135, fork: .35 },
      fins: [
        { on: 'top', from: .42, to: .56, h: .1, kind: 'soft' }, { on: 'top', from: .8, to: .86, h: .045, kind: 'soft' },
        { on: 'bottom', from: .68, to: .8, h: .085, kind: 'soft' }, { on: 'bottom', from: .47, to: .55, h: .075, kind: 'soft' }, { on: 'side', from: .28, len: .125 }],
    },
    paint: { back: '#2f4d5c', side: '#cf6a3a', belly: '#f08a3c', fin: '#d8552c', eye: '#f6e6a8', spots: { count: 36, color: '#f6cfa0' } },
  },
  lake_sturgeon: {
    name: 'Lake Sturgeon', rarity: 4, size: [40, 84], coins: [60, 140], speed: 0.4,
    active: { dawn: 1.1, day: 0.7, dusk: 1.3, night: 1.6, rain: 1.3 },
    shadow: { row: 8, stretch: 1.25 },
    fight: { style: 'bulldog', moves: { sulk: 3, run: 1, leap: 1 }, temper: 'steady', pull: 1.3, reel: 0.55, rest: [1.8, 2.8], run: [2.2, 3.4], weave: 0.35, flip: 0 },
    reveal: 'gleam',
    body: {
      top: [[0, .006], [.06, .024], [.14, .062], [.24, .092], [.38, .098], [.58, .084], [.78, .054], [.92, .03], [1, .026]],
      bottom: [[0, .014], [.06, .032], [.14, .058], [.26, .074], [.42, .076], [.6, .066], [.78, .044], [.92, .028], [1, .024]],
      thick: .82, tail: { len: .16, spread: .12, fork: .62 }, barbels: [[.075, .05], [.095, .05]],
      fins: [
        { on: 'top', from: .18, to: .74, h: .026, kind: 'spiny' }, { on: 'top', from: .77, to: .88, h: .08, kind: 'sweep' }, { on: 'bottom', from: .78, to: .87, h: .065, kind: 'soft' },
        { on: 'bottom', from: .62, to: .69, h: .055, kind: 'soft' }, { on: 'side', from: .24, len: .13 }],
    },
    paint: { back: '#4a4a40', side: '#7d7a64', belly: '#efe8d2', fin: '#5f5c4c', eye: '#d8c890', stripes: { count: 2, color: '#c9c2a0' } },
  },
  // ---- the swamp and its lagoon
  mangrove_snapper: {
    name: 'Mangrove Snapper', rarity: 1, size: [8, 22], coins: [3, 9], speed: 0.9,
    active: { dawn: 1.2, day: 1.2, dusk: 1.4, night: 1.1, rain: 1 },
    shadow: { row: 3, stretch: 1 },
    fight: { style: 'diver', moves: { dive: 3, charge: 1 }, temper: 'early', pull: 1.18, reel: 1.05, rest: [1.2, 2], run: [1, 1.6], weave: 0.5, flip: 0 },
    reveal: 'chomp',
    body: {
      top: [[0, .02], [.05, .055], [.16, .115], [.3, .158], [.5, .145], [.7, .098], [.88, .05], [1, .044]],
      bottom: [[0, .03], [.05, .06], [.16, .092], [.34, .112], [.52, .106], [.7, .08], [.88, .046], [1, .042]],
      thick: .52, teeth: true, tail: { len: .16, spread: .13, fork: .25 },
      fins: [
        { on: 'top', from: .28, to: .6, h: .09, kind: 'spiny' }, { on: 'top', from: .6, to: .8, h: .08, kind: 'soft' },
        { on: 'bottom', from: .62, to: .76, h: .09, kind: 'soft' }, { on: 'bottom', from: .3, to: .39, h: .09, kind: 'soft' }, { on: 'side', from: .29, len: .15 }],
    },
    paint: { back: '#6a4438', side: '#b97a5c', belly: '#f0dcc8', fin: '#a8553c', eye: '#d8583c', scales: true, flecks: { color: '#7d4a38' } },
  },
  mayan_cichlid: {
    name: 'Mayan Cichlid', rarity: 1, size: [5, 13], coins: [3, 8], speed: 0.7,
    active: { dawn: 1.1, day: 1.6, dusk: 1, night: 0.2, rain: 0.9 },
    shadow: { row: 6, stretch: .95 },
    fight: { style: 'spinner', moves: { run: 2, shake: 1 }, temper: 'wild', pull: 1.08, reel: 1.2, rest: [1.4, 2.2], run: [.8, 1.3], weave: 0.6, flip: 0 },
    reveal: 'flourish',
    body: {
      top: [[0, .025], [.05, .07], [.16, .145], [.32, .19], [.5, .178], [.7, .12], [.88, .06], [1, .052]],
      bottom: [[0, .03], [.05, .07], [.16, .12], [.34, .148], [.52, .14], [.7, .1], [.88, .056], [1, .05]],
      thick: .44, tail: { len: .15, spread: .12, fork: -.25 },
      fins: [
        { on: 'top', from: .24, to: .9, h: .1, kind: 'fringe' }, { on: 'bottom', from: .52, to: .88, h: .09, kind: 'fringe' }, { on: 'bottom', from: .3, to: .39, h: .12, kind: 'soft' }, { on: 'side', from: .3, len: .14 }],
    },
    paint: { back: '#5f6a3c', side: '#c9a552', belly: '#e08a5c', fin: '#4f8f92', eye: '#4fc4b8', bars: { count: 6, color: '#3f4a30' } },
  },
  snook: {
    name: 'Snook', rarity: 2, size: [16, 44], coins: [9, 26], speed: 1.2,
    active: { dawn: 1.8, day: 0.6, dusk: 2, night: 1.6, rain: 1.4 },
    shadow: { row: 5, stretch: 1.2 },
    fight: { style: 'sprinter', moves: { leap: 2, dive: 1, run: 1 }, temper: 'early', pull: 1.27, reel: 0.95, rest: [1.1, 1.8], run: [1.4, 2.2], weave: 0.9, flip: 1.4 },
    reveal: 'gleam',
    body: {
      top: [[0, .012], [.06, .03], [.16, .062], [.3, .112], [.46, .118], [.66, .088], [.86, .046], [1, .04]],
      bottom: [[0, .03], [.05, .05], [.16, .076], [.32, .098], [.52, .094], [.7, .07], [.88, .042], [1, .038]],
      thick: .58, tail: { len: .18, spread: .15, fork: .55 },
      fins: [
        { on: 'top', from: .34, to: .5, h: .11, kind: 'spiny' }, { on: 'top', from: .58, to: .76, h: .095, kind: 'soft' },
        { on: 'bottom', from: .62, to: .74, h: .1, kind: 'soft' }, { on: 'bottom', from: .3, to: .39, h: .085, kind: 'soft' }, { on: 'side', from: .28, len: .12 }],
    },
    paint: { back: '#5c6448', side: '#d8cfa4', belly: '#fbf7ea', fin: '#d9b34a', eye: '#ecc94f', stripes: { count: 1, color: '#22292a' }, scales: true },
  },
  peacock_bass: {
    name: 'Peacock Bass', rarity: 3, size: [11, 30], coins: [14, 36], speed: 1.3,
    active: { dawn: 1.2, day: 2, dusk: 0.8, night: 0.1, rain: 0.7 },
    shadow: { row: 6, stretch: 1.1 },
    fight: { style: 'bulldog', moves: { run: 2, leap: 1, dive: 1 }, temper: 'wild', pull: 1.32, reel: 0.85, rest: [1, 1.7], run: [1.6, 2.5], weave: 0.8, flip: 1.4 },
    reveal: 'flourish',
    body: {
      top: [[0, .025], [.05, .075], [.14, .14], [.3, .165], [.5, .15], [.7, .11], [.88, .064], [1, .058]],
      bottom: [[0, .04], [.05, .082], [.16, .12], [.34, .135], [.52, .126], [.7, .096], [.88, .06], [1, .054]],
      thick: .58, tail: { len: .16, spread: .14, fork: -.15 },
      fins: [
        { on: 'top', from: .28, to: .56, h: .1, kind: 'spiny' }, { on: 'top', from: .58, to: .84, h: .12, kind: 'soft' },
        { on: 'bottom', from: .62, to: .82, h: .1, kind: 'soft' }, { on: 'bottom', from: .3, to: .4, h: .12, kind: 'soft' }, { on: 'side', from: .29, len: .15 }],
    },
    paint: { back: '#4a6a2c', side: '#d9b936', belly: '#f2a03c', fin: '#d8552c', eye: '#e23c28', bars: { count: 3, color: '#26301c' }, flecks: { color: '#f2df8a' } },
  },
  tarpon: {
    name: 'Tarpon', rarity: 3, size: [30, 88], coins: [26, 78], speed: 1.5,
    active: { dawn: 1.9, day: 0.9, dusk: 1.7, night: 1.3, rain: 1.2 },
    shadow: { row: 8, stretch: 1.15 },
    fight: { style: 'sprinter', moves: { leap: 4, run: 1 }, temper: 'early', pull: 1.34, reel: 0.65, rest: [1.2, 1.9], run: [2, 3], weave: 1, flip: 1.3 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.05, .05], [.16, .085], [.34, .12], [.5, .122], [.7, .09], [.88, .042], [1, .034]],
      bottom: [[0, .06], [.05, .085], [.16, .118], [.34, .142], [.52, .13], [.7, .088], [.88, .04], [1, .032]],
      thick: .42, tail: { len: .2, spread: .2, fork: .85 },
      fins: [
        { on: 'top', from: .46, to: .58, h: .13, kind: 'sweep' }, { on: 'bottom', from: .66, to: .82, h: .11, kind: 'sweep' }, { on: 'bottom', from: .46, to: .53, h: .07, kind: 'soft' }, { on: 'side', from: .27, len: .13 }],
    },
    paint: { back: '#2f5a5c', side: '#cfdfe0', belly: '#fbfdfb', fin: '#6f9294', eye: '#f2e6b0', scales: true, flecks: { color: '#ffffff' } },
  },
  electric_eel: {
    name: 'Electric Eel', rarity: 3, size: [28, 74], coins: [16, 44], speed: 0.6,
    active: { dawn: 1, day: 0.6, dusk: 1.6, night: 2, rain: 1.7 },
    shadow: { row: 9, stretch: 1.4 },
    fight: { style: 'spinner', moves: { charge: 2, sulk: 1, shake: 1 }, temper: 'wild', pull: 1.24, reel: 0.8, rest: [1.6, 2.4], run: [1.2, 1.9], weave: 0.9, flip: 0 },
    reveal: 'chameleon',
    body: {
      top: [[0, .025], [.04, .05], [.1, .064], [.24, .062], [.5, .056], [.75, .044], [.92, .028], [1, .018]],
      bottom: [[0, .035], [.04, .056], [.1, .068], [.24, .066], [.5, .058], [.75, .042], [.92, .024], [1, .014]],
      thick: 1, tail: { len: .05, spread: .03, fork: -.8 },
      fins: [
        { on: 'bottom', from: .2, to: .99, h: .05, kind: 'fringe' }, { on: 'side', from: .13, len: .055 }],
    },
    paint: { back: '#3a3a34', side: '#5f5a48', belly: '#dc8a3c', fin: '#4a4438', eye: '#8fe0d8', flecks: { color: '#8a8462' } },
  },
  alligator_gar: {
    name: 'Alligator Gar', rarity: 3, size: [32, 84], coins: [24, 68], speed: 0.5,
    active: { dawn: 1.2, day: 1.3, dusk: 1.4, night: 1, rain: 0.8 },
    shadow: { row: 2, stretch: 1.35 },
    fight: { style: 'bulldog', moves: { shake: 2, leap: 1, sulk: 1 }, temper: 'late', pull: 1.32, reel: 0.65, rest: [1.7, 2.6], run: [1.9, 2.9], weave: 0.5, flip: 1.8 },
    reveal: 'chomp',
    body: {
      top: [[0, .02], [.06, .024], [.13, .03], [.2, .06], [.32, .088], [.6, .088], [.78, .072], [.9, .05], [1, .044]],
      bottom: [[0, .022], [.06, .028], [.13, .038], [.2, .064], [.32, .084], [.6, .084], [.78, .066], [.9, .046], [1, .04]],
      thick: .86, teeth: true, tail: { len: .12, spread: .1, fork: -.5 },
      fins: [
        { on: 'top', from: .8, to: .91, h: .085, kind: 'soft' }, { on: 'bottom', from: .78, to: .89, h: .08, kind: 'soft' }, { on: 'bottom', from: .5, to: .57, h: .06, kind: 'soft' }, { on: 'side', from: .26, len: .09 }],
    },
    paint: { back: '#4c5138', side: '#8a8658', belly: '#ece4c4', fin: '#7a5a3a', eye: '#d8b04a', scales: true, spots: { count: 34, color: '#3a3c28' } },
  },
  arapaima: {
    name: 'Arapaima', rarity: 4, size: [55, 108], coins: [80, 180], speed: 0.6,
    active: { dawn: 1.4, day: 0.9, dusk: 1.4, night: 1.1, rain: 1.2 },
    shadow: { row: 0, stretch: 1.4 },
    fight: { style: 'bulldog', moves: { leap: 2, sulk: 1, charge: 1 }, temper: 'late', pull: 1.32, reel: 0.5, rest: [1.7, 2.6], run: [2.3, 3.4], weave: 0.6, flip: 1.9 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.06, .042], [.14, .058], [.28, .088], [.46, .1], [.66, .094], [.84, .066], [1, .04]],
      bottom: [[0, .034], [.06, .054], [.14, .074], [.28, .096], [.46, .1], [.66, .09], [.84, .06], [1, .036]],
      thick: .76, tail: { len: .1, spread: .07, fork: -.6 },
      fins: [
        { on: 'top', from: .64, to: .97, h: .085, kind: 'fringe' }, { on: 'bottom', from: .66, to: .97, h: .08, kind: 'fringe' }, { on: 'bottom', from: .5, to: .56, h: .06, kind: 'soft' }, { on: 'side', from: .22, len: .12 }],
    },
    paint: { back: '#3f5a50', side: '#8fa88e', belly: '#e9d8c0', fin: '#a83c30', eye: '#f0c45a', scales: true, flecks: { color: '#d8432f' } },
  },

  // ---- the reef round the volcanic island
  parrotfish: {
    name: 'Parrotfish', rarity: 1, size: [8, 22], coins: [5, 13], speed: 0.9,
    active: { dawn: 1.2, day: 1.8, dusk: 0.9, night: 0.2, rain: 0.8 },
    shadow: { row: 6, stretch: 1.05 },
    fight: { style: 'spinner', moves: { dive: 2, run: 1 }, temper: 'early', pull: 1.12, reel: 1.1, rest: [1.5, 2.4], run: [1, 1.7], weave: 0.9, flip: 0 },
    reveal: 'chomp',
    body: {
      top: [[0, .045], [.05, .095], [.15, .145], [.32, .17], [.52, .155], [.72, .11], [.88, .07], [1, .064]],
      bottom: [[0, .04], [.05, .08], [.16, .125], [.34, .15], [.54, .14], [.72, .1], [.88, .066], [1, .06]],
      thick: .5, tail: { len: .16, spread: .16, fork: .12 },
      fins: [
        { on: 'top', from: .22, to: .9, h: .07, kind: 'fringe' }, { on: 'bottom', from: .52, to: .88, h: .06, kind: 'fringe' }, { on: 'bottom', from: .3, to: .39, h: .1, kind: 'soft' }, { on: 'side', from: .27, len: .14 }],
    },
    paint: { back: '#1f7f86', side: '#3fb7a8', belly: '#f0b48a', fin: '#d8568a', eye: '#f2c64f', scales: true, band: '#e77f9a', flecks: { color: '#8fe3c8' } },
  },
  butterflyfish: {
    name: 'Threadfin Butterflyfish', rarity: 1, size: [4, 9], coins: [4, 9], speed: 1,
    active: { dawn: 1, day: 1.8, dusk: 0.8, night: 0.1, rain: 0.7 },
    shadow: { row: 6, stretch: .85 },
    fight: { style: 'spinner', moves: { run: 2, charge: 1 }, temper: 'wild', pull: 1.05, reel: 1.3, rest: [1.6, 2.4], run: [.8, 1.3], weave: 1.1, flip: 0 },
    reveal: 'flourish',
    body: {
      top: [[0, .012], [.05, .03], [.12, .09], [.25, .2], [.42, .25], [.62, .235], [.8, .15], [.92, .06], [1, .045]],
      bottom: [[0, .018], [.05, .034], [.12, .085], [.25, .175], [.42, .225], [.62, .22], [.8, .14], [.92, .056], [1, .042]],
      thick: .28, tail: { len: .13, spread: .1, fork: 0 },
      fins: [
        { on: 'top', from: .3, to: .92, h: .09, kind: 'spiny' }, { on: 'bottom', from: .52, to: .92, h: .09, kind: 'soft' }, { on: 'bottom', from: .28, to: .36, h: .1, kind: 'soft' }, { on: 'side', from: .32, len: .11 }],
    },
    paint: { back: '#e7b52f', side: '#f6efd9', belly: '#fffaf0', fin: '#eebf38', eye: '#2a2a2e', bars: { count: 6, color: '#6a6f7a' } },
  },
  clown_triggerfish: {
    name: 'Clown Triggerfish', rarity: 2, size: [8, 20], coins: [10, 24], speed: 0.8,
    active: { dawn: 0.9, day: 1.8, dusk: 0.9, night: 0.1, rain: 0.8 },
    shadow: { row: 6, stretch: .95 },
    fight: { style: 'bulldog', moves: { charge: 2, dive: 1, shake: 1 }, temper: 'wild', pull: 1.22, reel: 0.95, rest: [1.2, 2], run: [1.3, 2.1], weave: 0.7, flip: 1.6 },
    reveal: 'chomp',
    body: {
      top: [[0, .02], [.05, .055], [.16, .12], [.32, .185], [.48, .2], [.66, .165], [.82, .09], [.93, .05], [1, .046]],
      bottom: [[0, .035], [.05, .075], [.18, .145], [.36, .2], [.5, .205], [.66, .165], [.82, .088], [.93, .048], [1, .044]],
      thick: .4, tail: { len: .14, spread: .13, fork: -.2 },
      fins: [
        { on: 'top', from: .3, to: .42, h: .12, kind: 'spiny' }, { on: 'top', from: .56, to: .86, h: .12, kind: 'soft' }, { on: 'bottom', from: .58, to: .86, h: .11, kind: 'soft' }, { on: 'side', from: .34, len: .08 }],
    },
    paint: { back: '#4a4326', side: '#1f2228', belly: '#17191f', fin: '#e6b93a', eye: '#f3ead0', spots: { count: 26, color: '#f6f1e2', ring: '#17191f' }, crown: '#d9b244' },
  },
  coral_grouper: {
    name: 'Coral Grouper', rarity: 2, size: [12, 34], coins: [10, 28], speed: 0.8,
    active: { dawn: 1.7, day: 0.9, dusk: 1.8, night: 0.9, rain: 1.2 },
    shadow: { row: 0, stretch: 1.05 },
    fight: { style: 'bulldog', moves: { dive: 3, sulk: 2 }, temper: 'early', pull: 1.26, reel: 0.85, rest: [1.5, 2.4], run: [1.6, 2.5], weave: 0.5, flip: 1.6 },
    reveal: 'gleam',
    body: {
      top: [[0, .02], [.06, .06], [.16, .11], [.32, .145], [.52, .14], [.7, .108], [.88, .066], [1, .06]],
      bottom: [[0, .045], [.06, .085], [.18, .118], [.36, .135], [.54, .126], [.72, .1], [.88, .062], [1, .056]],
      thick: .56, tail: { len: .15, spread: .13, fork: -.25 },
      fins: [
        { on: 'top', from: .28, to: .6, h: .1, kind: 'spiny' }, { on: 'top', from: .6, to: .86, h: .11, kind: 'soft' }, { on: 'bottom', from: .64, to: .84, h: .1, kind: 'soft' }, { on: 'bottom', from: .3, to: .4, h: .11, kind: 'soft' }, { on: 'side', from: .28, len: .15 }],
    },
    paint: { back: '#8f2a22', side: '#d3492f', belly: '#ec8a5c', fin: '#a8322a', eye: '#f2c14e', spots: { count: 70, color: '#7fc8ef' } },
  },
  moray_eel: {
    name: 'Moray Eel', rarity: 2, size: [24, 60], coins: [14, 36], speed: 0.6,
    active: { dawn: 1.1, day: 0.4, dusk: 1.7, night: 2, rain: 1.2 },
    shadow: { row: 9, stretch: 1.35 },
    fight: { style: 'spinner', moves: { dive: 2, shake: 1, sulk: 1 }, temper: 'late', pull: 1.24, reel: 0.85, rest: [1.6, 2.5], run: [1.3, 2], weave: 1, flip: 0 },
    reveal: 'chomp', teeth: true,
    body: {
      top: [[0, .02], [.04, .042], [.1, .068], [.18, .082], [.34, .074], [.6, .062], [.82, .044], [.94, .028], [1, .018]],
      bottom: [[0, .03], [.04, .052], [.1, .07], [.18, .076], [.34, .072], [.6, .06], [.82, .04], [.94, .022], [1, .014]],
      thick: .72, tail: { len: .05, spread: .03, fork: -.8 },
      fins: [
        { on: 'top', from: .14, to: .99, h: .055, kind: 'fringe' }, { on: 'bottom', from: .45, to: .99, h: .035, kind: 'fringe' }],
    },
    paint: { back: '#5a4a24', side: '#c79a3c', belly: '#e6cf8a', fin: '#8a7436', eye: '#f7f0d8', spots: { count: 60, color: '#3a2f1c', ring: '#d9b45a' } },
  },
  barracuda: {
    name: 'Great Barracuda', rarity: 2, size: [20, 58], coins: [12, 34], speed: 1.6,
    active: { dawn: 1.6, day: 1.3, dusk: 1.6, night: 0.4, rain: 0.9 },
    shadow: { row: 2, stretch: 1.35 },
    fight: { style: 'sprinter', moves: { run: 3, charge: 1, leap: 1 }, temper: 'early', pull: 1.3, reel: 0.85, rest: [1.3, 2], run: [1.5, 2.4], weave: 0.7, flip: 1.7 },
    reveal: 'chomp', teeth: true,
    body: {
      top: [[0, .012], [.06, .026], [.14, .044], [.26, .062], [.46, .068], [.66, .062], [.86, .04], [1, .032]],
      bottom: [[0, .03], [.06, .044], [.14, .056], [.26, .068], [.46, .07], [.66, .062], [.86, .038], [1, .03]],
      thick: .72, tail: { len: .17, spread: .14, fork: .7 },
      fins: [
        { on: 'top', from: .42, to: .5, h: .07, kind: 'sweep' }, { on: 'top', from: .7, to: .8, h: .08, kind: 'sweep' }, { on: 'bottom', from: .7, to: .8, h: .075, kind: 'sweep' }, { on: 'bottom', from: .36, to: .42, h: .05, kind: 'soft' }, { on: 'side', from: .29, len: .08 }],
    },
    paint: { back: '#4a5f66', side: '#c9d6d6', belly: '#f8faf6', fin: '#4f5f64', eye: '#f0e2a0', bars: { count: 6, color: '#5a6f74' }, scales: true },
  },
  giant_trevally: {
    name: 'Giant Trevally', rarity: 3, size: [22, 66], coins: [24, 72], speed: 1.5,
    active: { dawn: 1.8, day: 1, dusk: 1.8, night: 0.8, rain: 1.2 },
    shadow: { row: 7, stretch: 1.1 },
    fight: { style: 'sprinter', moves: { run: 3, dive: 1 }, temper: 'steady', pull: 1.35, reel: 0.65, rest: [1.1, 1.8], run: [2, 3.1], weave: 0.8, flip: 1.3 },
    reveal: 'gleam',
    body: {
      top: [[0, .035], [.05, .095], [.14, .15], [.3, .175], [.48, .16], [.68, .1], [.86, .036], [1, .022]],
      bottom: [[0, .05], [.05, .08], [.16, .115], [.32, .14], [.5, .138], [.68, .092], [.86, .034], [1, .02]],
      thick: .46, tail: { len: .19, spread: .2, fork: .85 },
      fins: [
        { on: 'top', from: .34, to: .46, h: .07, kind: 'spiny' }, { on: 'top', from: .5, to: .82, h: .13, kind: 'sweep' }, { on: 'bottom', from: .54, to: .82, h: .12, kind: 'sweep' }, { on: 'side', from: .28, len: .18 }],
    },
    paint: { back: '#4a5058', side: '#a9b3b6', belly: '#eef0ea', fin: '#3a3f46', eye: '#e6d08a', scales: true, flecks: { color: '#3f464c' } },
  },
  coelacanth: {
    name: 'Coelacanth', rarity: 4, size: [38, 72], coins: [80, 170], speed: 0.5,
    active: { dawn: 1.1, day: 0.7, dusk: 1.4, night: 1.9, rain: 1.2 },
    shadow: { row: 0, stretch: 1.3 },
    fight: { style: 'bulldog', moves: { sulk: 2, dive: 1 }, temper: 'late', pull: 1.34, reel: 0.55, rest: [1.5, 2.4], run: [2.1, 3.2], weave: 0.6, flip: 1.8 },
    reveal: 'flourish',
    body: {
      top: [[0, .03], [.05, .066], [.14, .1], [.3, .126], [.5, .13], [.7, .118], [.86, .092], [1, .074]],
      bottom: [[0, .05], [.05, .08], [.16, .11], [.32, .13], [.5, .132], [.7, .116], [.86, .09], [1, .07]],
      thick: .62, tail: { len: .15, spread: .12, fork: -.7 },
      fins: [
        { on: 'top', from: .32, to: .42, h: .13, kind: 'spiny' }, { on: 'top', from: .62, to: .72, h: .14, kind: 'soft' }, { on: 'top', from: .84, to: .99, h: .07, kind: 'fringe' },
        { on: 'bottom', from: .46, to: .55, h: .14, kind: 'soft' }, { on: 'bottom', from: .68, to: .78, h: .14, kind: 'soft' }, { on: 'bottom', from: .84, to: .99, h: .065, kind: 'fringe' }, { on: 'side', from: .28, len: .19 }],
    },
    paint: { back: '#1c2f52', side: '#33558a', belly: '#5a7bab', fin: '#24406e', eye: '#d8f0d0', scales: true, spots: { count: 30, color: '#e6ecf2' } },
  },
};
// Medals for size, judged against the biggest of its kind: bronze, silver, gold.
export const MEDALS = [.35, .65, .9];
export const medal = (id, inches) => { const [a, b] = FISH[id].size, p = (inches - a) / (b - a); return MEDALS.filter(m => p >= m).length; };
