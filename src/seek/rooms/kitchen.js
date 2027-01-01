// A kitchen: terrace door with the truck on the left; cooker, worktop and sink under two open shelves on the right.
import { r, p, line, times, wrap } from './tools.js';
export default (h, top, bare) => {
  const a = h - top, y = k => top + a * k, F = y(.55), s1 = y(.165), s2 = y(.34), b = y(.49), bb = y(.69), E = '#b08a62', Z = Math.min(430, a * .36), G = y(.515), C = '#8db09c', V = y(.33), c = b + 56, H = bb - 22 - c;
  const shelf = q => r(478, q + 20, 500, 14, '#00000012', 6) + [520, 925].map(x => p(`M${x} ${q + 16}h18v34q-18 -4 -18 -34Z`, '#c99d6e')).join('') + r(468, q, 520, 22, '#edcda2', 7, `stroke="${E}" stroke-width="3"`) + r(475, q + 3, 506, 6, '#f8e3c3', 3);
  const door = (x, w, k) => r(x, c + 14, w, H - 28, '#cfe3d5', 8, `stroke="${C}" stroke-width="3"`) + r(k ? x + 14 : x + w - 22, c + 34, 8, H * .3, '#f6efe0', 4, `stroke="${C}" stroke-width="2"`);
  const n = 11, z = i => V + (F - V) / (1 - i * (1 - (F - V) / (h - V)) / (n - 2)), X = (j, q) => 500 + (j - 7) * 88 * (q - V) / (F - V);
  const svg = wrap(h, `<defs><linearGradient id="kitchenK${h}" x2="0" y2="1"><stop stop-color="#a6deff"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient><clipPath id="kitchenD${h}">${r(30, y(.045), 405, F - y(.045), '#000')}</clipPath><clipPath id="kitchenG${h}">${r(0, F, 1000, h - F, '#000')}</clipPath></defs>
${r(0, 0, 1000, F + 10, '#fdeedd')}${r(458, 0, 542, b, '#f4fafa')}${line(times(Math.ceil(a * .52 / 62), i => `M458 ${b - i * 62}H1000`) + times(9, i => `M${458 + i * 66} 0V${b}`), '#d8e8e8', 3)}
<g clip-path="url(#kitchenD${h})">${r(30, y(.04), 410, a * .5, `url(#kitchenK${h})`)}<g fill="#fff" opacity=".9"><circle cx="270" cy="${y(.125)}" r="22"/><circle cx="302" cy="${y(.115)}" r="30"/><circle cx="334" cy="${y(.125)}" r="20"/></g>
${r(78, y(.24), 18, a * .2, '#c0a184')}<circle cx="60" cy="${y(.2)}" r="62" fill="#a5d69a"/><circle cx="112" cy="${y(.225)}" r="50" fill="#b3dea6"/>
${p(`M20 ${y(.43)}V${y(.335)}${times(10, () => 'q22 -26 44 0')}V${y(.43)}Z`, '#8fcb84')}
${r(20, y(.415), 420, a * .15, '#e9dccb')}${line(`M20 ${y(.448)}H440M20 ${y(.493)}H440${times(7, i => `M${232 + (i - 3) * 62} ${y(.415)}L${232 + (i - 3) * 92} ${F}`)}`, '#d5c4ae', 3)}<ellipse cx="232" cy="${G - 4}" rx="${Z * .52}" ry="${Z * .075}" fill="#4f4a45" opacity=".24"/></g>
${p(`M30 ${F}V${y(.045)}H435V${F}`, 'none', 'stroke="#d3c3ab" stroke-width="22"')}${p(`M30 ${F}V${y(.045)}H435V${F}`, 'none', 'stroke="#fffdf8" stroke-width="16"')}${line(`M38 ${y(.105)}H427M232 ${y(.05)}V${y(.105)}`, '#d3c3ab', 12)}${line(`M38 ${y(.105)}H427M232 ${y(.05)}V${y(.105)}`, '#fffdf8', 7)}
<g clip-path="url(#kitchenG${h})">${r(0, F, 1000, h - F, '#f8e9d6')}${p(times(n, i => { const q = z(i), w = z(i + 1) > q ? z(i + 1) : h + 300; return times(14, j => (i + j) % 2 || X(j + 1, q) < 0 || X(j, q) > 1000 ? '' : `M${[X(j, q), q, X(j + 1, q), q, X(j + 1, w), w, X(j, w), w].map(Math.round).join(' ')}Z`); }), '#f0d9be')}</g>
${r(14, F - 6, 437, 18, '#fffdf8', 5, 'stroke="#d3c3ab" stroke-width="3"')}
${bare ? '' : `${shelf(s1)}${shelf(s2)}
${p(`M968 ${b - 6}V${b - 86}Q968 ${b - 122} 940 ${b - 122}T912 ${b - 92}`, 'none', 'stroke="#8fa3ad" stroke-width="20" stroke-linecap="round"')}${p(`M968 ${b - 6}V${b - 86}Q968 ${b - 122} 940 ${b - 122}T912 ${b - 92}`, 'none', 'stroke="#d5e0e5" stroke-width="14" stroke-linecap="round"')}${line(`M974 ${b - 40}h18`, '#8fa3ad', 12)}${r(952, b - 18, 32, 14, '#c3d1d8', 5, 'stroke="#8fa3ad" stroke-width="3"')}
${r(450, bb - 12, 560, 26, '#00000016', 13)}${r(478, bb - 24, 522, 26, '#9a8f86', 3)}
${r(466, c - 6, 540, H + 8, '#bcd6c5', 4, `stroke="${C}" stroke-width="3"`)}${door(646, 168, 0)}${door(824, 168, 1)}
${r(470, c - 6, 164, H + 10, '#f3f1ee', 6, 'stroke="#a9a39d" stroke-width="3"')}${times(4, i => `<circle cx="${495 + i * 38}" cy="${c + 16}" r="10" fill="#cfcac5" stroke="#a9a39d" stroke-width="3"/>`)}${r(484, c + 38, 136, H - 52, '#dedad6', 10, 'stroke="#a9a39d" stroke-width="3"')}${r(499, c + 66, 106, H - 92, '#8f99a3', 10)}${p(`M512 ${c + 66}h34l-41 ${H - 100}h-6V${c + 96}Z`, '#a5aeb7')}${r(496, c + 46, 112, 9, '#fff', 5, 'stroke="#a9a39d" stroke-width="2"')}
${p(`M478 ${b - 22}H1000V${b + 34}H454Z`, '#f2d2a5', `stroke="${E}" stroke-width="3" stroke-linejoin="round"`)}${r(454, b + 32, 552, 24, '#d9ad7a', 6, `stroke="${E}" stroke-width="3"`)}
${p(`M492 ${b - 15}H628L624 ${b + 26}H474Z`, '#7f8993', 'stroke="#69737d" stroke-width="3" stroke-linejoin="round"')}${[[526, -5, 20], [594, -5, 20], [517, 15, 24], [592, 15, 24]].map(([x, q, w]) => `<ellipse cx="${x}" cy="${b + q}" rx="${w}" ry="6" fill="none" stroke="#b3bcc4" stroke-width="3"/>`).join('')}
${p(`M900 ${b - 12}H990L994 ${b + 22}H894Z`, '#b9c8cf', 'stroke="#8fa3ad" stroke-width="4" stroke-linejoin="round"')}${p(`M908 ${b - 8}H984L986 ${b + 2}H905Z`, '#9fb1ba')}`}
<ellipse cx="760" cy="${y(.718)}" rx="95" ry="17" fill="#5b4632" opacity=".2"/>`);
  return { svg, ground: () => 'hard', ledge: ['bench', 744, .34], truck: [232, G, Z * .92], guide: [760, y(.722), Math.min(345, a * .205)], rows: [[485, 972, s1 + 3], [485, 972, s2 + 3], [634, 890, b + 12]], floor: () => [80, 920, y(.62), h - 90, x => x > 450 ? y(.755) : y(.64)] };
};
