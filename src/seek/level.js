// From the short notes in places.js to boxes with names and sentences, and the check that nothing in the picture is arguable.
import { ITEMS } from './items.js'; import { WORDS } from './words.js'; import { GROUPS, ALIKE } from './groups.js'; import { PLACES } from './places.js'; import * as PEN from './pen.js';
// many: he, she; after "Surask": he, she
// b.all: a box for one colour
const TONE = { RED: ['raudoni', 'raudonos', 'raudonus', 'raudonas'], BLUE: ['mėlyni', 'mėlynos', 'mėlynus', 'mėlynas'], GREEN: ['žali', 'žalios', 'žalius', 'žalias'], YELLOW: ['geltoni', 'geltonos', 'geltonus', 'geltonas'], ORANGE: ['oranžiniai', 'oranžinės', 'oranžinius', 'oranžines'], PURPLE: ['violetiniai', 'violetinės', 'violetinius', 'violetines'], PINK: ['rožiniai', 'rožinės', 'rožinius', 'rožines'] };
const ANY = { red: ['RED', 'raudona'], blue: ['BLUE', 'mėlyna'], green: ['GREEN', 'žalia'], yellow: ['YELLOW', 'geltona'] }, // everything of one colour
  SOLID = 'helmet bucket cap car canister boot shirt sock balloon book backpack cup pot teapot racecar bus umbrella puzzle dress rocket headphones tent watercan raincoat jumper hardhat'.split(' ');
