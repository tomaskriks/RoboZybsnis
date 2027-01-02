import { r, p, line, times, wrap, stretch } from './tools.js';
// Building site: a half-built brick house with scaffolding (its boards are the shelves), sand, a fence and a far tower crane.
export default (h, top, bare, wide, alt) => {
  const a = h - top, y = k => top + a * k, G = y(.47), B = y(.585), L = y(.665), s1 = y(.175), s2 = y(.35), b = y(.51), Z = Math.min(430, a * .36), T = y(.6), M = '#9fb0b8', W = '#b98d63', I = `site-b${Math.round(h)}-${Math.round(top)}`, C = '#dcc07a';
  const board = q => r(512, q + 24, 476, 12, '#00000014', 6) + r(496, q, 508, 24, '#e6c193', 5, `stroke="${W}" stroke-width="3"`) + line(`M500 ${q + 12}H1000`, '#cfa577', 2.5) + r(500, q + 3, 500, 5, '#f4dab4', 2);
  const pole = x => r(x - 8, y(.015), 16, L - y(.015), '#c3d0d6', 6, `stroke="${M}" stroke-width="3"`) + r(x - 24, L - 6, 48, 12, '#b4c2c9', 5, `stroke="${M}" stroke-width="3"`);
  const pane = x => r(x, y(.215), 120, y(.35) - y(.215), '#dcebf0', 3, 'stroke="#c08f76" stroke-width="3"') + r(x - 12, y(.215) - 20, 144, 22, '#e5ddd2', 4, 'stroke="#c2b5a5" stroke-width="3"');
  const jib = y(.085);
  const svg = wrap(h, `<defs><linearGradient id="site-k" x2="0" y2="1"><stop stop-color="#b5e0f7"/><stop offset="1" stop-color="#e9f6fb"/></linearGradient><linearGradient id="site-f" x2="0" y2="1"><stop stop-color="#e6d0a4"/><stop offset="1" stop-color="#f3e4c2"/></linearGradient><pattern id="${I}" width="80" height="56" patternUnits="userSpaceOnUse" y="${B}">${r(0, 0, 80, 56, '#e9bda3')}${line('M0 1H80M0 29H80M20 1V29M60 29V57', '#d6a287', 3)}</pattern></defs>
${r(0, 0, 1000, G + 20, 'url(#site-k)')}
<g fill="#fff" opacity="${alt ? 0 : .85}"><circle cx="196" cy="${y(.2)}" r="22"/><circle cx="226" cy="${y(.19)}" r="32"/><circle cx="260" cy="${y(.202)}" r="22"/></g>
${p(`M0 ${y(.33)}Q70 ${y(.33)} 130 ${y(.342)}T300 ${y(.35)}T600 ${y(.33)}${bare ? `T1000 ${y(.34)}` : ''}V${G + 20}H0Z`, '#cfe6cf')}
<g${alt ? ' opacity="0"' : wide ? ' transform="translate(72 0)"' : ''}>${line(`M62 ${y(.4)}V${y(.03)}M92 ${y(.4)}V${y(.03)}M8 ${jib}H440M92 ${jib - a * .03}H396L440 ${jib}M62 ${y(.03)}H92L420 ${jib - a * .028}`, C, 5)}${line(`M62 ${y(.4)}${times(9, i => `L${i % 2 ? 62 : 92} ${y(.4) - (y(.4) - jib) * (i + 1) / 9}`)}M110 ${jib}${times(12, i => `L${110 + (i + 1) * 25} ${i % 2 ? jib : jib - a * .03}`)}`, C, 3)}${r(6, jib, 44, 30, '#c9c6bd', 4)}${line(`M350 ${jib}V${y(.15)}q0 14 -10 12`, '#b9b09a', 4)}</g>
${times(bare ? 16 : 9, i => r(i * 66 - 20, y(.375), 58, G - y(.375) + 8, '#d9c3a0', 3, 'stroke="#c2a67c" stroke-width="2.5"'))}${r(0, y(.395), bare ? 1000 : 560, 13, '#cdb289', 3)}${r(0, y(.44), bare ? 1000 : 560, 13, '#cdb289', 3)}
${r(0, G + 4, 1000, h - G, 'url(#site-f)')}${p(`M0 ${y(.492)}Q100 ${y(.492)} 210 ${y(.497)}T430 ${y(.498)}Q720 ${y(.492)} 1000 ${y(.492)}V${G}H0Z`, '#dec595')}
${bare ? '' : `${p(`M540 ${B}V${y(.14)}H620V${y(.14) - 56}H740V${y(.14) - 112}H1010V${B}Z`, `url(#${I})`, 'stroke="#c98f74" stroke-width="4" stroke-linejoin="round"')}${pane(600)}${pane(800)}
${r(528, B - 26, 480, 30, '#d3cdc4', 4, 'stroke="#b5ada2" stroke-width="3"')}
${p(`M498 ${L - 2}C512 ${L - 30} 530 ${B + 20} 548 ${B + 4}H1010V${L + 6}C900 ${L + 24} 800 ${L + 12} 720 ${L + 16}S520 ${L + 20} 498 ${L - 2}Z`, '#b9975f', 'opacity=".28"')}
${line(`M528 ${b + 30}L${wide ? 992 : 966} ${L - 14}M${wide ? 992 : 966} ${b + 30}L528 ${L - 14}`, '#b4c2c9', 9)}${pole(522)}${pole(wide ? 1000 : 972)}${board(s1)}${board(s2)}${board(b)}`}
${[-74, 128].map(d => { const { cut, real } = stretch(bare, T, Z * .95, top, h), k = q => 1 + .9 * (real(q) - T) / (real(h) - T), x = (q, s) => Math.round(231 + (d + s * 24) * k(q)); return p(`M${[G + 30, cut, h].map(q => `${x(q, -1)} ${q}`).join('L')}L${[h, cut, G + 30].map(q => `${x(q, 1)} ${q}`).join('L')}Z`, '#dcc598', 'opacity=".55"'); }).join('')}
${line(`M560 ${y(.8)}q60 -14 120 0M780 ${y(.9)}q50 -12 110 0M40 ${y(.72)}q40 -10 80 0M470 ${y(.95)}q50 -12 100 0`, '#dcc598', 4)}
<ellipse cx="258" cy="${T - Z * .05}" rx="${Z * .56}" ry="${Z * .09}" fill="#6b4f22" opacity=".24"/><ellipse cx="752" cy="${y(.722) - 4}" rx="92" ry="15" fill="#6b4f22" opacity=".22"/>`);
  return { svg, ground: () => 'dirt', ledge: ['pallet', 744, .36], truck: [258, T, Z * .95], guide: [752, y(.722), Math.min(345, a * .205)], rows: [[535, 960, s1 + 3], [535, 960, s2 + 3], [535, 960, b + 3]], floor: () => [80, 920, y(.62), h - 90, x => (x > 470 ? y(.755) : y(.645))] };
};
