// The people of Lowbell Harbor: how they look and where they stand. What they say is in js/data/tale.js.
// at: [x, z]. turn: which way they face (0 is south, toward the lake). block: how much room they take.
export const PEOPLE = {
  fenwick: { name: 'Fenwick', role: 'Innkeeper', at: [-100.6, 8.3], turn: .3, look: { skin: 0xe2ac86, hair: 0x8b8378, cut: 'bald', beard: 'tache', top: 0x4a5f52, under: 0xe9e0cc, legs: 0x4b4640, apron: 0xd9d0b8, wide: 1.16, pose: 'folded' } },
  tobias: { name: 'Tobias', role: 'Retired netmaker', at: [-90.9, 34.5], turn: -.5, look: { skin: 0xd79a72, hair: 0xd8d4c8, cut: 'short', beard: 'full', hat: 'knit', hatColor: 0x34505f, top: 0x34505f, coat: 0x7d7558, legs: 0x3f4648, holds: 'pipe', stern: 1 } },
  ada: { name: 'Ada', role: 'Miller', at: [-63.6, 44.4], turn: -1.2, look: { skin: 0x9a6547, hair: 0x2a211d, cut: 'short', hat: 'scarf', hatColor: 0xb8653f, top: 0x7c8b83, under: 0xdcd2ba, legs: 0x5a5148, apron: 0xe6dfcd, pose: 'folded' } },
  wren: { name: 'Wren', role: 'Painter', at: [-82.9, 16.3], turn: 1.5, look: { skin: 0xf0c4a0, hair: 0xa5532f, cut: 'plait', hat: 'beret', hatColor: 0x6d4259, top: 0x5b7f86, skirt: 0x4a5a63, scarf: 0xd2a94f, glasses: 1, pose: 'paint' } },
  // inside the tavern
  maren: { name: 'Maren', role: 'Keeper of the Drowned Bell', room: true, at: [-4.1, -3.1], turn: .25, look: { skin: 0xeeb68f, hair: 0x7a3b22, cut: 'bun', top: 0x3f5f66, under: 0xf0e8d6, skirt: 0x5a3f35, apron: 0xe4dac2, pose: 'work' } },
  joss: { name: 'Joss', role: 'Ferry hand', room: true, at: [4.7, -2.7], stand: [5.5, -1.2], turn: 0, look: { skin: 0x7a4c34, hair: 0x1f1916, cut: 'short', hat: 'cap', hatColor: 0x6a5a40, top: 0x7d3f35, under: 0xe0d7c2, legs: 0x3d4650, scarf: 0x3f6f78 } },
  ilse: { name: 'Ilse', role: 'Retired schoolteacher', room: true, at: [3.95, 1.55], stand: [2.7, 2.95], turn: -1.2, look: { skin: 0xe9bd9a, hair: 0xc9c6c0, cut: 'bun', top: 0x54466b, skirt: 0x463a54, scarf: 0xb9b2a0, glasses: 1, tall: .94 } },
};
