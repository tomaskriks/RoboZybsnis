import { THREE, Kit, kit, geo, MAT, glowMat, group, gearPts, starPts, heartPts, sky, water, lights, U } from '../core/gfx.js';
import { rng } from '../core/time.js'; import { LITE } from '../core/look.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
/* ---------- reusable props: each draws into a Kit around the local origin ---------- */
export const P = {
  tree(k, r, c = [0x3fbf6b, 0x5bd37c, 0x2fa861], trunk = 0x8a5a3c) {
    const h = r.r(1, 1.7); k.add(geo.cyl(.14, .22, h, 10), trunk, [0, h / 2, 0]);
    const n = 4; for (let i = 0; i < n; i++) k.add(geo.sph(.62, .8), r.pick(c), [Math.cos(i * 2.2) * .38, h + .35 + i * .28, Math.sin(i * 2.2) * .38], null, 1.12 - i * .16, .35);
  },
  bush(k, r, c = [0x49c774, 0x37b061]) { for (let i = 0; i < 3; i++) k.add(geo.sph(.4, .7), r.pick(c), [(i - 1) * .4, .22, r.r(-.1, .1)], null, i === 1 ? 1.25 : .9, .35); },
  flower(k, r, cols = [0xe5261d, 0xffd23f, 0xffffff, 0xff8a3d]) { const c = r.pick(cols), h = r.r(.3, .55); k.add(geo.cyl(.03, .035, h, 6), 0x3aa65c, [0, h / 2, 0], null, 1, 0); for (let i = 0; i < 5; i++) k.add(geo.sph(.09, .5), c, [Math.cos(i / 5 * TAU) * .12, h, Math.sin(i / 5 * TAU) * .12], null, [1, .5, 1], .05); k.add(geo.sph(.07, .5), 0xffc22e, [0, h + .04, 0], null, 1, 0); },
  house(k, r) {
    const c = r.pick([0xff8a1f, 0xe5412e, 0x2f8cff, 0xffc21a, 0x3f8cff, 0xe5412e]), w = r.r(1.9, 2.5), h = r.r(2, 4.2), roof = r.pick([0xe2574c, 0x3c6fb5, 0x1d4f9e, 0x2f9c8e]), type = r.i(0, 2);
    k.add(geo.box(w, h, w, .22), c, [0, h / 2, 0], null, 1, .2).add(geo.box(w + .2, .24, w + .2, .1), 0xfff1d6, [0, .12, 0]);
    if (type === 0) k.add(geo.cone(w * .82, 1.3, 4), roof, [0, h + .6, 0], [0, Math.PI / 4, 0]).add(geo.sph(.14, .6), 0xffd23f, [0, h + 1.3, 0]);
    else if (type === 1) k.add(geo.dome(w * .52), roof, [0, h - .05, 0]).add(geo.cyl(.05, .05, .7, 6), 0x2a3346, [0, h + 1.4, 0]).add(geo.sph(.14, .6), 0xffd23f, [0, h + 1.75, 0]);
    else k.add(geo.box(w + .3, .3, w + .3, .12), roof, [0, h + .1, 0]).add(geo.ext('g12', gearPts(10, .7, .54), .2, .04), 0xffc22e, [0, h + .85, 0]).add(geo.sph(.2, .7), 0xfff1d6, [0, h + .85, 0], null, [1, 1, .9]);
    for (let y = .95; y < h - .5; y += .95) for (const x of [-.45, .45]) for (const s of [1, -1]) { k.add(geo.box(.5, .56, .1, .05), 0xffffff, [x, y, s * w / 2]).add(geo.box(.36, .42, .1, .05), r() < .4 ? 0xffe58a : 0x4d8fc9, [x, y, s * (w / 2 + .03)], null, 1, .1); k.add(geo.box(.1, .42, .36, .05), 0x4d8fc9, [s * (w / 2 + .02), y, x], null, 1, .1); }
  },
  lamp(k) { k.add(geo.cyl(.06, .1, 2.2, 10), 0x3d4a86, [0, 1.1, 0]).add(geo.tor(.22, .05, Math.PI), 0x3d4a86, [.22, 2.2, 0]).add(geo.sph(.18, .7), 0xfff0a8, [.44, 2.1, 0], null, 1, 0).add(geo.dome(.24), 0xff8a3d, [.44, 2.14, 0]); },
  bolt(k, r) { const c = r.pick([0xffc22e, 0xc6d0e6, 0xff9a5c]); k.add(geo.cyl(.55, .55, .4, 6), c, [0, .2, 0]).add(geo.cyl(.3, .3, 1.5, 16), 0xd7dfef, [0, 1, 0]); for (let i = 0; i < 4; i++) k.add(geo.tor(.31, .05), 0xaeb9d3, [0, .6 + i * .3, 0], [Math.PI / 2 + .1, 0, 0]); },
  gear(k, r, c) { k.add(geo.ext('g12', gearPts(10, .7, .54), .2, .04), c ?? r.pick([0xff8a3d, 0xffc22e, 0x1f9fe0, 0xe5261d]), [0, .6, 0], [0, 0, r() * 6], 1.3).add(geo.sph(.26, .7), 0xfff1d6, [0, .6, 0], null, [1, 1, .8]); },
  crystal(k, r, c) { c = c ?? r.pick([0x2f8cff, 0x4dd6ff, 0xff7a12]); const n = r.i(3, 5); for (let i = 0; i < n; i++) { const h = r.r(.7, 2) * (i ? .7 : 1.1), a = i * 2.3; k.add(geo.cyl(.02, .2, h * .35, 6), c, [Math.cos(a) * .3 * (i ? 1 : 0), h * .82, Math.sin(a) * .3 * (i ? 1 : 0)], [Math.sin(a) * .28, 0, -Math.cos(a) * .28], 1, -.25).add(geo.cyl(.2, .15, h * .7, 6), c, [Math.cos(a) * .22 * (i ? 1 : 0), h * .32, Math.sin(a) * .22 * (i ? 1 : 0)], [Math.sin(a) * .28, 0, -Math.cos(a) * .28], 1, .3); } },
  mushroom(k, r, c) { c = c ?? r.pick([0x21b8e8, 0xff5a2a, 0xffa94d]); const h = r.r(.5, 1.5); k.add(geo.cyl(.12, .18, h, 12), 0xe6eefc, [0, h / 2, 0]).add(geo.dome(.55), c, [0, h - .06, 0], null, [1, .75, 1], .2).add(geo.cyl(.53, .4, .08, 20), 0xffffff, [0, h - .08, 0]); for (let i = 0; i < 5; i++) k.add(geo.sph(.08, .5), 0xffffff, [Math.cos(i * 1.3) * .34, h + .22, Math.sin(i * 1.3) * .34], null, [1, .6, 1], 0); },
  rock(k, r, c = 0x4a5876) { k.add(geo.sph(.6, .45), c, [0, .25, 0], [r(), r() * 6, 0], [r.r(.8, 1.5), r.r(.6, 1.1), r.r(.8, 1.3)], .4); },
  stalag(k, r, c = 0x35486e) { const h = r.r(1.5, 4); k.add(geo.cone(r.r(.4, .8), h, 9), c, [0, h / 2 - .1, 0], [0, r() * 6, 0], 1, .4); },
  blocks(k, r) { const cs = [0xe5261d, 0x4aa8ff, 0xffc22e, 0x5fd068, 0x1f6fe8]; const n = r.i(1, 3); for (let i = 0; i < n; i++) k.add(geo.box(1, 1, 1, .12), r.pick(cs), [r.r(-.12, .12), .5 + i, r.r(-.12, .12)], [0, r.r(-.5, .5), 0]).add(geo.sph(.24, .6), 0xffffff, [0, .5 + i, .5], null, [1, 1, .15], 0); },
  pipe(k, r) { const h = r.r(2, 4), c = r.pick([0x1f9fe0, 0xff8a3d, 0x1f9fe0]); k.add(geo.cyl(.32, .32, h, 16), c, [0, h / 2, 0]).add(geo.cyl(.42, .42, .3, 16), 0xfff1d6, [0, h, 0]).add(geo.cyl(.42, .42, .3, 16), 0xfff1d6, [0, .3, 0]).add(geo.sph(.36, .7), 0xffffff, [.1, h + .55, 0], null, 1, .1).add(geo.sph(.26, .7), 0xffffff, [-.2, h + .9, .1], null, 1, .1); },
  drumToy(k, r) { const c = r.pick([0xe5261d, 0x4aa8ff, 0x1f6fe8]); k.add(geo.cyl(.7, .7, .8, 22), c, [0, .4, 0]).add(geo.cyl(.74, .74, .12, 22), 0xffc22e, [0, .82, 0]).add(geo.cyl(.74, .74, .12, 22), 0xffc22e, [0, .06, 0]).add(geo.cyl(.66, .66, .16, 22), 0xfff6e6, [0, .84, 0], null, 1, 0); },
  lily(k, r, x = 1) { k.add(geo.cyl(.55, .5, .07, 22), 0x3fbf6b, [0, .05, 0], null, x); if (r() < .5) for (let i = 0; i < 6; i++) k.add(geo.sph(.13, .6), 0xff5a2a, [Math.cos(i / 6 * TAU) * .13, .16, Math.sin(i / 6 * TAU) * .13], [Math.sin(i / 6 * TAU) * .6, 0, -Math.cos(i / 6 * TAU) * .6], [.6, 1.3, .6], .15); },
  reeds(k, r) { for (let i = 0; i < 4; i++) { const h = r.r(1, 2), x = r.r(-.4, .4), z = r.r(-.3, .3), q = r.r(-.12, .12); k.add(geo.cyl(.025, .04, h, 6), 0x5aa845, [x, h / 2, z], [0, 0, q]); if (i % 2) k.add(geo.cap(.08, .25), 0x8a5230, [x - q * h * .5, h, z], [0, 0, q]); } },
  willow(k, r) { // a mop of leaves: two overlapping skirts with a wavy hem, crown of leaf balls
    k.add(geo.cyl(.16, .26, 1.7, 7), 0x8a5a3c, [0, .85, 0]);
    k.add(geo.skirt(1.16, 1.25, 9), 0x74bd52, [0, 2.2, 0], null, 1, .35).add(geo.skirt(1.06, .72, 7), 0x8bd168, [0, 2.42, 0], [0, .4, 0], 1.02, .2);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5; k.add(geo.sph(.6, .45), i % 2 ? 0x93d86d : 0x86cf60, [Math.cos(a) * .52, 2.5, Math.sin(a) * .52], null, [1, .8, 1], .2); } k.add(geo.sph(.62, .45), 0x9be077, [0, 2.85, 0], null, [1, .8, 1], .2); },
  cloud(k, r, c = 0xffffff) { const n = 5; for (let i = 0; i < n; i++) k.add(geo.sph(.6, .8), c, [(i - 2) * .55, i % 2 ? .22 : 0, r.r(-.25, .25)], null, [1, .62, .9].map(v => v * (1.2 - Math.abs(i - 2) * .22)), .1); },
  balloon(k, r) { const c = r.pick([0xe5261d, 0xffc22e, 0x1f6fe8, 0x1f9fe0]); k.add(geo.sph(.9), c, [0, 3.4, 0], null, [1, 1.12, 1]).add(geo.tor(.88, .06), 0xffffff, [0, 3.4, 0], [Math.PI / 2, 0, 0]).add(geo.cyl(.3, .24, .35, 12), 0xb0713f, [0, 1.9, 0]); for (const a of [.8, 2.4, 4, 5.5]) k.add(geo.cyl(.015, .015, .65, 5), 0x7a5236, [Math.cos(a) * .32, 2.35, Math.sin(a) * .32], [-Math.sin(a) * .2, 0, Math.cos(a) * -.2 * -1], 1, 0); },
  leafBranch(k, r) { k.add(geo.cyl(.2, .35, 3, 10), 0x8a5a3c, [0, 1, 0], [0, 0, r.r(-.4, .4)]); for (let i = 0; i < 5; i++) k.add(geo.sph(.7, .7), r.pick([0x4cc96f, 0x6fdc86, 0x36ad5d]), [r.r(-.9, .9), 2.4 + r.r(-.3, .7), r.r(-.6, .6)], null, 1, .35); },
  planet(k, r) { const c = r.pick([0xff8a5c, 0x5ec8e6, 0x1f9fe0, 0xffc22e, 0x6fdc86]), s = r.r(.8, 1.8); k.add(geo.sph(1), c, [0, 0, 0], null, s, .5); for (let i = 0; i < 4; i++) k.add(geo.sph(.22, .6), 0xffffff, [Math.cos(i * 1.7) * s * .75, Math.sin(i * 2.1) * s * .6, s * .55], null, [1, 1, .4], .3); if (r() < .6) k.add(geo.tor(1.5, .1), 0xffe9b0, [0, 0, 0], [1.2, .3, 0], [s, s, s * .4]); },
  popcorn(k, r) { for (let i = 0; i < 5; i++) k.add(geo.sph(.24, .7), i % 3 ? 0xfffaf0 : 0xffe9a8, [Math.cos(i * 1.3) * .2, Math.sin(i * 2) * .18, Math.sin(i * 1.3) * .2], null, 1, .12); },
  star3(k, r, c = 0xffe066) { k.add(geo.ext('st', starPts(5, .5, .24), .14, .06), c, [0, 0, 0], [0, r() * 6, 0], 1, 0); },
  pine(k, r, snow = true) { const g = r.pick([0x2f8f8a, 0x3aa39b, 0x27807e]); k.add(geo.cyl(.14, .18, .6, 8), 0x7a5236, [0, .3, 0]); for (let i = 0; i < 3; i++) { k.add(geo.cone(.95 - i * .22, 1.05, 12), g, [0, .95 + i * .62, 0]); if (snow) k.add(geo.cone(.62 - i * .15, .5, 12), 0xffffff, [0, 1.3 + i * .62, 0], null, 1, .06); } },
  icePeak(k, r) { const h = r.r(1.6, 4.4); k.add(geo.cone(h * .4, h, 6), 0x8fdcff, [0, h / 2, 0], [0, r() * 6, 0], 1, .35).add(geo.cone(h * .19, h * .45, 6), 0xffffff, [0, h * .79, 0], [0, r() * 6, 0], 1, .05); },
  snowman(k, r) { k.add(geo.sph(.5), 0xffffff, [0, .42, 0], null, 1, .12).add(geo.sph(.36), 0xffffff, [0, 1.05, 0], null, 1, .1).add(geo.cone(.07, .35, 8), 0xff8a2b, [0, 1.07, .45], [Math.PI / 2, 0, 0], 1, 0).add(geo.sph(.045, .5), 0x2b2a44, [-.12, 1.16, .32], null, 1, 0).add(geo.sph(.045, .5), 0x2b2a44, [.12, 1.16, .32], null, 1, 0).add(geo.tor(.3, .08), 0xff5d6c, [0, .77, 0], [Math.PI / 2, 0, 0]).add(geo.cyl(.22, .26, .3, 14), 0x1f4fa8, [0, 1.48, 0]); },
  lolly(k, r) { const c = r.pick([0xe5261d, 0xffa81f, 0x1f6fe8]), h = r.r(1.1, 1.7); for (let i = 0; i < 5; i++) k.add(geo.cyl(.09, .09, h / 5, 10), i % 2 ? 0xe5261d : 0xffffff, [0, h * (i + .5) / 5, 0], null, 1, .1); k.add(geo.cyl(.62, .62, .26, 24), c, [0, h + .5, 0], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) k.add(geo.tor(.36, .06), 0xffffff, [0, h + .5, s * .13], null, 1, 0).add(geo.sph(.13, .7), 0xffffff, [0, h + .5, s * .13], null, [1, 1, .4], 0); },
  note(k, r) { const c = r.pick([0xe5261d, 0xffc22e, 0x4aa8ff, 0x1f6fe8]); k.add(geo.sph(.32), c, [0, .4, 0], [0, 0, .4], [1.2, .85, .8]).add(geo.cyl(.06, .06, 1.6, 8), c, [.3, 1.15, 0]).add(geo.box(.6, .22, .16, .07), c, [.55, 1.85, 0], [0, 0, -.4]); },
  trumpet(k, r) { const c = 0xffc22e; k.add(geo.cyl(.08, .08, 1.6, 10), c, [0, .8, 0]).add(geo.lathe('horn', [[.08, 0], [.12, .3], [.26, .55], [.58, .75], [.6, .8], [.5, .78], [.1, .4]]), c, [0, 1.5, 0]).add(geo.tor(.3, .06), c, [.3, .8, 0]); },
  xylo(k, r) { const cs = [0xe5261d, 0xff9a2e, 0xffd23f, 0x5fd068, 0x4aa8ff, 0x1f6fe8]; for (let i = 0; i < 6; i++) k.add(geo.box(.34, .18, 1.8 - i * .18, .07), cs[i], [(i - 2.5) * .42, .4, 0]).add(geo.sph(.05, .5), 0xffffff, [(i - 2.5) * .42, .5, 0], null, 1, 0); k.add(geo.box(2.6, .25, .2, .08), 0xb0713f, [0, .18, .4]).add(geo.box(2.6, .25, .2, .08), 0xb0713f, [0, .18, -.4]); },
  pillow(k, r, c) { c = c ?? r.pick([0xff5a2a, 0x3f8cff, 0xffc21a, 0x36a83a, 0x1f6fe8]); k.add(geo.box(1.5, .55, 1.1, .27), c, [0, .28, 0], [0, r.r(-.4, .4), 0], 1, .22); },
  tent(k, r) { const c = r.pick([0x1f6fe8, 0xff5a2a, 0x1f9fe0]); k.add(geo.cone(1.5, 2.4, 6), c, [0, 1.2, 0]).add(geo.cone(.75, 1.5, 4), 0xffe58a, [0, .7, .85], [-.25, .78, 0], 1, 0).add(geo.sph(.16, .6), 0xffd23f, [0, 2.45, 0]); },
  tyres(k, r) { const n = r.i(2, 4); for (let i = 0; i < n; i++) k.add(geo.tor(.42, .2), i % 2 ? r.pick([0xe5261d, 0xffffff, 0xffc91f]) : 0x262b36, [r.r(-.05, .05), .2 + i * .36, r.r(-.05, .05)], [HALF, 0, 0], 1, .2); },
  cone(k) { k.add(geo.box(.62, .09, .62, .04), 0x262c38, [0, .045, 0]).add(geo.cone(.25, .8, 14), 0xff6a12, [0, .48, 0], null, 1, .15).add(geo.cyl(.115, .165, .16, 14), 0xffffff, [0, .5, 0], null, 1.03, 0); },
  star3up(k, r) { k.add(geo.ext('st', starPts(5, .5, .24), .14, .06), 0xffc91f, [0, .7, 0], [0, r() - .5, 0], 1, .1); },
  garage(k, r) { const c = r.pick([0xe5261d, 0x1f6fe8, 0xff8a1f]); k.add(geo.box(3, 1.9, 2.4, .12), c, [0, .95, 0], null, 1, .2).add(geo.box(3.2, .3, 2.6, .1), 0xf4f6fb, [0, 1.95, 0]).add(geo.box(1.9, 1.35, .12, .04), 0x2b3344, [0, .7, 1.2]); for (let i = 0; i < 4; i++) k.add(geo.box(1.7, .22, .08, .02), 0xb9c6da, [0, .24 + i * .3, 1.26]); for (let i = 0; i < 6; i++) k.add(geo.box(.33, .18, .06, .01), i % 2 ? 0x262c38 : 0xffc91f, [-.83 + i * .333, 1.5, 1.23], null, 1, 0); k.add(geo.ext('g12', gearPts(10, .7, .54), .2, .04), 0xffc91f, [0, 2.65, 0], null, .8).add(geo.sph(.2, .7), 0xf4f6fb, [0, 2.65, 0], null, [.9, .9, .8]); },
  hay(k, r) { k.add(geo.cyl(.62, .62, 1.1, 22), 0xe9b43c, [0, .6, 0], [0, 0, HALF], 1, .25); for (const x of [-.3, .3]) k.add(geo.tor(.625, .035), 0xb97f1d, [x, .6, 0], [0, HALF, 0], 1, 0); for (const s of [-1, 1]) for (const q of [.2, .4]) k.add(geo.tor(q, .03), 0xc98f26, [s * .555, .6, 0], [0, HALF, 0], 1, 0); },
  pumpkin(k, r, s = 1) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.add(geo.sph(.26, .8), i % 2 ? 0xff8a1f : 0xf47a12, [Math.cos(a) * .17 * s, .26 * s, Math.sin(a) * .17 * s], null, [s, s * .95, s], .3); } k.add(geo.cyl(.035, .06, .2, 8), 0x4d8f2c, [0, .56 * s, 0], [0, 0, .3], s, .1); },
  sunflower(k, r) { const h = r.r(1.3, 2.1); k.add(geo.cyl(.05, .07, h, 8), 0x3aa04c, [0, h / 2, 0]); for (const q of [-1, 1]) k.add(geo.sph(.2, .6), 0x4cb85a, [q * .2, h * .45, 0], [0, 0, q * .5], [1.3, .35, .7]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.add(geo.sph(.14, .5), 0xffcb1f, [Math.cos(a) * .36, h + Math.sin(a) * .36, .06], [0, 0, a], [1.5, .7, .4], .1); } k.add(geo.cyl(.27, .27, .16, 18), 0x7a4a26, [0, h, .1], [HALF, 0, 0], 1, 0); },
  barn(k, r) { k.add(geo.box(2.6, 2, 2.2, .1), 0xd8361f, [0, 1, 0], null, 1, .2).add(geo.ext('barnr', [[-1.55, 0], [-1.1, .75], [0, 1.25], [1.1, .75], [1.55, 0]], 2.4, .06), 0xf4f6fb, [0, 1.95, 0], null, 1, .1).add(geo.ext('barnf', [[-1.3, 0], [-.95, .62], [0, 1.05], [.95, .62], [1.3, 0]], 2.5, .02), 0xc42c18, [0, 1.95, 0], null, 1, .1).add(geo.box(1.1, 1.3, .1, .03), 0xf4f6fb, [0, .66, 1.12]).add(geo.box(.95, 1.15, .1, .02), 0xa82313, [0, .62, 1.15]); for (const q of [-1, 1]) k.add(geo.box(.1, 1.4, .06, .01), 0xf4f6fb, [0, .62, 1.21], [0, 0, q * .68], 1, 0); },
  fence(k) { for (const x of [-.8, 0, .8]) k.add(geo.box(.14, .9, .14, .04), 0xf4f0e4, [x, .45, 0]); for (const y of [.35, .68]) k.add(geo.box(2, .12, .08, .03), 0xffffff, [0, y, .05], null, 1, .1); },
  fairTent(k, r) { const c = r.pick([0xe5261d, 0x1f6fe8, 0xff8a1f]); for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; k.add(geo.box(.78, 1.5, .1, .03), i % 2 ? c : 0xffffff, [Math.sin(a) * 1.15, .75, Math.cos(a) * 1.15], [0, a, 0], 1, .15); } k.add(geo.cone(1.7, 1.3, 10), c, [0, 2.1, 0], null, 1, .15).add(geo.cyl(1.3, 1.62, .22, 10), 0xffc91f, [0, 1.5, 0]).add(geo.sph(.16, .7), 0xffc91f, [0, 2.8, 0], null, 1, 0); },
  bulbs(k, r) { k.add(geo.cyl(.06, .09, 2.3, 8), 0x24345e, [0, 1.15, 0]); for (let i = 0; i < 3; i++) k.add(geo.sph(.17, .7), [0xffd23f, 0xff5a4a, 0x4fd8ff][i], [Math.cos(i * 2.1) * .24, 2.3 + (i === 1 ? .2 : 0), Math.sin(i * 2.1) * .24], null, 1, 0); },
  cactus(k, r) { const h = r.r(1.2, 2.2), g = 0x3f9c4d; k.add(geo.cap(.24, h - .4), g, [0, h / 2, 0]); for (const q of [-1, 1]) k.add(geo.cap(.13, .3), g, [q * .42, h * .5, 0], [0, 0, HALF]).add(geo.cap(.13, .35), g, [q * .58, h * .5 + .28, 0]); k.add(geo.sph(.13, .6), 0xff6f8d, [0, h + .04, 0], null, 1, 0); },
  mesa(k, r) { const c = [0xc85a2b, 0xe07a3c, 0xb94c22, 0xe58a4a]; let y = 0; for (let i = 0; i < 4; i++) { const h = r.r(.5, 1.1), q = 1.7 - i * .22; k.add(geo.cyl(q, q + .12, h, 9), c[i], [r.r(-.08, .08), y + h / 2, 0], [0, i, 0], 1, .2); y += h; } },
  crate(k, r) { k.add(geo.box(.9, .9, .9, .05), 0xc58a4a, [0, .45, 0], [0, r.r(-.3, .3), 0]); for (const y of [.12, .78]) k.add(geo.box(.98, .13, .98, .03), 0xa66d33, [0, y, 0], [0, 0, 0], 1, .1); },
  boat(k, r) { const c = r.pick([0xe5261d, 0x1f6fe8, 0xffc21a]); k.add(geo.sph(.9), c, [0, .1, 0], null, [1.5, .5, .7]).add(geo.box(2.2, .14, .95, .06), 0xfff1d6, [0, .36, 0]).add(geo.cyl(.05, .05, 2, 8), 0x8a5a3c, [0, 1.3, 0]).add(geo.ext('sail', [[0, 0], [1, 0], [0, 1.6]], .06, .02), 0xffffff, [.1, .6, 0], null, 1, .1); },
  mill(k, r) { k.add(geo.cyl(.65, 1, 2.8, 12), 0xfff1d6, [0, 1.4, 0], null, 1, .2).add(geo.cone(.85, .9, 12), 0xe2574c, [0, 3.2, 0]).add(geo.box(.45, .8, .2, .06), 0x8a5a3c, [0, .4, .95]); for (let i = 0; i < 4; i++) { const a = i * HALF + .5; k.add(geo.box(.42, 1.7, .08, .03), 0xffffff, [Math.sin(a) * 1.05, 2.8 + Math.cos(a) * 1.05, .95], [0, 0, -a], 1, 0); } k.add(geo.sph(.18, .7), 0xffc22e, [0, 2.8, 1]); },
  moonLamp(k) { k.add(geo.cyl(.05, .08, 1.7, 8), 0x2a3a5c, [0, .85, 0]).add(geo.sph(.36), 0xfff3b0, [0, 1.95, 0], null, 1, 0); },
};
P.treeFall = (k, r) => P.tree(k, r, [0xf08a24, 0xffb02e, 0xe2622a]); P.pineDry = (k, r) => P.pine(k, r, false); P.rock2 = (k, r) => P.rock(k, r, 0xc8703a);
const scatter = (list) => (k, r, x, z, big) => { const pool = big ? list.big : list.small; r.pick(pool)(k, r); };
const rot = (k, r, x, z, s, fn, y = 0) => k.at([x, y, z], r.r(-.4, .4), s, fn);

