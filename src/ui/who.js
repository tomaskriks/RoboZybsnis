// Players (up to four), chosen by a grown-up on the title screen. Renaming and deleting are in the parents' settings.
import { sheet, button, $ } from './hud.js'; import { save, FACES, MAX } from '../core/save.js'; import { picture } from '../core/gfx.js'; import { Critter } from '../models/cast.js'; import { STOPS } from '../game/stops.js'; import { sfx, audio } from '../core/audio.js'; import { levelOf, COUNT } from '../seek/places.js'; import { count, grade } from '../seek/level.js';
const COLOR = { katinas: '#ffd9a8', meskinas: '#ffe08a', anciukas: '#a9dcff', ruoniukas: '#ffc2cf', peledziukas: '#c9ee9b', karve: '#b9e6c4', eziukas: '#d7c8ff', peliukas: '#ffd2e6' }, ANIMAL = { katinas: 'Katinas', meskinas: 'Meškinas', anciukas: 'Ančiukas', ruoniukas: 'Ruoniukas', peledziukas: 'Pelėdžiukas', karve: 'Karvė', eziukas: 'Ežiukas', peliukas: 'Peliukas' };
export const face = f => { const e = $(`<i class="pf" style="--b:${COLOR[f]}"><img alt="" draggable="false"></i>`); e.firstChild.src = picture('fr' + f, () => new Critter(f), { dir: [0, .1, 1], zoom: .6 }); return e; };
export const nameOf = i => save.who[i].name || `Žaidėjas ${i + 1}`;
const done = p => Object.keys(p.done).length + Object.keys(p.shop).length;
// the searching levels for one child: how many things, and whether some levels are dark. now: { hard, lit }, set gets the same
export function amount(now, set) {
  const e = $('<div class="amount"><h3>Ieškotojai: kiek daiktų?</h3><div class="opts many"></div><p></p><h3>Ieškotojai: tamsūs lygiai</h3><div class="opts dark"></div><p></p></div>'), [many, dark] = e.querySelectorAll('p');
  const row = (q, list, key) => e.querySelector(q).replaceChildren(...list.map(([v, text]) => { const b = $(`<button type="button" class="${v === now[key] ? 'on' : ''}" aria-pressed="${v === now[key]}">${text}</button>`); b.addEventListener('click', () => { sfx('tap'); now = { ...now, [key]: v }; set(now); draw(); }); return b; }));
  const draw = () => {
    row('.many', [[0, 'Mažai'], [1, 'Daugiau'], [2, 'Daug']], 'hard'); row('.dark', [[false, 'Rodyti'], [true, 'Be tamsos']], 'lit');
    many.textContent = `Nuo ${count(grade(levelOf(1), now.hard))} daiktų pirmame lygyje iki ${count(grade(levelOf(COUNT), now.hard))} paskutiniame.`;
    dark.textContent = now.lit ? 'Visuose lygiuose šviesu.' : 'Kai kuriuose lygiuose tamsu, vaikas pirštu šviečia prožektoriumi.';
  }; draw(); return e;
}
// one line per player; names are typed by people, so they only ever go in as text
export function rows(tap) {
  const box = $('<div class="who"></div>'); save.who.forEach((p, i) => { const b = $('<button type="button"><span><b></b><small></small></span></button>'); b.prepend(face(p.face)); b.querySelector('b').textContent = nameOf(i); b.querySelector('small').textContent = `Įveikta: ${done(p)} iš ${STOPS.length}`; b.classList.toggle('on', i === save.cur); b.addEventListener('click', () => { sfx('tap'); tap(i); }); box.append(b); }); return box;
}
export function openWho(game) {
  audio.unlock(); const s = sheet('<h2>Kas žaidžia?</h2>', 'parent whos'), q = s.querySelector('.sheet'); q.prepend(button('round x', 'close', 'Uždaryti', () => s.remove()));
  const box = rows(i => { if (i === save.cur) return s.remove(); save.use(i); game.title(); }); q.append(box);
  if (save.who.length < MAX) { const b = $('<button type="button" class="new"><i class="pf">+</i><span><b>Naujas žaidėjas</b></span></button>'); b.addEventListener('click', () => { sfx('tap'); s.remove(); openPlayer(null, () => game.title()); }); box.append(b); }
  q.append($('<p>Kiekvienas žaidėjas turi savo pažangą. Vardą pakeisti ar žaidėją ištrinti galite tėvų nustatymuose (mygtukas su krumpliaračiu).</p>'));
}
// i: which player to change, null for a new one
export function openPlayer(i, then) {
  const old = i == null ? null : save.who[i], taken = save.who.filter(p => p !== old).map(p => p.face); let pick = old ? old.face : FACES.find(f => !taken.includes(f));
  const s = sheet(`<h2>${old ? 'Žaidėjas' : 'Naujas žaidėjas'}</h2><h3><label for="pname">Vardas</label></h3><input id="pname" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><h3>Gyvūnas</h3><div class="faces"></div><div class="opts"><button type="button" class="on ok">${old ? 'Išsaugoti' : 'Sukurti'}</button></div>`, 'parent whos'), q = s.querySelector('.sheet'), inp = s.querySelector('input'), box = s.querySelector('.faces'); q.prepend(button('round x', 'close', 'Uždaryti', () => s.remove())); if (old) inp.value = old.name;
  FACES.forEach(f => { const b = $(`<button type="button" aria-label="${ANIMAL[f]}"></button>`), no = taken.includes(f); b.append(face(f)); b.disabled = no; b.classList.toggle('on', f === pick); b.addEventListener('click', () => { sfx('tap'); pick = f; [...box.children].forEach(x => x.classList.toggle('on', x === b)); }); box.append(b); });
  let { hard, lit } = old || { hard: 0, lit: false }; s.querySelector('.ok').parentNode.before(amount({ hard, lit }, v => { ({ hard, lit } = v); }));
  const ok = () => { inp.blur(); sfx('go'); if (old) save.edit(i, inp.value, pick); else save.add(inp.value, pick); Object.assign(old || save.d, { hard, lit }); save.put(); s.remove(); then(); }; s.querySelector('.ok').addEventListener('click', ok); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  if (old) { const b = $('<button type="button" class="warn">Ištrinti žaidėją</button>'); b.addEventListener('click', () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tikrai? Pažanga dings. Spauskite dar kartą'; return; } save.remove(i); sfx('remove'); s.remove(); then(); }); s.querySelector('.ok').parentNode.append(b); }
}
