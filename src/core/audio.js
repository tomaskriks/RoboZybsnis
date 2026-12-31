// Three sound styles. new: four real tracks and recorded effects (new.json, real.mp3); rock: tracks and hits made by tools-music.py; old: live tones only.
// Small live tones for pick-ups and counting are shared by all.
import { file as pack, json } from './files.js'; import { save } from './save.js'; import { classic } from './classic.js';
let ac = null, master, musicBus, sfxBus, voiceBus, noiseBuf;
const LEVEL = { new: [.58, .2], rock: [.4, .14], old: [.3, .1] }, style = k => (LEVEL[save.d.set[k]] ? save.d.set[k] : 'new'), old = k => style(k) === 'old'; const HUSH = .12, bed = () => LEVEL[style('music')][ducked ? 1 : 0] * (hushed ? HUSH : 1); let ducked = false, hushed = false, cheer = null; // the first soundtrack keeps its own loudness
export const audio = {
  get ctx() { return ac; }, get voiceBus() { return voiceBus; },
  unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older iOS */ }
      ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      const half = ac.createGain(), lim = ac.createWaveShaper(), curve = new Float32Array(4097); half.gain.value = .5; // soft ceiling: loud moments round off below 1 instead of crackling
      for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 2, m = Math.abs(x); curve[i] = Math.sign(x) * (m < .7 ? m : .7 + .27 * Math.tanh((m - .7) / .27)); }
      lim.curve = curve; comp.connect(half); half.connect(lim); lim.connect(ac.destination);
      master = ac.createGain(); master.gain.value = .9; master.connect(comp);
      musicBus = ac.createGain(); musicBus.gain.value = bed(); musicBus.connect(master); sfxBus = ac.createGain(); sfxBus.gain.value = old('sfx') ? .55 : .62; sfxBus.connect(master); voiceBus = ac.createGain(); voiceBus.gain.value = 1.25; voiceBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  },
  suspend() { ac && ac.state === 'running' && ac.suspend().catch(() => {}); }, resume() { ac && ac.state !== 'running' && ac.resume().catch(() => {}); },
  duck(on) { ducked = on; if (ac) { musicBus.gain.setTargetAtTime(bed(), ac.currentTime, on ? .05 : .35); if (cheer) cheer.g.gain.setTargetAtTime(cheer.v * (on ? .3 : 1), ac.currentTime, .06); } }, // the crowd steps back too while someone speaks
  // Called when a parent changes the sound settings.
  restyle() { if (!ac) return; audio.duck(ducked); sfxBus.gain.setTargetAtTime(old('sfx') ? .55 : .62, ac.currentTime, .02); music.refresh(); },
};
const on = () => ac && save.d.set.sfx !== 'off';
function tone(f0, f1, dur, { type = 'sine', vol = .3, at = 0, a = .005, bus = sfxBus, lp = 0 } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let n = o; if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); n = f; } n.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .03);
}
function noise(dur, { vol = .3, f = 1200, f1 = f, q = 1, at = 0, type = 'bandpass', bus = sfxBus } = {}) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12), PENTA = [0, 2, 4, 7, 9];
let chain = 0, chainT = 0; // bolts picked up quickly one after another climb in pitch
const S = {
  tap: () => { tone(620, 880, .07, { vol: .2, type: 'triangle' }); },
  pick: () => { tone(420, 640, .09, { vol: .22, type: 'triangle' }); },
  drop: () => { tone(300, 520, .08, { vol: .3, type: 'triangle' }); tone(780, 780, .12, { vol: .16, at: .05 }); },
  remove: () => tone(520, 240, .13, { vol: .22, type: 'triangle' }),
  go: () => { [0, 4, 7, 12].forEach((n, i) => tone(hz(67 + n), hz(67 + n), .2, { vol: .2, at: i * .06, type: 'triangle' })); },
  step: () => tone(980, 980, .05, { vol: .08, type: 'square', lp: 2500 }),
  bolt: () => { const m = 76 + PENTA[chain % 5] + 12 * Math.floor(chain / 5); tone(hz(m), hz(m), .22, { vol: .2, type: 'triangle' }); tone(hz(m + 12), hz(m + 12), .14, { vol: .08, at: .03 }); },
  splat: () => { noise(.22, { f: 900, f1: 200, vol: .5, q: .8 }); tone(240, 60, .25, { vol: .5 }); tone(900, 300, .12, { vol: .16, type: 'triangle' }); },
  smash: () => { noise(.3, { f: 2400, f1: 300, vol: .5, q: .6 }); tone(160, 42, .28, { vol: .7 }); [0, .04, .09].forEach((t, i) => tone(1500 + i * 420, 900, .16, { vol: .08, at: t, type: 'triangle' })); },
  pillow: () => { noise(.3, { f: 500, f1: 140, vol: .7, q: .7 }); tone(140, 50, .22, { vol: .6 }); },
  rev: () => { for (const [at, a, b, d] of [[0, 48, 120, .26], [.3, 52, 165, .34]]) { tone(a, b, d, { type: 'sawtooth', vol: .34, at, lp: 700 }); tone(a * 1.5, b * 1.5, d, { type: 'square', vol: .1, at, lp: 520 }); noise(d, { f: 180, f1: 520, vol: .22, at }); } }, crush: () => { noise(.16, { f: 900, f1: 160, vol: .5, q: .8 }); tone(210, 60, .2, { vol: .5, type: 'square', lp: 900 }); tone(620, 340, .22, { vol: .14, at: .03, type: 'triangle' }); },
  jump: () => tone(260, 720, .26, { vol: .28, type: 'triangle' }), land: () => { tone(170, 70, .13, { vol: .45 }); noise(.08, { f: 500, vol: .2 }); },
  flip: () => { tone(300, 900, .4, { vol: .22, type: 'triangle' }); noise(.4, { f: 500, f1: 2400, vol: .14 }); },
  slide: () => { noise(.6, { f: 3200, f1: 1400, vol: .2, q: 2 }); tone(700, 1200, .5, { vol: .08 }); }, dodge: () => noise(.28, { f: 700, f1: 2600, vol: .3, q: 1.5 }),
  laser: () => { tone(1700, 320, .16, { vol: .16, type: 'sawtooth', lp: 3800 }); tone(900, 200, .14, { vol: .16, type: 'triangle' }); }, pop: () => { tone(500 + Math.random() * 500, 1500, .06, { vol: .28, type: 'triangle' }); noise(.05, { f: 2400, vol: .22 }); },
  bonk: () => { tone(330, 120, .22, { vol: .4, type: 'triangle' }); tone(500, 380, .3, { vol: .14, at: .1 }); }, wrong: () => { tone(hz(64), hz(64), .18, { vol: .2, type: 'triangle' }); tone(hz(60), hz(59), .34, { vol: .22, type: 'triangle', at: .17 }); },
  ding: () => { tone(hz(84), hz(84), .5, { vol: .16 }); tone(hz(91), hz(91), .5, { vol: .1, at: .05 }); }, ping: i => { const m = 72 + [0, 2, 4, 5, 7, 9, 11, 12][(i || 0) % 8]; tone(hz(m), hz(m), .4, { vol: .24, type: 'triangle' }); tone(hz(m + 12), hz(m + 12), .3, { vol: .09 }); },
  scan: () => { tone(400, 1600, .7, { vol: .1, type: 'sawtooth', lp: 1800 }); tone(800, 2000, .7, { vol: .08 }); }, whoosh: () => noise(.45, { f: 350, f1: 1900, vol: .35, q: .9 }), boost: () => { noise(.7, { f: 300, f1: 3200, vol: .4, q: .7 }); tone(180, 640, .6, { vol: .2, type: 'sawtooth', lp: 1400 }); },
  splash: () => { noise(.4, { f: 1400, f1: 500, vol: .4, q: .7 }); tone(300, 900, .18, { vol: .16, at: .06 }); }, giggle: () => [0, .09, .18].forEach((t, i) => tone(700 + i * 90, 900 + i * 90, .07, { vol: .15, at: t, type: 'triangle' })),
  transform: () => { for (let i = 0; i < 9; i++) { tone(hz(52 + i * 3), hz(55 + i * 3), .12, { vol: .14, at: i * .13, type: 'square', lp: 1800 }); noise(.05, { f: 1800 + i * 200, vol: .22, at: i * .13, q: 3 }); } [0, 4, 7, 12, 16].forEach(n => tone(hz(60 + n), hz(60 + n), .9, { vol: .13, at: 1.25, type: 'triangle' })); },
  win: () => { [[0, 0], [4, .13], [7, .26], [12, .39], [7, .55], [12, .68], [16, .81]].forEach(([n, t]) => { tone(hz(67 + n), hz(67 + n), .32, { vol: .2, at: t, type: 'triangle' }); tone(hz(55 + n), hz(55 + n), .3, { vol: .1, at: t, type: 'square', lp: 1500 }); }); }, okay: () => [0, 4, 7].forEach((n, i) => tone(hz(72 + n), hz(72 + n), .35, { vol: .17, at: i * .09, type: 'triangle' })),
  friend: () => { [0, .1, .2, .34].forEach((t, i) => tone([700, 900, 820, 1150][i], [820, 1050, 900, 1400][i], .1, { vol: .17, at: t, type: 'triangle' })); },
  note: (c, v = 1) => { const m = { red: 60, yellow: 64, blue: 67 }[c] || 72; tone(hz(m), hz(m), .7, { vol: .32 * v, type: 'triangle' }); tone(hz(m + 12), hz(m + 12), .5, { vol: .12 * v }); tone(110, 60, .14, { vol: .4 * v }); }, drum: c => S.note(c, 1.4),
  creak: () => { for (let i = 0; i < 5; i++) tone(150 + i * 26 + Math.random() * 20, 110 + i * 24, .11, { vol: .16, type: 'sawtooth', at: i * .13 }); noise(.7, { f: 500, f1: 260, vol: .12, q: 5 }); },
  babble: (p = 1) => tone((300 + Math.random() * 260) * p, (340 + Math.random() * 260) * p, .075, { vol: .2, type: 'triangle', bus: voiceBus }),
};
export const sfx = (n, x) => { if (!ac || (n === 'babble' ? false : !on())) return; try { if (n === 'bolt') { const now = ac.currentTime; chain = now - chainT < .9 ? Math.min(chain + 1, 14) : 0; chainT = now; } !old('sfx') && hit(n) || (S[n] || S.rev)(x); } catch { /* never let sound break play */ } };

