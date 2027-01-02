// A child's room: shelves over the bed on the left, on the right a wide terrace door to the yard where the truck looks in.
import { r, p, line, times, wrap } from './tools.js';
export default (h, top, bare) => {
  const a = h - top, y = k => top + a * k, F = y(.55), s1 = y(.165), s2 = y(.34), b = y(.5), bb = y(.675), E = '#b08a62', Z = Math.min(430, a * .36), G = y(.515), B = '#8f9fca', V = y(.3);
  const shelf = q => r(44, q + 20, 430, 12, '#00000012') + r(34, q, 450, 20, '#edcda2', 6, `stroke="${E}" stroke-width="3"`) + r(42, q + 3, 434, 5, '#f8e3c3', 3);
  const curtain = (x, w) => p(`M${x} ${y(.035)}H${x + w}Q${x + w - 8} ${y(.3)} ${x + w} ${F + 8}Q${x + w / 2} ${F + 16} ${x} ${F + 8}Q${x + 6} ${y(.3)} ${x} ${y(.035)}Z`, '#a9d3cb', 'stroke="#7fb3a9" stroke-width="3" stroke-linejoin="round"') + line([.3, .68].map(k => `M${x + w * k} ${y(.06)}Q${x + w * k - 3} ${y(.3)} ${x + w * k} ${F - 6}`).join(''), '#8fc1b7', 3);
  const cloud = (x, q, k) => `<g fill="#fff" opacity=".9"><circle cx="${x}" cy="${q}" r="${24 * k}"/><circle cx="${x + 32 * k}" cy="${q - 12 * k}" r="${32 * k}"/><circle cx="${x + 66 * k}" cy="${q}" r="${22 * k}"/></g>`;
  const svg = wrap(h, `<defs><linearGradient id="bedroomK${h}" x2="0" y2="1"><stop stop-color="#a6deff"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient><linearGradient id="bedroomF${h}" x2="0" y2="1"><stop stop-color="#e3c9a8"/><stop offset="1" stop-color="#f1dfc6"/></linearGradient><clipPath id="bedroomD${h}">${r(530, y(.05), 455, F - y(.05), '#000')}</clipPath><clipPath id="bedroomG${h}">${r(0, F, 1000, h - F, '#000')}</clipPath></defs>
${r(0, 0, 1000, F + 10, '#fbeed0')}${times(10, i => r(i * 104 - 20, 0, 52, F, '#f7e5bd'))}
<g clip-path="url(#bedroomD${h})">${r(530, y(.04), 460, a * .52, `url(#bedroomK${h})`)}${cloud(590, y(.13), 1)}${cloud(850, y(.1), .8)}
${p(`M520 ${y(.37)}Q640 ${y(.27)} 780 ${y(.33)}T1000 ${y(.3)}V${F}H520Z`, '#bfe3ab')}${r(520, y(.36), 480, 12, '#f4eee2')}${r(520, y(.4), 480, 12, '#f4eee2')}${times(12, i => p(`M${528 + i * 40} ${y(.43)}V${y(.345)}l12 -14l12 14V${y(.43)}Z`, '#fdf9f0', 'stroke="#d8cdb8" stroke-width="2"'))}
${r(520, y(.425), 480, a * .14, '#a3d88f')}${p(`M640 ${y(.425)}H870L1010 ${F}H510Z`, '#d9d1c9')}${line(`M600 ${y(.462)}H912M560 ${y(.505)}H960`, '#c6bcb2', 3)}<ellipse cx="757" cy="${G - 4}" rx="${Math.min(194, Z * .47)}" ry="${Z * .075}" fill="#4f4a45" opacity=".24"/></g>
${p(`M530 ${F}V${y(.05)}H985V${F}`, 'none', 'stroke="#d9c7a6" stroke-width="18"')}${p(`M530 ${F}V${y(.05)}H985V${F}`, 'none', 'stroke="#fffaf0" stroke-width="12"')}
${r(0, F - 18, 520, 20, '#fffaf0', 0, 'stroke="#dccba9" stroke-width="2"')}
<g clip-path="url(#bedroomG${h})">${r(0, F, 1000, h - F, `url(#bedroomF${h})`)}${line(times(17, i => `M${500 + (i - 8) * 75} ${F}L${500 + (i - 8) * 75 * (h - V) / (F - V)} ${h}`), '#d9bd98', 3)}${line(times(14, i => { const m = (i * 5) % 14 - 7, q = F + (h - F) * (.08 + (i * .37) % .85), w = 75 * (q - V) / (F - V); return `M${500 + m * w} ${q}h${w}`; }), '#d9bd98', 3)}</g>
${r(518, F - 6, 478, 18, '#fffaf0', 5, 'stroke="#d9c7a6" stroke-width="3"')}
${curtain(506, 50)}${curtain(956, 50)}${line(`M506 ${y(.03)}H1000`, '#b08a62', 12)}<circle cx="504" cy="${y(.03)}" r="12" fill="#c79d70"/>
${bare ? '' : `${r(40, y(.005), 438, s2 - y(.005), '#f3dcb7', 10, 'stroke="#d2b083" stroke-width="3"')}${r(34, y(-.005), 16, s2 + 20 - y(-.005), '#e6c296', 5, `stroke="${E}" stroke-width="3"`)}${r(468, y(-.005), 16, s2 + 20 - y(-.005), '#e6c296', 5, `stroke="${E}" stroke-width="3"`)}${shelf(s1)}${shelf(s2)}
<ellipse cx="260" cy="${bb}" rx="262" ry="18" fill="#6b4a2c" opacity=".16"/>${r(30, b, 22, bb - b, '#c99d6e', 4)}${r(462, b, 22, bb - b, '#c99d6e', 4)}
${p(`M16 ${y(.645)}V${y(.43)}Q16 ${y(.41)} 36 ${y(.41)}T56 ${y(.43)}V${y(.645)}Z`, '#e6c296', `stroke="${E}" stroke-width="3"`)}
${r(50, y(.6), 420, a * .045, '#e0b888', 4, `stroke="${E}" stroke-width="3"`)}${r(50, b + 10, 425, y(.605) - b - 10, '#fff8ec', 14, 'stroke="#d6c6ab" stroke-width="3"')}
${p(`M150 ${b - 6}Q300 ${b - 14} 462 ${b - 6}Q484 ${b} 482 ${b + 24}V${y(.625)}Q440 ${y(.635)} 400 ${y(.625)}T316 ${y(.625)}T232 ${y(.625)}T150 ${y(.625)}Z`, '#c5d0ef', `stroke="${B}" stroke-width="3" stroke-linejoin="round"`)}${p(`M150 ${b - 6}h44V${y(.627)}Q170 ${y(.635)} 150 ${y(.625)}Z`, '#e6ebfa', `stroke="${B}" stroke-width="3" stroke-linejoin="round"`)}${line(`M196 ${b + 38}Q330 ${b + 30} 480 ${b + 38}`, '#aebce4', 3)}
${p(`M62 ${b + 12}Q54 ${b - 40} 76 ${b - 40}Q110 ${b - 46} 142 ${b - 38}Q160 ${b - 14} 146 ${b + 12}Q104 ${b + 18} 62 ${b + 12}Z`, '#fffdf7', 'stroke="#cdbfa6" stroke-width="3" stroke-linejoin="round"')}
${r(466, y(.475), 28, y(.645) - y(.475), '#e6c296', 10, `stroke="${E}" stroke-width="3"`)}`}
<ellipse cx="540" cy="${y(.85)}" rx="400" ry="${a * .105}" fill="#f2cdd0" stroke="#dcabb0" stroke-width="4"/><ellipse cx="540" cy="${y(.85)}" rx="330" ry="${a * .084}" fill="#f8dfdf"/><ellipse cx="540" cy="${y(.85)}" rx="230" ry="${a * .056}" fill="#f2cdd0"/>
<ellipse cx="505" cy="${y(.718)}" rx="95" ry="17" fill="#5b4632" opacity=".2"/>`);
  return { svg, ground: () => 'hard', ledge: ['bench', 236, .3], truck: [757, G, Math.min(358, Z * .86)], guide: [505, y(.722), Math.min(345, a * .205)], rows: [[55, 465, s1 + 3], [55, 465, s2 + 3], [170, 455, b + 10]], floor: () => [80, 920, y(.62), h - 90, x => x < 690 ? y(.755) : y(.64)] };
};
