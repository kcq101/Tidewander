// The day. Each key sets the light from that moment on, blending into the next. t runs 0 to 1 from one dawn to the next.
export const DAY = {
  minutes: 9,                   // real minutes for a whole day and night
  phases: [['dawn', 0], ['day', .12], ['dusk', .5], ['night', .65]],
  //  t, sun color, sun power, sky, bounce, fill, haze, tint on the water, lights on (0..1)
  keys: [
    [0, 0xffb48a, 1.9, 0xc9b6e8, 0xe6ab96, 1.55, 0xf3c9c2, [1.02, .84, .92], .35],
    [.07, 0xffcf98, 2.6, 0xc4d2f4, 0xe9b98d, 1.8, 0xd9dbdd, [1.03, .95, .96], 0],
    [.14, 0xffdca6, 2.9, 0xb4d8fa, 0xe9bd8d, 1.9, 0xbfe0e2, [1, 1, 1], 0],
    [.44, 0xffdca6, 2.9, 0xb4d8fa, 0xe9bd8d, 1.9, 0xbfe0e2, [1, 1, 1], 0],
    [.54, 0xffae5e, 2.9, 0xd9b4cf, 0xeb9f70, 1.55, 0xf6c08e, [1.14, .86, .78], .25],
    [.61, 0xff7f6b, 1.7, 0xa88fd0, 0xb9768c, 1.35, 0xc78da8, [.86, .62, .85], .8],
    [.68, 0x9db8ff, 1.05, 0x5f78c4, 0x4a4f86, 1.25, 0x34487e, [.36, .47, .74], 1],
    [.93, 0x9db8ff, 1.05, 0x5f78c4, 0x4a4f86, 1.25, 0x34487e, [.36, .47, .74], 1],
    [1, 0xffb48a, 1.9, 0xc9b6e8, 0xe6ab96, 1.55, 0xf3c9c2, [1.02, .84, .92], .35],
  ],
};
// How long each kind of weather lasts, in seconds, and how often it is picked.
export const WEATHER = {
  clear: { odds: 5, last: [110, 220] }, cloudy: { odds: 2, last: [60, 120], dim: .16 },
  rain: { odds: 2, last: [70, 130], dim: .3, rain: 1 }, fog: { odds: 1, last: [60, 100], dim: .12, fog: 1 },
};
