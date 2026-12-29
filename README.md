# Tidewander

A cozy, phone-first 3D fishing game. Runs in the browser with no install and no build step.

**Play:** https://kcq101.github.io/Tidewander/

**Walk or fish:** the game starts in walking mode, where nothing casts. The **fish** button on the right (F on a keyboard) plants your feet, lifts the camera and turns you to the water; the same button, now gold and reading **walk** (**move** in the boat), reels in and lets you walk or sail again. It stays in fishing mode after a catch.

**Easy:** drag anywhere to walk. In fishing mode, tap water to cast, then press and hold to reel. A second thumb turns the camera, all the way round if you like.

**Angler:** the right thumb walks and the left turns the camera. In fishing mode, pull back anywhere on the right half and let go to cast; land just ahead of a shadow for a quick bite. Tap when the bobber plunges. In the fight, the right thumb reels and the left leans the rod against the way the fish runs. Blue is the fish's strength; red means let go.

**How fish fight:** each kind has a favorite move: bolting sideways, leaping (let go while it is in the air), diving for cover (lean back and hold), shaking its head (reel between the beats), sitting heavy (lean to wear it down) or rushing at you (reel fast). Some are strongest early, some save a run for the end. The journal says which, once you have caught one.

**Tackle:** the round button above **fish**, wearing a picture of your lure, or T on a keyboard. It opens a tray with every rod, lure and bobber you own; a tap puts one to use, on foot, in the boat or in the middle of fishing. The river shows flies, still water shows bait. Tap the world to close it.

**Jump:** the **jump** button in the bottom corner, or J on a keyboard. It aims for the next stone, dock or far bank ahead, and hops in place when there is only deep water. Tapping a nearby stone jumps to it. Five lines of stepping stones cross the river (`crossings` in `js/data/river.js`).

**The view:** low behind you while you walk or sail, so the horizon shows. It rises when you stand near fish, and more when you cast. Drag up or down with the looking thumb to set your own angle.

**River:** walk west past the marsh, or step up to the balloon on the beach. Up here the rod carries a fly, and the current carries the fly. Fish face upstream and rest behind boulders, so drop the fly above one and let it drift past its nose: the dots show the drift, gold when it will pass a fish. In Angler the line swings while you aim; let go when the rings turn green for a soft landing. A splashy one scares fish that are close. A beaver buys fish and sells flies. When mayflies dance over a pool, everything there is hungry.

**Mountain lake:** the river feeds Bell Lake, with a rowboat waiting at the village dock. Seven more fish, islands, a mist-covered cove and a tarn behind a stone door. In still water the line carries bait again.

**Lowbell Harbor:** the balloon lands here. Tap a villager, or walk up and press the button, to talk. The tavern has a room to walk into, with darts and a stones game; the inn lets you pick when to wake. Maren, in the tavern, starts the story of the keeper's lantern. Clues are kept on the notes page of the journal.

**Swamp and lagoon:** take the trail south through the pines, or the balloon, to Stiltwater, a village on posts. The balloon asks where to go. Eight more fish live among the mangroves, the cypresses and the open lagoon, and the store sells baits that call them. The Hollow Reed is the tavern, with a frog race.

**The light puzzle:** Odile, in the Hollow Reed, starts it. Once the lamp is lit, turn six bronze mirrors, one notch at a time, until the light passes three moon lilies and reaches the living roots. The lamp mender gives picture hints if asked, and the notes page keeps a chart of the light as it stands. Only the Blue Eye, behind the roots, is locked.

**Volcanic island:** sail east from the boardwalk pier, toward the smoke. Once you have landed, the balloon goes there too. Cinder Quay is a village of black stone with a tavern, the Bellows, an inn, a store kept by a hermit crab, and a coral reef with eight more fish. Lava runs down to the sea on the east side: jump the two stones, or sail round. Calla has lost five glass floats, and Rafferty plays a drum game.

**The chime puzzle:** Oswin, west of the village, starts it. Five steam vents each breathe a verse of three notes. Listen at all of them, work out the order, and play the whole song on the five stone chimes. It works with the sound off: a jet of steam rises higher for a higher note, and every verse is drawn as colored bars. Oswin gives hints if asked. Only the Kettle, the pool behind the gate, is locked.

