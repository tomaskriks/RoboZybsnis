// One search: a messy place, one or three boxes at the top, and everything has to be picked up. Nothing can be lost and nobody counts the time.
// Drawn flat on canvases. The things lie on one canvas that is painted again only when one of them moves; whatever moves is lifted off it.
import { Timeline, rng, clamp, ease } from '../core/time.js'; import { sfx, music } from '../core/audio.js'; import { save } from '../core/save.js'; import { LITE } from '../core/look.js'; import { Hud, $, ui, button, sheet } from '../ui/hud.js'; import { PAINTS } from '../models/hero.js';
import { ITEMS, svgOf } from './items.js'; import { WORDS, NAMES } from './words.js'; import { PLACES, placeOf } from './places.js'; import { rounds, ask, full, colorsOf, variants } from './level.js'; import { ROOMS } from './rooms/index.js'; import { Truck, Guide, uri, load } from './figures.js'; import { rokasFace } from './cast.js'; import { dots } from '../ui/turns.js'; import { LIGHT, ROUND, SPACE, poseOf, footOf, rests, settled, shelved, ROLL, mirrored, flatOf, GROUND, LEDGES, heap, hole } from './ground.js'; import { talk } from './talk.js';
const FACE = rokasFace(), up = s => s[0].toUpperCase() + s.slice(1), LOOSE = [1.05, .98, .9, .9, .86, .8], SPAN = 1000;
// a wide place is the same room again and again, every other one mirrored: where x of the room is in piece i, and back
const there = (x, i, P) => (i % 2 ? (i + 1) * P - x : i * P + x), back = (x, P) => { const i = Math.floor(x / P), q = x - i * P; return i % 2 ? P - q : q; };
const gl = document.getElementById('gl');
export class Flat { // what the searching scenes share: the 3D picture rests behind them
  constructor(game) { this.game = game; this.flat = true; this.tl = new Timeline(); gl.style.visibility = 'hidden'; }
  destroy() { this.tl.kill(); talk.stop(); talk.show = null; gl.style.visibility = ''; this.el.remove(); }
}
export const img = (kind, col, pad = 2) => `<img alt="" draggable="false" src="${uri(svgOf(kind, col, pad)).replace(/"/g, '%22').replace(/'/g, '%27')}">`;
export class Seek extends Flat {
  constructor(game, id, level) {
    super(game); this.id = id; this.L = level; this.P = level.place || placeOf(id); this.R = rounds(level); this.seed = 1 + Math.floor(Math.random() * 1e6); this.round = -1; this.taken = new Set(); this.things = []; this.cam = 0; this.idle = 0; this.busy = true; this.span = SPAN * Math.max(1, +level.wide || 1); this.hue = PAINTS[save.d.paint].c;
    this.list = this.plan(); this.left = {}; this.land = {}; this.R.flat().forEach((b, i) => { b.id = 'b' + i; this.left[b.id] = this.land[b.id] = b.n; });
    this.el = $(`<div class="sk into-${level.into || 'crate'}"><div class="sk-world"><canvas class="sk-back"></canvas><div class="sk-cast" aria-hidden="true"></div><canvas class="sk-things" aria-label="${this.P.name}"></canvas><div class="sk-up"></div></div></div>`); this.world = this.el.firstChild; [this.back, this.cast, this.cv, this.up] = this.world.children; this.g = this.cv.getContext('2d'); ui.append(this.el);
    if (level.mode === 'dark') { this.night = $('<canvas class="sk-night"></canvas>'); this.el.append(this.night); this.light = null; }
    this.hud = new Hud({ home: () => game.askHome(() => game.seekMap(id)), repeat: () => {}, pips: this.R.length }); this.hud.el.classList.add('sk-hud'); this.boxes = $('<div class="sk-boxes"></div>'); this.hud.el.insertBefore(this.boxes, this.hud.sayEl); this.slots(3); talk.show = (t, ms) => { this.hud.line('j', t, ms); this.hud.sayEl.classList.toggle('long', t.length > 43); this.hud.sayEl.querySelector('i').innerHTML = FACE; };
    this.touch(); music.play('map', true); this.ready = this.build().catch(e => console.error(e));
  }
  // every thing of the level, with its box; the same seed gives the same picture
  plan() {
    const r = rng(this.seed), out = []; if (this.L.mode === 'pairs') { const all = variants(this.R[0][0].kinds), use = all.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).slice(0, this.L.n).map(v => v[1]); use.forEach(([kind, col], i) => [0, 1].forEach(q => out.push({ id: `p${i}-${q}`, kind, col, twin: i }))); return out; }
    this.R.flat().forEach((b, i) => { const o = r.i(0, 9), from = r.i(0, b.kinds.length - 1); for (let q = 0; q < b.n; q++) { const kind = b.kinds[(from + q) % b.kinds.length]; out.push({ id: `${i}-${q}`, box: 'b' + i, round: this.R.findIndex(R => R.includes(b)), kind, col: b.all ? colorsOf(kind).indexOf(b.tone) : b.tone ? b.col : (o + q) % ITEMS[kind][3].length }); } }); return out;
  }
  /* ---------- drawing ---------- */
  async build() {
    const me = this.making = (this.making || 0) + 1, B = this.el.getBoundingClientRect(), W = this.W = B.width, H = this.H = B.height; if (!W || H < 200) return; const px = this.px = W / SPAN, n = this.span / SPAN, most = LITE ? 1.5 : 2, d = this.dpr = Math.min(window.devicePixelRatio || 1, most, Math.sqrt(5.5e6 / (W * n * H))), h = H / px, top = (this.boxes.getBoundingClientRect().bottom - B.top + 14) / px;
    const many = this.list.length / n, u = this.u = clamp(Math.sqrt((h - top) / 1560), .62, 1) * (many > 46 ? .98 : 1.08), room = this.room = ROOMS[this.P.id](h, top, this.L.roomy), svg = room.svg;
    // A roomy level: the same place at the same scale without its furniture, seen lower down. The wall slides up behind the boxes and the floor goes on to the bottom.
    let S = 0, cut = h; if (this.L.roomy) { const [x0, x1, y0] = room.floor(1), T = room.truck, G = room.guide; S = Math.max(0, T[1] - T[2] - top - 6); cut = T[1] + 24; room.truck = [T[0], T[1] - S, T[2]]; room.guide = [T[0] + Math.sign(G[0] - T[0]) * Math.max(Math.abs(G[0] - T[0]), T[2] * .5 + 142), T[1] - S + (h - top) * .055, G[2]]; room.rows = []; room.floor = () => [x0, x1, y0 - S, h - 90, () => y0 - S]; room.was = [T, G]; }
    // the floor of a roomy level is stretched: where a height of the room is now, and back
    const fit = (h - cut + S) / (h - cut || 1), down = y => (S && y > cut ? (y - cut) * fit + cut - S : y - S), up0 = y => (S && y > cut - S ? (y - cut + S) / fit + cut : y + S); room.soft = (x, y) => GROUND[room.ground(back(x, SPAN), up0(y))]; if (room.rim) room.rim = [room.rim[0], room.rim[1], ...room.rim.slice(2).map(down)];
    // a low table, where there is room and something for it
    let step = null; if (this.L.roomy && many < 32 && this.list.filter(t => shelved(t.kind)).length > 3) { const [kind, x, k] = room.ledge, [tall, art] = LEDGES[kind], f0 = room.truck[1], w = 400, t = w / 360, y = f0 + (h - f0) * k; step = { x, y, w, h: tall * t, kind, art: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -4 400 ${tall + 20}" width="400" height="${tall + 20}"><ellipse cx="184" cy="${tall - 1}" rx="186" ry="13" fill="#3b2440" opacity=".2"/>${art}</svg>` }; room.ledges = Array.from({ length: n }, (_, i) => ({ x0: there(x, i, SPAN) - w / 2, x1: there(x, i, SPAN) + w / 2, y: y + 26 * t, end: y + tall * t })); } else room.ledges = [];
    room.spots = Array.from({ length: n }, (_, i) => there(room.guide[0], i, SPAN));
    const near = (L, x, y) => L.some(q => q && Math.abs(q[0] - x) < 40 && Math.abs(q[1] - y) < 70), shadows = new RegExp('<ellipse cx="([\\d.]+)" cy="([\\d.]+)"[^>]*opacity="[^>]*/>', 'g'), empty = svg.replace(shadows, (s, x, y) => (near(room.was || [room.truck, room.guide], x, y) ? '' : s)); // the other pieces have nobody in them, so no shadows either; Rokas brings his own
    const pics = await Promise.all([load(uri(svg.replace(shadows, (s, x, y) => (near([(room.was || [0, room.guide])[1]], x, y) ? '' : s)))), n > 1 ? load(uri(empty)) : null, step ? load(uri(step.art)) : null, ...this.list.map(t => this.stamp(t).then(s => { t.s = s; }))]); if (me !== this.making || this.tl.dead) return;
    this.world.style.width = W * n + 'px'; for (const c of [this.back, this.cv]) { c.width = Math.round(W * n * d); c.height = Math.round(H * d); } const g = this.back.getContext('2d'), w = W * d, m = px * d, one = document.createElement('canvas'), k = one.getContext('2d'); one.width = Math.ceil(w); one.height = Math.ceil(H * d);
    for (let i = 0; i < n; i++) { if (i < 2) { k.clearRect(0, 0, one.width, one.height); k.drawImage(pics[i], 0, 0, one.width, one.height); } g.setTransform(i % 2 ? -1 : 1, 0, 0, 1, i % 2 ? (i + 1) * w : i * w, 0); if (S) { const a = Math.round(cut * m), b = Math.round(S * m); g.drawImage(one, 0, a, one.width, one.height - a, 0, a - b, w + 1, H * d - a + b); g.drawImage(one, 0, b, one.width, a - b, 0, 0, w + 1, a - b); } else g.drawImage(one, 0, 0, w + 1, H * d); } if (step) { const t = step.w / 360; for (let i = 0; i < n; i++) { const x = there(step.x, i, SPAN); g.setTransform(i % 2 ? -m : m, 0, 0, m, x * m, step.y * m); g.drawImage(pics[2], -step.w / 2 - 20 * t, -4 * t, 400 * t, pics[2].height / pics[2].width * 400 * t); } } g.setTransform(1, 0, 0, 1, 0, 0); one.width = 0;
    this.truck = room.truck ? new Truck(room.truck, px, d, this.hue) : null; this.guide = new Guide(room.guide, px, d); this.cast.replaceChildren(...[this.truck?.c, this.guide.shade, this.guide.c].filter(Boolean)); this.unlift(); this.holes = []; this.scatter(); this.draw(); this.see(this.cam); this.lamp();
  }
  async stamp(t) {
    const edge = save.d.set.edge, [w, h, , , size] = ITEMS[t.kind], k = size * this.u * this.px * this.dpr, key = `${t.kind}${t.col}${edge}${k.toFixed(3)}`; this.stamps ||= new Map(); if (this.stamps.has(key)) return this.stamps.get(key);
    const job = (async () => {
      const m = 12, cw = Math.ceil((w + m * 2) * k), ch = Math.ceil((h + m * 2) * k), i = await load(uri(svgOf(t.kind, t.col, m).replace(/width="[\d.]+" height="[\d.]+">/, `width="${cw}" height="${ch}">`))), mk = o => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return [c, c.getContext('2d', o)]; }, [c, y] = mk({ willReadFrequently: true });
      if (edge) { const [a, x] = mk(), e = 4.2 * k; for (let q = 0; q < 20; q++) x.drawImage(i, Math.cos(q * .314) * e, Math.sin(q * .314) * e, cw, ch); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); y.drawImage(a, 0, 0); } y.drawImage(i, 0, 0, cw, ch);
      const a = y.getImageData(0, 0, cw, ch).data, q = new Uint8Array(cw * ch); for (let p = 0; p < q.length; p++) q[p] = a[p * 4 + 3];
      const rim = [], e = this.px * this.dpr; for (let b = 0; b < ch; b += Math.max(1, Math.floor(ch / 60))) { let l = -1, r = 0; for (let x = 0; x < cw; x++) if (q[b * cw + x] > 120) { if (l < 0) l = x; r = x; } if (l >= 0) rim.push([(l - cw / 2) / e, (b - ch / 2) / e], [(r - cw / 2) / e, (b - ch / 2) / e]); } // its outline, to find what it stands on
      const [z, f] = mk(); f.filter = `blur(${(2.2 * k).toFixed(1)}px)`; f.drawImage(c, 0, 0); f.filter = 'none'; f.globalCompositeOperation = 'source-in'; f.fillStyle = '#3b2440'; f.fillRect(0, 0, cw, ch);
      return { c, cw, ch, a: q, z, w: cw / e, h: ch / e, rim };
    })(); this.stamps.set(key, job); return job;
  }
  // Some things on the shelves, the rest on the floor. What is asked for first lies on top: nothing wanted is ever under something that has to wait.
  // Several tries, and the one that shows the most of the worst hidden thing stays.
  scatter() {
    let best = null; for (let q = 0; q < 9; q++) { const T = this.lay(q * 101), low = this.worst(T, best ? best.low : 0); if (!best || low > best.low) best = { T, low }; if (low > .62) break; }
    for (const t of best.T) Object.assign(t, t.spot[best.T.key]); this.open_ = best.low; this.things = best.T.filter(t => !this.taken.has(t.id));
  }
  // the smallest part of a thing that can be seen when its turn comes (0–1); stops early when it gets below what we have
  worst(T, have) {
    let low = 1; const K = T.map(t => ({ t, x: t.x, y: t.y, q: Math.hypot(t.s.w, t.s.h) * t.z / 2 })), on = (o, X, Y) => this.hit(o.t, X, Y);
    for (let i = 0; i < K.length; i++) { const A = K[i], over = K.slice(i + 1).filter(o => Math.hypot(o.x - A.x, o.y - A.y) < o.q + A.q); if (!over.length) continue; let all = 0, see = 0; const d = Math.max(A.t.s.w, A.t.s.h) / 2, e = d / 9; for (let y = -d; y <= d; y += e) for (let x = -d; x <= d; x += e) if (on(A, A.x + x, A.y + y)) { all++; if (!over.some(o => on(o, A.x + x, A.y + y))) see++; } low = Math.min(low, all ? see / all : 1); if (low <= have) return low; } return low;
  }
  lay(more) {
    const r = rng(this.seed + 7 + more), { rows, floor, ledges, soft, rim: edgeOf, off } = this.room, n = this.span / SPAN, u = this.u, place = this.P.id, h = this.H / this.px, list = this.list.map(t => [r(), t]).sort((a, b) => a[0] - b[0]).map(q => q[1]), out = [], top = (this.boxes.getBoundingClientRect().bottom - this.el.getBoundingClientRect().top + 14) / this.px;
    const flat = t => (t.s.rest ||= {})[t.m] ||= (q => q.length ? q : rests(t.s.rim, t.m))(ROUND.has(t.kind) ? rests(t.s.rim, t.m, .85) : []), turn = (t, soft) => {
      let [pose, a] = poseOf(t.kind, soft, place, t.a, t.b), q = a; if ((pose === 'stand' || pose === 'tip') && !ROLL.has(t.kind)) { q = settled(flat(t), a, pose === 'tip' ? .8 : .5); if (pose === 'stand' && Math.abs(q) < .12) q = 0; a = soft && pose === 'tip' && !ROUND.has(t.kind) ? q + (t.b - .5) * .14 : q; }
      t.pose = pose; t.r = a; [t.f, t.h] = pose === 'lie' ? flatOf(t.kind) : [1, 0]; t.h *= u; t.base = footOf(t.s.rim, a, t.m); if (q !== a) { const f = footOf(t.s.rim, q, t.m); t.base = [f[0], t.base[1], f[2]]; t.dip = f[2] * Math.abs(Math.sin(a - q)) / 2; } else t.dip = 0; // the heap is as wide as the whole side, not only the lowest corner
    }, rack = t => { const way = shelved(t.kind); if (!way) return false; t.pose = 'stand'; t.f = 1; t.h = 0; t.r = ROLL.has(t.kind) ? poseOf(t.kind, false, place, t.a, t.b)[1] : settled(flat(t), way === 'along' ? (t.s.w > t.s.h * 1.25 ? 0 : t.b < .5 ? -1.57 : 1.57) : t.a > .72 && !['plate', 'book'].includes(t.kind) && !SPACE.has(t.kind) ? poseOf(t.kind, false, place, .7, t.b)[1] : 0, way === 'along' ? .9 : .6); if (Math.abs(t.r) < .12) t.r = 0; t.base = footOf(t.s.rim, t.r, t.m); const c = Math.abs(Math.cos(t.r)), n = Math.abs(Math.sin(t.r)); t.wide = t.s.w * c + t.s.h * n; t.high = t.s.h * c + t.s.w * n; return true; };
    for (const t of list) Object.assign(t, { z: 1, in: 0, on: 'shelf', fixed: false, a: r(), b: r() }, { m: mirrored(t.kind, r()) ? -1 : 1 });
    const shelf = Math.round(list.length * (list.length / n < 24 ? .42 : .3)), R = [...rows.flatMap((q, i) => Array.from({ length: n }, (_, j) => [...[there(q[0], j, SPAN), there(q[1], j, SPAN)].sort((a, b) => a - b), q[2], i])), ...ledges.map(q => [q.x0 + 14, q.x1 - 14, q.y, -1])], each = R.length && Math.ceil(shelf / R.length);
    for (const [x0, x1, y, i] of R) {
      const room = i < 0 ? 999 : y - (i ? rows[i - 1][2] + 22 : top) + 6, set = []; let w = 0; while (set.length < each) { const k = list.findIndex(t => rack(t) && t.high < room + 24 * u && w + t.wide * .92 <= x1 - x0 && !set.slice(-2).some(q => q.kind === t.kind && !q.twin)); if (k < 0) break; const t = list.splice(k, 1)[0]; set.push(t); w += t.wide * .92; }
      const gap = Math.max(0, x1 - x0 - w) / (set.length + 1); let x = x0 + gap * (.5 + r()); for (const t of set) { t.x = x + t.wide * .46; t.y = y - 2 * u - t.base[1] + (i < 0 ? (r() - .5) * 10 : 0); t.d = y; t.fixed = i < 0; t.q = (t.s.w + t.s.h) / 4; x += t.wide * .92 + gap * .9; } out.push(...set);
    }
    // On the floor everything gets a foot on the ground. Nothing lies on Rokas or in front of the bumper, unless it gets really crowded.
    const [x0, xe, y0, , rim] = floor(1), x1 = this.span - SPAN + xe, at = x => back(x, SPAN), air = list.length / n < 30 || this.L.roomy ? .5 : .24, { truck, guide, spots } = this.room, edge = (x, t) => Math.max(rim(at(x)), spots.some(g => Math.abs(x - g) < guide[2] * .3 + t.s.w * .42) ? guide[1] + t.s.h * air : 0, truck && Math.abs(x - truck[0]) < truck[2] * .5 ? truck[1] + t.s.h * (air - .1) : 0), lie = [], held = out.filter(t => t.fixed);
    const size = t => { t.z = .87 + .2 * clamp((t.y - y0) / (h - y0), 0, 1); }, reach = t => (t.pose === 'lie' ? t.base[1] * t.f + t.h : t.pose === 'hover' ? t.s.h * .5 + 34 * u : t.base[1] - t.in) * t.z, low = t => h - 20 - reach(t);
    const settle = t => { const G = soft(t.x, t.y + (t.base ? reach(t) : t.s.h * .5)); turn(t, !!G); t.on = G; t.in = G && t.pose !== 'lie' && t.pose !== 'hover' ? (t.s.h * Math.abs(Math.cos(t.r)) + t.s.w * Math.abs(Math.sin(t.r))) * (LIGHT.has(t.kind) ? .02 : G.sink) * (t.pose === 'grow' ? 1.6 : 1) + t.dip : 0; size(t); };
    for (const t of list) { let best, far = -1; t.base = null; for (let q = 0; q < 12; q++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (h - 92 * Math.max(1, u) - y0); if (y < edge(x, t)) continue; const d = Math.min(...[...lie, ...held].map(o => Math.hypot(o.x - x, (o.y - y) * 1.15) * (o.box === t.box ? .7 : 1)), 900); if (d > far) { far = d; best = [x, y]; } } [t.x, t.y] = best || [x0 + r() * (x1 - x0), h - 92]; settle(t); t.q = t.pose === 'hover' ? Math.max(t.s.w, t.s.h) * .46 : (t.s.w + t.s.h) / 4; lie.push(t); }
    // Push apart what overlaps: fully in the first levels, later they may touch and cover each other a little. What is nearer covers what is farther;
    // where the order of the tasks says otherwise, the two don't touch at all.
    const loose = this.id ? LOOSE[(this.id - 1) % 6] - Math.floor((this.id - 1) / 6) * .006 : .84, all = [...held, ...lie];
    for (let q = 0; q < 80; q++) {
      for (let a = 0; a < all.length; a++) for (let b = Math.max(a + 1, held.length); b < all.length; b++) { const A = all[a], C = all[b], dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy) || 1, odd = ((C.round || 0) - (A.round || 0)) * (C.y + reach(C) - A.y - reach(A)) > 0, want = (A.q * A.z + C.q * C.z) * (odd ? Math.max(loose, 1) : loose); if (d >= want) continue; const k = (want - d) / d * (A.fixed ? .55 : .3); if (!A.fixed) { A.x -= dx * k; A.y -= dy * k; } C.x += dx * k; C.y += dy * k; }
      for (const t of lie) {
        const m = Math.max(t.s.w, t.s.h) * .46 * t.z; t.x = clamp(t.x, m, this.span - m); let foot = t.y + reach(t); const L = ledges.find(o => t.x > o.x0 - t.s.w * .3 && t.x < o.x1 + t.s.w * .3 && foot > o.y - 34 && foot < o.end + 12); if (L) foot = foot < L.y - 8 ? L.y - 34 : L.end + 12 + (t.pose === 'lie' ? reach(t) * 1.8 : t.s.h * .3); // not half in the low table
        else if (t.pose === 'lie') { const o = ledges.find(o => t.x > o.x0 - t.s.w * .4 && t.x < o.x1 + t.s.w * .4 && foot > o.end && foot - reach(t) * 1.9 < o.end); if (o) foot = o.end + 12 + reach(t) * 1.8; }
        if (edgeOf && at(t.x) > edgeOf[0] && at(t.x) < edgeOf[1] && foot > edgeOf[3] && foot < edgeOf[4]) { if (t.pose === 'stand' || t.pose === 'tip') { foot = edgeOf[2]; t.rim = true; } else { foot = edgeOf[3] - 4; t.rim = false; } } else t.rim = false; // on the plank around the bed, not across it
        if (off && !t.rim) { const [dx, dy] = off(at(t.x), foot, (t.pose === 'lie' || t.pose === 'hover' ? 20 : t.base[2] * t.z * .5)); t.x += dx; foot += dy; } // nor across its other planks
        if (t.in && !t.rim) { const w = t.base[2] * t.z * .5 + 22, c = t.x + t.base[0] * t.z, G = soft(c, foot), a = soft(c - w, foot), b = soft(c + w, foot); if (a !== G && b === G) t.x += 9; else if (b !== G && a === G) t.x -= 9; } // no soil on the frame of the bed
        t.y = foot - reach(t); t.y = clamp(t.y, Math.min(low(t), Math.max(y0, edge(t.x, t))), low(t)); if (q % 10 === 9 && q < 75) settle(t); if (t.rim) { t.on = null; t.in = 0; } size(t);
      }
    }
    for (const t of lie) t.d = t.y + reach(t) * (t.pose === 'lie' ? -.9 : 1); const T = [...out, ...lie].sort((a, b) => a.d - b.d).sort((a, b) => (b.round || 0) - (a.round || 0)); T.key = more; for (const t of T) (t.spot ||= {})[more] = { x: t.x, y: t.y, r: t.r, z: t.z, f: t.f, in: t.in, on: t.on, pose: t.pose, d: t.d, fixed: t.fixed, m: t.m, base: t.base, h: t.h }; return T;
  }
  // where the middle of a thing's foot is
  foot(t) { const [x, y] = t.base; return [t.x + x * t.z, t.y + (y - t.in) * t.z]; }
  draw() {
    const g = this.g, m = this.px * this.dpr, L = this.things.filter(t => !t.up); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    for (const q of this.holes || []) hole(g, q.G, q.x * m, q.y * m, q.w * m, m);
    // shadows first, all on the ground: the light comes from the front left
    for (const t of L) {
      const { s, z } = t, [x, y] = this.foot(t), bw = t.base[2], c = Math.cos(t.r) * z, n = Math.sin(t.r) * z, blot = (X, Y, w, a, k = .2) => { g.globalAlpha = a; g.setTransform(1, 0, 0, k, X * m, Y * m); g.fillStyle = '#3b2440'; g.beginPath(); g.arc(0, 0, Math.max(6, w) * m, 0, 7); g.fill(); };
      if (t.on === 'shelf') { blot(x + 2, y, bw * .5 + 5, .17, .12); blot(x + 1, y, bw * .44 + 2, .2, .08); continue; }
      if (t.pose === 'lie') { for (const [q, a] of [[3, .3], [7, .14]]) { g.globalAlpha = a; g.setTransform(c * t.m, n * t.f * t.m, -n, c * t.f, (t.x + q * .5) * m, (t.y + q + t.h * z) * m); g.drawImage(s.z, -s.cw / 2, -s.ch / 2); } continue; }
      if (t.pose === 'hover') { blot(t.x + 6, t.y + (s.h * .5 + 34 * this.u) * z, s.w * .27 * z, .2, .22); continue; }
      const [bx, by] = t.base; g.globalAlpha = .16; g.setTransform((c - .62 * n) * t.m, .26 * n * t.m, -n - .62 * c, .26 * c, (x - (bx - .62 * by) * z) * m, (y + 1 - .26 * by * z) * m); g.drawImage(s.z, -s.cw / 2, -s.ch / 2); blot(x + 2, y + 1, (bw * .5 + 7) * z, .2, .17); blot(x + 1, y, (bw * .46 + 2) * z, .28, .1);
    }
    g.globalAlpha = 1;
    for (const t of L) {
      const c = Math.cos(t.r) * t.z, n = Math.sin(t.r) * t.z, [x, y] = this.foot(t); if (t.in) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, this.cv.width, (y + (t.on.blades ? 99 : 1)) * m); g.clip(); } // what is under the ground is not seen
      if (t.h) { const e = this.edge(t.s), H = t.h * t.z * m, q = Math.max(1, m * 1.4); for (let y = H; y > 0; y -= q) { g.setTransform(c * t.m, n * t.f * t.m, -n, c * t.f, t.x * m, t.y * m + y); g.drawImage(e, -t.s.cw / 2, -t.s.ch / 2); } } // its thickness
      g.setTransform(c * t.m, n * t.f * t.m, -n, c * t.f, t.x * m, t.y * m); g.drawImage(t.s.c, -t.s.cw / 2, -t.s.ch / 2); if (t.in) { g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); heap(g, t.on, x * m, y * m, t.base[2] * t.z * m, t.in * t.z * m, m, t.x); }
    }
  }
  // the same picture in shade, for the side of thick things
  edge(s) { if (s.d) return s.d; const c = s.d = document.createElement('canvas'); c.width = s.cw; c.height = s.ch; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38,24,62,.5)'; g.fillRect(0, 0, s.cw, s.ch); return c; }
  // is this point of the place on the thing?
  hit(t, x, y) { const m = this.px * this.dpr, p = (x - t.x) / t.z, q = (y - t.y) / t.z / t.f, c = Math.cos(t.r), n = Math.sin(t.r), a = Math.floor((p * c + q * n) * t.m * m + t.s.cw / 2), b = Math.floor((q * c - p * n) * m + t.s.ch / 2); return a >= 0 && b >= 0 && a < t.s.cw && b < t.s.ch && t.s.a[b * t.s.cw + a] > 120; }
  copy(t) { const c = document.createElement('canvas'); c.width = t.s.cw; c.height = t.s.ch; const g = c.getContext('2d'); if (t.m < 0) g.setTransform(-1, 0, 0, 1, t.s.cw, 0); g.drawImage(t.s.c, 0, 0); c.style.cssText = `width:${t.s.w * t.z * this.px}px;height:${t.s.h * t.z * this.px}px`; return c; }
  // takes a thing off the big picture and puts it above, where the style sheet can move it: cls no | hint | sel
  lift(t, cls) { if (t.up) t.up.remove(); const e = t.up = $(`<span class="sk-lift ${cls}"><i></i></span>`); e.style.cssText = `left:${t.x * this.px}px;top:${t.y * this.px}px;--r:${t.r}rad;--s:${Math.max(t.s.w, t.s.h) * t.z * this.px * 1.35}px`; e.append(this.copy(t)); this.up.append(e); this.draw(); return e; }
  drop(t) { if (!t?.up) return; t.up.remove(); t.up = null; this.draw(); }
  unlift() { for (const t of this.list) { if (t.up) { t.up.remove(); t.up = null; } } this.hint = this.sel = null; }
  // the lamp is a small canvas stretched over the scene: cheap to paint for every move of the finger
  lamp(x, y) {
    if (!this.night) return; const c = this.night, q = 5, w = Math.ceil(this.W / q), h = Math.ceil(this.H / q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } this.light = x === undefined ? this.light || [this.W * .4, this.H * .84] : [x, y]; const R = this.beam = Math.max(70, this.W * .21 * (this.L.beam || 1)), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(9,13,38,${.93 - .38 * (this.glow || 0)})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const o = g.createRadialGradient(x / q, y / q, 0, x / q, y / q, r / q); o.addColorStop(0, `rgba(0,0,0,${a})`); o.addColorStop(.72, `rgba(0,0,0,${a})`); o.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = o; g.beginPath(); g.arc(x / q, y / q, r / q, 0, 7); g.fill(); }; for (const f of [this.room.truck, this.room.guide]) if (f) hole(f[0] * this.px, (f[1] - f[2] * .5) * this.px, f[2] * .62 * this.px, .42); hole(...this.light, R, 1);
  }
  // a level without electricity: every battery makes the place a little lighter, the last one brings the lamps back
  charge(b) { if (!this.L.power || !this.night || !b.n) return; const from = this.glow || 0, to = 1 - this.land[b.id] / b.n; this.tl.to(.4, k => { this.glow = from + (to - from) * k; this.lamp(); }); }
  async lights() {
    const c = this.night; if (!c) return; this.unhint(); sfx('loaded'); for (const [o, t] of [[.25, .07], [1, .1], [.1, .08], [.8, .12], [0, .05]]) { c.style.opacity = o; await this.tl.wait(t); } sfx('win'); c.remove(); this.night = null; const e = $('<i class="sk-flash"></i>'); this.el.append(e); setTimeout(() => e.remove(), 900); if (this.P.id === 'camp') this.el.append($('<i class="sk-dusk"></i>'));
    for (const f of [this.truck, this.guide]) if (f) { f.c.classList.remove('hop'); void f.c.offsetWidth; f.c.classList.add('hop'); } await this.tl.guard(talk.say('Šviesa įsijungė! Dabar viską matome!')); await this.tl.wait(.2);
  }
  see(x) { if (!Number.isFinite(x)) return; this.cam = clamp(x, 0, this.span - SPAN); this.world.style.transform = `translateX(${-this.cam * this.px}px)`; }
  async pan(x, time = .55) { const from = this.cam, me = this.going = {}; await this.tl.to(time, k => { if (this.going === me) this.see(from + (x - from) * k); }); }
  // Rokas comes along when he has something to show
  come() { if (this.span === SPAN) return; const x = this.room.spots.find(g => g > this.cam + 130 && g < this.cam + SPAN - 130); if (x && Math.abs(x - this.guide.x) > 1) this.guide.pop(x); }
  /* ---------- boxes ---------- */
  slots(n) { this.boxes.style.setProperty('--n', n); this.boxes.innerHTML = '<span class="sk-box out"></span>'; }
  pics(b) { if (b.key === 'pairs') { const t = this.list[0]; return [[t.kind, t.col], [t.kind, t.col]]; } if (b.all) return b.kinds.slice(0, 3).map(k => [k, colorsOf(k).indexOf(b.tone)]); if (b.tone) return [[b.key, b.col], [b.key, b.col]]; const ks = b.kinds.length > 1 ? b.kinds.slice(0, 3) : [b.key, b.key]; return ks.map((k, i) => [k, i]); }
  async open(r) {
    this.round = r; this.hud.stage(r); const B = this.now = this.R[r]; this.boxes.style.setProperty('--n', B.length); this.boxes.innerHTML = ''; for (const b of B) { const long = Math.max(...b.name.split(' ').map(w => w.length)), e = b.el = $(`<button type="button" class="sk-box out" style="--a:${b.color};--f:${long > 11 ? .74 : long > 9 || b.name.length > 12 ? .84 : 1}" aria-label="${b.name}"><span class="in">${this.pics(b).map(q => img(...q)).join('')}</span><span class="f"><b>${b.name}</b><u>0/${b.n}</u></span><span class="lid"></span></button>`); e.addEventListener('click', () => this.card(b)); this.boxes.append(e); }
    await this.tl.wait(.06); sfx('whoosh'); for (const b of B) { b.el.classList.remove('out'); await this.tl.wait(.11); } this.busy = false; this.idle = 0;
  }
  waiting() { return this.now ? this.now.filter(b => this.left[b.id] > 0) : []; }
  wanted(t) { return !!t && !this.busy && (t.twin !== undefined || this.now.some(b => b.id === t.box && this.left[b.id] > 0)); }
  ask() { const q = ask(this.waiting()); return q ? talk.say(q) : Promise.resolve(); }
  // what fits in this box: the things rise out of it, hover above and sink back. Help for somebody who doesn't know the word.
  card(b) {
    const had = this.help?.b === b; this.uncard(); this.idle = 0; if (had || this.busy || this.left[b.id] < 1) return; sfx('tap'); const seen = new Map(), one = b.kinds.length < 2 && !b.tone; for (const t of this.list.filter(t => (b.key === 'pairs' ? t.id.endsWith('-0') : t.box === b.id))) { const k = b.key === 'pairs' ? t.id : one ? t.col : t.kind, q = seen.get(k) || { t, n: 0 }; if (!this.taken.has(t.id)) q.n++; seen.set(k, q); }
    const A = this.el.getBoundingClientRect(), B = b.el.getBoundingClientRect(), L = [...seen.values()], X = B.left - A.left + B.width / 2, Y = B.top - A.top + 30, x0 = 80, room = this.W - x0 - 8, high = B.top - A.top + 14; // beside the home button, over the sentence
    const fit = R => Math.min(room / Math.ceil(L.length / R), high / R, this.W > 700 ? 92 : 62), R = fit(2) > fit(1) ? 2 : 1, z = fit(R), cols = Math.ceil(L.length / R), left = clamp(X - cols * z / 2, x0, x0 + room - cols * z), el = $('<div class="sk-rise"></div>');
    L.forEach((q, i) => { const row = Math.floor(i / cols), n = Math.min(cols, L.length - row * cols), e = $(`<span class="${q.n ? '' : 'done'}">${img(q.t.kind, q.t.col)}</span>`), x = left + (cols - n) * z / 2 + (i % cols + .5) * z, y = Math.max(z / 2 + 6, high - (R - row - .5) * z) + 4 * ((i + row) % 2); e.style.cssText = `left:${x}px;top:${y}px;--z:${z * .94}px;--x:${X - x}px;--y:${Y - y}px;--d:${i * .05}s`; el.append(e); });
    this.el.append(el); this.help = { b, el }; b.el.classList.add('open'); this.hud.el.classList.add('sk-help'); const show = talk.show; talk.show = null; this.hud.hush(); talk.say(ask([b])); talk.show = show; this.tl.wait(6).then(() => { if (this.help?.el === el) this.uncard(); });
  }
  uncard() { const h = this.help; if (!h) return; this.help = null; h.b.el.classList.remove('open'); this.hud.el.classList.remove('sk-help'); h.el.classList.add('back'); setTimeout(() => h.el.remove(), 260); }
  /* ---------- picking ---------- */
  at(x, y) { for (let i = this.things.length - 1; i >= 0; i--) if (this.hit(this.things[i], x, y)) return this.things[i]; return null; }
  find(x, y) { const t = this.at(x, y); if (this.wanted(t)) return t; for (let i = 0; i < 16; i++) { const d = (i < 8 ? 9 : 17) / this.px, q = this.at(x + Math.cos(i * .785) * d, y + Math.sin(i * .785) * d); if (this.wanted(q)) return q; } return t; }
  touch() {
    const c = this.cv, spot = e => { const R = this.el.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; }, tap = (x, y) => this.tap(x / this.px + this.cam, y / this.px); let down = null;
    c.addEventListener('pointerdown', e => {
      if (this.help) this.uncard(); if (this.game.paused || this.busy || !this.things.length) return; const [x, y] = spot(e); this.idle = 0;
      if (this.night) { const [a, b] = this.light, lit = Math.hypot(a - x, b - y) < this.beam * .92; down = { id: e.pointerId, x, y, lit, dark: true }; this.unhint(); this.lamp(x, y); try { c.setPointerCapture(e.pointerId); } catch { /* finger gone */ } return; }
      if (this.span > SPAN) { down = { id: e.pointerId, x, y, dark: false, cam: this.cam }; this.going = null; try { c.setPointerCapture(e.pointerId); } catch { /* finger gone */ } return; } tap(x, y);
    });
    c.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id) return; const [x, y] = spot(e); this.idle = 0; if (Math.hypot(x - down.x, y - down.y) > 12) down.moved = true; if (this.night) this.lamp(x, y); else if (down.moved && !down.dark) this.see(down.cam - (x - down.x) / this.px); /* exactly as far as the finger */ });
    c.addEventListener('pointerup', e => { if (!down || e.pointerId !== down.id) return; const d = down, [x, y] = spot(e); down = null; if (d.moved && !d.dark) return; /* the place stays where the finger left it: no gliding on */ if (this.busy || this.game.paused || d.dark !== !!this.night || (d.moved && !this.night)) return; if (this.night && !d.moved && !d.lit) { const t = this.find(x / this.px, y / this.px); if (!this.wanted(t)) return; } if (this.night && d.moved) return; tap(x, y); }); c.addEventListener('pointercancel', () => { down = null; });
  }
  tap(x, y) {
    const t = this.find(x, y); this.unhint(); if (!t) return this.greet(x, y); this.truck?.look(t.x); this.guide.look(t.x); if (this.L.mode === 'pairs') return this.match(t); if (this.wanted(t)) return this.take([t], this.now.find(b => b.id === t.box));
    sfx('wrong'); this.name(t); const e = this.lift(t, 'no'); this.tl.wait(.45).then(() => { if (t.up === e) this.drop(t); });
  }
  // Žybsnis and Rokas answer when they are touched; their own wheels, lamps and helmets are not for the boxes, and that is said kindly
  greet(x, y) {
    const on = (q, w) => q && Math.abs(x - q[0]) < q[2] * w && y < q[1] + 10 && y > q[1] - q[2] * 1.05, T = on(this.room.truck, .55), G = on([this.guide.x, ...this.room.guide.slice(1)], .32); if (!T && !G) return; const f = G ? this.guide : this.truck; f.c.classList.remove('hop'); void f.c.offsetWidth; f.c.classList.add('hop'); f.look(f.x);
    const has = (...k) => this.waiting().some(b => !b.all && b.kinds.some(q => k.includes(q))), text = has('helmet', 'hardhat') ? 'Čia mūsų šalmai! Ieškok kitų!' : T && has('tyre', 'wheel', 'racecar', 'dumper') ? 'Čia Žybsnio ratai! Ieškok kitų!' : T && has('lantern', 'torch') ? 'Čia Žybsnio žibintai! Ieškok kitų!' : ''; sfx(T ? 'rev' : 'friend'); if (text && !talk.speaking) talk.say(text);
  }
  name(t) { if (save.d.set.names) talk.say(NAMES[t.kind]?.[t.col] || up(WORDS[t.kind][0]), { small: true }); }
  match(t) { const s = this.sel, soon = performance.now() - (this.picked || 0) < 450; this.picked = performance.now(); if (s === t && soon) return; /* a small child taps twice */ if (s === t) { this.sel = null; sfx('remove'); return this.drop(t); } this.name(t); if (s && s.twin === t.twin) { this.sel = null; this.drop(s); return this.take([s, t], this.now[0]); } if (s) this.drop(s); this.sel = t; sfx('pick'); this.lift(t, 'sel'); }
  async take(T, b) {
    this.left[b.id]--; for (const t of T) { this.things.splice(this.things.indexOf(t), 1); this.taken.add(t.id); if (t.in) { const [x, y] = this.foot(t); (this.holes ||= []).push({ G: t.on, x, y, w: t.base[2] * t.z }); } if (t.up) { t.up.remove(); t.up = null; } } this.draw(); sfx('pick'); if (this.L.mode !== 'pairs') this.name(T[0]);
    const A = this.el.getBoundingClientRect(), Q = b.el.getBoundingClientRect(), X = Q.left - A.left + Q.width / 2, Y = Q.top - A.top + 34; await Promise.all(T.map((t, i) => { const c = this.copy(t), w = t.s.w * t.z * this.px, h = t.s.h * t.z * this.px, x = (t.x - this.cam) * this.px, y = t.y * this.px, r = t.r; c.className = 'sk-fly'; this.el.append(c); const put = (x, y, k, r) => { c.style.transform = `translate(${x}px,${y}px) rotate(${r}rad) scale(${k}) translate(${-w / 2}px,${-h / 2}px)`; }; put(x, y, 1, r); return this.tl.to(.56, (_, k) => { const a = Math.min(1, k / .3), q = Math.max(0, (k - .3) / .7), e = q * q; put(x + (X - x) * e, y - 26 * a * (1 - e) + (Y - y) * e, 1 + .3 * a - .8 * e, r * (1 - q)); }, ease.lin, i * .1).then(() => c.remove()); }));
    const n = --this.land[b.id], e = b.el; sfx('ding'); this.charge(b); e.querySelector('u').textContent = `${b.n - n}/${b.n}`; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); if (n) return;
    e.classList.add('full'); e.querySelector('u').textContent = '✓'; sfx('bolt'); if (this.help?.b === b) this.uncard(); const last = this.now.every(q => !this.land[q.id]); if (last) { this.busy = true; this.uncard(); if (this.round === this.R.length - 1) this.got ||= this.game.seekDone(this.id); /* kept from this moment on, also when somebody leaves during the last words */ } const said = talk.say(full(b, this.L.into)); if (last) this.over?.(said);
  }
  /* ---------- help ---------- */
  unhint() { if (!this.hint) return; const h = this.hint; this.hint = null; this.guide?.point(null); for (const t of h) this.drop(t); }
  async show() {
    const sure = this.things.filter(t => this.wanted(t) && !t.up); if (!sure.length) return; const on = sure.filter(t => this.span === SPAN || (t.x > this.cam + 170 && t.x < this.cam + SPAN - 170)), t = (on.length ? on : sure).at(-1); let T = [t]; if (this.L.mode === 'pairs') { const s = this.sel; if (s) { T = this.things.filter(q => q !== s && q.twin === s.twin); } else T = this.things.filter(q => q.twin === t.twin); }
    this.unhint(); this.hint = T; if (!on.length) await this.pan(clamp(t.x - 500, 0, this.span - SPAN)); if (this.hint !== T) return; this.come(); if (this.night) this.lamp(T[0].x * this.px, T[0].y * this.px); for (const q of T) this.lift(q, 'hint'); this.guide.point(T[0].x, T[0].y); this.truck?.look(T[0].x);
  }
  /* ---------- the run of a level ---------- */
  async run() {
    await this.tl.guard(this.ready); this.dead = false; const L = this.L; await this.tl.wait(.35); let hi = L.hi || (this.id % 6 === 1 ? this.P.hi : ''); if (L.mode === 'dark') hi = `${L.hi || 'Čia tamsu!'} Vedžiok pirštu ir šviesk!`; if (L.wide) hi = `${this.P.hi} Brauk pirštu į šoną ir apsižvalgyk!`;
    if (L.wide) { this.see(this.span); await this.tl.wait(.2); await this.pan(0, .75 * L.wide); } // shows how big the place is
    for (let r = 0; r < this.R.length; r++) { const over = new Promise(ok => { this.over = ok; }); const hello = r || !hi ? null : talk.say(hi); await this.open(r); if (hello) await this.tl.guard(hello); if (!this.busy && this.waiting().length) this.ask(); const said = await this.tl.guard(over.then(p => p)); await this.tl.guard(said); if (L.power && !r) await this.lights(); await this.tl.wait(.25); for (const b of this.now) { b.el.classList.add('out'); await this.tl.wait(.09); } await this.tl.wait(.25); }
    return this.finish();
  }
  async finish() {
    this.now = null; this.hud.stage(this.R.length); const got = this.got ||= this.game.seekDone(this.id), P = this.P, text = this.L.done || P.done; sfx('win'); this.hud.addBolt(0); this.rain(); await this.tl.guard(talk.say(text)); const box = this.box = sheet(`<div class="badge" style="--b:${P.color}">${got.sticker ? img(...got.sticker) : button('', 'find', '', () => {}).innerHTML}</div><h2>${got.sticker ? 'Naujas lipdukas!' : text}</h2><p class="sk-got">+${got.bolts} ${button('', 'bolt', '', () => {}).innerHTML}</p><div class="row"></div>`, 'win sk-win'); if (got.sticker) { sfx('friend'); talk.show = null; talk.say('Naujas lipdukas! Jis laukia garaže.'); }
    const turn = save.d.turn; if (turn) box.querySelector('.sk-got').after($(dots(turn)));
    return this.tl.guard(new Promise(ok => turn ? box.querySelector('.row').append(button('round green nextb', 'next', 'Toliau', () => ok('next'))) : box.querySelector('.row').append(button('round', 'again', 'Dar kartą', () => ok('again')), button('round green nextb', 'next', 'Toliau', () => ok('next')), button('round', 'home', 'Į žemėlapį', () => ok('map')))));
  }
  rain() { const C = ['#ffc928', '#ee4b38', '#3f8cf0', '#2fb257', '#e9559b'], bits = Array.from({ length: LITE ? 26 : 60 }, (_, i) => { const e = $('<i class="sk-bit"></i>'); e.style.background = C[i % 5]; this.el.append(e); return [e, Math.random() * this.W, (Math.random() - .5) * 160, Math.random() * .3, Math.random() * 1400]; }); this.tl.to(3.4, (_, k) => bits.forEach(([e, x, dx, d, r]) => { const q = clamp((k - d) / .7, 0, 1); e.style.transform = `translate(${x + dx * q}px,${-30 + (this.H + 70) * q}px) rotate(${r * q}deg)`; }), ease.lin).then(() => bits.forEach(b => b[0].remove())); }
  tick(dt) {
    this.tl.update(dt); if (this.tl.dead) return; this.truck?.tick(dt); this.guide?.tick(dt, talk.speaking); if (this.busy || this.help || !this.things.length) return; if (talk.speaking && !this.hint) return; const was = this.idle; this.idle += dt; const at = s => was < s && this.idle >= s; if (at(8)) this.ask(); if (at(12)) this.show(); if (at(30)) { this.ask(); }
  }
  resume() { this.idle = 0; if (!this.busy) this.ask(); }
  resize() { const B = this.el.getBoundingClientRect(); if (Math.abs(B.width - (this.W || 0)) < 2 && Math.abs(B.height - (this.H || 0)) < 2) return; clearTimeout(this.rt); this.rt = setTimeout(() => { if (!this.tl.dead) { this.idle = 0; this.uncard(); this.stamps = null; this.build().catch(e => console.error(e)); } }, 120); }
  destroy() { clearTimeout(this.rt); this.making = -1; super.destroy(); this.hud.destroy(); this.box?.remove(); for (const c of [this.back, this.cv]) c.width = c.height = 0; }
}
