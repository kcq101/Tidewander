# Tidewander

A cozy, phone-first 3D fishing game. Runs in the browser with no install and no build step.

**Play:** https://kcq101.github.io/Tidewander/

**Easy:** drag anywhere to walk, tap water to cast, press and hold to reel. A second thumb turns the camera.

**Angler:** the right thumb walks and the left turns the camera. Press the angler, pull back and let go to cast; land just ahead of a shadow for a quick bite. Tap when the bobber plunges. In the fight, the right thumb reels and the left leans the rod against the way the fish runs. Blue is the fish's strength; red means let go.

## Change things

| To change | Edit |
|---|---|
| Title, walking speed, difficulty, which thumb does what | `js/config.js` |
| Fish: size, rarity, fight, colors, shape | `js/data/fish.js` |
| Where fish live, plants, props, colors of the bay | `js/data/biomes.js` |
| Who you play as: shapes and colors of the otter, duckling and frog | `js/data/characters.js` |
| Rods and bobbers | `js/data/gear.js` |

**Use a Meshy character:** export a `.glb` (ideally rigged, with idle and walk animations), put it in `assets/`, and set `CHARACTER.model` in `js/config.js`. It is scaled and placed for you. If it faces the wrong way, change `turn`.

## Run it on a computer

`python3 -m http.server`, then open http://localhost:8000. Arrow keys walk and lean the rod, space hooks and reels.

Three.js r187 is included in `vendor/` (MIT license), minified.
