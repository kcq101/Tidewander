// Everything the shop sells. Each list is one shop tab; the first entry is free and owned from the start.
// Once bought, a thing is owned for good: nothing runs out. A boat can join GEAR later as one more list.
//
// Rods.  reel: how fast fish come in. reach: extra casting distance. forgive: how long the line survives in the red.
//        shows: the dots on the shop card for those three, 1 to 4.
export const RODS = [
  { id: 'driftwood', name: 'Driftwood Rod', price: 0, reel: 1, reach: 0, forgive: 1, shows: [1, 1, 1], color: 0x9a6a3c, band: 0xe9674c },
  { id: 'bamboo', name: 'Bamboo Rod', price: 15, reel: 1.2, reach: 1, forgive: 1.1, shows: [3, 2, 2], color: 0xd9b451, band: 0x4f9a5b },
  { id: 'seaglass', name: 'Sea Glass Rod', price: 60, reel: 1.15, reach: 3, forgive: 1.3, shows: [2, 4, 3], color: 0x4fc3b4, band: 0xfff3d6 },
  { id: 'starlight', name: 'Starlight Rod', price: 160, reel: 1.4, reach: 3.5, forgive: 1.45, shows: [4, 4, 4], color: 0x5a55b8, band: 0xffd34d },
];
// Baits. likes: which fish come from farther away for it. wait: 1 is a normal wait for a bite, smaller is sooner.
//        big: how strongly the largest fish are drawn (0 = no difference).
export const BAITS = [
  { id: 'worm', name: 'Wiggly Worm', price: 0, likes: [], wait: 1, big: 0 },
  { id: 'shrimp', name: 'Pink Shrimp', price: 10, likes: ['black_sea_bass', 'fluke'], wait: .85, big: 0 },
  { id: 'crab', name: 'Little Crab', price: 20, likes: ['puffer', 'black_sea_bass'], wait: .8, big: 0 },
  { id: 'spoon', name: 'Shiny Spoon', price: 35, likes: ['bluefish', 'striped_bass'], wait: .75, big: 0 },
  { id: 'eel', name: 'Moon Eel', price: 90, likes: [], wait: .7, big: 1 },
];
// Bobbers are just for fun.
export const BOBBERS = [
  { id: 'classic', name: 'Red Bobber', price: 0 },
  { id: 'duck', name: 'Rubber Duck', price: 12 },
  { id: 'ladybug', name: 'Ladybug', price: 18 },
  { id: 'whale', name: 'Baby Whale', price: 25 },
];
export const GEAR = { rod: RODS, bait: BAITS, bobber: BOBBERS };
export const gear = (kind, id) => GEAR[kind].find(g => g.id === id) || GEAR[kind][0];
