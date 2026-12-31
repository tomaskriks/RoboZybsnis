import { THREE, Kit, kit, geo, MAT, colorMat, glowMat, group, gearPts, starPts, U } from '../core/gfx.js';
import { eyes, mouth } from './hero.js'; import { girl, stand, rigWheel } from './parts.js';
import { lerp } from '../core/time.js';

let gt = null; // soft round glow, shared
function glowTex() { if (gt) return gt; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(255,222,90,.8)'); g.addColorStop(.45, 'rgba(255,214,74,.32)'); g.addColorStop(1, 'rgba(255,210,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace; gt.userData = { keep: true }; return gt; }
// Jonė: racing driver. She drives the truck; when it becomes a robot she hops out onto a platform at the side.
// `side` = 0: the platform stands on a tall post; -1 or 1: it hangs on a boom that comes in from that edge of the picture.
export class Jone extends THREE.Group {
  constructor(side = 0, post = 3) {
    super(); this.t = 0; this.talk = 0; this.scan = 0; this.out = 1; const b = this.body = new THREE.Group(); this.add(b); const g = this.g = girl(false); g.scale.setScalar(.95); b.add(g); const p = this.pad = stand(post, side); p.position.y = -.5; b.add(p); this.eyes = g.eyes; this.mouth = g.mouth;
  }
  // close to the camera her shadow would fall as a dark blob on empty ground
  noShadow() { this.dim = true; this.traverse(o => { o.castShadow = false; }); return this; }
  // 0: a post down to the floor, ±1: an arm from the side of the picture
  arm(side) { const o = this.pad, p = this.pad = stand(3, side); this.body.remove(o); o.geometry.dispose(); p.position.y = -.5; p.scale.copy(o.scale); p.castShadow = !this.dim; this.body.add(p); }
  // called every frame by the scene: is she driving, or on her platform?
  seat(h, dt) {
    const to = h.robot > .55 || this.call ? 1 : 0; if (this.first === undefined) { this.first = 1; this.out = to; } this.out = Math.max(0, Math.min(1, this.out + (to ? 1 : -1) * dt / .5)); const o = this.out, e = o * o * (3 - 2 * o);
    this.body.visible = o > .02; if (h.driver) h.driver.visible = o <= .02; this.pad.scale.setScalar(Math.max(.001, Math.min(1, e * 1.6))); this.g.position.set(0, .02, 0); this.g.rotation.x = 0; if (o < 1 && o > .02) { this.updateMatrixWorld(true); FROM.set(0, 2, 0).add(h.position); this.worldToLocal(FROM); this.g.position.lerpVectors(FROM, this.g.position, e); this.g.position.y += Math.sin(o * Math.PI) * 1.1; this.g.rotation.x = (1 - e) * Math.PI * 2; }
  }
  update(dt) { this.t += dt; const t = this.t; this.g.rotation.z = Math.sin(t * 1.6) * .03 + (this.lean || 0); this.g.scale.y = .95 + Math.sin(t * 3) * .01; this.eyes.tick(dt); if (this.talk > 0) { this.talk -= dt; this.mouth.show(Math.sin(t * 20) > 0 ? 'open' : 'smile'); } else if (this.mouth.cur !== 'open') this.mouth.show('open'); }
}
const FROM = new THREE.Vector3();

// Laužytojas: a scrap truck. Hopper full of junk, a tall steel radiator, one wrecking ball, one grabber, mismatched lamps for eyes.
export class Lauzytojas extends THREE.Group {
  constructor() {
    super(); this.t = 0; const HP = Math.PI / 2, G = 0x2a62c9, G2 = 0x1b4596, Y = 0xffc91f, D = 0x2a303c, S = 0xb9c4d6, I = 0x566176, R = 0xc2532a, GL = 0x16304a; const X = 1.12, Z = 1.28;
    this.wheels = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { const w = rigWheel(); w.scale.set(1.12, 1.06, 1.06); w.position.set(x * X, .85, z * Z); if (z > 0) w.rotation.y = -.16; this.add(w); this.wheels.push(w); }
    this.add(kit(k => { for (const z of [-Z, Z]) { k.add(geo.cyl(.12, .12, 1.8, 14), I, [0, .85, z], [0, 0, HP]).add(geo.sph(.27), I, [0, .85, z]); for (const x of [-.55, .55]) for (let i = 0; i < 5; i++) k.add(geo.tor(.14, .04), Y, [x, .98 + i * .1, z], [HP + .14, 0, 0], 1, 0); } }).mesh(MAT.toy, true, true));
    const b = this.body = new THREE.Group(); this.add(b);
    b.add(kit(k => {
      k.add(geo.box(1.1, .26, 3.5, .08), D, [0, 1.42, -.05]).add(geo.box(1.36, .62, 1.5, .2), G, [0, 2.2, .98], [.07, 0, 0]).add(geo.box(1.3, .5, 1.5, .14), G, [0, 1.75, .95]); // frame, bonnet
      k.add(geo.box(1.66, 1.5, 1.0, .18), G, [0, 2.35, -.2], null, 1, .2).add(geo.box(1.5, .2, 1.16, .09), 0x1d212b, [0, 3.14, -.1], [.1, 0, 0]); // tall cab, dented black roof
      for (const x of [-1, 1]) k.add(geo.box(.62, .36, .06, .02), GL, [x * .36, 2.78, .31], [-.08, x * .06, 0], 1, 0).add(geo.box(.1, .4, .06, .02), 0x3f7fd6, [x * .36 - .14, 2.78, .33], [-.08, x * .06, .35], .8, 0).add(geo.box(.05, .42, .5, .02), GL, [x * .835, 2.74, -.18], null, 1, 0).add(geo.box(.62, .56, .72, .2), G, [x * .82, 1.98, 1.36], null, 1, .18); // windows, eye pods
      k.add(geo.box(.5, .4, .07, .03), R, [.84, 2.2, -.1], [0, HP, .1]).add(geo.box(.46, .42, .07, .03), G2, [-.84, 2.12, -.22], [0, HP, -.12]); for (const [x, y, z] of [[.89, 2.36, .08], [.89, 2.05, .1], [.89, 2.34, -.28], [.89, 2.06, -.28]]) k.add(geo.sph(.04, .5), S, [x, y, z]);
      // tall upright radiator: steel shield with deep vertical slots
      const sh = (w, t, q, y) => [[-w * .8, t], [w * .8, t], [w, t - .16], [w * .86, -y], [w * .45, -y - q], [-w * .45, -y - q], [-w * .86, -y], [-w, t - .16]];
      k.add(geo.ext('gzr', sh(.6, .66, .1, .46), .3, .07), S, [0, 2.12, 1.72], [-.05, 0, 0], 1, .15).add(geo.ext('gzr2', sh(.47, .53, .07, .36), .06, .02), I, [0, 2.12, 1.91], [-.05, 0, 0], 1, .1);
      for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .145, h = .8 - Math.abs(i - 2.5) * .05; k.add(geo.box(.085, +h.toFixed(3), .05, .02), 0x141821, [x, 2.13, 1.945], [-.05, 0, 0], 1, 0); }
      // heavy steel jaw
      k.add(geo.box(2.3, .52, .5, .16), S, [0, 1.42, 1.66], null, 1, .22); for (const x of [-1.02, 1.02]) k.add(geo.cyl(.045, .045, .04, 10), D, [x, 1.52, 1.91], [HP, 0, 0], 1, 0);
      // load bed: hopper full of scrap, exhausts, fuel drums
      k.add(geo.cyl(1.0, .66, .7, 4), Y, [0, 2.05, -1.28], [0, Math.PI / 4, 0]).add(geo.cyl(.86, .8, .06, 4), D, [0, 2.38, -1.28], [0, Math.PI / 4, 0], 1, 0).add(geo.tor(.28, .1), 0x23272f, [.2, 2.45, -1.2], [HP - .5, .2, 0]).add(geo.box(.4, .3, .3, .05), R, [-.3, 2.5, -1.4], [.3, .5, .4]).add(geo.cyl(.06, .06, .7, 8), S, [-.05, 2.6, -1.1], [.3, 0, .7]);
      for (const x of [-.78, .78]) k.add(geo.cyl(.1, .1, 1.5, 14), S, [x, 2.95, -.82]).add(geo.cyl(.14, .14, .6, 14), I, [x, 2.6, -.82]).add(geo.cyl(.1, .1, .3, 14), S, [x, 3.72, -.9], [-.6, 0, 0]);
      for (const x of [-1, 1]) k.add(geo.cyl(.2, .2, .62, 18), I, [x * .82, 1.5, 0], [HP, 0, 0]).add(geo.tor(.2, .03), Y, [x * .82, 1.5, .2], null, 1, 0);
    }).mesh(MAT.toy, true, true));
    b.add(kit(k => { for (const [x, r] of [[-.82, .3], [.82, .25]]) k.add(geo.tor(r, .04), S, [x, 2.02, 1.7], null, 1, .1); }).mesh(MAT.toy));
    this.eyeA = eyes(.27, 0, 0xd9740b); this.eyeB = eyes(.21, 0, 0xd9740b); const lm = colorMat(G2); [[this.eyeA, -.82], [this.eyeB, .82]].forEach(([e, x]) => { e.children[1].visible = false; e.position.set(x, 2.02, 1.62); e.addLids(lm); e.base = .3; e.lid(.3); b.add(e); });
    const m = this.mouth = mouth(.19, 0x3a1420), arc = (w, t, d) => { const o = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; o.push([u * w, -t * (1 - u * u) + u * .05]); } for (let i = 14; i >= 0; i--) { const u = i / 7 - 1; o.push([u * w * .985, -d * (1 - u * u) + u * .05 - .01]); } return o; };
    const old = m.children[0], grin = kit(k => k.add(geo.ext('gz_o', arc(.44, .05, .2), .03, .025), 0x3a1420, [0, .07, 0], null, 1, 0).add(geo.ext('gz_t', arc(.4, .06, .175), .05, .01), 0xfff6d8, [0, .07, .02], null, 1, 0).add(geo.box(.02, .1, .02, .004), 0x3a1420, [.12, -.02, .05], null, 1, 0).add(geo.box(.02, .1, .02, .004), 0x3a1420, [-.1, -.03, .05], null, 1, 0)).mesh(MAT.toy, false); m.add(grin); const show = m.show; m.show = n => { show(n); old.visible = false; grin.visible = n === 'smile'; }; m.show('smile'); m.position.set(.12, 1.45, 1.93); b.add(m);
    // crane arms: wrecking ball and claw. Same joints as before, so throwing, dancing and the high five keep working
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 1.14, 2.5, -.15); b.add(a); a.add(kit(k => {
      k.add(geo.cyl(.27, .27, .34, 16), Y, [0, 0, 0], [0, 0, HP]).add(geo.cyl(.13, .13, .8, 12), S, [s * .1, -.46, 0], [0, 0, s * .15]).add(geo.box(.34, .42, .38, .08), G, [s * .14, -.6, 0], [0, 0, s * .15]).add(geo.cyl(.045, .045, .6, 8), Y, [s * .3, -.4, -.05], [0, 0, s * .15]);
      if (s < 0) { k.add(geo.sph(.36), I, [s * .2, -1.12, .04], null, [1, .95, 1]).add(geo.tor(.36, .05), Y, [s * .2, -1.12, .04], [HP, 0, 0]); for (const [x, y, z] of [[.36, 0, 0], [-.36, 0, 0], [0, 0, .36], [0, -.34, 0]]) k.add(geo.sph(.07, .6), S, [s * .2 + x, -1.12 + y, .04 + z]); }
      else { k.add(geo.cyl(.2, .24, .16, 14), D, [s * .2, -.92, 0]); for (let i = 0; i < 3; i++) { const q = i * 2.094 + .5; k.add(geo.box(.14, .36, .1, .04), Y, [s * .2 + Math.sin(q) * .22, -1.12, Math.cos(q) * .22], [-Math.cos(q) * .35, 0, Math.sin(q) * .35]).add(geo.box(.12, .24, .09, .04), S, [s * .2 + Math.sin(q) * .19, -1.35, Math.cos(q) * .19], [Math.cos(q) * .5, 0, -Math.sin(q) * .5]); } }
    }).mesh(MAT.toy)); return a; });
    this.mood = 'smile'; this.throwK = this.five = 0; this.talk = 0; this.sad = 0; this.dance = 0;
  }
  // wheels turn by as much as he really moves
  roll(dt) { const p = this.position, l = this.last ||= p.clone(), dx = p.x - l.x, dz = p.z - l.z, a = this.rotation.y, f = dx * Math.sin(a) + dz * Math.cos(a), d = Math.abs(f) > .001 ? f : Math.hypot(dx, dz); if (Math.abs(d) < 1.5) this.wheels.forEach(w => { w.rotation.order = 'YXZ'; w.rotation.x += d / (.85 * this.scale.x); }); l.copy(p); }
  update(dt) {
    this.t += dt; const t = this.t, d = this.dance; if (dt > 0) { this.roll(dt); }
    this.body.position.y = Math.sin(t * 9) * .012 + Math.abs(Math.sin(t * 6)) * .3 * d; this.body.rotation.z = Math.sin(t * 1.4) * .015 + Math.sin(t * 6) * .1 * d;
    const rest = -2.35 * (1 - d) * (1 - this.sad * .75); this.arms[0].rotation.x = (rest + Math.sin(t * 1.8) * .1) * (1 - this.five) - d * 2.6; this.arms[1].rotation.x = rest - Math.sin(t * 1.8) * .1 - this.throwK * 1.6 - d * 2.6; this.arms[0].rotation.z = -.3 - d * .3 - this.five * 2.35; this.arms[1].rotation.z = .3 + d * .3;
    this.body.rotation.x = this.sad * .05; for (const e of [this.eyeA, this.eyeB]) { e.base = .3 * (1 - d) + this.sad * .06; e.brow = this.sad * (e === this.eyeA ? .42 : -.42) - (1 - this.sad) * (e === this.eyeA ? .16 : -.16); e.look(this.sad * -.35, this.sad * .5); e.tick(dt); }
    let m = this.sad > .5 ? 'worry' : this.mood; if (this.talk > 0) { this.talk -= dt; m = Math.sin(t * 16) > 0 ? (this.sad > .5 ? 'worry' : 'open') : 'o'; } if (this.mouth.cur !== m) this.mouth.show(m);
  }
}

