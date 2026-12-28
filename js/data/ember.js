// The volcanic island out at sea, east of the boardwalk pier, and the coral reef around it. You sail there, or take a balloon.
// Like the lake and the swamp, its shape is a few ellipses and lines: moving a bay or a path means moving a number below.
export const EMBER = {
  id: 'ember',
  box: { x: 60, z: -152, w: 136, d: 126 },      // the patch of sea with turquoise water of its own. Its edges must lie past the reef, where the sea is 5 deep, or they show as a line
  bounds: { x: [84, 176], z: [-138, -50] },     // where feet can go
  sea: { x: [70, 180], z: [-140, -26] },        // where the boat can go
  land: [[130, -93, 29, 25], [130, -78, 25, 11], [106, -92, 14, 19]], // the island: [x, z, half-width, half-depth]
  // Little islands on the reef: [x, z, half-width, half-depth, height of the top]
  isles: [[97, -60, 4.8, 3.6, .75], [124, -131, 5, 3.6, .75], [160, -63, 4, 3, .6], [171, -104, 3.4, 3, .6], [87, -110, 3, 3, .5]],
  volcano: { at: [133, -104], r: 20, top: 34, lip: 4.6 }, // lip: how wide the crater is
  // The lava runs from the crater down to the sea. at the sea end it spreads out: [half-width up high, half-width below]
  lava: { path: [[133, -104], [141, -99.5], [148, -94.5], [154, -90.5], [162.4, -87]], w: [1.1, 2.9] },
  climb: { path: [[116.5, -80], [118.4, -88], [121.4, -98.2]], h: [1.3, 3, 6.4], top: 3 }, // the path up to the shoulder, and how wide it is at the end
  pool: [106, -99, 5.4],                        // the Kettle: an old crater the sea has filled
  gate: [106, -90.2],                           // the way through its wall
  village: [112, 147, -80, -66],                // level ground: [x0, x1, z0, z1]
  trails: [[[130.5, -66], [130.5, -73.4], [118, -73.4], [108, -75.5], [106, -84]], [[130.5, -73.4], [143.5, -73.6], [149.2, -78], [150.6, -84.6]], [[117.6, -73.6], [116.5, -80], [118.4, -88], [121.4, -98.2]], [[153, -96], [152, -100.5]], [[106, -84], [106, -93]], [[108, -75.5], [101.6, -77.4]]],
  // Stones to jump across the lava on: [x, z, radius]. The three rocks out in the lagoon are just for fun.
  stones: [[150.7, -88.2, 1.05], [151.7, -91.6, 1.05], [115.4, -63.4, 1], [113.2, -60.6, 1], [111.8, -57.4, 1.15]],
  boat: { at: [134.2, -57.6], turn: Math.PI },
  colors: { shallow: 0xb6ecd4, mid: 0x2fb7b8, deep: 0x17536f, foam: 0xfaf7ee },
  ground: { sand: 0x4d4745, sandLight: 0x726760, coral: 0xe6d8b8, bed: 0xd8c9a0, bedDark: 0x6f7a6a, grass: 0x6d8f3f, lush: 0x4f7a36, gold: 0xa7a650, basalt: 0x3b383d, ash: 0x5d5557, scoria: 0x82432f, path: 0x9a8470, crust: 0x2a2427 },
  light: { haze: 0xc6d8d2, bounce: 0xc49a80 },
  platforms: [
    { id: 'emberPier', rect: [129, 132, -68.6, -52], y: .95, wood: true },
    { id: 'emberPierEnd', rect: [126, 135, -53.4, -49.6], y: .95, wood: true },
  ],
  props: [
    { prop: 'emberTavern', at: [121.4, -78.2], turn: 0, box: [3.6, 2.5] },
    { prop: 'emberInn', at: [137, -78.4], turn: 0, box: [3.1, 2.3] },
    { prop: 'emberHut', at: [112.6, -71.4], turn: Math.PI / 2, box: [1.9, 2] }, { prop: 'emberHut2', at: [147.6, -72.6], turn: -Math.PI / 2, box: [1.9, 2] },
    { prop: 'stoneYard', at: [109.6, -80.4], turn: 1.1, block: 1.1 },
    { prop: 'floatRack', at: [125, -68.8], turn: .2, block: .8 }, { prop: 'outrigger', at: [135.6, -66.2], turn: 1.2 }, { prop: 'outrigger', at: [122.6, -66], turn: -.4 },
    { prop: 'signpost', at: [128.4, -70.6], turn: .3, block: .3 }, { prop: 'nets', at: [133.9, -52.4], turn: .4 }, { prop: 'crates', at: [127.2, -52.2], turn: .2, block: .8 },
    ...[[128.4, -67.4], [132.6, -67.4], [126.4, -50], [134.6, -50], [117.4, -75.4], [133.4, -75.4], [141.2, -75.4], [108.4, -73.8], [102.4, -84], [109.6, -84.6], [148.6, -80.2]].map(at => ({ prop: 'emberLamp', at, turn: at[0], block: .2 })),
  ],
  glows: [...[[128.4, -67.4], [132.6, -67.4], [126.4, -50], [134.6, -50], [117.4, -75.4], [133.4, -75.4], [141.2, -75.4], [108.4, -73.8], [102.4, -84], [109.6, -84.6], [148.6, -80.2]].map(([x, z], i) => [x, z > -56 ? 2.6 : 2.95, z, 3, i % 3 ? 0xffc46a : 0xff9d5c]),
    [119.2, 2.9, -75.5, 2.6, 0xffb964], [123.6, 2.9, -75.5, 2.6, 0xffb964], [135, 2.9, -75.9, 2.4, 0xffc977], [139.2, 2.9, -75.9, 2.4, 0xffc977], [114.9, 2.8, -71.4, 2, 0xffc977], [145.3, 2.8, -72.6, 2, 0xffc977]],
  shop: { at: [129.6, -78.6], turn: 0, stand: [129.4, -76.2] },
  balloon: { at: [142.6, -69.4], off: [140.8, -70.9] },
  // Where the mountain breathes. pipes: which way the row of pipes faces
  vents: [
    { id: 'beach', at: [100.6, -75.4], turn: .5 }, { id: 'shoulder', at: [121.8, -99.4], turn: -.5 }, { id: 'glass', at: [152.6, -102.4], turn: .2 },
    { id: 'west', at: [97, -60.4], turn: .5 }, { id: 'north', at: [124, -131], turn: 0 },
  ],
  chimes: { at: [106, -84.4], r: 3.5 },         // where you stand to ring them; they curve round to the north
  glass: [155.4, -101.2],                       // a seam of ember glass, over the lava
  // No trees here: [x0, x1, z0, z1]
  open: [[111, 148, -82, -64], [99, 113, -93, -74], [147, 157, -105, -76], [114, 124, -101, -78], [94, 104, -83, -74]],
  scatter: [
    // t = steps from the water's edge (below 0 is reef), up = how far up the volcano, 0 to 1
    { prop: 'palm', per: .05, where: { t: [1.6, 9], up: [0, .12] }, scale: [.8, 1.3], solid: .4 },
    { prop: 'palm', per: .02, where: { t: [6, 40], up: [0, .3] }, scale: [.7, 1.1], solid: .4 },
    { prop: 'treeFern', per: .05, where: { t: [4, 40], up: [0, .42] }, scale: [.7, 1.2], solid: .4 },
    { prop: 'hibiscus', per: .06, where: { t: [3, 40], up: [0, .25], patch: [.5, 1] }, scale: [.7, 1.2] },
    { prop: 'fern', per: .5, where: { t: [2.6, 60], up: [0, .5], patch: [0, .6] }, scale: [.8, 1.5] },
    { prop: 'taro', per: .16, where: { t: [2.6, 60], up: [0, .3], patch: [.4, 1] }, scale: [.6, 1.2] },
    { prop: 'emberGrass', per: .9, where: { t: [2, 60], up: [0, .5], patch: [.3, 1] }, scale: [.6, 1.1] },
    { prop: 'basalt', per: .035, where: { t: [-3, 60], up: [0, 1] }, scale: [.4, 1.1] },
    { prop: 'coralFan', per: .16, where: { t: [-17, -2.4], patch: [.35, 1] }, scale: [.7, 1.5], sunk: true },
    { prop: 'coralHead', per: .13, where: { t: [-18, -3], patch: [0, .7] }, scale: [.7, 1.5], sunk: true },
    { prop: 'coralHorn', per: .12, where: { t: [-18, -3], patch: [.3, .9] }, scale: [.7, 1.4], sunk: true },
  ],
  waters: [
    { at: [126, -58], r: 5, fish: { butterflyfish: 3, parrotfish: 2, clown_triggerfish: 1 }, count: 5 },
    { at: [138, -60], r: 4.5, fish: { parrotfish: 3, butterflyfish: 2, coral_grouper: 1 }, count: 4 },
    { at: [95, -73], r: 4, fish: { clown_triggerfish: 3, butterflyfish: 2, moray_eel: 1 }, count: 4 },
    { at: [112, -52], r: 7, fish: { barracuda: 3, parrotfish: 2, coral_grouper: 1 }, count: 4, boat: true },
    { at: [152, -58], r: 6, fish: { coral_grouper: 3, clown_triggerfish: 2 }, count: 4, boat: true },
    { at: [167, -78], r: 6, fish: { barracuda: 3, giant_trevally: 1 }, count: 4, boat: true },
    { at: [168, -112], r: 6, fish: { moray_eel: 3, coral_grouper: 2 }, count: 4, boat: true },
    { at: [140, -130], r: 7, fish: { giant_trevally: 3, barracuda: 1 }, count: 4, boat: true },
    { at: [104, -126], r: 6, fish: { moray_eel: 2, clown_triggerfish: 2, coral_grouper: 1 }, count: 4, boat: true },
    { at: [82, -84], r: 6, fish: { giant_trevally: 3, barracuda: 2 }, count: 4, boat: true },
    { at: [106, -99.4], r: 3.6, fish: { coelacanth: 2, moray_eel: 1.5, coral_grouper: 1 }, count: 4, secret: true },
  ],
  places: [
    { id: 'kettle', name: 'The Kettle', rect: [97, 115, -108, -90.4] },
    { id: 'grumble', name: 'Old Grumble', rect: [114, 160, -122, -84], mark: [133, -104] },
    { id: 'quay', name: 'Cinder Quay', rect: [111, 148, -84, -49], mark: [130, -72] },
    { id: 'reef', name: 'Lantern Reef', rect: [70, 186, -146, -22], mark: [160, -126] },
  ],
};
