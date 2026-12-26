// The mountain river valley, west of the back bay. The river itself is the list of `course` points:
// everything else (banks, walls, water, current, where fish lie) follows from it.
export const RIVER = {
  id: 'river',
  // From the cliff down to the bay: [x, z, half-width, depth, speed of the current]. Wide, deep and slow makes a pool.
  course: [
    [-93, -117, 2.4, .9, 1.6], [-92, -102, 7.2, 1.9, .4], [-89, -91, 4.6, 1.2, .9], [-95, -81, 3.1, .37, 1.5],
    [-97, -70, 5.8, 1.5, .5], [-89, -61, 3.2, .9, 1.4], [-80, -53, 6.2, 1.6, .5], [-80, -41, 3.6, .95, 1.2],
    [-88, -32, 3.1, .8, 1.9], [-95, -22, 6.6, 1.7, .4], [-91, -11, 3.4, .85, 1.3], [-81, -3, 6.6, 1.5, .5],
    [-69, 3, 3.1, .7, 1.4], [-57, 7, 4.2, 1.1, .7], [-46, 8.5, 4.4, 1.2, .4], [-34, 9, 5, 1.3, .15],
  ],
  // Where the water steps down: [course point (4.5 is halfway between 4 and 5), length, height]. Short is a fall, long is a rapid.
  drops: [[.41, .7, 8.4], [2.9, 6, 1.1], [5, .8, 1.15], [7.9, 9, 1.5], [10.2, 5, .9], [11.9, 8, .9]],
  // Boulders standing in the water: [course point, sideways -1..1, radius]. Fish rest in the calm just below them.
  rocks: [
    [1.75, .35, .7], [2.2, -.4, .8], [2.55, .3, .6], [3.5, -.45, .75], [3.75, .5, .6], [4.45, .2, .9], [5.35, -.35, .7], [5.6, .5, .6],
    [6.4, -.2, 1], [6.85, .45, .7], [7.35, -.45, .7], [7.75, .35, .75], [8.05, -.3, .8], [8.3, .45, .65], [8.55, -.15, .7],
    [9.45, .3, .9], [9.9, -.4, .7], [10.45, .4, .7], [10.7, -.3, .65], [11.35, .1, .9], [11.75, -.5, .6], [12.15, .4, .6], [12.6, -.35, .7], [13.3, .35, .7],
  ],
  // Flat, open places where the valley floor is wider: [x, z, radius]
  clearings: [[-49, 0, 9], [-88, 8, 12], [-72, -6, 5], [-104, -20, 5], [-71, -52, 5], [-104, -71, 5], [-83, -100, 4], [-101, -101, 4]],
  light: { haze: 0xc3d9ea, sky: 0xbcd6ff, bounce: 0xb9c48c },
  water: { shallow: 0x9dcfc0, mid: 0x35898d, deep: 0x14506e, foam: 0xf7fcff },
  ground: { grass: 0x86a25c, grassWarm: 0xb7ad63, moss: 0x5f8f4a, gravel: 0xb9ab95, wet: 0x7d7467, bed: 0x8f8a72, rock: 0x8f8d96, rockWarm: 0xb09c8c, snow: 0xf6f9ff },
  platforms: [
    { id: 'bridgeLow', rect: [-70.6, -67.2, -1.9, 10.6], y: .98, wood: true },
    { id: 'bridgeHigh', rect: [-87.6, -76.4, -39.6, -36.8], y: 3.3, wood: true },
  ],
  // The river stall, run by a beaver. `stand` is where customers stop.
  shop: { at: [-92.5, 3.2], turn: .2, stand: [-92, 5.4] },
  // Balloons that carry you between the bay and the valley: where each one waits, and where you step off.
  balloons: { shore: { at: [-5.6, -.4], off: [-3.5, -1] }, river: { at: [-79.6, 10], off: [-81.6, 9.2] } },
  bear: { at: [-84.6, -99.5], turn: -1.9 },
  deer: [[-103, -20], [-70, -50], [-105, -72], [-50, -1]],
  glows: [[-96, 1.75, 9.5, 5.5, 0xff9a3c], [-97.2, 2.6, 5.4, 3.2, 0xffd27a], [-92.5, 3.2, 3.4, 2.8, 0xffd27a]],
  props: [
    { prop: 'cabin', at: [-98.6, 3.4], turn: .35, block: 2.9 }, { prop: 'campfire', at: [-96, 9.3], turn: 0, block: .7 },
    { prop: 'logSeat', at: [-97.8, 10.2], turn: 1.1, block: .7 }, { prop: 'logSeat', at: [-94.4, 10.4], turn: 2, block: .7 }, { prop: 'tent', at: [-90.4, 12.6], turn: -.4, block: 1.3 },
    { prop: 'signpost', at: [-73.6, 10], turn: .1, block: .3 }, { prop: 'signpost', at: [-37.6, 1.4], turn: -.1, block: .3 },
    { prop: 'bigLog', at: [-104, -26], turn: .7, block: 1.1 }, { prop: 'bigLog', at: [-70.4, -56], turn: 1.9, block: 1.1 }, { prop: 'bigLog', at: [-105, -66], turn: 2.6, block: 1.1 },
  ],
  // No trees or boulders here, so nothing hides the stall, the balloon, the bridges or the deer: [x, z, radius]
  open: [[-103, -20, 2], [-70, -50, 2], [-105, -72, 2], [-50, -1, 2], [-92, 8, 8], [-79.6, 11, 6], [-85, 8, 5], [-69, 6, 6], [-82, -35, 6]],
  scatter: [
    // t = steps from the water's edge, q = how far up the valley wall (below 0 is the flat floor), up = height above the river
    { prop: 'meadowGrass', per: 1.9, where: { t: [1.2, 40], q: [-30, 3], patch: [.3, 1] }, scale: [.7, 1.25] },
    { prop: 'reeds', per: .8, where: { t: [-.5, .8], v: [0, .8], patch: [.45, 1] }, scale: [.7, 1.15] },
    { prop: 'fern', per: .22, where: { t: [2, 40], q: [-2, 9], patch: [0, .6] }, scale: [.7, 1.3] },
    { prop: 'flowers', per: .3, where: { t: [2, 30], q: [-30, 0], patch: [.58, 1] }, scale: [.8, 1.25] },
    { prop: 'fireweed', per: .13, where: { t: [2.5, 30], q: [-3, 4], patch: [.4, .62] }, scale: [.8, 1.3] },
    { prop: 'spruce', per: .085, where: { q: [1, 60], alt: [0, 15] }, scale: [.9, 1.75] },
    { prop: 'spruce', per: .012, where: { t: [4.5, 40], q: [-30, 1] }, scale: [.7, 1.1], solid: .55 },
    { prop: 'birch', per: .02, where: { t: [3.5, 40], q: [-6, 5], patch: [.35, 1] }, scale: [.85, 1.25], solid: .4 },
    { prop: 'boulder', per: .022, where: { t: [.6, 60], q: [-30, 30] }, scale: [.5, 1.5], solid: 1.1 },
    { prop: 'mushroom', per: .03, where: { t: [2.5, 40], q: [-4, 3], patch: [0, .5] }, scale: [.7, 1.3] },
    { prop: 'pebble', per: .7, where: { t: [-.7, 1.6] }, scale: [.6, 1.9] },
  ],
  // Pools and runs, by course point. lies: how readily fish sit behind boulders.
  waters: [
    { u: 1, r: 6, fish: { golden_trout: 2, brook_trout: 3 }, count: 5 },
    { u: 2.1, r: 5, fish: { brook_trout: 3, rainbow_trout: 1 }, count: 3 },
    { u: 4, r: 6, fish: { brook_trout: 2, brown_trout: 1.5, rainbow_trout: 2 }, count: 5 },
    { u: 5.6, r: 4, fish: { rainbow_trout: 3, brook_trout: 1 }, count: 2 },
    { u: 6.1, r: 6, fish: { brown_trout: 2, rainbow_trout: 3, golden_trout: .4 }, count: 5 },
    { u: 7.4, r: 4, fish: { rainbow_trout: 3 }, count: 2 },
    { u: 9.1, r: 7, fish: { brown_trout: 2, smallmouth: 2, rainbow_trout: 2 }, count: 6 },
    { u: 10.5, r: 4, fish: { rainbow_trout: 2, smallmouth: 1 }, count: 2 },
    { u: 11.1, r: 7, fish: { rainbow_trout: 3, smallmouth: 3, shad: 2, brown_trout: .5 }, count: 7 },
    { u: 12.6, r: 4, fish: { shad: 2, smallmouth: 2 }, count: 2 },
    { u: 13.6, r: 6, fish: { shad: 3, smallmouth: 2 }, count: 4 },
  ],
  places: [
    { id: 'falls', name: 'Thunder Falls', rect: [-140, -57, -140, -87], mark: [-92, -102] },
    { id: 'gorge', name: 'Fern Gorge', rect: [-140, -57, -87, -57], mark: [-97, -70] },
    { id: 'bend', name: 'Birch Bend', rect: [-140, -57, -57, -29], mark: [-80, -50] },
    { id: 'longpool', name: 'The Long Pool', rect: [-140, -57, -29, -9.5], mark: [-95, -22] },
    { id: 'meadow', name: 'Meadow Pool', rect: [-140, -63, -9.5, 40], mark: [-81, -3] },
    { id: 'mouth', name: 'River Mouth', rect: [-63, -44, -8, 40], mark: [-52, 8] },
  ],
};
