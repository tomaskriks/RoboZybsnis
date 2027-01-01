import { THREE, Kit, kit, geo, MAT, colorMat, glowMat, group, gearPts } from '../core/gfx.js';
import { lerp, ease, damp, clamp } from '../core/time.js'; import { rigWheel, truckBody, carFace } from './parts.js'; import { save } from '../core/save.js'; import { LITE } from '../core/look.js'; import { PLACES } from '../seek/places.js'; import { svgOf } from '../seek/items.js';

export const PAINTS = [
  { c: '#ff6a00', n: 0 }, { c: '#e5261d', n: 0 }, { c: '#1f6fe8', n: 40 }, { c: '#ffc21a', n: 90 }, { c: '#36a83a', n: 150 }, { c: '#2d3646', n: 220 }, { c: '#10b3ac', n: 300 }, { c: '#f4f6fb', n: 400 },
  { c: '#8b46e0', n: 500 }, { c: '#8fd420', n: 625 }, { c: '#3fb4f5', n: 750 }, { c: '#c98a1b', n: 900 },
];
const DARK = 0x262c38, STEEL = 0xc9d3e2, IRON = 0x566176, YEL = 0xffc91f, WHITE = 0xffffff, GLASS = 0x14315f;

const CHEV = [[-.11, .15], [.03, .15], [.14, 0], [.03, -.15], [-.11, -.15], [0, 0]]; // the ">>" of a program, used as the racing decal
const lashMat = colorMat(0x2a1c1c);
export function eyes(r = .24, gap = .27, iris = 0x3a2a7a, white = 0xffffff, lite = false) {
  const g = new THREE.Group(); g.lids = []; g.pup = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.x = s * gap;
    e.add(kit(k => k.add(geo.sph(r), white, [0, 0, 0], null, [1, 1.08, .9], .1)).mesh(MAT.toy, false));
    const base = k => k.add(geo.patch(r * 1.03, .72), iris, [0, 0, 0], null, [1, 1.08, .9], 0).add(geo.patch(r * 1.045, .48), 0x120d2b, [0, 0, 0], null, [1, 1.08, .9], 0), shine = k => k.add(geo.sph(r * .17, .8), 0xffffff, [-r * .17, r * .24, r * .87], null, [1, 1, .6], 0).add(geo.sph(r * .085, .8), 0xffffff, [r * .18, -r * .18, r * .9], null, [1, 1, .6], 0);
    const p = new THREE.Group(); if (lite) p.add(kit(k => { base(k); shine(k); }).mesh(MAT.toy, false)); else p.add(kit(base).mesh(MAT.toy, false), kit(shine).mesh(MAT.glow, false)); // lite: one draw call, for crowds
    e.add(p); g.pup.push(p); g.add(e);
    const lid = new THREE.Group(); lid.userData.r = r; e.add(lid); g.lids.push(lid);
  }
  g.addLids = (mat, lash = true) => { g.lids.forEach(l => { const m = new THREE.Mesh(geo.dome(r * 1.1), mat); m.castShadow = false; l.add(m); if (!lash) return; const e = new THREE.Mesh(geo.tor(r * 1.1, r * .07, Math.PI), lashMat); e.rotation.x = Math.PI / 2; e.castShadow = false; l.add(e); }); g.lid(0); };
  g.lid = v => g.lids.forEach((l, i) => { l.rotation.x = lerp(-1.55, .75, v) ; l.rotation.z = (g.brow || 0) * (i ? -1 : 1); });
  g.look = (x, y) => g.pup.forEach(p => { p.rotation.y = x * .32; p.rotation.x = -y * .28; });
  g.blinkT = 2 + Math.random() * 2; g.base = 0;
  g.tick = dt => { g.blinkT -= dt; const b = g.blinkT < .16 ? 1 - Math.abs(g.blinkT - .08) / .08 : 0; if (g.blinkT < 0) g.blinkT = 1.6 + Math.random() * 3; g.lid(Math.max(b, g.base)); };
  return g;
}
// Mouths are simple swap-in shapes: smile / open / o / worry
export function mouth(w = .3, dark = 0x5a1f3d) {
  const g = new THREE.Group();
  const smile = kit(k => k.add(geo.tor(w * .8, w * .14, Math.PI * .8), dark, [0, w * .35, 0], [0, 0, Math.PI * 1.1], 1, 0)).mesh(MAT.toy, false);
  const half = Array.from({ length: 16 }, (_, i) => { const a = Math.PI + i / 15 * Math.PI; return [Math.cos(a) * w, Math.sin(a) * w * 1.05]; });
  const open = kit(k => k.add(geo.ext('mo' + w, half, .04, .03), dark, [0, w * .25, 0], null, 1, 0).add(geo.sph(w * .5), 0xff6f7d, [0, -w * .42, .03], null, [1, .55, .35], 0).add(geo.box(w * 1.5, w * .22, .07, .03), 0xffffff, [0, w * .16, .025], null, 1, 0)).mesh(MAT.toy, false);
  const o = kit(k => k.add(geo.sph(w * .42), dark, [0, 0, 0], null, [1, 1.2, .3], 0)).mesh(MAT.toy, false);
  const worry = kit(k => k.add(geo.tor(w * .55, w * .13, Math.PI * .7), dark, [0, -w * .35, 0], [0, 0, Math.PI * .15], 1, 0)).mesh(MAT.toy, false);
  const set = { smile, open, o, worry }; Object.values(set).forEach(m => g.add(m));
  g.show = n => { g.cur = n; for (const q in set) set[q].visible = q === n; }; g.show('smile'); return g;
}

