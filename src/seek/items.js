// Everything there is to find, from the sets, and one way to draw it.
import A from './sets/a.js'; import B from './sets/b.js'; import C from './sets/c.js'; import D from './sets/d.js'; import E from './sets/e.js'; import F from './sets/f.js';
export const ITEMS = { ...A, ...B, ...C, ...D, ...E, ...F };
export const KINDS = Object.keys(ITEMS);
export function svgOf(kind, col = 0, pad = 8) { const [w, h, draw, cols] = ITEMS[kind]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}" width="${w + pad * 2}" height="${h + pad * 2}">${draw(cols[col % cols.length])}</svg>`; }
