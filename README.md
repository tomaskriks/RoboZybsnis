# Žybsnis

**Current version: 1.10.1** (2 January 2027)

A game in Lithuanian for children aged 3–7 that teaches first steps in programming and simple physics. It runs in the browser on phones
and tablets held upright, installs like an app and works offline. Žybsnis is an orange off-road truck that turns into a robot;
Jonė, a racing driver, explains every task out loud, so a child doesn't need to read.

- Two games on the title screen: **Kodo kelionė**, 22 levels on one map, and **Ieškotojai**, 60 searching levels and endless ones after them.
- Up to four players, no accounts, no ads, no servers. Progress stays on the device.
- Everything on screen is drawn by code, the levels in 3D and Ieškotojai flat; there are no picture or model files apart from the icons.

![Žybsnis and Laužytojas](concept/v5-pair.png)

**Contents:** [Keeping this file up to date](#keeping-this-file-up-to-date) · [Levels](#levels) · [Ieškotojai](#ieškotojai-the-searching-mode) · [Around the levels](#around-the-levels) ·
[Parents' settings](#parents-settings) · [Installing](#installing) · [Releasing a new version](#releasing-a-new-version) ·
[Work on the code](#work-on-the-code) · [Version history](#version-history)

Other files: [NOTES.md](NOTES.md) explains why things are the way they are, [CREDITS.md](CREDITS.md) lists recordings, tools and fonts.

## Keeping this file up to date

Whoever changes the game, a person or an AI assistant, updates this file in the same change. For every release: the version and date at the top,
a line in the [version history](#version-history), and every section the change touches. Decisions and their reasons go to `NOTES.md`.

## Levels

A level opens when the one before it is done; the last one opens when all the others are.

| # | Level | What it teaches | Kind |
|---|---|---|---|
| 1 | Dažų burbulai | Counting, a sequence of commands | robot |
| 2 | Didžioji netvarka | Looking closely: find, sort, count | workshop `find` |
| 3 | Upelio tiltas | Length: measure and compare | workshop `length` |
| 4 | Kristalų ola | Choosing between two commands | robot |
| 5 | Miegantis meškinas | Weight: balance it | workshop `weight` |
| 6 | Žaislų fabrikas | A longer sequence | robot |
| 7 | Sūrio kalnelis | Slope: the steeper, the farther | workshop `ramp` |
| 8 | Krumpliaračių vartai | Gears: find the right size | workshop `gear` |
| 9 | Lelijų ežeras | Directions: ahead, left, right | robot |
| 10 | Agurkėlio plaustas | What floats and what sinks | workshop `float` |
| 11 | Ištroškusi gėlė | Volume: fill exactly to the line | workshop `tank` |
| 12 | Debesų medis | Finding and fixing mistakes | robot |
| 13 | Oro paštas | Force: a harder pull, a longer flight | workshop `sling` |
| 14 | Kosminiai spragėsiai | Loops: repeat 3, 7, 100 times | robot |
| 15 | Šviesų mugė | Electricity: a current needs a whole path | workshop `wire` |
| 16 | Ledo slėnis | A loop of two commands | robot |
| 17 | Slidus kalnas | Friction: rough holds, slippery slides | workshop `slide` |
| 18 | Skraidantis pianinas | Pulleys help to lift | workshop `pulley` |
| 19 | Muzikos bokštas | Patterns and colour sequences | robot |
| 20 | Mieguistas švyturys | Rhythm: listen and repeat | workshop `beat` |
| 21 | Tiltas per tarpeklį | Bridges: triangles are the strongest | workshop `bridge` |
| 22 | Pagalvių pilis | The big debugging: find and fix the mistake | robot |

- **Robot levels:** a short drive, the transformation (before the first puzzle), and a puzzle solved by placing command blocks; three times over.
- **Workshops:** two or three tasks. The child builds something, tests it, sees why it fails and fixes it. Some begin with a small search for the right tool.
- **Star round:** a harder, optional puzzle in every finished level (the star on the map). Workshops except the tidy-up also have "O kas, jeigu?",
  free play where nothing is wrong.
- **Help grows with the mistakes:** first the wrong part is marked, then the right one glows, then a hand points at it. In a workshop Jonė shows the whole
  solution after the fourth mistake.
- **Parts are named out loud** when tapped, planks by their length and buckets by their litres.

## Ieškotojai, the searching mode

Ten messy places with six levels each: garage, bedroom, kitchen, race track, garden, robot workshop,
beach, building site, camp and space station. Rokas, a racing driver, says what to find; every thing in the picture has to be picked up, one box at a
time or three. There is no clock and nothing can be lost.

- **Opening:** one path from level 1 to 60, each level opens the next. What a player has already finished stays open. After all 60, *Staigmenos* makes a new mix every time.
- **Levels in a place:** 1 and 2 one box at a time, 3 three boxes, 4 colours (first "everything red", later
  "red helmets, green tractors"), 5 something else (no electricity, pairs, a shopping basket); in later places these kinds also turn up at other numbers,
  6 the biggest (see below).
- **Difficulty:** from 9 things in level 1 to 63 in level 60. Each place starts with a breather, but never easier than the place before; from level 43 even the first ones have three boxes.
- **How many things**, chosen by a grown-up for each child (*Ieškotojai: kiek daiktų?*, in the window of the player and in that of limited turns): *Mažai* is the path
  described here, made for a three-year-old; with *Daugiau* it goes from 12 to 81 things, with *Daug* from 15 to 99. The levels, their order and the progress stay the
  same; where one screen gets too small, the place gets wider. Without electricity everything stays on one screen, but with *Daug* the torch is smaller.
- **Without dark levels**, also for each child (*Ieškotojai: tamsūs lygiai*, in the same two windows): with *Be tamsos* levels 5, 32, 47, 53 and 59 have the same things, but
  in the light. The numbers of the levels and the progress stay the same.
- **Level 6 of a place** is the biggest: packing suitcases, or a place two or three screens wide that is dragged with a finger. Later places ask for more and for groups of things.
- **No electricity** (levels 5, 32, 47, 59): a finger moves the light of a torch. Every battery found makes the place a little lighter, the last one
  brings the lamps back, and the rest is searched in the light. Level 53 is a night in the camp and stays dark.
- **Pairs:** levels 11, 35, 46 and 58.
- **Help:** after a tap on a box the things that fit rise out of it for a moment. After 8 quiet seconds Rokas repeats the task, after 12 a thing lights up and he points at it.
- **Fair mess:** what is asked for never lies under something that has to wait, and no thing in the picture could be argued to fit another box.
- **Rewards:** bolts for every level, and a sticker for the truck's doors for every finished place.
- **Voice:** the device's own Lithuanian voice, raised a little; without one the sentences are only shown. Two switches on the map (also in the parents'
  settings): *Sakyti pavadinimus* says the name of every thing that is tapped, *Baltas kontūras* draws a white outline around the things.

## Ribotas žaidimas, taking turns

For children who share one device. Hold the hourglass on the title screen for two seconds, then choose the child, the game (Kodo kelionė, Ieškotojai or
both) and the number of levels (1 to 30).

- During the turn there is only the next level: no map, garage, settings or other players. Every finished level counts, an unfinished one doesn't.
- *Žvaigždės ir „O kas, jeigu?“*: off, a finished level of Kodo kelionė leads only to the next one; on, the child may also take the star or play *O kas, jeigu?*.
  The star belongs to the level just finished and doesn't count, even after the last one. *O kas, jeigu?* has as many tasks as the workshop then, and counts as one level.
  Each child has their own choice, it is kept for the next time.
- After the last one the title screen says *Viskas!* and stays locked, also after a restart. Two seconds on the lock open the same window again, with
  the next child already suggested.
- Changing the child clears a used-up turn, so nobody comes back to an old lock. If some levels were left, the window asks when that child is picked
  again: go on with the rest or start anew. *Baigti ir žaisti be ribų* ends all turns.

## Around the levels

- **Players:** up to four, each with their own progress. Tap the name under the logo to choose or add one.
- **Garage** (the brush button): twelve paints for collected bolts, a tool for Žybsnis' back from every workshop, the friends met on the way, and the
  stickers from Ieškotojai.
- **Bolts** are collected on the drives and earned with every finished level; a star round gives 25, a new searching level 10.

## Parents' settings

Tap the gear on the title screen and hold the button for two seconds.

| Setting | Choices | Belongs to |
|---|---|---|
| Žaidėjai | rename or delete a player | |
| Balsas (voice) | recorded, the device's own text-to-speech, text only | device |
| Muzika (music) | new, rock, earlier, off | device |
| Garso efektai (sounds) | real, powerful, earlier, off | device |
| Vaizdas (look) | automatic, nicer, faster | device |
| Ieškotojai | say the names of things, white outline | device |
| Žaidimas (game) | open all levels, erase progress | player |
| Versija (version) | check for updates | device |

Many iPhones and iPads have no Lithuanian system voice, so the recorded voice is the default.

**Vaizdas:** *Greitesnis* is for slow tablets. It works out light per corner instead of per pixel, draws soft spots instead of shadows, uses simpler
shapes, water and sky, and lowers the sharpness if that is still not enough. *Automatiškai* picks by the graphics chip and moves to the faster look if
the title screen runs slowly. The line below the buttons shows the look in use and the frames per second. A new choice starts when the settings are closed.

**Versija** shows the installed version. *Tikrinti, ar yra naujinių* looks for a newer one, downloads it and offers to start it right away; progress is kept.
The button is there only where the game can be installed: not in the one-file version and not when the game is shown inside another page.

## Installing

Open the game's address on the phone or tablet, then:

- **iPhone / iPad:** Safari → Share → *Add to Home Screen*
- **Android:** Chrome → menu → *Install app*

After the first full load it works without internet. A device needs a browser with WebGL 2.

### Ready-made packages

These are made on every release and are not kept in the repository:

- `zybsnis-pwa.zip`: the finished game for any web host with **https**. A subfolder works too.
- `zybsnis-pwa-4-failai.zip`: the same as four files (page, icon, manifest, offline script).
- `zybsnis.html`: everything in one file, opens by double click on a computer. It can't be installed as an app, and a phone may not keep the
  progress when a file is opened from its storage.

## Releasing a new version

One upload does everything: `.github/workflows/unpack.yml` replaces the contents of this repository with those of the uploaded source zip,
runs `npm test`, builds the game and puts it on GitHub Pages.

1. Raise `version` in `package.json` and `package-lock.json`, and update this file ([how](#keeping-this-file-up-to-date)).
2. Run the tests, then zip the source (without `node_modules` and `dist`) as `zybsnis-source-<version>.zip`.
3. Upload it to the main page of this repository. The commit "Source v<version>" appears first, then the new game goes online.
4. Installed games switch to the new version the second time they are opened with internet, or at once with Tėvams → **Versija** → *Tikrinti, ar yra naujinių*.

**Set up once:** Settings → Pages → Source: **GitHub Actions**. To build again without a new zip: Actions → Žybsnis → Run workflow.
The workflow file itself is never replaced by a zip; change it directly on GitHub.

Games on the same GitHub Pages address share the browser's storage. This game touches only its own data, and puts its offline copy back when
another game has cleared it.

## Work on the code

Plain JavaScript modules with [three.js](https://threejs.org), built with Vite. Needs Node.js 20.19 or 22.12 and newer.

    npm install
    npm run dev                  # development server
    npm run build                # finished game in dist/
    npm run preview              # serves dist/ on http://localhost:4173
    npm test                     # rules of the robot puzzles
    node test/shops.test.mjs     # rules of the workshops
    node test/seek.test.mjs      # rules of the searching levels: every request clear, every word and drawing there
    node tools-single.mjs        # after a build: the one-file and four-file versions in single/

Playthrough tests need Playwright with Chromium and a running preview:

    test/all.sh phone replay         # all 9 robot levels with star rounds; also: small, tablet
    test/shops.sh phone star         # all 13 workshops with star rounds; also: small, tablet, tiny
    node test/seek.mjs URL phone 1 10   # searching levels 1–10 with real taps; also: small, tablet
    node test/first.mjs phone        # a new player, taps only
    node test/hints.mjs phone 1,2,3  # help after repeated mistakes
    node test/turns.mjs http://localhost:4173/ phone  # limited turns: hold, play, lock, restart, next child
    node test/extras.mjs http://localhost:4173/ phone "" shop  # what each child gets: shop, robot (stars, "what if") or amount (how many things)
    HARD=2 node test/seek.mjs http://localhost:4173/ phone 1 4  # searching levels with many things (1: more); LIT=1: no dark ones
    node test/update.mjs dist phone  # the update button: old and new version, slow, failed and no internet (needs only a build)
    node test/shots.mjs OUT phone …  # screenshots

`URL` sets another address. `URL="http://localhost:4173/?look=low"` plays in the faster look, `?look=high` in the nicer one.

| Path | Contents |
|---|---|
| `src/main.js` | start-up, moving between screens, speed check |
| `src/core` | `gfx.js` 3D setup, shapes, materials, light, sky, water; `look.js` nicer or faster; `fx.js` particles; `audio.js` music and sounds, `classic.js` the first soundtrack; `voice.js`; `save.js` players and settings; `files.js` where sounds are read from; `update.js` version and updates; `time.js` timelines |
| `src/models` | `hero.js` Žybsnis, `cast.js` the others, `parts.js` and `gadgets.js` things they use, `world.js` themes and scenery, `digits.js` solid numbers |
| `src/game` | `stops.js` order of the levels; `hub.js` title, garage, map, celebration; `drive.js`, `transform.js` |
| | robot levels: `levels.js` every puzzle, `sim.js` the rules, `code.js` how a puzzle runs, `arenas.js` their sets |
| | workshops: `shops.js` tasks and rules, `shop.js` how one runs, `rig*.js` their sets |
| `src/seek` | the searching mode: `places.js` the 60 levels, `level.js` boxes, sentences and the check for arguable things, `words.js` names, `aloud.js` how the phone's voice has to read some of them, `groups.js` what belongs to which group, `sets/` the 188 drawings, `rooms/` the places, `cast.js` and `figures.js` Žybsnis, Jonė and Rokas, `stage.js` how a level runs, `ground.js` how things stand, lie, grow or hover in a place, `map.js`, `talk.js` the device's voice |
| `src/ui` | `panel.js` command blocks, `tray.js` workshop parts, `press.js` touch handling, `hud.js` buttons and sheets, `parents.js` settings, `who.js` players, `icons.js`, `style.css` |
| `src/lines.js` | every spoken line |
| `public/voice` | recorded lines, packed in one file |
| `public/music` | `theme`, `electro`, `band`, `dance` with `new.json`, and `real.mp3` (effects): the new sound. The other tracks, `hits.mp3` and `music.json`: the rock one. `-calm` tracks play while thinking |
| `concept` | approved pictures of the characters |
| `vite.config.js` | build, and the offline script `sw.js` |

### Adding a thing to Ieškotojai

Draw it in one of `src/seek/sets/` (`kind: [width, height, draw(colour), colours, size, lean]`, colours from `pen.js`), add its Lithuanian forms to
`words.js`, and put it in every group of `groups.js` where it belongs or *could be said to belong* ("may"). Then use it in `places.js` and run
`node test/seek.test.mjs`, which refuses a level where something could be argued about. `ground.js` decides how it lies: most things stand or are
tipped over; list it there if it hovers, grows, rolls or must stay upright. Solid, round things (`ROUND`) lie on their side with their whole volume;
what is really thin is pressed flat to the floor, and thick flat things get sides (`FLATTEN`: depth left, thickness). What looks quite different on its side
has a second drawing in `lying.js`, as a solid seen from above at a slant, in three directions (the helpers are in `solid.js`; `CAST` = has a shadow of its own shape).

### A word the phone's voice says badly

Write it in `src/seek/aloud.js` the way the voice has to read it (split, with other letters, a syllable in capitals), one spelling for each of its three forms.
The screen keeps the normal word. Only an ear can judge it, on the device the children use: every voice reads differently.

### Changing a spoken line

A changed line in `src/lines.js` needs a new recording. The steps, each explained at the top of its file:

1. `tools_stress.py` finds the dictionary stress of every word.
2. `tools-voice.py` speaks the line many times and keeps the best take, helped by `tools_align.py` (is the right syllable stressed?) and
   `tools_asr.py` (is it understood?).
3. `tools_tidy.py` shortens long pauses.
4. `node tools-pack.mjs CLIPS_DIR` packs all clips into `public/voice`.

These need Python, ffmpeg and speech models that are not in this repository. The same goes for the music: `tools-music.py` makes the rock tracks and
hits; `tools-tracks` holds the scripts of the new tracks and effects, kept as a record of how they were made.

## Version history

Newest first.

| Version | Date | What changed |
|---|---|---|
| 1.10.1 | 2027-01-02 | *Avalynė*, *dėlionės detalė* and five "box full" words sound better too |
| 1.10.0 | 2027-01-02 | Ieškotojai: 24 words sound better with the phone's voice; *Avalynė* instead of *Batai*, *dėlionės detalė* instead of *dėlionė* |
| 1.9.0 | 2027-01-02 | For each child: Ieškotojai without dark levels (*Be tamsos*) |
| 1.8.0 | 2027-01-02 | For each child: how many things there are in Ieškotojai (*Mažai*, *Daugiau*, *Daug*), and whether stars and *O kas, jeigu?* are offered during a limited turn. Levels with many things are laid out three times faster |
| 1.7.0 | 2027-01-01 | Ieškotojai: one look for everything: boxes, vehicles and round things are gentle solids seen a little from above and from the right (they were a mix of flat and solid). New rules for the mess: things never share a spot, nothing stands on something flat, long things lie with both ends on the floor, light and shadows always from the same side, soil and grass only where they belong, nothing seems to stand on another thing's head, neighbours lie differently. Wide places no longer look like two halves of a mirror |
| 1.6.3 | 2027-01-01 | Ieškotojai: the canister has a top for its handles to stand on, and a side |
| 1.6.2 | 2027-01-01 | Ieškotojai: all 188 drawings checked for parts that point the wrong way; scooter, bicycle, skateboard, marker, ufo and about fifteen others redrawn |
| 1.6.1 | 2027-01-01 | Ieškotojai: a lying bicycle and scooter have a handlebar on both sides, a rake rests on teeth bent down at a right angle |
| 1.6.0 | 2027-01-01 | Ieškotojai: things on their side have their own solid drawings (wheels, headphones, cones, overturned cars…), thick things have sides in their own colour, nothing balances any more. Level order evened out after a review of all 60 |
| 1.5.1 | 2027-01-01 | Limited turns: changing the child clears a used-up turn, and about an unfinished one the grown-up is asked |
| 1.5.0 | 2027-01-01 | Limited turns (*Ribotas žaidimas*): a child plays as many levels as a grown-up allows, then the game locks until the next turn |
| 1.4.1 | 2027-01-01 | Ieškotojai is one path from 1 to 60 with a rising difficulty; wide places move exactly as far as the finger and stop with it |
| 1.4.0 | 2027-01-01 | New mode Ieškotojai: 60 searching levels in ten places, then endless ones, with a new character, Rokas. Four new paints, and stickers for the truck |
| 1.3.0 | 2026-12-31 | The settings show the version and have a button that checks for updates |
| 1.2.0 | 2026-12-31 | A faster look for slow tablets, chosen automatically or in the settings. Shapes use far fewer corners in both looks. The play button works from the first moment |
| 1.1.0 | 2026-12-31 | Levels on the map are numbered 1 to 22. Parts are named out loud when tapped. Up to four players. The offline copy repairs itself. The game as one file or four files |
| 1.0.0 | 2026-12-30 | First complete version |