// One builder for all small animals keeps the cast in one family.
const SPEC = {
  kurmis: { c: 0xb0714a, belly: 0xf3d3ab, nose: 0xff8fa3, snout: .2, ears: 'dot', extra: k => { k.add(geo.dome(.43), 0xffc22e, [0, .84, -.05], [-.17, 0, 0], [1, .85, 1]).add(geo.cyl(.51, .51, .06, 24), 0xf0a52a, [0, .85, -.03], [-.17, 0, 0]).add(geo.cyl(.12, .14, .14), 0x8a5a3c, [0, 1.03, .34], [Math.PI / 2 - .3, 0, 0]).add(geo.sph(.1, .8), 0xfff6c2, [0, 1.04, .4], null, 1, 0); }, eye: .1, hands: 0xff8fa3 },
  peliukas: { c: 0xb9c3d9, belly: 0xf3f5fb, nose: 0xff6f8d, snout: .14, ears: 'big', earIn: 0xffb3c4, eye: .12, extra: k => { k.add(geo.cyl(.05, .05, .3, 10), 0xf0a52a, [0, .1, -.55], [Math.PI / 2, 0, 0]).add(geo.tor(.12, .04), 0xf0a52a, [-.12, .1, -.75], [0, Math.PI / 2, 0]).add(geo.tor(.12, .04), 0xf0a52a, [.12, .1, -.75], [0, Math.PI / 2, 0]).add(geo.tor(.12, .035), 0xf0a52a, [0, .1, -.76], [0, Math.PI / 2, 0]); } },
  anciukas: { c: 0xffd84a, belly: 0xffeb94, beak: 0xff8a2b, eye: .11, tuft: 0xffc21f, wings: 0xffc93a },
  peledziukas: { c: 0x9a6b4b, belly: 0xf5dcb8, beak: 0xffa52e, beakS: .6, eye: .19, disk: 0xf5dcb8, ears: 'tuft', wings: 0x7c5238 },
  eziukas: { c: 0xf0c79a, belly: 0xffe7cb, nose: 0x3a2433, snout: .16, eye: .11, ears: 'dot', spikes: 0x7a5236, helmet: true },
  ruoniukas: { c: 0x8fa9d6, belly: 0xffffff, nose: 0x2b2f4c, snout: .13, muzzle: 0xffffff, eye: .15, flippers: 0x7690c2, scarf: 0xff5d6c },
  karve: { c: 0xffffff, belly: 0xffffff, nose: null, eye: .11, ears: 'cow', extra: k => { for (const [x, y, z, q] of [[-.3, .75, .28, .2], [.34, .4, .28, .22], [.2, .85, -.3, .24], [-.35, .4, -.2, .25]]) k.add(geo.sph(q, .7), 0x2f3546, [x, y, z], null, [1, 1, .8], .1); k.add(geo.sph(.24), 0xffa9b4, [0, .46, .4], null, [1.3, .8, .75], .1); for (const q of [-1, 1]) k.add(geo.sph(.035, .5), 0xc05a70, [q * .11, .5, .575], null, 1, 0).add(geo.cone(.07, .22, 8), 0xffe9b8, [q * .2, 1.12, 0], [0, 0, -q * .4]); }, mouthY: .38, mouthZ: .6 },
  vista: { c: 0xffffff, belly: 0xfff1d6, beak: 0xffa52e, beakS: .7, eye: .1, wings: 0xf0e2c6, extra: k => { for (let i = 0; i < 3; i++) k.add(geo.sph(.1, .6), 0xe5261d, [0, 1.06 - Math.abs(i - 1) * .04, .14 - i * .12], null, [.6, 1, 1], .1); k.add(geo.sph(.07, .6), 0xe5261d, [0, .42, .52], null, [.7, 1.3, .6], .1).add(geo.sph(.22, .6), 0xffffff, [0, .68, -.5], [.6, 0, 0], [.6, 1.3, .7]); } },
  katinas: { c: 0xff9a3c, belly: 0xffe9cf, nose: 0xff6f8d, snout: .05, ears: 'tuft', eye: .13, extra: k => { for (let i = 0; i < 3; i++) k.add(geo.tor(.5, .035, 1.6), 0xe0701a, [0, .56 + i * .16, -.03], [Math.PI / 2, 0, -Math.PI / 2 - .8], [1 - i * .12, 1 - i * .12, 1], 0); k.add(geo.cap(.07, .4), 0xff9a3c, [.2, .3, -.55], [-.5, 0, -.3]); } },
  meskinas: { c: 0x9a6238, belly: 0xe2b98a, nose: 0x33201a, snout: .09, muzzle: 0xe2b98a, ears: 'dot', eye: .1, extra: k => { k.add(geo.cone(.34, .7, 14), 0x1f6fe8, [.06, 1.2, -.05], [-.2, 0, -.35]).add(geo.tor(.33, .07), 0xffffff, [0, .95, -.02], [Math.PI / 2 - .15, 0, 0], 1, 0).add(geo.sph(.1, .7), 0xffffff, [.27, 1.5, -.12], null, 1, 0); } },
  suns: { c: 0x8a5230, belly: 0x9c6238, eye: .12, bare: true, extra: k => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; k.add(geo.sph(.24, .6), i % 2 ? 0xffcb1f : 0xffb51a, [Math.cos(a) * .66, .52 + Math.sin(a) * .66, 0], [0, 0, a], [1.5, .75, .4], .1); } } },
  boksto: { c: 0xffffff, belly: 0xffffff, eye: .19, bare: true, flat: true, extra: k => { for (const q of [-1, 1]) k.add(geo.sph(.1, .6), 0xff9ab0, [q * .42, .46, .5], null, [1.3, .8, .3], 0); } },
  svirplys: { c: 0x7cc84a, belly: 0xc9ee9b, eye: .14, ant: 0x4b8a2c, bow: 0xe63946, nose: null },
};
export class Critter extends THREE.Group {
  constructor(name) {
    super(); this.t = Math.random() * 6; const s = SPEC[name], b = this.body = new THREE.Group(); this.add(b);
    b.add(kit(k => {
      if (!s.flat) k.add(geo.sph(.5), s.c, [0, .5, 0], null, [1, 1.05, .95], .25).add(geo.patch(.507, .82, .42), s.belly, [0, .5, 0], null, [1, 1.05, .95], .1);
      if (s.ears === 'big') for (const q of [-1, 1]) k.add(geo.sph(.24), s.c, [q * .4, 1.02, -.05], null, [1, 1, .35]).add(geo.sph(.17), s.earIn, [q * .4, 1.02, .02], null, [1, 1, .3], 0);
      if (s.ears === 'dot') for (const q of [-1, 1]) k.add(geo.sph(.12, .7), s.c, [q * .36, .9, 0]);
      if (s.ears === 'tuft') for (const q of [-1, 1]) k.add(geo.cone(.12, .32, 10), s.c, [q * .3, 1.05, .05], [0, 0, -q * .4]);
      if (s.ears === 'cow') for (const q of [-1, 1]) k.add(geo.sph(.14, .7), 0x2f3546, [q * .46, .92, 0], [0, 0, q * -.3], [1.4, .7, .4]);
      if (s.disk) for (const q of [-1, 1]) k.add(geo.sph(.25), s.disk, [q * .19, .7, .3], null, [1, 1, .45], .08);
      if (s.muzzle) for (const q of [-1, 1]) k.add(geo.sph(.13, .7), s.muzzle, [q * .09, .5, .47], null, 1, .05);
      if (s.nose) k.add(geo.sph(.13, .7), s.c, [0, .56, .43], null, [1, .85, 1 + s.snout * 3], .1).add(geo.sph(.075, .7), s.nose, [0, .6, .5 + s.snout], null, 1, .1);
      if (s.beak) k.add(geo.sph(.15, .8), s.beak, [0, .56, .5], null, [(s.beakS || 1.25), .5 * (s.beakS ? 1.6 : 1), 1], .2);
      if (s.tuft) k.add(geo.cone(.06, .25, 8), s.tuft, [0, 1.1, 0], [-.3, 0, .2]).add(geo.cone(.05, .2, 8), s.tuft, [.07, 1.08, -.03], [-.3, 0, -.4]);
      if (s.spikes) for (let i = 0; i < 34; i++) { const y = 1 - i / 34 * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .35 && y < .85) continue; const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()), e = new THREE.Euler().setFromQuaternion(q); k.add(geo.cone(.09, .26, 7), s.spikes, [x * .53, .52 + y * .55, z * .52 - .03], [e.x, e.y, e.z], 1, .3); }
      if (s.scarf) k.add(geo.tor(.38, .09), s.scarf, [0, .3, .06], [Math.PI / 2, 0, 0]).add(geo.box(.15, .3, .07, .03), s.scarf, [.22, .14, .45], [-.2, 0, .2]);
      if (s.ant) for (const q of [-1, 1]) k.add(geo.cyl(.018, .024, .5, 6), s.ant, [q * .2, 1.2, 0], [.1, 0, -q * .35]).add(geo.sph(.06, .6), s.ant, [q * .28, 1.44, .02]);
      if (s.bow) for (const q of [-1, 1]) k.add(geo.cone(.1, .18, 10), s.bow, [q * .1, .28, .5], [0, 0, q * Math.PI / 2]);
      s.extra && s.extra(k);
      if (s.bare) return; if (!s.flippers) for (const q of [-1, 1]) k.add(geo.sph(.14, .7), s.beak || s.hands || s.c, [q * .22, .05, .16], null, [1, .5, 1.4], .1);
      else k.add(geo.sph(.2, .8), s.flippers, [-.14, .1, -.55], [0, .5, 0], [.7, .3, 1.3]).add(geo.sph(.2, .8), s.flippers, [.14, .1, -.55], [0, -.5, 0], [.7, .3, 1.3]);
    }).mesh(MAT.toy));
    this.eyes = eyes(s.eye, .18, 0x33244f, 0xffffff, true); this.eyes.position.set(0, .72, .37); this.eyes.addLids(colorMat(s.c)); b.add(this.eyes);
    this.mouth = mouth(.08); this.mouth.position.set(0, s.mouthY || .43, s.mouthZ || .53); if (!s.beak) b.add(this.mouth);
    this.hands = (s.bare ? [] : [-1, 1]).map(q => { const p = new THREE.Group(); p.position.set(q * .46, .58, .05); p.add(kit(k => k.add(geo.sph(.15, .8), s.wings || s.flippers || s.hands || s.c, [q * .06, -.15, .03], [0, 0, q * .3], [.55, 1.25, .9], .15)).mesh(MAT.toy, false)); b.add(p); return p; });
    if (s.helmet) { const g = new THREE.Mesh(geo.sph(.78), MAT.glass.clone()); g.material.color.set(0xbfe8ff); g.material.vertexColors = false; g.material.opacity = .22; g.position.y = .66; b.add(g); b.add(kit(k => k.add(geo.tor(.5, .09), 0xffffff, [0, .1, 0], [Math.PI / 2, 0, 0])).mesh(MAT.toy)); }
    this.happy = 0; this.talk = 0; this.asleep = 0;
  }
  update(dt) {
    this.t += dt; const t = this.t, h = this.happy; this.eyes.base = this.asleep; this.body.position.y = Math.abs(Math.sin(t * 5)) * .32 * h; const q = 1 + Math.sin(t * 3) * .025 + Math.sin(t * 10) * .05 * h; this.body.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
    this.body.rotation.z = Math.sin(t * 1.5) * .05; this.hands.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * (.1 + h * (1.9 + Math.sin(t * 14) * .4) + Math.max(0, Math.sin(t * 1.1 + i)) * .3); });
    this.eyes.tick(dt); const m = this.face || (this.asleep > .5 ? (Math.sin(t * 3) > 0 ? 'o' : 'smile') : h > .5 ? 'open' : 'smile'); if (this.mouth.cur !== m) this.mouth.show(m);
  }
}

