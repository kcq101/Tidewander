# Tidewander

A cozy, phone-first 3D fishing game. Runs in the browser with no install and no build step.

**Play:** https://kcq101.github.io/Tidewander/

**Easy:** drag anywhere to walk, tap water to cast, press and hold to reel. A second thumb turns the camera.

**Angler:** the right thumb walks and the left turns the camera. Press the angler, pull back and let go to cast; land just ahead of a shadow for a quick bite. Tap when the bobber plunges. In the fight, the right thumb reels and the left leans the rod against the way the fish runs. Blue is the fish's strength; red means let go.

**Boat:** walk to the rowboat by the dock and press the big boat button. Steer like walking, fish over the side, and press the feet button near land to hop out. The pelican sells two faster boats. Going to the shop from sea brings you and the boat home.

**Out there:** a boardwalk with a Ferris wheel, a sandbar, Gull Island, a shipwreck and deep water. A day lasts about nine minutes; tap the sun or moon to skip ahead. Hour and rain change what bites. Circling gulls mean a feeding frenzy. The heart shows the fish the pelican will pay extra for.

**Players:** three save slots, each with an animal badge, kept on the device in the browser's storage. To erase one, tap the eraser on the title screen, then press and hold the slot.

**Shop:** tap the pelican button to walk there. Sell fish for coins; rods, bait and bobbers are bought once and kept. Letting a fish go brings the next bite sooner.

## Change things

| To change | Edit |
|---|---|
| Title, walking speed, difficulty, which thumb does what | `js/config.js` |
| Fish: size, rarity, fight, colors, shape | `js/data/fish.js` |
| Where fish live, plants, props, colors of the bay | `js/data/biomes.js` |
| Who you play as: shapes and colors of the otter, duckling and frog | `js/data/characters.js` |
| Length of a day, light and weather | `js/data/sky.js` |
| Rods, bait, bobbers and boats: prices and what they do | `js/data/gear.js` |
| What a fish sells for | `coins` in `js/data/fish.js` |
| Where the shop stands, and place names in the journal | `shop` and `places` in `js/data/biomes.js` |

**Use a Meshy character:** export a `.glb` (ideally rigged, with idle and walk animations), put it in `assets/`, and set `CHARACTER.model` in `js/config.js`. It is scaled and placed for you. If it faces the wrong way, change `turn`.

## Run it on a computer

`python3 -m http.server`, then open http://localhost:8000. Arrow keys walk and lean the rod, space hooks and reels.

Three.js r187 is included in `vendor/` (MIT license), minified.
