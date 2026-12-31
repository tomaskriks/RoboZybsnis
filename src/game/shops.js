// The twelve workshops: pure rules only (no 3D), so every round can be tested on its own.
// A plan is what the child has built so far:
//   kind 'slots'  fixed places, one part each (null = empty)      kind 'pile'  parts that add up
//   kind 'step'   a height, 1..n                                   kind 'pull'  how far the sling is drawn, 0..n
//   kind 'seek'   which of the scattered things have been picked up
//   kind 'tiles'  quarter turns of each wire tile                  kind 'pads'  the drum beats so far
// judge(R, plan) → { ok, why, at }     next(R, plan) → the next useful move, for hints and for the test player
export const FLOATS = { log: 1, barrel: 1, ring: 1, ball: 1, cork: 1, stone: 0, anvil: 0, key: 0, brick: 0, coin: 0 };
export const GRIP = { sand: 1, carpet: 1, gravel: 1, butter: 0, soap: 0, ice: 0 };
export const HOLDS = { paper: 0, square: 1, plank: 1, tri: 2 }; // 1 = short spans, 2 = long ones too
export const GEAR_R = { g1: .5, g2: .75, g3: 1 };
export const VALUE = { small: 1, big: 2, log: 1, wheel: 1, p1: 1, p2: 2, p3: 3, p4: 4, p5: 5, p6: 6 };

const left = (R, plan) => { const s = {}; R.parts.forEach(id => { s[id] = R.stock?.[id] ?? 99; }); plan.forEach(id => { if (id) s[id]--; }); return s; };
export const inStock = (R, plan, id) => left(R, plan)[id] > 0;

/* ---- parts that add up to an exact amount ---- */
const total = (R, p) => (R.have || 0) + p.reduce((a, id) => a + (id ? VALUE[id] : 0), 0);
function reach(R, p) { // cheapest way to finish from here: list of parts, or null
  const need = R.need - total(R, p), free = R.slots - p.filter(Boolean).length; if (need < 0) return null; let best = null;
  const go = (n, f, st, acc) => { if (n === 0) { if (!best || acc.length < best.length) best = acc; return; } if (!f || n < 0) return; for (const id of [...R.parts].sort((a, b) => VALUE[b] - VALUE[a])) if (st[id] > 0 && VALUE[id] <= n) go(n - VALUE[id], f - 1, { ...st, [id]: st[id] - 1 }, [...acc, id]); };
  go(need, free, left(R, p), []); return best;
}
const pile = {
  kind: 'pile', judge: (R, p) => { const s = total(R, p); return s === R.need ? { ok: true, sum: s } : { ok: false, why: s < R.need ? 'low' : 'high', sum: s }; },
  next: (R, p) => { const r = reach(R, p); if (r) return r.length ? { kind: 'part', id: r[0] } : { kind: 'go' }; // too much, or a dead end: take away whatever leaves a way forward
    const n = p.filter(Boolean).length, O = p.map((_, i) => n - 1 - i); if (total(R, p) < R.need) O.sort((a, b) => VALUE[p[a]] - VALUE[p[b]]); /* too little although it is full: the smallest one goes */ for (const i of O) if (reach(R, p.filter((_, q) => q !== i))) return { kind: 'undo', at: i }; return { kind: 'undo', at: O[0] }; },
};
/* ---- one part per place ---- */
const slots = fits => ({
  kind: 'slots', fits,
  judge: (R, p) => { for (let i = 0; i < R.slots; i++) { const id = p[i]; if (!id) return { ok: false, why: 'empty', at: i }; const f = fits(R, i, id); if (f !== true) return { ok: false, why: f, at: i }; } return { ok: true }; },
  next: (R, p) => {
    const bad = p.findIndex((id, i) => id && fits(R, i, id) !== true); if (bad >= 0) return { kind: 'undo', at: bad };
    const fill = q => { const i = q.findIndex(x => !x); if (i < 0) return q; const st = left(R, q); for (const id of R.parts) if (st[id] > 0 && fits(R, i, id) === true) { const z = fill(q.map((x, k) => (k === i ? id : x))); if (z) return z; } return null; };
    const i = p.findIndex(x => !x); if (i < 0) return { kind: 'go' }; const z = fill(p); if (z) return { kind: 'part', id: z[i], at: i };
    for (let k = p.length - 1; k >= 0; k--) if (p[k] && fill(p.map((x, q) => (q === k ? null : x)))) return { kind: 'undo', at: k }; return { kind: 'undo', at: p.findLastIndex(Boolean) };
  },
});
const step = { kind: 'step', judge: (R, h) => (h === R.target ? { ok: true } : { ok: false, why: h < R.target ? 'low' : 'high' }), next: (R, h) => (h === R.target ? { kind: 'go' } : { kind: 'step', d: Math.sign(R.target - h) }) };
const pull = { kind: 'pull', judge: step.judge, next: R => ({ kind: 'pull', n: R.target }) };

