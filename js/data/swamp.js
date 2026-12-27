// The swamp and its lagoon, south of the beach, behind the pines. The water is level with the sea.
// Its shape is a handful of ellipses melted together, like the lake: moving a bay means moving a line below.
export const SWAMP = {
  id: 'swamp',
  bounds: { x: [-31, 74], z: [41, 122] },       // where feet can go around the lagoon
  trail: [[7, 14], [6, 24], [7.4, 33], [6.1, 46]], // the way in from the beach, through the pines
  // Open water: [x, z, half-width, half-depth]
  water: [[20, 84, 34, 19], [9, 57, 30, 10.5], [40, 64, 9, 10], [-18, 84, 12.5, 24], [57, 81, 13, 21], [-5, 103, 6.5, 3.6]],
  channels: [{ w: 2.3, path: [[14, 98], [14, 111]] }], // the way into the Blue Eye
  eye: [14, 115.4, 6.8, 5.6],                   // a sinkhole full of clear spring water
  // Islands: [x, z, half-width, half-depth, height of the top above the water]
  isles: [[-22, 68, 4.4, 3, .5], [-13, 75, 3.2, 3.6, .5], [-25, 79, 3, 5, .5], [-17, 86, 3.8, 2.8, .55], [-24, 93, 4, 3.4, .5], [-13, 95, 2.8, 2.6, .45], [-19, 102, 4, 2.6, .5],
    [35, 77, 3.4, 2.4, .5], [55, 70, 3.4, 2.8, .5], [63, 82, 3.4, 4.4, .55], [53, 91, 3.6, 2.8, .5], [14, 119.6, 2.6, 1.7, .55]],
  // Big trees that stand in the water: [x, z, radius]
  cypress: [[50, 66, .8], [59, 64, .9], [64, 71, .8], [49, 76, .9], [58, 76.5, .7], [56.5, 84, .9], [50, 85.5, .7], [66, 90, .8], [58, 97, .9], [47, 95, .8], [61, 92, .7], [44, 101, .7], [34, 63, .7], [40, 90.5, .8]],
  mangroves: [[-10, 69, .9], [-17, 72, .8], [-20, 75, .9], [-9, 81, .9], [-20, 82, .8], [-11, 87.5, .9], [-27, 87, .8], [-18, 91, .8], [-28, 73, .8], [-16, 65, .8], [-22, 98, .7], [-13, 100, .8]],
  boat: { at: [13, 65.4], turn: 1.57 },         // where your boat waits when you are down here
  colors: { shallow: 0x9aa868, mid: 0x3f7a62, deep: 0x15484a, foam: 0xe9efd8, tea: 0x4a4a22, weed: 0x7f9c40, spring: 0x3fc4d8, well: 0x0a6490 },
  ground: { mud: 0x574733, silt: 0x7d6a48, moss: 0x5f7f3c, litter: 0x94764a, leaf: 0x86a04c, rock: 0xa39c88, rockDark: 0x6d6a5c, path: 0xb59b6c },
  light: { haze: 0xc2d6b4, bounce: 0x9fae62 },
  platforms: [
    { id: 'reedWalk', rect: [4.7, 7.5, 44.6, 64], y: 1, wood: true },
    { id: 'reedCross', rect: [-14.6, 40.4, 54.4, 57.2], y: 1, wood: true },
    { id: 'reedEnd', rect: [.4, 11, 63.6, 66.4], y: 1, wood: true },
    { id: 'reedTavern', rect: [-14.6, -4.8, 46.4, 54.6], y: 1, wood: true },
    { id: 'reedInn', rect: [12.4, 21.6, 46.6, 54.6], y: 1, wood: true },
    { id: 'reedStore', rect: [24, 31, 48, 54.6], y: 1, wood: true },
    { id: 'reedHut', rect: [-14.6, -7.6, 57, 63], y: 1, wood: true },
    { id: 'reedHut2', rect: [15.4, 22.6, 57, 63], y: 1, wood: true },
    { id: 'lampWalk', rect: [37.4, 40.4, 57, 64.4], y: 1, wood: true },
    { id: 'lampDeck', rect: [36.4, 45.8, 64, 72], y: 1, wood: true },
  ],
  props: [
    { prop: 'reedTavern', at: [-9.7, 49.8], turn: 0, box: [3.5, 2.5] },
    { prop: 'reedInn', at: [17, 49.8], turn: 0, box: [3.2, 2.3] },
    { prop: 'reedHut', at: [-11.2, 60.6], turn: Math.PI, box: [2, 1.6] }, { prop: 'reedHut2', at: [19, 60.6], turn: Math.PI, box: [2, 1.6] },
    { prop: 'lampHouse', at: [42.2, 68], turn: -Math.PI / 2, block: 2.3 },
    { prop: 'tent', at: [-5.6, 42.8], turn: .5, block: 1.4 }, { prop: 'fieldDesk', at: [-3.7, 45.2], turn: 1.2, block: .7 },
    { prop: 'signpost', at: [8.8, 17.4], turn: -.3, block: .3 }, { prop: 'signpost', at: [4, 44.6], turn: .3, block: .3 },
    { prop: 'nets', at: [.9, 58.6], turn: 1.2, y: -.3 }, { prop: 'crates', at: [30, 49], turn: .3, block: .8 }, { prop: 'crates', at: [10, 65.6], turn: .2, block: .7 }, { prop: 'canoe', at: [2.7, 60.4], turn: .1, y: -.05 }, { prop: 'canoe', at: [24.6, 59.4], turn: 1.4, y: -.05 },
    ...[[4.9, 53.9], [7.3, 57.7], [-4.2, 57], [12, 57], [23, 57], [31.6, 54.7], [37.6, 57.4], [40.2, 63.8], [.7, 66.1], [10.7, 63.9], [36.7, 71.7], [45.4, 64.4]].map(at => ({ prop: 'reedLamp', at, turn: at[0], block: .18 })),
  ],
  glows: [...[[4.9, 53.9], [7.3, 57.7], [-4.2, 57], [12, 57], [23, 57], [31.6, 54.7], [37.6, 57.4], [40.2, 63.8], [.7, 66.1], [10.7, 63.9], [36.7, 71.7], [45.4, 64.4]].map(([x, z], i) => [x, 2.95, z, 3, i % 3 ? 0xffc46a : 0xff9d5c]),
    [-12, 2.8, 52.8, 2.6, 0xffb964], [-7.4, 2.8, 52.8, 2.6, 0xffb964], [14.8, 2.8, 52.5, 2.4, 0xffc977], [19.2, 2.8, 52.5, 2.4, 0xffc977], [27.5, 2.4, 51.6, 2.6, 0xffd27a], [-11, 2.6, 58.7, 2, 0xffc977], [19.2, 2.6, 58.7, 2, 0xffc977], [-4.4, 1.8, 44.2, 2, 0xffd27a]],
  shop: { at: [27.5, 50.8], turn: 0, stand: [27.2, 53.2] },
  balloon: { at: [.4, 41.9], off: [2.4, 43] },
  // The lamp and the bronze mirrors that carry its light. They stand on a grid of 12 steps, so a mirror can throw the light
  // along a row, a column or a diagonal: see js/data/marsh.js for the puzzle itself.
  // No trees here: [x0, x1, z0, z1]
  open: [[-13, 29, 65, 107], [-6, 4, 40, 47], [36, 46, 62, 74], [-20, 32, 45, 64], [3.6, 9.6, 12, 48]],
  gate: { at: [14, 104] },                      // where the light must end, and where the roots close the channel
  basket: { at: [14, 119.7] },
  scatter: [
    // t = steps from the water's edge, west = mangrove side, east = cypress side, q = how deep into the jungle
    { prop: 'mangrove', per: .06, where: { t: [-1.2, 5], west: [.5, 1] }, scale: [.75, 1.2], solid: .6 },
    { prop: 'cypress', per: .03, where: { t: [-.6, 8], east: [.5, 1] }, scale: [.65, 1.05], solid: .9 },
    { prop: 'palm', per: .028, where: { t: [1.6, 60] }, scale: [.75, 1.25], solid: .4 },
    { prop: 'mangrove', per: .02, where: { q: [2, 60] }, scale: [.9, 1.35], solid: .6 },
    { prop: 'cypress', per: .022, where: { q: [3, 60] }, scale: [.7, 1.15], solid: .9 },
    { prop: 'taro', per: .3, where: { t: [.8, 60], patch: [.4, 1] }, scale: [.6, 1.3] },
    { prop: 'fern', per: .4, where: { t: [1.2, 60], patch: [0, .62] }, scale: [.8, 1.5] },
    { prop: 'reeds', per: 1, where: { t: [-.7, .8], patch: [.42, 1] }, scale: [.8, 1.3] },
    { prop: 'marshGrass', per: .7, where: { t: [.4, 9], patch: [.3, .8] }, scale: [.6, 1] },
    { prop: 'cattail', per: .12, where: { t: [-.6, 1.2], patch: [.5, 1] }, scale: [.8, 1.1] },
    { prop: 'lilypads', per: .075, where: { t: [-11, -1.1], patch: [.56, 1], spring: [0, .1] }, scale: [.7, 1.3], float: true },
    { prop: 'mushroom', per: .03, where: { t: [2.5, 40], patch: [0, .5] }, scale: [.8, 1.5] },
    { prop: 'ginger', per: .1, where: { t: [1.4, 60], patch: [.6, 1] }, scale: [.7, 1.2] },
  ],
  waters: [
    { at: [6, 72], r: 5, fish: { mangrove_snapper: 3, mayan_cichlid: 3, snook: .6 }, count: 5 },
    { at: [-9, 66], r: 3.4, fish: { mayan_cichlid: 3, peacock_bass: 1 }, count: 3 },
    { at: [28, 64], r: 4.5, fish: { mangrove_snapper: 2, mayan_cichlid: 2, peacock_bass: 1 }, count: 4 },
    { at: [18, 86], r: 8, fish: { tarpon: 3, snook: 2 }, count: 5, boat: true },
    { at: [40, 82], r: 6, fish: { peacock_bass: 3, snook: 1 }, count: 4, boat: true },
    { at: [33, 96], r: 4, fish: { peacock_bass: 2, mangrove_snapper: 2 }, count: 3, boat: true },
    { at: [-19, 78.5], r: 3.6, fish: { electric_eel: 3, mangrove_snapper: 2 }, count: 4, boat: true },
    { at: [-10, 91.5], r: 3.6, fish: { electric_eel: 3, snook: 2 }, count: 4, boat: true },
    { at: [55, 79], r: 5, fish: { alligator_gar: 3, mayan_cichlid: 2 }, count: 4, boat: true },
    { at: [55, 96], r: 4, fish: { alligator_gar: 3, electric_eel: 1.5 }, count: 3, boat: true },
    { at: [14, 114.4], r: 4.6, fish: { arapaima: 2, peacock_bass: 1.5, tarpon: 1 }, count: 5, boat: true, secret: true },
  ],
  places: [
    { id: 'blueeye', name: 'The Blue Eye', rect: [2, 26, 105.6, 124] },
    { id: 'maze', name: 'The Mangrove Maze', rect: [-36, -7, 62, 124], mark: [-19, 83] },
    { id: 'hollow', name: 'Cypress Hollow', rect: [46, 80, 58, 124], mark: [57, 80] },
    { id: 'stilts', name: 'Stiltwater', rect: [-36, 80, 40, 70], mark: [8, 56] },
    { id: 'lagoon', name: 'Firefly Lagoon', rect: [-36, 80, 40, 124], mark: [22, 84] },
  ],
};
