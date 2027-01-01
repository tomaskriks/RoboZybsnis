// How things belong to the place they lie in: which ones stand, lie, grow out of the ground or hover, and what the ground does around them.
import { ITEMS } from './items.js';
const set = s => new Set(s.split(' '));
export const SPACE = set('star planet satellite rocket astronaut'); // weightless only in the space station
const HOVER = set('butterfly bee plane heli hotair ufo balloon kite'),
  GROWS = set('tulip daisy sunflower rose mushroom flyagaric shovel flag umbrella stopsign lights'),
  POST = set('stopsign lights'), // nothing holds these up on a hard floor
  UP = set('ball football basketball apple pear orange lemon tomato pepper pineapple strawberry cherry rocket spring battery spray backpack winterhat doll glasses skateboard tape drill brick headphones crown pinecone top'),
  FLAT = set('egg wheel gear nut blueberry plate sandal fork spoon cookie rake bicycle scooter fish'),
// Left alone: animals and people stay on their feet, full pots and cups upright, and a few that would look broken on their side.
  CALM = set('snail cat dog rabbit hedgehog frog bird ladybird bee butterfly crab octopus whale turtle astronaut alien tent cake pot teapot cup pan bucket thermos piano blocks pyramid spray racecar train lantern lamp tape binoculars drum cap duck dino robodog telescope watercan dumper tractor barrow'),
  ROOF = set('car excavator mixer crane bus firetruck police ambulance skateboard sneaker slipper glasses'), // wheels or soles in the air
  BRIM = set('helmet hardhat'), // tilted onto the edge; upside down they look like bowls
  SIDE = set('headphones cherry clock winterhat tyre'), // these stand, or lie on their side; nothing in between
  RARELY = set('brick camera cheese bread'), // on the small end only now and then
  STRAIGHT = set('stopsign clock stopwatch piano map blocks compass book tape'); // never mirrored or upside down: letters, numbers, clock hands
