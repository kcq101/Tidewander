// Stiltwater, the village in the swamp: who lives there, what they say, and the puzzle of the mirrors. js/marsh.js runs the story,
// js/mirrors.js the light. A page is { text, art, choices }, as in js/data/tale.js.
// The story counts up in save.marsh.step:
export const STEP = { start: 0, asked: 1, eel: 2, lamp: 3, open: 4, eye: 5, done: 6 };

// at: [x, z]. turn: which way they face (0 is south, toward the lagoon). room: inside the tavern.
export const FOLK = {
  perpetua: { name: 'Perpetua', role: 'Innkeeper', at: [15.2, 53.2], turn: .2, look: { skin: 0x8a5a3e, hair: 0x2a211d, cut: 'bun', hat: 'scarf', hatColor: 0xc9853f, top: 0x4f7a78, skirt: 0x7a4a3c, apron: 0xe4dac2, wide: 1.1, pose: 'folded' } },
  anselm: { name: 'Anselm', role: 'Lamp mender', at: [38.6, 65.7], turn: -.6, look: { skin: 0xd9a57e, hair: 0xb9b2a4, cut: 'short', beard: 'full', hat: 'knit', hatColor: 0xa8503c, top: 0x4b5a50, under: 0xd8cdb4, legs: 0x4a453c, apron: 0x8a6a48, glasses: 1, wide: 1.08, pose: 'work' } },
  linnea: { name: 'Linnea', role: 'Naturalist', at: [-2.5, 45.6], turn: 1.1, look: { skin: 0xf0c8a6, hair: 0xc99a52, cut: 'plait', hat: 'wide', hatColor: 0xb9a878, top: 0x6f7f56, under: 0xe9e0cc, legs: 0x5a5444, scarf: 0x9a4f3a, glasses: 1 } },
  odile: { name: 'Odile', role: 'Keeper of the Hollow Reed', room: true, at: [-4.1, -3.1], turn: .25, look: { skin: 0x6f4632, hair: 0x3a2f2a, cut: 'bun', top: 0xb8653f, under: 0xf0e8d6, skirt: 0x3f5a4c, apron: 0xe0d5b8, pose: 'work' } },
  pim: { name: 'Pim', role: 'Frog trainer', room: true, at: [3.9, 1.5], stand: [2.7, 2.95], turn: -1.2, look: { skin: 0xdba47c, hair: 0x7a3b22, cut: 'short', hat: 'cap', hatColor: 0x5f8a52, top: 0x8a6a3c, under: 0xe6dcc0, legs: 0x46503c, tall: .95 } },
  cassius: { name: 'Cassius', role: 'Old ferryman', room: true, at: [4.5, -2.6], stand: [4.9, -1.1], turn: -.1, look: { skin: 0x5f3d2c, hair: 0xe0dcd0, cut: 'bald', beard: 'full', top: 0x5a5148, under: 0xc9b98f, legs: 0x3f4648, scarf: 0x7d3f35, holds: 'pipe', pose: 'folded' } },
};

// ---- the light. Everything stands on a grid of 6 steps: node [u, v] is at x = -10 + 6u, z = 68 + 6v.
// Directions count eighths of a turn: 0 is +x (east), 2 is +z (south), 4 is west, 6 is north.
export const LIGHT = {
  lamp: [8, 0], dir: 4, gate: [4, 6],
  mirrors: [[2, 0], [0, 6], [6, 4], [2, 2], [2, 4], [6, 6]],
  lilies: [[5, 5], [2, 1], [1, 6]],
  start: [0, 5, 6, 0, 7, 1],          // how each mirror stands at first, in sixteenths of a turn
  answer: [6, 3, 2, 3, 7, 7],         // the only way that wakes all three lilies and still reaches the roots
  order: [0, 3, 5, 2, 4, 1],          // which mirror the light meets first, second, and so on
};
// What Linnea wants to see. at: [x, z], r: how close is close enough. shy: closer than this and they are gone.
export const CREATURES = [
  { id: 'manatee', name: 'Manatee', at: [30, 88], r: 8, hint: 'A grey back in the lagoon, big as a rowboat and twice as calm.', found: 'It looks at you with one small eye, decides you are weather, and goes back to its lunch.' },
  { id: 'spoonbill', name: 'Roseate spoonbills', at: [35, 77], r: 11, shy: 5, hint: 'Pink, on a small island east of the lagoon. Stop the boat early. If they can hear you breathe, they leave.', found: 'Four of them, sweeping their bills through the shallows like people looking for a dropped ring.' },
  { id: 'caiman', name: 'Spectacled caiman', at: [55.4, 73], r: 7.5, hint: 'Cypress Hollow. If a log has eyelids, write it down.', found: 'It has not blinked once. You are fairly sure it is related to the shopkeeper.' },
];
export const PAID = 25, REWARD = 120;

