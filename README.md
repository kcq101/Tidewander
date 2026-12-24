# Tidewander

A cozy, phone-first 3D fishing game. Runs in the browser with no install and no build step.

**Play:** https://kcq101.github.io/Tidewander/

Drag to walk, tap water to cast, press and hold to reel. In Angler, tap when the bobber plunges, and let go while the fish runs.

## Change things

| To change | Edit |
|---|---|
| Title, walking speed, difficulty | `js/config.js` |
| Fish: size, rarity, fight, colors, shape | `js/data/fish.js` |
| Where fish live, plants, props, colors of the bay | `js/data/biomes.js` |
| Rods and bobbers | `js/data/gear.js` |

**Use a Meshy character:** export a `.glb` (ideally rigged, with idle and walk animations), put it in `assets/`, and set `CHARACTER.model` in `js/config.js`. It is scaled and placed for you. If it faces the wrong way, change `turn`.

## Run it on a computer

`python3 -m http.server`, then open http://localhost:8000. Arrow keys walk, space hooks and reels.

Three.js r187 is included in `vendor/` (MIT license), minified.
