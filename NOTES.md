# Decisions and their reasons

What was decided while making the game and why, so that a later change doesn't undo it by accident. "The family" are the parents and children the game
was made for; their choices stand unless they change them. How the game works and how to build it is in [README.md](README.md).

## Characters

Approved by the family, pictures in `concept/`. Don't change looks or names without asking.

- **Žybsnis** (first called Burzgis; the save key `burzgis1` and the cache name keep that word so that nobody loses progress): orange truck, big round
  wheels, no mudguards, no eyebrows, round eyes in the corners of the front, wide grille, big toothy smile in the bumper, open cockpit, roll bar with two
  lamps → `v2-close.png`, `v2-front.png`, `v5-pair.png`. Robot → `v5-robot.png`, `v2-robot.png`.
- **Jonė**: racing driver, grey suit and helmet with purple accents, brown braids → `v5-robot.png`. Drives the truck; stands on a platform at the side
  when he is a robot.
- **Laužytojas** (first called Griozdas, still `griozdas` in the code): blue truck, black roof, tall steel radiator with vertical slots, no yellow/black
  strip under the bumper, crane arms, uneven eyes, crooked smile → `v5-pair.png`, `v5-grio.png`, `v5-gfront.png`. Smaller where Žybsnis is a robot.
- **Agurkėlis**: a cucumber with a hard hat, the comic relief of the workshops. Always sure of himself, usually wrong.
- Forms: Žybsnis, Žybsniui; Laužytojas, Laužytojau.

## Map and levels

- All 22 stops are levels with a number, no icons; a closed one keeps its number and gets a small lock. Workshops are ordinary levels for the player,
  the word lives only in the code.
- Workshops can't be skipped. The finale opens last.
- Players are chosen by a grown-up on the title screen, so that needs no voice lines. Renaming and deleting only in the parents' settings.

## Help and mistakes (all levels)

- One rule after a mistake: voice, red mark and hand always speak about the same thing. The hand points at the marked part or block, and at the green
  button only after something has changed. The green button only pulses again then, too.
- Something stays visible after a mistake: a dashed line in the tank, a dotted ring under the slingshot, a red mark on the wrong part, the ghost cheese.
- A tapped part then replaces the wrong one. With two wrong parts the mark moves on to the second once the first is right; if the new part is wrong too,
  nothing is marked and only the test tells.
- After the demonstration (4th mistake) the hand shows the right part itself (`guide`).
- Too many equal blocks: always the last one is marked (`nextFix`).
- Number box: the hand sweeps over all numbers and never rests on one. After a wrong number the box opens again.
- First tasks ask ("Ar popierius išlaikys? Išbandyk!") instead of giving the rule away. Such a line is dropped once the child has changed something (`task`).
- **Every part that is picked is named out loud**: floating things („Čia rąstas.“), pumpkins, gears, pulleys, bridge parts and sled surfaces by name, planks by
  length („Trys metrai!“), buckets by litres („Dešimt litrų!“). Drums, forces, ramps and wires have no names: their sound or movement is the answer. In the
  tidy-up Jonė already names what to look for, so a tap there only answers right or wrong.

## Single workshops

- **Length:** counting ends with the unit ("Penki metrai!"), "5 m" on the gap and on the planks. A plank that is too long stays leaning on the tree, the
  extra part blinks red and Jonė says "Netelpa! Atsirėmė į medį."; without that it was unclear why too long is wrong.
- **Cheese:** dotted roll path and ghost cheese (`stop`). Round 1 shows path and stopping place, round 2 half of the path, round 3 and the star round only
  where the last try stopped. The ramp never gets steeper than 35°: a wall would not roll the cheese far.
- **Tank:** one line = 10 litres, buckets 10 and 20, the running total is said aloud. The water is a thin sheet behind the front glass, so its level reads
  correctly against the lines.
- **Sling:** dotted path and landing ring while pulling, same formula as the throw (`land`, `fly`); in the star round only the first half. The parcel itself
  can be pulled, left or down; the slider below moves along.
- **Wire:** the white frame ("turn this piece") is there from the first mistake on.
- **Sled:** Žybsnis carries it up and everybody rides down, in every round. Slippery on the way up: they slide back. Rough on the way down: the sled sticks.
- **Lighthouse:** `music.hush(true)` lowers the music by 18 dB from the task until the win and the drums are 3 dB louder, because the tune could not be heard.
  A hidden beat turns over as soon as it has been drummed correctly.
- **Canyon:** every bridge fails in its own way: paper folds into a V, a plank bows, squares lean over (decks are built in slices so that they really bend).
  A square bridge holds a short gap, not a long one. The demonstration (square leans, triangle does not, a diagonal bar helps) always plays once: after a
  fallen square, or at the end of the first visit.

## Voice