/* ---------- music: every song has an action and a thinking version that run in step ---------- */
const SONG = { title: ['title', 1], map: ['map', 1], city: ['race', .96], cave: ['stomp', 1], factory: ['race', 1.04], lake: ['cruise', .96], sky: ['cruise', 1], space: ['stomp', 1.12], ice: ['cruise', 1.06], music: ['race', 1], night: ['night', 1.06] };
// The four new tracks: theme (AI guitar rock, the main theme), electro (AI electronic rock), band and dance (recorded instruments).
const TRACK = { title: 'theme', map: 'dance', city: 'band', cave: 'electro', factory: 'theme', lake: 'band', sky: 'electro', space: 'theme', ice: 'band', music: 'dance', night: 'theme' };
const PAD = .1, FADE = .22, store = new Map(); // decoded songs; the two latest are kept
let asked = null, want = null, soft = 0, live = null, info = null, hits = {}, real = {}, booted = false;
const file = n => pack('music/' + n);
const table = () => info ||= Promise.all(['music', 'new'].map(n => json(`music/${n}.json`))).catch(e => { info = null; throw e; });
function boot() { // short hits: cut from one file, decoded once
  if (booted || !ac) return; booted = true;
  table().then(t => Promise.all([['hits.mp3', t[0], hits], ['real.mp3', t[1], real]].map(([f, q, to]) => file(f).then(b => Object.entries(q.hits).forEach(([n, [o, l, v]]) => ac.decodeAudioData(b.slice(o, o + l), x => { to[n] = v ? { b: x, v } : x; }, () => {})))))).catch(() => { booted = false; });
}
function song(n) {
  if (!store.has(n)) { const p = Promise.all([table(), ...[n, n + '-calm'].map(q => file(q + '.mp3').then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))))]).then(([[t, u], a, c]) => ({ pre: u.loops[n] ? u.loops[n][0] : 0, len: u.loops[n] ? u.loops[n][1] : t.loops[n], bufs: [a, c] })); p.catch(() => store.delete(n)); store.set(n, p); if (store.size > 2) store.delete(store.keys().next().value); }
  else { const p = store.get(n); store.delete(n); store.set(n, p); } return store.get(n);
}
function fadeOut() { if (!live) return; const l = live, t = ac.currentTime; live = null; l.out.gain.setTargetAtTime(0, t, .12); l.src.forEach(s => s.stop(t + .8)); }
function mixTo(v) { if (live) live.g.forEach((g, i) => g.gain.setTargetAtTime(i === v ? 1 : 0, ac.currentTime, FADE)); }
function pump() {
  if (!ac || ac.state !== 'running') return; boot(); const classicOn = want && old('music');
  if (classicOn) { fadeOut(); classic.play(want, soft, { ac, bus: musicBus, tone, noise, hz }); return; } if (classic.playing) classic.stop(); if (!want) return fadeOut(); const st = style('music'), key = st + want; if (live?.key === key || pump.busy === key) return;
  const n = want, [id, rate] = st === 'new' ? [TRACK[n], 1] : SONG[n]; pump.busy = key; if (live && live.id === id) { live.name = n; live.key = key; live.src.forEach(s => s.playbackRate.setTargetAtTime(rate, ac.currentTime, .1)); pump.busy = null; return; }
  // The engine start in front of the new tracks is heard when action music begins.
  song(id).then(({ pre, len, bufs }) => {
    if (want !== n || style('music') !== st) return; fadeOut(); const from = pre + PAD, at = pre && !soft && n !== 'map' ? .03 : from + .05; const out = ac.createGain(), t = ac.currentTime + .06; out.connect(musicBus);
    const g = bufs.map((_, i) => { const q = ac.createGain(); q.gain.value = i === soft ? 1 : 0; q.connect(out); return q; }), src = bufs.map((b, i) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = from; s.loopEnd = from + len; s.playbackRate.value = rate; s.connect(g[i]); s.start(t, at); return s; });
    live = { name: n, key, id, out, g, src };
  }).catch(e => console.warn('music', e)).finally(() => { if (pump.busy === key) pump.busy = null; });
}
// calm = thinking music while the child builds a program
export const music = {
  // almost silent while the child has to hear and repeat a tune; the next scene brings the music back
  hush(v) { if (hushed === v) return; hushed = v; if (ac) musicBus.gain.setTargetAtTime(bed(), ac.currentTime, v ? .15 : .35); },
  play(n, calm = false) { music.hush(false); asked = n; want = save.d.set.music === 'off' ? null : n; music.calm(calm); pump(); if (!music.timer) music.timer = setInterval(pump, 250); },
  calm(v) { const c = v ? 1 : 0; if (c !== soft) { soft = c; mixTo(c); classic.calm(c); } }, stop() { asked = want = null; pump(); }, refresh() { const q = hushed; if (asked) music.play(asked, soft); music.hush(q); },
  get state() { return { want, playing: live?.name, classic: classic.playing, soft, hits: Object.keys(hits).length, real: Object.keys(real).length, id: live?.id }; },
};
// Rendered hits replace the simple tones as soon as they are loaded: [clip, volume]
const HIT = { win: ['win', .95], okay: ['okay', .75], go: ['go', .8], rev: ['rev', 1], revs: ['revs', .9], boost: ['boost', .8], transform: ['transform', .95], smash: ['smash', 1], crush: ['crush', 1], land: ['land', .6], jump: ['jump', .5], laser: ['laser', .4], pillow: ['kick', .9], wrong: ['wrong', .6], tap: ['tap', .5], drop: ['drop', .6] };
function hit(n) {
  const r = style('sfx') === 'new' && real[n], h = r ? [n, r.v] : HIT[n], b = r ? r.b : h && hits[h[0]]; if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = n === 'bolt' ? 1 + chain * .03 : /tap|win|transform|rev/.test(n) ? 1 : .96 + Math.random() * .08; g.gain.value = h[1];
  if (r && n === 'win') { const c = cheer = { g, v: r.v }; if (ducked) g.gain.value *= .3; s.onended = () => { if (cheer === c) cheer = null; }; } s.connect(g); g.connect(sfxBus); s.start(); return true; }
