// Drawing tools for the searching mode. Every item is an SVG made of a few shapes: U() draws them as one solid with a dark edge, then shades inside it.
let uid = 0; const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const dark = (c, k = .62) => mix(c, '#1d1638', k), light = (c, k = .5) => mix(c, '#ffffff', k);
export const p = d => `<path d="${d}"/>`, r = (x, y, w, h, q = 0, t = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"${t && ` transform="${t}"`}/>`, c = (x, y, q) => `<circle cx="${x}" cy="${y}" r="${q}"/>`, e = (x, y, a, b, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"${t && ` transform="${t}"`}/>`;
export const f = (col, s, o = 1) => `<g fill="${col}"${o < 1 ? ` opacity="${o}"` : ''}>${s}</g>`, l = (col, w, d, o = 1) => Lit.off && col === '#ffffff' && o < .85 ? '' : `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
// The light comes from the left. Lit.flip: where a mirrored half is drawn, so that its shade still falls to the right. Lit.off: no shade at all, for things
// that lie turned or mirrored: stage.js gives them theirs when it knows how they lie. side: how dark a side is then, 0 (on top) to 1 (to the right).
export const Lit = { flip: 0, off: false, side: null };
const lit = (col, s, o) => (Lit.off ? '' : f(col, Lit.flip ? `<g transform="matrix(-1 0 0 1 ${2 * Lit.flip} 0)">${s}</g>` : s, o));
export const sh = (s, o = .2) => lit('#2a1658', s, o), hi = (s, o = .5) => lit('#ffffff', s, o);
export const twin = (middle, draw) => { Lit.flip = middle; const s = draw(); Lit.flip = 0; return s; }; // draw() for the mirrored half; middle = the middle of that half in its own drawing
export const U = (s, col, inner = '', w = 6) => { const id = 'k' + ++uid, d = dark(col); return `<g fill="${d}" stroke="${d}" stroke-width="${w}" stroke-linejoin="round">${s}</g><clipPath id="${id}">${s}</clipPath><g clip-path="url(#${id})"><rect x="-900" y="-900" width="2600" height="2600" fill="${col}"/>${inner}</g>`; };
// shade on something that other parts already cover: only inside the shape s
export const inside = (s, inner) => { const id = 'k' + ++uid; return `<clipPath id="${id}">${s}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// light that fades away downwards, from the height a to b
export const beam = (d, col, a, b, o = .8) => { const id = 'k' + ++uid; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}"><stop stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><path d="${d}" fill="url(#${id})"/>`; };
export const ring = (x, y, a, b) => `M${x} ${y - a}a${a} ${a} 0 1 0 .01 0ZM${x} ${y - b}a${b} ${b} 0 1 1 -.01 0Z`;
export const star = (x, y, a, b = a * .45, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? b : a, t = i * Math.PI / n; return `${(x + Math.sin(t) * q).toFixed(1)} ${(y - Math.cos(t) * q).toFixed(1)}`; }).join('L') + 'Z';
export const cog = (x, y, a, b, hole, n = 8) => { let d = ''; for (let i = 0; i < n; i++) for (const [t, q] of [[-.30, b], [-.19, a], [.19, a], [.30, b]]) { const w = (i + t) * 2 * Math.PI / n; d += `${d ? 'L' : 'M'}${(x + Math.sin(w) * q).toFixed(1)} ${(y - Math.cos(w) * q).toFixed(1)}`; } return d + 'Z' + `M${x} ${y - hole}a${hole} ${hole} 0 1 0 .01 0Z`; };
export const ST = '#c3cfdf', DK = '#454e66', WD = '#e3a458', WH = '#f7f9fc';
// The colours children know by name. Things that are asked for by colour use exactly these.
export const RED = '#e8402f', BLUE = '#2f7fe8', GREEN = '#28a95a', YELLOW = '#ffc928', ORANGE = '#ff7a1a', PURPLE = '#8b52d6', PINK = '#ff7ab0', SKIN = '#f7c79e', BLACK = '#353d55';
