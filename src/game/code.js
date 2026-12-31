import { THREE, MAT, view, applyOffset, fit, camera } from '../core/gfx.js'; import { Scene, onCanvas, pickAt } from './scene.js'; import { THEMES, backdrop, ground } from '../models/world.js'; import { Hero, PAINTS, dance, resetPose } from '../models/hero.js'; import { Jone } from '../models/cast.js'; import { LaneArena, GridArena, holoGrid, setPick } from './arenas.js'; import { run, solve, repair, flatten, diagnose, nextFix } from './sim.js'; import { makeStage } from './levels.js'; import { rng, ease } from '../core/time.js'; import { save } from '../core/save.js'; import { voice } from '../core/voice.js'; import { music } from '../core/audio.js'; import { Panel } from '../ui/panel.js'; import { Hud } from '../ui/hud.js';
setPick(pickAt);
export class Code extends Scene {
  constructor(game, level, idx) {
    super(game); this.level = level; this.idx = idx; const T = THEMES[level.theme], replay = !!save.d.done[level.id];
    this.stage = makeStage(level, idx, replay || idx === 3 ? rng((Date.now() & 0xffff) + idx) : null); this.world = backdrop(this.s, T, rng(level.id)); const g = ground(T); this.s.add(g); if (level.vertical) g.position.y = -7;
    const h = this.hero = this.actor(new Hero(PAINTS[save.d.paint].c)); h.rotation.y = Math.PI; h.setRobot(1); this.jone = this.actor(new Jone()).noShadow();
    this.arena = level.arena === 'grid' ? new GridArena(this, level, this.stage, idx) : new LaneArena(this, level, this.stage, idx); this.arena.actors = null;
    this.hud = new Hud({ home: () => game.askHome(), repeat: () => this.repeat(), pips: idx === 3 ? 0 : 3 }); this.hud.stage(idx);
    this.panel = new Panel(document.getElementById('panel'), { go: () => this.go(), change: () => this.changed(), say: id => { this.touched(); voice.say('c_' + id, { quiet: true }); }, touch: () => this.touched(), dial: () => this.touched(), placed: () => { this.gl = Math.min(this.gl ?? 9, .5); } });
    this.panel.open(this.stage); this.fails = 0; this.idle = 0; this.state = 'intro'; this.layout(); this.cam.set(this.arena.frame()); this.placeJone(true);
    onCanvas(this, { pointerdown: e => { this.touched(); if (this.state === 'edit' && !this.pet(e)) this.arena.poke(e); } }); music.play(level.theme, true);
    const c = this.holo = holoGrid(...(level.vertical ? [7, this.arena.H * 2.4 + 3] : level.arena === 'grid' ? [8, this.arena.H * 2.3 + 3] : [6, { path: 3.1 * (this.stage.need?.length + 1.2), incoming: 11, swarm: 6, tower: this.arena.end.y + 1, wall: 9 }[level.mode]])); if (level.vertical) c.position.set(0, this.arena.H * 1.2 + .5, .9); else if (level.mode === 'tower') c.position.set(0, this.arena.end.y / 2 + .3, 1.3); else if (level.mode === 'swarm') c.position.set(0, 5, -2.8); else { c.rotation.x = -Math.PI / 2; c.position.set(0, .22, -c.geometry.parameters.height / 2 + 1); } this.s.add(c); this.rest = level.vertical || level.mode === 'tower' ? 0 : .16; // over upright scenes the grid would cross the faces
  }
  layout() { this.panel.layout(); view.panel = this.panel.height; view.top = view.h <= 700 ? 106 : 142; applyOffset(); if (this.arena && this.state === 'edit') this.arena.overview(.3); }
  placeJone(now) { // she hovers in a fixed corner of the picture, close to the camera
    const f = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3(), c = this.cam; f.copy(c.target).sub(c.pos).normalize(); rt.crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(); up.crossVectors(rt, f); const d = 7, th = Math.tan(c.fov * Math.PI / 360) * d, tw = th * view.w / view.h, free = 1 - view.panel / view.h; const y = this.closeup ? .52 : -1 + 2 * (view.panel / view.h) + free * .26 - (view.panel - view.top) / view.h; const p = c.pos.clone().addScaledVector(f, d).addScaledVector(rt, tw * (!this.closeup && ['wall', 'path', 'incoming'].includes(this.level.mode) ? .6 : !this.closeup && this.arena.side || (this.closeup ? -.62 : -.6))).addScaledVector(up, th * (y + (view.panel - view.top) / view.h * 0)); if (this.jgo) p.lerp(this.jgo, this.jk); // for the close-up she pops up in her corner instead of flying past the hero's face
    if (!!this.closeup !== !!this.armed) { this.armed = this.closeup; this.jone.arm(this.closeup ? -1 : 0); } if (this.closeup) this.pop = Math.min(1, (this.pop ?? -.6) + .06); this.jone.position.lerp(p, now || this.closeup ? 1 : 1 - Math.exp(-7.7 * (this.dt || .0167))); this.jone.lookAt(c.pos); const hero = 13.5 * this.hero.scale.x / Math.max(4, this.hero.position.distanceTo(c.pos)); // never much taller than the one who is being programmed
    this.jone.scale.setScalar(Math.min(.6, tw * .42, this.closeup ? 9 : Math.max(.17, hero)) * (view.h <= 700 && this.closeup ? .7 : 1) * (this.closeup ? Math.max(.001, ease.back(Math.max(0, this.pop))) : 1));
  }
  oops() { if (this.state === 'run') this.oopsP = this.say(['oops1', 'oops2', 'oops2', 'oops3'][Math.floor(Math.random() * 4)]); }
  instr() { return this.idx === 3 ? ['l1_3', 'l2_3', 'l5_3', 'l4_2', 's5', 's6', 's7', 'l8_3', 'l9_1'][this.level.id - 1] : `l${this.level.id}_${this.idx + 1}`; }
  // what helps right now; never mentions a glow that is not there
  advice() {
    const P = this.panel, h = P.hint; if (this.sol && this.fails >= 3) { if (h) return h.kind === 'place' ? 'hint' : h.kind === 'remove' ? 'bad_extra' : h.up ? 'bad_dial_more' : 'bad_dial_less'; if (run(this.stage, P.prog).ok) return 'tut_go'; }
    // "there is a mistake in this program": no longer true once the child has changed it
    if (!this.lastHint && this.stage.bugs && (P.full() || (this.stage.need && flatten(P.prog).length >= this.stage.need.length)) && P.prog.every(b => !b || b.id !== 'loop' || b.n) && JSON.stringify(P.prog) !== JSON.stringify(this.stage.program)) return 'w_go';
    return this.lastHint || this.instr();
  }
  repeat() { if (this.state === 'edit') { this.touched(); this.asked = true; this.say(this.advice()); } }
  resume() { this.repeat(); }
  async run() {
    const L = this.level, h = this.hero, tl = this.tl; this.arena.build(); const p0 = h.position.clone(); h.setRobot(this.idx ? 0 : 1);
    if (this.idx) { h.position.z += 5; h.speed = 9; await tl.to(.5, k => { h.position.z = p0.z + 5 * (1 - k); }, ease.out); h.speed = 0; this.sfx('flip'); await tl.to(.4, k => { h.setRobot(k); h.position.y = p0.y + Math.sin(k * Math.PI) * 1.2; h.rotation.y = Math.PI + k * Math.PI * 2; }, ease.io); h.rotation.y = Math.PI; this.fx.emit('star', h.position.clone().setY(p0.y + 1), 12, { color: 0xffe066, v: 5, size: .35, g: 0 }); }
    else { h.position.y = p0.y + 5; await tl.to(.4, k => { h.position.y = p0.y + 5 * (1 - k); }, ease.in); this.sfx('land'); this.cam.shake = .4; this.fx.emit('puff', p0, 14, { v: 5, dir: [0, .1, 0], size: .7, g: -.5, life: .5 }); tl.to(.3, k => { h.j.sq = .7 + .3 * k; }, ease.back); if (L.id === 1) this.arena.pal.talk = 1.6; await this.say(`l${L.id}_in`); }
    // Scan: Jonė sweeps the grid, then counts or names what lies ahead.
    this.sfx('scan'); if (this.idx) this.say('scan', { quiet: true }); this.jone.scan = 1; const u = this.holo.material.uniforms; u.o.value = 1; await tl.to(.8, k => { u.k.value = k; }, ease.lin); await this.arena.scan(n => { const slow = this.idx === 0 || this.stage.need.length < 5; return Promise.race([this.say('n' + n, { quiet: true }), tl.wait(slow ? .75 : .55)]); }); this.jone.scan = 0; tl.to(1.2, k => { u.o.value = 1 - k * (1 - this.rest); });
    this.panel.show(true); this.sfx('whoosh'); this.edit(); const told = this.idx === 3 ? this.say('star_in').then(() => (this.state === 'edit' && !this.touchedOnce && !this.asked ? this.say(this.instr()) : null)) : this.say(this.instr()); if (L.id === 1 && this.idx === 0) { this.panel.point('drag', 'smash'); told.then(() => { if (this.state === 'edit' && !this.asked && !flatten(this.panel.prog).length) { this.panel.point('drag', 'smash'); this.say('tut_drag'); } }); }
    if (this.stage.preset && this.stage.preset[0]?.n === 0) tl.wait(2.5).then(() => { if (this.state === 'edit' && !flatten(this.panel.prog).length && !this.panel.prog[0]?.body?.[0]) this.panel.point('drag', this.stage.palette[0]); });
    return new Promise(r => { this.done = r; });
  }
  edit() { this.state = 'edit'; this.idle = 0; this.panel.setMode('edit'); }
  // the hero looks back at the player now and then, waves, and turns to face the job again
  glance(dt) {
    this.gl = (this.gl ?? 2.5) - dt; if (this.gl > 0 || this.glancing) return; this.gl = 6; this.glancing = true; const h = this.hero, j = h.j, c = this.cam.pos; let d = Math.atan2(c.x - h.position.x, c.z - h.position.z) - h.rotation.y; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; const on = () => this.state === 'edit';
    (async () => { h.mood = 'open'; await this.tl.to(.35, k => { if (on()) j.yaw = d * k; }, ease.out); await this.tl.to(1.3, k => { if (on()) { j.armR = -2.7 * Math.min(1, k * 6, (1 - k) * 6); j.spreadR = Math.sin(k * 26) * .3 * Math.min(1, (1 - k) * 6); } }, ease.lin); await this.tl.to(.35, k => { if (on()) j.yaw = d * (1 - k); }, ease.io); if (on()) { j.yaw = j.armR = j.spreadR = 0; h.mood = 'smile'; } this.glancing = false; })();
  }
  touched() { this.idle = 0; if (this.state === 'edit') this.touchedOnce = true; this.panel.point(null); }
  changed() {
    this.idle = 0; this.lastHint = null; const P = this.panel, loop = P.prog.find(b => b && b.id === 'loop' && !b.n); this.panel.glow(null); if (this.fails >= 3) this.guide(this.fails >= 4);
    if (loop && !loop.n && loop.body.every(Boolean)) { P.dialOpen = P.prog.indexOf(loop); P.render(); if (!this.dialTold) { this.dialTold = true; this.say('tut_loop'); } P.point('dial'); }
    else if (this.level.id === 1 && this.idx === 0 && flatten(P.prog).length === this.stage.need.length && !this.fails) { this.say('tut_go'); P.point('go'); }
  }
  // after three misses the answer glows softly; the child still places it
  guide(hand) { const P = this.panel; if (!this.sol) return; const f = run(this.stage, P.prog).ok ? null : nextFix(P.prog, this.sol); P.setHint(f); P.glow(f && f.kind === 'place' ? f.id : null); if (!f) return P.point('go'); if (hand && f.kind === 'place') P.point('drag', f.id); if (f.kind === 'dial' && (P.dialOpen === f.slot || hand || !P.prog[f.slot].n)) P.point('dial'); }
  async go() {
    const P = this.panel; P.cancelDrag(); const pr = P.prog; this.touched(); voice.stop(); if (!pr.some(Boolean) || (pr.some(b => b && b.id === 'loop' && !b.body.some(Boolean)) && !flatten(pr).length)) { this.say('empty'); P.point('drag', this.stage.palette[0]); return; } const lp = pr.findIndex(b => b && b.id === 'loop' && !b.n); if (lp >= 0) { P.dialOpen = lp; P.render(); P.point('dial'); this.say('dial_first'); return; }
    this.state = 'run'; this.still(); const u = this.holo.material.uniforms, y0 = this.hero.j.yaw; this.tl.to(.3, k => { u.o.value *= 1 - k; this.hero.j.yaw = y0 * (1 - k); this.hero.j.armR *= 1 - k; }); P.dialOpen = null; P.compact(); P.bad = P.hint = null; P.setMode('run'); this.sfx('go'); this.arena.clearLabels(); music.calm(false); if (Math.random() < .5) this.say(Math.random() < .5 ? 'go1' : 'go2');
    const res = run(this.stage, P.prog), used = P.prog.map(b => b && { ...b, body: b.body && [...b.body] }); const f = this.arena.follow && this.arena.follow(0); if (f) await this.tl.wait(.35); let last = null;
    for (const ev of res.events) { last = ev; if (ev.type === 'short') break; const fast = this.stage.need && this.stage.need.length > 20 && ev.i > 12; if (!fast || ev.i % 4 === 0) { P.highlight(ev.slot, ev.inner); this.sfx('step'); } if (ev.iter != null) P.count(ev.slot, ev.iter + 1); await this.arena.step(ev); if (ev.type === 'extra') await this.arena.extra(ev); }
    P.highlight(null); if (res.ok) return this.success(); if (last.type === 'short') await this.arena.short(last.i); await this.fail(last, used);
  }
  async fail(ev, used) {
    const P = this.panel, st = this.stage, h = this.hero, tl = this.tl; this.fails++; this.sfx('wrong'); music.calm(true); const F = this.fails; let bad = diagnose(st, used, ev, F), fix = null;
    // 2nd miss: the red mark and the spoken advice describe one single fix. 3rd: the right block glows as well. 4th: Jonė makes one fix herself.
    if (F >= 2) { this.sol = repair(st, used, ev.i); fix = nextFix(used, this.sol); if (fix) bad = fix.kind === 'remove' ? { slot: fix.slot, type: 'extra', dial: used[fix.slot].id === 'loop', line: 'bad_extra' } : fix.kind === 'dial' ? { slot: fix.slot, dial: true, type: 'dial', line: fix.up ? 'bad_dial_more' : 'bad_dial_less' } : { slot: fix.slot, inner: fix.inner, type: fix.over ? 'wrong' : 'short', line: F >= 3 ? 'hint' : fix.id === 'loop' && fix.over ? 'bad_loop' : fix.over ? 'bad_wrong2' : 'bad_short' }; }
    let line = bad.line; const mi = fix && !st.loop ? fix.slot : ev.i; P.flag(bad); if (this.sol && F >= 3) P.setGhost(this.sol); this.lastHint = line; if (line === 'bad_wrong2' && this.arena instanceof GridArena) line = this.lastHint = 'bad_grid2'; const spoken = (this.oopsP || Promise.resolve()).then(() => tl.wait(.15)); this.oopsP = null; await tl.wait(1);
    // rewind like a tape
    this.sfx('whoosh'); const a = h.position.clone(), b = this.arena.start; resetPose(h); this.arena.overview(.7); await tl.to(.45, k => { h.position.lerpVectors(a, b, k); h.position.y += 1.6 * Math.sin(k * Math.PI); h.j.yaw = -k * Math.PI * 2; }, ease.io); h.j.yaw = 0; h.rotation.y = Math.PI; h.position.copy(b); this.arena.build(); this.holo.material.uniforms.o.value = this.rest;
    // show where in the world it went wrong
    if (st.cells) { const sol = (this.sol || repair(st, used, ev.i)).filter(Boolean).map(x => x.id); let c = [...st.start]; for (let i = 0; i <= Math.min(mi, sol.length - 1); i++) c = [c[0] + st.moves[sol[i]][0], c[1] + st.moves[sol[i]][1]]; this.arena.mark(mi, F >= 3 && fix?.kind !== 'remove' ? sol[mi] : null, c); } else this.arena.mark(mi, F >= 3 && fix?.kind !== 'remove');
    this.edit(); if (F >= 4 && fix) { // Jonė makes one fix herself
      const { slot: i, inner: k } = fix, b = P.prog; if (fix.kind === 'remove') { b[i] = null; P.compact(); } else if (fix.kind === 'dial') b[i].n = fix.n; else if (k != null) b[i].body[k] = fix.id; else b[i] = JSON.parse(JSON.stringify(this.sol[i])); P.bad = null; P.render(); this.sfx('drop'); line = this.lastHint = 'helped'; }
    if (bad.type === 'dial' && F < 4 && P.prog[bad.slot]?.id === 'loop' && P.prog.filter(b => b?.id === 'loop').length === 1) { P.dialOpen = bad.slot; P.render(); } if (this.sol && F >= 3) this.guide(F >= 4); if (line === 'bad_loop') P.glow('loop'); const same = () => this.state === 'edit' && this.fails === F && this.lastHint === line && !this.asked; this.asked = false; spoken.then(() => (same() ? this.say(line) : null)).then(() => { if (line === 'helped' && same()) this.say(this.advice()); });
  }
  async success() {
    this.state = 'won'; this.game.solved?.(this.level.id, this.idx); voice.stop(); this.sfx('okay'); const h = this.hero; const pal = await this.arena.finish(); music.calm(false); if (this.level.finale && this.idx === 2) return this.finale(pal); this.fx.confetti(h.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 80); this.hud.stage(this.idx + 1); this.sfx('win'); this.panel.setMode('run'); this.panel.show(false); 
    const L = this.level, last = this.idx >= 2, p = h.position, tl = this.tl; this.holo.visible = false; if (this.arena.corn) tl.wait(1.2).then(() => { this.arena.corn.visible = false; });
    const o = L.arena === 'grid' ? [.2, .3, 1] : L.mode === 'path' ? [.12, .42, -1] : L.mode === 'wall' ? [.35, .35, 1] : L.mode === 'incoming' ? [0, .3, -1] : L.mode === 'swarm' ? [.2, .22, 1] : [-.3, .3, 1]; const face = Math.atan2(o[0], o[2]);
    const turn = (q, dur) => { const r0 = q.rotation.y; let d = face - r0; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; tl.to(dur, k => { q.rotation.y = r0 + d * k; }); }; turn(h, .4); if (pal.position.distanceTo(p) < 4) turn(pal, .5);
    // frame hero and friend together; the sun swings round so faces are never in shadow
    const pts = [[p.x - 1.3, p.y, p.z], [p.x + 1.3, p.y, p.z], [p.x, p.y + 3.1, p.z]]; if (pal.position.distanceTo(p) < 4) { const q = pal.position, w = L.id === 9 ? 1.6 : .85; pts.push([q.x - w, q.y, q.z], [q.x + w, q.y, q.z], [q.x, q.y + (L.id === 9 ? 3.6 : 1.7), q.z]); } view.panel = view.h * .1; view.top = 110; applyOffset(); this.cam.go(tl, fit(pts, o, { margin: .1 }), .8); this.closeup = true;
    const d0 = this.world.dir.clone(), yaw = face + .5, d1 = new THREE.Vector3(Math.sin(yaw) * 7.5, 11, Math.cos(yaw) * 7.5); tl.to(.6, k => this.world.dir.lerpVectors(d0, d1, k));
    const v = this.say(last ? 'ok4' : ['ok1', 'ok2', 'ok3'][(L.id + this.idx) % 3]); await Promise.all([dance(h, this, last ? 2 : 1), v]); if (L.id === 1 && !last) { pal.talk = 1.6; await this.say(this.idx ? 'griozdas2' : 'griozdas1'); } this.done(true);
  }
  // The heart of the story: Laužytojas only wanted someone to play with.
  async finale(g) {
    const h = this.hero, tl = this.tl, V = (x, y, z) => new THREE.Vector3(x, y, z), q = g.position; this.hud.stage(3); this.panel.setMode('run'); this.panel.show(false); view.panel = 0; view.top = 110; applyOffset(); this.holo.visible = false; this.jone.visible = false; this.closeup = true; music.calm(true); const turn = (o, r, d = .5) => { const r0 = o.rotation.y; let k0 = r - r0; while (k0 > Math.PI) k0 -= 6.2832; while (k0 < -Math.PI) k0 += 6.2832; return tl.to(d, k => { o.rotation.y = r0 + k0 * k; }); };
    const d0 = this.world.dir.clone(), d1 = V(5, 11, 7); tl.to(.6, k => this.world.dir.lerpVectors(d0, d1, k)); g.sad = 1; turn(g, .12); const hx = h.position.x - .7; h.position.x = hx - 2.4; h.visible = false; // out of the way of his confession
    await this.cam.go(tl, { target: V(q.x + .05, q.y + 1.1, q.z + .5), pos: V(q.x + 1.1, q.y + 1.3, q.z + 5.6), fov: 42 }, 1.1); g.talk = 4; await this.say('l9_g'); g.talk = 0; await tl.wait(.35);
    this.pop = -.6; this.jone.visible = true; h.visible = true; tl.to(.8, k => { h.position.x = hx - 2.4 * (1 - k); }); turn(h, .4); turn(g, -.3); const p = h.position.clone().setX(hx); await this.cam.go(tl, fit([[p.x - 1.75, p.y, p.z], [p.x + 1, p.y + 2.8, p.z], [q.x - 1, 0, q.z], [q.x + 1.5, q.y, q.z], [q.x, q.y + 2.5, q.z]], [.25, .25, 1], { margin: .08 }), .9);
    tl.to(.4, k => { h.j.spreadR = .95 * k; }, ease.back); h.mood = 'open'; await this.say('l9_b'); await tl.to(.7, k => { g.sad = 1 - k; }); this.sfx('friend'); music.calm(false);
    { const p = h.position; // high five: pose both raised arms, measure where the hands are, and hop the hero so that they really meet
      const A = h.arms[1], B = g.arms[0], za = A.rotation.z, zb = B.rotation.z, xb = B.rotation.x; A.hand.rotation.set(0, 0, 0); B.rotation.z = -2.65; B.rotation.x = 0; g.updateMatrixWorld(true); const b = B.localToWorld(V(-.2, -1.12, .04)), a = V(); let up5 = 2.65; for (; up5 > 1.5; up5 -= .05) { A.rotation.z = up5; h.updateMatrixWorld(true); A.fist.getWorldPosition(a); if (a.y <= b.y + .04) break; } /* he lowers his hand to the little truck and keeps both feet on the floor */ const D5 = up5 - 1.27; A.rotation.z = za; B.rotation.z = zb; B.rotation.x = xb;
      const p0 = p.clone(), mv = V(b.x - a.x - .36, 0, b.z - a.z + .1), up = Math.max(0, b.y - a.y);
      await tl.to(.34, k => { p.copy(p0).addScaledVector(mv, k); h.j.y = up * k; h.j.spreadR = .95 + D5 * k; g.five = k; }, ease.out); this.sfx('okay'); this.fx.emit('star', b.clone().add(V(-.2, .1, -.5)), 12, { color: 0xffe066, v: 7, size: .4, g: 2, life: .8 }); this.cam.shake = .3; await tl.wait(.55);
      tl.to(.4, k => { p.copy(p0).addScaledVector(mv, 1 - k); h.j.y = up * (1 - k); g.five = 1 - k; h.j.spreadR = (.95 + D5) * (1 - k); }); }
    g.dance = 1; this.sfx('win'); this.fx.confetti(p.clone().setY(3), 120); await dance(h, this, 2); this.done(true);
  }
  update(dt) {
    this.dt = dt;
    { const f = this.s.fog, T = THEMES[this.level.theme].fog, d = this.arena.end.distanceTo(this.cam.pos); f.near = Math.max(T[1], d + 4); f.far = Math.max(T[2], f.near + 45); } // the goal never fades away
    this.world.follow(this.closeup ? this.hero.position : this.cam.target.clone().setY(this.level.vertical || this.level.mode === 'tower' ? this.cam.target.y : 0)); this.arena.update(dt); this.placeJone(); if (this.state === 'edit') this.glance(dt); this.jone.talk = voice.speaking && voice.who === 'j' ? .2 : 0;
    if (this.state === 'edit' && !this.panel.drag) { this.idle += dt; if (this.idle > 13) { this.idle = 0; const P = this.panel; if (P.hint) this.guide(true); else if (P.bad && P.bad.type !== 'short') P.point('bad'); else if (P.full() || (this.stage.need && flatten(P.prog).length >= this.stage.need.length)) P.point('go'); else if (!P.nextSlot()) P.point('go'); else P.point('drag', this.stage.palette.length === 1 || !flatten(P.prog).length ? this.stage.palette[0] : null); this.say(this.advice()); } }
  }
  destroy() { super.destroy(); this.panel.destroy(); this.hud.destroy(); }
}