- **The dictionary decides the stress of every word** (`tools_stress.py`, phonology_engine, offline), never memory. The family's ear goes above the dictionary
  and above every measurement. Their choices and words that depend on the meaning are in `FIX` there: Láužytojas, Žýbsnis, págalvių, págalves, spragė́siai,
  spragė́sių, il̃ga (in „Ilga eilė!“).
- `tools-voice.py` writes the stress as an accent into the text, tries several ways of marking with several takes, and measures each take
  (`tools_align.py`). The measure is a guide for choosing, not a proof: on takes with a known stress it finds the right syllable in about 7 of 10 words
  (4 of 10 by chance).
- **"Metrai"** is written "mętrai" for the voice (`FIRST`), otherwise it says "mietrai". The word from "Trys metrai!" is joined into du, keturi, penki, šeši and
  septyni; all were picked by the family. Speech recognition writes "mentrai" even for the liked clip, so it can't judge this word.
- **Very short words come out unclear alone** (kamuolys, statinė, akmuo). In a small phrase they are clear: "Čia kamuolys."

## Music and sounds

- The family picked them from samples. Main theme = guitar rock (`theme`); all four new tracks are used, see `TRACK` in `src/core/audio.js`. The robot
  transformation keeps its earlier sound.
- The rock and the first soundtrack stay as choices in the settings. An old save with "rock" moves to the new sounds once (`snd: 2`), because rock was only
  the default then.

## Ieškotojai (the searching mode)

Asked for by the family, with these decisions:

