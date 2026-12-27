// Cinder Quay, the village under the volcano: who lives there, what they say, and the mountain's song. js/song.js runs the story,
// js/chimes.js the stones. A page is { text, art, choices }, as in js/data/tale.js.
// The story counts up in save.song.step:
export const STEP = { start: 0, asked: 1, glass: 2, mallet: 3, open: 4, heart: 5, done: 6 };

// at: [x, z]. turn: which way they face (0 is south, toward the pier). room: inside the tavern.
export const FOLK = {
  oswin: { name: 'Oswin', role: 'Keeper of the song', at: [102.2, -81.6], turn: .7, look: { skin: 0x6b4430, hair: 0xe4dfd2, cut: 'short', beard: 'full', top: 0x7a3f34, under: 0xe6dcc4, legs: 0x4a4340, scarf: 0xc98f3f, tall: 1.05, pose: 'folded' } },
  petra: { name: 'Petra', role: 'Stone carver', at: [111.2, -79.4], turn: .5, look: { skin: 0xc98d66, hair: 0x2f2521, cut: 'bun', hat: 'scarf', hatColor: 0x3f7a80, top: 0xb9b0a0, legs: 0x4f4a4c, apron: 0x7a5a40, wide: 1.1, pose: 'work' } },
  calla: { name: 'Calla', role: 'Float maker', at: [127, -68.2], turn: .1, look: { skin: 0x8a5a3e, hair: 0x3a2a22, cut: 'plait', hat: 'wide', hatColor: 0xd9c48c, top: 0x3f8f8c, under: 0xf0e6d0, legs: 0x5a5048, scarf: 0xd2673f } },
  wyn: { name: 'Wyn', role: 'Innkeeper', at: [139.6, -75], turn: -.2, look: { skin: 0xe6b894, hair: 0xa8643a, cut: 'long', top: 0x7a3f4c, skirt: 0x4a5560, apron: 0xe9e0cc, pose: 'folded' } },
  dorrit: { name: 'Dorrit', role: 'Keeper of the Bellows', room: true, at: [-4.1, -3.1], turn: .25, look: { skin: 0xd9a27c, hair: 0xc9c2b4, cut: 'bun', top: 0x8a4a34, under: 0xefe6d2, skirt: 0x3a4a50, apron: 0xd9cdb0, glasses: 1, wide: 1.12, pose: 'work' } },
  rafferty: { name: 'Rafferty', role: 'Drummer', room: true, at: [3.9, 1.5], stand: [2.7, 2.95], turn: -1.2, look: { skin: 0x5f3d2c, hair: 0x241c1a, cut: 'short', beard: 'tache', hat: 'beret', hatColor: 0xb4532f, top: 0x2f6a70, under: 0xe9dfc6, legs: 0x3f3a40 } },
  bram: { name: 'Bram', role: 'Pearl diver, retired', room: true, at: [4.5, -2.6], stand: [4.9, -1.1], turn: -.1, look: { skin: 0xc08a64, hair: 0x8f8a80, cut: 'bald', beard: 'full', hat: 'knit', hatColor: 0x35566f, top: 0x4a4f52, under: 0xc9b98f, legs: 0x3a3f42, holds: 'pipe', pose: 'folded' } },
};

// ---- the song. Five notes, 0 the lowest. The mountain breathes it in five verses, one from each vent, and every verse starts on the
// note the verse before it stopped on. Only one order of all five fits: `order` names it.
export const VERSES = { west: [2, 3, 4], north: [4, 2, 1], beach: [1, 0, 3], glass: [3, 2, 4], shoulder: [4, 1, 0] };
export const ORDER = ['west', 'north', 'beach', 'glass', 'shoulder'];
export const join = ids => ids.flatMap((id, i) => VERSES[id].slice(i ? 1 : 0)); // the shared note is played once
export const SONG = join(ORDER);
export const VENTS = { west: 'the islet west of the pier', north: 'the islet behind the mountain', beach: 'the west beach', glass: 'beyond the lava', shoulder: 'the mountain\'s shoulder' };

// Calla's glass floats, adrift on the reef. at: [x, z], r: how close is close enough, on foot or [in a boat]
export const FLOATS = [
  { id: 'blue', at: [95.6, -104.8], color: 0x3f8fa8, hint: 'One went round behind the Kettle. You can walk there along the west beach.' },
  { id: 'green', at: [156.6, -107], color: 0x5fb38a, hint: 'One washed into the cove on the far side of the lava.' },
  { id: 'amber', at: [110.4, -55.4], color: 0xd98a3a, hint: 'One is past the stepping rocks, west of the pier. Jump out to it.' },
  { id: 'rose', at: [163.4, -65.4], color: 0xc9627a, hint: 'One is bobbing by the little islet to the east.' },
  { id: 'white', at: [88.6, -107.4], color: 0xdfe9e4, hint: 'One went out west, near the smallest islet of all.' },
];
export const PAID = 25, REWARD = 150;

