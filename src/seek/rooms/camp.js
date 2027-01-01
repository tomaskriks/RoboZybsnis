import { r, p, line, times, wrap } from './tools.js';
// Forest clearing: hills and a lake far away, pines, a stepped flat rock and a wooden table to put things on.
export default (h, top, bare) => {
  const a = h - top, y = k => top + a * k, G = y(.44), s1 = y(.175), s2 = y(.35), b = y(.51), bb = y(.68), Z = Math.min(430, a * .36), T = y(.6), E = '#a9805a', K = '#a9aaa2';
  // a pine: trunk and four soft tiers; x middle, q foot, t height
  const pine = (x, q, t, f, e) => { const w = t * .27; let d = `M${x} ${q - t}`; for (let i = 1; i < 5; i++) d += `L${x + w * (i + .6) / 4.6} ${q - t + t * .225 * i}` + (i < 4 ? `L${x + w * (i - .2) / 4.6} ${q - t + t * .225 * i}` : ''); d += `H${x - w}`; for (let i = 3; i > 0; i--) d += `L${x - w * (i - .2) / 4.6} ${q - t + t * .225 * i}L${x - w * (i + .6) / 4.6} ${q - t + t * .225 * i}`; return r(x - t * .03, q - t * .12, t * .06, t * .13, '#b89676', 3) + p(d + 'Z', f, `stroke="${e}" stroke-width="3" stroke-linejoin="round"`); };
  const svg = wrap(h, `<defs><linearGradient id="camp-k" x2="0" y2="1"><stop stop-color="#b3e0f5"/><stop offset="1" stop-color="#eaf7f6"/></linearGradient><linearGradient id="camp-f" x2="0" y2="1"><stop stop-color="#b2d994"/><stop offset="1" stop-color="#cfe9b0"/></linearGradient><linearGradient id="camp-r" x2="0" y2="1"><stop stop-color="#d9d9d1"/><stop offset="1" stop-color="#c3c4bb"/></linearGradient></defs>
${r(0, 0, 1000, h, 'url(#camp-k)')}<g fill="#fff" opacity=".85"><circle cx="270" cy="${y(.085)}" r="22"/><circle cx="302" cy="${y(.075)}" r="32"/><circle cx="336" cy="${y(.087)}" r="22"/></g>
${p(`M0 ${y(.25)}Q110 ${y(.14)} 220 ${y(.24)}Q340 ${y(.13)} 470 ${y(.23)}T1000 ${y(.2)}V${G}H0Z`, '#c3dbe0')}${p(`M0 ${y(.31)}Q160 ${y(.24)} 330 ${y(.3)}T1000 ${y(.28)}V${G}H0Z`, '#b5d9bd')}
${r(0, y(.335), 1000, G - y(.335) + 40, '#a9d8ea')}${line(`M150 ${y(.365)}h90M300 ${y(.385)}h110M90 ${y(.405)}h80M400 ${y(.355)}h60`, '#d3eef6', 5)}
${times(3, i => pine(590 + i * 165, y(.3), a * (i % 2 ? .36 : .31), '#a5d0a0', '#8dbd8b'))}${pine(478, y(.47), a * .4, '#9ccb95', '#82b47f')}
${p(`M0 ${y(.43)}Q260 ${y(.455)} 520 ${y(.43)}T1000 ${y(.43)}V${h}H0Z`, 'url(#camp-f)')}
${p(`M150 ${y(.443)}Q215 ${y(.5)} 130 ${T}L40 ${h}H520L390 ${T}Q310 ${y(.5)} 250 ${y(.443)}Z`, '#e3d6b1', 'opacity=".75"')}
${pine(40, y(.53), a * .47, '#8fc28c', '#74a874')}
${bare ? '' : `${p(`M476 ${y(.61)}Q468 ${y(.55)} 490 ${y(.5)}Q482 ${y(.45)} 500 ${y(.42)}L492 ${s2 + 34}Q490 ${s2 + 2} 530 ${s2}H562Q540 ${y(.3)} 560 ${y(.255)}L550 ${s1 + 34}Q550 ${s1 + 2} 590 ${s1}H1010V${y(.61)}Z`, 'url(#camp-r)', `stroke="${K}" stroke-width="4" stroke-linejoin="round"`)}
${p(`M550 ${s1 + 34}Q550 ${s1 + 2} 590 ${s1}H1010V${s1 + 26}Q900 ${s1 + 38} 780 ${s1 + 28}T550 ${s1 + 34}Z`, '#e9e9e2')}${p(`M492 ${s2 + 34}Q490 ${s2 + 2} 530 ${s2}H1010V${s2 + 28}Q880 ${s2 + 40} 760 ${s2 + 28}T492 ${s2 + 34}Z`, '#e9e9e2')}${line(`M530 ${s2}H1000M590 ${s1}H1000`, K, 4)}
${p(`M720 ${s1 + 42}L790 ${s1 + 36}L770 ${s2}H690ZM500 ${y(.42)}L600 ${y(.43)}L640 ${y(.61)}H476Q468 ${y(.55)} 490 ${y(.5)}Q482 ${y(.45)} 500 ${y(.42)}ZM860 ${y(.44)}L1010 ${y(.42)}V${y(.61)}H900Z`, '#b9bab0', 'opacity=".5"')}
${line(`M640 ${s1 + 60}l14 40l-10 30M890 ${s1 + 56}l-12 34M590 ${s2 + 54}l12 40M850 ${s2 + 56}l-10 30l12 26`, '#b7b8af', 4)}
${p(`M452 ${y(.622)}q-2 -44 40 -40q26 -40 62 -8q44 -26 66 14q34 -22 60 10q40 -30 76 0q40 -26 70 4q40 -40 84 -10q50 -20 90 20V${y(.625)}Z`, '#a6d18a')}
<ellipse cx="752" cy="${bb - 4}" rx="262" ry="20" fill="#4d6b35" opacity=".2"/>${line(`M590 ${b + 40}L552 ${bb - 8}M914 ${b + 40}L952 ${bb - 8}`, E, 32)}${line(`M590 ${b + 40}L552 ${bb - 8}M914 ${b + 40}L952 ${bb - 8}`, '#cfa074', 26)}${r(556, (b + bb) / 2, 392, 20, '#cfa074', 5, `stroke="${E}" stroke-width="3"`)}
${p(`M526 ${b - 20}H980L1002 ${b + 32}H500Z`, '#ecc797', `stroke="${E}" stroke-width="3" stroke-linejoin="round"`)}${line(`M517 ${b - 2}H988M508 ${b + 15}H996`, '#d3a676', 3)}${r(498, b + 30, 506, 22, '#cb9b6c', 6, `stroke="${E}" stroke-width="3"`)}`}
${line([[70, .7], [520, .8], [900, .77], [640, .9], [120, .93], [930, .93], [330, .97]].map(([x, k]) => `M${x - 14} ${y(k) - 16}q10 4 12 16M${x} ${y(k) - 24}v24M${x + 14} ${y(k) - 16}q-10 4 -12 16`).join(''), '#a5cd85', 5)}
<ellipse cx="258" cy="${T - Z * .05}" rx="${Z * .56}" ry="${Z * .09}" fill="#4d5a2a" opacity=".25"/><ellipse cx="752" cy="${y(.722) - 4}" rx="92" ry="15" fill="#4d6b35" opacity=".25"/>`);
  return { svg, ground: (x, q) => (x < 420 && q > y(.58) && x > 40 ? 'dirt' : 'grass'), ledge: ['log', 744, .36], truck: [258, T, Z * .95], guide: [752, y(.722), Math.min(345, a * .205)], rows: [[585, 975, s1 + 8], [535, 975, s2 + 8], [535, 965, b + 10]], floor: () => [80, 920, y(.62), h - 90, x => (x > 470 ? y(.755) : y(.645))] };
};
