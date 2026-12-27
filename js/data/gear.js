// Everything the shop sells. Each list is one shop tab; the first entry is free and owned from the start.
// Once bought, a thing is owned for good: nothing runs out.
//
// Rods.  reel: how fast fish come in. reach: extra casting distance. forgive: how long the line survives in the red.
//        shows: the dots on the shop card for those three, 1 to 4.
export const RODS = [
  { id: 'driftwood', name: 'Driftwood Rod', price: 0, reel: 1, reach: 0, forgive: 1, shows: [1, 1, 1], color: 0x9a6a3c, band: 0xe9674c },
  { id: 'bamboo', name: 'Bamboo Rod', price: 15, reel: 1.2, reach: 1, forgive: 1.1, shows: [3, 2, 2], color: 0xd9b451, band: 0x4f9a5b },
  { id: 'seaglass', name: 'Sea Glass Rod', price: 60, reel: 1.15, reach: 3, forgive: 1.3, shows: [2, 4, 3], color: 0x4fc3b4, band: 0xfff3d6 },
  { id: 'starlight', name: 'Starlight Rod', price: 160, reel: 1.4, reach: 3.5, forgive: 1.45, shows: [4, 4, 4], color: 0x5a55b8, band: 0xffd34d },
  { id: 'emberglass', name: 'Emberglass Rod', price: 0, secret: true, reel: 1.45, reach: 7, forgive: 1.6, shows: [4, 4, 4], color: 0x2b2432, band: 0xe0683a },
  { id: 'keeper', name: 'The Keeper\'s Rod', price: 0, secret: true, reel: 1.55, reach: 5, forgive: 1.8, shows: [4, 4, 4], color: 0x2f4f4a, band: 0xd9a441 },
];
// Baits. likes: which fish come from farther away for it. wait: 1 is a normal wait for a bite, smaller is sooner.
//        where: sold at that shop only; every shop sells the rest. secret (any gear): never sold, only found.
//        rare: rare and legendary fish come to it first, in any still water.
//        big: how strongly the largest fish are drawn (0 = no difference).
export const BAITS = [
  { id: 'worm', name: 'Nightcrawler', price: 0, likes: [], wait: 1, big: 0 },
  { id: 'shrimp', name: 'Grass Shrimp', price: 10, likes: ['black_sea_bass', 'fluke', 'weakfish'], where: 'shore', wait: .85, big: 0 },
  { id: 'crab', name: 'Green Crab', price: 20, likes: ['puffer', 'tautog', 'toadfish'], where: 'shore', wait: .8, big: 0 },
  { id: 'spoon', name: 'Silver Spoon', price: 35, likes: ['bluefish', 'striped_bass', 'false_albacore'], wait: .75, big: 0 },
  { id: 'squid', name: 'Fresh Squid', price: 55, likes: ['mahi', 'bluefin', 'weakfish'], where: 'shore', wait: .75, big: 0 },
  { id: 'minnow', name: 'Shiner Minnow', price: 15, likes: ['yellow_perch', 'walleye', 'smallmouth'], where: 'river', wait: .8, big: 0 },
  { id: 'crayfish', name: 'Lake Crayfish', price: 35, likes: ['burbot', 'lake_trout', 'smallmouth'], where: 'river', wait: .75, big: 0 },
  { id: 'plug', name: 'Carved Plug', price: 60, likes: ['northern_pike', 'lake_trout', 'arctic_char'], where: 'river', wait: .75, big: 0 },
  { id: 'popper', name: 'Frog Popper', price: 20, likes: ['peacock_bass', 'snook', 'mayan_cichlid'], where: 'swamp', wait: .8, big: 0 },
  { id: 'mullet', name: 'Live Mullet', price: 40, likes: ['tarpon', 'snook', 'mangrove_snapper'], where: 'swamp', wait: .75, big: 0 },
  { id: 'cutbait', name: 'Cut Bait', price: 60, likes: ['electric_eel', 'alligator_gar'], where: 'swamp', wait: .75, big: 0 },
  { id: 'prawn', name: 'Reef Prawn', price: 20, likes: ['parrotfish', 'butterflyfish', 'clown_triggerfish'], where: 'ember', wait: .8, big: 0 },
  { id: 'octopus', name: 'Baby Octopus', price: 45, likes: ['coral_grouper', 'moray_eel', 'coelacanth'], where: 'ember', wait: .75, big: 0 },
  { id: 'jig', name: 'Flashing Jig', price: 65, likes: ['barracuda', 'giant_trevally'], where: 'ember', wait: .75, big: 0 },
  { id: 'eel', name: 'Moon Eel', price: 90, likes: [], wait: .7, big: 1 },
  { id: 'glimmer', name: 'Glimmer Jar', price: 0, secret: true, likes: [], wait: .6, big: 0, rare: 1 },
];
// Flies, for the river. The same fields as baits: a fly that a fish likes is taken more often.
export const FLIES = [
  { id: 'fuzzy', name: 'Royal Wulff', price: 0, likes: [], wait: 1, big: 0 },
  { id: 'ant', name: 'Carpenter Ant', price: 15, likes: ['smallmouth', 'shad'], wait: .85, big: 0 },
  { id: 'mayfly', name: 'Pale Mayfly', price: 30, likes: ['rainbow_trout', 'brook_trout'], wait: .8, big: 0 },
  { id: 'dragonfly', name: 'Blue Dragonfly', price: 55, likes: ['golden_trout', 'brown_trout'], wait: .8, big: 0 },
  { id: 'mouse', name: 'Deer-Hair Mouse', price: 90, likes: [], wait: .7, big: 1 },
];
// Bobbers are just for fun.
export const BOBBERS = [
  { id: 'classic', name: 'Red Bobber', price: 0 },
  { id: 'duck', name: 'Mallard Decoy', price: 12 },
  { id: 'ladybug', name: 'Ladybug', price: 18 },
  { id: 'whale', name: 'Carved Whale', price: 25 },
  { id: 'bell', name: 'Bell-Metal Bobber', price: 0, secret: true },
  { id: 'owl', name: 'Ilse\'s Owl', price: 0, secret: true },
  { id: 'lily', name: 'Moon Lily', price: 0, secret: true },
  { id: 'frog', name: 'Glass Frog', price: 0, secret: true },
  { id: 'glass', name: 'Calla\'s Float', price: 0, secret: true },
  { id: 'volcano', name: 'Little Grumble', price: 0, secret: true },
];
// Boats. prop: the model in js/props.js. finder: how far away it notices a feeding frenzy.
export const BOATS = [
  { id: 'rowboat', name: 'Rowboat', price: 0, prop: 'rowboat', speed: 5.6, finder: 50, shows: [1, 1] },
  { id: 'skiff', name: 'Bay Skiff', price: 90, prop: 'skiff', speed: 9, finder: 70, shows: [3, 2], motor: 1 },
  { id: 'cruiser', name: 'Offshore Cruiser', price: 260, prop: 'cruiser', speed: 12.5, finder: 130, shows: [4, 4], motor: .7 },
  { id: 'airboat', name: 'Airboat', price: 200, prop: 'airboat', where: 'swamp', speed: 11, finder: 80, shows: [4, 2], motor: 1.35 },
  { id: 'outrigger', name: 'Outrigger', price: 150, prop: 'outrigger', where: 'ember', speed: 10, finder: 95, shows: [3, 3] },
];
export const GEAR = { rod: RODS, bait: BAITS, fly: FLIES, bobber: BOBBERS, boat: BOATS };
// What each shop sells.
export const STOCK = { shore: ['rod', 'bait', 'bobber', 'boat'], river: ['rod', 'fly', 'bait', 'bobber', 'boat'], swamp: ['rod', 'bait', 'bobber', 'boat'], ember: ['rod', 'bait', 'bobber', 'boat'] };
export const gear = (kind, id) => GEAR[kind].find(g => g.id === id) || GEAR[kind][0];
