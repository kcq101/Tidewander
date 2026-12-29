// Things you are most likely to change live here.
export const GAME = {
  title: 'Tidewander',          // working title: change it here (and in index.html's <title>)
};

// Who you play as first: 'angler', 'otter', 'duckling' or 'frog' (see js/data/characters.js).
// 'angler' is the 3D file below. To use another Meshy model, export it rigged with idle, walk and run
// animations, put the .glb in assets/ and change `model`. If the file can't be read, the otter steps in.
export const CHARACTER = {
  look: 'angler',
  model: 'assets/angler.glb',
  height: 2.35,                 // world units
  // Where the painted mouth and eyes are on the model at rest, two units tall, facing you: [x, y]. size: half the width of the
  // patch each is drawn on. Use `face: null` for a model whose face should be left alone.
  face: { mouth: [-.001, 1.541], size: .07, eyes: [[-.0785, 1.6375], [.0765, 1.6375]], eye: .047, skin: 0xfdc297 },
  // How far each clip carries the body in one full cycle (two steps), in world units, and how far into a cycle the run clip
  // starts compared with the walk. With these right, a planted foot stays where it is. Measured from the feet of angler.glb.
  gait: { walk: 1.47, run: 3.6, runLag: .24 },
  turn: 0,                      // radians, if the model faces the wrong way
};

// The songs, by place. Volume 0 turns them off; the sea, birds and fishing sounds stay.
export const MUSIC = {
  songs: {
    shore: 'assets/music/coastal-field-exploration.mp3', river: 'assets/music/misty-fireside.mp3',
    swamp: 'assets/music/by-you.mp3', ember: 'assets/music/tiki-island-sway.mp3',
  },
  volume: .55,
  duck: .4,                     // how much of it is left while a catch is celebrated
  hush: .08,                    // how much of it is left while you listen to the mountain's song or keep a drum beat
  fade: 3,                      // seconds to change from one song to the other
};

// Every other sound: fishing, footsteps, the sea, birds. Lower it to let the songs through.
export const EFFECTS = { volume: .8 };

export const MOVE = { speed: 5.4, turn: 12, wade: -0.34, maxStep: 0.72 };

// The game starts in walking mode, where nothing casts. The button on the right swaps to fishing mode, where the feet stay put.
// Two thumbs. In Angler the screen is split: one side walks (or pulls back to cast, and reels), the other looks (and leans the rod).
// In Easy the first thumb walks from anywhere and a second thumb looks; in fishing mode every thumb looks and a tap casts.
export const CONTROLS = {
  walkSide: 'right',            // 'right' or 'left'
  look: { speed: .0052, ease: .75, rest: 1.6 }, // speed: radians per pixel; ease = how quickly the tilt drifts back while walking; rest = seconds the camera stays where you turned it
};

// Where the camera sits. pitch: how steeply it looks down, in radians; low shows the horizon, steep shows the water.
export const VIEW = {
  low: { pitch: .22, dist: 9.4, ahead: 0, up: 2.75, fov: 6 },     // walking and boating
  steep: { pitch: .85, dist: 20, ahead: 2.9, up: .7, fov: 0 },    // casting, waiting and fighting
  read: .38,                    // pitch when standing still with fish close by, so you can pick a target
  ready: .6,                    // pitch in fishing mode, before a cast
  range: [.03, 1.02],           // how far a thumb can tilt it
  fishRange: [.61, 1.05],       // and while a line is out
  // Swinging round behind you. It waits until you have kept to a new course for `after` seconds, more than `slack` radians
  // off its own, then turns no faster than `speed` radians a second. Zigzags and quick looks to the side leave it alone.
  follow: { after: 1.05, slack: .45, speed: .75, ease: 2 },
};

export const DIFFICULTY = {
  easy: {
    autoHook: true, canLose: false, runReel: 0.6, idleReel: 0.22, speed: 1.15,
    fly: { lane: 2.6, see: 4.5, takes: 1, helps: true },
    maxTension: 0.8, biteWindow: 99, castRange: 12.5,
  },
  angler: {
    autoHook: false, canLose: true, runReel: 0.12, idleReel: 0, speed: 1.2,
    maxTension: 2, biteWindow: 1.25, grace: 0.65, castRange: 10, aimRange: 13.5,
    split: true, twoThumb: true,
    // Fly fishing. lane: how close to a fish's nose the fly must drift. see: how far upstream it notices. takes: how often it says yes
    // to a plain cast; a soft landing and a fly it likes add to that. window: seconds to tap.
    fly: { lane: 1.05, see: 3, takes: .55, soft: .35, likes: .25, scare: 1.9, window: 1 },
    // How a run strains the line: hold / let go, then what a big fish adds, then what leaning does.
    fight: { slack: 0.46, bigHold: 0.4, bigSlack: 0.62, lean: 0.52, wrong: 0.22, tire: 0.42, swerve: 0.36 },
  },
};