- Separate from the 22 levels. Flat drawings, not 3D. Everything must be picked up. No clock, no losing. No look-alikes in the 60 levels.
- One path, not a choice of places (the family's wish): level after level, 1 to 60. The curve is checked in `test/seek.test.mjs`. An independent review of all 60 (1.6.0) found a wall at 12, a spike at 36 and five copies of the same colour level; those were changed. Its idea of a question mark instead of example pictures on the group boxes from about level 43 was turned down by the family: the boxes keep their pictures.
- How many things is a choice for each child (the family's wish, 1.8.0: the path fits a three-year-old, a five-year-old finds it too easy). `grade()` in `src/seek/level.js` makes the harder ones from the same level list, so there is one path and one progress. Never more than 36 things on a screen; above that the furniture goes, then the place gets wider. Checked in `test/seek.test.mjs`. The dark levels can be taken out for a child too (`lit`, 1.9.0): the same level in the light instead of a gap, so that the numbers, the progress and the stickers stay.
- `src/seek/aloud.js`: odd spellings (*puodęąlis*) are on purpose, the family picked them by ear for the phone's voice (1.10.0). All three forms were listened to, each can be spelled differently.
- Wide places: the picture stays under the finger, one to one. No gliding after the finger is lifted, no arrows.
- Things lie as they would in a real messy room (the family's wish): resting on a side that carries them, sunk a little in sand or soil, never across a plank or balancing. Only thin things are drawn flat; a bulb or a carrot keeps its volume, or it looks cut out of paper.
- Second drawings for things on their side, with a fake 3D look (the family's idea), in `src/seek/lying.js`. A front view that is only squashed or turned never looked right for wheels, headphones, cones, cars, bicycles and rakes (the teeth go down at 90° to the handle, as in the family's photo).
- A bicycle and a scooter are one solid (`solid.js`) in every position, upright too. Drawn by hand, the scooter once showed the top of its deck while its handlebar said that it was turned away. To find such things: give a fresh reviewer the drawings, ask from which side each part ALONE is seen and whether all parts agree, and never call a drawing the correct example. Poses a real thing couldn't hold are not allowed in `ground.js`.
- One look for everything (1.7.0, the family chose it from a sample of level 22): solid things are seen from the front, a little from above and from the right; the side view still dominates, top and side are narrow strips. An outline is pushed back by `D` (`block.js`); what is further right, nearer or higher is drawn later. Vehicles are in `drive.js`, boxes and machines in `deep.js`, upright round things in `upright.js` (every level edge bows down, every top is an oval). Soft, round and thin things stay simple side views. The pictures of the groups on the boxes stay as they are (the family's wish).
- How things lie next to each other is decided in `lay()` of `src/seek/stage.js`: `spot` is the place a thing takes, `clash` says how far two things must move apart (solids never share a spot, nobody stands on something flat, and where the order of the tasks puts the farther one on top they don't touch at all), `border` takes a thing out of the soil when the edge is too near. `scatter()` tries up to nine layouts and takes the best one. `perch` finds things that seem to stand on another's head (a far foot that ends just where a nearer thing begins): the most common fault reviewers found. Where the floor is really full, everything is drawn up to 14 % smaller (`tight`); that helped far more than any pushing. Things of one kind share out their poses, so that neighbours don't lie the same.
- Light always comes from the left: things that look the same from both sides are never mirrored while upright (`SAME` in `ground.js`), lying things turn so that their light side is on top, and a mirrored thing has its own shadow. What lies turned or mirrored is drawn without shade (`Lit` in `pen.js`) and gets it on the finished outline (`relight()` in `stage.js`). `DEEP` things lie on their left side, because they are drawn with their right one. `SLOPE` things (carrot, ice cream, pine cone…) lie with both ends on the floor (`lean`).
- A wide place is the same room, every other piece mirrored. So that it doesn't look like two halves of a mirror, a room draws its mirrored piece with `alt`: one sink, one gate, one crane, one palm. Floor lines there are level only: lines towards one point break at the join.
- Overlaps are best reviewed as close-ups: cut out every place where one thing covers another and give those to a fresh reviewer, next to the whole scenes and every thing alone.
- **No recorded lines.** The device's voice at pitch 1.6 and rate .95 was picked from samples; the default sounded too low. Some browsers (the web view of
  the Claude app on Android) have no speech at all, so every call is guarded and the text is always shown.
- **Rokas** gives the tasks, because the device's voice doesn't fit Jonė. He and Jonė look around and blink like people who wait; no constant waving.
- **Truck from the front**, tyres beside and behind the bumper, no attachments; its colour follows the garage.
- **No white outline** around things; it is a setting for the youngest.
- **No arrows** in wide places, only dragging. At the start the picture slides once across the place, to show how big it is.
- **One scale everywhere.** A version where the camera stood back was dropped: the things looked as if they had grown. Roomy levels leave out the furniture
  and show more floor instead.
- **Requests must not be arguable.** "Detalės" and "elektros daiktai" were too vague or not Lithuanian. Each group lists what belongs (`yes`) and what
  could be argued (`may`); `problems()` refuses a level where a leftover thing is in either list.
- **Drawings were tested blind:** sub-agents named all 188 without knowing the answer; unclear ones were redrawn.
- **Things belong to the place.** At first they lay at random angles with the same thin shadow and looked pasted on. Now each has a foot on the ground and a
  shadow from it, sinks a little into sand, soil or grass, sits on edges and never half across them, and is a little larger when nearer. It is still a
  mess: many are tipped over, and they face both ways. Liquids stay upright and animals stay on their feet; caps are only tilted, upside down they
  looked like bowls.
- **Colour levels** used to have two kinds of things in three colours, which felt like finding all the flowers. Now it is the colour that counts.
- **Title:** the game is called Žybsnis; Kodo kelionė and Ieškotojai are its two games, with buttons of equal size.
- **The help of a box** rises out of the box instead of a table below it, small, so that the place stays visible.
- `Seek.lay` tries several layouts and keeps the one where the most hidden thing shows the most.


## Limited turns

- Made after the family's CarSorter: hold two seconds, pick the child, the game and the number of levels, then a lock. Code in `src/ui/turns.js`, the flow in `src/main.js` (`turnOn`, `turnGo`, `turnNext`, `turnTick`), stored per player as `turn`. Changing the player clears a used-up turn (the other app sometimes stayed locked); about an unfinished one the grown-up is asked.
- Stars and "what if" during a turn are the grown-up's choice for each child (`extra`), off at first. The star is part of the level it follows (the family's wish) and never counts; "what if" has no end by itself, so it ends after as many tasks as the workshop has and counts as a level, or it would be a way around the lock. Test: `test/extras.mjs`.
- `game.map`, `seekMap` and `garage` lead to the title screen during a turn, so no button can get around the lock. Test: `test/turns.mjs`.
## Technical

- **Saves** (`src/core/save.js`): `{v:2, cur, who:[...], set}`. A save from before there were players becomes player 1. Sound and look settings are shared,
  "all levels open" is per player. Damaged data falls back to a fresh value.
- **Lost finger lift:** on a real phone a lift that never reached the page left a block hanging and locked the panel. `watchLift` in `src/ui/press.js` puts it
  back at the next touch, app switch or after 8 quiet seconds. Used by both panels; the map has the same guard.
- **Two looks:** new materials must be made with `solid`, `colorMat` or `glowMat` from `gfx.js`, so that both looks get them. A bare `MeshStandardMaterial` is
  black in the faster look, because that scene has no lights. Measured on a software renderer at 600×1000, 1.33 sharpness: about 180 ms per frame in the nicer
  look, about 18 ms in the faster one. Not yet measured on a real slow tablet.
- **Offline copy:** another game on the same address may clear every saved copy when it updates, so `sw.js` puts ours back when the page is opened.
- **Updates:** browsers look for a new `sw.js` only when the game is opened, and the new version shows up the time after that. The button in the settings
  (`src/core/update.js`) does it at once. It never restarts the game by itself: a parent taps *Paleisti naują versiją*. If a download breaks off, the old
  version stays whole.
- **Single file:** `tools-single.mjs` puts the sounds into the page as base64; `src/core/files.js` finds them there or beside the page.
- Testing was done in Chromium at phone and tablet sizes, not on a set of real devices.
