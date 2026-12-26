// What everyone at the lake says, and the story of the keeper's lantern. js/tale.js runs it.
// A page is { text, art, choices }. A choice is [icon, words, what happens]: another page, or something to do that may return one.
// The story counts up in save.tale.step:
export const STEP = { start: 0, asked: 1, riddle: 2, chart: 3, lantern: 4, cove: 5, tarn: 6, rod: 7, done: 8 };
export const RIDDLE = ['One whisker, and not on his lip but his chin.', 'He\'s cod by his cousins and eel by his skin.', 'He sleeps through the sunshine and works through the dark,', 'where the lake runs too deep for an anchor to mark.'];
export const CHART = ['Put the mill straight behind the chapel.', 'Put the lookout straight behind the split rock.', 'Hold both at once, and drop your line.'];
export const VERSE = ['Cold and grey, the fisher stands before the day\'s begun.', 'Her neighbor will not leave her stone until it\'s warm with sun.', 'When all the sky has turned the color of his coat, the thief goes by.', 'And last comes one with a single word, who asks it of the sky.'];
export const ORDER = ['heron', 'turtle', 'fox', 'owl'];
export const BEACON = { heron: 'A stone heron beside an iron bowl.', turtle: 'A stone turtle beside an iron bowl.', fox: 'A stone fox beside an iron bowl.', owl: 'A stone owl beside an iron bowl.' };
// The stone door: how far round each ring stands at first, and where the chapel window says they belong (eighths of a turn, clockwise from the top).
export const RINGS = { start: [5, 2, 6], want: [1, 6, 3] };
export const PIKE = 36; // inches: how big Ada's pike must be
// Where Wren stood to paint. at: [x, z], r: how close is close enough. look: where the painting looks, and from how high.
export const VIEWS = [
  { id: 'mill', name: 'Sails at the Shore', at: [-70.5, 47], r: 5, eye: 3.2, look: [-59, 4.6, 40], t: .53 },
  { id: 'chapel', name: 'The Round Window', at: [-97.5, 73.6], r: 3.6, eye: 3, look: [-97.6, 3.8, 62], t: .2 },
  { id: 'drowned', name: 'Bare Trees, Early', at: [-128.5, 82], r: 6, eye: 3.2, look: [-142, 2.5, 89], t: .03 },
];
const paid = 25;

// What to do next, as written on the notes page of the journal.
export const GOAL = [
  'Someone in the tavern at Lowbell Harbor may know about the lights on the lake.',
  'Ask Tobias where the keeper\'s lantern went. He fishes from the end of the village dock.',
  'Catch the fish in Tobias\'s riddle, then go back to him.',
  'Find the spot on the lake where both lines meet, and cast there.',
  'Light the four stone beacons, in the order the verse gives.',
  'The mist is off Hollow Cove. Take the boat in and see what it was hiding.',
  'The stone door is open. Explore the tarn behind it.',
  'Tell Maren what you found.',
  'The beacons are lit and the lake has a keeper again.',
];

