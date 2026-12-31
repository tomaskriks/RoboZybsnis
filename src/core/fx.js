import { THREE, geo, starPts, glowMat, solid } from './gfx.js'; import { LITE } from './look.js';
// Pooled instanced particles: puffs, confetti, stars, drops.
const SHAPES = { puff: () => geo.sph(.5, .5), bit: () => geo.box(.5, .5, .12, .04), star: () => geo.ext('pst', starPts(5, .5, .24), .1, .03), drop: () => geo.sph(.5, .5), shard: () => geo.oct(.5) };
const N = { puff: 90, bit: 240, star: 60, drop: 130, shard: 80 };
const _o = new THREE.Object3D(), _c = new THREE.Color();
export class FX {
  constructor(scene) {
    this.pools = {};
    for (const q in SHAPES) {
      const mat = q === 'star' ? glowMat(0xffffff) : solid({ roughness: q === 'drop' ? .15 : .7, envMapIntensity: .6, ...(q === 'puff' ? { transparent: true, opacity: .7, depthWrite: false } : {}) });
      const m = new THREE.InstancedMesh(SHAPES[q](), mat, N[q]); m.frustumCulled = false; m.count = 0; m.setColorAt(0, _c.set(1, 1, 1)); m.userData.ownMat = true; scene.add(m);
      this.pools[q] = { m, p: [] };
    }
  }
  emit(kind, pos, n, o = {}) {
    const pool = this.pools[kind], cols = [].concat(o.color ?? 0xffffff), R = (a, b) => a + Math.random() * (b - a), v = o.v ?? 4, d = o.dir ?? [0, .6, 0]; if (LITE && n > 8) n = Math.ceil(n * .6);
    for (let i = 0; i < n && pool.p.length < N[kind]; i++) {
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), sp = v * R(.4, 1), sz = (o.size ?? .3) * R(.6, 1.3), j = o.spread ?? .2;
      pool.p.push({ x: pos.x + R(-j, j), y: pos.y + R(-j, j), z: pos.z + R(-j, j), vx: (Math.cos(a) * s + d[0]) * sp, vy: (u + d[1]) * sp, vz: (Math.sin(a) * s + d[2]) * sp, g: o.g ?? 9, drag: o.drag ?? 1.2, t: 0, life: (o.life ?? .8) * R(.7, 1.3), s: sz, r: a, w: R(-8, 8), c: new THREE.Color(cols[i % cols.length]), grow: o.grow ?? 0, floor: o.floor });
    }
  }
  update(dt) {
    for (const q in this.pools) {
      const { m, p } = this.pools[q]; let n = 0;
      for (let i = p.length - 1; i >= 0; i--) if ((p[i].t += dt) >= p[i].life) p.splice(i, 1);
      for (const e of p) {
        const f = Math.exp(-e.drag * dt); e.vx *= f; e.vz *= f; e.vy = e.vy * f - e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.floor != null && e.y < e.floor) { e.y = e.floor; e.vy *= -.3; } e.r += e.w * dt;
        const k = e.t / e.life, s = e.s * (1 + e.grow * k) * (k < .12 ? k / .12 : k > .6 ? 1 - (k - .6) / .4 : 1);
        _o.position.set(e.x, e.y, e.z); _o.rotation.set(e.r, e.r * .7, e.r * .4); _o.scale.setScalar(Math.max(.0001, s)); _o.updateMatrix(); m.setMatrixAt(n, _o.matrix); m.setColorAt(n, e.c); n++;
      }
      m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
    }
  }
  confetti(pos, n = 90) { this.emit('bit', pos, n, { color: [0xe5261d, 0xffc22e, 0x1f9fe0, 0x1f6fe8, 0x5fd068, 0xff8a3d], v: 9, dir: [0, 1.3, 0], g: 7, drag: 1.6, life: 2.4, size: .3, spread: .6 }); this.emit('star', pos, 14, { color: 0xffe066, v: 6, life: 1.2, size: .4, g: 3 }); }
}
