import { rng } from '../core/time.js';
// Level data only. `req` is the command an obstacle needs; grids are drawn as maps: S start, G goal, o pad.
export const WORLDS = [
  { name: 'Varžtų miestas', levels: [1, 2, 3] },
  { name: 'Žalioji giria', levels: [4, 5] },
  { name: 'Tolimi kraštai', levels: [6, 7, 8] },
  { name: 'Finalas', levels: [9] },
];
const seqGen = (a, b, n) => r => {
  let s; do s = Array.from({ length: n }, () => (r() < .5 ? a : b)); while (new Set(s).size < 2 || (n > 3 && s.join().match(new RegExp(`(${a},?){4}|(${b},?){4}`))));
  return { need: s };
};
const countGen = (cmd, lo, hi, extra = {}) => r => { const n = r.i(lo, hi); return { need: Array(n).fill(cmd), ...extra }; };

export const LEVELS = [
  {
    id: 1, key: 'paint', name: 'Dažų burbulai', theme: 'city', arena: 'lane', mode: 'incoming', obstacle: { smash: 'bubble' }, friend: 'griozdas', color: '#ff8a1f', badge: 'smash',
    palette: ['smash'], skill: 'Skaičiavimas ir komandų seka',
    stages: [
      { need: ['smash', 'smash'], slots: 3 },
      { need: ['smash', 'smash', 'smash'], slots: 5, gen: countGen('smash', 2, 4) },
      { need: ['smash', 'smash', 'smash', 'smash'], slots: 6, gen: countGen('smash', 3, 6) },
    ],
    star: { slots: 8, gen: countGen('smash', 7, 7) },
  },
  {
    id: 2, key: 'cave', name: 'Kristalų ola', theme: 'cave', arena: 'lane', mode: 'path', obstacle: { smash: 'crystal', jump: 'gap' }, friend: 'kurmis', color: '#1f6fe8', badge: 'jump',
    palette: ['smash', 'jump'], skill: 'Dviejų komandų pasirinkimas',
    stages: [
      { need: ['smash', 'jump'], slots: 2, icons: true },
      { need: ['smash', 'smash', 'jump'], slots: 3, gen: seqGen('smash', 'jump', 3) },
      { need: ['jump', 'smash', 'jump', 'smash'], slots: 4, gen: seqGen('smash', 'jump', 4) },
    ],
    star: { gen: seqGen('smash', 'jump', 6) },
  },
  {
    id: 3, key: 'toys', name: 'Žaislų fabrikas', theme: 'factory', arena: 'lane', mode: 'path', obstacle: { smash: 'tower', flip: 'jelly' }, friend: 'peliukas', color: '#e5261d', badge: 'flip',
    palette: ['smash', 'flip'], skill: 'Ilgesnė seka, greitas atpažinimas',
    stages: [
      { need: ['smash', 'flip', 'smash'], slots: 3, icons: true },
      { need: ['flip', 'flip', 'smash', 'flip'], slots: 4, gen: seqGen('smash', 'flip', 4) },
      { need: ['smash', 'flip', 'flip', 'smash', 'flip'], slots: 5, gen: seqGen('smash', 'flip', 5) },
    ],
    star: { bugs: 2, gen: bugged(seqGen('smash', 'flip', 6), ['smash', 'flip'], 2) },
  },
  {
    id: 4, key: 'lake', name: 'Lelijų ežeras', theme: 'lake', arena: 'grid', friend: 'anciukas', color: '#38b86a', badge: 'forward',
    palette: ['left', 'forward', 'right'], skill: 'Kryptys: tiesiai, kairėn, dešinėn',
    moves: { forward: [0, 1], left: [-1, 0], right: [1, 0] },
    stages: [
      { map: ['.G', 'oo', 'S.'], slots: 3, path: true },
      { map: ['.G.', 'oo.', 'o..', 'So.'], slots: 5, gen: gridGen(['forward', 'left', 'right'], 4, 5) },
      { map: ['..G', 'ooo', 'o..', 'oS.'], slots: 6, gen: gridGen(['forward', 'left', 'right'], 6, 6) },
    ],
    star: { gen: gridGen(['forward', 'left', 'right'], 7, 7) },
  },
  {
    id: 5, key: 'clouds', name: 'Debesų medis', theme: 'sky', arena: 'grid', vertical: true, friend: 'peledziukas', color: '#4aa8ff', badge: 'up',
    palette: ['left', 'up', 'right'], skill: 'Klaidų taisymas (derinimas)',
    moves: { up: [0, 1], left: [-1, 0], right: [1, 0] },
    stages: [
      { map: ['.G', 'oo', 'S.'], slots: 3, given: ['up', 'left', 'up'], bugs: 1 },
      { map: ['G..', 'oo.', '.o.', '.S.'], slots: 4, given: ['up', 'up', 'right', 'up'], bugs: 1, gen: gridGen(['up', 'left', 'right'], 4, 4, 1) },
      { map: ['.G', '.o', 'oo', 'o.', 'So'], start: null, slots: 5, given: ['up', 'left', 'right', 'up', 'left'], bugs: 2, gen: gridGen(['up', 'left', 'right'], 5, 5, 2) },
    ],
    star: { bugs: 3, gen: gridGen(['up', 'left', 'right'], 7, 7, 3) },
  },
  {
    id: 6, key: 'space', name: 'Kosminiai spragėsiai', theme: 'space', arena: 'lane', mode: 'swarm', obstacle: { laser: 'kernel' }, friend: 'eziukas', color: '#2447a8', badge: 'loop',
    palette: ['laser', 'loop'], dial: [3, 7, 100], bodySize: 1, skill: 'Ciklai: kartok 3, 7, 100 kartų',
    stages: [
      { need: Array(3).fill('laser'), slots: 2, loop: 3, preset: [{ id: 'loop', n: 0, body: [null] }], gen: loopGen([3, 4, 5]) },
      { need: Array(7).fill('laser'), slots: 2, loop: 7, gen: loopGen([5, 6, 7]) },
      { need: Array(100).fill('laser'), slots: 2, loop: 100 },
    ],
    // ten kernels, but the dial has no ten: 3 + 7
    star: { need: Array(10).fill('laser'), slots: 2, loop: 7, loops: 2, sol: [{ id: 'loop', n: 3, body: ['laser'] }, { id: 'loop', n: 7, body: ['laser'] }] },
  },
  {
    id: 7, key: 'ice', name: 'Ledo slėnis', theme: 'ice', arena: 'lane', mode: 'path', obstacle: { slide: 'ice', dodge: 'snowball' }, friend: 'ruoniukas', color: '#3cc4e8', badge: 'slide',
    palette: ['slide', 'dodge'], bodySize: 2, dial: [2, 3, 4], skill: 'Seka ir ciklas iš dviejų komandų',
    stages: [
      { need: ['slide', 'dodge', 'slide'], slots: 3, icons: true },
      { need: ['dodge', 'dodge', 'slide', 'dodge'], slots: 4, gen: seqGen('slide', 'dodge', 4) },
      { need: ['slide', 'dodge', 'slide', 'dodge', 'slide', 'dodge'], slots: 1, loop: 3, group: 2, palette: ['slide', 'dodge', 'loop'], preset: [{ id: 'loop', n: 0, body: [null, null] }] },
    ],
    // a repeating pair with one odd step at the end
    star: { need: ['dodge', 'slide', 'dodge', 'slide', 'dodge', 'slide', 'dodge'], slots: 2, loop: 3, palette: ['slide', 'dodge', 'loop'], sol: [{ id: 'loop', n: 3, body: ['dodge', 'slide'] }, { id: 'dodge' }], alts: [[{ id: 'dodge' }, { id: 'loop', n: 3, body: ['slide', 'dodge'] }]] },
  },
  {
    id: 8, key: 'music', name: 'Muzikos bokštas', theme: 'music', arena: 'lane', mode: 'tower', obstacle: { red: 'drum', yellow: 'drum', blue: 'drum' }, friend: 'svirplys', color: '#e5412e', badge: 'note',
    palette: ['red', 'yellow', 'blue'], skill: 'Dėsningumai ir spalvų sekos',
    stages: [
      { need: ['red', 'yellow', 'blue'], slots: 3 },
      { need: ['red', 'blue', 'red', 'blue', 'red'], slots: 5, hidden: [4], gen: r => { const [a, b] = shuffle(r); return { need: [a, b, a, b, a], hidden: [4] }; } },
      { need: ['yellow', 'yellow', 'blue', 'yellow', 'yellow', 'blue'], slots: 6, hidden: [5], gen: r => { const [a, b, c] = shuffle(r); return r() < .5 ? { need: [a, a, b, a, a, b], hidden: [5] } : { need: [a, b, c, a, b, c], hidden: [4, 5] }; } },
    ],
    star: { gen: r => { const [a, b] = shuffle(r); return { need: [a, b, b, a, b, b, a], hidden: [4, 5, 6] }; } },
  },
  {
    id: 9, key: 'pillows', name: 'Pagalvių pilis', theme: 'night', arena: 'lane', mode: 'wall', obstacle: { kick: 'pillow' }, friend: 'griozdas', color: '#f0561d', badge: 'heart', finale: true,
    palette: ['kick'], skill: 'Didysis derinimas: rask ir ištaisyk klaidą',
    stages: [
      { need: Array(3).fill('kick'), slots: 5, preset: ['kick', 'kick'], bugs: 1, gen: kickGen(2, 4) },
      { need: Array(4).fill('kick'), slots: 6, preset: ['kick', 'kick', 'kick', 'kick', 'kick', 'kick'], bugs: 1, gen: kickGen(3, 5) },
      { need: Array(5).fill('kick'), slots: 1, loop: 5, preset: [{ id: 'loop', n: 3, body: ['kick'] }], dial: [3, 4, 5], palette: ['kick', 'loop'], bodySize: 1, bugs: 1, gen: r => { const n = r.i(3, 5); return { need: Array(n).fill('kick'), loop: n, preset: [{ id: 'loop', n: r.pick([3, 4, 5].filter(x => x !== n)), body: ['kick'] }] }; } },
    ],
    star: { need: Array(6).fill('kick'), slots: 2, loop: 5, dial: [3, 4, 5], palette: ['kick', 'loop'], bodySize: 1, loops: 2, bugs: 1, preset: [{ id: 'loop', n: 4, body: ['kick'] }, 'kick'], sol: [{ id: 'loop', n: 5, body: ['kick'] }, { id: 'kick' }], alts: [[{ id: 'loop', n: 3, body: ['kick'] }, { id: 'loop', n: 3, body: ['kick'] }]] },
  },
];
function loopGen(ns) { return r => { const n = r.pick(ns); return { need: Array(n).fill('laser'), loop: n, dial: ns }; }; }
function kickGen(lo, hi) { return r => { const n = r.i(lo, hi); let g; do g = r.i(1, 6); while (g === n); return { need: Array(n).fill('kick'), preset: Array(g).fill('kick'), slots: Math.max(5, g) }; }; }
function bugged(gen, cmds, bugs) { return r => { const v = gen(r), given = [...v.need], ix = []; while (ix.length < bugs) { const i = r.i(0, given.length - 1); if (!ix.includes(i)) { ix.push(i); given[i] = cmds.find(c => c !== given[i]); } } return { ...v, given }; }; }
function shuffle(r) { const a = ['red', 'yellow', 'blue']; for (let i = 2; i > 0; i--) { const j = r.i(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; }

// Random grid puzzle: walk a non-crossing path on a 3-wide board, optionally break some commands.
function gridGen(cmds, lo, hi, bugs = 0) {
  const mv = { forward: [0, 1], up: [0, 1], left: [-1, 0], right: [1, 0] };
  return r => {
    for (let tries = 0; tries < 500; tries++) {
      const len = r.i(lo, hi); let x = r.i(0, 2), y = 0; const cells = [[x, y]], sol = [];
      while (sol.length < len) {
        const opts = cmds.filter(c => { const nx = x + mv[c][0], ny = y + mv[c][1]; return nx >= 0 && nx <= 2 && ny <= 4 && !cells.some(q => q[0] === nx && q[1] === ny); });
        if (!opts.length) break; const c = r.pick(opts); x += mv[c][0]; y += mv[c][1]; cells.push([x, y]); sol.push(c);
      }
      const ups = sol.filter(c => c === cmds.find(q => mv[q][1])).length;
      if (sol.length !== len || ups < 2 || ups === len || !mv[sol.at(-1)][1]) continue;
      if (cells.filter(q => q[1] === 0).length > 2) continue; // Jonė hovers over that corner
      const H = y + 1, map = Array.from({ length: H }, (_, row) => [0, 1, 2].map(cx => { const cy = H - 1 - row, i = cells.findIndex(q => q[0] === cx && q[1] === cy); return i === 0 ? 'S' : i === cells.length - 1 ? 'G' : i > 0 ? 'o' : '.'; }).join(''));
      const st = { map, slots: len };
      if (bugs) {
        const given = [...sol], idx = []; while (idx.length < bugs) { const i = r.i(1, len - 1); if (!idx.includes(i)) { idx.push(i); given[i] = r.pick(cmds.filter(c => c !== sol[i])); } }
        const at = p => p.reduce((q, c) => q && cells.some(z => z[0] === q[0] + mv[c][0] && z[1] === q[1] + mv[c][1]) ? [q[0] + mv[c][0], q[1] + mv[c][1]] : null, cells[0]);
        const e = at(given); if (e && e[0] === x && e[1] === y) continue;
        // no early arrival either
        if (given.some((_, i) => { const q = at(given.slice(0, i + 1)); return q && q[0] === x && q[1] === y; })) continue;
        st.given = given; st.bugs = bugs;
      }
      return st;
    }
    return {};
  };
}

// Resolve a level's stage into a concrete puzzle. Replays shuffle the puzzle when a generator exists.
export function makeStage(level, i, random = null) {
  const base = i === 3 ? level.star : level.stages[i]; if (i === 3 && !random) random = rng(7); const v = random && base.gen ? base.gen(random) : {};
  const st = { palette: level.palette, dial: level.dial, bodySize: level.bodySize || 1, ...base, ...v };
  if (v.need && !base.loop && !v.slots) st.slots = level.mode === 'incoming' ? base.slots : v.need.length;
  if (i === 3) st.star = true;
  if (v.map) { if (!v.given) delete st.given; }
  if (st.map) {
    const H = st.map.length; st.cells = [];
    st.map.forEach((row, r) => [...row].forEach((c, x) => { if (c === '.') return; const q = [x, H - 1 - r]; st.cells.push(q); if (c === 'S') st.start = q; if (c === 'G') st.goal = q; }));
    st.moves = level.moves;
  }
  const pre = st.preset || st.given || [];
  st.program = Array.from({ length: st.slots }, (_, k) => { const b = pre[k]; return !b ? null : typeof b === 'string' ? { id: b } : { id: b.id, n: b.n, body: [...b.body] }; });
  return st;
}
