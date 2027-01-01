// Drawing tools for the searching mode. Every item is an SVG made of a few shapes: U() draws them as one solid with a dark edge, then shades inside it.
let uid = 0; const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const dark = (c, k = .62) => mix(c, '#1d1638', k), light = (c, k = .5) => mix(c, '#ffffff', k);
export const p = d => `<path d="${d}"/>`, r = (x, y, w, h, q = 0, t = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"${t && ` transform="${t}"`}/>`, c = (x, y, q) => `<circle cx="${x}" cy="${y}" r="${q}"/>`, e = (x, y, a, b, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"${t && ` transform="${t}"`}/>`;
export const f = (col, s, o = 1) => `<g fill="${col}"${o < 1 ? ` opacity="${o}"` : ''}>${s}</g>`, l = (col, w, d, o = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const sh = (s, o = .2) => f('#2a1658', s, o), hi = (s, o = .5) => f('#ffffff', s, o);
export const U = (s, col, inner = '', w = 6) => { const id = 'k' + ++uid, d = dark(col); return `<g fill="${d}" stroke="${d}" stroke-width="${w}" stroke-linejoin="round">${s}</g><clipPath id="${id}">${s}</clipPath><g clip-path="url(#${id})"><rect x="-900" y="-900" width="2600" height="2600" fill="${col}"/>${inner}</g>`; };
export const ring = (x, y, a, b) => `M${x} ${y - a}a${a} ${a} 0 1 0 .01 0ZM${x} ${y - b}a${b} ${b} 0 1 1 -.01 0Z`;
export const star = (x, y, a, b = a * .45, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? b : a, t = i * Math.PI / n; return `${(x + Math.sin(t) * q).toFixed(1)} ${(y - Math.cos(t) * q).toFixed(1)}`; }).join('L') + 'Z';
export const cog = (x, y, a, b, hole, n = 8) => { let d = ''; for (let i = 0; i < n; i++) for (const [t, q] of [[-.30, b], [-.19, a], [.19, a], [.30, b]]) { const w = (i + t) * 2 * Math.PI / n; d += `${d ? 'L' : 'M'}${(x + Math.sin(w) * q).toFixed(1)} ${(y - Math.cos(w) * q).toFixed(1)}`; } return d + 'Z' + `M${x} ${y - hole}a${hole} ${hole} 0 1 0 .01 0Z`; };
export const ST = '#c3cfdf', DK = '#454e66', WD = '#e3a458', WH = '#f7f9fc';
// The colours children know by name. Things that are asked for by colour use exactly these.
export const RED = '#e8402f', BLUE = '#2f7fe8', GREEN = '#28a95a', YELLOW = '#ffc928', ORANGE = '#ff7a1a', PURPLE = '#8b52d6', PINK = '#ff7ab0', SKIN = '#f7c79e', BLACK = '#353d55';
