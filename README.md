# Žybsnis: kodo kelionė

**Current version: 1.2.0** (31 December 2026)

A coding adventure for children aged 3–7, in Lithuanian, for phones and tablets held upright.
Žybsnis is an off-road rescue rig that turns into a mech. The journey has 22 levels in one line: 9 robot levels
(a drive, a transformation, three coding puzzles, an optional star puzzle) and 13 building levels between them
(finding things, length, weight, ramps, gears, floating, volume, force, circuits, friction, pulleys,
patterns, bridges), where the child builds something, tests it and fixes it. In the code the building levels are called
workshops (`shop`).

## Put it online

`zybsnis-pwa.zip` holds the finished game. It is plain files: no server code, no accounts, no tracking.

1. Unzip it and upload the contents to any web host that uses **https** (GitHub Pages, Netlify,
   Cloudflare Pages, your own site). A subfolder works too.
2. Open the address on the phone or tablet.
3. Install it:
   - **iPhone / iPad:** Safari → Share → *Add to Home Screen*
   - **Android:** Chrome → menu → *Install app*

After the first full load it works without internet. Opening `index.html` directly from a disk does
not work; browsers need a web address.

### Fewer files

- `zybsnis-pwa-4-failai.zip`: the same game as four files (page, icon, manifest, offline script). Put online and installed the same way.
- `zybsnis.html`: the whole game in one file. Opens by double click on a computer, no internet needed. One file alone cannot be
  installed as an app, and a phone may not keep the progress when a file is opened from its storage.

`node tools-single.mjs` makes both from `dist/`.

## Players

Up to four players, each with their own progress. Tap the name under the logo to choose or add one. Rename and delete them in the parents' settings.

## Parents' settings

Tap the gear on the title screen, then hold the button for two seconds. There you can choose the voice (recorded, the device's own
text-to-speech, or text only), pick the music and the sound effects (new, the earlier rock ones, the first soft ones, or off), unlock all levels, and erase progress. Many iPhones have no
Lithuanian system voice, so the recorded voice is the default. Progress is stored only on the device.

## Releasing a new version

One upload does everything. `.github/workflows/unpack.yml` replaces the contents of this repository with those of the uploaded
source zip, builds the game and puts it on GitHub Pages.

1. Raise `version` in `package.json` and the version at the top of this file, and add a line to the version history below.
2. Upload `zybsnis-source-<version>.zip` to the main page of this repository. The commit "Source v<version>" appears first, then the
   new game goes online.
3. Installed games pick the new version up by themselves the second time they are opened with internet.

Set up once: Settings → Pages → Source: **GitHub Actions**. To build again without a new zip: Actions → Žybsnis → Run workflow.

Games on the same GitHub Pages address share the browser's storage. This game only touches its own data, and puts its offline copy
back when another game has cleared it.

## Two looks: nicer and faster

Parents' settings → **Vaizdas**: *Automatiškai*, *Gražesnis* (nicer) or *Greitesnis* (faster). The choice belongs to the device. The line below it shows
the look in use and the frames per second. Automatic picks by the graphics chip, and changes to the faster look if the title screen runs slowly.

The faster look (`src/core/look.js`, `LITE` in `gfx.js`) works out light per corner instead of per pixel, draws soft spots instead of shadows, uses simpler
shapes, water and sky, and lowers the sharpness if that is still not enough. For tests, `?look=low` or `?look=high` in the address forces one.

## Work on the code

    npm install
    npx vite            # development server
    npx vite build      # finished game in dist/
    npx vite preview    # serves dist/ on http://localhost:4173
    npm test            # rules of every puzzle

Playthrough tests need Playwright and a running preview (`URL` sets another address):

    test/all.sh phone replay         # all 9 levels with star puzzles; also: small, tablet
    test/shops.sh phone star         # all 13 workshops with star rounds; also: small, tablet, tiny
    node test/first.mjs phone        # a new player, taps only
    node test/hints.mjs phone 1,2,3  # help after repeated mistakes

| Folder | Contents |
|---|---|
| `src/core` | 3D setup, particles, sound, voice, saving |
| `src/models` | characters and worlds, all built in code |
| `src/game` | map, drives, transformation, puzzles; `levels.js` holds every puzzle, `sim.js` the rules; `shops.js` the workshops' tasks and rules, `shop.js` how a workshop runs, `rigs-*.js` their 3D sets, `stops.js` the order of the journey |
| `src/ui` | code panel, icons, parents' screen |
| `src/lines.js` | every spoken line |
| `public/voice` | recorded voice; a changed line needs a new recording |
| `public/music` | new tracks (`theme`, `electro`, `band`, `dance`, `new.json`) and recorded effects (`real.mp3`), made by `tools-tracks`; earlier rock songs and hits, made by `python3 tools-music.py public/music` |
| `tools-voice.py` | makes the voice clips from `src/lines.js`; `tools_tidy.py` shortens long pauses, `tools-pack.mjs` packs them, `tools_stress.py` finds the dictionary stress of every word, `tools_align.py` measures it in a clip, `tools_asr.py` checks how clearly each clip is understood |

## Credits

Voice: Supertonic 3 (MIT), computer generated. Font: Baloo 2 (OFL). 3D: three.js (MIT).
Two music tracks were made with the AI model ACE-Step 1.5 (MIT), two are composed for this game and played by free recorded instruments. Recordings are listed in `CREDITS.md`. Characters and levels were made for this game.

## Version history

| Version | Date | What changed |
|---|---|---|
| 1.2.0 | 2026-12-31 | A faster look for slow tablets, chosen automatically or in the parents' settings. Shapes use far fewer corners in both looks |
| 1.1.0 | 2026-12-31 | Levels on the map are numbered 1 to 22. Parts are named out loud when tapped. The offline copy repairs itself. Up to four players. Game as one file or four files |
| 1.0.0 | 2026-12-30 | First complete version |
