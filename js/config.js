// Things you are most likely to change live here.
export const GAME = {
  title: 'Tidewander',          // working title: change it here (and in index.html's <title>)
};

// To use a Meshy model: put the .glb in assets/ and set `model`.
// Everything else has a sensible default. If the file is missing, the placeholder stays.
export const CHARACTER = {
  model: null,                  // e.g. 'assets/angler.glb'
  height: 2.0,                  // world units; the placeholder is 2 tall
  turn: 0,                      // radians, if the model faces the wrong way
  clips: { idle: 'idle', walk: 'walk' }, // matched loosely against animation names
};

export const MOVE = { speed: 5.4, turn: 12, wade: -0.34, maxStep: 0.72 };

export const DIFFICULTY = {
  easy: {
    autoHook: true, canLose: false, runReel: 0.6, idleReel: 0.22, speed: 1.15,
    maxTension: 0.8, biteWindow: 99,
  },
  angler: {
    autoHook: false, canLose: true, runReel: 0.12, idleReel: 0, speed: 1.25,
    maxTension: 2, biteWindow: 1.25, grace: 0.6,
  },
};
