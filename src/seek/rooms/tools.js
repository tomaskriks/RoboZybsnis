// Tools for the flat rooms of the searching mode. A room is drawn to fit any screen: 1000 units wide, h high, free from `top` down (the boxes cover what is above).
// Calm colours and soft lines only, so that the things to find stand out. Each room also says where things may lie.
export const r = (x, y, w, h, f, q = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${more}/>`, p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
export const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export const wrap = (h, s) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 ${h}" width="1000" height="${h}">${s}</svg>`;