/* ---- wires: straight (I) and bent (L) tiles; a spark enters at the bottom and follows the wire ---- */
const DX = [0, 1, 0, -1], DY = [1, 0, -1, 0]; // up, right, down, left
const ends = (shape, rot) => (shape === 'I' ? [rot % 4, (rot + 2) % 4] : [rot % 4, (rot + 1) % 4]);
export function trace(R, rot) {
  let x = R.src, y = 0, from = 2; const path = [];
  for (let n = 0; n < 40; n++) { const i = y * R.w + x, sh = R.tiles[i]; if (!sh || x < 0 || x >= R.w) return { dead: true, path }; const e = ends(sh, rot[i]); if (!e.includes(from)) return { dead: true, path, at: i }; const out = e[0] === from ? e[1] : e[0]; path.push({ i, from, out }); x += DX[out]; y += DY[out]; if (y >= R.h) return { exit: x, path }; if (y < 0 || x < 0 || x >= R.w) return { dead: true, path, at: i, edge: true }; from = (out + 2) % 4; }
  return { dead: true, path };
}
function wires(w, h, turns, seedWay) { // way: list of columns the path takes on each row
  return r => {
    for (let tries = 0; tries < 300; tries++) {
      const cells = []; let x = r.i(0, w - 1); const src = x; for (let y = 0; y < h; y++) { const to = r.i(0, w - 1); cells.push([x, y]); while (x !== to) { x += Math.sign(to - x); cells.push([x, y]); } }
      if (cells.length < h + (h > 2 ? 2 : 1) || cells.length > w * h - 1) continue; const tiles = Array(w * h).fill(null), good = Array(w * h).fill(0); let from = 2;
      cells.forEach((c, k) => { const n = cells[k + 1] || [c[0], c[1] + 1], out = DX.findIndex((d, q) => d === n[0] - c[0] && DY[q] === n[1] - c[1]), i = c[1] * w + c[0]; if ((from + 2) % 4 === out) { tiles[i] = 'I'; good[i] = out % 2; } else { tiles[i] = 'L'; good[i] = (from + 1) % 4 === out ? from : out; } from = (out + 2) % 4; });
      const start = [...good], ix = cells.map(c => c[1] * w + c[0]); for (let q = 0; q < Math.min(turns, ix.length); q++) { const i = ix.splice(r.i(0, ix.length - 1), 1)[0]; start[i] = tiles[i] === 'I' ? (good[i] + 1) % 2 : (good[i] + r.i(1, 3)) % 4; }
      for (let i = 0; i < tiles.length; i++) if (!tiles[i] && h > 2 && r() < .75) { tiles[i] = r() < .5 ? 'I' : 'L'; start[i] = r.i(0, 3); }
      const R = { w, h, src, tiles, good, start, target: x, way: cells.map(c => c[1] * w + c[0]) }; if (trace(R, start).exit === x) continue; return R;
    }
  };
}
const tiles = {
  kind: 'tiles', judge: (R, rot) => { const t = trace(R, rot); return t.exit === R.target ? { ok: true, t } : { ok: false, why: t.dead ? 'low' : 'high', at: t.at, t }; },
  next: (R, rot) => { if (trace(R, rot).exit === R.target) return { kind: 'go' }; const same = i => (R.tiles[i] === 'I' ? rot[i] % 2 === R.good[i] % 2 : rot[i] % 4 === R.good[i]); return { kind: 'tile', at: R.way.find(i => !same(i)) }; },
};
const pads = { kind: 'pads', judge: (R, p) => { const at = p.findIndex((d, i) => d !== R.seq[i]); return at >= 0 ? { ok: false, why: 'low', at } : { ok: p.length === R.seq.length }; }, next: (R, p) => ({ kind: 'pad', id: R.seq[p.length] }) };

