// The map of the searching mode: one path of levels from 1 to 60 through ten places, and the surprises at the end.
import { $, ui, button } from '../ui/hud.js'; import { svg } from '../ui/icons.js'; import { save } from '../core/save.js'; import { sfx, music } from '../core/audio.js'; import { PLACES } from './places.js'; import { ROOMS } from './rooms/index.js'; import { Flat, img } from './stage.js'; import { uri } from './figures.js'; import { rokasFace, LAYERS, BOX, picture } from './cast.js'; import { ITEMS, svgOf } from './items.js'; import { PAINTS } from '../models/hero.js'; import { talk } from './talk.js';
// the picture of a place: the room with Žybsnis, cut to what the card shows, and a few things on the shelves
const inside = (svg, x, y, w, h) => svg.replace(/width="[\d.]+" height="[\d.]+"/, `x="${x}" y="${y}" width="${w}" height="${h}"`);
const view = (P, hue) => {
  const q = ROOMS[P.id](1400, 210), [tx, ty, th] = q.truck, k = th / 720, L = LAYERS, truck = inside(picture(L.truckBack(hue) + L.joneHead(0, false) + L.truckFront(hue) + L.truckEyes(0, false, hue), BOX.truck), tx - 400 * k, ty - 720 * k, 800 * k, 720 * k), kinds = P.levels[2].rounds.flat().map(s => s.replace(/\W.*/, '')).filter(k => ITEMS[k]);
  const put = q.rows.flatMap(([x0, x1, y], i) => [0, 1, 2].map(j => { const kind = kinds[(i * 3 + j) % kinds.length] || P.sticker[0], [w, h, , , z] = ITEMS[kind]; return inside(svgOf(kind, i + j, 0), x0 + (x1 - x0) * (j * 2 + 1) / 6 - w * z / 2, y - h * z + 4, w * z, h * z); }));
  return uri(q.svg.replace(/viewBox="[^"]+" width="[\d.]+" height="[\d.]+"/, `viewBox="0 ${Math.round(ty - th * 1.02)} 1000 ${Math.round(th * 1.04)}" width="800" height="${Math.round(th * .832)}" preserveAspectRatio="xMidYMid slice"`).replace('</svg>', () => truck + put.join('') + '</svg>')).replace(/"/g, '%22').replace(/'/g, '%27');
};
export class SeekMap extends Flat {
  constructor(game, from) {
    super(game); const D = save.d, all = game.seekOpen(0), next = game.seekNext(); if (from === undefined) from = next; /* opens where the path goes on */ this.el = $('<div class="sk-map"></div>'); ui.append(this.el);
    const top = $('<div class="sk-head"></div>'); top.append(button('round', 'home', 'Pradžia', () => game.title()), $('<h1>Ieškotojai</h1>'), $(`<div class="bolts">${svg('bolt')}<b>${D.bolts}</b></div>`)); const list = this.list = $('<div class="sk-list scroll"></div>'); this.el.append(top, list);
    const opts = $('<div class="sk-opts"></div>'); for (const [k, text] of [['names', 'Sakyti pavadinimus'], ['edge', 'Baltas kontūras']]) { const b = $(`<button type="button" aria-pressed="${!!D.set[k]}"><i></i>${text}</button>`); b.addEventListener('click', () => { D.set[k] = !D.set[k]; save.put(); b.setAttribute('aria-pressed', D.set[k]); sfx('tap'); }); opts.append(b); } list.append(opts);
    let cur = null; PLACES.forEach((P, i) => {
      const c = $(`<section class="sk-place ${game.seekOpen(i * 6 + 1) ? '' : 'shut'}" style="--b:${P.color}"><h2>${P.name}</h2><div class="pic"><img alt="" draggable="false" src="${view(P, PAINTS[D.paint].c)}"></div><span class="stk ${game.seekPlace(i) ? 'got' : ''}">${img(...P.sticker)}</span><div class="six"></div></section>`), six = c.querySelector('.six');
      for (let q = 1; q <= 6; q++) { const id = i * 6 + q, done = !!D.seek[id], open = game.seekOpen(id), here = id === next; const b = $(`<button type="button" class="${done ? 'done' : open ? '' : 'lock'} ${here ? 'cur' : ''}" aria-label="${P.name}, ${id}">${open ? id : svg('lock')}${done ? `<em>${svg('star')}</em>` : ''}</button>`); b.addEventListener('click', () => this.go(b, open, id)); six.append(b); } list.append(c); if (from && Math.ceil(from / 6) === i + 1) cur = c;
    });
    const end = $(`<section class="sk-place sk-more" style="--b:#8f5bd8"><h2>Staigmenos</h2><div class="pic"><div class="mix">${[['rocket', 1], ['dino', 0], ['cake', 0], ['excavator', 0], ['guitar', 0], ['butterfly', 1]].map(q => img(...q)).join('')}</div></div><button type="button" class="${all ? '' : 'lock'}" aria-label="Staigmenos">${svg(all ? 'play' : 'lock')}</button></section>`), eb = end.querySelector('button'); eb.addEventListener('click', () => this.go(eb, all, 0)); list.append(end); if (from === 0) cur = end;
    talk.show = (text, ms) => { const s = $(`<div class="sk-bub"><i>${rokasFace()}</i><span>${text}</span></div>`); this.el.querySelector('.sk-bub')?.remove(); this.el.append(s); setTimeout(() => s.remove(), ms + 900); };
    if (cur) list.scrollTop = cur.offsetTop - (list.clientHeight - cur.offsetHeight) / 2; music.play('map', true); this.tl.wait(.5).then(() => { if (!this.left) talk.say(next === 1 ? 'Pradėkime ieškoti!' : 'Ieškome toliau!'); });
  }
  go(b, open, id) { if (this.left) return; if (!open) { sfx('bonk'); b.animate([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 240); talk.say(id ? 'Pirma užbaik ankstesnį lygį!' : 'Staigmenos atsirakins, kai sutvarkysi visas vietas!'); return; } this.left = true; sfx('go'); talk.stop(); this.game.seek(id); }
  tick(dt) { this.tl.update(dt); }
  resize() {}
}
