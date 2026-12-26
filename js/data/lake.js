// The mountain lake and its village, south of the river valley. Its surface is level with the Meadow Pool, which feeds it.
// The shape of the water is a handful of ellipses melted together, so moving a bay means moving a line below.
export const LAKE = {
  level: .9,
  bounds: { x: [-172, -46], z: [-2, 122] },     // where feet can go around the lake
  // Open water: [x, z, half-width, half-depth]
  water: [[-112, 66, 42, 34], [-80, 52, 17, 19], [-93, 36, 21, 14], [-148, 63, 15, 18], [-140, 89, 19, 14], [-146, 40, 8.5, 13]],
  // Narrow water: points along the middle and a half-width. The first carries the river in; the second is the way into the tarn.
  channels: [{ w: 2.3, path: [[-79.5, .5], [-75.6, 8], [-75.2, 16], [-78, 28]] }, { w: 2.5, path: [[-146, 13], [-146, 32]] }],
  tarn: [-146, 9, 11, 9],
  // Islands: [x, z, half-width, half-depth, height of the top above the water]
  isles: [[-97, 68, 10, 7.5, 1.3], [-76, 61, 4.2, 3.6, .7], [-95, 91, 4.6, 3.8, .75], [-147, 93, 3.8, 3.4, .6], [-146, 3.4, 3.4, 2.4, .7]],
  village: [-109, -66, -2, 23],                 // level ground: [x0, x1, z0, z1]
  // Things standing in the water: [x, z, radius]
  rocks: [[-128, 55.5, 2.4], [-104, 47, .9], [-118, 74, .8], [-68, 48, .8], [-108, 87, .9], [-133, 70, 1]],
  dead: [[-137, 84], [-141, 82], [-150, 86], [-134, 90], [-140, 95], [-153, 90], [-143, 87.5], [-131, 86], [-151, 80.5], [-138, 99], [-145, 79], [-134, 95.5]],
  boat: { at: [-89.5, 29], turn: 2.6 },         // where your boat waits when you are up here
  colors: { shallow: 0x8fc4b4, mid: 0x2f7f88, deep: 0x123f5c, foam: 0xf3f8f8 },
  ground: { sand: 0xb7ab92 },
  platforms: [
    { id: 'lakeDock', rect: [-93.6, -91.2, 19.4, 33], y: 1.72, wood: true },
    { id: 'lakeDockEnd', rect: [-96.4, -90, 32.4, 35.4], y: 1.72, wood: true },
    { id: 'footbridge', rect: [-79.8, -71, 12.4, 14.8], y: 1.8, wood: true },
    { id: 'chapelStage', rect: [-94.8, -93, 73.4, 78], y: 1.6, wood: true },
  ],
  props: [
    { prop: 'inn', at: [-103, 3.4], turn: .1, block: 3.5 },
    { prop: 'tavern', at: [-86, 6.6], turn: -.06, block: 3.5 },
    { prop: 'store', at: [-94, -.6], turn: .04, block: 2.4 },
    { prop: 'hut', at: [-107.6, 13], turn: .9, block: 2.5 }, { prop: 'hut2', at: [-101.6, 17.6], turn: .15, block: 2.5 }, { prop: 'hut', at: [-68.6, 19.4], turn: -.5, block: 2.5 },
    { prop: 'campfire', at: [-95.6, 10], turn: 0, block: .7 }, { prop: 'logSeat', at: [-97.6, 10.8], turn: 1.2, block: .7 }, { prop: 'logSeat', at: [-93.9, 11.4], turn: 2.1, block: .7 },
    { prop: 'well', at: [-98.6, 6.6], turn: .2, block: 1 }, { prop: 'nets', at: [-96.4, 19.2], turn: .1, block: .9 }, { prop: 'crates', at: [-89.8, 21], turn: .4, block: .8 },
    { prop: 'crates', at: [-95.4, 34.6], turn: 1.2, block: .6 }, { prop: 'skiffUp', at: [-85.4, 20.8], turn: 1.2, block: 1.1 }, { prop: 'easel', at: [-81.6, 17.4], turn: 2.8, block: .5 },
    ...[[-99.4, 12.6], [-90.4, 13.4], [-83.4, 12.6], [-93.9, 21.4], [-71, 15.6]].map(at => ({ prop: 'lantern', at, turn: at[0], block: .2 })),
    { prop: 'signpost', at: [-70.4, 11.6], turn: .1, block: .3 },
    { prop: 'mill', at: [-60, 42], turn: -1.05, block: 2.6 }, { prop: 'crates', at: [-63, 39.8], turn: .7, block: .7 },
    { prop: 'chapel', at: [-97.6, 66.6], turn: 0 }, { prop: 'lookout', at: [-136, 27], turn: .5 },
    { prop: 'splitRock', at: [-128, 55.5], y: .5, turn: .3 },
    { prop: 'bench', at: [-104, 21.4], turn: 3.1, block: .6 }, { prop: 'pine', at: [-96.6, 89.4], turn: 1 },
    { prop: 'keeperChest', at: [-146, 3], turn: 0, block: .7 },
  ],
  // Trodden paths, where nothing grows: points along the middle and a half-width.
  paths: [{ w: 3.6, path: [[-95.4, 10.4], [-93.6, 11.6]] }, { w: 1, path: [[-92.4, 19.4], [-93, 13], [-92.2, 6.6]] }, { w: .95, path: [[-96, 10.5], [-102.4, 8.2], [-104.8, 13.6]] }, { w: 1, path: [[-93, 12], [-86.4, 11.4], [-82, 13.6], [-79.8, 13.6]] },
    { w: .85, path: [[-71, 13.6], [-67.6, 15.4], [-65.4, 24], [-65, 35], [-64, 41.6]] }, { w: .8, path: [[-94, 73.4], [-95.6, 71.2], [-97.4, 70.4]] }],
  // No trees or boulders here: [x, z, radius]
  open: [[-94, 8, 15], [-104, 14, 11], [-76, 14, 8], [-68, 18, 6], [-62, 41, 7], [-92, 22, 9], [-96, 91, 4], [-97, 68, 11], [-76, 61, 4], [-147, 93, 4], [-146, 4, 4], [-164, 66, 4]],
  // Lights that come on at dusk: [x, y, z, size, color]
  glows: [[-95.6, 2, 10.2, 5.5, 0xff9a3c], ...[[-99.4, 12.6], [-90.4, 13.4], [-83.4, 12.6], [-93.9, 21.4], [-71, 15.6]].map(([x, z]) => [x, 3.75, z, 3.2, 0xffcf86]),
    [-104.8, 3, 6.4, 2.6, 0xffc977], [-101.2, 3, 6.6, 2.6, 0xffc977], [-104.6, 5.6, 6.2, 2.2, 0xffc977], [-88, 3, 9.6, 2.8, 0xffb964], [-83.6, 3, 9.4, 2.8, 0xffb964], [-92.6, 3, 3, 2.6, 0xffd27a], [-61.6, 4.4, 43, 2.6, 0xffc977], [-93.4, 2.6, 35, 2.4, 0xffcf86]],
  // The four beacons. Each is lit by the lantern, in the order the old verse gives.
  beacons: [{ id: 'heron', at: [-76, 60.6] }, { id: 'turtle', at: [-94, 91.6] }, { id: 'fox', at: [-164, 66] }, { id: 'owl', at: [-147, 92.6] }],
  chest: { at: [-120, 84], r: 3.6 },             // the sunken strongbox: the mill behind the chapel, the lookout behind the split rock
  mist: { at: [-146, 49], z: 52 },               // north of this line nothing can be seen until the beacons are lit
  door: { at: [-146, 24] },
  waters: [
    { at: [-93, 30], r: 6, fish: { yellow_perch: 4, smallmouth: 1 }, count: 5 },
    { at: [-101, 40], r: 7, fish: { yellow_perch: 3, smallmouth: 2, rainbow_trout: 1 }, count: 4 },
    { at: [-76, 34], r: 5, fish: { rainbow_trout: 2, yellow_perch: 2, brown_trout: 1 }, count: 4 },
    { at: [-72, 53], r: 6, fish: { northern_pike: 3, yellow_perch: 2 }, count: 4, boat: true },
    { at: [-86, 78], r: 6, fish: { smallmouth: 3, walleye: 2 }, count: 4, boat: true },
    { at: [-126, 51], r: 6, fish: { walleye: 3, smallmouth: 2 }, count: 4, boat: true },
    { at: [-112, 57], r: 8, fish: { lake_trout: 3, burbot: 2 }, count: 5, boat: true },
    { at: [-120, 82], r: 8, fish: { lake_trout: 2, burbot: 3, walleye: 1 }, count: 5, boat: true },
    { at: [-141, 88], r: 8, fish: { northern_pike: 4, yellow_perch: 1, burbot: 1 }, count: 5, boat: true },
    { at: [-153, 64], r: 6, fish: { smallmouth: 2, northern_pike: 1, brown_trout: 1 }, count: 3, boat: true },
    { at: [-146, 41], r: 5, fish: { lake_trout: 2, walleye: 1 }, count: 3, boat: true, secret: true },
    { at: [-146, 11], r: 7, fish: { arctic_char: 5, lake_sturgeon: 1 }, count: 5, boat: true, secret: true },
  ],
  places: [
    { id: 'tarn', name: 'The Keeper\'s Tarn', rect: [-160, -132, -3, 26] },
    { id: 'cove', name: 'Hollow Cove', rect: [-160, -134, 26, 52] },
    { id: 'chapel', name: 'Chapel Isle', rect: [-110, -84, 58, 80], mark: [-97, 67] },
    { id: 'drowned', name: 'The Drowned Wood', rect: [-172, -129, 76, 122], mark: [-142, 87] },
    { id: 'mill', name: 'Mill Shore', rect: [-84, -46, 34, 72], mark: [-61, 42] },
    { id: 'village', name: 'Lowbell Harbor', rect: [-112, -66, 14, 44], mark: [-94, 14] },
    { id: 'lake', name: 'Bell Lake', rect: [-172, -46, 14, 122] },
  ],
};
