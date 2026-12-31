// Scene-scoped timeline. When a scene dies its timeline is cleared, so pending awaits simply never resume.
export const ease = {
  lin: k => k,
  in: k => k * k,
  out: k => 1 - (1 - k) * (1 - k),
  io: k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
  back: k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2),
  elastic: k => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * 2.094) + 1),
  bounce: k => {
    const n = 7.5625, d = 2.75;
    if (k < 1 / d) return n * k * k;
    if (k < 2 / d) return n * (k -= 1.5 / d) * k + .75;
    if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + .9375;
    return n * (k -= 2.625 / d) * k + .984375;
  },
  arc: k => 4 * k * (1 - k),
};

export class Timeline {
  constructor() { this.items = new Set(); this.dead = false; }
  update(dt) {
    for (const it of [...this.items]) {
      if (this.dead) return;
      if (it.delay > 0) { it.delay -= dt; continue; }
      it.t += dt;
      const k = Math.min(1, it.t / it.dur);
      it.fn && it.fn(it.ease(k), k);
      if (k >= 1) { this.items.delete(it); it.done(); }
    }
  }
  to(dur, fn, e = ease.io, delay = 0) {
    if (this.dead) return new Promise(() => {});
    return new Promise(done => this.items.add({ t: 0, dur: Math.max(dur, 1e-4), fn, ease: e, delay, done }));
  }
  wait(s) { return this.to(s, null); }
  prop(obj, target, dur, e = ease.io, delay = 0) {
    let from = null;
    const keys = Object.keys(target);
    return this.to(dur, k => {
      if (!from) from = keys.map(q => obj[q]);
      keys.forEach((q, i) => { obj[q] = from[i] + (target[q] - from[i]) * k; });
    }, e, delay);
  }
  // wrap an outside promise so it never resumes a dead scene, and waits while the game is paused
  guard(p) { return new Promise(r => Promise.resolve(p).then(v => this.to(0, null).then(() => r(v)))); }
  kill() { this.dead = true; this.items.clear(); }
}

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + f() * (b - a);
  f.i = (a, b) => Math.floor(f.r(a, b + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
