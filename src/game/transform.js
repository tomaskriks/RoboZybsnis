import { THREE, kit, geo, MAT, lights, glowMat, U, view } from '../core/gfx.js'; import { Scene, onCanvas } from './scene.js'; import { Hero, PAINTS, dance } from '../models/hero.js'; import { Jone } from '../models/cast.js'; import { ease } from '../core/time.js'; import { save } from '../core/save.js'; import { Hud, ui, $ } from '../ui/hud.js';
// The signature moment: buggy → robot, in three snappy beats. Tap to skip.
export class Transform extends Scene {
  constructor(game, level) {
    super(game); lights(this.s, { dir: [-3, 8, 9], env: .5 }); const m = this.bg = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { a: { value: new THREE.Color(level.color) }, uTime: U.time, k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 a;uniform float uTime,k;void main(){float g=atan(v.y,v.x),r=length(v);float s=step(.5,fract(g/6.28318*14.+uTime*.12));vec3 c=mix(a,min(a*1.35+vec3(.1,.07,.02),1.),s);c=mix(vec3(1.,.8,.16),c,smoothstep(.5,7.+k*3.,r));float w=smoothstep(.25,0.,abs(r-k*26.))*(1.-k);gl_FragColor=vec4(c+w,1.);\n#include <colorspace_fragment>\n}` })); m.position.set(0, 1.6, -9); m.userData.own = m.userData.ownMat = true; this.s.add(m);
    const h = this.hero = this.actor(new Hero(PAINTS[save.d.paint].c)); h.position.y = -.2; h.rotation.y = -.7; this.jone = this.actor(new Jone(0, 5)); this.jone.position.set(view.w / view.h < .65 ? -1.18 : -2.3, 1.15, .6); this.jone.scale.setScalar(.52); this.cam.set({ pos: new THREE.Vector3(0, 2.6, view.w / view.h < .65 ? 11 : 8.8), target: new THREE.Vector3(0, view.w / view.h < .65 ? 2 : 1.7, 0), fov: 40 }); this.cam.sway = 0; this.hud = new Hud({ home: () => game.askHome() }); onCanvas(this, { pointerdown: () => { if (this.t > .5) this.skip && this.skip(); } });
  }
  async run() { return Promise.race([new Promise(r => { this.skip = r; }), this.show()]); }
  async show() {
    const h = this.hero, tl = this.tl, j = h.j, P = new THREE.Vector3(0, 1.2, 0); this.sfx('transform'); this.say('transform', {});
    await tl.to(.4, k => { j.sq = 1 - .25 * k; }, ease.out); tl.to(1.1, k => { this.bg.material.uniforms.k.value = k; }, ease.out);
    await tl.to(.42, k => { h.position.y = -.2 + 1.2 * k; j.sq = .75 + .35 * k; h.rotation.y = -.7 + Math.PI * 2 * k; h.setRobot(.3 * k); }, ease.out); this.fx.emit('star', P, 16, { color: 0xffe066, v: 7, size: .45, g: 0, life: .7 });
    await tl.to(.42, k => { h.rotation.y = -.7 + Math.PI * 2 + Math.PI * 2 * k; h.setRobot(.3 + .7 * k); j.sq = 1.1; }, ease.io); h.rotation.y = -.7 + 0; ui.append(this.fl = $('<div class="flash"></div>')); setTimeout(() => this.fl.remove(), 600);
    await tl.to(.2, k => { h.position.y = 1 - 1.2 * k; h.rotation.y = -.7 + .7 * k; }, ease.in); this.cam.shake = .7; this.sfx('land'); this.fx.emit('puff', new THREE.Vector3(0, 0, 0), 22, { v: 7, dir: [0, .15, 0], size: .9, g: -.5, life: .6, spread: .5 });
    j.sq = .7; tl.to(.3, k => { j.sq = .7 + .3 * k; }, ease.back); await tl.to(.35, k => { j.armL = j.armR = -2.8 * k; j.spreadL = j.spreadR = .35 * k; h.mood = 'open'; }, ease.back); this.fx.confetti(P, 40); await tl.wait(.75);
  }
  destroy() { super.destroy(); this.hud.destroy(); this.fl && this.fl.remove(); }
}
