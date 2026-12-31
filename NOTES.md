# Decisions behind this version

## Characters (approved by the family, pictures in concept/)
- **Žybsnis** (was Burzgis): orange truck, big round wheels, no mudguards, no eyebrows, round eyes in the corners of the front, wide grille, big toothy smile in the bumper, open cockpit, roll bar with two lamps → `concept/v2-close.png`, `v2-front.png`, `v5-pair.png`. Robot: `v5-robot.png`.
- **Jonė**: racing driver, grey suit and helmet with purple accents, brown braids → `v5-robot.png`. Drives the truck; stands on a platform at the side when he is a robot.
- **Laužytojas** (was Griozdas): blue truck, black roof, tall steel radiator with vertical slots, no yellow/black strip under the bumper, crane arms, uneven eyes, crooked smile → `v5-pair.png`, `v5-grio.png`, `v5-gfront.png`. Smaller where Žybsnis is a robot.
- Forms: Žybsnis, Žybsniui; Laužytojas, Laužytojau.
- The game is private and will not be shared (family's decision). Looks and names are settled: reviewers do not comment on similarity to existing shows or trademarks.

## Workshops
- Sling: dotted path + landing ring while pulling, same formula as the throw (`land`, `fly`). Star round: first half only.
- Cheese: dotted roll path + ghost cheese (`stop`). Star round: only a ghost where the last try stopped.
- Tank: one line = 10 litres, buckets 10 and 20, running total said aloud.
- Length: counting ends with the unit ("Penki metrai!"), "5 m" on the gap and on the planks.
- Sled: Žybsnis carries it up, everybody rides down, in every round. Slippery on the way up = they slide back; rough on the way down = the sled sticks.
- Canyon: every bridge fails in its own way; a square bridge holds a short gap, not a long one. The first time it falls, Jonė shows why (square leans, triangle does not, a diagonal bar helps).

## Voice: dictionary stress on every word
- Source: `tools_stress.py` (phonology_engine, offline), never memory. Choices of the family and words that depend on the meaning are in FIX there: Láužytojas, Žýbsnis, págalvių, págalves, spragė́siai, spragė́sių, krumpliáratis (same as the dictionary).
- `tools-voice.py` writes the stress as an accent into the text for the voice, tries several ways of marking with several takes, and measures each take (`tools_align.py`): the stressed syllable should be the long, bright one. The measure is a guide for choosing between takes, not a proof: on takes with a known stress it finds the right syllable in about 7 of 10 words (4 of 10 by chance).

## Review round 1 (game designer): what changed and why
- Paper and plank decks are built in slices so that they really bend; paper folds into a V, a plank bows, squares lean over.
- The water in the tank is a thin sheet behind the front glass, so its level reads correctly against the lines.
- After a mistake something stays visible: a dashed line in the tank, a dotted ring under the slingshot, a red mark on the wrong part, the ghost cheese.
- After a mistake a tapped part replaces the wrong one. The green button only pulses again once something has changed.
- First tasks ask ("Ar popierius išlaikys? Išbandyk!") instead of giving the rule away.
- The square/triangle demonstration always plays once: after a fallen square, or at the end of the first visit.
- Cheese help (the family decided): round 1 shows path and stopping place, round 2 half of the path, round 3 and the star round only where the last try stopped.
- The cheese ramp never gets steeper than 35° (the family: a wall would not roll the cheese far).
- Sled workshop: tapping a surface makes Jonė say its name (Smėlis, Kilimas, Žvyras, Sviestas, Muilas, Ledas).
- **Every part that is picked is named out loud** (user request): floating things („Čia rąstas.“), pumpkins, gears, pulleys and bridge parts by name, planks by length („Trys metrai!“), buckets by litres („Dešimt litrų!“). Drums, forces, ramps and wires have no names: their sound or movement is the answer. In the big tidy-up Jonė already names what to look for, so a tap there only answers right or wrong.
- **Map:** all 22 stops are levels with a number, no icons; a closed one keeps its number and gets a small lock (user request).
- **GitHub Pages:** another game on the same address may clear every saved copy when it updates, so `sw.js` puts ours back when the page is opened.

## Review rounds 2 and 3 (tester, game designer, art director, voice check, design match)
- One rule after a mistake: voice, red mark and hand always speak about the same thing. The hand points at the marked part or block, and at the green button only after something has changed.
- Two wrong parts: once the first is right, the mark moves on to the second. If the new part is wrong too, nothing is marked: only the test tells.
- After the demonstration (4th mistake) the hand shows the right part itself (`guide`).
- Tasks that speak about the start ("Will the butter hold?") are dropped as soon as the child has changed something (`task`).
- Too many equal blocks: always the last one is marked (`nextFix`).
- Number box: the hand sweeps over all numbers, it never rests on one. After a wrong number the box opens again.
- Lighthouse: a hidden beat turns over as soon as it has been drummed correctly.
- Wire: the white frame is there from the first mistake on ("turn this piece").
- Level 3 win: the odd shadow at the edge was left on purpose.

## Voice: the family's ear goes above the measurements
- After listening (15 doubtful lines): "ìlga" and "tikraĩ" stressed as the family says them; "metrai" is written "mętrai" for the voice (`FIRST` in `tools-voice.py`), otherwise it says "mietrai".
- `tools_tidy.py` shortens long pauses inside a clip. Order: `tools_stress.py` → `tools-voice.py` → `tools_tidy.py` → `tools-pack.mjs`.
- **Metre lines:** the user likes the word "metrai" in "Trys metrai!". "Keturi metrai!" is joined from a new "Keturi" and that word, inside the hum of the "m". Speech recognition writes "mentrai" even for the liked clip, so it cannot judge this word.
- **Music and sounds (user's picks):** main theme = AI guitar rock (`theme`); all four tracks are used, see `TRACK` in `src/core/audio.js`. Real effects: rev B, boost B, crush B, bolt C, smash C, splash C, drop B, slide B, jump B, land C, pillow C, pop B, win B. The robot transformation keeps the earlier sound. The rock and the first soundtrack stay as choices in the settings. An old save with "rock" moves to the new sounds once (`snd: 2`), because rock was only the default then.
- **Metre lines, second round:** "metrai" from "Trys metrai!" is now joined into du, keturi, penki, šeši and septyni; all of these are the user's picks.
- **Length workshop, bridge too long:** the user found it unclear why too long is wrong. Now the plank stays leaning on the tree, the extra part blinks red and Jonė says "Netelpa! Atsirėmė į medį." before the joke.
- **Stuck block (user's phone, level 5):** a finger lift that never reached the page left the block hanging and locked the panel. `watchLift` in `src/ui/press.js` now puts it back (next touch, app switch, or 8 quiet seconds); used by both panels, the map has the same guard.
- **Sling:** the parcel itself can be pulled too (user's wish), left and/or down; the slider below still works and moves along.
- **Drum workshop:** the user could not hear the tune over the music (measured: drums 5 dB below it). `music.hush(true)` lowers the music by 18 dB from the task until the win; drums are 3 dB louder (`drum`).
- **Players:** up to four, chosen by a grown-up on the title screen (the user: no voice lines needed for this). `src/core/save.js` keeps `{v:2, cur, who:[...], set}` under the same key; an old save becomes player 1. Sound settings are shared, "all levels open" is per player. Renaming and deleting only in the parents' settings (`src/ui/who.js`).
- **Single file:** `node tools-single.mjs` after a build writes `single/zybsnis.html` (everything inside) and `single/pwa` (4 files, installable and offline). Sounds sit in the page as base64, `src/core/files.js` finds them there or beside the page.
- **Two looks (user request, slow tablet):** new materials must be made with `solid`, `colorMat` or `glowMat` from `gfx.js`, so both looks get them; a bare `MeshStandardMaterial` is black in the faster look because that scene has no lights. Measured on a software renderer at 600×1000, 1.33 sharpness: about 185 ms per frame before, about 16 ms in the faster look.