const COLORS = ['#3f8cf0', '#ee4b38', '#8f5bd8', '#ff8a1f', '#2fb257', '#e9559b', '#1fa7a0', '#d99a00', '#4a5fd0'], up = s => s[0].toUpperCase() + s.slice(1);
export const colorsOf = kind => ITEMS[kind][3].map(c => Object.keys(TONE).find(k => PEN[k] === c)); // the colour names a kind comes in
// for the pairs: everything that looks clearly different. Near colours of the same thing are left out.
export const variants = kinds => kinds.flatMap(k => { const c = colorsOf(k), has = q => c.includes(q); return c.map((q, i) => [k, i, q]).filter(([, , q]) => !((q === 'ORANGE' && (has('RED') || has('YELLOW'))) || (q === 'PINK' && (has('RED') || has('PURPLE'))) || (!q && c.some(Boolean) && c.indexOf(undefined) !== c.lastIndexOf(undefined)))).map(q => [q[0], q[1]]); });
export function box(spec, n = 4, i = 0) {
  const [, key, only, tone, m] = spec.match(/^(\w+)(?:\(([\w,]+)\))?(?::([A-Z]+))?(?:\*(\d+))?$/), group = GROUPS[key]; n = +(m || n);
  if (ANY[key]) { const [tone, word] = ANY[key], kinds = only.split(','); return { spec, n, key, name: up(word), a: `viską, kas ${word}`, g: '', kinds, yes: kinds, may: [], tone, all: true, color: tone === 'YELLOW' ? '#e0a400' : PEN[tone] }; }
  if (group) return { spec, n, key, name: group.t, a: group.a, g: group.g, kinds: only ? only.split(',') : group.yes, yes: group.yes, may: group.may, color: COLORS[i % 9] };
  let [, many, a, g] = WORDS[key]; if (tone && key === 'hardhat') [many, a] = ['šalmai', 'šalmus']; const f = g === 'f' ? 1 : 0, B = { spec, n, key, g, kinds: [key], yes: [key], may: [], many };
  if (!tone) return { ...B, name: up(many), a, color: COLORS[i % 9] };
  return { ...B, tone, col: colorsOf(key).indexOf(tone), name: up(TONE[tone][f]), a: `${TONE[tone][2 + f]} ${a}`, bare: TONE[tone][2 + f], noun: a, many: `${TONE[tone][f]} ${many}`, color: { YELLOW: '#e0a400', PINK: '#f0609c' }[tone] || PEN[tone] };
}
export const rounds = L => (L.mode === 'pairs' ? [[{ spec: 'pairs', key: 'pairs', n: L.n, name: 'Poros', kinds: L.rounds[0][0].split(','), yes: [], may: [], color: '#8f5bd8' }]] : L.rounds.map((R, r) => { const B = R.map((s, i) => box(s, L.n, r * 3 + i)); if (B.some(b => b.key !== B[0].key)) for (const b of B) if (b.tone && !b.all) b.name = up(b.many); return B; }));
// a comma before „ir“ only closes a clause; „taures ir medalius“ inside a list is two more things in the list
const join = L => { const a = L.flatMap(x => (x.includes(',') ? [x] : x.split(' ir '))); return a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')}${a.at(-2).includes(',') ? ',' : ''} ir ${a.at(-1)}`; };
const EVERY = { m: ['Visi', 'visus'], f: ['Visos', 'visas'], one: ['Visa', 'visą'] };
// what Rokas says for the boxes that are still open
export function ask(B) {
  if (!B.length) return ''; if (B[0].key === 'pairs') return 'Surask poras! Paliesk du vienodus daiktus.';
  if (B.length === 1) { const b = B[0]; return b.g ? `Surask ${EVERY[b.g][1]} ${b.a}!` : `Surask ${b.a}!`; }
  if (B.every(b => b.tone && b.key === B[0].key)) return `Surask ${join(B.map(b => b.bare))} ${B[0].noun}!`;
  return `Surask ${join([...B].sort((a, b) => !!b.g - !!a.g || a.a.includes(',') - b.a.includes(',')).map(b => b.a))}!`;
}
const IN = { crate: 'dėžėje', case: 'lagamine', basket: 'krepšyje' }, ALL = { helpers: 'Visos mašinos su švyturėliais', prizes: 'Visos taurės ir medaliai' };
export const full = (b, into = 'crate') => (b.key === 'pairs' ? 'Visos poros surastos!' : b.g ? `${EVERY[b.g][0]} ${b.many || b.name.toLowerCase()} jau ${IN[into]}!` : `${ALL[b.key] || b.a.replace(/^viską/, 'Viskas') + ','} jau ${IN[into]}!`);
// Problems of a level: a thing that fits, or could be said to fit, a box it isn't meant for; look-alikes; missing drawings or colours.
export function problems(L) {
  const R = rounds(L), out = []; if (L.mode === 'pairs') { const have = variants(R[0][0].kinds).length; if (have < L.n) out.push(`only ${have} different things for ${L.n} pairs`); return out; }
  const all = R.flatMap((B, r) => B.map(b => ({ b, r }))); for (const { b, r } of all) {
    for (const k of b.kinds) { if (!ITEMS[k]) out.push(`${b.spec}: no drawing of ${k}`); if (!b.yes.includes(k)) out.push(`${b.spec}: ${k} does not belong`); } if (b.tone && b.kinds.some(k => ITEMS[k] && !colorsOf(k).includes(b.tone))) out.push(`${b.spec}: no such colour`);
    for (const q of all) { if (q.b === b || q.r < r) continue; if (b.all) { if (q.b.tone ? q.b.tone === b.tone : q.b.kinds.some(k => colorsOf(k).includes(b.tone))) out.push(`${b.spec}: ${q.b.spec} has that colour too`); continue; } for (const k of q.b.kinds) { if (k === b.key && b.tone && q.b.tone) { if (b.tone === q.b.tone) out.push(`${b.spec} twice`); } else if (b.yes.includes(k) || b.may.includes(k)) out.push(`${b.spec}: ${k} from ${q.b.spec} fits too`); for (const [x, y] of ALIKE) if ((x === k && b.kinds.includes(y)) || (y === k && b.kinds.includes(x))) out.push(`${b.spec}: looks like ${k} from ${q.b.spec}`); } }
  } return [...new Set(out)];
}
// how many things are in the picture
export const count = L => rounds(L).flat().reduce((a, b) => a + b.n * (b.key === 'pairs' ? 2 : 1), 0);
// The same level with more things, chosen by a grown-up for each child: hard 0 as it is (made for a three-year-old), 1 more, 2 many. A box gets more of its
// things; when one screen is too small for them, the furniture goes and then the place gets wider, so it never gets fuller than the fullest easy level.
const ROOM = 36;
// lit: no dark levels for this child. The same things are searched for in the light, so the path and its numbers stay.
export function grade(L, hard = 0, lit = false) {
  if (lit && L.mode === 'dark') L = { ...L, mode: undefined, power: undefined, beam: undefined, hi: L.place?.hi };
  if (!hard) return L; const more = most => n => n + Math.min(most, Math.round(n * (hard > 1 ? .8 : .4))), by = f => ({ ...L, n: f(L.n), rounds: L.rounds.map(R => R.map(s => s.replace(/\*(\d+)$/, (_, m) => `*${f(+m)}`))) }), top = hard * 2;
  if (L.mode === 'pairs') { const kinds = [L.rounds[0][0], L.plus].filter(Boolean).join(','); return { ...L, n: Math.min(more(top)(L.n), variants(kinds.split(',')).length), rounds: [[kinds]] }; }
  let H = by(more(top)); if (L.mode) { for (let m = top - 1; m && count(H) > ROOM; m--) H = by(more(m)); return { ...H, roomy: L.roomy || count(H) > 28, beam: (L.beam || 1) * (hard > 1 ? .9 : 1) }; } // in the dark nothing is dragged: one screen, but a smaller light
  const all = count(H), wide = Math.max(L.wide || 1, Math.ceil(all / ROOM)); return { ...H, wide: wide > 1 ? wide : undefined, roomy: L.roomy || all / wide > 24 };
}
// after the sixty levels: any place, any boxes that go together
export function endless(rnd, k) {
  const pick = a => a[Math.floor(rnd() * a.length)], P = pick(PLACES), plain = k % 5 === 4, mode = k % 4 === 3 ? pick(['dark', 'pairs']) : undefined, base = { place: P, mode, hi: P.hi, done: P.done };
  if (mode === 'pairs') { const ks = Object.keys(ITEMS).filter(q => ITEMS[q][3].length >= 3).sort(() => rnd() - .5), few = ks.splice(4); while (variants(ks).length < 9) ks.push(few.pop()); return { ...base, n: 9, rounds: [[ks.join(',')]] }; }
  if (plain) return { ...base, mode: undefined, roomy: true, n: 6, rounds: Object.keys(ANY).sort(() => rnd() - .5).map(t => [`${t}(${SOLID.filter(q => colorsOf(q).includes(ANY[t][0])).sort(() => rnd() - .5).slice(0, 6).join(',')})`]) };
  const pool = [...Object.keys(GROUPS), ...Object.keys(WORDS)]; for (let t = 0; t < 400; t++) { const L = { ...base, n: mode ? 5 : k % 3 ? 5 + Math.floor(rnd() * 2) : 3, wide: !mode && k % 3 === 2 ? 2 + (k % 6 > 3) : 0, roomy: !mode && k % 3 > 0, rounds: Array.from({ length: 3 }, () => Array.from({ length: mode ? 1 : 3 }, () => pick(pool))) }; if (mode) { L.rounds[0] = ['battery']; Object.assign(L, { power: true, hi: 'Dingo elektra! Reikia baterijų!' }); } if (new Set(L.rounds.flat()).size === L.rounds.flat().length && !problems(L).length) return L; }
  return { ...base, ...P.levels[5] };
}
