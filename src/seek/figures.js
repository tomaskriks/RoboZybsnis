// Žybsnis with Jonė and Rokas wait like regular people: they look around a little and blink. Rokas's mouth moves while he speaks, and he can point.
// Every pose is a few flat layers, drawn from the SVG once and kept; a figure is painted again only when something about it changes.
import { LAYERS, BOX, SHOULDER, picture } from './cast.js';
export const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s), load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('picture')); i.src = src; });
const CROP = { joneHead: [255, 50, 290, 320], truckEyes: [160, 372, 480, 145], rokasHead: [-122, -388, 244, 226] }, LOOK = [-1, -.5, 0, .5, 1], R = Math.random;
const head = () => ({ at: 2, to: 2, next: 1 + R() * 3, step: 0, blink: 1 + R() * 4, shut: false });
class Figure {
  constructor(box, place, px, dpr) { const [x, y, h] = place, B = this.box = BOX[box]; this.k = h * px * dpr / (box === 'truck' ? 720 : 375); this.u = h / (box === 'truck' ? 720 : 375); this.px = px; this.feet = [x, y]; this.c = document.createElement('canvas'); this.c.width = Math.ceil(B[2] * this.k); this.c.height = Math.ceil(B[3] * this.k); this.g = this.c.getContext('2d'); const o = box === 'truck' ? [400, 720] : [0, 0]; this.o = o; this.c.style.cssText = `position:absolute;left:0;top:0;width:${B[2] * this.u * px}px;height:${B[3] * this.u * px}px`; this.layers = new Map(); this.place(x); this.dirty = true; }
  place(x) { this.x = x; this.c.style.transform = `translate(${(x + (this.box[0] - this.o[0]) * this.u) * this.px}px,${(this.feet[1] + (this.box[1] - this.o[1]) * this.u) * this.px}px)`; }
  // a layer as a small canvas, or nothing while it is still being made
  layer(name, ...a) {
    const key = name + a.join(), had = this.layers.get(key); if (had !== undefined) return had; const b = CROP[name] || this.box, w = Math.ceil(b[2] * this.k), h = Math.ceil(b[3] * this.k); this.layers.set(key, null);
    load(uri(picture(LAYERS[name](...a), b, w))).then(i => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); this.layers.set(key, { c, x: (b[0] - this.box[0]) * this.k, y: (b[1] - this.box[1]) * this.k }); this.dirty = true; }).catch(() => this.layers.delete(key)); return null;
  }
  live(h, dt, talking) { // true when the head has moved
    const was = h.at + (h.shut ? 9 : 0); if ((h.next -= dt) < 0) { h.next = 1.4 + R() * 3.4; h.to = talking || R() < .45 ? 2 : Math.floor(R() * 5); } if ((h.step -= dt) < 0 && h.at !== h.to) { h.at += Math.sign(h.to - h.at); h.step = .07; } if ((h.blink -= dt) < 0) h.blink = 2.2 + R() * 3.6; h.shut = h.blink < .13; return h.at + (h.shut ? 9 : 0) !== was;
  }
  glance(h, side, time = 1.5) { h.to = Math.max(0, Math.min(4, 2 + side)); h.next = time; }
  paint(list) { if (!this.dirty || list.some(q => !q)) return; this.dirty = false; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); for (const q of list) { if (q.before) q.before(g); g.drawImage(q.c, q.x, q.y); } }
}
const side = (x, me) => Math.round(Math.max(-2, Math.min(2, (x - me) / 220)));
export class Truck extends Figure {
  constructor(place, px, dpr, paint) { super('truck', place, px, dpr); this.color = paint; this.eyes = head(); this.jone = head(); }
  look(x) { this.glance(this.eyes, side(x, this.x)); this.glance(this.jone, side(x, this.x)); }
  tick(dt) { const a = this.live(this.eyes, dt), b = this.live(this.jone, dt); if (a || b) this.dirty = true; if (!this.dirty) return; const C = this.color; this.paint([this.layer('truckBack', C), this.layer('joneHead', LOOK[this.jone.at], this.jone.shut), this.layer('truckFront', C), this.layer('truckEyes', LOOK[this.eyes.at], this.eyes.shut, C)]); }
}
export class Guide extends Figure {
  constructor(place, px, dpr) { super('rokas', place, px, dpr); this.shade = document.createElement('span'); this.shade.className = 'sk-shade'; this.shade.style.cssText = `width:${184 * this.u * px}px;height:${30 * this.u * px}px`; this.place(place[0]); this.face = head(); this.t = 0; this.aim = null; this.arm = 0; this.mouth = false; }
  place(x) { super.place(x); if (this.shade) this.shade.style.transform = `translate(${(x - 92 * this.u) * this.px}px,${(this.feet[1] - 17 * this.u) * this.px}px)`; }
  pop(x) { this.place(x); for (const c of [this.c, this.shade]) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
  look(x) { this.glance(this.face, side(x, this.x) * (this.flip ? -1 : 1)); }
  point(x, y) { if (x === null) { this.aim = null; return; } const dx = (x - this.x) / this.u, dy = (y - this.feet[1]) / this.u - SHOULDER[1]; this.flip = dx > 0; const a = Math.atan2(dy, -Math.abs(dx) - SHOULDER[0]), steep = Math.PI / 2 + .55; this.aim = a > 0 ? Math.max(a, steep) : Math.min(a, -steep); // never straight up or down, that looks broken
    this.dirty = true; this.glance(this.face, -2, 99); }
  tick(dt, talking) {
    this.t += dt; if (this.live(this.face, dt, talking && this.aim === null)) this.dirty = true; if (this.aim === null && this.face.next > 9) this.glance(this.face, 0); const m = talking && Math.sin(this.t * 19) > -.3; if (m !== this.mouth) { this.mouth = m; this.dirty = true; }
    const arm = this.aim === null ? Math.max(0, this.arm - dt * 4) : Math.min(1, this.arm + dt * 3.4); if (arm !== this.arm) { this.arm = arm; this.dirty = true; if (!arm) this.flip = false; } if (!this.dirty) return;
    const k = this.k, W = this.c.width, turn = g => { g.setTransform(this.flip ? -1 : 1, 0, 0, 1, this.flip ? W : 0, 0); }, list = [];
    // the arm swings up from hanging straight down to the thing; 0 is the drawn arm, pointing left
    if (arm) { const down = -Math.PI / 2, to = (this.aim ?? this.last ?? 0) - Math.PI, a = ((to + Math.PI * 3) % (Math.PI * 2)) - Math.PI, e = arm * arm * (3 - 2 * arm); if (this.aim !== null) this.last = this.aim; const q = this.layer('armPoint'); list.push(q && { ...q, before: g => { turn(g); const X = (SHOULDER[0] - this.box[0]) * k, Y = (SHOULDER[1] - this.box[1]) * k; g.translate(X, Y); g.rotate(down + (a - down) * e); g.translate(-X, -Y); } }); } else list.push(this.layer('armDown'));
    const body = this.layer('rokasBody'); list.push(body && { ...body, before: turn }, this.layer('rokasHead', LOOK[this.face.at], this.face.shut, this.mouth)); this.paint(list);
  }
}
