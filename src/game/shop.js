// One workshop: look at the problem, build, test, fix. The rules live in shops.js, the sets in rigs-*.js.
import { THREE, view, applyOffset, fit, picture } from '../core/gfx.js'; import { Scene, onCanvas, near, pickAt } from './scene.js'; import { THEMES, backdrop, ground, decorate } from '../models/world.js'; import { Kit, MAT } from '../core/gfx.js';
import { Hero, PAINTS, dance, resetPose } from '../models/hero.js'; import { Jone } from '../models/cast.js'; import { gadget } from '../models/gadgets.js'; import { makeRound, startPlan, apply, inStock } from './shops.js'; import { rng, ease } from '../core/time.js'; import { save } from '../core/save.js'; import { voice } from '../core/voice.js'; import { music } from '../core/audio.js'; import { Tray } from '../ui/tray.js'; import { Hud } from '../ui/hud.js'; import { RIGS, PARTS, partModel } from './rigs.js'; import { Hunt } from './rig-find.js'; import { fitsAsk } from './shops.js';
const FAIL = ['a_f1', 'a_f2', 'a_f3', 'a_f4', 'a_f5'], OK = ['ok1', 'ok2', 'a_ok1', 'a_ok2']; let failN = Math.floor(Math.random() * 5);
const W0 = s => s.W.kind === 'slots' && s.R.start && s.plan.every((x, i) => x === s.R.start[i]); // "will this hold? try it!"
export class Shop extends Scene {
  constructor(game, W, idx = 0, free = false) {
    super(game); this.W = W; this.idx = idx; this.free = free; const T = this.T = THEMES[W.theme], r = rng(W.key.length * 31 + W.key.charCodeAt(0)); this.world = backdrop(this.s, T, r); this.s.add(ground(T)); this.r = r;
    if (W.key !== 'find') { const k = new Kit(), wet = !!T.water; if (!wet) { (W.key === 'length' ? [-9.5, -5.5, 5.5, 9.5] : [-9.5, -5, 0, 5, 9.5]).forEach((x, i) => decorate(k, T, r, x + r.r(-.6, .6), -9 - (i % 2) * 2, true)); [-7.5, -4.6, 4.6, 7.5].forEach((x, i) => decorate(k, T, r, x, -6 - i % 2, false)); } [-13, -6.5, 6.5, 13].forEach(x => decorate(k, T, r, x + r.r(-1, 1), -16, true)); this.s.add(k.mesh(MAT.toy, true, true)); }
    const h = this.hero = this.actor(new Hero(PAINTS[save.d.paint].c)); h.setRobot(1); this.jone = this.actor(new Jone(-1)).noShadow();
    this.hud = new Hud({ home: () => game.askHome(), repeat: () => this.repeat(), pips: idx === 3 || (free && !save.d.turn) ? 0 : W.n }); this.hud.stage(idx);
    this.tray = new Tray(document.getElementById('panel'), { go: () => this.go(), step: d => this.change({ kind: 'step', d }), part: (id, at) => this.change({ kind: 'part', id, at }), undo: at => this.change({ kind: 'undo', at }), pad: id => this.beat(id), listen: () => this.listen(), draw: v => { this.idle = 0; this.rig.draw(v); }, fire: v => { this.plan = v; this.go(); }, touch: () => this.touched(), name: id => this.nameIt(id) });
    onCanvas(this, { pointerdown: e => { this.touched(); if (this.state === 'hunt') return near(e, this.jone) ? this.repeat() : this.hunted(e); if (this.state !== 'edit') return; const g = W.kind === 'pull' && this.rig.grip(e); if (g) return this.tray.pullFrom(e, g); if (W.kind === 'seek') { const q = this.rig.poke(e); return q ? this.seek(q) : this.pet(e); } const m = this.rig.poke(e); if (m) return m.kind === 'pad' ? this.beat(m.id) : this.change(m); const A = this.rig.agu; if (pickAt(e, [A]) || (!this.pet(e) && near(e, A))) this.squeeze(A); } }); this.setup(idx); music.play(W.song, true);
  }
  setup(i) {
    this.idx = i; const W = this.W, replay = this.free || i === 3 || save.d.shop[W.key]; this.R = makeRound(W, i, replay ? rng((Date.now() & 0xfffff) + i) : null); this.plan = startPlan(W, this.R); this.fails = 0; this.bad = -1; this.failed = null; this.tray.stale = false; this.idles = 0; this.moved = this.used = false; this.idle = 0; this.state = 'intro'; this.lastHint = null;
    if (this.rig) this.rig.destroy(); resetPose(this.hero); this.hero.setRobot(1); this.hero.visible = true; this.hero.scale.setScalar(1); this.hero.rotation.set(0, 0, 0); const g = this.rig = new RIGS[W.key](this, this.R); g.build(); g.place(this.plan, false); g.home();
    const pics = {}; if (W.kind === 'seek') this.R.asks.forEach(a => { if (a.kind) a.pics = [...new Set(this.R.items.filter(q => fitsAsk(a, q)).map(q => q.id))].slice(0, 3); }); for (const id of W.kind === 'pads' ? ['a', 'b', 'c'] : W.kind === 'seek' ? this.R.asks.flatMap(a => a.pics || (a.id ? [a.id] : [])) : [...new Set([...(this.R.parts || []), ...(this.R.start && W.kind !== 'tiles' && W.kind !== 'step' ? this.R.start.filter(Boolean) : [])])]) { const v = PARTS[W.key][id].view, m = v?.unit && Math.max(...this.R.parts.map(q => +q[1])); pics[id] = picture(W.key + id + (m || ''), () => partModel(W.key, id), m ? { ...v, wide: v.unit * (m + .15) } : v); } this.tray.open(W, this.R, pics, Object.fromEntries(Object.entries(PARTS[W.key] || {}).map(([k, p]) => [k, p.name]))); this.draw(); this.layout(); this.refit = false; this.cam.set(this.shot()); this.placeJone(true);
  }
  shot() { const f = this.rig.frame(); return fit(f.pts, f.dir, { margin: f.margin ?? .06 }); }
  layout() {
    if (this.hs) { view.panel = 0; view.top = view.h <= 700 ? 100 : 136; applyOffset(); this.cam.set(this.hs.frame()); return; } this.tray.layout(); if (this.state === 'won') { applyOffset(); return; } view.panel = this.tray.height; view.top = view.h <= 700 ? 100 : 136; applyOffset(); if (!this.rig) return; if (this.state === 'edit') this.cam.go(this.tl, this.shot(), .3); else this.refit = true;
  }
  placeJone(now) {
    const c = this.cam, f = new THREE.Vector3().copy(c.target).sub(c.pos).normalize(), rt = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(rt, f), d = 7, th = Math.tan(c.fov * Math.PI / 360) * d, tw = th * view.w / view.h, s = Math.min(.58, tw * .24) * (view.h <= 700 ? .8 : 1), y = 1 - (view.top + 8) / view.h * 2 - 1.1 * s / th + (view.panel - view.top) / view.h * -1; // her helmet just under the speech bubble
    const p = c.pos.clone().addScaledVector(f, d).addScaledVector(rt, tw * .76 * (this.rig.side || -1)).addScaledVector(up, th * y); if (this.rig.demoing) p.copy(this.rig.demoing); this.jone.position.lerp(p, now ? 1 : 1 - Math.exp(-7.7 * (this.dt || .0167))); this.jone.lookAt(c.pos); this.jone.pad.rotation.y = this.rig.side > 0 || this.rig.demoing ? Math.PI : 0; // her pole comes from the nearer edge of the picture
    this.jone.scale.setScalar(this.rig.demoing ? 1.15 : s);
  }
  // some tasks speak about what is there at the start ("too many", "will the butter hold?"): once the child has changed it, they are no longer true
  task() {
    const { W, R, plan: p } = this; if (R.start && ['slots', 'pile', 'step'].includes(W.kind) && JSON.stringify(p) !== JSON.stringify(startPlan(W, R))) return W.kind === 'slots' && !p.every(Boolean) ? 'w_empty' : W.kind === 'pile' && !p.length ? 'w_none' : 'w_go';
    return this.W.kind === 'seek' ? this.askNow() : this.W.line ? this.W.line(this.R) : this.idx === 3 && !this.free ? this.W.t[3] : this.W.t[Math.min(this.idx, 3)];
  }
  repeat() { if (this.state === 'hunt') return this.say(`w_${this.W.key}_find`); if (this.state === 'edit') { this.touched(); const p = this.ask(), n = this.asked; if (this.W.kind === 'pads') p.then(() => { if (this.state === 'edit' && n === this.asked && !this.plan.length) this.listen(); }); } }
  // say the task (or the last hint); a new player then gets the short lesson, unless somebody asked again meanwhile
  ask() { const n = this.asked = (this.asked || 0) + 1; return this.say(this.lastHint || this.task()).then(() => { if (n === this.asked && !this.fails && !this.free && this.W.kind !== 'pads' && this.W.kind !== 'seek') this.lesson(n); }); }
  resume() { this.intro = false; if (this.state === 'edit' && this.used !== null) this.ask(); else if (this.state === 'hunt') this.repeat(); }
  async run() {
    const last = this.idx === 3 ? 3 : this.W.n - 1; await this.arrive();
    if (this.free) for (let n = 1; ; n++) { await this.round(); if (save.d.turn && n >= this.W.n) { this.game.whatDone(); return true; } this.again = n; this.hud.stage(n); await this.game.blink(() => this.setup(Math.floor(Math.random() * this.W.n))); } // "What if?": no end, leave by the home button. During a limited turn it is as long as the workshop itself, then it counts as one level
    for (let i = this.idx; ; i++) { if (i > this.idx) await this.game.blink(() => this.setup(i)); await this.round(); if (i >= last) return true; }
  }
  // he jumps in, turns his empty back to us, and the tool for this job snaps on
  async arrive() {
    const h = this.hero, tl = this.tl, p = h.position.clone(), ry = h.rotation.y; h.position.y = p.y + 6; await tl.to(.4, k => { h.position.y = p.y + 6 * (1 - k); }, ease.in); this.sfx('land'); this.cam.shake = .4; this.fx.emit('puff', p, 12, { v: 5, dir: [0, .1, 0], size: .7, g: -.5, life: .5 }); tl.to(.3, k => { h.j.sq = .7 + .3 * k; }, ease.back);
    if (this.idx < 3 && !this.free) this.said = this.W.key === 'find' ? this.say('a_hello') : this.say(`w_${this.W.key}_in`).then(() => (this.rig.g && !this.game.paused && !this.tl.dead ? this.say(`w_${this.W.key}_g`) : null)); await tl.wait(.35);
    const back = Math.PI * .86, tool = this.W.hunt && !this.free && this.idx < 3 ? await this.hunt() : null; await tl.to(.35, k => { h.rotation.y = ry + (back - ry) * k; }); const t = tool || gadget(this.W.gadget); t.visible = false; h.attach(t); h.updateMatrixWorld(true); t.visible = true; this.sfx('whoosh');
    await tl.to(.4, k => { t.position.set(0, 2.6 * (1 - k), -2.2 * (1 - k)); t.rotation.z = (1 - k) * 5; }, ease.in); t.position.set(0, 0, 0); t.rotation.z = 0; this.sfx('crush'); this.sfx('go'); this.cam.shake = .35; const v = t.getWorldPosition(new THREE.Vector3()); this.fx.emit('star', v, 12, { color: 0xffe066, v: 5, size: .32, g: 2, life: .6 }); tl.to(.25, k => { h.j.sq = .84 + .16 * k; }, ease.back); await tl.wait(.45); await tl.to(.4, k => { h.rotation.y = back + (ry - back) * k; });
  }
  // a short search: which of these things do we need for this job? The right one becomes the tool on his back.
  async hunt() {
    await this.said; this.said = null; let H; await this.game.blink(() => { H = this.hs = new Hunt(this, this.W); view.panel = 0; applyOffset(); this.cam.set(H.frame()); this.placeJone(true); }); this.miss = this.idles = 0; this.state = 'hunt'; this.idle = 0; this.say(`w_${this.W.key}_find`); await new Promise(r => { this.huntDone = r; }); this.state = 'intro'; voice.stop(); await H.found(); const t = H.tool; t.removeFromParent();
    await this.game.blink(() => { H.destroy(); this.hs = null; t.position.set(0, 0, 0); t.scale.setScalar(1); this.layout(); this.cam.set(this.shot()); this.placeJone(true); }); return t;
  }
  hunted(e) { const H = this.hs, o = H.pick(e); if (!o || o.busy) return; if (o === H.right) return this.huntDone(); H.wrong(o); if (++this.miss >= 2) H.hint = true; const n = this.asked = (this.asked || 0) + 1; this.say('f_no').then(() => { if (this.state === 'hunt' && n === this.asked) this.say(`w_${this.W.key}_name`); }); }
  // one request after another; a wrong thing just wobbles, and after two misses the right one starts to hop
  askNow() { const q = this.W.asked(this.R, this.plan), a = q && this.R.asks[q.i]; return a && `f_${a.c || a.kind || a.id}`; }
  async seek(m) {
    if (!m) return; const { W, R, rig } = this; if (m.kind === 'agu') { if (rig.agu.busy) return; const A = rig.agu; A.busy = true; this.sfx('giggle'); if (!voice.speaking) this.say('w_find_v'); await rig.arc(A, A.position.clone(), .9, .5, 6.283); A.rotation.z = 0; A.busy = false; return; }
    if (this.intro) { this.intro = false; const q = W.asked(R, this.plan); if (!q.left.includes(m.at)) return this.say(this.askNow()); } // eager fingers skip the story
    const q = W.asked(R, this.plan); if (!q) return; if (!q.left.includes(m.at)) { this.miss = (this.miss || 0) + 1; rig.wrong(m.at); this.say('f_no'); if (this.miss >= 2) rig.aim(q.left[0]); return; }
    this.miss = 0; rig.aim(null); this.used = true; this.plan = apply(W, R, this.plan, m); const nx = W.asked(R, this.plan), more = nx && nx.i === q.i; this.draw(); const fly = rig.take(m.at, q.got + 1); if (q.of > 1) this.say('n' + (q.got + 1), { quiet: true });
    if (!nx) { this.state = 'run'; await fly; await this.tl.wait(.3); return this.success(); } if (!more) { this.state = 'run'; await fly; this.sfx('okay'); await this.tl.wait(.35); this.state = 'edit'; this.idle = 0; this.say(this.askNow()); }
  }
  async round() {
    const R = this.R; await (this.said || null); this.said = null; this.tray.show(true); this.sfx('whoosh'); this.state = 'tell'; await this.rig.tell();
    const done = new Promise(r => { this.done = r; });
    if (this.W.kind === 'seek') { this.edit(); this.miss = 0; if (!this.idx && !this.free) { this.intro = true; this.say('w_find_in').then(() => { if (this.intro) { this.intro = false; this.say(this.askNow()); } }); } else this.say(this.askNow()); } else if (this.W.kind === 'pads') { music.hush(true); await this.say(this.task()); await this.listen(); } else { this.edit(); if (this.free) { if (!this.again) this.say('what_in'); } else this.ask(); } await done; return R;
  }
  // after the task: count together in round 1, only hops in round 2, nothing in round 3. A new player also sees what can be moved, never the answer.
  async lesson(n) {
    const free = () => n === this.asked && this.state === 'edit' && !this.used && !this.tray.drag; if (free() && this.idx < 2) await this.rig.count(!this.idx, free); if (this.idx || save.d.shop[this.W.key] || !free()) return;
    const m = this.W.next(this.R, this.plan); if (W0(this)) return this.tray.point('go'); if (['undo', 'tile'].includes(m.kind)) return this.guide(true); if (this.W.kind !== 'pull') return this.tray.tease();
    const N = this.R.n; await this.tl.to(1.8, (_, k) => { if (free()) { const v = N * Math.sin(k * Math.PI); this.tray.knob(v); this.rig.draw(v); } }); if (free()) { this.tray.knob(0); this.rig.draw(0); }
  }
  // Agurkėlis does not like being poked
  async squeeze(A) { if (A.busy) return; A.busy = true; this.sfx('giggle'); if (!voice.speaking && !this.poked) { this.poked = true; this.say('w_find_v'); } await this.tl.to(.5, k => { A.sq = 1 - .45 * Math.sin(k * Math.PI); }, ease.out); A.sq = 1; A.busy = false; }
  edit() { this.state = 'edit'; if (this.refit) { this.refit = false; this.cam.go(this.tl, this.shot(), .3); } this.idle = 0; this.tray.setMode('edit'); this.draw(); music.calm(true); }
  touched() { this.idle = this.idles = 0; this.tray.point(null); }
  stock() { const s = {}; (this.R.parts || []).forEach(id => { s[id] = (this.R.stock?.[id] ?? 99) - this.count(id); if (this.W.kind === 'pile' && this.R.slots > 1 && this.plan.length >= this.R.slots && !(this.bad >= 0 && this.plan[this.bad] !== id)) s[id] = 0; if (this.W.kind === 'slots' && this.plan.length > 1 && this.plan.every(Boolean) && !(this.bad >= 0 && this.plan[this.bad] !== id)) s[id] = 0; }); return s; }
  count(id) { return this.plan.filter(x => x === id).length; }
  draw(bad = -1) { this.tray.render(this.plan, this.stock(), bad); }
  // after a mistake: which place does a tapped part go to, is this plan the one that has just failed, and does the test button invite?
  aimBad(m) {
    const { W, R, plan: p } = this; if (!this.fails || !['slots', 'pile'].includes(W.kind)) return -1; const full = W.kind === 'slots' ? p.every(Boolean) : R.slots > 1 && p.length >= R.slots, f = this.failed;
    if (f && f.plan.length === p.length && p.every((x, i) => x === f.plan[i])) { this.bad = f.at; this.tray.stale = true; return f.at; }
    this.tray.stale = false; if (!full) { this.bad = -1; return -1; } if (this.free) { if (m.at != null) this.bad = m.at; else if (W.kind === 'slots') this.bad = this.lastAt ?? -1; return -1; }
    // the place just changed is right now: the mark moves on to the next wrong one, or goes away. Still wrong: the next tap may change it again, but only a test tells.
    const n = W.next(R, p), wrong = n.kind === 'undo' && (W.kind === 'slots' || W.judge(R, p).why === 'low') ? n.at : -1, mine = m.at ?? (W.kind === 'slots' ? this.lastAt : -1); this.bad = wrong; if (n.kind !== 'undo') return -1; if (this.fails < 2 && W.kind === 'slots' && wrong === mine) return -1; this.tray.stale = this.fails >= 2 || wrong >= 0; return wrong;
  }
  // every move of the child lands here
  change(m) {
    if (this.state !== 'edit') return; this.idle = this.idles = 0; this.used = true; this.lastHint = null; const { W, R } = this; let p = this.plan;
    if (m.kind === 'part' && W.kind === 'slots' && m.at == null && p.length === 1 && p[0]) { if (p[0] === m.id) return this.tray.nope(m.id); m = { ...m, at: 0 }; } // one place only: tapping another part swaps it
    if (m.kind === 'part' && W.kind === 'slots' && m.at == null && this.bad >= 0 && p.every(Boolean)) { if (p[this.bad] === m.id || this.stock()[m.id] <= 0) return this.tray.nope(m.id); m = { ...m, at: this.bad }; } // after a mistake a tapped part goes to the place that failed
    if (m.kind === 'part' && W.kind === 'slots' && m.at != null && p[m.at] === m.id) return this.tray.nope(m.id);
    if (m.kind === 'part' && W.kind === 'pile' && R.slots > 1 && p.length >= R.slots && this.bad >= 0) { const b = this.bad; if (p[b] === m.id || this.stock()[m.id] <= 0) return this.tray.nope(m.id); m = { ...m, at: b, swap: true }; } // full but too little: a tapped part takes the place of the small one
    if (m.kind === 'part' && W.kind === 'slots' && m.at != null && p[m.at]) p = apply(W, R, p, { kind: 'undo', at: m.at }); // dropped onto a full place: swap
    if (m.kind === 'part' && W.kind === 'pile' && R.slots === 1 && p.length) { if (p[0] === m.id) return this.tray.nope(m.id); p = []; }
    const q = m.swap ? p.map((x, i) => (i === m.at ? m.id : x)) : apply(W, R, p, m); if (!q || (W.kind === 'step' && q === p)) { m.id ? this.tray.nope(m.id) : this.sfx('bonk'); return; } if (W.kind === 'slots' && q) this.lastAt = q.findIndex((x, i) => x && x !== p[i]); this.plan = q; const again = this.aimBad(m); this.sfx(m.kind === 'undo' ? 'remove' : m.kind === 'step' ? 'step' : 'drop'); if (m.kind === 'part') this.nameIt(m.id); this.draw(again); this.rig.place(q, true, m); if (this.fails >= 2) this.guide(this.fails >= 3); else { this.tray.glow(null); this.rig.aim(null); } this.moved = W.kind === 'slots' ? q.every(Boolean) : W.kind !== 'pile' || q.length > 0;
  }
  // every part that can be picked is named out loud (planks by their length, buckets by their litres)
  nameIt(id) { const N = this.W.names; if (N && this.state === 'edit') this.say(typeof N === 'function' ? N(id) : 'w_m_' + id); }
  // glow the next useful move; `hand` also points at it
  guide(hand) {
    if (this.free) return; // playing around: nothing is wrong here
    const T = this.tray; let m = this.W.next(this.R, this.plan); if (m.kind === 'undo' && !this.showing && this.fails >= 4 && this.W.kind === 'slots' && this.bad === m.at) { const st = this.stock(), id = this.R.parts.find(id => st[id] > 0 && this.W.fits(this.R, m.at, id) === true); if (id) m = { kind: 'part', id, at: m.at }; } // after the demonstration: straight to the right part, it takes the marked place
    this.rig.aim(m.kind === 'tile' || m.kind === 'pick' ? m.at : null); const id = { go: 'go', part: m.id, undo: 'undo' + m.at, step: m.d < 0 ? 'down' : 'up', pull: 'pull', pad: m.id }[m.kind] || null; T.glow(id); if (hand && id) T.point(m.kind === 'pull' ? 'pull' + m.n : id);
  }
  async go() {
    if (this.state !== 'edit') return; const { W, R, plan, tray: T } = this; T.point(null); this.used = true; voice.stop(); this.hud.hush(); this.rig.aim(null);
    if (W.kind === 'slots' && plan.some(x => !x) || W.kind === 'pile' && !plan.length && !R.have) { this.sfx('bonk'); this.say(plan.some?.(Boolean) ? 'w_empty' : 'w_none'); if (this.fails) this.guide(true); else { T.track.classList.remove('nope'); void T.track.offsetWidth; T.track.classList.add('nope'); } return; }
    this.state = 'run'; this.still(); T.glow(null); T.setMode('run'); this.sfx('go'); music.calm(false); const res = W.judge(R, plan), full = !this.fails || this.free; this.rig.agu.calm(); await this.rig.test(plan, res, full); if (res.ok) return this.success(); await this.fail(res, full);
  }
  async fail(res, full) {
    const { W, R, tray: T, rig } = this, A = rig.agu, F = ++this.fails, line = W.key === 'bridge' && this.plan[res.at] === 'square' ? 'w_bridge_sq' : W.key === 'length' && R.slots > 1 ? (res.why === 'high' ? 'w_length_high2' : this.plan.length < R.slots ? 'w_length_add' : 'w_length_low2') : `w_${W.key}_${res.why === 'high' ? 'high' : W.swap && this.plan.length >= R.slots ? 'swap' : 'low'}`; this.lastHint = line; this.sfx('wrong');
    // 1st: the joke. 2nd: a shrug, looking at the wrong thing. 3rd: he helps. From the 4th: Žybsnis shows how.
    if (full) await this.say(FAIL[failN++ % FAIL.length]); else if (F === 2) { A.slip = 0; A.point = -1; A.mood = 'smile'; await Promise.all([this.say('a_shrug'), this.tl.to(.8, (_, k) => { A.rotation.z = Math.sin(k * 6) * .12; })]); A.point = null; A.rotation.z = 0; } else await this.tl.wait(.25);
    music.calm(true); if (W.kind === 'pads') this.plan = []; await rig.reset(this.plan); rig.rest(); rig.place(this.plan, false); if (W.kind === 'pull') { T.mark(this.plan); T.knob(0); this.plan = 0; }
    if (line === 'w_bridge_sq' && !this.demoed) { this.demoed = true; this.state = 'show'; await rig.demo(); }
    const dead = W.kind === 'pile' && R.slots > 1 && res.why === 'low' && this.plan.length >= R.slots, at = this.bad = W.kind === 'slots' ? res.at : dead ? W.next(R, this.plan).at : -1; this.failed = at >= 0 ? { plan: [...this.plan], at } : null; T.stale = W.kind === 'slots'; // the wrong piece is marked at once
    if (F >= 4 && !this.free) { this.state = 'show'; if (W.kind === 'pads') { await this.say('b_show'); await this.listen(); return this.guide(true); } this.say('b_show'); await this.show(); }
    if (W.kind === 'pads') { this.state = 'tell'; await this.say(line); await this.listen(); if (F >= 2) this.guide(F >= 3); return; }
    this.edit(); this.draw(at); if (this.free) return; if (F >= 2) this.guide(F >= 3); else if (W.kind === 'tiles') { const n = W.next(R, this.plan); if (n.kind === 'tile') rig.aim(n.at); } // "turn this piece": the frame says which one
    if (F === 3) { A.point = 1; await this.say('a_point'); A.point = null; if (this.state !== 'edit' || this.lastHint !== line) return; } this.say(line);
  }
  // Žybsnis builds the answer, holds it for a moment, then gives the pieces back
  async show() {
    const { W, R } = this, mine = this.plan; if (W.kind === 'pads') return; let p = mine; this.hero.mood = 'open'; for (let i = 0; i < 24; i++) { const m = W.next(R, p); if (m.kind === 'go') break; this.plan = p; this.showing = true; this.guide(false); this.showing = false; p = apply(W, R, p, m); this.plan = p; this.draw(); if (m.kind === 'pull') { for (let v = 0; v <= m.n; v += .25) { this.tray.knob(v); this.rig.draw(v); await this.tl.wait(.04); } break; } this.rig.place(p, true, m); this.sfx('drop'); await this.tl.wait(.55); }
    await this.tl.wait(1.1); this.plan = mine; if (W.kind === 'pull') { this.rig.draw(0); this.tray.knob(0); } else this.rig.place(mine, false); this.draw(); this.tray.glow(null);
  }
  /* drums: listen, then repeat */
  async listen() {
    if (this.state === 'run' || this.state === 'listen') return; this.state = 'listen'; this.tray.setMode('listen'); this.tray.point(null); this.plan = []; this.rig.place([], false); await this.tl.wait(.3); const S = this.R.seq; for (let i = 0; i < S.length; i++) { this.hit(S[i], i, true); await this.tl.wait(this.R.hide && (i + 1) % this.R.hide === 0 ? .8 : .52); } await this.tl.wait(.15); this.edit();
  }
  hit(id, i, show) { const b = this.tray.bits[id]; if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 190); } this.rig.beat(id, i, show); }
  async beat(id) {
    if (this.state !== 'edit') return; this.touched(); this.used = true; this.plan = apply(this.W, this.R, this.plan, { kind: 'pad', id }); const n = this.plan.length - 1, res = this.W.judge(this.R, this.plan); this.hit(id, n, false); if (res.why) { this.state = 'run'; this.still(); this.tray.setMode('run'); await this.tl.wait(.35); const full = !this.fails || this.free; await this.rig.test(this.plan, res, full); return this.fail(res, full); }
    if (res.ok) { this.state = 'run'; this.still(); this.tray.setMode('run'); await this.tl.wait(.45); await this.rig.test(this.plan, res, true); return this.success(); } if (this.fails >= 2) this.guide(this.fails >= 3);
  }
  async success() {
    music.hush(false);
    const last = this.idx === 3 || this.idx === this.W.n - 1, W = this.W, h = this.hero; this.state = 'won'; const fresh = !this.free && !save.d.shop[W.key]; if (!this.free) this.game.solvedShop(W, this.idx, last); voice.stop(); this.sfx('okay'); this.hud.stage(this.free ? (this.again || 0) + 1 : this.idx + 1); await this.rig.win(this.plan); this.sfx('win'); const p = h.position.clone(); this.fx.confetti(p.clone().add(new THREE.Vector3(0, 2, 1)), 70); this.tray.show(false); { const a = view.panel; this.tl.to(.5, k => { view.panel = a * (1 - k); applyOffset(); }); view.panel = 0; const s = this.shot(); view.panel = a; this.cam.go(this.tl, s, .5); }
    const v = this.say(OK[(this.idx + W.key.length) % 4]); const d = dance(h, this, 1); if (!this.free && !last) { await Promise.all([v, d]); this.done(); return; }
    await Promise.all([v, d]); if (W.key === 'bridge' && !this.demoed && fresh) { this.demoed = true; await this.rig.demo(); } this.close = true; await this.rig.joke(); await this.tl.wait(.5); this.close = false; this.done();
  }
  // for the last joke the camera moves in and follows him
  zoom(dt) { const a = this.rig.agu.position, f = this.rig.frame(), xs = f.pts.map(p => p[0]), lo = Math.min(...xs) + 1.5, hi = Math.max(...xs) - 1.5, x = Math.max(lo, Math.min(hi, a.x)), y = Math.min(a.y, 3.5), z = Math.max(-3, Math.min(2.5, a.z)), s = fit([[x - 2.1, y, z], [x + 2.1, y, z], [x, y + 2.7, z], [x, y - .4, z + .6]], [f.dir[0] * .5, .24, 1], { margin: .02 }), k = Math.min(1, dt * 3.2); this.cam.pos.lerp(s.pos, k); this.cam.target.lerp(s.target, k); this.cam.fov += ((s.fov || 42) - this.cam.fov) * k; }
  update(dt) {
    this.dt = dt; if (this.close) this.zoom(dt);
    this.world.follow(this.cam.target.clone().setY(0)); this.rig.tick(dt); if (this.hs) { this.hs.tick(dt); if (this.state === 'hunt' && (this.idle += dt) > 11) { this.idle = 0; if (this.idles++ > 0) this.hs.hint = true; this.say(`w_${this.W.key}_${this.idles > 1 ? 'name' : 'find'}`); } } this.placeJone(); this.jone.talk = voice.speaking && voice.who === 'j' ? .2 : 0; const A = this.rig.agu; if (voice.speaking && voice.who === 'a') A.talk = .15; if (this.rig.g) this.rig.g.talk = voice.speaking && voice.who === 'g' ? .2 : 0; this.hero.mood = voice.speaking && voice.who === 'b' ? (Math.sin(this.t * 20) > 0 ? 'open' : 'smile') : this.hero.mood;
    if (this.state === 'edit' && !this.tray.drag) { this.idle += dt; if (!this.toldGo && this.moved && !this.idx && !this.fails && !this.free && this.idle > 2.6) { this.toldGo = true; this.tray.point('go'); this.say('w_go'); } // whether it is right or not: that is what testing is for
      if (this.idle > 12) { this.idle = 0; const n = ++this.idles, W = this.W, S = W.kind === 'seek', still = () => this.state === 'edit' && this.idles === n; this.say(this.lastHint || this.task()).then(() => { if (!still() || S || this.free) return; if (n === 1) this.rig.count(true, still); else if (n === 2) this.tray.tease(); }); if (n >= 3 || (S && n >= 2) || this.fails >= 3) this.guide(true); } }
  }
  destroy() { super.destroy(); this.rig.destroy(); this.hs && this.hs.destroy(); this.tray.destroy(); this.hud.destroy(); }
}