export const TALK = {
  maren: ({ tale: T, save, page }) => {
    const S = STEP, more = [];
    if (T.step === S.start) more.push(['lantern', 'What are the stone beacons for?', { text: 'Four of them, round the lake. A keeper lit them every evening so the boats could find home. The last was Edda Lowe. One autumn she put out the lights, rowed off, and the mist came down on Hollow Cove. It has not lifted since.', choices: [
      ['flame', 'Could they be lit again?', () => { T.step = S.asked; page.news(); return { text: 'Only from the keeper\'s own lantern, they say, and nobody has seen that in thirty years. Tobias mended her nets. If she told anyone, it was him. End of the dock, most hours.', choices: [['feet', 'I\'ll ask him']] }; }], ['close', 'Another time']] }]);
    else if (T.step === S.lantern) more.push(['hint', T.lit.length ? 'Some of the lights went out' : 'What does the verse mean?', { text: 'Read it again, slowly. It never says north or south. It says when. I would call it one whole day, from one end to the other.', art: 'day', choices: [['hint', 'Which one is first?', { text: 'Who fishes at first light, stands on one leg and never says good morning? Start there. If a light goes out behind you, it was lit out of turn.', art: 'order1', choices: [['feet', 'That helps']] }], ['feet', 'I\'ll work it out']] }]);
    else if (T.step === S.rod) return { text: 'All four lit, and you come in wearing that face. You found her, then.', choices: [['notes', 'She left a letter', () => { T.step = S.done; page.news(); page.cheer(); save.coins += 100; save.write(); return { text: 'So she walked over the pass because she was tired, and not because she was sad. I have been wrong about that for thirty years. Sit down. Your supper is on the house, tonight and every night. And take this, it was put by for the next keeper.', art: 'coins', choices: [['tavern', 'Thank you, Maren']] }; }]] };
    return { text: T.step === S.start ? 'Come in, come in. This is the Drowned Bell. There is stew, there is a fire, and there is Joss, who thinks he can play darts.' : T.step < S.done ? ['', 'Tobias is on the dock. Bring him a question, he likes those better than hellos.', 'Tobias set you a riddle? He set me one in school. I am still cross about it.', 'Two lines that cross, is it? My father found his crab pots that way.', 'I saw a light on the water. I had to put down a tray.', 'The mist has gone from the cove. I can see rocks I had forgotten.', 'A door, in the rock? Edda, you old mole.'][T.step] || '' : 'Evening, keeper. Your usual?', choices: [...more, ['eye', 'Who lives here?', { text: 'Fenwick has the inn. Ada runs the mill across the footbridge. Wren paints by the water and forgets to eat. The beaver runs the store and will not discuss it.' }], ['close', 'Goodbye']] };
  },
  tobias: ({ tale: T, save, page }) => {
    const S = STEP, bye = ['close', 'Goodbye'];
    if (T.step < S.asked) return { text: 'Mind the crates. If you are after perch, drop it by the posts. If you are after a story, Maren tells them better, and she is indoors.', choices: [bye] };
    if (T.step === S.asked) return { text: 'Edda\'s lantern? I know where it is. I gave my word I would only tell a proper fisher. So: bring me the one in this riddle.', choices: [['notes', 'Let\'s hear it', () => { T.step = S.riddle; page.news(); return { verse: RIDDLE, choices: [['feet', 'I\'ll find him']] }; }], bye] };
    if (T.step === S.riddle && save.fish.burbot) return { text: 'A burbot! Ugliest fish in the lake, and the best company. That is him. Right. I keep my word.', choices: [['notes', 'So where is the lantern?', () => { T.step = S.chart; page.news(); return { text: 'She locked it in an iron box and sank it. She gave me the marks:', verse: CHART, choices: [['boat', 'I\'ll take the boat out']] }; }]] };
    if (T.step === S.riddle) return { verse: RIDDLE, choices: [['hint', 'Could you draw him?', { text: 'There. Deep water, out in the middle, once the sun is down. If you can\'t wait for night, Fenwick will give you a bed until then.', art: 'burbot', choices: [['feet', 'Now I see him']] }], bye] };
    if (T.step === S.chart) return { text: 'No luck yet? They are two straight lines. Where they cross, you stop.', verse: CHART, choices: [['hint', 'Could you draw it?', { text: 'This is what you see from the boat. When you have one, row along it until you have the other.', art: 'marks', choices: [['hint', 'Show me on the map', { text: 'Don\'t tell Edda. Cast right where they cross.', art: 'cross', choices: [['boat', 'Got it']] }], ['boat', 'That will do']] }], bye] };
    return { text: T.step === S.lantern ? 'You raised it! It still smells of fish oil. Go on, then. It is not for keeping indoors.' : T.step < S.done ? 'Thirty years I looked at that mist. I could have mended a lot of nets.' : 'Heard you put a sturgeon back up there, or you will when you meet her. Good. She was here first.', choices: [bye] };
  },
  fenwick: ({ page }) => ({ text: 'The Heron\'s Rest. Clean sheets, no charge for anyone who fishes, and I wake you whenever you like. When shall it be?', wide: true, choices: [['dawn', 'At dawn', () => page.sleep(.015, 'clear')], ['day', 'Mid-morning', () => page.sleep(.2, 'clear')], ['dusk', 'At sunset', () => page.sleep(.52, 'clear')], ['night', 'After dark', () => page.sleep(.7, 'clear')], ['rain', 'When it rains', () => page.sleep(.3, 'rain')], ['close', 'Not now']] }),
  ada: ({ tale: T, save, page }) => {
    const best = save.fish.northern_pike?.best || 0;
    if (T.pike) return { text: 'Eleven ducklings on the water this morning. Eleven! I count them twice now, just because I can.', choices: [['close', 'Goodbye']] };
    if (T.met.includes('pike') && best >= PIKE) return { text: `${best} inches? That is him. That is the one. Look at the teeth on it.`, choices: [['fun', 'Your ducks are safe', () => { T.pike = true; save.coins += 60; save.write(); page.news(); page.cheer(); return { text: 'Here, this is the winter\'s flour money, and I have never been gladder to spend it.', art: 'coins60', choices: [['close', 'Good luck, Ada']] }; }]] };
    return { text: T.met.includes('pike') ? `Three feet if he is an inch. ${best ? `Yours was ${best}. That was his nephew.` : 'He hides where the weeds and the dead trees are.'}` : 'You fish? Good. There is a pike out there as long as a door is wide. He has had two of my ducklings. I want him gone.', choices: [T.met.includes('pike') ? ['hint', 'Where does he hide?', { text: 'Here by the mill, and over in the Drowned Wood. He likes a carved plug, and he likes a grey morning.', art: 'pike' }] : ['angler', 'I\'ll find him', () => { T.met.push('pike'); page.news(); return { text: 'Three feet long, or it doesn\'t count. The small ones have done nothing wrong.' }; }], ['close', 'Goodbye']] };
  },
  wren: ({ tale: T, save, page }) => {
    if (T.views.length === VIEWS.length) return { text: 'Maren hung all three by the fire. People keep asking who found the places, and I keep saying you.', choices: [['close', 'Goodbye']] };
    const left = VIEWS.filter(v => !T.views.includes(v.id));
    if (!T.met.includes('wren')) return { text: 'Hold still. No, go on, you are the wrong color anyway. I paint this lake and then I forget where I was standing. It is a real problem.', choices: [['eye', 'I could find the places', () => { T.met.push('wren'); page.news(); return { text: `Would you? There are three. Stand where I stood and I will know it. Here is the first.`, view: left[0].id, choices: [['feet', 'I\'ll look for it']] }; }], ['close', 'Goodbye']] };
    return { text: left.length === 1 ? 'Only one left. I think my feet were cold.' : 'Any luck? I remember the light. I never remember the place.', view: left[0].id, choices: [...(left.length > 1 ? [['notes', 'Show me another', { text: 'This one, then.', view: left[1].id, choices: [['feet', 'I\'ll look for it']] }]] : []), ['close', 'Goodbye']] };
  },
  joss: ({ tale: T, page }) => ({ text: T.darts ? 'You again. My arm was tired last time, you should know that.' : 'Three darts each, most points wins. Loser says something nice about the winner\'s hat.', choices: [['darts', 'Play darts', () => page.play('darts')], ['close', 'Maybe later']] }),
  ilse: ({ tale: T, page }) => ({ text: T.stones ? 'Sit. This time I shall not go easy on you.' : 'I taught arithmetic in this village for forty years. Take as many stones as you like, but only from one row. Whoever takes the last stone wins.', choices: [['stones', 'Play stones', () => page.play('stones')], ['hint', 'What is the trick?', { text: 'I never tell. But if two rows are left and they match, I would hate for it to be my turn.', art: 'pairs', choices: [['stones', 'Play stones', () => page.play('stones')], ['close', 'Interesting']] }], ['close', 'Maybe later']] }),
};
export const FOUND = v => ({ text: `This is the place. The hills line up just as they do in the painting.`, view: v.id, choices: [['fun', `Tell Wren (+${paid})`]] });
export const LETTER = { text: '“If you are reading this, you have been to every shore I looked after. I was tired, not sad, so I took the high road over the pass. The rod is yours. The old one in this pool was here before the village. If you meet her, be kind, and put her back.  E. Lowe”' };
export const PAID = paid;
