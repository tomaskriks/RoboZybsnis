import { svg, faceSvg } from './icons.js'; import { onPress } from './press.js'; import { sfx } from '../core/audio.js'; import { voice } from '../core/voice.js'; import { save } from '../core/save.js';
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const ui = document.getElementById('ui');
export function button(cls, icon, label, fn) { const b = $(`<button type="button" class="${cls}" aria-label="${label}">${svg(icon)}</button>`); return onPress(b, e => { sfx('tap'); fn(e); }); }
export class Hud {
  constructor({ home, repeat, pips = 0 }) {
    this.el = $('<div class="hud"><div class="bar"></div><div class="say" aria-live="polite"><i></i><span></span></div></div>'); const bar = this.el.querySelector('.bar'); this.sayEl = this.el.querySelector('.say'); bar.append(button('round', 'home', 'Į žemėlapį', home));
    this.pips = $('<div class="pips"></div>'); for (let i = 0; i < pips; i++) this.pips.append($('<i></i>')); bar.append(this.pips); this.bolts = $(`<div class="bolts">${svg('bolt')}<b>${save.d.bolts}</b></div>`); bar.append(this.bolts); this.sayEl.addEventListener('click', () => repeat && repeat()); ui.append(this.el);
    voice.onLine = (w, t, ms) => this.line(w, t, ms);
  }
  line(who, text, ms) { this.sayEl.querySelector('i').innerHTML = faceSvg(who); this.sayEl.querySelector('span').textContent = text; this.sayEl.dataset.who = who; this.sayEl.classList.remove('on'); void this.sayEl.offsetWidth; this.sayEl.classList.add('on'); clearTimeout(this.t); if (!this.sticky) this.t = setTimeout(() => this.sayEl.classList.remove('on'), ms + 1400); }
  hush() { this.sayEl.classList.remove('on'); }
  stage(i) { [...this.pips.children].forEach((p, k) => { p.className = k < i ? 'done' : k === i ? 'cur' : ''; }); }
  addBolt(n = 1) { save.d.bolts += n; this.bolts.querySelector('b').textContent = save.d.bolts; this.bolts.classList.remove('hop'); void this.bolts.offsetWidth; this.bolts.classList.add('hop'); }
  hush() { clearTimeout(this.t); if (!this.sticky) this.sayEl.classList.remove('on'); }
  destroy() { clearTimeout(this.t); this.el.remove(); if (voice.onLine) voice.onLine = null; }
}
// Outside the levels (title, map, garage, parents, party) the same speech bubble appears near the top.
{ const el = $('<div class="hud free"><div class="say" aria-live="polite"><i></i><span></span></div></div>'), q = el.firstChild; let t; voice.fallback = (who, text, ms) => { if (!el.isConnected) ui.append(el); q.querySelector('i').innerHTML = faceSvg(who); q.querySelector('span').textContent = text; q.dataset.who = who; q.classList.remove('on'); void q.offsetWidth; q.classList.add('on'); clearTimeout(t); t = setTimeout(() => q.classList.remove('on'), ms + 1200); }; voice.hush = () => q.classList.remove('on'); }
// "Leave?" and other simple picture dialogs
export function sheet(html, cls = '') { const s = $(`<div class="veil ${cls}"><div class="sheet">${html}</div></div>`); ui.append(s); return s; }
export { $ };
