// Jonė's control panel: the block program, palette, dial and Go button. Tap or drag, both always work.
import { svg, COLORS, NAMES } from './icons.js'; import { onPress, watchLift, grab } from './press.js'; import { sfx } from '../core/audio.js';
const el = (c, h = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; return e; };
const btn = (c, h, label) => { const e = document.createElement('button'); e.type = 'button'; e.className = c; e.innerHTML = h; e.setAttribute('aria-label', label); return e; };
export class Panel {
  constructor(root, cb) {
    this.cb = cb; this.root = root; root.innerHTML = ''; this.el = el('panel'); root.appendChild(this.el);
    this.track = el('track'); this.tray = el('tray'); this.pal = el('pal'); this.go = btn('go', svg('play'), 'Paleisti programą'); this.tray.append(this.pal, this.go); this.el.append(this.track, this.tray);
    this.hand = el('hand', '<svg viewBox="0 0 64 64"><path d="M24 58c-7-6-13-14-17-20-3-5 4-9 8-5l6 6V11c0-7 10-7 10 0v15c1-5 9-4 9 1 2-4 9-3 9 2 2-3 8-2 8 3v12c0 6-3 10-6 14z" fill="#fff" stroke="#12305f" stroke-width="4" stroke-linejoin="round"/></svg>'); root.appendChild(this.hand);
    this.prog = []; this.mode = 'off'; this.bad = null; this.drag = null;
    onPress(this.go, () => { if (this.mode === 'edit') this.cb.go(); });
    this.el.addEventListener('pointerdown', e => this.down(e));
    this.mv = e => this.move(e); this.up = e => this.end(e); this.cx = e => this.end(e, true);
    window.addEventListener('pointermove', this.mv, { passive: false }); window.addEventListener('pointerup', this.up); window.addEventListener('pointercancel', this.cx); this.unwatch = watchLift(() => this.drag, () => this.cancelDrag());
  }
  destroy() { this.unwatch(); this.drag = null; window.removeEventListener('pointermove', this.mv); window.removeEventListener('pointerup', this.up); window.removeEventListener('pointercancel', this.cx); this.dropGhost(); this.root.innerHTML = ''; }
  open(stage) { this.drag = null; this.dropGhost(); this.stage = stage; this.prog = stage.program.map(b => b && { ...b, body: b.body && [...b.body] }); this.bad = this.ghost = this.hint = null; this.dialOpen = null; this.pal.innerHTML = ''; stage.palette.forEach(id => { const b = btn('blk src', svg(id), NAMES[id]); b.dataset.id = id; b.style.setProperty('--b', COLORS[id]); this.pal.appendChild(b); }); this.render(); this.layout(); }
  show(v) { this.el.classList.toggle('on', v); }
  setMode(m) { if (m !== 'edit') this.cancelDrag(); this.mode = m; this.el.dataset.mode = m; if (m !== 'edit') this.point(null); this.render(); }
  get height() { return this.el.offsetHeight; }
  units() { return 2 + this.prog.reduce((a, b) => a + (b && b.id === 'loop' ? 1 + b.body.length : 1), 0); }
  layout() {
    if (!this.stage) return; const W = Math.min(this.el.clientWidth, 760) - 24, H = window.innerHeight, maxLoop = this.stage.palette.includes('loop') || this.stage.loop ? 1 + this.stage.bodySize : 1;
    const u = 2 + this.stage.slots + (maxLoop - 1) * (this.stage.loops || 1), low = H <= 700, one = low && maxLoop === 1 && (W - 40) / 6 >= 48 ? 6 : W >= 560 && maxLoop === 1 ? 8 : 5, cols = u <= one ? u : Math.max(maxLoop + 1, Math.ceil(u / 2), Math.min(4, this.stage.slots + 2)), rows = cols >= u ? 1 : 2;
    const c = Math.floor(Math.min((W - (cols - 1) * 8) / cols, H * (rows > 1 ? low && maxLoop === 1 ? .085 : .098 : .125), 104)); const p = Math.floor(Math.min((W - this.stage.palette.length * 12) / (this.stage.palette.length + 1), H * (low ? .105 : .115), 112));
    this.el.style.setProperty('--c', c + 'px'); this.el.style.setProperty('--p', p + 'px'); this.track.style.maxWidth = cols * c + (cols - 1) * 8 + 2 + 'px'; this.track.style.minHeight = rows * c + (rows - 1) * 12 + 'px';
  }
  block(id) { const b = el('blk', svg(id)); b.dataset.id = id; b.style.setProperty('--b', COLORS[id]); return b; }
  render() {
    if (!this.stage) return; const t = this.track; t.innerHTML = ''; t.append(el('cap start', svg('flag')));
    const firstEmpty = this.nextSlot(), H = this.mode === 'edit' && this.hint;
    this.prog.forEach((b, i) => {
      const s = el('slot'); s.dataset.slot = i; const bad = this.bad && this.bad.slot === i;
      if (b && b.id === 'loop') {
        s.classList.add('loop'); s.style.setProperty('--n', b.body.length); const d = btn('dial', `${svg('loop')}<b>${b.n || '?'}</b>`, 'Kiek kartų kartoti'); d.dataset.dial = i; if (!b.n) d.classList.add('ask'); if (bad && this.bad.dial) d.classList.add('bad'); if (H && H.slot === i && H.kind === 'dial') d.classList.add('want'); if (H && H.slot === i && H.kind === 'remove') d.classList.add('rem'); s.append(d);
        b.body.forEach((id, k) => { const q = el('slot in'); q.dataset.slot = i; q.dataset.inner = k; if (H && H.kind === 'place' && H.slot === i && H.inner === k) q.classList.add('want'); if (!id && bad && this.bad.inner === k) q.classList.add('need'); if (id) { const x = this.block(id); if (bad && !this.bad.dial && this.bad.inner === k) x.classList.add('bad'); q.append(x); } else { if (firstEmpty && firstEmpty.slot === i && firstEmpty.inner === k) q.classList.add('nxt'); this.addGhost(q, i, k); } s.append(q); });
      } else if (b) { const x = this.block(b.id); if (bad) x.classList.add('bad'); if (H && H.slot === i) { if (H.kind === 'remove') x.classList.add('rem'); else s.classList.add('want'); } if (H && H.kind === 'place' && H.slot === i) this.addGhost(s, i, null, true); s.append(x); } else { if (firstEmpty && firstEmpty.slot === i) s.classList.add('nxt'); if (bad) s.classList.add('need'); if (H && H.slot === i) s.classList.add('want'); this.addGhost(s, i, null); }
      t.append(s);
    });
    t.append(el('cap stop', svg('stop')));
    if (this.dialOpen != null) { const b = this.prog[this.dialOpen]; if (b) { const box = el('dials'); this.stage.dial.forEach(n => { const x = btn('num' + (b.n === n ? ' cur' : '') + (H && H.kind === 'dial' && H.slot === this.dialOpen && H.n === n ? ' glow' : ''), n, n + (n % 100 < 10 ? ' kartus' : ' kartų')); x.dataset.num = n; box.append(x); }); t.append(box); } else this.dialOpen = null; }
    const row = [...t.children].filter(x => !x.classList.contains('dials')); row.forEach((x, i) => x.classList.toggle('eol', !!row[i + 1] && row[i + 1].offsetTop > x.offsetTop + 8));
    this.go.classList.toggle('ready', this.mode === 'edit' && !this.bad && !this.hint && this.full());
    this.go.disabled = this.mode !== 'edit';
  }
  addGhost(s, i, k, badge) { const g = this.ghost && this.ghost[i]; if (!g) return; const id = g.id === 'loop' ? (k == null ? 'loop' : g.body[k]) : g.id; if (id) { const x = this.block(id); x.classList.add(badge ? 'tip' : 'ghost'); if (badge) x.addEventListener('pointerdown', e => { e.stopPropagation(); if (this.mode === 'edit' && !this.drag && this.hint && this.hint.kind === 'place') this.place(this.hint.id); }); s.append(x); } }
  full() { return this.prog.some(Boolean) && !this.nextSlot(); }
  nextSlot() { for (let i = 0; i < this.prog.length; i++) { const b = this.prog[i]; if (b && b.id === 'loop') { const k = b.body.findIndex(x => !x); if (k >= 0) return { slot: i, inner: k }; } } const i = this.prog.findIndex(b => !b); return i < 0 ? null : { slot: i }; }
  setHint(h) { this.hint = h; this.render(); }
  changed() { this.bad = null; this.hint = null; this.render(); this.cb.change(this.prog); }
  place(id, at) {
    if (!at) {
      const H = this.hint; if (H && H.kind === 'place' && H.id === id) at = { slot: H.slot, inner: H.inner, over: true }; // a glowing block always lands where the hint means
      else if (this.bad && !this.bad.dial && this.bad.type === 'wrong') at = this.bad; // a red block is replaced straight away
      else if (id === 'loop') { const free = this.prog.findIndex(b => !b), any = this.prog.some(b => b && b.id === 'loop'), one = this.prog.findIndex(b => b && b.id !== 'loop'); at = { slot: one >= 0 && (free < 0 || !any && !this.stage.loops) ? one : free }; } // Repeat wraps the block that is already there
      else at = this.nextSlot();
    }
    if (!at || at.slot < 0) { this.track.classList.remove('nope'); void this.track.offsetWidth; this.track.classList.add('nope'); sfx('remove'); return; }
    const b = this.prog[at.slot];
    if (id === 'loop') { if (b && b.id === 'loop') return; const keep = b ? [b.id] : []; this.prog[at.slot] = { id, n: 0, body: Array.from({ length: this.stage.bodySize }, (_, i) => keep[i] || null) }; }
    else if (at.inner != null) b.body[at.inner] = id; else if (b && b.id === 'loop' && !at.over) { const k = b.body.findIndex(x => !x); b.body[k < 0 ? 0 : k] = id; } else this.prog[at.slot] = { id };
    sfx('drop'); this.changed(); const n = this.track.querySelector(`.slot[data-slot="${at.slot}"]${at.inner != null ? `[data-inner="${at.inner}"]` : ''} .blk`); n && n.classList.add('land');
    this.cb.placed && this.cb.placed(id);
  }
  take(at) { const b = this.prog[at.slot]; if (!b) return null; if (at.inner != null) { const id = b.body[at.inner]; b.body[at.inner] = null; return id; } this.prog[at.slot] = null; if (this.dialOpen === at.slot) this.dialOpen = null; return b; }
  // ---- pointer handling
  down(e) {
    if (this.mode !== 'edit' || this.drag) return; const q = e.target.closest('.num');
    if (q) { this.prog[this.dialOpen].n = +q.dataset.num; this.dialOpen = null; sfx('drop'); this.cb.dial && this.cb.dial(+q.dataset.num); this.changed(); return; }
    const d = e.target.closest('.dial'); const src = e.target.closest('.src'), blk = e.target.closest('.slot .blk:not(.ghost):not(.tip)');
    if (!d && this.dialOpen != null) { this.dialOpen = null; this.render(); }
    if (!d && !src && !blk) return; if (e.cancelable) e.preventDefault();
    const from = d ? { slot: +d.dataset.dial } : blk ? this.at(blk.closest('.slot')) : null; const id = d ? 'loop' : (src || blk).dataset.id;
    this.drag = { id, from, dial: !!d, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false }; grab(this.el, e); if (src) { src.classList.add('press'); setTimeout(() => src.classList.remove('press'), 160); } sfx('pick'); this.cb.touch && this.cb.touch();
  }
  at(s) { return s ? { slot: +s.dataset.slot, ...(s.dataset.inner != null ? { inner: +s.dataset.inner } : {}) } : null; }
  move(e) {
    const d = this.drag; if (!d || e.pointerId !== d.pid) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return;
    if (!d.on) { d.on = true; if (d.from) { d.held = this.take(d.from); this.bad = null; this.render(); } this.gh = this.block(d.id); this.gh.classList.add('fly'); this.gh.style.setProperty('--c', this.el.style.getPropertyValue('--c')); document.body.append(this.gh); }
    this.gh.style.transform = `translate(${e.clientX}px,${e.clientY - 18}px) translate(-50%,-50%) scale(1.12) rotate(-4deg)`; const s = this.hit(e.clientX, e.clientY - 14); if (s !== this.over) { this.over && this.over.classList.remove('over'); this.over = s; s && s.classList.add('over'); }
  }
  hit(x, y) { // forgiving drop: nearest slot within reach
    let best = null, bd = 1e9; this.track.querySelectorAll('.slot').forEach(s => { if (this.drag.id === 'loop' && s.classList.contains('in')) return; if (s.classList.contains('loop') && this.drag.id !== 'loop') return; const r = s.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) + Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) * .01; if (d < bd) { bd = d; best = s; } }); return bd < 46 ? best : null;
  }
  end(e, cancel) {
    const d = this.drag; if (!d || e.pointerId !== d.pid) return;
    if (!d.on) { this.drag = null; if (cancel) return; const rem = d.from && this.hint && this.hint.kind === 'remove' && this.hint.slot === d.from.slot; if (rem) { this.prog[d.from.slot] = null; this.dialOpen = null; this.compact(); sfx('remove'); this.changed(); } else if (d.dial) { this.dialOpen = this.dialOpen === d.from.slot ? null : d.from.slot; sfx('tap'); this.render(); } else if (!d.from) { this.cb.say(d.id); this.place(d.id); } else if (this.hint && this.hint.kind === 'place' && this.hint.over && this.hint.slot === d.from.slot && this.hint.inner === d.from.inner) this.place(this.hint.id); // tapping the tip above a wrong block swaps it in
      else { this.take(d.from); sfx('remove'); this.changed(); } return; }
    const s = cancel ? null : this.hit(e.clientX, e.clientY - 14); this.drag = null; this.dropGhost(); const at = this.at(s);
    if (at) { if (d.id === 'loop' && d.held) { const sw = this.prog[at.slot]; this.prog[at.slot] = d.held; if (d.from.slot !== at.slot) this.prog[d.from.slot] = sw; sfx('drop'); this.changed(); } else { if (d.from) { const o = this.prog[at.slot], old = at.inner != null ? o && o.body[at.inner] : o && o.id !== 'loop' && o.id; if (old) this.putBack(d.from, old); } else this.cb.say(d.id); this.place(d.id, at); } }
    else if (cancel && d.held) { if (d.from.inner != null) this.prog[d.from.slot].body[d.from.inner] = d.held; else this.prog[d.from.slot] = d.held; this.changed(); } else { sfx('remove'); if (d.from) this.changed(); }
  }
  putBack(at, id) { if (at.inner != null) this.prog[at.slot].body[at.inner] = id; else this.prog[at.slot] = { id }; }
  dropGhost() { document.querySelectorAll('body > .blk.fly').forEach(x => x.remove()); this.gh = null; this.over && this.over.classList.remove('over'); this.over = null; }
  cancelDrag() { const d = this.drag; if (!d) return; this.drag = null; this.dropGhost(); if (d.held) { if (d.from.inner != null) this.prog[d.from.slot].body[d.from.inner] = d.held; else this.prog[d.from.slot] = d.held; } this.render(); }
  compact() { const p = this.prog.filter(b => b && (b.id !== 'loop' || b.body.some(Boolean) || b.n)); while (p.length < this.stage.slots) p.push(null); this.prog = p; this.render(); }
  highlight(slot, inner) { this.track.querySelectorAll('.run').forEach(x => x.classList.remove('run')); if (slot == null) return; const s = this.track.querySelector(inner != null ? `.slot.in[data-slot="${slot}"][data-inner="${inner}"]` : `.slot[data-slot="${slot}"]`); const b = s && s.querySelector('.blk'); if (b) b.classList.add('run'); if (inner != null) this.track.querySelector(`[data-dial="${slot}"]`)?.classList.add('run'); }
  count(slot, n) { const b = this.track.querySelector(`[data-dial="${slot}"] b`); if (b) b.textContent = n; }
  flag(bad) { this.bad = bad; this.render(); }
  setGhost(sol) { this.ghost = sol; this.render(); }
  // animated hand: from palette block to slot, or tapping something
  point(kind, id) {
    this.hand.className = 'hand'; clearTimeout(this.pt); if (!kind) return;
    const nums = kind === 'dial' && !this.track.querySelector('.num.glow') ? this.track.querySelectorAll('.num') : [], q = kind === 'go' ? this.go : kind === 'bad' ? this.track.querySelector('.num') || this.track.querySelector('.bad,.need') : kind === 'dial' ? this.track.querySelector('.num.glow') || this.track.querySelector('.num') || this.track.querySelector('.dial.want') || this.track.querySelector('.dial.ask') || this.track.querySelector('.dial') : this.pal.querySelector(`[data-id="${id}"]`); if (!q) return; const a = q.getBoundingClientRect(), R = this.root.getBoundingClientRect(); const all = kind === 'bad' ? this.track.querySelectorAll('.num') : nums, t = all.length > 1 ? all[all.length - 1] : kind === 'drag' && (this.track.querySelector('.slot.want') || this.track.querySelector('.slot.nxt') || this.track.querySelector('.blk.bad')), h = this.hand.style;
    h.left = a.left - R.left + a.width * .5 + 'px'; h.top = a.top - R.top + a.height * .5 + 'px'; if (t) { const b = t.getBoundingClientRect(); h.setProperty('--dx', b.left + b.width / 2 - a.left - a.width / 2 + 'px'); h.setProperty('--dy', b.top + b.height / 2 - a.top - a.height / 2 + 'px'); }
    void this.hand.offsetWidth; this.hand.classList.add(all.length > 1 ? 'sweep' : t ? 'swipe' : 'tap'); // over all the numbers: "one of these", never the first one
  }
  glow(id) { this.pal.querySelectorAll('.src').forEach(x => x.classList.toggle('glow', x.dataset.id === id)); }
}
