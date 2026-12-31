import { THREE, CamRig, dispose, renderer, camera, U, view, applyOffset, spot } from '../core/gfx.js'; import { LITE } from '../core/look.js'; import { Timeline, ease } from '../core/time.js'; import { FX } from '../core/fx.js'; import { voice } from '../core/voice.js'; import { sfx } from '../core/audio.js';
let skipN = 0; // automated tests may draw only every n-th frame
export class Scene {
  constructor(game) { this.game = game; this.s = new THREE.Scene(); this.tl = new Timeline(); this.cam = new CamRig(); this.fx = new FX(this.s); this.t = 0; this.actors = []; this.sfx = sfx; view.panel = 0; view.top = 0; U.bend.value = 0; }
  actor(a) { if (LITE && !a.spot) { const b = new THREE.Box3().setFromObject(a), r = Math.min(b.max.x - b.min.x, b.max.z - b.min.z) * .62; if (r > .2 && r < 6) a.add(a.spot = spot(r)); } this.actors.push(a); this.s.add(a); return a; }
  say(id, o) { return this.tl.guard(voice.say(id, o)); }
  tick(dt) { this.t += dt; this.tl.update(dt); if (this.tl.dead) return; this.actors.forEach(a => a.update(dt)); this.update && this.update(dt); const h = this.hero; if (h?.driver) { h.driver.talk = voice.speaking && voice.who === 'j'; if (this.jone?.seat) this.jone.seat(h, dt); } this.fx.update(dt); this.cam.apply(dt); this.world && this.world.update(dt, this.t, camera.position); if (!(this.game.skip && ++skipN % this.game.skip)) renderer.render(this.s, camera); }
  // tap Jonė: she says the task again. Tap Žybsnis: he giggles and hops.
  pet(e) {
    if (this.jone?.visible && near(e, this.jone)) { this.repeat(); return true; } const h = this.hero, j = h?.j; if (!j || !near(e, h)) return false; if (this.petting) return true; this.petting = true; this.sfx('giggle'); if (!voice.speaking) this.say(['giggle1', 'giggle3', 'giggle2'][(this.pets = (this.pets ?? -1) + 1) % 3]);
    this.tl.to(.5, k => { if (this.state !== 'edit') return; j.y = .45 * Math.sin(k * Math.PI); j.sq = 1 + .14 * Math.sin(k * 12.56) * (1 - k); }, ease.lin).then(() => { this.petting = false; if (this.state === 'edit') { j.y = 0; j.sq = 1; } }); return true;
  }
  still() { const j = this.hero?.j; if (j && this.petting) { j.y = 0; j.sq = 1; } }
  resize() { applyOffset(); this.layout && this.layout(); }
  destroy() { this.tl.kill(); this.off && this.off(); dispose(this.s); }
}
// pointer helper on the 3D canvas
export function onCanvas(scene, handlers) {
  const c = document.getElementById('gl'), L = Object.entries(handlers); L.forEach(([k, f]) => c.addEventListener(k, f)); const prev = scene.off; scene.off = () => { prev && prev(); L.forEach(([k, f]) => c.removeEventListener(k, f)); };
}
const ray = new THREE.Raycaster();
// a small finger counts when it lands a little beside the figure
export const near = (e, o) => [[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18]].some(([x, y]) => pickAt({ clientX: e.clientX + x, clientY: e.clientY + y }, [o]));
export function pickAt(e, objs) { const r = document.getElementById('gl').getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera); return ray.intersectObjects(objs, true)[0]; }
