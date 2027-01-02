// Turns ("ribotas žaidimas"): a grown-up sets how many levels a child plays, then the game stops until a grown-up starts the next turn.
// The turn (save.d.turn: { track, left, total }) survives a restart. A used-up one ends when the player changes (core/save.js); about an unfinished one the grown-up is asked. Only the ⏳ and the lock, held for two seconds, lead here.
import { sheet, button, ui, $ } from './hud.js'; import { save, MAX } from '../core/save.js'; import { sfx, audio } from '../core/audio.js'; import { face, nameOf, openPlayer, amount } from './who.js'; import { settings } from './parents.js'; import { svg } from './icons.js';
export const TRACKS = [['code', 'Kodo kelionė'], ['seek', 'Ieškotojai'], ['both', 'Abu, vaikas renkasi']];
export const dots = T => `<div class="tdots" aria-hidden="true">${Array.from({ length: T.total }, (_, i) => `<i class="${i < T.total - T.left ? 'on' : ''}"></i>`).join('')}</div>`;
export function note(text) { document.querySelector('.note')?.remove(); const n = $('<div class="note" role="status"></div>'); n.textContent = text; ui.append(n); setTimeout(() => n.remove(), 2200); }
// A button for grown-ups: two seconds of holding, a ring fills up meanwhile. A tap only says so.
export function holdButton(cls, icon, label, fn) {
  const b = $(`<button type="button" class="holdb ${cls}" aria-label="${label}">${svg(icon)}<svg class="ring" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/></svg></button>`); let t = 0;
  const off = () => { clearTimeout(t); if (t && b.classList.contains('holding')) note('Tėvams: palaikykite 2 sekundes'); t = 0; b.classList.remove('holding'); };
  b.addEventListener('pointerdown', e => { audio.unlock(); if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* finger gone */ } sfx('tap'); b.classList.add('holding'); clearTimeout(t); t = setTimeout(() => { t = 0; b.classList.remove('holding'); sfx('go'); fn(); }, 2000); });
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, off); return b;
}
export function openTurns(game, who) {
  const T = save.d.turn, pref = save.d.set.turn; // after a finished turn the next child is suggested
  let pick = who ?? (T && !T.left ? (save.cur + 1) % save.who.length : save.cur), { track, n } = pref, anew = -1;
  const s = sheet('<h2>Ribotas žaidimas</h2><p>Sužaidus tiek lygių, kiek pasirinksite, žaidimas užsirakina.</p><h3>Kas žaidžia?</h3><div class="tkids"></div><div class="goon"></div><h3 class="fresh">Ką žaidžia?</h3><div class="opts ttrack fresh"></div><h3 class="fresh">Kiek lygių?</h3><div class="tnum fresh"><button type="button" aria-label="Mažiau">−</button><b></b><button type="button" aria-label="Daugiau">+</button></div><div class="textra"><h3>Kodo kelionė: žvaigždės ir „O kas, jeigu?“</h3><div class="opts"></div><p></p></div><div class="tmany"></div><button type="button" class="tstart fresh">Pradėti</button><div class="opts tend"></div>', 'parent whos turns'), q = x => s.querySelector(x);
  q('.sheet').prepend(button('round x', 'close', 'Uždaryti', () => s.remove()));
  const act = (text, fn, cls = '') => { const b = $(`<button type="button" class="${cls}"></button>`); b.textContent = text; b.addEventListener('click', () => { sfx('tap'); fn(); }); return b; };
  const draw = () => {
    const K = q('.tkids'), G = q('.goon'), t = save.who[pick].turn; K.innerHTML = G.innerHTML = '';
    save.who.forEach((p, i) => { const b = act('', () => { pick = i; draw(); }, i === pick ? 'on' : ''); b.setAttribute('aria-pressed', i === pick); b.append(face(p.face), $('<b></b>'), $('<small></small>')); b.querySelector('b').textContent = nameOf(i); b.querySelector('small').textContent = !p.turn ? '' : p.turn.left ? `liko ${p.turn.left} iš ${p.turn.total}` : 'viską sužaidė'; K.append(b); });
    if (save.who.length < MAX) { const b = act('', () => { s.remove(); openPlayer(null, async () => { await game.title(); openTurns(game, save.cur); }); }, 'new'); b.append($('<i class="pf">+</i>'), $('<b>Naujas</b>')); K.append(b); }
    const left = t?.left && anew !== pick; if (left) { // not everything played: go on or start anew?
      const ask = $('<p></p>'), o = $('<div class="opts"></div>'); ask.textContent = `${nameOf(pick)}: liko ${t.left} iš ${t.total} lygių. Ką darome?`; G.append(ask, o);
      o.append(act('Tęsti likusius', () => { s.remove(); game.turnOn(pick); }, 'on'), act('Pradėti iš naujo', () => { anew = pick; draw(); })); // the old turn stays until the new one really starts
    }
    for (const x of s.querySelectorAll('.fresh')) x.hidden = !!left;
    // what a child gets is their own choice, kept for the next time
    const X = q('.textra'), own = save.who[pick], what = left ? t.track : track; X.hidden = what === 'seek'; q('.tmany').hidden = what === 'code'; q('.tmany').replaceChildren(amount({ hard: own.hard, lit: own.lit }, v => { Object.assign(own, v); save.put(); }));
    X.querySelector('.opts').replaceChildren(...[[false, 'Nerodyti'], [true, 'Rodyti']].map(([v, text]) => { const b = act(text, () => { own.extra = v; save.put(); draw(); }, own.extra === v ? 'on' : ''); b.setAttribute('aria-pressed', own.extra === v); return b; }));
    X.querySelector('p').textContent = own.extra ? 'Žvaigždė priklauso tam pačiam lygiui. „O kas, jeigu?“ skaičiuojamas kaip dar vienas lygis.' : 'Baigęs lygį, vaikas eina tik į kitą.';
    q('.ttrack').replaceChildren(...TRACKS.map(([k, text]) => act(text, () => { track = k; draw(); }, k === track ? 'on' : ''))); q('.tnum b').textContent = n;
  }; draw();
  const [less, more] = s.querySelectorAll('.tnum button'), step = d => { sfx('tap'); n = Math.max(1, Math.min(30, n + d)); q('.tnum b').textContent = n; }; less.addEventListener('click', () => step(-1)); more.addEventListener('click', () => step(1));
  q('.tstart').addEventListener('click', () => { sfx('go'); s.remove(); game.turnOn(pick, track, n); });
  const end = q('.tend'); if (T) end.append(act('Baigti ir žaisti be ribų', () => { s.remove(); game.turnOff(); })); end.append(act('Visi tėvų nustatymai', () => { s.remove(); settings(game); }));
}