/* ---- looking for things: one request at a time, each with a counter ---- */
export const KIND = { tools: ['hammer', 'spanner', 'brush', 'driver', 'saw', 'magnet'], toys: ['ball', 'duck', 'cube', 'car', 'top', 'teddy'], food: ['apple', 'banana', 'carrot', 'pear', 'cheese', 'tomato'], paint: ['cube', 'car', 'boot', 'pail', 'top', 'cap'] };
const MANY = ['bulb', 'key', 'cog', 'apple', 'duck', 'nut'], ODD = ['spring', 'clock', 'bell', 'boot', 'cap', 'pail', 'ring', 'log', 'cork', 'coin', 'barrel', 'horn'], ONE = ['hammer', 'brush', 'driver', 'magnet', 'saw', 'clock'];
export const fitsAsk = (a, it) => (a.c ? it.c === a.c : a.kind ? KIND[a.kind].includes(it.id) : it.id === a.id);
const asked = (R, p) => { for (let i = 0; i < R.asks.length; i++) { const all = R.items.map((_, k) => k).filter(k => fitsAsk(R.asks[i], R.items[k])), got = all.filter(k => p.includes(k)).length; if (got < all.length) return { i, got, of: all.length, left: all.filter(k => !p.includes(k)) }; } return null; };
const seek = { kind: 'seek', asked, judge: (R, p) => (asked(R, p) ? { ok: false, why: 'low' } : { ok: true }), next: (R, p) => { const q = asked(R, p); return q ? { kind: 'pick', at: q.left[0] } : { kind: 'go' }; } };

