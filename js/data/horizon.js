// What stands on the skyline. Nothing here can be reached yet; a place that opens later takes over its spot.
export const SKYLINE = {
  haze: .74,                    // how far the distance fades on a clear day, 0 to 1
  fog: [55, 330],               // where haze begins and ends on a clear day
  far: { x: [-236, 164], z: [-236, 136], step: 4, trees: { x: [-192, 128], z: [-192, 128] } }, // land drawn coarsely around the map
  center: [-20, -60], around: 200, rings: [150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 400, 430, 465, 505, 560, 640],
  colors: { forest: 0x5f7f66, meadow: 0x8a9c68, rock: 0x8b8a96, snow: 0xf6f9ff, sand: 0xcdbb98 },
  // [x, z, radius, height, sharpness]
  peaks: [
    [-168, -400, 128, 158, 1.2], [-262, -372, 120, 104], [-330, -240, 130, 96],                            // the great peak above the falls, and its shoulders
    [58, -470, 40, 34, 1.3], [84, -474, 30, 19, 1.2], [32, -470, 26, 10, .9],                              // the twin isle, due north
    [330, -300, 95, 30, .8], [400, -210, 130, 46, .9], [268, -338, 34, 15, .8],                            // a long headland to the northeast
    [330, 90, 130, 40, .9], [120, 330, 170, 52, .9], [-120, 340, 190, 78], [-330, 60, 170, 110],           // hills behind the shore
  ],
  stacks: [[150, -196, 9, 2.6], [164, -204, 6, 2.1], [139, -205, 5, 1.7], [176, -190, 4, 1.2], [-6, -300, 7, 1.6], [6, -306, 4.5, 1.3]], // rocks in the sea: [x, z, width, tallness]
  lights: [[30, 5, -466, 1.7], [262, 9, -334, 1.7]],          // far lighthouses: [x, y, z, size]
  // Lamps seen from far off after dark: [x, y, z, size, color]
  glows: [[30, 21.5, -465, 24, 0xffe9a8], [262, 25.5, -333, 24, 0xffe9a8], [62, 4, -440, 8, 0xffb45c], [68, 5, -442, 8, 0xffd27a], [55, 4, -441, 6, 0xffd27a], [300, 7, -262, 9, 0xffd27a], [312, 9, -258, 8, 0xffb45c]],
  ship: { r: 235, arc: [-.5, 1.2], lap: 900, size: 1.15 },      // a tall ship crossing the bay: distance, angles, seconds
};
