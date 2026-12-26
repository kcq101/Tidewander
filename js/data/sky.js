// The day. Each key sets the light from that moment on, blending into the next. t runs 0 to 1 from one dawn to the next.
export const DAY = {
  minutes: 9,                   // real minutes for a whole day and night
  phases: [['dawn', 0], ['day', .12], ['dusk', .5], ['night', .65]],
  //  t, sun color, sun power, sky, bounce, fill, haze, tint on the water, lights on (0..1), top of the sky
  keys: [
    [0, 0xffc3a2, 1.9, 0xbcb6dc, 0xd6a89a, 1.5, 0xe3c4bd, [1, .86, .92], .35, 0x7f93bd],
    [.07, 0xffd9b0, 2.7, 0xbfcfe8, 0xdcb99a, 1.7, 0xd0d6d6, [1.02, .95, .96], 0, 0x7fa9cf],
    [.14, 0xffe4c0, 3, 0xb4d3ec, 0xd8bd9c, 1.8, 0xb9d2d5, [1, 1, 1], 0, 0x6ea3cc],
    [.44, 0xffe4c0, 3, 0xb4d3ec, 0xd8bd9c, 1.8, 0xb9d2d5, [1, 1, 1], 0, 0x6ea3cc],
    [.54, 0xffc489, 2.9, 0xb9aecb, 0xd4a07f, 1.5, 0xe6bd97, [1.08, .88, .82], .25, 0x7d86b5],
    [.61, 0xff9d82, 1.7, 0x8f8cc0, 0xa07a88, 1.3, 0xb08a9f, [.82, .65, .82], .8, 0x4a4a80],
    [.68, 0x9fb9f2, 1.25, 0x647cbc, 0x505a86, 1.5, 0x2c4066, [.36, .47, .68], 1, 0x101a36],
    [.93, 0x9fb9f2, 1.25, 0x647cbc, 0x505a86, 1.5, 0x2c4066, [.36, .47, .68], 1, 0x101a36],
    [1, 0xffc3a2, 1.9, 0xbcb6dc, 0xd6a89a, 1.5, 0xe3c4bd, [1, .86, .92], .35, 0x7f93bd],
  ],
};
// How long each kind of weather lasts, in seconds, and how often it is picked.
export const WEATHER = {
  clear: { odds: 5, last: [110, 220] }, cloudy: { odds: 2, last: [60, 120], dim: .16 },
  rain: { odds: 2, last: [70, 130], dim: .3, rain: 1 }, fog: { odds: 1, last: [60, 100], dim: .12, fog: 1 },
};