export const GOAL = [
  'The Hollow Reed in Stiltwater is the place to ask about the bronze mirrors on the lagoon.',
  'Ask Anselm at the lamp house why the lamp is dark. It stands at the east end of the boardwalk.',
  'Catch an electric eel for Anselm. They keep to the Mangrove Maze, west of the lagoon.',
  'Turn the mirrors until the light wakes all three moon lilies and ends at the living roots, south of the lagoon.',
  'The roots have let go. Take the boat through and see what they were holding.',
  'Tell Odile what was in the Blue Eye.',
  'The lamp burns every night, and the Blue Eye is open to anyone who asks nicely.',
];
const bye = ['close', 'Goodbye'];
export const TALK = {
  odile: ({ marsh: M, save, page }) => {
    const S = STEP;
    if (M.step === S.eye) return { text: 'You are dripping blue. Nobody drips blue unless they have been in the Eye.', choices: [['notes', 'There was a basket', () => { M.step = S.done; save.coins += REWARD; save.write(); page.news(); page.cheer(); return { text: 'My grandmother\'s. She said the light opened the way, and we all nodded and thought it was a poem. Here. This jar on the bar has said “for the lamp” since before I was born.', art: `coins${REWARD}`, choices: [['tavern', 'Thank you, Odile']] }; }]] };
    const more = M.step === S.start ? [['mirror', 'What are the bronze mirrors for?', { text: 'Six of them, out on the water. They passed the lamp\'s light along, one to the next. It woke the moon lilies, and then it reached the roots at the south end, and the roots let go. There is a spring behind them, they say. The Blue Eye.', choices: [['flame', 'Why did it stop?', () => { M.step = S.asked; page.news(); return { text: 'The lamp went dark. Anselm says he is working on it. He has been working on it for eleven years. East end of the boardwalk, big tank, no eel.', choices: [['feet', 'I\'ll ask him']] }; }], ['close', 'Another time']] }]] : [];
    return { text: ['Welcome to the Hollow Reed. Mind the third floorboard, it is mostly an opinion.', 'Anselm is at the lamp house. Speak up, he hums.', 'An eel? He wants another eel? I still have a mark from the last one.', 'I can see the light from the window. The whole village came out to look and pretended they were passing.', 'The roots moved. My mother owes my grandmother an apology.'][M.step] || 'Evening, lamplighter. Sit anywhere that holds you.', choices: [...more, ['eye', 'Who lives here?', { text: 'Perpetua has the inn. Anselm has the lamp. The one with the notebook is Linnea, she came for a week, two years ago. Pim trains frogs. The caiman runs the store, and he is very fair.' }], bye] };
  },
  anselm: ({ marsh: M, save, page }) => {
    const S = STEP;
    if (M.step <= S.asked) return { text: 'She ran on eel, this lamp. One good electric eel in the tank and she would throw light clear across the lagoon. Then old Bernadette retired. I carried her back to the maze myself. We both cried. Mostly me.', choices: [['creature', 'I could catch you another', () => { M.step = S.eel; page.news(); return { text: 'Would you? They like the narrow water in the mangroves, and they like it dark. Cut bait, if you can stand it. Lift it by the line, not by the eel.', choices: [['boat', 'I\'ll look in the maze']] }; }], bye] };
    if (M.step === S.eel) return save.fish.electric_eel ? { text: 'Look at that. Look at that! No, don\'t hold it out to me. In the tank. Gently. And stand on the rubber.', choices: [['flame', 'Into the tank', () => { page.lamp(); return null; }]] } : { text: 'No eel yet? Try the maze, west side, under the mangroves. After dark they come up to breathe every few minutes, and you hear it before you see it.', choices: [['hint', 'Where in the maze?', { text: 'Here, more or less. Long, brown, orange underneath. Very bad temper, very good company.', art: 'eel', choices: [['boat', 'Got it']] }], bye] };
    if (M.step === S.lamp) return { text: 'There she goes. Now it is only mirrors. Go to a post and turn it, one notch at a time, and watch where the light lands. It has to wake all three lilies on its way, or the roots stay shut.', choices: [['hint', 'How does the light turn?', { text: 'Like a ball off a wall: it leaves as steeply as it came. Edge-on, it slips right past. This is how it stands now. I keep the chart up to date, you will find it in your notes.', art: 'light', choices: [['mirror', 'I\'ll work it out'], ['hint', 'Where does it start?', { text: 'The dock mirror first, then the post straight out from the dock. From there it wants to cross the whole lagoon on a slant. The far corner is the only post that can catch it.', art: 'light 3', choices: [['mirror', 'That helps'], ['hint', 'Just show me all of it', { text: 'My mother would be ashamed of us both. There.', art: 'light 7', choices: [['mirror', 'Thank you, Anselm']] }]] }]] }], bye] };
    return { text: M.step === S.open ? 'They let go! I heard it from here, like a very old chair. Well, go on. Somebody has to see what is in there.' : 'She burns all night now. The new eel likes the radio. I have named her Odette, and I would prefer you did not tell Odile.', choices: [bye] };
  },
  perpetua: ({ page }) => ({ text: 'The Slow Hammock. No beds, only hammocks, and nobody has ever asked for a bed twice. When shall I tip you out?', wide: true, choices: [['dawn', 'At dawn', () => page.sleep(.015, 'clear')], ['day', 'Mid-morning', () => page.sleep(.2, 'clear')], ['dusk', 'At sunset', () => page.sleep(.52, 'clear')], ['night', 'After dark', () => page.sleep(.7, 'clear')], ['rain', 'When it rains', () => page.sleep(.3, 'rain')], ['close', 'Not now']] }),
  linnea: ({ marsh: M, page }) => {
    const left = CREATURES.filter(c => !M.seen.includes(c.id));
    if (!M.met.includes('linnea')) return { text: 'Shh. Sorry. Habit. I am writing down everything that lives here, and three of them will not hold still for a person who smells of ink. You smell of fish. It could work.', choices: [['eye', 'Which three?', () => { M.met.push('linnea'); page.news(); return { text: `${left.map(c => c.hint).join(' ')} Get close enough to look, and ${PAID} coins for each one.`, choices: [['boat', 'I\'ll keep my eyes open']] }; }], bye] };
    if (!left.length) return { text: 'Volume two is done. It has your name on page one. Volume three is moths, and you are welcome to stay out of it.', choices: [bye] };
    return { text: left.length === 1 ? 'One left. I have already drawn the frame around the empty space.' : 'Any luck? I saw a very good beetle.', choices: [...left.map(c => ['hint', c.name, { text: c.hint }]), bye] };
  },
  pim: ({ marsh: M, page }) => ({ text: M.frogs ? 'Back again! Duchess has been doing push-ups. I think. It is hard to tell with frogs.' : 'You press, she crouches. You let go, she jumps. Hold too long and she thinks about flies. First to the far bank wins. I should say that Duchess has never lost.', choices: [['frog', 'Race the frogs', () => page.play('frog')], ['close', 'Maybe later']] }),
  cassius: ({ marsh: M }) => ({ text: ['Forty years I poled a ferry over that lagoon. You learn two things. Water is heavy, and nobody tips.', 'A tarpon will jump at the very end, when you have stopped being careful. So will most people.', 'Best peacock bass is off the east side, in full sun. They dress like that and then they expect privacy.', 'There is a fish in the Blue Eye that breathes air. My brother saw it. He took up farming.'][Math.floor(Math.random() * (M.step >= STEP.open ? 4 : 3))], choices: [bye] }),
};
export const FOUND = c => ({ text: c.found, art: `creature ${c.id}`, choices: [['fun', `Write it down (+${PAID})`]] });
export const LETTER = { text: '“Whoever turned the mirrors: well done, that took me a whole summer. The big red one in this spring comes up for air and for good manners. This jar holds the light of the lagoon. Rare fish cannot leave it alone, here or anywhere. Close the lid when you are finished. O.”' };