const mix = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r.i(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const some = (r, a, n) => mix(r, a).slice(0, n);
const FL = Object.keys(FLOATS).filter(k => FLOATS[k]), SK = Object.keys(FLOATS).filter(k => !FLOATS[k]), RG = ['sand', 'carpet', 'gravel'], SL = ['butter', 'soap', 'ice'];
const ones = ids => Object.fromEntries(ids.map(i => [i, 1]));
const fixed = seed => f => { let a = seed; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; r.i = (lo, hi) => Math.floor(lo + r() * (hi - lo + 1)); return f(r); };

// rounds: 1, 2, 3 and the star round. gen(i, r) makes a fresh one for replays and for free play.
// t = spoken task per round; low/high/… = advice per kind of mistake
const clutter = (i, r) => {
  if (i === 0) { const a = some(r, ONE, 3); return { asks: a.map(id => ({ id, n: 1 })), items: mix(r, [...a, ...some(r, [...ODD, 'ball', 'duck', 'banana', 'cog'].filter(x => !a.includes(x)), 9)]).map(id => ({ id })) }; }
  if (i === 1) return { asks: ['tools', 'toys', 'food'].map(kind => ({ kind })), items: mix(r, ['tools', 'toys', 'food'].flatMap(k => some(r, KIND[k], 4))).map(id => ({ id })) };
  if (i === 2) { const a = some(r, MANY, 3), rest = [...ODD, ...ONE, ...MANY, 'ball', 'banana', 'pear', 'teddy', 'cube', 'tomato'].filter(x => !a.includes(x)); return { asks: a.map(id => ({ id })), items: mix(r, [...a.flatMap((id, k) => Array(3 + (k === 1)).fill(id)), ...some(r, rest, 20), ...some(r, rest, 5)]).map(id => ({ id })) }; }
  const C = some(r, ['red', 'yellow', 'blue'], 2); return { asks: C.map(c => ({ c })), items: mix(r, [...C.flatMap(c => some(r, KIND.paint, 5).map(id => ({ id, c }))), ...['green', 'white', ['red', 'yellow', 'blue'].find(x => !C.includes(x))].flatMap(c => some(r, KIND.paint, 6).map(id => ({ id, c }))), ...some(r, ['spring', 'log', 'cork', 'nut'], 4).map(id => ({ id }))]) };
};
export const SHOPS = [
  {
    key: 'find', name: 'Didžioji netvarka', theme: 'factory', song: 'title', color: '#10b3ac', icon: 'eye', gadget: 'box', skill: 'Pastabumas: rask, surūšiuok, suskaičiuok', ...seek,
    rounds: [3, 8, 14, 21].map((q, i) => fixed(q)(r => { r.pick = a => a[Math.floor(r() * a.length)]; return clutter(i, r); })), gen: clutter, t: ['w_find_in', 'w_find_in', 'w_find_in', 'w_find_in'],
  },
  {
    key: 'length', names: id => 'm' + id.slice(1), name: 'Upelio tiltas', theme: 'stream', song: 'city', color: '#1f9fe0', icon: 'ruler', gadget: 'tape', skill: 'Ilgis: matuok ir lygink', ...pile, measure: true,
    rounds: [{ need: 3, slots: 1, parts: ['p2', 'p3', 'p4'] }, { need: 5, slots: 1, parts: ['p3', 'p4', 'p5'] }, { need: 5, slots: 2, parts: ['p1', 'p2', 'p3'], stock: ones(['p1', 'p2', 'p3']) }, { need: 7, slots: 3, parts: ['p1', 'p2', 'p3', 'p4'], stock: ones(['p1', 'p2', 'p4', 'p3']) }],
    gen: (i, r) => { if (i === 0) { const n = r.i(2, 4); return { need: n, slots: 1, parts: ['p' + (n - 1), 'p' + n, 'p' + (n + 1)] }; } if (i === 1) { const n = r.i(4, 6), lo = r.i(Math.max(2, n - 2), Math.min(4, n)); return { need: n, slots: 1, parts: [0, 1, 2].map(q => 'p' + (lo + q)) }; } if (i === 2) { const n = r.i(4, 5), P = n === 4 ? ['p1', 'p2', 'p3'] : ['p1', 'p2', 'p3', 'p4']; return { need: n, slots: 2, parts: P, stock: ones(P) }; } const P = ['p1', 'p2', 'p3', 'p4']; return { need: r.i(6, 7), slots: 3, parts: P, stock: ones(P) }; },
    t: ['w_length_1', 'w_length_1', 'w_length_3', 'w_length_3'],
  },
  {
    key: 'weight', names: true, name: 'Miegantis meškinas', theme: 'forest', song: 'cave', color: '#ff8a1f', icon: 'scale', gadget: 'fork', skill: 'Svoris: atsverk ir subalansuok', ...pile, swap: true,
    rounds: [{ need: 3, slots: 5, parts: ['small'] }, { need: 5, slots: 4, parts: ['small', 'big'] }, { need: 4, slots: 5, parts: ['small', 'big'], start: ['big', 'small', 'big', 'small'] }, { need: 8, slots: 5, parts: ['small', 'big'] }],
    gen: (i, r) => (i === 0 ? { need: r.i(2, 5), slots: 6, parts: ['small'] } : i === 1 ? { need: r.i(4, 7), slots: 4, parts: ['small', 'big'] } : i === 2 ? { need: r.i(3, 5), slots: 5, parts: ['small', 'big'], start: mix(r, ['big', 'big', 'big', 'small']) } : { need: r.i(7, 9), slots: 5, parts: ['small', 'big'] }),
    t: ['w_weight_1', 'w_weight_2', 'w_weight_3', 'w_weight_2'],
  },
  {
    key: 'ramp', hunt: ['ball', 'duck'], name: 'Sūrio kalnelis', theme: 'farm', song: 'factory', color: '#f2ac0c', icon: 'ramp', gadget: 'jack', skill: 'Nuolydis: kuo stačiau, tuo toliau', ...step,
    rounds: [{ n: 4, target: 3, start: 1 }, { n: 6, target: 5, start: 2 }, { n: 6, target: 2, start: 5 }, { n: 7, target: 4, start: 7 }],
    gen: (i, r) => (i === 0 ? { n: 4, target: r.i(2, 3), start: 1 } : i === 1 ? { n: 6, target: r.i(4, 5), start: r.i(1, 2) } : i === 2 ? { n: 6, target: r.i(1, 3), start: r.i(5, 6) } : (() => { const t = r.i(2, 6); return { n: 7, target: t, start: t > 4 ? 1 : 7 }; })()),
    t: ['w_ramp_1', 'w_ramp_1', 'w_ramp_3', 'w_ramp_1'], line: R => (R.start > R.target ? 'w_ramp_3' : 'w_ramp_1'),
  },
  {
    key: 'gear', names: true, name: 'Krumpliaračių vartai', theme: 'factory', song: 'factory', color: '#e5261d', icon: 'gear', gadget: 'wrench', grio: true, skill: 'Krumpliaračiai: rask tinkamą dydį', ...slots((R, i, id) => (id === R.want[i] ? true : GEAR_R[id] < GEAR_R[R.want[i]] ? 'low' : 'high')),
    rounds: [{ want: ['g2'], start: ['g3'] }, { want: ['g3', 'g1'] }, { want: ['g2', 'g1'] }, { want: ['g1', 'g3', 'g2'] }].map(q => ({ ...q, slots: q.want.length, parts: ['g1', 'g2', 'g3'] })),
    gen: (i, r) => { const A = ['g1', 'g2', 'g3'], w = i === 0 ? [r.pick(A)] : i === 3 ? mix(r, A) : some(r, A, 2); return { want: w, slots: w.length, parts: A, start: i === 0 ? [r.pick(A.filter(x => x !== w[0]))] : null }; },
    t: ['w_gear_1', 'w_gear_2', 'w_gear_2', 'w_gear_2'],
  },
  {
    key: 'float', names: true, name: 'Agurkėlio plaustas', theme: 'lake', song: 'lake', color: '#27a844', icon: 'raft', gadget: 'floats', skill: 'Kas plaukia, o kas skęsta', ...slots((R, i, id) => (FLOATS[id] ? true : 'low')),
    rounds: [{ slots: 1, parts: ['log', 'stone', 'key'] }, { slots: 2, parts: ['ring', 'anvil', 'log', 'coin'] }, { slots: 3, parts: ['barrel', 'coin', 'ball', 'brick', 'log'] }, { slots: 4, parts: ['key', 'cork', 'barrel', 'stone', 'ring', 'ball'] }].map(q => ({ ...q, stock: ones(q.parts) })),
    gen: (i, r) => { const s = i + 1, bad = [2, 2, 2, 2][i], P = mix(r, [...some(r, FL, s), ...some(r, SK, bad)]); return { slots: s, parts: P, stock: ones(P) }; },
    t: ['w_float_1', 'w_float_2', 'w_float_2', 'w_float_2'],
  },
  {
    key: 'tank', names: id => (id === 'big' ? 'lt2' : 'lt1'), name: 'Ištroškusi gėlė', theme: 'garden', song: 'lake', color: '#1f6fe8', icon: 'bucket', gadget: 'tank', skill: 'Tūris: pripilk tiksliai iki linijos', ...pile, swap: true,
    rounds: [{ need: 3, slots: 3, parts: ['small', 'big'] }, { need: 6, have: 2, slots: 3, parts: ['small', 'big'] }, { need: 5, slots: 4, parts: ['small', 'big'] }, { need: 8, have: 1, slots: 4, parts: ['small', 'big'] }],
    gen: (i, r) => (i === 0 ? { need: r.i(2, 4), slots: 4, parts: ['small', 'big'] } : i === 2 ? { need: r.i(4, 6), slots: 4, parts: ['small', 'big'] } : i === 1 ? (() => { const h = r.i(1, 3); return { need: h + r.i(3, 5), have: h, slots: 3, parts: ['small', 'big'] }; })() : { need: 8, have: r.i(1, 2), slots: 4, parts: ['small', 'big'] }),
    t: ['w_tank_1', 'w_tank_3', 'w_tank_1', 'w_tank_3'],
  },
  {
    key: 'sling', hunt: ['duck', 'boot', 'banana', 'clock'], name: 'Oro paštas', theme: 'meadow', song: 'sky', color: '#4aa8ff', icon: 'mail', gadget: 'sling', skill: 'Jėga: stipriau tempi, toliau skrenda', ...pull,
    rounds: [{ n: 4, target: 2 }, { n: 5, target: 4 }, { n: 6, target: 3 }, { n: 7, target: 6 }], gen: (i, r) => { const n = [4, 5, 6, 7][i]; return { n, target: r.i(i ? 2 : 1, n - 1) }; },
    t: ['w_sling_1', 'w_sling_2', 'w_sling_2', 'w_sling_2'],
  },
  {
    key: 'wire', name: 'Šviesų mugė', theme: 'fair', song: 'space', color: '#7a4fd6', icon: 'bulb', gadget: 'reel', grio: true, skill: 'Elektra: srovei reikia ištiso kelio', ...tiles,
    rounds: [fixed(5)(wires(3, 2, 2)), fixed(11)(wires(3, 3, 3)), fixed(23)(wires(3, 3, 4)), fixed(31)(wires(3, 4, 5))], gen: (i, r) => wires(3, [2, 3, 3, 4][i], [2, 3, 4, 5][i])(r),
    t: ['w_wire_1', 'w_wire_1', 'w_wire_1', 'w_wire_1'],
  },
  {
    key: 'slide', names: true, name: 'Slidus kalnas', theme: 'ice', song: 'ice', color: '#0fa3d6', icon: 'hill', gadget: 'spreader', grio: true, skill: 'Trintis: šiurkštu laiko, slidu slysta', ...slots((R, i, id) => (R.way[i] === 'up' ? (GRIP[id] ? true : 'low') : GRIP[id] ? 'high' : true)),
    rounds: [{ way: ['up'], parts: ['soap', 'carpet', 'ice'], start: ['butter'] }, { way: ['up', 'up'], parts: ['soap', 'sand', 'butter', 'carpet'] }, { way: ['up', 'down'], parts: ['sand', 'butter', 'gravel'] }, { way: ['up', 'up', 'down'], parts: ['soap', 'gravel', 'ice', 'carpet'] }].map(q => ({ ...q, slots: q.way.length, stock: ones(q.parts) })),
    gen: (i, r) => { const way = [['up'], ['up', 'up'], ['up', 'down'], ['up', 'up', 'down']][i], up = way.filter(q => q === 'up').length, P = mix(r, [...some(r, RG, up), ...some(r, i ? SL : ['soap', 'ice'], 2)]); return { way, slots: way.length, parts: P, stock: ones(P), start: i === 0 ? ['butter'] : null }; },
    t: ['w_slide_1', 'w_slide_2', 'w_slide_3', 'w_slide_3'],
  },
  {
    key: 'pulley', names: true, hunt: ['spring', 'horn', 'pail', 'banana', 'cap', 'teddy'], name: 'Skraidantis pianinas', theme: 'music', song: 'music', color: '#f0561d', icon: 'pulley', gadget: 'winch', skill: 'Skridiniai: ratukai padeda kelti', ...pile,
    rounds: [{ need: 2 }, { need: 3, start: ['wheel', 'wheel', 'wheel', 'wheel', 'wheel'] }, { need: 4 }, { need: 5 }].map(q => ({ ...q, slots: 6, parts: ['wheel'] })),
    gen: (i, r) => { const n = [r.i(2, 3), r.i(2, 4), r.i(3, 4), r.i(4, 5)][i]; return { need: n, slots: 6, parts: ['wheel'], start: i === 1 ? Array(6).fill('wheel') : null }; },
    t: ['w_pulley_1', 'w_pulley_2', 'w_pulley_1', 'w_pulley_1'],
  },
  {
    key: 'beat', hunt: ['duck', 'boot', 'clock', 'apple', 'cube', 'teddy', 'carrot', 'cap'], name: 'Mieguistas švyturys', theme: 'harbor', song: 'music', color: '#e5412e', icon: 'drum', gadget: 'drum', skill: 'Ritmas: klausyk ir pakartok', ...pads,
    rounds: [{ seq: ['a', 'b', 'b'], pads: 2 }, { seq: ['a', 'a', 'b', 'a'], pads: 2 }, { seq: ['a', 'b', 'b', 'a', 'b', 'b'], pads: 2, hide: 3 }, { seq: ['a', 'b', 'c', 'a', 'b', 'c'], pads: 3, hide: 3 }],
    gen: (i, r) => { const L = i === 3 ? ['a', 'b', 'c'] : ['a', 'b']; let s; do s = Array.from({ length: [3, 4, 3, 3][i] }, () => r.pick(L)); while (new Set(s).size < (i === 3 ? 3 : 2)); return { seq: i > 1 ? [...s, ...s] : s, pads: L.length, hide: i > 1 ? 3 : 0 }; },
    t: ['w_beat_1', 'w_beat_1', 'w_beat_3', 'w_beat_3'],
  },
  {
    key: 'bridge', names: true, name: 'Tiltas per tarpeklį', theme: 'canyon', song: 'cave', color: '#c2532a', icon: 'bridge', gadget: 'layer', grio: true, skill: 'Tiltai: trikampiai patys tvirčiausi', ...slots((R, i, id) => (HOLDS[id] >= R.span[i] ? true : 'low')),
    rounds: [{ span: [1], parts: ['paper', 'plank', 'square'], start: ['paper'] }, { span: [1, 2], parts: ['square', 'plank', 'tri'] }, { span: [2, 1], parts: ['plank', 'square', 'tri'] }, { span: [1, 2, 2], parts: ['tri', 'plank', 'square'], stock: { tri: 2, plank: 1, square: 1 } }].map(q => ({ ...q, slots: q.span.length })),
    gen: (i, r) => { const span = i === 0 ? [1] : i === 3 ? mix(r, [1, 2, 2]) : mix(r, [1, 2]); return { span, slots: span.length, parts: i === 0 ? ['paper', 'plank', 'square'] : ['plank', 'square', 'tri'], start: i === 0 ? ['paper'] : null, stock: i === 3 ? { tri: 2, plank: 1, square: 1 } : null }; },
    t: ['w_bridge_1', 'w_bridge_2', 'w_bridge_2', 'w_bridge_2'],
  },
];
SHOPS.forEach(s => { s.n = ['gear', 'tank', 'pulley', 'bridge'].includes(s.key) ? 2 : 3; }); // where two workshops follow each other the second is shorter
export const shop = key => SHOPS.find(s => s.key === key);
export function makeRound(W, i, r = null) {
  const R = r ? W.gen(Math.min(i, 3), r) : W.rounds[Math.min(i, 3)]; return { ...R, i };
}
export function startPlan(W, R) {
  if (W.kind === 'step') return R.start; if (W.kind === 'pull') return 0; if (W.kind === 'tiles') return [...R.start]; if (W.kind === 'pads' || W.kind === 'seek') return [];
  const s = R.start || []; return W.kind === 'slots' ? Array.from({ length: R.slots }, (_, i) => s[i] || null) : [...s];
}
// applies a move to a plan; used by the scene and by the tests
export function apply(W, R, p, m) {
  if (m.kind === 'step') return Math.max(1, Math.min(R.n, p + m.d)); if (m.kind === 'pull') return m.n; if (m.kind === 'tile') return p.map((q, i) => (i === m.at ? (q + 1) % 4 : q)); if (m.kind === 'pad') return [...p, m.id]; if (m.kind === 'pick') return [...p, m.at];
  if (m.kind === 'undo') return W.kind === 'slots' ? p.map((q, i) => (i === m.at ? null : q)) : p.filter((_, i) => i !== m.at);
  if (m.kind === 'part') { if (!inStock(R, p, m.id)) return null; if (W.kind === 'slots') { const i = m.at != null && !p[m.at] ? m.at : p.findIndex(x => !x); return i < 0 ? null : p.map((q, k) => (k === i ? m.id : q)); } return p.length >= R.slots ? null : [...p, m.id]; }
  return p;
}
