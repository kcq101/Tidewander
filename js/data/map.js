// The map: the sheet it is drawn on, and everything that can be found and marked on it.
import { LAKE } from './lake.js';
import { RIVER } from './river.js';
import { SHORE } from './biomes.js';

// The sheet: its north-west corner and size in world units, and the size of one square of discovery. The world can grow:
// saves remember the sheet they were written on, as long as x and z stay on multiples of `cell`.
export const SHEET = { x: -176, z: -116, w: 256, d: 244, cell: 4 };
// How far you see: near ground is painted in, far ground is only sketched. [on foot, in a boat]
export const SIGHT = { near: [11, 15], far: [22, 32] };

// Named places get a picture and a name. r: how close you must come. shut: hidden until the story opens it.
const area = (id, name, at, r = 10, more) => ({ id, icon: id, name, at, r, area: true, ...more });
const spot = (id, icon, name, at, r = 9, more) => ({ id, icon, name, at, r, ...more });
export const LANDMARKS = [
  area('village', 'Lowbell Harbor', [-94, 14], 15), area('dock', 'Old Dock', [7, -21], 9), area('inlet', 'Bridge Inlet', [-16.3, 2.4], 7), area('marsh', 'Back Bay', [-28, 9], 10),
  area('jetty', 'Lighthouse Jetty', [28, -22], 12), area('fun', 'Boardwalk Pier', [56, -20], 14), area('sandbar', 'The Sandbar', [10, -41], 12), area('isle', 'Gull Island', [-18, -60], 17),
  area('wreck', 'Old Shipwreck', [26, -56], 13), area('deep', 'The Deep Blue', [12, -100], 20),
  area('mouth', 'River Mouth', [-52, 8], 9), area('meadow', 'Meadow Pool', [-81, -4], 9), area('longpool', 'The Long Pool', [-95, -22], 11), area('bend', 'Birch Bend', [-80, -50], 11), area('gorge', 'Fern Gorge', [-97, -70], 11), area('falls', 'Thunder Falls', [-92, -106], 15),
  area('mill', 'Mill Shore', [-60, 42], 10), area('chapel', 'Chapel Isle', [-97, 67], 13), area('drowned', 'The Drowned Wood', [-142, 87], 13), area('lake', 'Bell Lake', [-116, 52], 15),
  area('cove', 'Hollow Cove', [-146, 40], 11, { shut: 'mist' }), area('tarn', 'The Keeper\'s Tarn', [-146, 9], 9, { shut: 'door' }),
  spot('balloonBay', 'balloon', 'Balloon to the mountains', RIVER.balloons.shore.at, 12), spot('balloonHill', 'balloon', 'Balloon to the beach', RIVER.balloons.river.at, 12),
  spot('pelican', 'pelican', 'The pelican\'s shop', SHORE.shop.at, 9), spot('beaver', 'beaver', 'General store', RIVER.shop.at, 9), spot('tavern', 'tavern', 'The Drowned Bell', [-86, 6.6], 9), spot('inn', 'inn', 'The inn', [-103, 3.4], 9),
  spot('split', 'stone', 'Split Rock', [-128, 55.5], 10), spot('lookout', 'eye', 'The old lookout', [-136, 27], 26, { shut: 'mist' }),
  ...LAKE.beacons.map(b => spot('beacon-' + b.id, 'flame', 'Stone beacon', b.at, 8, { beacon: b.id })),
];
// Seen from above once you have walked there: [half-width, half-depth, roof color]. One number is a round thing.
export const ROOFS = {
  shack: [2, 1.7, 0x8f7a62], cottage: [3, 2.5, 0x7d8f96], cottage2: [3, 2.5, 0xa8705c], booth: [1.3, 1.1, 0xb8604a], booth2: [1.3, 1.1, 0x4f8a8c], lighthouse: [1.5, 0, 0xf1eadc], wreck: [1.7, 5, 0x7a6350],
  inn: [3.7, 2.7, 0x55687a], tavern: [3.7, 2.6, 0x9a4a3a], store: [2.6, 2, 0x6b7a5a], hut: [2.1, 1.8, 0x8a6b4d], hut2: [2.1, 1.8, 0x6f7f72], mill: [2.1, 0, 0x8a5a42], chapel: [2.6, 3.2, 0x7b8388], lookout: [1.4, 1.4, 0x8a4a38], splitRock: [2.2, 0, 0x85827b],
};
