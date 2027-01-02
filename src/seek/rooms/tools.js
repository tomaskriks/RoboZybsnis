// Tools for the flat rooms of the searching mode. A room is drawn to fit any screen: 1000 units wide, h high, free from `top` down (the boxes cover what is above).
// Calm colours and soft lines only, so that the things to find stand out. Each room also says where things may lie.
export const r = (x, y, w, h, f, q = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${more}/>`, p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
export const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
// In the roomy levels the floor below the truck is stretched (see build() in stage.js). real(y) = where a height ends up, so that a straight line can be drawn bent and come out straight.
export const stretch = (bare, T, Z, top, h, drop = 24) => { const S = bare ? Math.max(0, T - Z - top - 6) : 0, cut = T + drop, fit = (h - cut + S) / (h - cut); return { cut, real: y => (y > cut ? cut + (y - cut) * fit : y) }; };
// n floor lines towards one point: a apart at the height F, b apart at h
export const rays = (n, a, b, F, h, { cut, real }) => times(n, i => { const q = i - (n - 1) / 2, x = y => +(500 + q * (a + (b - a) * (real(y) - F) / (real(h) - F))).toFixed(1); return `M${x(F)} ${F}L${x(cut)} ${cut}L${x(h)} ${h}`; });
export const wrap = (h, s) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 ${h}" width="1000" height="${h}">${s}</svg>`;
