// What every workshop set shares: characters, small animation helpers, and the order of a test run.
import { THREE, kit, MAT, geo, dispose, colorMat, glowMat } from '../core/gfx.js'; import { ease, clamp } from '../core/time.js'; import { Agurkelis, Critter, Lauzytojas } from '../models/cast.js'; import { resetPose } from '../models/hero.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Rig {
  constructor(sc, R) { this.sc = sc; this.R = R; this.tl = sc.tl; this.fx = sc.fx; this.root = new THREE.Group(); sc.s.add(this.root); this.cast = []; this.hero = sc.hero; this.homes = []; this.t = 0; this.marks = []; this.agu = this.actor(new Agurkelis()); }
  actor(a, x = 0, y = 0, z = 0, ry = 0, s = 1) { this.cast.push(a); this.root.add(a); a.position.set(x, y, z); a.rotation.y = ry; a.scale.setScalar(s); a.size = s; return a; }
  critter(n, ...p) { return this.actor(new Critter(n), ...p); }
  grio(...p) { return this.g = this.actor(new Lauzytojas(), ...p); }
  add(fn, mat = MAT.toy, x = 0, y = 0, z = 0, cast = true, recv = true) { const m = kit(fn).mesh(mat, cast, recv); m.position.set(x, y, z); this.root.add(m); return m; }
  group(x = 0, y = 0, z = 0, parent = this.root) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  // where everybody stands when a new try begins
  home() { this.homes = [this.hero, ...this.cast].map(o => ({ o, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible })); }
  rest() { for (const h of this.homes) { h.o.position.copy(h.p); h.o.rotation.copy(h.r); h.o.scale.copy(h.s); h.o.visible = h.v; } this.agu.calm(); resetPose(this.hero); }
  sfx(n, a) { this.sc.sfx(n, a); }
  puff(p, n = 10, c = 0xffffff, o = {}) { this.fx.emit('puff', p, n, { v: 4, dir: [0, .4, 0], size: .55, g: -.4, life: .55, color: c, ...o }); }
  splash(p, n = 26, c = [0x7fd4f7, 0xffffff]) { this.sfx('splash'); this.fx.emit('drop', p, n, { v: 7, dir: [0, 1.1, 0], size: .28, g: 14, color: c, life: .8 }); }
  // throw something along an arc
  arc(o, to, h = 1.5, d = .6, spin = 0, axis = 'z') { const a = o.position.clone(), r = o.rotation[axis]; return this.tl.to(d, (_, k) => { o.position.lerpVectors(a, to, k); o.position.y += h * 4 * k * (1 - k); o.rotation[axis] = r + spin * k; }, ease.lin); }
  slide(o, to, d = .5, e = ease.io) { const a = o.position.clone(); return this.tl.to(d, k => o.position.lerpVectors(a, to, k), e); }
  turn(o, ry, d = .25) { const a = o.rotation.y; let q = ry - a; while (q > Math.PI) q -= 6.2832; while (q < -Math.PI) q += 6.2832; return this.tl.to(d, k => { o.rotation.y = a + q * k; }); }
  async walk(o, to, v = 2.6, face = true) { const d = to.clone().sub(o.position); if (face && d.length() > .1) this.turn(o, Math.atan2(d.x, d.z), .15); o.speed = v; await this.slide(o, to, Math.max(.15, d.length() / v), ease.lin); o.speed = 0; }
  pop(o, s = 1, d = .3) { o.scale.setScalar(.01); return this.tl.to(d, k => o.scale.setScalar(Math.max(.01, s * k)), ease.back); }
  // a row of dots that shows where something will fly or roll; path(k) → point, `part` = how much of it is shown
  trail(n = 15, c = 0xffffff) { const g = this.group(), m = Array.from({ length: n }, (_, i) => { const d = new THREE.Mesh(geo.sph(.085, .7), glowMat(c)); d.userData.ownMat = true; d.scale.setScalar(1.15 - i / n * .45); g.add(d); return d; }); g.visible = false; g.show = (path, part = 1) => { g.visible = true; m.forEach((d, i) => { const k = (i + 1) / (n + 1); d.visible = k <= part; if (d.visible) d.position.copy(path(k)); }); }; return g; }
  shake(v = .5) { this.sc.cam.shake = v; }
  say(id, o) { return this.sc.say(id, o); }
  // dizzy landing: hat over the eyes, a wobble, then back on his feet
  async daze(full = true) { const a = this.agu; a.panic = 0; a.slip = 1; a.mood = 'o'; this.fx.emit('star', a.position.clone().add(V(0, 1.6, 0)), 7, { color: 0xffe066, v: 3, size: .3, g: 0, life: .8 }); this.sfx('bonk'); await this.tl.to(full ? .7 : .35, (_, k) => { a.rotation.z = Math.sin(k * 14) * .35 * (1 - k); a.sq = 1 - .25 * Math.sin(k * 9) * (1 - k); }, ease.lin); a.rotation.z = 0; a.sq = 1; }
  // the jar he is so afraid of
  jar(x, y, z, s = 1) { const g = this.group(x, y, z); const m = new THREE.Mesh(geo.cyl(.62, .62, 1.7, 28), colorMat(0xc8f0ff, { transparent: true, opacity: .38, depthWrite: false, roughness: .08, envMapIntensity: 1.6 })); m.userData.ownMat = true; m.position.y = .9; g.add(m, kit(k => { k.add(geo.cyl(.64, .64, .08, 28), 0xbfe4f4, [0, .06, 0]).add(geo.tor(.6, .05), 0xe8f8ff, [0, 1.74, 0], [Math.PI / 2, 0, 0], 1, 0).add(geo.box(.75, .5, .03, .01), 0xfff6e0, [0, .85, .625], null, 1, 0).add(geo.cap(.09, .22), 0x4fae3a, [0, .85, .65], [0, 0, .9], [1, 1, .4], 0); }).mesh(MAT.toy, false)); g.lid = kit(k => k.add(geo.cyl(.68, .68, .2, 24), 0xe5261d, [0, 0, 0]).add(geo.cyl(.5, .5, .06, 24), 0xffffff, [0, .11, 0], null, 1, 0)).mesh(MAT.toy); g.lid.position.set(1.1, .1, .3); g.add(g.lid); g.scale.setScalar(s); return g; }
  update() {} frame() { return { pts: [[-4, 0, 0], [4, 0, 0], [0, 7, 0]], dir: [.08, .25, 1] }; }
  build() {} place() {} async tell() {} async test() {} async win() {} async joke() {} poke() { return null; } aim() { return null; }
  // a little ball hops over the things that matter, so the child can count along. Stops as soon as `go()` says no.
  async count(loud, go) {
    if (!this.marks.length || this.counting) return; this.counting = true; const b = this.ball ||= this.add(k => k.add(geo.sph(.17), 0xff4fa3, [0, 0, 0], null, 1, .1).add(geo.sph(.06, .7), 0xffffff, [-.06, .08, .13], null, 1, 0), MAT.toy, 0, 0, 0, true, false); loud = loud && this.marks.length <= 7;
    b.scale.setScalar(1); b.position.copy(this.marks[0]).add(V(-.5, 1.1, .2)); b.visible = true;
    for (let i = 0; i < this.marks.length && go(); i++) { await this.arc(b, this.marks[i].clone().add(V(0, .17, 0)), .45, .26); this.sfx('ping', i); this.fx.emit('star', b.position.clone(), 3, { color: 0xffe066, v: 2, size: .2, g: 0, life: .4 }); if (loud && go()) this.say(this.word ? this.word(i) : 'n' + (i + 1), { quiet: true }); await this.tl.wait(loud ? .42 : .14); }
    await this.tl.to(.2, k => b.scale.setScalar(Math.max(.01, 1 - k))); b.visible = false; this.counting = false;
  }
  // take the old pieces away for good, their memory too
  wipe(g) { dispose(g); g.clear(); }
  tick(dt) { this.t += dt; this.cast.forEach(a => a.update(dt)); this.update(dt); }
  destroy() { this.sc.s.remove(this.root); dispose(this.root); }
}
export { ease, clamp };