**Boat:** walk to the rowboat by the dock and press the big boat button. Steer like walking, press **fish** to cast over the side, and press the feet button near land to hop out. The pelican sells two faster boats. Going to the shop from sea brings you and the boat home.

**Out there:** a boardwalk with a Ferris wheel, a sandbar, Gull Island, a shipwreck and deep water. A day lasts about nine minutes; tap the sun or moon to skip ahead. Hour and rain change what bites. Circling gulls mean a feeding frenzy. The heart shows the fish the pelican will pay extra for.

**Map:** the small round map in the corner opens the big one. It starts blank. Land seen from afar is sketched in ink, land you have been near is painted, and places get their picture and name once you find them. A dashed question mark is a place seen but not visited. Drag to move, pinch to zoom, tap a mark for its name.

**Players:** three save slots, each with an animal emblem, kept on the device in the browser's storage. To erase one, tap the eraser on the title screen, then press and hold the slot.

**Shop:** tap the pelican button to walk there. Sell fish for coins; rods, bait and bobbers are bought once and kept. A long counter wraps into rows, and scrolls on small screens. Letting a fish go brings the next bite sooner.

## The look

A naturalist's field journal: dark sea-ink controls with thin lines and brass, paper pages for the journal, flat emblems for the players. The world is painted in natural colors and passes through one color grade.

## Change things

| To change | Edit |
|---|---|
| Title, walking speed, difficulty, which thumb does what | `js/config.js` |
| Camera height, distance and how it follows you | `VIEW` in `js/config.js` |
| The skyline: peaks, islands, far lights, how far you can see | `js/data/horizon.js` |
| Fish: size, rarity, fight, colors, shape | `js/data/fish.js` |
| The fighting moves and what each does | `js/fight.js` |
| Where fish live, plants, props, colors of the bay | `js/data/biomes.js` |
| Who you play as: the angler's file is `CHARACTER.model` in `js/config.js`; shapes and colors of the otter, duckling and frog are in | `js/data/characters.js` |
| The river valley: its course, rapids, boulders, plants, and where its fish live | `js/data/river.js` |
| The lake: its shape, islands, village buildings, fish and place names | `js/data/lake.js` |
| The swamp: its shape, village, trees, waters and colors | `js/data/swamp.js` |
| The swamp's people, story, mirrors and their answer | `js/data/marsh.js` |
| The volcanic island: its shape, lava, village, plants, reef and colors | `js/data/ember.js` |
| The island's people, story, verses and the song | `js/data/song.js` |
| The villagers: looks and where they stand | `js/data/village.js` |
| What villagers say, the story, puzzle answers | `js/data/tale.js` |
| The map: what can be found on it, how far you see | `js/data/map.js` |
| The songs for each area, and how loud they are | `MUSIC` in `js/config.js` |
| How loud everything but the songs is | `EFFECTS` in `js/config.js` |
| How hard fly fishing is | `fly` in `js/config.js` |
| The picture and words shown when the link is shared | `assets/share.jpg` (1200 x 630) and the `og:` lines in `index.html` |
| Menu colors and type | the `:root` block at the top of `css/style.css` |
| Color grade over the whole world | `js/grade.js` |
| Length of a day, light and weather | `js/data/sky.js` |
| Rods, bait, flies, bobbers and boats: prices and what they do | `js/data/gear.js` |
| What a fish sells for | `coins` in `js/data/fish.js` |
| Where the shop stands, and place names in the journal | `shop` and `places` in `js/data/biomes.js` |

**Use a Meshy character:** export a rigged `.glb` with idle, walk and run animations, put it in `assets/`, and set `CHARACTER.model` in `js/config.js`. The rig needs Mixamo bone names so the hands can hold the rod. Shrink the textures first: a phone doesn't need more than one 1024-pixel JPEG. It is scaled and placed for you. If it faces the wrong way, change `turn`.

**New releases:** browsers keep files for ten minutes, so when the game opens, `index.html` asks for the release date and fetches the scripts and styles again if it changed. Give a replaced song, model or picture a new file name.

## Run it on a computer

`python3 -m http.server`, then open http://localhost:8000. Arrow keys walk and lean the rod, space hooks and reels.

The font is Grandstander, included in `fonts/` (SIL Open Font License). Three.js r187 is included in `vendor/` (MIT license), minified.