export const GOAL = [
  'Someone in Cinder Quay must know why the stone chimes stand silent. Oswin keeps them, west of the village.',
  'Find a piece of ember glass. The seam is on the far side of the lava, east of the village. Jump the stones, or sail round.',
  'Take the ember glass to Petra, the stone carver.',
  'Listen at all five vents, work out the order of the verses, then play the whole song on the stone chimes.',
  'The gate has sunk. See what the Kettle has been keeping.',
  'Tell Oswin what was in the Kettle.',
  'Old Grumble sings again, and the Kettle is open to anyone who can carry a tune.',
];
const bye = ['close', 'Goodbye'];
export const TALK = {
  oswin: ({ song: M, save, page }) => {
    const S = STEP;
    if (M.step === S.start) return { text: 'You are looking at my chimes. Good. Nobody does any more. Five stones, five notes, and behind them a gate that has not opened since I had hair the color of yours.', choices: [['chime', 'How does it open?', { text: 'With the mountain\'s own song. Old Grumble breathes it out through five vents, a verse from each. You play it back on the stones, all of it, and the gate goes down. But the mallet cracked, years ago, and stone will not sing for wood.', choices: [['hammer', 'What will it sing for?', () => { M.step = S.asked; page.news(); return { text: 'Ember glass. There is a seam of it across the lava, east of the village. The stones in the lava are safe to land on. The lava is not, before you ask. Bring a piece to Petra.', choices: [['feet', 'I\'ll fetch some']] }; }], ['close', 'Another time']] }], bye] };
    if (M.step < S.mallet) return { text: M.step === S.asked ? 'Across the lava, past the last lamp east of the village. Run, then jump. Or take a boat round, like a person with sense.' : 'That is ember glass, all right. It is still warm. Petra will be unbearable about it. Off you go.', choices: [['vent', 'Where are the five vents?', page.vents], bye] };
    if (M.step === S.mallet) return { text: M.heard.length < 5 ? `You have ${M.heard.length ? `${M.heard.length} of the five verses` : 'none of the verses yet'}. Stand by a vent and listen. What you hear goes in your notes.` : 'You have all five verses. Now put them in order and play them through.', choices: [
      ['chime', 'What order do they go in?', { text: 'My mother taught me this. The mountain never takes a breath in the middle of a note. Wherever one verse stops, the next one starts, on that same note. All five verses, each of them once.', choices: [['chime', 'I\'ll work it out'], ...(M.heard.length === 5 ? [['hint', 'Which one is first?', { text: 'The one on the islet west of the pier. Everything else follows from its last note. Mostly.', art: 'order 1', choices: [['chime', 'That helps'], ['hint', 'And after that?', { text: 'Out to the back of the mountain, then the beach. Two left, and I refuse to help you with two.', art: 'order 3', choices: [['chime', 'Fair enough'], ['hint', 'Please, Oswin', { text: 'The whole song, then. Play it as if you had thought of it yourself.', art: 'order 5', choices: [['chime', 'Thank you']] }]] }]] }]] : [])] }],
      ['vent', 'Where are the five vents?', page.vents], bye] };
    if (M.step === S.open) return { text: 'It opened. I felt it in my teeth. Go in! I am too old to be first, and much too curious to be last, so be quick.', choices: [bye] };
    if (M.step === S.heart) return { text: 'Well? What was in there?', choices: [['notes', 'A rod, and a letter', () => { M.step = S.done; save.coins += REWARD; save.write(); page.news(); page.cheer(); return { text: 'She made a rod out of it. Of course she did. My mother could not leave a rock alone. Keep it, it was always meant for whoever played. This is what the village put by for the day the gate opened. It has been a while, so there is interest.', art: `coins${REWARD}`, choices: [['chime', 'Thank you, Oswin']] }; }]] };
    return { text: 'I play it every evening now. The mountain comes in on the low notes. We are not good, but we are together.', choices: [['chime', 'May I play?', () => { page.chimes(); return null; }], bye] };
  },
  petra: ({ song: M, page }) => {
    const S = STEP;
    if (M.step === S.glass) return { text: 'Give it here. No, do not hold it like that, it is not a fish. Look at that edge. Look at the fire in it!', choices: [['hammer', 'Can you make a mallet?', () => { M.step = S.mallet; page.news(); page.cheer(); return { text: 'I had the handle ready. I have had the handle ready for nineteen years. There. Hit the stones as if you mean it, they can take it. But you will need the song first, and the mountain only breathes it out in pieces.', art: 'mallet', choices: [['chime', 'It\'s beautiful']] }; }]] };
    if (M.step < S.glass) return { text: 'I cut the chimes\' caps, and the steps, and that bench, which is why it is comfortable. The mallet was my father\'s. It cracked, and I have not found ember glass this side of the lava since.', choices: [['hammer', 'Ember glass?', { text: 'Black, with a coal inside. It grows where the lava meets the sea, over on the far bank. I would go myself, but I have seen how I jump.' }], bye] };
    return { text: M.step === S.mallet ? 'If it sounds wrong, it is not the mallet.' : 'You can hear them from the pier when the wind is right. I tell visitors I made them. I made the caps.', choices: [bye] };
  },
  calla: ({ song: M, save, page }) => {
    const left = FLOATS.filter(f => !M.floats.includes(f.id));
    if (!M.met.includes('calla')) return { text: 'I blow glass floats for the nets. Last storm took five of my best off the rack, and they are still out there, showing off. I can see one from here and I cannot swim to save my life.', choices: [['float', 'I\'ll bring them back', () => { M.met.push('calla'); save.coins += PAID * (5 - left.length); page.news(); return left.length ? { text: `${left.length < 5 ? `You have ${5 - left.length} already? I like you. ` : ''}${PAID} coins for each one. Where they went is in your notes. Mind the pink one. It is my favorite, and it knows.`, choices: [['boat', 'I\'ll find them']] } : page.floats(); }], bye] };
    if (!left.length) return { text: 'All five, back on the rack. I have tied them on with a proper knot this time. I had to ask Bram how.', choices: [bye] };
    return { text: left.length === 1 ? 'Only one left. I will not sleep until it is home. I will nap, but I will not sleep.' : 'Any sign of them?', choices: [...left.map(f => ['hint', `The ${f.id} one`, { text: f.hint }]), bye] };
  },
  wyn: ({ page }) => ({ text: 'The Warm Stone. The floors are heated, by the mountain, at no extra charge. Guests say they have never slept so well or so nervously. When shall I wake you?', wide: true, choices: [['dawn', 'At dawn', () => page.sleep(.015, 'clear')], ['day', 'Mid-morning', () => page.sleep(.2, 'clear')], ['dusk', 'At sunset', () => page.sleep(.52, 'clear')], ['night', 'After dark', () => page.sleep(.7, 'clear')], ['rain', 'When it rains', () => page.sleep(.3, 'rain')], ['close', 'Not now']] }),
  dorrit: ({ song: M }) => ({ text: ['Welcome to the Bellows. If the glasses rattle, that is the mountain. If the whole bar rattles, that is Rafferty.', 'Over the lava for ember glass? Take the jump at a run. Everyone who strolled it has a story, and a limp.', 'Is that ember glass? Off my bar, please, the last piece left a ring.', 'Five vents. The one behind the mountain you will only reach by boat. It has the prettiest verse, and it knows nobody visits.', 'We all heard it. Bram cried. He says it was the smoke.'][M.step] || 'The one who played the song drinks for nothing here. It is ginger, so do not get excited.', choices: [['eye', 'Who lives here?', { text: 'Oswin minds the chimes. Petra cuts stone. Calla makes glass and loses it. Wyn has the inn. A hermit crab keeps the store. Do not ask about his shell, he is between shells.' }], bye] }),
  rafferty: ({ song: M, page }) => ({ text: M.drums ? 'You are back! Same beat, more feeling. Or more beat, same feeling. Let us find out.' : 'Two drums. Low on your left, high on your right. The beats come down, you hit them on the line. Keep up to the end and there is something in it for you.', choices: [['drum', 'Play the drums', () => page.play('drum')], ['close', 'Maybe later']] }),
  bram: ({ song: M }) => ({ text: ['A clown triggerfish will watch you with one eye and your bait with the other. Trust neither.', 'Giant trevally keep to the outside of the reef, where the bottom drops away. When one takes, hold on and reconsider your life.', 'Moray eels like the north side, after dark. They are shy. They look furious, but it is only their face.', 'There is a fish in the Kettle older than the mountain. Four fat fins, like it was about to walk ashore and changed its mind. I saw it once, down deep, blue as evening.'][Math.floor(Math.random() * (M.step >= STEP.open ? 4 : 3))], choices: [bye] }),
};
export const LETTER = { text: '“If you are reading this, you listened to all of it, which is more than the council ever did. The Kettle is where the mountain keeps its oldest things. One of them swims. I cut this rod from a single vein of ember glass, and it throws a line farther than any I know. Be kind to the old blue one. M.”' };
