// Solids for the drawings of things that stand: the side towards us, and a narrow strip of the top and of the right side.
// An outline [x, y] is pushed back by D = [right, up]: depth 0 is the near side, 1 the far side, below 0 it sticks out towards us.
// What is more to the right, or nearer, or higher, is drawn later.
import { Lit, U, p, c, l, dark, light, DK, WH } from './pen.js'; import { hull } from './solid.js';
export const GL = '#bfe6ff', LAMP = '#ffe38a', n1 = q => +q.toFixed(1), line = (L, shut = true) => 'M' + L.map(q => q.map(n1).join(' ')).join('L') + (shut ? 'Z' : '');
// corners [x, y, how round], clockwise from the bottom left -> points
export const soft = L => L.flatMap(([x, y, q = 0], i) => { if (!q) return [[x, y]]; const to = k => { const [a, b] = L[(i + k + L.length) % L.length], d = Math.hypot(a - x, b - y); return [x + (a - x) * q / d, y + (b - y) * q / d]; }, A = to(-1), B = to(1); return [0, .125, .25, .375, .5, .625, .75, .875, 1].map(t => [0, 1].map(k => A[k] * (1 - t) ** 2 + 2 * [x, y][k] * t * (1 - t) + B[k] * t * t)); });
export const box = (x, y, w, h, q = 4) => soft([[x, y + h, q], [x, y, q], [x + w, y, q], [x + w, y + h, q]]);
export const spun = (L, q, x, y) => { const k = Math.cos(q * Math.PI / 180), n = Math.sin(q * Math.PI / 180); return L.map(([a, b]) => [x + (a - x) * k - (b - y) * n, y + (a - x) * n + (b - y) * k]); };
export const round = (x, y, q, from = 0, to = 2) => Array.from({ length: 57 }, (_, i) => { const t = (from + (to - from) * i / 56) * Math.PI; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; });
export const shift = (D, v) => ([x, y]) => [x + D[0] * v, y + D[1] * v], put = (D, v, s) => `<g transform="translate(${n1(D[0] * v)} ${n1(D[1] * v)})">${s}</g>`, lift = (D, s, x = 0, y = 0) => `<g transform="translate(${x} ${y - D[1]})">${s}</g>`;
// everything of an outline that is seen from above and from the right, from depth v to u; tone(how much it looks to the right) = colour
export function sides(L, D, v, u, edge, tone) {
  const A = shift(D, v), B = shift(D, u), q = L.map((m, i) => [m, L[(i + 1) % L.length]]).map(([m, k]) => ({ m, k, x: k[1] - m[1], y: m[0] - k[0] })).filter(s => s.x * D[0] + s.y * D[1] > .01), d = s => p(line([A(s.m), A(s.k), B(s.k), B(s.m)]));
  return `<g fill="${edge}" stroke="${edge}" stroke-width="6" stroke-linejoin="round">${q.map(d).join('')}</g>` + q.map(s => { const q = s.y > 0 ? 1 : Math.max(0, s.x / Math.hypot(s.x, s.y)), t = tone(Lit.side ? Lit.side(q) : q); return `<g fill="${t}" stroke="${t}" stroke-width=".8">${d(s)}</g>`; }).join('');
}
export const paint = a => t => t < .5 ? light(a, .28 * (1 - t * 2)) : dark(a, .34 * (t * 2 - 1));
// the colour of a side that is drawn by hand: q = how much it looks to the right
export const face = (a, q, col) => (Lit.side ? paint(a)(Lit.side(q)) : col);
export const slab = (D, L, v, u, a, inner = '', w = 5, tone = paint(a)) => sides(L, D, v, u, dark(a), tone) + put(D, v, U(p(line(L)), a, inner, w));
// a place on a surface: along its edge from a to b (s), and into the depth (t)
export const on = (D, a, b) => (...K) => p(line(K.map(([s, t]) => [a[0] + (b[0] - a[0]) * s + D[0] * t, a[1] + (b[1] - a[1]) * s + D[1] * t])));
export const patch = (O, s0, s1, t0, t1) => O([s0, t0], [s1, t0], [s1, t1], [s0, t1]);
// wheels; y = the middle, q = how big
export const TYRE = t => t < .5 ? '#5d6880' : '#39415a';
export const hub = (x, y, q, col = WH) => U(c(x, y, q), DK, '', 5) + U(c(x, y, q * .44), col, '', 3);
export const wheel = (D, v, u, x, y, q, col = WH, face) => sides(round(x, y, q), D, v, u, dark(DK), TYRE) + put(D, v, face || hub(x, y, q, col));
// a round thing along x, its end looking to the right: between the depths v and u
export const ringX = (D, x, y, R, v, u) => Array.from({ length: 36 }, (_, i) => { const t = i * Math.PI / 18, k = (v + u) / 2 + (u - v) / 2 * Math.cos(t); return [x + D[0] * k, y + D[1] * k + R * Math.sin(t)]; });
export const barrel = (D, x0, x1, y, R, v, u, a, inner = '', end = '') => U(p(line(hull([...ringX(D, x0, y, R, v, u), ...ringX(D, x1, y, R, v, u)]))), a, inner, 5) + U(p(line(ringX(D, x1, y, R, v, u))), dark(a, .16), end, 4);
// a bar with a dark edge
export const bar = (col, w, d, k = 5) => l(dark(col), w + k, d) + l(col, w, d);
// the floor-side half of a wheel that sticks out of something turned over
export const stub = (D, v, u, x, y, q) => sides(round(x, y, q, 1, 2), D, v, u, dark(DK), TYRE) + U(p(line(round(x, y, q, 1, 2).map(shift(D, v)))), '#353d55', '', 5);
// [width, height, drawing]: a drawing moved into the corner of its picture
export const placed = (w, h, x, y, draw) => [w, h, a => `<g transform="translate(${-x} ${-y})">${draw(a)}</g>`];