// Žybsnis: an off-road rescue rig with a tool socket on his back; his headlights are his eyes. `robot` 0 = truck, 1 = mech.
// Truck-only and mech-only parts swap during the spin; face, cab, exhausts and wheels travel between the two.
// Sunlight washes the bright paints out, so the 3D paint is mixed deeper than its swatch.
const body = c => ({ '#ff6a00': '#e26200', '#ffc21a': '#ffbe00' })[c] || c;
const DISC = new THREE.CircleGeometry(.36, 32), decals = new Map(), decal = P => { if (!decals.has(P.id)) decals.set(P.id, new Promise((ok, no) => { const i = new Image(); i.onerror = no; i.onload = () => { const c = document.createElement('canvas'), n = c.width = c.height = 256, g = c.getContext('2d'); g.fillStyle = '#ffc22e'; g.fillRect(0, 0, n, n); g.fillStyle = '#fff'; g.beginPath(); g.arc(n / 2, n / 2, n * .445, 0, 7); g.fill(); const k = n * .66 / Math.max(i.width, i.height); g.drawImage(i, (n - i.width * k) / 2, (n - i.height * k) / 2, i.width * k, i.height * k); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(LITE ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, roughness: .5, envMapIntensity: .3 })); // the faster look has no lamps for standard materials
 }; i.src = 'data:image/svg+xml,' + encodeURIComponent(svgOf(...P.sticker, 4)); })); return decals.get(P.id); };
