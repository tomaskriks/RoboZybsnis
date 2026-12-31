import './ui/style.css'; import { THREE, initRenderer, resize, view, U, applyOffset, renderer, camera } from './core/gfx.js'; import { audio, music, sfx } from './core/audio.js'; import { voice } from './core/voice.js'; import { save } from './core/save.js'; import { Title, Garage, WorldMap, Party } from './game/hub.js'; import { Drive } from './game/drive.js'; import { Transform } from './game/transform.js'; import { Code } from './game/code.js'; import { LEVELS } from './game/levels.js'; import { Shop } from './game/shop.js'; import { SHOPS, shop } from './game/shops.js'; import { STOPS, isOpen } from './game/stops.js'; import { solve, run } from './game/sim.js'; import { sheet, button } from './ui/hud.js';
const app = document.getElementById('app'), wipeEl = document.querySelector('#wipe i');
const game = {
  scene: null, flow: 0, speed: 1, paused: false, offset: applyOffset,
  async swap(make) {
    const id = this.flow; await wipe(false); if (id !== this.flow) return null; voice.stop(); voice.hush(); document.querySelectorAll('.veil').forEach(v => v.remove()); this.sheet = null; this.paused = false; if (this.scene) { this.scene.destroy(); this.scene = null; } let s; try { s = this.scene = make(); } catch (e) { console.error(e); throw e; } renderer.shadowMap.needsUpdate = true; s.tick(.016); requestAnimationFrame(() => wipe(true)); return s;
  },
  title() { this.flow++; return this.swap(() => new Title(this)); }, garage() { this.flow++; return this.swap(() => new Garage(this)); }, map(from) { this.flow++; return this.swap(() => new WorldMap(this, from === true ? 0 : from)); },
  askHome() { if (this.sheet) return; this.paused = true; voice.stop(); const s = this.sheet = sheet('<div class="row"></div>', 'ask'); const end = () => { s.remove(); this.sheet = null; this.paused = false; }; s.querySelector('.row').append(button('round red', 'home', 'Į žemėlapį', () => { end(); this.map(this.level); }), button('round green', 'play', 'Tęsti', () => { end(); this.scene.resume && this.scene.resume(); })); },
  // optional harder puzzle for a finished level
  async star(n) { const id = ++this.flow, L = LEVELS[n - 1], ok = () => id === this.flow; this.level = n; let s = await this.swap(() => new Code(this, L, 3)); if (!s || !ok()) return; await s.run(); if (!ok()) return; s = await this.swap(() => new Party(this, L, true, true)); if (!s || !ok()) return; const r = await s.run(); if (!ok()) return; if (r === 'again') this.star(n); else this.map(n); },
  // progress is stored the moment the last puzzle is solved, so leaving during the celebration loses nothing
  solved(n, i) { if (i === 3) { save.d.star[n] = 1; save.d.bolts += 25; save.put(); } else if (i === 2) { save.d.done[n] = (save.d.done[n] || 0) + 1; save.d.bolts += 10; save.put(); } },
  // a workshop: rounds in one go, then the badge party. mode: undefined, 'star' (harder) or 'what' (free play, everything may go wrong)
  async shop(key, mode) {
    const id = ++this.flow, W = shop(key), fresh = !save.d.shop[key], ok = () => id === this.flow; this.level = key; save.d.plays++; save.put(); const s = await this.swap(() => new Shop(this, W, mode === 'star' ? 3 : 0, mode === 'what')); if (!s || !ok()) return; await s.run(); if (!ok()) return;
    const p = await this.swap(() => new Party(this, W, fresh, mode === 'star')); if (!p || !ok()) return; const r = await p.run(); if (!ok()) return; if (r === 'map' || r === 'next') this.map(key); else this.shop(key, r === 'again' ? undefined : r);
  },
  solvedShop(W, i, last) { if (i === 3) { save.d.wstar[W.key] = 1; save.d.bolts += 25; } else { save.d.bolts += last ? 10 : 3; if (last) save.d.shop[W.key] = (save.d.shop[W.key] || 0) + 1; } save.put(); this.scene.hud?.addBolt(0); },
  // a quick blink inside one scene, while the set is rebuilt
  async blink(fn) { const id = this.flow, s = this.scene, gone = () => id !== this.flow || s !== this.scene || s.tl.dead; if (gone()) return new Promise(() => {}); await wipe(false); if (gone()) return new Promise(() => {}); fn(); renderer.shadowMap.needsUpdate = true; this.scene.tick(.016); requestAnimationFrame(() => wipe(true)); await this.scene.tl.wait(.25); },
  async play(n, from = 0) {
    const id = ++this.flow, L = LEVELS[n - 1], fresh = !save.d.done[n], ok = () => id === this.flow; this.level = n;
    for (let i = from; i < 3; i++) { let s = await this.swap(() => new Drive(this, L, i)); if (!s || !ok()) return; await s.run(); if (!ok()) return; save.d.plays++; save.put(); if (i === 0) { s = await this.swap(() => new Transform(this, L)); if (!s || !ok()) return; await s.run(); if (!ok()) return; } s = await this.swap(() => new Code(this, L, i)); if (!s || !ok()) return; await s.run(); if (!ok()) return; }
    const p = await this.swap(() => new Party(this, L, fresh)); if (!p || !ok()) return; const r = await p.run(); if (!ok()) return; if (r === 'again') this.play(n); else if (r === 'star') this.star(n); else this.map(n);
  },
};
let wt = 0;
function wipe(open) { return new Promise(r => { const D = Math.hypot(view.w, view.h) * 1.05, me = ++wt, t0 = performance.now(), T = 330 / game.speed; const f = () => { if (me !== wt) return r(); const k = Math.min(1, (performance.now() - t0) / T), e = open ? k * k : (1 - k) * (1 - k), d = D * e; wipeEl.style.cssText = `width:${d}px;height:${d}px;box-shadow:0 0 0 ${D}px #12305f;visibility:${open && k >= 1 ? 'hidden' : 'visible'}`; if (k < 1) requestAnimationFrame(f); else r(); }; f(); }); }
function fitApp() { if (document.activeElement?.tagName === 'INPUT') return; /* the keyboard is up: the picture behind keeps its size */ const W = innerWidth, H = innerHeight; const w = Math.min(W, H * .8); app.style.width = w + 'px'; resize(w, H); if (game.scene) game.scene.resize(); }
const turned = matchMedia('(orientation:landscape) and (max-height:520px)'); turned.addEventListener?.('change', () => { if (turned.matches) voice.stop(); });
let last = 0, slow = 0, frames = 0;
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (document.hidden || !game.scene || game.paused || turned.matches) return; const dt = Math.min(.1, raw) * game.speed; U.time.value += dt;
  try { game.scene.tick(dt); } catch (e) { console.error(e); }
  if (raw < .25 && !game.lock) { slow += raw; if (++frames === 90) { const a = slow / 90; if (a > .026 && view.dpr > 1) { view.dpr = Math.max(1, view.dpr - .35); fitApp(); } else if (a > .036 && view.dpr <= 1 && renderer.shadowMap.enabled && !game.lowShadow) { game.lowShadow = true; view.dpr = .8; fitApp(); } frames = slow = 0; } }
}
let wl = null; const wake = async () => { try { wl = await navigator.wakeLock?.request('screen'); } catch { /* optional */ } };
async function boot() {
  try { initRenderer(document.getElementById('gl')); } catch { document.querySelector('#load p').textContent = 'Šis įrenginys nepalaiko 3D grafikos (WebGL).'; return; }
  await Promise.race([document.fonts.load('800 40px "Baloo 2"', 'Kodo kelionė ąčęėįšųūž'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}); voice.load(); fitApp(); addEventListener('resize', fitApp); addEventListener('orientationchange', () => setTimeout(fitApp, 250)); addEventListener('focusout', () => setTimeout(fitApp, 250));
  document.addEventListener('pointerdown', () => { audio.unlock(); if (!wl || wl.released) wake(); }, true); for (const t of ['pointerup', 'touchend']) document.addEventListener(t, () => audio.unlock(), true); /* iOS only opens the sound when the finger lifts */ document.addEventListener('visibilitychange', () => { if (document.hidden) { save.put(); voice.stop(); audio.suspend(); } else { audio.resume(); last = performance.now(); } }); addEventListener('pagehide', () => save.put());
  for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, x => x.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('.sheet')) e.preventDefault(); }, { passive: false }); const c = document.getElementById('gl'); c.addEventListener('webglcontextlost', e => { e.preventDefault(); save.put(); setTimeout(() => location.reload(), 300); });
  game.scene = new Title(game); game.scene.tick(.016); requestAnimationFrame(frame); wipeEl.style.visibility = 'hidden'; const L = document.getElementById('load'); L.style.opacity = 0; setTimeout(() => L.remove(), 450);
  if (location.hash === '#test') { game.lock = true; window.__game = { SHOPS, STOPS, isOpen, shop: async (k, i = 0, free) => { game.flow++; game.level = k; const s = await game.swap(() => new Shop(game, shop(k), i, free)); s && s.run(); }, party2: async k => { game.flow++; const s = await game.swap(() => new Party(game, shop(k), true)); s && s.run(); }, game, music, sfx, save, LEVELS, solve, run, view, renderer, voice, camera, THREE, stage: async (l, i) => { game.flow++; game.level = l; const s = await game.swap(() => new Code(game, LEVELS[l - 1], i)); s && s.run(); }, party: async l => { game.flow++; const s = await game.swap(() => new Party(game, LEVELS[l - 1], true)); s && s.run(); }, transform: async l => { game.flow++; const s = await game.swap(() => new Transform(game, LEVELS[l - 1])); s && s.run(); } }; }
  if ('serviceWorker' in navigator && !import.meta.env.DEV && window.top === window.self && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot();