// Solid and round: these lie with their whole volume on a long side that carries them, more or less across the picture. Never flattened, or they look cut out of paper.
export const ROUND = set('bulb bolt hammer driver brush carrot cucumber corn candy icecream lollipop pencil marker nail roller acorn trumpet maraca shovel glue pliers torch');
export const LIGHT = set('tape drill camera lights lifebuoy'); // hardly sink
const LONG = set('bulb bolt wrench hammer driver saw pliers pencil axe spoon fork carrot cucumber corn nail brush roller shovel'); // on a shelf they lie along it
export const ROLL = set('ball football basketball orange tomato lemon cabbage apple pear pinecone strawberry'); // rest any way round
// How a thing lies: [pose, angle]. a and b are two dice of the thing (0-1), so that it keeps its way of lying while it is moved around.
// stand | tip (over, on its side) | lie (flat) | grow (stuck in soft ground) | hover
export function poseOf(kind, soft, place, a, b) {
  const way = b < .5 ? -1 : 1, k = b * 2 % 1, flat = (from = .62, to = 2.5) => ['lie', from > .5 && !SIDE.has(kind) && ITEMS[kind][0] > ITEMS[kind][1] * 1.3 ? (a < .5 ? 0 : Math.PI) + (k - .5) * 1.2 : way * (from + k * (to - from))]; // never near upright: that looks like balancing
  if (HOVER.has(kind)) return ['hover', way * k * .28]; if (place === 'space' && SPACE.has(kind)) return ['hover', way * k * .6];
  if (GROWS.has(kind)) { if (soft && a < (kind === 'shovel' || kind === 'umbrella' ? .5 : .7)) return ['grow', way * k * .36]; if (kind === 'stopsign') return ['lie', way * (.2 + k * .5)]; if (kind === 'umbrella') return ['tip', way * .8]; /* open, on its edge and its handle */ if (POST.has(kind)) return ['tip', way * (1.4 + k * .3)]; return kind === 'mushroom' || kind === 'flyagaric' ? ['stand', 0] : flat(.9, 2.2); }
  if (STRAIGHT.has(kind) && (ITEMS[kind][5] > 30 || a > .55) && !CALM.has(kind) && kind !== 'stopsign') return flat(.1, .9);
  if (ROUND.has(kind)) return ['tip', (ITEMS[kind][0] > ITEMS[kind][1] * 1.2 ? (a < .5 ? 0 : Math.PI) : way * Math.PI / 2) + (k - .5) * .9];
  if (kind === 'bicycle' || kind === 'scooter') return ['lie', way * (.62 + k * .55) + (a < .3 ? Math.PI : 0)]; // never level: that looks like standing
  if (kind === 'fish' || kind === 'shell') return flat(.3, 2.8);
  if (FLAT.has(kind)) return flat(); if (ROLL.has(kind)) return ['stand', kind === 'strawberry' ? way * (1 + k * 1.2) : (b - .5) * 2 * (kind === 'apple' || kind === 'pear' || kind === 'cabbage' ? 1.5 : 3)];
  if (!UP.has(kind) && ITEMS[kind][5] > 30) return flat(); if (CALM.has(kind)) return ['stand', 0];
  if (ROOF.has(kind)) return a < (['car', 'sneaker', 'slipper', 'glasses', 'skateboard'].includes(kind) ? .62 : .86) ? ['stand', 0] : ['tip', Math.PI + way * k * .22];
  if (SIDE.has(kind)) return a < .5 ? ['stand', 0] : flat(.9, 1.95);
  if (BRIM.has(kind)) return ['stand', way * (a < .45 ? 0 : .12 + k * .3)];
  return kind !== 'top' && a < (RARELY.has(kind) ? .8 : .42) ? ['stand', 0] : ['tip', way * (1.36 + k * .42)];
}
// On a shelf: what has a base stands, long things lie along it, and the rest (clothes, sandals, flags, flowers, what flies) doesn't go there.
export const shelved = kind => (kind === 'tent' || HOVER.has(kind) || kind === 'top' ? '' : LONG.has(kind) ? 'along' : kind === 'plate' || kind === 'book' || kind === 'gear' || kind === 'nut' || kind === 'mushroom' || kind === 'flyagaric' ? 'up' : GROWS.has(kind) || FLAT.has(kind) || (!UP.has(kind) && !ROLL.has(kind) && ITEMS[kind][5] > 30) ? '' : 'up');
export const mirrored = (kind, a) => !STRAIGHT.has(kind) && a * 7 % 1 < .5;
export const flatOf = kind => FLATTEN[kind] || [.66, 3];
// Things that lie flat on the floor: how much of their depth is left when seen at a slant, and how thick they are (an edge is drawn below them).
const FLATTEN = Object.fromEntries(Object.entries({
  '.66 17': 'tyre', '.68 13': 'donut lifebuoy', '.68 9': 'gear nut wheel compass stopwatch clock camera', '.64 8': 'book', '.7 6': 'cookie pizza sandal seastar star magnet palette egg', '.66 5': 'plate medal stopsign puzzle wrench key scissors saw axe', '.78 8': 'fish shell banana',
  '.72 8': 'headphones guitar', '.9 0': 'cherry winterhat flowerpot', '.68 0': 'bicycle scooter', '.8 0': 'tulip daisy sunflower rose tennis rake ladybird', '.66 3': 'shirt trousers sock jumper jacket scarf dress raincoat glove map leaf flag', '.72 4': 'spoon fork anchor',
}).flatMap(([v, ks]) => ks.split(' ').map(k => [k, v.split(' ').map(Number)])));
// The ways a thing can rest without falling over: angles at which a flat side of its outline is down and its middle is above that side.
export function rests(rim, m, least = .22) { // least: how long that side must be
  const P = rim.map(([u, v]) => [u * m, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const q of L) { while (H.length > 1 && turn(H.at(-2), H.at(-1), q) <= 0) H.pop(); H.push(q); } H.pop(); return H; }, H = [...half(P), ...half([...P].reverse())];
  const cx = P.reduce((a, q) => a + q[0], 0) / P.length, cy = P.reduce((a, q) => a + q[1], 0) / P.length, size = Math.max(...P.map(q => Math.hypot(q[0] - cx, q[1] - cy))), out = [];
  H.forEach((a, i) => { const b = H[(i + 1) % H.length], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), at = ((cx - a[0]) * dx + (cy - a[1]) * dy) / d; if (d > size * least && at > d * .06 && at < d * .94) { const r = Math.PI - Math.atan2(dy, dx); out.push(Math.atan2(Math.sin(r), Math.cos(r))); } }); return out;
}
// the nearest of them to the angle r; a thing that has none there keeps r
export const settled = (list, r, far = .75) => { let best = r, d = far; for (const q of list) { const e = Math.abs(Math.atan2(Math.sin(q - r), Math.cos(q - r))); if (e < d) { d = e; best = q; } } return best; };
// Where a turned thing touches the ground, from its middle: [x, y, width of the foot]. rim = points around its picture.
export function footOf(rim, r, m) { const c = Math.cos(r), n = Math.sin(r), P = rim.map(([u, v]) => [u * m * c - v * n, u * m * n + v * c]), y = Math.max(...P.map(p => p[1])), h = y - Math.min(...P.map(p => p[1])), on = P.filter(p => p[1] > y - h * .09).map(p => p[0]), a = Math.min(...on), b = Math.max(...on); return [(a + b) / 2, y, b - a]; }
// what the ground looks like: c itself, l its light, d its dark; sink = how deep things stand in it
export const GROUND = {
  hard: null,
  soil: { c: '#b58d69', l: '#d5b797', d: '#8d6a4b', sink: .1 },
  sand: { c: '#f4e0b6', l: '#fff3d4', d: '#cfae74', sink: .1 },
  dirt: { c: '#ecd7ae', l: '#f8e9c8', d: '#c6a672', sink: .05 },
  grass: { c: '#a9d996', l: '#c5eab0', d: '#74b562', sink: .035, blades: true },
};
// The heap (or the blades of grass) in front of the foot of a thing. x, y = the foot on the canvas, w = width of the foot, s = how deep it stands, m = scale.
export function heap(g, G, x, y, w, s, m, seed) {
  const n = k => { const q = Math.sin(seed * 91.7 + k * 47.3) * 9973; return q - Math.floor(q); };
  if (G.blades) { const L = Math.max(4, Math.round(w / (15 * m))); for (let i = 0; i < L; i++) { const a = x + (i / (L - 1) - .5) * w * 1.16 + (n(i) - .5) * 7 * m, b = y + (4 + n(i + 20) * 6) * m, h = (17 + n(i + 40) * 13) * m + s * .4; g.fillStyle = i % 3 === 1 ? G.l : i % 3 ? '#8ecb7b' : G.d; g.beginPath(); g.moveTo(a - 5 * m, b); g.quadraticCurveTo(a - 3 * m, b - h * .6, a + (n(i + 60) - .5) * 15 * m, b - h); g.quadraticCurveTo(a + 4 * m, b - h * .5, a + 5 * m, b); g.fill(); } return; }
  const a = w * .5 + 20 * m, up = Math.min(s, 22 * m) + 6 * m, lo = 9 * m, top = q => { g.moveTo(x - a, y + q); g.bezierCurveTo(x - a * .86, y - up * .55 + q, x - a * .6, y - up * (.9 + n(1) * .3) + q, x - a * .24, y - up * .86 + q); g.bezierCurveTo(x + a * .06, y - up * (1.05 + n(2) * .25) + q, x + a * .5, y - up * (.8 + n(3) * .4) + q, x + a, y + q); };
  g.fillStyle = G.d; g.beginPath(); top(-2.5 * m); g.quadraticCurveTo(x, y + lo * 1.6, x - a, y - 2.5 * m); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1;
  g.fillStyle = G.c; g.beginPath(); top(1 * m); g.quadraticCurveTo(x, y + lo * 1.9, x - a, y + 1 * m); g.fill();
  g.strokeStyle = G.l; g.lineWidth = 3.4 * m; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - a * .62, y - up * .42); g.quadraticCurveTo(x - a * .4, y - up * .72, x - a * .14, y - up * .6); g.moveTo(x + a * .2, y - up * .4); g.quadraticCurveTo(x + a * .42, y - up * .6, x + a * .6, y - up * .24); g.stroke();
}
// what stays in soft ground when a thing is taken out
export function hole(g, G, x, y, w, m) { if (G.blades) return; g.fillStyle = G.d; g.globalAlpha = .4; g.beginPath(); g.ellipse(x, y, w * .42 + 8 * m, 8 * m, 0, 0, 7); g.fill(); g.globalAlpha = .9; g.strokeStyle = G.l; g.lineWidth = 3 * m; g.beginPath(); g.ellipse(x, y + 2 * m, w * .42 + 9 * m, 9 * m, 0, .3, 2.84); g.stroke(); g.globalAlpha = 1; }
// Low things to put other things on, for the roomy levels. Drawn 360 wide; the things stand on the line y = 26, the front reaches down to y = tall.
const E = 'stroke-linejoin="round" stroke-width="3" stroke=', q = (d, f, s) => `<path d="${d}" fill="${f}" ${E}"${s}"/>`, ln = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
export const LEDGES = {
  pallet: [76, q('M34 4H326L352 40H8Z', '#e9bf8c', '#a9805a') + ln('M25 16H335M17 28H343', '#cf9f69') + q('M8 40H352V54H8Z', '#d6a875', '#a9805a') + q('M16 54H56V76H16ZM160 54H200V76H160ZM304 54H344V76H304Z', '#b98d63', '#8f6b47')],
  bench: [86, q('M30 4H330L350 36H10Z', '#f6dcc0', '#c79b74') + ln('M60 14H300', '#fff1df', 5) + q('M10 36H350V54H10Z', '#e6bd95', '#c79b74') + q('M26 54H46V86H26ZM314 54H334V86H314Z', '#c79b74', '#a67c57')],
  rock: [82, q('M6 74Q0 40 30 22Q70 -2 190 2T334 20Q362 44 354 74Q300 90 180 84T6 74Z', '#c5c3c9', '#9d9ba6') + `<path d="M34 24Q74 4 190 8T330 24Q290 42 180 40T34 24Z" fill="#dddbe0"/>` + ln('M110 52l-10 20M250 50l8 18', '#adabb5', 4)],
  log: [78, q('M26 12H334Q350 12 350 44T334 76H26Q8 76 8 44T26 12Z', '#b98a5e', '#8a6440') + `<path d="M34 16H330Q340 22 338 32H30Q28 20 34 16Z" fill="#d0a577"/>` + ln('M60 48h70M170 60h90M210 44h60', '#96704a', 4) + q('M26 12Q44 12 44 44T26 76T8 44T26 12Z', '#f0d2a4', '#8a6440') + ln('M26 28q9 2 8 17t-9 14t-8 -15t9 -16', '#c79b66')],
  step: [78, q('M34 4H326L350 38H10Z', '#eef3f8', '#a9b9ca') + q('M10 38H350V78H10Z', '#d4dfea', '#a9b9ca') + ln('M30 58H330', '#b7c6d6', 5) + `<path d="M50 11H310" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
};