export class Hero extends THREE.Group {
  constructor(color = PAINTS[0].c) {
    super(); this.t = 0; this.robot = 0; this.speed = 0; this.steer = 0; this.phase = 0; this.mood = 'smile'; this.flame = 0; this.lookAtCam = 0; this.still = 0; this.pose = 0;
    this.paint = colorMat(body(color), { vertexColors: true, roughness: .34, envMapIntensity: .28 }, .3); this.lidMat = colorMat(body(color), { roughness: .34, envMapIntensity: .28 }, .3); this.lidMat.color = this.paint.color; // one colour object, two materials
    const hip = this.hip = new THREE.Group(); this.add(hip); const HP = Math.PI / 2;
    const both = (paint, rest, cast = true) => { const g = new THREE.Group(); g.add(kit(paint).mesh(this.paint, cast), kit(rest).mesh(MAT.toy, cast)); return g; };

    // --- truck body
    const tr = this.truck = new THREE.Group(), tb = truckBody(this.paint); tb.scale.setScalar(.88); tb.position.y = -1.144; tr.add(tb); this.body3 = tb; hip.add(tr); this.driver = tb.driver;

    // --- mech torso: broad chest, narrow waist, helmet shell behind the face
    const mc = this.mech = both(k => {
      k.add(geo.ext('chest', [[-.76, .3], [-.66, .56], [.66, .56], [.76, .3], [.36, -.26], [-.36, -.26]], .5, .07), WHITE, [0, .02, 0], null, 1, .25);
      for (const x of [-1, 1]) k.add(geo.box(.62, .4, .2, .08), WHITE, [x * .335, .34, .27], [-.1, x * .16, x * .1], 1, .15).add(geo.box(.2, .34, .5, .06), WHITE, [x * .4, -.1, 0], [0, 0, x * -.5], 1, .2); // chest plates, flanks
      k.add(geo.box(.66, .52, .5, .12), WHITE, [0, 1.02, -.02], null, 1, .1).add(geo.box(.6, .24, .46, .08), WHITE, [0, -.52, 0], null, 1, .2);
      for (const x of [-1, 1]) k.add(geo.box(.3, .12, .5, .05), WHITE, [x * .5, .68, 0], [0, 0, -x * .28]);
    }, k => {
      k.add(geo.cyl(.24, .28, .34, 18), IRON, [0, -.3, 0]).add(geo.cyl(.18, .22, .2, 16), IRON, [0, .7, 0]).add(geo.cyl(.12, .12, 1.8, 14), IRON, [0, .42, 0], [0, 0, HP]).add(geo.cyl(.13, .13, .9, 14), IRON, [0, -.52, 0], [0, 0, HP]);
      for (let i = 0; i < 3; i++) k.add(geo.cyl(.29, .29, .035, 18), DARK, [0, -.4 + i * .1, 0], null, 1, 0);
      k.add(geo.cyl(.25, .25, .1, 6), DARK, [0, .3, .37], [HP, HP / 3, 0], 1, .1).add(geo.tor(.24, .035), STEEL, [0, .3, .41], null, 1, 0); for (let i = 0; i < 2; i++) k.add(geo.ext('chev', CHEV, .02, .008), YEL, [-.085 + i * .15, .3, .43], null, [.8, .8, 1], 0); // the "forward" sign on his chest
      for (const x of [-1, 1]) for (let i = 0; i < 3; i++) k.add(geo.box(.2, .035, .04, .01), DARK, [x * .2, -.04 - i * .07, .31], null, 1, 0);
    }); hip.add(mc);

    // --- cab: windscreen, roof lights; becomes the helmet
    const cab = this.cab = both(k => k.add(geo.ext('cab', [[-.5, -.24], [.5, -.24], [.32, .24], [-.42, .24]], .86, .06), WHITE, [0, 0, 0], [0, -HP, 0], 1, .15), k => {
      k.add(geo.box(.76, .34, .05, .02), GLASS, [0, -.01, .47], [-.36, 0, 0], 1, 0).add(geo.box(.1, .36, .06, .02), 0x3f7fd6, [-.22, 0, .475], [-.36, 0, .3], 1, 0);
      for (const x of [-1, 1]) k.add(geo.box(.05, .28, .5, .02), GLASS, [x * .5, 0, -.04], null, 1, 0);
      k.add(geo.box(.86, .07, .13, .03), DARK, [0, .33, .1]); for (const x of [-.15, .15]) k.add(geo.box(.13, .03, .66, .01), WHITE, [x, .305, -.05], null, 1, 0);
    }); hip.add(cab);
    this.lamps = kit(k => { for (let i = 0; i < 2; i++) k.add(geo.cyl(.14, .14, .1, 20), 0xfff0a0, [(i - .5) * .5, .46, .14], [HP, 0, 0], 1, 0); }).mesh(MAT.glow, false); cab.add(this.lamps);
    cab.add(kit(k => { for (let i = 0; i < 2; i++) k.add(geo.cyl(.17, .13, .14, 20), DARK, [(i - .5) * .5, .46, .1], [HP, 0, 0]).add(geo.tor(.16, .03), YEL, [(i - .5) * .5, .46, .18], null, 1, 0); }).mesh(MAT.toy, false));

    // --- face: round eyes in the corners of the front, wide grille, big smile in the bumper
    const f = this.face = new THREE.Group(); hip.add(f); const cf = carFace(this.paint, this.lidMat); cf.scale.setScalar(.82); cf.position.set(0, .06, .04); f.add(cf); this.eyes = cf.eyes; this.mouth = cf.mouth;

    // --- exhaust stacks
    this.stacks = [-1, 1].map(x => { const g = kit(k => { k.add(geo.cyl(.075, .075, .62, 12), STEEL, [0, .1, 0]).add(geo.cyl(.1, .1, .3, 12), IRON, [0, .02, 0]).add(geo.cyl(.075, .075, .2, 12), STEEL, [0, .46, -.05], [-.6, 0, 0]).add(geo.cyl(.055, .055, .03, 10), 0x14171f, [0, .545, -.108], [-.6, 0, 0], 1, 0); for (let i = 0; i < 3; i++) k.add(geo.cyl(.106, .106, .025, 12), DARK, [0, -.07 + i * .09, 0], null, 1, 0); }).mesh(MAT.metal); hip.add(g); g.sx = x; return g; });

    // --- back socket: empty most of the time, workshops snap a tool on (see gadgets.js)
    const bk = this.back = new THREE.Group(); hip.add(bk); bk.add(kit(k => { k.add(geo.cyl(.17, .2, .1, 16), DARK, [0, 0, 0], [HP, 0, 0]).add(geo.tor(.17, .035), YEL, [0, 0, -.05], null, 1, 0).add(geo.cyl(.07, .07, .12, 6), STEEL, [0, 0, -.03], [HP, 0, 0], 1, 0); }).mesh(MAT.toy)); this.tool = null;

    // --- whip antenna with a pennant
    const an = this.antenna = new THREE.Group(); hip.add(an);
    an.add(kit(k => k.add(geo.cyl(.014, .022, .62, 6), DARK, [0, .31, 0], null, 1, 0)).mesh(MAT.toy, false));
    this.bulb = kit(k => k.add(geo.ext('penn', [[0, .11], [0, -.11], [-.34, 0]], .02, .006), YEL, [0, 0, 0], [0, .5, 0], 1, 0)).mesh(MAT.toy, false); this.bulb.position.y = .54; an.add(this.bulb);

    // --- engine pack with thrusters
    const bp = this.pack = new THREE.Group(); hip.add(bp);
    bp.add(kit(k => { k.add(geo.box(.6, .46, .28, .08), IRON); for (const x of [-1, 1]) k.add(geo.cyl(.09, .14, .2, 14), DARK, [x * .2, -.28, 0], null, 1, .2); }).mesh(MAT.toy));
    this.fire = group(...[-1, 1].map(x => kit(k => k.add(geo.cone(.12, .5, 12), 0xff8a1f, [x * .2, -.6, 0], [Math.PI, 0, 0], 1, 0).add(geo.cone(.06, .3, 10), 0xfff2b0, [x * .2, -.52, .02], [Math.PI, 0, 0], 1, 0)).mesh(MAT.glow, false))); bp.add(this.fire);

    // --- arms: upper arm, elbow, armoured forearm, big steel fist
    this.arms = [-1, 1].map(s => {
      const a = new THREE.Group(); hip.add(a);
      a.add(kit(k => k.add(geo.sph(.17), IRON).add(geo.cyl(.1, .09, .44, 12), STEEL, [0, -.24, 0]).add(geo.box(.2, .24, .24, .06), DARK, [0, -.2, 0], null, 1, .1).add(geo.cyl(.13, .13, .22, 14), IRON, [0, -.48, 0], [0, 0, HP])).mesh(MAT.toy));
      const h = new THREE.Group(); h.position.y = -.48; a.add(h);
      h.add(kit(k => k.add(geo.box(.34, .42, .38, .1), WHITE, [0, -.24, 0], null, 1, .25)).mesh(this.paint));
      h.add(kit(k => { k.add(geo.box(.38, .07, .42, .03), YEL, [0, -.42, 0], null, 1, .1).add(geo.box(.33, .26, .34, .1), IRON, [0, -.57, .02]); for (let i = -1; i < 2; i++) k.add(geo.box(.095, .13, .13, .04), STEEL, [i * .108, -.63, .16], null, 1, .15); k.add(geo.box(.1, .17, .13, .04), STEEL, [-s * .19, -.54, .1], [0, 0, s * .3], 1, .15); }).mesh(MAT.toy));
      const f = a.fist = new THREE.Group(); f.position.set(0, -.57, .02); h.add(f); a.hand = h; return a;
    });
    // --- legs: thigh, knee, long armoured shin, boot
    this.legs = [-1, 1].map(s => {
      const l = new THREE.Group(); hip.add(l); const n = l.knee = new THREE.Group(), t = l.foot = new THREE.Group(); n.position.y = -THIGH; t.position.y = -SHIN; l.add(n); n.add(t);
      l.add(kit(k => k.add(geo.box(.38, .42, .44, .12), WHITE, [s * .02, -.25, .01], null, 1, .2)).mesh(this.paint), kit(k => k.add(geo.sph(.17), IRON).add(geo.cyl(.1, .1, .5, 12), STEEL, [0, -.25, 0]).add(geo.cyl(.14, .14, .3, 14), IRON, [0, -THIGH, 0], [0, 0, HP])).mesh(MAT.toy));
      n.add(kit(k => k.add(geo.box(.42, .5, .48, .12), WHITE, [0, -.38, .01], null, 1, .25)).mesh(this.paint), kit(k => { k.add(geo.box(.26, .22, .12, .05), YEL, [0, -.01, .2], [-.1, 0, 0], 1, .15).add(geo.cyl(.09, .09, .5, 12), STEEL, [0, -.35, 0]); for (let i = 0; i < 2; i++) k.add(geo.box(.2, .04, .03, .01), DARK, [0, -.3 - i * .08, .245], null, 1, 0); }).mesh(MAT.toy));
      t.add(kit(k => k.add(geo.box(.4, .15, .5, .06), WHITE, [0, .07, .08], null, 1, .2)).mesh(this.paint), kit(k => k.add(geo.box(.46, .13, .74, .06), DARK, [0, -.035, .1]).add(geo.box(.42, .14, .2, .06), STEEL, [0, .03, .4], null, 1, .1)).mesh(MAT.toy)); return l;
    });
    this.wheels = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const p = new THREE.Group(), w = new THREE.Group(), q = rigWheel(); q.scale.set(.5, .5, .5); w.add(q); p.add(w); p.w = w; p.sx = x; p.sz = z; hip.add(p); return p; });
    this.j = { armL: 0, armR: 0, spreadL: 0, spreadR: 0, legL: 0, legR: 0, pitch: 0, roll: 0, yaw: 0, y: 0, sq: 1, punch: 0 };
    this.setRobot(0); if (save.d.sticker) this.setSticker(save.d.sticker);
  }
  attach(tool) { if (this.tool) this.back.remove(this.tool); this.tool = tool; if (tool) this.back.add(tool); }
  // a round sticker on both doors, earned in the searching mode
  setSticker(id) { for (const m of this.marks || []) m.removeFromParent(); this.marks = null; const P = PLACES.find(p => p.id === id); if (!P) return; const key = id; this.want = key; decal(P).then(mat => { if (this.want !== key || this.marks) return; this.marks = [-1, 1].map(s => { const m = new THREE.Mesh(DISC, mat); m.userData.shared = true; m.position.set(s * .9, 1.69, 0); m.rotation.y = s * HPI; this.body3.add(m); return m; }); }).catch(e => console.error(e)); }
  setPaint(c) { this.paint.color.set(body(c)); }
  setRobot(r) {
    this.robot = r; const L = (a, b) => lerp(a, b, r), out = Math.max(.001, 1 - r * 1.3), into = Math.max(.001, Math.min(1, r * 1.5 - .5));
    this.truck.scale.setScalar(out); this.truck.visible = out > .01; this.stacks.forEach(g => { g.visible = into > .01; }); this.antenna.visible = into > .01; this.mech.scale.setScalar(into); this.mech.visible = into > .01;
    this.face.position.set(0, L(.32, 1), L(1.28, .27)); this.face.scale.setScalar(L(1.073, .56));
    this.cab.position.set(0, L(.55, 1.38), L(-.12, -.04)); this.cab.scale.setScalar(.56 * into); this.cab.visible = into > .01;
    this.antenna.position.set(L(-.53, .3), L(.6, .7), L(-1.28, -.3)); this.antenna.rotation.z = L(-.1, -.3);
    this.pack.position.set(0, L(.06, .2), L(-1.2, -.48)); this.pack.rotation.x = L(HPI * .9, 0); this.pack.scale.setScalar(L(.6, 1));
    this.back.position.set(0, L(.58, .52), L(-.93, -.42)); this.back.rotation.x = L(HPI, 0); this.back.scale.setScalar(L(.9, 1));
    this.stacks.forEach(g => { g.position.set(g.sx * L(.58, .5), L(.82, .74), L(-1.14, -.4)); g.rotation.z = -g.sx * L(0, .4); g.scale.setScalar(L(1, .85)); });
    this.arms.forEach((a, i) => { const s = i ? 1 : -1; a.position.set(s * L(.4, .94), L(0, .38), 0); a.scale.setScalar(Math.max(.001, r)); });
    this.legs.forEach((l, i) => { const s = i ? 1 : -1; l.position.set(s * .29, L(-.1, HIP), 0); l.scale.setScalar(Math.max(.001, r)); });
    this.wheels.forEach(p => { const f = p.sz > 0; // front wheels become shoulders, back ones ride on the calves (placed in update)
      p.home = new THREE.Vector3(p.sx * (f ? L(.93, .98) : .93), f ? L(-.616, .46) : -.616, f ? L(1.056, 0) : -1.056); p.position.copy(p.home); p.scale.setScalar(f ? L(1.76, .72) : L(1.76, .4)); });
  }
  update(dt) {
    this.t += dt; const r = this.robot, j = this.j, t = this.t; this.phase += dt * Math.abs(this.speed) * 1.35;
    const walk = Math.min(1, Math.abs(this.speed) / 2) * r, idle = 1 - Math.min(1, Math.abs(this.speed) / 2), ph = this.phase * 1.25;
    // Left alone for a moment he plants his feet and puts his fists on his hips.
    const busy = r < 1 || walk > .05 || this.mood === 'worry' || this.mood === 'o' || Math.abs(j.armL) + Math.abs(j.armR) + Math.abs(j.spreadL) + Math.abs(j.spreadR) + Math.abs(j.legR) + Math.abs(j.pitch) + Math.abs(j.y) + j.punch > .03;
    this.still = busy ? 0 : this.still + dt; this.pose = damp(this.pose, this.still > .3 ? 1 : 0, this.still > .3 ? 9 : 26, dt); const po = this.pose;
    // A squash becomes a real crouch: knees fold, boots stay on the ground.
    const low = Math.max(0, 1 - j.sq) * r, bend = Math.acos(1 - Math.min(.6, low)), sq = (j.sq < 1 ? lerp(j.sq, 1 - low * .3, r) : j.sq) * (1 + Math.sin(t * 2.6) * .008), M = lerp(1, SIZE, r);
    const stand = (-HIP + SOLE + (THIGH + SHIN) * Math.cos(SPLAY) * Math.cos(bend)) * SIZE * Math.min(1, sq);
    const bob = Math.sin(t * 2.6) * .012 * idle * r + Math.abs(Math.sin(ph)) * .07 * walk + (1 - r) * Math.sin(t * 23) * .008 * (1 + Math.min(1, this.speed / 8));
    this.hip.position.y = lerp(1.32, stand, r) + bob + j.y;
    this.hip.rotation.set(j.pitch + walk * .14 - po * .05, j.yaw, j.roll - this.steer * .12 * (1 - r)); this.hip.scale.set(M / Math.sqrt(sq), M * sq, M / Math.sqrt(sq));
    this.legs.forEach((l, i) => { const s = i ? 1 : -1, sw = Math.sin(ph) * -s * .75 * walk, jl = i ? j.legR : j.legL;
      l.rotation.set(sw + jl - bend + s * .07 * (1 - walk), 0, s * SPLAY * (1 - walk * .6)); l.knee.rotation.x = 2 * bend + Math.max(0, Math.cos(ph) * s) * .95 * walk + clamp(jl * 1.3, 0, 1.2);
      l.foot.rotation.set(clamp(-(l.rotation.x + l.knee.rotation.x), -.85, .85), 0, -l.rotation.z); l.foot.rotation.y = s * .28 * (1 - walk); });
    const swing = Math.sin(ph) * .7 * walk, breathe = Math.sin(t * 2.6) * .03;
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, x = i ? j.armR : j.armL, z = i ? j.spreadR : j.spreadL, loose = Math.max(0, 1 - (Math.abs(x) + Math.abs(z)) * 1.4);
      a.rotation.set(lerp(swing * s + x, .1, po), 0, s * lerp(.24 + z + breathe, .36 + breathe * .5, po)); a.hand.rotation.set(lerp(-.45 * loose - .7 * walk, -.12, po), 0, -s * lerp(.16 * loose, 1.36, po)); });
    this.arms[1].hand.scale.setScalar(1 + j.punch * .8); this.arms[0].hand.scale.setScalar(1 + (j.punchL || 0) * .8);
    this.wheels.forEach(p => { p.w.rotation.x += dt * (this.speed * 1.35 * (1 - r) + this.speed * r * 2); p.rotation.y = p.sz > 0 ? this.steer * .4 * (1 - r) : 0;
      if (p.sz < 0 && r > 0) { const l = this.legs[p.sx > 0 ? 1 : 0]; l.updateMatrix(); l.knee.updateMatrix(); CALF.set(p.sx * .27, -.3, -.12).applyMatrix4(l.knee.matrix).applyMatrix4(l.matrix); p.position.lerpVectors(p.home, CALF, r); p.rotation.z = l.rotation.z * r; } else if (p.sz < 0) p.rotation.z = 0; });
    this.antenna.rotation.x = Math.sin(t * 5) * .06 - Math.min(.7, this.speed * .035) * (1 - r); this.bulb.rotation.y = Math.sin(t * 9) * .3; if (this.tool) { this.tool.visible = r > .5; this.tool.tick(t, dt); }
    this.fire.scale.set(1, Math.max(.001, this.flame * (1 + Math.sin(t * 60) * .2)), 1); this.fire.visible = this.flame > .02;
    if (r < .5) { const d = this.driver; d.eyes.tick(dt); d.eyes.look(this.steer * .5, 0); d.head.rotation.set(Math.sin(t * 13) * .02, -this.steer * .3, -this.steer * .12); if (d.mouth.cur !== (d.talk && Math.sin(t * 20) < 0 ? 'smile' : 'open')) d.mouth.show(d.mouth.cur === 'open' ? 'smile' : 'open'); }
    this.eyes.tick(dt); this.eyes.look(Math.sin(t * .7) * .25 + this.steer * .6, Math.sin(t * .5) * .2);
    if (this.mouth.cur !== this.mood) this.mouth.show(this.mood);
  }
}
const HPI = Math.PI / 2, THIGH = .58, SHIN = .7, SOLE = .1, HIP = -.52, SPLAY = .2, SIZE = .86, CALF = new THREE.Vector3(); // mech proportions

