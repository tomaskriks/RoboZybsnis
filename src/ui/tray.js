// The workshop bench at the bottom of the screen: what is built so far (tap to take off), the parts to choose from, and the test button.
import { svg, HAND } from './icons.js'; import { fitsAsk } from '../game/shops.js'; import { sfx } from '../core/audio.js'; import { onPress, watchLift, grab } from './press.js';
const el = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; return e; };
const btn = (c, h, label) => { const e = document.createElement('button'); e.type = 'button'; e.className = c; e.innerHTML = h; e.setAttribute('aria-label', label); return e; };
export class Tray {
  constructor(root, cb) {
    this.cb = cb; this.root = root; root.innerHTML = ''; this.el = el('panel shop'); this.track = el('track'); this.tray = el('tray'); this.el.append(this.track, this.tray); this.hand = el('hand', HAND); root.append(this.el, this.hand); this.mode = 'off';
    this.el.addEventListener('pointerdown', e => this.down(e)); this.mv = e => this.move(e); this.up = e => this.end(e); window.addEventListener('pointermove', this.mv, { passive: false }); window.addEventListener('pointerup', this.up); window.addEventListener('pointercancel', this.up); this.unwatch = watchLift(() => this.drag, () => this.cancelDrag());
  }
  // the finger got lost: everything goes back to where it was
  cancelDrag() { const d = this.drag; if (!d) return; this.drag = null; d.ghost?.remove(); if (d.pull) { this.knob(0); this.cb.draw(0); } else this.bits[d.part]?.classList.remove('press'); }
  destroy() { this.unwatch(); window.removeEventListener('pointermove', this.mv); window.removeEventListener('pointerup', this.up); window.removeEventListener('pointercancel', this.up); this.drag?.ghost?.remove(); this.root.innerHTML = ''; }
  // pics: id → picture of the 3D part; names: id → spoken name for screen readers
  open(W, R, pics, names) {
    this.W = W; this.R = R; this.pics = pics; this.names = names; this.tray.innerHTML = ''; this.track.innerHTML = ''; this.bits = {}; const add = (id, b) => { this.bits[id] = b; this.tray.append(b); return b; };
    this.go = btn('go', svg('play'), 'Išbandyti'); onPress(this.go, () => { if (this.mode === 'edit') this.cb.go(); });
    if (W.kind === 'slots' || W.kind === 'pile') for (const id of R.parts) { const b = add(id, btn('part', `<img alt="" draggable="false" src="${pics[id]}"><b></b>`, names[id] || id)); b.dataset.id = id; b.addEventListener('click', e => { if (!e.detail && this.mode === 'edit') this.cb.part(id, null); }); }
    if (W.kind === 'step') for (const d of [-1, 1]) onPress(add(d < 0 ? 'down' : 'up', btn('stepb ' + (d < 0 ? 'down' : 'up'), svg(d < 0 ? 'down' : 'up'), d < 0 ? 'Žemiau' : 'Aukščiau')), () => { if (this.mode === 'edit') this.cb.step(d); });
    if (W.kind === 'pads') { for (const id of ['a', 'b', 'c'].slice(0, R.pads)) { const b = add(id, btn('padb', `<img alt="" draggable="false" src="${pics[id]}">`, names[id])); b.dataset.pad = id; b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.mode === 'edit') this.cb.pad(id); }); b.addEventListener('click', e => { if (!e.detail && this.mode === 'edit') this.cb.pad(id); }); } const q = btn('round', svg('ear'), 'Paklausyti dar kartą'); onPress(q, () => { if (this.mode === 'edit') this.cb.listen(); }); this.tray.append(q); this.ear = q; }
    if (W.kind === 'pull') { const s = add('pull', el('pull', `<div class="band"></div>${Array.from({ length: R.n }, (_, i) => `<i data-n="${i + 1}" style="--k:${(i + 1) / R.n}"><b>${i + 1}</b></i>`).join('')}<div class="knob">${svg('mail')}</div>`)); s.setAttribute('role', 'slider'); this.pull = s; }
    if (W.kind === 'seek') R.asks.forEach((a, i) => { const b = add('ask' + i, el('bin', `${a.c ? `<i style="background:${{ red: '#e5261d', yellow: '#ffc21a', blue: '#1f6fe8' }[a.c]}"></i>` : a.kind ? `<span class="tri">${a.pics.map(p => `<img alt="" src="${pics[p]}">`).join('')}</span>` : `<img alt="" src="${pics[a.id]}">`}<b></b>`)); b.dataset.i = i; });
    if (!['pads', 'pull', 'seek'].includes(W.kind)) this.tray.append(this.go); this.track.style.display = W.kind === 'slots' || W.kind === 'pile' ? '' : 'none'; this.layout();
  }
  get height() { return this.el.offsetHeight; }
  layout() {
    if (!this.R) return; const k = this.W.kind, Q = Math.min(this.el.clientWidth || innerWidth, 760) - 24, low = innerHeight <= 700, all = Object.keys(this.bits).length + (this.go.isConnected || this.go.parentNode ? 1 : 0), up = this.wrap = (k === 'slots' || k === 'pile') && (Q - (all - 1) * 12) / all < 58; // many parts on a narrow screen: the test button moves up beside the places
    if (this.go.parentNode && this.go.parentNode !== (up ? this.track : this.tray)) (up ? this.track : this.tray).append(this.go); const n = this.tray.children.length, gap = n > 5 && Q < 400 ? 6 : 12; this.tray.style.gap = gap + 'px'; const s = Math.floor(Math.min((Q - (n - 1) * gap - (this.go.parentNode === this.tray ? 5 : 0)) / n, innerHeight * (low ? .12 : .125), k === 'pads' ? 132 : 112)); this.el.style.setProperty('--p', Math.max(40, s) + 'px');
    const c = Math.floor(Math.min((Q - (this.R.slots - 1 + (up ? 1 : 0)) * 8 - (up ? 72 : 0)) / (this.R.slots || 1), innerHeight * (low ? .078 : .085), 76)); this.el.style.setProperty('--c', c + 'px');
  }
  show(v) { this.el.classList.toggle('on', v); if (!v) this.point(null); }
  setMode(m) { this.mode = m; this.el.dataset.mode = m; if (m !== 'edit') { this.point(null); this.go.classList.remove('ready', 'glow'); } }
  render(plan, stock, bad = -1) {
    const { W, R } = this; if (W.kind === 'slots' || W.kind === 'pile') {
      this.track.querySelectorAll('.chip').forEach(c => c.remove()); const end = this.go.parentNode === this.track ? this.go : null; this.full = W.kind === 'slots' && plan.length > 1 && plan.every(Boolean); this.left = id => (R.stock?.[id] ?? 99) - plan.filter(x => x === id).length; for (let i = 0; i < R.slots; i++) { const id = plan[i], b = btn('chip' + (id ? '' : ' none') + (i === bad ? ' bad' : ''), id ? `<img alt="" draggable="false" src="${this.pics[id]}">` : '', id ? `Nuimti: ${this.names[id] || id}` : 'Tuščia vieta'); b.dataset.at = i; if (id) onPress(b, () => { if (this.mode === 'edit') this.cb.undo(i); }, 9999); this.track.insertBefore(b, end); } // the test button stays where it is, a finger may be on it
      for (const id of R.parts) { const n = stock[id], b = this.bits[id]; b.classList.toggle('out', n <= 0); b.classList.toggle('swap', this.full && this.left(id) > 0); b.querySelector('b').textContent = R.stock && n > 1 ? n : ''; }
    }
    if (W.kind === 'step') { this.bits.down.classList.toggle('out', plan <= 1); this.bits.up.classList.toggle('out', plan >= R.n); }
    if (W.kind === 'pull') this.knob(plan);
    if (W.kind === 'seek') { const q = W.asked(R, plan); R.asks.forEach((a, i) => { const b = this.bits['ask' + i], all = R.items.filter(it => fitsAsk(a, it)).length, got = plan.filter(k => fitsAsk(a, R.items[k])).length; b.querySelector('b').textContent = `${got}/${all}`; b.classList.toggle('cur', !!q && q.i === i); b.classList.toggle('full', got === all); }); }
    this.go.classList.toggle('ready', W.kind === 'slots' && plan.every(Boolean) && !this.stale);
  }
  knob(v) { const s = this.pull, w = s.clientWidth, k = Math.max(0, v) / this.R.n; s.style.setProperty('--x', k); s.querySelectorAll('i').forEach(i => i.classList.toggle('on', +i.dataset.n <= Math.round(v))); }
  mark(v) { this.pull?.querySelectorAll('i').forEach(i => i.classList.toggle('was', +i.dataset.n === v)); }
  // all choices at once: "pick one of these", without giving the answer away
  tease() { let i = 0; for (const b of Object.values(this.bits)) { if (b.classList.contains('out')) continue; b.classList.remove('tease'); void b.offsetWidth; b.style.animationDelay = i++ * .16 + 's'; b.classList.add('tease'); } }
  glow(id) { Object.entries(this.bits || {}).forEach(([k, b]) => b.classList.toggle('glow', k === id)); this.go.classList.toggle('glow', id === 'go'); this.track.querySelectorAll('.chip').forEach(c => c.classList.toggle('rem', id === 'undo' + c.dataset.at)); }
  // hand over a button: 'go', 'undo2', a part id, 'pull3', 'listen'
  point(what) {
    const h = this.hand; if (!what) { h.className = 'hand'; return; } let t = what === 'go' ? this.go : what === 'listen' ? this.ear : what.startsWith('undo') ? this.track.children[+what.slice(4)] : what.startsWith('pull') ? this.pull : this.bits[what]; if (!t) return;
    const r = t.getBoundingClientRect(), q = this.root.getBoundingClientRect(); if (what.startsWith('pull')) { const f = r.width - 76; h.style.left = r.left - q.left + 30 + 'px'; h.style.setProperty('--dx', f * +what.slice(4) / this.R.n + 'px'); h.style.setProperty('--dy', '0px'); } else h.style.left = r.left - q.left + r.width * .5 + 'px'; h.style.top = r.top - q.top + r.height * .55 + 'px'; h.className = 'hand ' + (what.startsWith('pull') ? 'swipe' : 'tap');
  }
  /* parts: tap or drag up into the picture; the sling: drag the knob along the track and let go */
  down(e) {
    if (this.mode !== 'edit' || this.drag) return; this.cb.touch();
    const s = e.target.closest('.pull'); if (s) { this.drag = { id: e.pointerId, pull: true }; grab(this.el, e); this.slide(e); return; }
    const p = e.target.closest('.part'); if (!p) return; const out = p.classList.contains('out'); this.drag = { id: e.pointerId, part: p.dataset.id, x: e.clientX, y: e.clientY, out, swap: out && this.full && this.left(p.dataset.id) > 0 }; p.classList.add('press'); grab(this.el, e);
  }
  // the parcel on the sling itself was grabbed: pulling left or down counts, `len` pixels are a full pull
  pullFrom(e, len) { if (this.mode !== 'edit' || this.drag) return; this.drag = { id: e.pointerId, pull: true, v: 0, from: { x: e.clientX, y: e.clientY, len } }; if (e.cancelable) e.preventDefault(); grab(e.target, e); sfx('pick'); this.slide(e); }
  slide(e) { const f = this.drag.from, r = this.pull.getBoundingClientRect(), v = f ? Math.max(0, Math.min(1, (Math.max(0, f.x - e.clientX) + Math.max(0, e.clientY - f.y)) / f.len)) * this.R.n : Math.max(0, Math.min(1, (e.clientX - r.left - 38) / (r.width - 76))) * this.R.n; this.drag.v = v; this.knob(v); this.cb.draw(v); }
  move(e) {
    const d = this.drag; if (!d || e.pointerId !== d.id) return; e.preventDefault(); if (d.pull) return this.slide(e); if (d.out && !d.swap) return;
    if (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) { d.ghost = el('part fly', `<img alt="" src="${this.pics[d.part]}">`); d.ghost.style.setProperty('--p', getComputedStyle(this.el).getPropertyValue('--p')); document.body.append(d.ghost); sfx('pick'); }
    if (d.ghost) d.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-62%)`;
  }
  end(e) {
    const d = this.drag; if (!d || e.pointerId !== d.id) return; this.drag = null; if (d.pull) { const v = Math.round(d.v); if (this.mode !== 'edit') return; if (e.type === 'pointercancel' || v < 1) { this.knob(0); this.cb.draw(0); return; } this.knob(v); this.cb.fire(v); return; }
    this.bits[d.part]?.classList.remove('press'); const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.part,.go'), at = document.elementFromPoint(e.clientX, e.clientY)?.closest('.chip'); d.ghost?.remove(); if (this.mode !== 'edit' || e.type === 'pointercancel') return; if (d.out && !(d.swap && at)) { this.nope(d.part); return; } if (d.ghost && over) return; this.cb.part(d.part, at ? +at.dataset.at : null);
  }
  nope(id) { const b = this.bits[id]; if (!b) return; sfx('bonk'); this.cb.name?.(id); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
}