/* ---------- themes ---------- */
export const THEMES = {
  city: { sky: [0x1b86ee, 0x8fd2ff, 0xffe2a6, { sun: [-.5, .5, -.8, 1] }], fog: [0xa9dcff, 28, 82], ground: 0x63c13f, road: 0x4a5162, edge: [0xffffff, 0xe5261d], dash: 0xffd23f, light: {}, big: [P.house, P.house, P.garage, P.house, P.tree], small: [P.lamp, P.tree, P.tyres, P.bolt, P.cone], clouds: 0xffffff },
  cave: { sky: [0x061434, 0x12386e, 0x7a2f12], fog: [0x10305e, 20, 64], ground: 0x27406e, road: 0x5f79a8, edge: [0xff8a1f, 0x24385e], dash: 0x5ff0ff, light: { hemi: 1.45, sky: 0x9cc4ff, ground: 0x7a3f1f, sunK: 2, sun: 0xffd9a8 }, big: [P.crystal, P.stalag, P.mushroom, P.stalag], small: [P.crystal, P.mushroom, P.rock], motes: 0xffb24d, bigS: 1.5 },
  factory: { sky: [0x2b7fd8, 0xffc56b, 0xffe6b0], fog: [0xffd592, 26, 76], ground: 0xc98b45, road: 0x465068, edge: [0xffc91f, 0x262c38], dash: 0x8fa3c4, conveyor: true, light: { ground: 0xc98f5a }, big: [P.pipe, P.blocks, P.drumToy, P.pipe], small: [P.blocks, P.gear, P.tyres, P.drumToy], bigS: 1.35, clouds: 0xfff4e0 },
  lake: { sky: [0x1f97e8, 0xa8e4ff, 0xffe9b0, { sun: [.45, .4, -.9, 1] }], fog: [0xb4e8f4, 26, 78], ground: 0x63c13f, water: [0x0f74b8, 0x2fb4dc], road: 0xb98242, edge: [0xffc91f, 0x7a4a26], dash: null, planks: true, light: {}, big: [P.willow], small: [P.reeds, P.lily, P.reeds, P.lily], island: 0x63c13f, clouds: 0xffffff },
  sky: { sky: [0x1667dc, 0x86c8ff, 0xffe9c0, { sun: [-.35, .55, -.8, 1] }], fog: [0xbfe2ff, 26, 80], ground: 0xeaf5ff, road: 0x4f6a9c, edge: [0xffffff, 0xe5261d], dash: 0xfff0c0, light: { ground: 0xcfe0ff }, big: [P.leafBranch, P.balloon, P.cloud, P.leafBranch], small: [P.cloud, P.star3up, P.cloud], cloudFloor: true, clouds: 0xffffff },
  space: { sky: [0x040a22, 0x102a66, 0x1f5a9c, { stars: 1 }], fog: [0x10285c, 32, 95], ground: null, road: 0x27509c, edge: [0x4fe6ff, 0xff7a12], dash: 0xffd23f, glowEdge: true, light: { hemi: 1.5, sky: 0xb8d0ff, ground: 0x2f55a8, sun: 0xfff0dc }, big: [P.planet, P.planet], small: [P.star3, P.popcorn, P.star3], floaty: true },
  ice: { sky: [0x0d3f92, 0x49a9ea, 0xd8f4ff, { aurora: 1, stars: .5 }], fog: [0x9ad6f6, 26, 78], ground: 0xeef8ff, road: 0x2f7fd0, edge: [0xffffff, 0xe5261d], dash: 0xffffff, light: { sky: 0xe6f4ff, ground: 0x9ac4ee, sun: 0xfff0e0, sunK: 2 }, big: [P.icePeak, P.pine, P.icePeak], small: [P.pine, P.snowman, P.rock, P.pine, P.crystal, P.rock], rockC: 0xdff3ff, bigS: 1.3, snow: true },
  music: { sky: [0x1b4fc0, 0xff8a3a, 0xffd27a, { sun: [.4, .22, -.9, 1] }], fog: [0xffab66, 26, 78], ground: 0x2f5fae, road: 0xf6f8fc, edge: [0xe5261d, 0x20283a], dash: null, piano: true, light: { sky: 0xffe9d6, ground: 0xb8764a, sun: 0xffdfae }, big: [P.trumpet, P.note, P.drumToy, P.lolly], small: [P.note, P.xylo, P.lolly], bigS: 1.4, clouds: 0xffd9b8, treeC: 1 },
  night: { sky: [0x0b1433, 0x2b3a78, 0xff8a3a, { stars: .9 }], fog: [0x4a4a78, 28, 82], ground: 0x3a4660, road: 0x4a5164, edge: [0xffc91f, 0xe5261d], dash: 0xffffff, light: { hemi: 1.6, sky: 0xd6e0ff, ground: 0x6a6478, sun: 0xffe2c4, sunK: 2.1 }, big: [P.tent, P.tyres, P.moonLamp], small: [P.pillow, P.cone, P.moonLamp, P.tyres], bigS: 1.4, quilt: true, clouds: 0x7f8cc0 },
  // workshops
  stream: { sky: [0x1b86ee, 0x9ad8ff, 0xffe9b0, { sun: [.5, .5, -.8, 1] }], fog: [0xb4e4ff, 28, 82], ground: 0x6cc644, road: 0xd9a45c, edge: [0xffffff, 0x8a5a3c], light: {}, big: [P.willow, P.tree, P.mill, P.tree], small: [P.reeds, P.flower, P.bush, P.rock], clouds: 0xffffff },
  forest: { sky: [0x2f6fd0, 0xffc98a, 0xffe2b0, { sun: [-.5, .35, -.8, 1] }], fog: [0xffd9a4, 26, 76], ground: 0x8ab63c, road: 0xc98b45, edge: [0xff8a1f, 0x7a4a26], light: { ground: 0xc98f5a }, big: [P.treeFall, P.pineDry, P.treeFall], small: [P.mushroom, P.pumpkin, P.bush, P.rock], clouds: 0xfff0dc },
  farm: { sky: [0x1f8cf0, 0xa8dcff, 0xffe6a8, { sun: [.4, .5, -.8, 1] }], fog: [0xcfeaff, 28, 82], ground: 0x86c440, road: 0xe0b060, edge: [0xffffff, 0xd8361f], light: {}, big: [P.barn, P.tree, P.mill, P.tree], small: [P.hay, P.fence, P.sunflower, P.hay], clouds: 0xffffff },
  garden: { sky: [0x168ae8, 0x9fe0ff, 0xfff0b8, { sun: [-.4, .55, -.8, 1] }], fog: [0xc4ecff, 28, 82], ground: 0x5fbf4a, road: 0xa9754f, edge: [0xffffff, 0xffc22e], light: {}, big: [P.sunflower, P.tree, P.house], small: [P.flower, P.sunflower, P.bush, P.pumpkin], bigS: 1.4, clouds: 0xffffff },
  meadow: { sky: [0x1667dc, 0x8fd0ff, 0xffe9c0, { sun: [.35, .55, -.8, 1] }], fog: [0xbfe6ff, 28, 84], ground: 0x74cc48, road: 0xe3bb76, edge: [0xffffff, 0x1f6fe8], light: {}, big: [P.mill, P.tree, P.balloon, P.house], small: [P.flower, P.fence, P.bush, P.flower], clouds: 0xffffff },
  fair: { sky: [0x0b1640, 0x3a2f86, 0xff7a4a, { stars: .8 }], fog: [0x4a3f88, 28, 84], ground: 0x3f5a8c, road: 0x5a6fae, edge: [0xffd23f, 0xe5261d], light: { hemi: 1.6, sky: 0xd6d8ff, ground: 0x7a6a9a, sun: 0xffe2c4, sunK: 2 }, big: [P.fairTent, P.fairTent, P.balloon], small: [P.bulbs, P.lolly, P.star3up, P.popcorn], bigS: 1.3, motes: 0xffd98a },
  harbor: { sky: [0x122a66, 0x4a6cc0, 0xffa45a, { stars: .4 }], fog: [0x6f86c8, 28, 84], ground: 0xe8c67e, water: [0x134a8c, 0x2f86c4], road: 0xb98242, edge: [0xffffff, 0xe5261d], light: { hemi: 1.5, sky: 0xd0dcff, ground: 0x8a7a8a, sun: 0xffdcb0, sunK: 2.1 }, big: [P.boat], small: [P.crate, P.boat], island: 0xe8c67e, clouds: 0x9fb0e4 },
  canyon: { sky: [0x1a78dc, 0x9fd8ff, 0xffcf96, { sun: [.45, .4, -.85, 1] }], fog: [0xffdcb0, 28, 84], ground: 0xdf9450, road: 0xc2703a, edge: [0xffffff, 0xc2532a], light: { ground: 0xe09a60 }, big: [P.mesa, P.mesa, P.cactus], small: [P.cactus, P.rock2, P.cactus], bigS: 1.3, clouds: 0xffffff },
};
const ROAD_W = 6.4;
export { ROAD_W };