// Ring of dust that runs out along the ground from a heavy blow.
function shock(h, s) {
  const m = new THREE.Mesh(geo.tor(1, .07), glowMat(0xffffff, { transparent: true, opacity: .8, depthWrite: false })); m.userData.ownMat = true; m.rotation.x = HPI; const a = h.rotation.y; m.position.set(h.position.x + Math.sin(a) * .9, h.position.y + .08, h.position.z + Math.cos(a) * .9); s.s.add(m);
  s.tl.to(.38, k => { m.scale.set(.3 + 2.1 * k, .3 + 2.1 * k, 1 - k * .7); m.material.opacity = .8 * (1 - k); }, ease.out).then(() => { s.s.remove(m); m.material.dispose(); });
}
/* Robot moves. Each returns a promise; `s` is the scene (tl, fx, sfx helpers). */
const H = {
  smash: async (h, s, hit) => {
    const j = h.j; h.mood = 'open';
    await s.tl.to(.2, k => { j.armR = -3 * k; j.pitch = -.22 * k; j.y = .3 * k; j.punch = k; j.sq = 1 + .1 * k; }, ease.out);
    await s.tl.to(.09, k => { j.armR = -3 + 2.1 * k; j.pitch = -.22 + .5 * k; j.y = .3 - .3 * k; j.sq = 1.1 - .28 * k; }, ease.in);
    hit && hit(); s.cam && (s.cam.shake = .75); shock(h, s); await s.tl.wait(.07); // a held frame gives the blow its weight
    await s.tl.to(.24, k => { j.armR = -.9 * (1 - k); j.pitch = .28 * (1 - k); j.punch = 1 - k; j.sq = .82 + .18 * k; }, ease.back); h.mood = 'smile';
  },
  kick: async (h, s, hit) => {
    const j = h.j; h.mood = 'open';
    await s.tl.to(.16, k => { j.legR = .7 * k; j.pitch = .1 * k; j.armL = -.8 * k; }, ease.out);
    await s.tl.to(.1, k => { j.legR = .7 - 2.5 * k; j.pitch = .1 - .5 * k; j.y = .22 * k; j.armL = -.8 + 1.5 * k; j.spreadR = .9 * k; j.spreadL = .9 * k; }, ease.in);
    hit && hit(); s.cam && (s.cam.shake = .65); if (hit) { shock(h, s); await s.tl.wait(.06); }
    await s.tl.to(.24, k => { j.legR = -1.8 * (1 - k); j.pitch = -.4 * (1 - k); j.y = .22 * (1 - k); j.armL = .7 * (1 - k); j.spreadR = j.spreadL = .9 * (1 - k); }, ease.io); h.mood = 'smile';
  },
  laser: async (h, s, hit, fast = 1) => {
    const j = h.j; h.mood = 'open'; await s.tl.to(.1 * fast, k => { j.armR = -1.75 * k; j.punch = .3 * k; }, ease.out);
    hit && hit(); await s.tl.to(.14 * fast, k => { j.y = -.05 * Math.sin(k * Math.PI); j.pitch = -.08 * Math.sin(k * Math.PI); });
  },
};
export const moves = H;
// Leap to a place: hop, flip, slide, dodge all share one parametrised path.
export async function leap(h, s, to, o = {}) {
  const j = h.j, a = h.position.clone(), b = to.clone(), ht = o.height ?? 1.5, d = o.dur ?? .62; h.speed = 0; h.mood = 'open';
  await s.tl.to(o.prep ?? .13, k => { j.sq = 1 - .24 * k; }, ease.out); o.start && o.start();
  if (o.jet) h.flame = 1;
  await s.tl.to(d, (_, k) => {
    h.position.lerpVectors(a, b, k); h.position.y += ht * ease.arc(k); j.sq = 1 + .14 * Math.sin(k * Math.PI);
    j.armL = j.armR = -2.4 * Math.sin(k * Math.PI); j.legL = .5 * Math.sin(k * Math.PI); j.legR = -.4 * Math.sin(k * Math.PI);
    if (o.flip) j.pitch = Math.PI * 2 * ease.io(k); if (o.side) { h.position.x += o.side * Math.sin(k * Math.PI); j.roll = -o.side * .35 * Math.sin(k * Math.PI); }
  }, ease.lin);
  j.pitch = 0; j.roll = 0; h.flame = 0; o.land && o.land();
  await s.tl.to(.2, k => { j.sq = .74 + .26 * k; }, ease.back); h.mood = 'smile';
}
export async function dance(h, s, n = 2) {
  const j = h.j; h.mood = 'open';
  for (let i = 0; i < n; i++) {
    await s.tl.to(.34, k => { j.y = .6 * ease.arc(k); j.armL = j.armR = -2.9; j.spreadL = j.spreadR = .3 * Math.sin(k * 12); j.yaw = Math.PI * 2 * k * (i % 2 ? -1 : 1); }, ease.lin); j.yaw = 0;
    await s.tl.to(.4, k => { j.roll = Math.sin(k * Math.PI * 2) * .22; j.y = 1.3 * Math.abs(j.roll); j.armL = -2.4 + Math.sin(k * 12) * .5; j.armR = -2.4 - Math.sin(k * 12) * .5; j.sq = 1 - .12 * Math.sin(k * Math.PI * 2); }, ease.lin);
  }
  await s.tl.to(.2, k => { j.armL = j.armR = -2.4 * (1 - k); j.sq = 1; j.roll = j.y = 0; }); h.mood = 'smile';
}
export async function bonk(h, s) {
  const j = h.j; s.oops && s.oops(); h.mood = 'o'; h.eyes.base = 0;
  await s.tl.to(.1, k => { j.sq = 1 - .35 * k; j.pitch = -.35 * k; }, ease.out);
  await s.tl.to(.5, k => { j.sq = .65 + .35 * k; j.pitch = -.35 * (1 - k); j.yaw = Math.sin(k * 16) * .3 * (1 - k); }, ease.elastic); h.mood = 'worry'; j.yaw = 0;
}
export function resetPose(h) { for (const k in h.j) h.j[k] = k === 'sq' ? 1 : 0; h.mood = 'smile'; h.flame = 0; h.speed = 0; h.steer = 0; }
