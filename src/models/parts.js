// Parts shared by the two trucks and Jonė: the big wheel, the driver, her platform.
import { THREE, Kit, kit, geo, MAT, colorMat, gearPts, solid } from '../core/gfx.js';
import { eyes, mouth } from './hero.js';
const HP = Math.PI / 2, DARK = 0x262c38, STEEL = 0xc9d3e2, IRON = 0x566176, YEL = 0xffc91f, W = 0xffffff, CHEV = [[-.11, .15], [.03, .15], [.14, 0], [.03, -.15], [-.11, -.15], [0, 0]], R = .8;
export function rigWheel(ring = YEL) {
  const k = new Kit(), w = .34;
  k.add(geo.lathe('tyre', [[.46, -w], [.64, -w], [.72, -w * .82], [.755, -w * .45], [.755, w * .45], [.72, w * .82], [.64, w], [.46, w]], 40), 0x23272f, [0, 0, 0], [0, 0, HP], 1, .1);
  const N = 18; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; for (const s of [-1, 1]) { const b = a + (s > 0 ? Math.PI / N : 0); k.add(geo.box(.3, .11, .15, .04), 0x353b47, [s * .16, Math.cos(b) * .765, Math.sin(b) * .765], [b, 0, 0], 1, .1).add(geo.box(.1, .2, .13, .04), 0x353b47, [s * .32, Math.cos(b) * .68, Math.sin(b) * .68], [b, 0, 0], 1, .1); } }
  for (const s of [1, -1]) {
    k.add(geo.cyl(.47, .47, .1, 40), ring, [s * .27, 0, 0], [0, 0, HP], 1, .1).add(geo.tor(.44, .045), 0xffdc5e, [s * .325, 0, 0], [0, HP, 0], 1, .1).add(geo.cyl(.37, .37, .04, 32), DARK, [s * .315, 0, 0], [0, 0, HP], 1, 0);
    k.add(geo.ext('hubg', gearPts(8, .3, .22), .06, .02), STEEL, [s * .34, 0, 0], [0, HP, 0], 1, .1).add(geo.cyl(.11, .14, .12, 18), ring, [s * .4, 0, 0], [0, 0, -s * HP], 1, .1);
  }
  return k.mesh(MAT.toy, true, true);
}
// Žybsnis as a truck, as in the approved picture (concept/v2-close.png, v5-pair.png): open cockpit, roll bar with two lamps
export function truckBody(paint) {
    const b = new THREE.Group(), Z = 1.2;
    b.add(kit(k => {
      k.add(geo.box(1.36, .4, 2.9, .14), W, [0, 1.42, 0]).add(geo.box(1.72, .42, 3.1, .2), W, [0, 1.66, 0]).add(geo.box(1.6, .4, 1.3, .19), W, [0, 1.84, .88], [.06, 0, 0]);
      for (const x of [-1, 1]) k.add(geo.box(.2, .34, 1.04, .09), W, [x * .72, 1.88, -.98]).add(geo.box(.2, .2, 1.04, .09), W, [x * .74, 1.84, -.02]);
      k.add(geo.box(1.6, .36, .18, .08), W, [0, 1.87, -1.46]);
    }).mesh(paint, true, true));
    b.add(kit(k => {
      k.add(geo.box(.8, .2, 2.8, .06), DARK, [0, 1.22, 0]);
      for (const z of [-Z, Z]) { k.add(geo.cyl(.1, .1, 1.7, 14), IRON, [0, R - .1, z], [0, 0, HP]).add(geo.sph(.23), IRON, [0, R - .1, z]); for (const x of [-.52, .52]) { k.add(geo.cyl(.05, .05, .6, 10), STEEL, [x, 1.02, z]); for (let i = 0; i < 5; i++) k.add(geo.tor(.12, .032), YEL, [x, .82 + i * .09, z], [HP + .14, 0, 0], 1, 0); } }
      for (const x of [-1, 1]) { k.add(geo.cyl(.06, .06, 1.0, 10), STEEL, [x * .74, 1.27, 0], [HP, 0, 0]); for (let i = 0; i < 2; i++) k.add(geo.ext('chev', CHEV, .03, .008), i ? YEL : W, [x * .875, 1.66, -.16 + i * .32], [0, -HP, 0], 1.05, 0); }
      for (const x of [-.2, .2]) k.add(geo.box(.16, .03, 1.04, .01), W, [x, 2.045, .9], [.07, 0, 0], 1, 0);
      k.add(geo.box(.4, .14, .4, .05), DARK, [0, 2.09, .86]).add(geo.box(.3, .07, .04, .01), YEL, [0, 2.1, 1.07], null, 1, 0);
      // cockpit: open, two seats, wheel, low screen frame
      k.add(geo.box(1.1, .06, 1.0, .03), DARK, [0, 1.75, -.1]).add(geo.box(1.16, .2, .2, .07), DARK, [0, 1.98, .34]);
      for (const x of [-.31, .31]) k.add(geo.box(.46, .14, .46, .06), 0x3a6f9f, [x, 1.82, -.18]).add(geo.box(.46, .62, .14, .07), 0x3a6f9f, [x, 2.12, -.44], [-.14, 0, 0]).add(geo.box(.1, .6, .05, .02), YEL, [x, 2.13, -.355], [-.14, 0, 0], 1, 0);
      for (const x of [-1, 1]) k.add(geo.cyl(.035, .035, .46, 10), DARK, [x * .6, 2.15, .33], [-.4, 0, 0]); k.add(geo.cyl(.035, .035, 1.2, 10), DARK, [0, 2.36, .24], [0, 0, HP]);
      // roll cage
      for (const x of [-1, 1]) { k.add(geo.cyl(.055, .055, 1.36, 12), STEEL, [x * .6, 2.42, -.66]).add(geo.cyl(.05, .05, 1.36, 12), STEEL, [x * .6, 2.42, -1.03], [.58, 0, 0]).add(geo.sph(.08), YEL, [x * .6, 3.1, -.66]); }
      k.add(geo.cyl(.055, .055, 1.2, 12), STEEL, [0, 3.1, -.66], [0, 0, HP]);
      for (const x of [-.3, .3]) k.add(geo.cyl(.17, .13, .16, 20), DARK, [x, 3.26, -.62], [HP, 0, 0]).add(geo.tor(.16, .03), YEL, [x, 3.26, -.53], null, 1, 0);
    }).mesh(MAT.toy, true, true));
    b.add(kit(k => { for (const x of [-.3, .3]) k.add(geo.cyl(.135, .135, .05, 20), 0xfff0a0, [x, 3.26, -.53], [HP, 0, 0], 1, 0); }).mesh(MAT.glow, false));
    const gl = new THREE.Mesh(geo.box(1.14, .4, .03, .01), solid({ color: 0xbfe8ff, transparent: true, opacity: .25, roughness: .1 })); gl.position.set(0, 2.16, .32); gl.rotation.x = -.4; b.add(gl);
    b.driver = girl(true); b.driver.position.set(.31, 1.94, -.12); b.driver.scale.setScalar(1.18); b.add(b.driver);
    b.add(kit(k => k.add(geo.tor(.17, .03), DARK, [0, 0, 0], null, 1, 0).add(geo.box(.3, .04, .03, .01), YEL, [0, 0, 0], null, 1, 0)).mesh(MAT.toy).translateX(.31).translateY(2.2).translateZ(.2).rotateX(-.5));
    b.add(kit(k => { for (const x of [-1, 1]) k.add(geo.cyl(.08, .08, .8, 14), STEEL, [x * .66, 2.3, -1.3]).add(geo.cyl(.11, .11, .42, 14), IRON, [x * .66, 2.2, -1.3]).add(geo.cyl(.08, .08, .24, 14), STEEL, [x * .66, 2.77, -1.36], [-.6, 0, 0]); }).mesh(MAT.metal));
    b.add(kit(k => k.add(geo.cyl(.014, .022, 1, 6), DARK, [-.6, 2.4, -1.45], null, 1, 0).add(geo.ext('penn2', [[0, .13], [0, -.13], [-.42, 0]], .02, .006), YEL, [-.6, 2.8, -1.45], [0, .5, 0], 1, 0)).mesh(MAT.toy));
    return b;
}
// front end: round eyes in the corners of the bodywork, wide grille between them, big smile in the bumper
export function carFace(paint, lid) {
  const f = new THREE.Group(), trap = (w0, w1, h) => [[-w0, h], [w0, h], [w1, -h], [-w1, -h]];
  f.add(kit(k => k.add(geo.box(1.72, .56, .3, .14), W, [0, .06, -.03], null, 1, .15).add(geo.box(1.64, .42, .4, .17), W, [0, -.34, .02], null, 1, .2)).mesh(paint, true, true));
  f.add(kit(k => {
    k.add(geo.ext('gr1', trap(.37, .29, .17), .06, .03), STEEL, [0, .1, .11], null, 1, .1).add(geo.ext('gr2', trap(.33, .26, .13), .06, .02), DARK, [0, .1, .14], null, 1, 0); for (let i = 0; i < 3; i++) k.add(geo.box(.56 - i * .05, .03, .03, .01), STEEL, [0, .19 - i * .085, .18], null, 1, 0);
    for (const x of [-1, 1]) k.add(geo.box(.2, .07, .06, .025), YEL, [x * .62, -.42, .2], [0, x * .15, 0], 1, 0);
    k.add(geo.box(1.1, .1, .3, .05), IRON, [0, -.57, .02]);
  }).mesh(MAT.toy, true, true));
  f.eyes = eyes(.205, .6, 0x8a4a12); f.eyes.position.set(0, .1, .06); f.eyes.addLids(lid); f.eyes.lids.forEach(l => l.remove(l.children[1])); /* no lash line: it reads as an eyebrow */ f.eyes.lid(0); f.add(f.eyes);
  const m = f.mouth = mouth(.2, 0x3a1420), arc = (w, t, b) => { const o = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; o.push([u * w, -t * (1 - u * u)]); } for (let i = 14; i >= 0; i--) { const u = i / 7 - 1; o.push([u * w * .985, -b * (1 - u * u) - .012]); } return o; };
  const old = m.children[0]; const grin = kit(k => k.add(geo.ext('gr_o', arc(.45, .07, .25), .03, .03), 0x3a1420, [0, .1, 0], null, 1, 0).add(geo.ext('gr_t', arc(.42, .08, .225), .05, .012), 0xffffff, [0, .1, .02], null, 1, 0)).mesh(MAT.toy, false); m.add(grin); const show = m.show; m.show = n => { show(n); old.visible = false; grin.visible = n === 'smile'; }; m.show('smile'); m.position.set(0, -.31, .225); f.add(m); return f;
}
// Jonė: racing driver. Grey suit with purple trims, open helmet, two braids
// Jonė, and Rokas from the searching mode (boy: short hair, blue trim, helmet under the arm). live: the waving arm is a part of its own, g.wave
export const girl = sit => racer(sit);
export function racer(sit, { boy = false, live = false } = {}) {
  const g = new THREE.Group(), SK = 0xf2bd94, SUIT = 0x9aa3b5, PUR = boy ? 0x2f86f0 : 0x8a3fe0, HAIR = boy ? 0x6b3a1c : 0x8a4b20, NAVY = boy ? 0x1f5fd0 : 0x6a2bc0; const limb = (k, a, b, r, c) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); k.add(geo.cap(r, +d.length().toFixed(3)), c, A.add(B).multiplyScalar(.5).toArray(), [e.x, e.y, e.z], 1, .1); };
  g.add(kit(k => {
    k.add(geo.cap(.17, .2), SUIT, [0, .17, 0], null, [1, 1, .8], .15).add(geo.box(.13, .3, .05, .02), W, [0, .18, .125], [-.04, 0, 0], 1, 0).add(geo.box(.018, .3, .02, .005), NAVY, [0, .18, .155], [-.04, 0, 0], 1, 0).add(geo.cyl(.178, .178, .05, 22), NAVY, [0, .05, 0], null, [1, 1, .82], 0).add(geo.box(.07, .06, .04, .015), YEL, [0, .05, .145], null, 1, 0).add(geo.tor(.1, .035), W, [0, .36, 0], [HP, 0, 0], 1, 0);
    k.add(geo.ext('st', Array.from({ length: 10 }, (_, i) => { const a = HP + i * Math.PI / 5, q = i % 2 ? .02 : .045; return [Math.cos(a) * q, Math.sin(a) * q]; }), .02, .004), YEL, [.11, .26, .12], [-.1, .5, 0], 1, 0);
    const arm = (a, b, c, k) => { limb(k, a, b, .056, SUIT); limb(k, b, c, .053, SUIT); const A = new THREE.Vector3(...b), B = new THREE.Vector3(...c); k.add(geo.sph(.062), W, A.clone().lerp(B, .82).toArray(), null, 1, 0).add(geo.sph(.078), NAVY, B.add(B.clone().sub(A).normalize().multiplyScalar(.06)).toArray(), null, 1, .05); };
    const up = (b, c) => { if (!live) return arm([-.17, .29, 0], b, c, k); const w = g.wave = new THREE.Group(), q = new Kit(); w.position.set(-.17, .29, 0); arm([0, 0, 0], [b[0] + .17, b[1] - .29, b[2]], [c[0] + .17, c[1] - .29, c[2]], q); w.add(q.mesh(MAT.toy, true, true)); g.add(w); };
    if (sit) { arm([.17, .28, .02], [.21, .15, .2], [.13, .31, .31], k); up([-.4, .32, .05], [-.48, .54, .08]); }
    else { if (boy) { arm([.17, .28, 0], [.42, .2, 0], [.5, -.06, .05], k); k.add(geo.sph(.2), SUIT, [.35, .02, .09], null, [1, 1.02, 1], .15).add(geo.sph(.165), 0x27324a, [.37, -.01, .17], null, [1, .8, .85], 0).add(geo.tor(.205, .026, Math.PI), PUR, [.35, .02, .09], [0, HP, 0], 1, 0).add(geo.cyl(.05, .05, .05, 16), PUR, [.155, .01, .09], [0, 0, HP], 1, 0); } else arm([.17, .28, 0], [.31, .12, .03], [.17, .04, .12], k); up([-.36, .36, .05], [-.42, .58, .08]); for (const x of [-1, 1]) { limb(k, [x * .08, .02, 0], [x * .11, -.34, 0], .078, SUIT); k.add(geo.box(.03, .34, .06, .012), PUR, [x * .178, -.17, 0], [0, 0, x * .08], 1, 0).add(geo.box(.17, .15, .27, .06), NAVY, [x * .115, -.44, .05]).add(geo.box(.18, .04, .29, .015), W, [x * .115, -.51, .05], null, 1, 0); } }
  }).mesh(MAT.toy, true, true));
  const h = g.head = new THREE.Group(); h.position.set(0, .67, .02); g.add(h);
  h.add(kit(k => {
    k.add(geo.sph(.27), SK, [0, -.01, .035], null, [1, .97, .95], .1).add(geo.sph(.034), 0xe59a72, [0, -.035, .296], null, 1, 0);
    if (boy) { k.add(geo.sph(.3), HAIR, [0, .07, -.05], null, [1.02, 1, 1], .12); for (const [x, y, z, r, a, q] of [[-.17, .2, .16, .1, .75, 1.25], [-.03, .25, .17, .115, .35, 1.5], [.13, .235, .15, .11, -.45, 1.3], [.1, .32, .1, .1, .3, 1.5], [-.1, .3, .06, .13, .5, 1.3], [.02, .3, -.1, .15, 0, 1.4]]) k.add(geo.sph(r), HAIR, [x, y, z], [0, 0, a], [q, .72, 1], .1); for (const x of [-1, 1]) k.add(geo.sph(.06), SK, [x * .275, -.02, .0], null, [.6, 1, .8], 0).add(geo.box(.1, .024, .02, .008), HAIR, [x * .1, .13, .268], [0, 0, -x * .08], 1, 0).add(geo.sph(.034), 0xf59b86, [x * .165, -.08, .235], null, [1, .7, .4], 0); return; }
    k.add(geo.sph(.335), SUIT, [0, .06, -.075], null, [1, 1.02, 1], .15).add(geo.tor(.258, .03), PUR, [0, .02, .12], null, 1, .05).add(geo.tor(.322, .034, Math.PI * .66), PUR, [0, .06, -.075], [0, HP, 0], [1, 1.03, 1.02], 0);
    for (const x of [-1, 1]) { k.add(geo.cyl(.085, .085, .05, 20), PUR, [x * .335, .04, -.03], [0, 0, HP], 1, 0); for (let i = 0; i < 4; i++) k.add(geo.sph(.068 - i * .006), HAIR, [x * (.235 + i * .02), -.2 - i * .082, .02 + i * .02], null, [1, .95, 1], .1); k.add(geo.tor(.042, .02), PUR, [x * .3, -.495, .09], [HP, 0, 0], 1, 0).add(geo.sph(.045), HAIR, [x * .3, -.54, .095], null, [.9, 1.2, .9], 0).add(geo.box(.08, .016, .02, .006), HAIR, [x * .1, .125, .272], [0, 0, -x * .1], 1, 0).add(geo.sph(.034), 0xf59b86, [x * .165, -.08, .235], null, [1, .7, .4], 0); }
  }).mesh(MAT.toy, true));
  const e = g.eyes = eyes(.068, .1, boy ? 0x2a7fd6 : 0x18a04a); e.position.set(0, .025, .245); e.addLids(colorMat(SK)); e.lid(0); h.add(e); const m = g.mouth = mouth(.062); m.position.set(0, -.115, .278); m.show('open'); h.add(m); return g;
}
// her place at the side of the picture: a small lift platform on a post, or on a boom that comes in from the edge
export const stand = (post, side = 0) => kit(k => { k.add(geo.cyl(.5, .54, .1, 32), YEL, [0, -.05, 0], null, 1, .1).add(geo.cyl(.43, .43, .03, 32), DARK, [0, .01, 0], null, 1, 0).add(geo.cyl(.55, .5, .1, 32), IRON, [0, -.14, 0]); if (side) k.add(geo.cyl(.09, .09, 5, 14), STEEL, [side * 2.5, -.26, -.05], [0, 0, HP]).add(geo.cyl(.13, .13, 3.6, 14), IRON, [side * 3.1, -.26, -.05], [0, 0, HP]).add(geo.sph(.16), YEL, [0, -.26, -.05]); else k.add(geo.cyl(.11, .11, post, 16), STEEL, [0, -.18 - post / 2, 0]).add(geo.cyl(.16, .16, post * .5, 16), IRON, [0, -.18 - post * .75, 0]).add(geo.cyl(.42, .5, .12, 28), DARK, [0, -.18 - post, 0]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.add(geo.sph(.035), W, [Math.cos(a) * .52, -.05, Math.sin(a) * .52], null, 1, 0); } }).mesh(MAT.toy, true, true);
