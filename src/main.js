import './ui/style.css'; import { THREE, initRenderer, resize, view, U, applyOffset, renderer, camera } from './core/gfx.js'; import { audio, music, sfx } from './core/audio.js'; import { voice } from './core/voice.js'; import { save } from './core/save.js'; import { LITE } from './core/look.js'; import { Title, Garage, WorldMap, Party } from './game/hub.js'; import { Drive } from './game/drive.js'; import { Transform } from './game/transform.js'; import { Code } from './game/code.js'; import { LEVELS } from './game/levels.js'; import { Shop } from './game/shop.js'; import { SHOPS, shop } from './game/shops.js'; import { STOPS, isOpen, nextStop } from './game/stops.js'; import { solve, run } from './game/sim.js'; import { sheet, button } from './ui/hud.js'; import { Seek } from './seek/stage.js'; import { SeekMap } from './seek/map.js'; import { PLACES, levelOf, placeOf, COUNT } from './seek/places.js'; import { endless, grade } from './seek/level.js'; import { talk } from './seek/talk.js';
const app = document.getElementById('app'), wipeEl = document.querySelector('#wipe i');
const game = {
  fps: 0, scene: null, flow: 0, speed: 1, paused: false, offset: applyOffset,
  async swap(make) {
    const id = this.flow; await wipe(false); if (id !== this.flow) return null; voice.stop(); voice.hush(); document.querySelectorAll('.veil').forEach(v => v.remove()); this.sheet = null; this.paused = false; if (this.scene) { this.scene.destroy(); this.scene = null; } let s; try { s = this.scene = make(); } catch (e) { console.error(e); throw e; } renderer.shadowMap.needsUpdate = true; s.tick(.016); Promise.race([s.ready, new Promise(r => setTimeout(r, s.ready ? 5000 : 0))]).then(() => requestAnimationFrame(() => id === this.flow && wipe(true))); return s;
  },
  title() { this.flow++; return this.swap(() => new Title(this)); }, garage() { if (save.d.turn) return this.title(); this.flow++; return this.swap(() => new Garage(this)); }, map(from) { if (save.d.turn) return this.title(); this.flow++; return this.swap(() => new WorldMap(this, from === true ? 0 : from)); },
  askHome(back = () => this.map(this.level)) { if (this.sheet) return; this.paused = true; voice.stop(); const s = this.sheet = sheet('<div class="row"></div>', 'ask'); const end = () => { s.remove(); this.sheet = null; this.paused = false; }; s.querySelector('.row').append(button('round red', 'home', 'Į žemėlapį', () => { end(); back(); }), button('round green', 'play', 'Tęsti', () => { end(); this.scene.resume && this.scene.resume(); })); },
  // optional harder puzzle for a finished level
  async star(n) { const id = ++this.flow, L = LEVELS[n - 1], ok = () => id === this.flow; this.level = n; let s = await this.swap(() => new Code(this, L, 3)); if (!s || !ok()) return; await s.run(); if (!ok()) return; s = await this.swap(() => new Party(this, L, true, true)); if (!s || !ok()) return; const r = await s.run(); if (!ok()) return; if (save.d.turn) return this.turnNext(); if (r === 'again') this.star(n); else this.map(n); },
  // ---------- turns (ui/turns.js): only the next level, and after the last one the title screen is locked
  turnOn(i, track, n) { save.use(i); if (track) { save.d.turn = { track, left: n, total: n }; save.d.set.turn = { track, n }; save.put(); } if (save.d.turn.track === 'both') this.title(); else this.turnGo(save.d.turn.track); },
  turnOff() { for (const p of save.who) p.turn = null; save.put(); this.title(); },
  turnTick() { const T = save.d.turn; if (T?.left) T.left--; },
  // during a turn a star or a "what if" only comes up for a child whose grown-up allowed them. The star belongs to the level just played and costs nothing, even after the last one; "what if" counts as a level
  turnExtra(r) { const T = save.d.turn; return !!(T && save.d.extra && (r === 'star' || T.left)); },
  whatDone() { this.turnTick(); save.d.bolts += 3; save.put(); },
  turnGo(track) {
    const T = save.d.turn; if (!T?.left) return this.title(); if (track === 'seek') return this.seek(this.seekNext());
    const k = nextStop(), times = s => (s.W ? save.d.shop : save.d.done)[s.sid] || 0, s = k >= 0 ? STOPS[k] : STOPS.reduce((a, b) => (times(b) < times(a) ? b : a)); // all done: the one he has played least
    return s.W ? this.shop(s.sid) : this.play(s.sid);
  },
  turnNext(r, sid) { if ((r === 'star' || r === 'what') && this.turnExtra(r)) return typeof sid === 'number' ? this.star(sid) : this.shop(sid, r); const T = save.d.turn; return T.left && T.track !== 'both' ? this.turnGo(T.track) : this.title(); },
  // progress is stored the moment the last puzzle is solved, so leaving during the celebration loses nothing
  solved(n, i) { if (i === 3) { save.d.star[n] = 1; save.d.bolts += 25; save.put(); } else if (i === 2) { this.turnTick(); save.d.done[n] = (save.d.done[n] || 0) + 1; save.d.bolts += 10; save.put(); } },
  // a workshop: rounds in one go, then the badge party. mode: undefined, 'star' (harder) or 'what' (free play, everything may go wrong)
  async shop(key, mode) {
    const id = ++this.flow, W = shop(key), fresh = !save.d.shop[key], ok = () => id === this.flow; this.level = key; save.d.plays++; save.put(); const s = await this.swap(() => new Shop(this, W, mode === 'star' ? 3 : 0, mode === 'what')); if (!s || !ok()) return; await s.run(); if (!ok()) return;
    const p = await this.swap(() => new Party(this, W, fresh, mode === 'star')); if (!p || !ok()) return; const r = await p.run(); if (!ok()) return; if (save.d.turn) return this.turnNext(r, key); if (r === 'map' || r === 'next') this.map(key); else this.shop(key, r === 'again' ? undefined : r);
  },
  solvedShop(W, i, last) { if (i === 3) { save.d.wstar[W.key] = 1; save.d.bolts += 25; } else { save.d.bolts += last ? 10 : 3; if (last) this.turnTick(); if (last) save.d.shop[W.key] = (save.d.shop[W.key] || 0) + 1; } save.put(); this.scene.hud?.addBolt(0); },
  // ---------- the searching mode: its own map, 60 levels in ten places, then surprises without end (id 0)
  seekMap(from) { if (save.d.turn) return this.title(); this.flow++; return this.swap(() => new SeekMap(this, from)); },
  async seek(id) {
    const f = ++this.flow, ok = () => f === this.flow, s = await this.swap(() => new Seek(this, id, grade(id ? levelOf(id) : endless(Math.random, save.d.more), save.d.hard, save.d.lit))); if (!s || !ok()) return; const r = await s.run(); if (!ok()) return; if (save.d.turn) return this.turnNext();
    if (r === 'again') this.seek(id); else if (r === 'map') this.seekMap(id); else if (!id || id < COUNT) this.seek(id && id + 1); else if (this.seekAll()) this.seek(0); else this.seekMap(id);
  },
  seekAll() { for (let i = 1; i <= COUNT; i++) if (!save.d.seek[i]) return false; return true; },
  // one path from 1 to 60: a level opens when the one before it is done. What somebody has done already stays open
  seekOpen(id) { return save.d.unlock || save.d.set.unlock || (id ? id === 1 || !!save.d.seek[id - 1] || !!save.d.seek[id] : this.seekAll()); },
  seekNext() { for (let i = 1; i <= COUNT; i++) if (!save.d.seek[i]) return i; return 0; },
  seekPlace(i) { for (let q = 1; q <= 6; q++) if (!save.d.seek[i * 6 + q]) return false; return true; },
  // stored the moment the last thing is in its box. Returns what was won: bolts, and the sticker when a place has just been finished
  seekDone(id) { const D = save.d, first = id && !D.seek[id], i = PLACES.indexOf(id ? placeOf(id) : null), had = i >= 0 && this.seekPlace(i), bolts = first ? 10 : id ? 3 : 5; this.turnTick(); if (id) D.seek[id] = (D.seek[id] || 0) + 1; else D.more++; D.bolts += bolts; D.plays++; save.put(); return { bolts, sticker: !had && i >= 0 && this.seekPlace(i) ? PLACES[i].sticker : null }; },
  // a quick blink inside one scene, while the set is rebuilt
  async blink(fn) { const id = this.flow, s = this.scene, gone = () => id !== this.flow || s !== this.scene || s.tl.dead; if (gone()) return new Promise(() => {}); await wipe(false); if (gone()) return new Promise(() => {}); fn(); renderer.shadowMap.needsUpdate = true; this.scene.tick(.016); requestAnimationFrame(() => wipe(true)); await this.scene.tl.wait(.25); },
  async play(n, from = 0) {
    const id = ++this.flow, L = LEVELS[n - 1], fresh = !save.d.done[n], ok = () => id === this.flow; this.level = n;
    for (let i = from; i < 3; i++) { let s = await this.swap(() => new Drive(this, L, i)); if (!s || !ok()) return; await s.run(); if (!ok()) return; save.d.plays++; save.put(); if (i === 0) { s = await this.swap(() => new Transform(this, L)); if (!s || !ok()) return; await s.run(); if (!ok()) return; } s = await this.swap(() => new Code(this, L, i)); if (!s || !ok()) return; await s.run(); if (!ok()) return; }
    const p = await this.swap(() => new Party(this, L, fresh)); if (!p || !ok()) return; const r = await p.run(); if (!ok()) return; if (save.d.turn) return this.turnNext(r, n); if (r === 'again') this.play(n); else if (r === 'star') this.star(n); else this.map(n);
  },
};
let wt = 0;
function wipe(open) { if (LITE) return fade(open);  return new Promise(r => { const D = Math.hypot(view.w, view.h) * 1.05, me = ++wt, t0 = performance.now(), T = 330 / game.speed; const f = () => { if (me !== wt) return r(); const k = Math.min(1, (performance.now() - t0) / T), e = open ? k * k : (1 - k) * (1 - k), d = D * e; wipeEl.style.cssText = `width:${d}px;height:${d}px;box-shadow:0 0 0 ${D}px #12305f;visibility:${open && k >= 1 ? 'hidden' : 'visible'}`; if (k < 1) requestAnimationFrame(f); else r(); }; f(); }); }
// low look: a plain fade, the closing circle repaints the whole screen
function fade(open) { return new Promise(r => { const me = ++wt, W = wipeEl.parentNode, T = 180 / game.speed; W.style.cssText = `background:#12305f;visibility:visible;opacity:${open ? 0 : 1};transition:opacity ${T}ms`; setTimeout(() => { if (me === wt && open) W.style.visibility = 'hidden'; r(); }, T + 20); }); }
function fitApp() { if (document.activeElement?.tagName === 'INPUT') return; /* the keyboard is up: the picture behind keeps its size */ const W = innerWidth, H = innerHeight; const w = Math.min(W, H * .8); app.style.width = w + 'px'; resize(w, H); if (game.scene) game.scene.resize(); }
const turned = matchMedia('(orientation:landscape) and (max-height:520px)'); turned.addEventListener?.('change', () => { if (turned.matches) voice.stop(); });
let last = 0, slow = 0, frames = 0, rounds = 0, calm = 0;
// a = seconds per frame, over the last 60 frames or 4 seconds. Sharpness follows the speed; a chosen look is never swapped for the other one.
const native = Math.min(window.devicePixelRatio || 1, 2);
function adapt(a) {
  rounds++; const to = d => { view.dpr = d; fitApp(); };
  if (LITE) { const least = Math.min(1, native) * .6; if (a > .03 && view.dpr > least) { calm = -1; to(Math.max(least, view.dpr - .2)); } else if (a < .0185 && calm >= 0 && ++calm >= 3 && view.dpr < Math.min(native, 1.5)) { calm = 0; to(Math.min(native, 1.5, view.dpr + .25)); } return; }
  if (a > .026 && view.dpr > 1) return to(Math.max(1, view.dpr - .35)); const S = save.d.set; if (S.look === 'high') return;
  if (a > .036 && rounds > 1) { if (view.dpr > .8) to(.8); else if (!S.slow) { S.slow = true; save.put(); if (game.scene instanceof Title && kept()) location.reload(); } } // too slow even so: the low look from now on
}
const kept = () => { try { return JSON.parse(localStorage.getItem('burzgis1')).set.slow === true; } catch { return false; } };
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (document.hidden || !game.scene || game.paused || turned.matches) return; const dt = Math.min(.1, raw) * game.speed; U.time.value += dt;
  try { game.scene.tick(dt); } catch (e) { console.error(e); }
  if (raw < 2) { slow += raw; if (++frames === 60 || (slow > 4 && frames > 7)) { const a = slow / frames; game.fps = Math.round(1 / a); frames = slow = 0; if (!game.lock && !game.scene.flat) adapt(a); } }
}
let wl = null; const wake = async () => { try { wl = await navigator.wakeLock?.request('screen'); } catch { /* optional */ } };
async function boot() {
  try { initRenderer(document.getElementById('gl')); } catch { document.querySelector('#load p').textContent = 'Šis įrenginys nepalaiko 3D grafikos (WebGL).'; return; }
  await Promise.race([document.fonts.load('800 40px "Baloo 2"', 'Kodo kelionė ąčęėįšųūž'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}); voice.load(); fitApp(); addEventListener('resize', fitApp); addEventListener('orientationchange', () => setTimeout(fitApp, 250)); addEventListener('focusout', () => setTimeout(fitApp, 250));
  document.addEventListener('pointerdown', () => { audio.unlock(); if (!wl || wl.released) wake(); }, true); for (const t of ['pointerup', 'touchend']) document.addEventListener(t, () => audio.unlock(), true); /* iOS only opens the sound when the finger lifts */ document.addEventListener('visibilitychange', () => { if (document.hidden) { save.put(); voice.stop(); audio.suspend(); } else { audio.resume(); last = performance.now(); } }); addEventListener('pagehide', () => save.put());
  for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, x => x.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.sheet,.scroll')) e.preventDefault(); }, { passive: false }); const c = document.getElementById('gl'); c.addEventListener('webglcontextlost', e => { e.preventDefault(); save.put(); setTimeout(() => location.reload(), 300); });
  game.scene = new Title(game); game.scene.tick(.016); requestAnimationFrame(frame); wipeEl.style.visibility = 'hidden'; if (LITE) wipeEl.parentNode.style.visibility = 'hidden'; const L = document.getElementById('load'); L.style.pointerEvents = 'none'; L.style.opacity = 0; setTimeout(() => L.remove(), 450);
  if (location.hash === '#test') { game.lock = true; window.__game = { talk, PLACES, SHOPS, STOPS, isOpen, shop: async (k, i = 0, free) => { game.flow++; game.level = k; const s = await game.swap(() => new Shop(game, shop(k), i, free)); s && s.run(); }, party2: async k => { game.flow++; const s = await game.swap(() => new Party(game, shop(k), true)); s && s.run(); }, game, music, sfx, save, LEVELS, solve, run, view, renderer, voice, camera, THREE, stage: async (l, i) => { game.flow++; game.level = l; const s = await game.swap(() => new Code(game, LEVELS[l - 1], i)); s && s.run(); }, party: async l => { game.flow++; const s = await game.swap(() => new Party(game, LEVELS[l - 1], true)); s && s.run(); }, transform: async l => { game.flow++; const s = await game.swap(() => new Transform(game, LEVELS[l - 1])); s && s.run(); } }; }
  if ('serviceWorker' in navigator && !import.meta.env.DEV && window.top === window.self && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot();