// Agurkėlis: a proud little cucumber, self-appointed expert and test pilot. His hard hat never stays where it should.
export class Agurkelis extends THREE.Group {
  constructor() {
    super(); this.t = Math.random() * 6; const HP = Math.PI / 2, G = 0x4fae3a, G2 = 0x2f8a2b, L = 0x9fd86a, Y = 0xffc91f, b = this.body = new THREE.Group(); this.add(b); b.position.y = .3;
    const bend = k => { for (let i = 0; i < 7; i++) { const y = i / 6; k.add(geo.sph(.34), G, [Math.sin(y * 2.4) * .1 - .05, .32 + y * .72, 0], null, [1 - Math.pow(Math.abs(y - .45), 2) * .5, 1, 1 - Math.pow(Math.abs(y - .45), 2) * .5], .06); } };
    b.add(kit(k => { bend(k); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = i / 25; if (Math.cos(a - HP) > .55 && y > .35) continue; const x0 = Math.sin(y * 2.4) * .1 - .05; k.add(geo.sph(.05, .5), i % 3 ? G2 : L, [x0 + Math.cos(a) * .335, .3 + y * .75, Math.sin(a) * .335], null, 1, 0); } for (const a of [-.9, .9, 2.4, -2.4]) k.add(geo.cap(.03, .5), L, [Math.sin(a) * .335 + .02, .62, Math.cos(a) * .335], [0, 0, -.06], [1, 1, .5], 0); }).mesh(MAT.toy));
    this.eyes = eyes(.125, .13, 0x7a3fc0); this.eyes.position.set(.05, .86, .27); this.eyes.addLids(colorMat(G)); b.add(this.eyes); this.mouth = mouth(.1, 0x4a1420); this.mouth.position.set(.05, .6, .35); b.add(this.mouth);
    const h = this.hat = new THREE.Group(); h.position.set(.03, 1.13, 0); b.add(h); h.add(kit(k => { k.add(geo.dome(.36), Y, [0, 0, 0], null, [1, .85, 1], .15).add(geo.cyl(.44, .46, .06, 24), 0xf0a81c, [0, .01, .04], null, [1, 1, 1.1], .1).add(geo.box(.1, .07, .62, .03), 0xf0a81c, [0, .29, 0], null, 1, 0).add(geo.cyl(.02, .03, .16, 6), G2, [0, .38, 0]); for (const q of [-1, 1]) k.add(geo.sph(.16, .7), 0x5fd04a, [q * .16, .47, 0], [0, 0, q * .5], [1.2, .3, .65], .15); }).mesh(MAT.toy));
    this.arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .32 + .03, .62, .02); a.add(kit(k => k.add(geo.cyl(.045, .04, .34, 8), G2, [0, -.17, 0]).add(geo.sph(.1, .8), 0xffffff, [0, -.38, 0], null, [1, 1.1, 1], .1)).mesh(MAT.toy, false)); b.add(a); return a; });
    this.boots = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * .17, .16, 0); f.add(kit(k => k.add(geo.cyl(.14, .15, .24, 14), 0xe5261d, [0, .04, 0]).add(geo.tor(.14, .035), 0xffffff, [0, .16, 0], [HP, 0, 0], 1, 0).add(geo.sph(.17, .8), 0xe5261d, [0, -.06, .1], null, [1, .7, 1.5]).add(geo.box(.3, .06, .5, .03), 0x262c38, [0, -.14, .08], null, 1, 0)).mesh(MAT.toy)); this.add(f); return f; });
    this.mood = 'smile'; this.speed = 0; this.panic = 0; this.slip = 0; this.proud = 0; this.happy = 0; this.point = null; this.wob = 1; this.sq = 1; this.phase = 0; this.scarf = null;
  }
  update(dt) {
    this.t += dt; const t = this.t, w = Math.min(1, Math.abs(this.speed) / 2), p = this.panic, h = this.happy; this.phase += dt * (6 + Math.abs(this.speed) * 3) * Math.max(w, p); const ph = this.phase;
    this.boots.forEach((f, i) => { const s = i ? 1 : -1; f.position.z = Math.sin(ph) * s * .22 * Math.max(w, p); f.position.y = .16 + Math.max(0, Math.cos(ph) * s) * .16 * Math.max(w, p) + Math.abs(Math.sin(t * 6)) * .18 * h; });
    const q = this.sq * (1 + Math.sin(t * 3.4) * .02); this.body.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); this.body.position.y = .3 + Math.abs(Math.sin(ph)) * .07 * w + Math.abs(Math.sin(t * 6)) * .24 * h; this.body.rotation.z = Math.sin(t * 2.1) * .07 * this.wob + Math.sin(ph) * .12 * w + Math.sin(t * 6) * .14 * h; this.body.rotation.x = w * .14 - this.proud * .13;
    this.arms.forEach((a, i) => { const s = i ? 1 : -1; let x = Math.sin(ph) * s * .8 * w, z = s * (.35 + Math.sin(t * 2.6 + i) * .08); if (this.proud) z = s * (.35 + .55 * this.proud); if (p) { z = s * (.35 + 2.35 * p); x += Math.sin(t * 30 + i * 2) * .25 * p; } if (h) z = s * (.35 + (2.1 + Math.sin(t * 14) * .3) * h); if (this.point && (this.point > 0) === (i === 1)) { z = s * 1.55; x = Math.sin(t * 7) * .12; } a.rotation.set(x, 0, z); });
    const sl = this.slip; this.hat.position.set(.03, 1.13 - .3 * sl, .06 * sl); this.hat.rotation.set(.22 * sl + Math.sin(t * 4) * .02 - .1 * p, 0, -.1 + Math.sin(t * 2.1 + .6) * .06 + Math.sin(ph) * .08 * w);
    this.eyes.brow = p ? .4 : this.proud ? -.12 : 0; this.eyes.base = this.proud * .22; this.eyes.look(this.point ? Math.sign(this.point) * .9 : Math.sin(t * .8) * .35, this.point ? 0 : Math.sin(t * .6) * .2); this.eyes.tick(dt); this.eyes.visible = sl < .5; let m = this.mood; if (this.talk > 0) { this.talk -= dt; m = Math.sin(t * 22) > 0 ? 'open' : 'o'; } else if (p > .5) m = 'worry'; else if (h > .5) m = 'open'; if (this.mouth.cur !== m) this.mouth.show(m);
  }
  calm() { this.panic = this.slip = this.proud = this.happy = this.speed = 0; this.point = null; this.sq = 1; this.mood = 'smile'; this.rotation.set(0, this.rotation.y, 0); this.scale.setScalar(this.size || 1); this.visible = true; }
}