function groundTex(kind, c) { return null; }
export function ground(T) {
  const g = new THREE.Group();
  if (T.water) { const w = water(180, T.water[0], T.water[1]); w.position.y = -.35; g.add(w); }
  else if (T.ground != null) {
    const pg = new THREE.PlaneGeometry(180, 180, LITE ? 45 : 90, LITE ? 45 : 90).rotateX(-Math.PI / 2); const n = pg.attributes.position.count, col = new Float32Array(n * 3), a = new THREE.Color(T.ground), b = a.clone().multiplyScalar(.86), q = new THREE.Color();
    for (let i = 0; i < n; i++) { const x = pg.attributes.position.getX(i), z = pg.attributes.position.getZ(i); const k = .5 + .5 * Math.sin(x * .35) * Math.cos(z * .3); q.copy(a).lerp(b, k); col.set([q.r, q.g, q.b], i * 3); }
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3)); pg.deleteAttribute('uv');
    const m = new THREE.Mesh(pg, MAT.soft); m.position.y = -.12; m.receiveShadow = true; m.userData.own = true; g.add(m);
  }
  return g;
}
export function backdrop(scene, T, r = rng(5)) {
  const s = sky(T.sky[0], T.sky[1], T.sky[2], { ...(T.sky[3] || {}), fog: T.floaty ? null : T.fog[0] }); scene.add(s); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
  const L = lights(scene, T.light); U.rim.value.set(T.sky[1]);
  const far = new THREE.Group(); scene.add(far);
  if (T.clouds) for (let i = 0; i < 9; i++) { const m = kit(k => P.cloud(k, r, T.clouds)).mesh(MAT.soft, false); m.material.fog = true; m.position.set(r.r(-38, 38), r.r(9, 20), r.r(-62, -28)); m.scale.setScalar(r.r(1.5, 3.4)); m.userData.drift = r.r(.1, .4); far.add(m); }
  if (T.floaty) for (let i = 0; i < 8; i++) { const m = kit(k => P.planet(k, r)).mesh(MAT.toy, false); m.position.set(r.r(-30, 30), r.r(-14, 18), r.r(-60, -25)); m.scale.setScalar(r.r(1, 2.6)); m.userData.spin = r.r(-.2, .2); far.add(m); }
  let motes = null;
  if (T.snow || T.motes) {
    const n = LITE ? 60 : 140, m = new THREE.InstancedMesh(geo.sph(.05, .4), glowMat(T.motes || 0xffffff, { transparent: true, opacity: .85 }), n), o = new THREE.Object3D(), d = Array.from({ length: n }, () => [r.r(-14, 14), r.r(0, 14), r.r(-26, -2), r.r(.5, 1.6), r() * 6]);
    motes = { m, update(t, c) { d.forEach((q, i) => { let y = T.snow ? (q[1] - t * q[3] * .9) % 14 : q[1] * .6 + Math.sin(t * q[3] + q[4]) * .6; if (y < 0) y += 14; o.position.set(c.x + q[0] + Math.sin(t * .6 + q[4]) * .6, y, c.z + q[2]); o.scale.setScalar(q[3] * (T.motes ? .8 : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } };
    m.frustumCulled = false; scene.add(m);
  }
  return { ...L, far, motes, update(dt, t, c) { far.children.forEach(o => { if (o.userData.drift) { o.position.x += o.userData.drift * dt; if (o.position.x > 42) o.position.x = -42; } if (o.userData.spin) o.rotation.y += o.userData.spin * dt; }); motes && motes.update(t, c); } };
}
export function decorate(k, T, r, x, z, big, y = 0) {
  const fn = r.pick(big ? T.big : T.small), s = (big ? (T.bigS || 1) * r.r(.9, 1.2) : r.r(.8, 1.1));
  const yy = T.floaty ? r.r(-2.5, 3.5) : T.water && fn !== P.reeds && fn !== P.lily ? -.1 : T.water ? -.3 : y;
  if (T.water && fn !== P.reeds && fn !== P.lily) k.add(geo.cyl(1.7, 2, .6, 20), T.island, [x, -.35, z], null, 1, .3).add(geo.cyl(2.05, 2.15, .3, 20), 0xf3dca4, [x, -.42, z]);
  k.at([x, yy, z], r.r(-.45, .45), s, q => fn === P.rock && T.rockC ? P.rock(q, r, T.rockC) : fn(q, r));
}
// One big slow landmark on the horizon of each drive.
export function landmark(T, r) {
  return kit(k => {
    const n = Object.keys(THEMES).find(q => THEMES[q] === T);
    if (n === 'city') { k.add(geo.box(3, 9, 3, .3), 0xff8a1f, [0, 4.5, 0]).add(geo.cone(2.6, 3, 4), 0xe2574c, [0, 10.4, 0], [0, Math.PI / 4, 0]).add(geo.cyl(1.15, 1.15, .3, 26), 0xffffff, [0, 7.4, 1.5], [Math.PI / 2, 0, 0]).add(geo.box(.16, .8, .1, .03), 0x2c2f6b, [0, 7.75, 1.72]).add(geo.box(.6, .16, .1, .03), 0x2c2f6b, [.25, 7.4, 1.72]); }
    else if (n === 'cave') { for (const [x, h, a, c] of [[0, 9, 0, 0x2f8cff], [-1.8, 6, .3, 0x4dd6ff], [1.9, 6.6, -.28, 0xff7a12]]) k.add(geo.cyl(1, 1.2, h, 6), c, [x, h / 2, 0], [0, 0, a], 1, .3).add(geo.cone(1, 1.8, 6), c, [x - Math.sin(a) * (h / 2 + .9), h / 2 + Math.cos(a) * (h / 2 + .9), 0], [0, 0, a], 1, .1); }
    else if (n === 'factory') { k.add(geo.ext('lmg', gearPts(12, 3.4, 2.7), .7, .1), 0xffc22e, [0, 5, 0]).add(geo.cyl(1.1, 1.1, 1.2, 24), 0xfff1d6, [0, 5, 0], [Math.PI / 2, 0, 0]).add(geo.box(1.4, 5, 1, .2), 0x3c4678, [0, 2, -.6]); }
    else if (n === 'lake') { k.add(geo.sph(5), 0x7fce6b, [0, -1.2, 0], null, [1.5, .55, 1], .2).add(geo.cyl(1, 1.6, 5, 14), 0xfff1d6, [0, 4, 0], null, 1, .2).add(geo.cone(1.35, 1.6, 14), 0xe2574c, [0, 7.2, 0]).add(geo.box(.7, 1.1, .3, .1), 0x8a5a3c, [0, 2.2, 1.5]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; k.add(geo.box(.9, 3.6, .14, .05), 0xffffff, [Math.sin(a) * 2.1, 6 + Math.cos(a) * 2.1, 1.5], [0, 0, -a], 1, 0).add(geo.box(.2, 4, .2, .05), 0x8a5a3c, [Math.sin(a) * 2, 6 + Math.cos(a) * 2, 1.62], [0, 0, -a], 1, 0); } k.add(geo.sph(.4), 0xffc22e, [0, 6, 1.7]); }
    else if (n === 'sky') k.at([0, 0, 0], 0, 2.6, q => P.balloon(q, r));
    else if (n === 'space') { k.add(geo.sph(3.4), 0xff5a2a, [0, 6, 0], null, 1, .3).add(geo.tor(4.9, .3), 0xffe066, [0, 6, 0], [1.25, .3, 0]).add(geo.sph(.7), 0xc23a12, [-1.2, 7.2, 2.6], null, [1, 1, .4], 0).add(geo.sph(.5), 0xc23a12, [1.1, 5.2, 3], null, [1, 1, .4], 0); }
    else if (n === 'ice') { for (const [x, h, w] of [[0, 10, 3.6], [-3.4, 6.5, 2.8], [3.2, 7.4, 3]]) k.add(geo.cone(w, h, 7), 0x86c5ee, [x, h / 2, 0], [0, x, 0], 1, .3).add(geo.cone(w * .42, h * .4, 7), 0xffffff, [x, h * .82, 0], [0, x, 0], 1, 0); }
    else if (n === 'music') k.at([0, 0, 0], 0, 4, q => P.trumpet(q, r));
    else { const p = [], R = 3.4, N = 26; for (let i = 0; i <= N; i++) { const a = -2 + i / N * 4; p.push([-Math.cos(a) * R, Math.sin(a) * R]); } for (let i = N; i >= 0; i--) { const a = -2 + i / N * 4, q = 1 - Math.pow(Math.abs(a) / 2, 2.2); p.push([-Math.cos(a) * R + (.12 + q * 1.5), Math.sin(a) * (R - q * .25)]); } k.add(geo.ext('moon', p, .5, .12), 0xffe9a8, [.6, 6, 0], [0, 0, -.35], 1, 0); }
  }).mesh(T === THEMES.night ? MAT.glow : MAT.soft, false);
}
// Painted road details give every world its own floor.
function motif(k, T, r, len) {
  const at = f => { for (let z = -len / 2 + 2; z < len / 2; z += 4) f(r.r(-2.3, 2.3), z + r.r(-.8, .8)); }, flat = (g, c, x, z, s = 1, ry = 0) => k.add(g, c, [x, .008, z], [0, ry, 0], Array.isArray(s) ? s : [s, .12, s], 0);
  if (T === THEMES.city) at((x, z) => { for (let i = 0; i < 5; i++) flat(geo.cyl(.2, .2, .1, 10), 0x5a6276, x + Math.cos(i * 1.256) * .3, z + Math.sin(i * 1.256) * .3); flat(geo.cyl(.18, .18, .12, 10), 0xffe28a, x, z); });
  if (T === THEMES.cave) at((x, z) => { let px = x, pz = z; for (let i = 0; i < 4; i++) { const a = (i % 2 ? .75 : -.75) + r.r(-.2, .2), l = .75 - i * .1; flat(geo.box(.13, .1, 1, .02), 0x4a6190, px + Math.sin(a) * l / 2, pz + Math.cos(a) * l / 2, [1 - i * .18, .3, l + .1], a); px += Math.sin(a) * l; pz += Math.cos(a) * l; } });
  if (T === THEMES.ice) at((x, z) => { for (let i = 0; i < 3; i++) flat(geo.box(.07, .1, 1.3, .02), 0xc9ecff, x, z, [1, .3, 1], i * Math.PI / 3); });
  if (T === THEMES.night) for (let z = -len / 2 + .5; z < len / 2; z += 1) for (const x of [-1.6, 1.6]) flat(geo.box(.1, .1, .5, .02), 0xffffff, x, z, [1, .3, 1]);
  if (T === THEMES.sky) at((x, z) => k.add(geo.ext('st', starPts(5, .5, .24), .14, .06), 0xfff3cf, [x, .008, z], [Math.PI / 2, 0, r() * 6], [1.1, 1.1, .1], 0));
  if (T === THEMES.space) at((x, z) => { flat(geo.cyl(.5, .5, .1, 20), 0x3f6fc4, x, z); flat(geo.cyl(.3, .3, .12, 18), 0x17386f, x, z); });
}
// One recyclable stretch of road with scenery on both sides.
export function roadChunk(T, r, len = 24, decor = true) {
  const deco = new Kit(), k = new Kit(), glow = new Kit(), W = ROAD_W;
  for (let z = -len / 2 + 1; z < len / 2; z += 2) k.add(geo.box(W, .3, 2.002, .02), T.road, [0, -.15, z], null, 1, 0);
  if (T.planks) for (let z = -len / 2 + .5; z < len / 2; z += 1) k.add(geo.box(W + .3, .16, .9, .06), z % 2 ? 0xd9ab70 : 0xc99a62, [0, -.03, z], null, 1, .1);
  if (T.conveyor) for (let z = -len / 2 + 1; z < len / 2; z += 2) k.add(geo.box(W - .8, .06, .34, .02), 0x7384c4, [0, .01, z], null, 1, 0);
  if (T.piano) for (let z = -len / 2 + 1; z < len / 2; z += 2) { k.add(geo.box(W, .04, .06, .01), 0xcdbfb0, [0, .01, z - 1], null, 1, 0); if ((z + len) % 14 !== 5) for (const s of [-1, 1]) k.add(geo.box(1.5, .12, .8, .05), 0x20283a, [s * (W / 2 - .75), .04, z], null, 1, .1); }
  if (T.dash != null) for (let z = -len / 2 + 1.5; z < len / 2; z += 4) for (const x of [-1.07, 1.07]) (T.glowEdge ? glow : k).add(geo.box(.16, .04, 1.6, .02), T.dash, [x, .012, z], null, 1, 0);
  for (let z = -len / 2 + 1, i = 0; z < len / 2; z += 2, i++) for (const s of [-1, 1]) (T.glowEdge ? glow : k).add(geo.box(.42, .34, 1.94, .12), T.edge[i % 2], [s * (W / 2 + .15), .05, z], null, 1, T.glowEdge ? 0 : .2);
  if (decor) for (const s of [-1, 1]) {
    for (let z = -len / 2 + 2; z < len / 2; z += LITE ? 6 : 4.8) decorate(deco, T, r, s * r.r(6.8, 8), z + r.r(-.5, .5), true);
    for (let z = -len / 2 + 1; z < len / 2; z += LITE ? 5 : 3.4) decorate(deco, T, r, s * r.r(4.3, 5.2), z + r.r(-.8, .8), false);
    for (let z = -len / 2 + 3; z < len / 2; z += LITE ? 12 : 7) decorate(deco, T, r, s * r.r(12, 16), z, true);
  }
  motif(k, T, r, len); const g = group(k.mesh(MAT.soft, false, true)); if (deco.parts.length) g.add(deco.mesh(MAT.toy, true, false)); if (glow.parts.length) g.add(glow.mesh(MAT.glow, false)); return g;
}
