import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export { THREE };
export const U = { bend: { value: 0 }, rim: { value: new THREE.Color(0xffffff) }, rimK: { value: .35 }, time: { value: 0 } };

/* Every solid thing shares a few materials: colour lives in the vertices, so whole props merge into one draw call. */
export function patch(mat, extra) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uBend: U.bend, uRim: U.rim, uRimK: U.rimK, uTime: U.time });
    s.vertexShader = 'uniform float uBend;uniform float uTime;\n' + s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n mvPosition.y -= uBend*mvPosition.z*mvPosition.z; gl_Position = projectionMatrix*mvPosition;');
    if (mat.isMeshStandardMaterial) {
      s.fragmentShader = 'uniform vec3 uRim;uniform float uRimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
        ' float rimF = pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6)*(1.-smoothstep(.5,.9,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz))); outgoingLight += uRim*rimF*uRimK*(.35+.65*diffuseColor.rgb);\n#include <opaque_fragment>');
    }
    extra && extra(s);
  };
  mat.customProgramCacheKey = () => (mat.isMeshStandardMaterial ? 'std' : 'bas') + (extra ? extra.toString().length : '');
  return mat;
}
const std = o => patch(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }));
export const MAT = {
  toy: std({ roughness: .34, envMapIntensity: .75 }),
  matte: std({ roughness: .95, envMapIntensity: .3 }),
  soft: std({ roughness: .85, envMapIntensity: .45 }),
  metal: std({ roughness: .25, metalness: .55, envMapIntensity: 1.1 }),
  glow: patch(new THREE.MeshBasicMaterial({ vertexColors: true })),
  glass: std({ roughness: .08, transparent: true, opacity: .55, envMapIntensity: 1.6, depthWrite: false }),
};
// rim < 1 weakens the edge light, for strong paints that would wash out
export const colorMat = (hex, o = {}, rim = 1) => patch(new THREE.MeshStandardMaterial({ color: hex, roughness: .3, metalness: 0, envMapIntensity: .8, ...o }), rim < 1 ? s => { s.fragmentShader = s.fragmentShader.replace('rimF*uRimK', 'rimF*uRimK*' + rim.toFixed(2)); } : undefined);
export const glowMat = (hex, o = {}) => patch(new THREE.MeshBasicMaterial({ color: hex, ...o }));

const cache = new Map();
const G = (key, make) => { if (!cache.has(key)) { const g = make(); g.deleteAttribute('uv'); const n = g.index ? g.toNonIndexed() : g; n.computeBoundingBox(); cache.set(key, n); } return cache.get(key); };
export const geo = {
  box: (w, h, d, r = .12) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); return G(`b${w},${h},${d},${r}`, () => (r <= .051 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, r))); },
  sph: (r, q = 1) => G(`s${r},${q}`, () => new THREE.SphereGeometry(r, Math.max(6, Math.round((r > .25 ? 20 : 14) * q)), Math.max(5, Math.round((r > .25 ? 14 : 10) * q)))),
  dome: (r) => G(`d${r}`, () => new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
  cyl: (a, b, h, n = 18) => { if (n >= 26 && Math.max(a, b) > 1.4) n = 52; return G(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n)); },
  cone: (r, h, n = 18) => G(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n)),
  cap: (r, l) => G(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 4, 12)),
  tor: (r, t, a = Math.PI * 2) => G(`t${r},${t},${a}`, () => new THREE.TorusGeometry(r, t, r < .5 ? 6 : 8, r < .5 ? 18 : 30, a)),
  // spherical patch facing +z, tilted down: sits flush on a sphere of the same proportions
  patch: (r, th, tilt = 0) => G(`pa${r},${th},${tilt}`, () => new THREE.SphereGeometry(r, 26, 9, 0, Math.PI * 2, 0, th).rotateX(Math.PI / 2 + tilt)),
  disc: (r) => G(`o${r}`, () => new THREE.CircleGeometry(r, 28)),
  oct: (r) => G(`x${r}`, () => new THREE.OctahedronGeometry(r)),
  // soft extruded outline: pts [[x,y]..]
  ext: (key, pts, depth, bevel = .05) => G(`e${key},${depth},${bevel}`, () => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -depth / 2); return g;
  }),
  // open leaf skirt: radius r at the hem, height h, w waves round the hem
  skirt: (r, h, w) => G(`sk${r},${h},${w}`, () => { const N = w * 4, M = 4, p = [], ix = []; for (let y = 0; y <= M; y++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, v = y / M, c = Math.cos(a * w), q = r * (.55 + .45 * Math.sin(v * 1.7)) * (1 + .07 * c * v); p.push(Math.cos(a) * q, -h * v * (1 + .16 * c * v), Math.sin(a) * q); } for (let y = 0; y < M; y++) for (let i = 0; i < N; i++) { const a = y * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const n = ix.length; for (let i = 0; i < n; i += 3) ix.push(ix[i], ix[i + 2], ix[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix.slice(0, n)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix); return g; }),
  lathe: (key, pts, n = 22) => G(`l${key},${n}`, () => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n); g.computeVertexNormals(); return g; }),
};
export const starPts = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const gearPts = (n, R, r) => Array.from({ length: n * 4 }, (_, i) => { const a = (i + .5) * Math.PI / (n * 2), q = (i % 4 < 2) ? R : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const heartPts = s => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2; return [s * Math.pow(Math.sin(t), 3) * 16 / 17, s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; });

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _c2 = new THREE.Color();
export class Kit {
  constructor() { this.parts = []; this.stack = [new THREE.Matrix4()]; }
  at(p, ry = 0, s = 1, fn) {
    _m.compose(_p.fromArray(p), _q.setFromEuler(_e.set(0, ry, 0)), Array.isArray(s) ? _s.fromArray(s) : _s.setScalar(s));
    this.stack.push(this.stack.at(-1).clone().multiply(_m)); fn(this); this.stack.pop(); return this;
  }
  // shade: how much darker the underside of the piece is (cheap ambient occlusion)
  add(g, color, p = [0, 0, 0], r = null, s = 1, shade = .28) {
    const o = g.clone(), n = o.attributes.position.count, pos = o.attributes.position, bb = g.boundingBox;
    const col = new Float32Array(n * 3); _c.set(color); _c2.copy(_c).multiplyScalar(1 - shade); _c2.lerp(new THREE.Color(0x1a2a5c), shade * .22);
    const h = Math.max(1e-4, bb.max.y - bb.min.y);
    for (let i = 0; i < n; i++) { const k = Math.min(1, (pos.getY(i) - bb.min.y) / h * 1.35); col[i * 3] = _c2.r + (_c.r - _c2.r) * k; col[i * 3 + 1] = _c2.g + (_c.g - _c2.g) * k; col[i * 3 + 2] = _c2.b + (_c.b - _c2.b) * k; }
    o.setAttribute('color', new THREE.BufferAttribute(col, 3));
    _m.compose(_p.fromArray(p), _q.setFromEuler(r ? _e.set(r[0], r[1], r[2]) : _e.set(0, 0, 0)), Array.isArray(s) ? _s.fromArray(s) : _s.setScalar(s));
    o.applyMatrix4(_m.premultiply(this.stack.at(-1))); this.parts.push(o); return this;
  }
  geom() { const g = mergeGeometries(this.parts); this.parts = []; return g; }
  mesh(mat = MAT.toy, cast = true, recv = false) {
    if (!this.parts.length) return new THREE.Group();
    const m = new THREE.Mesh(this.geom(), mat); m.castShadow = cast; m.receiveShadow = recv; m.userData.own = true; return m;
  }
}
export const kit = fn => { const k = new Kit(); fn(k); return k; };
export const group = (...c) => { const g = new THREE.Group(); c.forEach(x => x && g.add(x)); return g; };

/* ---------- renderer & camera ---------- */
export const view = { w: 1, h: 1, panel: 0, top: 0, dpr: 1 };
export let renderer, envMap;
export const camera = new THREE.PerspectiveCamera(42, 1, .3, 110);
export function initRenderer(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const pm = new THREE.PMREMGenerator(renderer); envMap = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
}
export function resize(w, h) {
  view.w = w; view.h = h; renderer.setPixelRatio(view.dpr); renderer.setSize(w, h, false); camera.aspect = w / h; applyOffset();
}
// Keep the 3D picture centred in the part of the screen the code panel leaves free.
export function applyOffset() {
  const off = (view.panel - view.top) / 2;
  if (Math.abs(off) > .5) camera.setViewOffset(view.w, view.h, 0, off, view.w, view.h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
// Camera placement that fits all points into the free part of the screen from a given direction.
const _cam = new THREE.PerspectiveCamera(), _v = new THREE.Vector3();
export function fit(points, dir, { margin = .1, fov = 42 } = {}) {
  const freeH = Math.max(.3, (view.h - view.panel - view.top) / view.h);
  const ty = Math.tan(fov * Math.PI / 360), tx = ty * view.w / view.h, my = ty * freeH * (1 - margin), mx = tx * (1 - margin);
  const d = new THREE.Vector3(...dir).normalize();
  _cam.position.copy(d); _cam.lookAt(0, 0, 0); _cam.updateMatrixWorld();
  const inv = _cam.quaternion.clone().invert();
  const pts = points.map(p => new THREE.Vector3(...p).applyQuaternion(inv)); // camera space, z toward the camera
  // exact solution per axis: the two edge lines that touch the outermost points meet at the camera
  const solve = (key, m) => { let hi = -1e9, lo = -1e9; for (const p of pts) { hi = Math.max(hi, p[key] / m + p.z); lo = Math.max(lo, -p[key] / m + p.z); } return { c: (hi - lo) / 2 * m, d: (hi + lo) / 2 }; };
  const X = solve('x', mx), Y = solve('y', my), dist = Math.max(X.d, Y.d); const mid = pts.reduce((t, p) => t + p.z, 0) / pts.length;
  return { pos: new THREE.Vector3(X.c, Y.c, dist).applyQuaternion(_cam.quaternion), target: new THREE.Vector3(X.c, Y.c, Math.min(mid, dist - 1)).applyQuaternion(_cam.quaternion), fov };
}
// Smooth camera that everything steers through "go".
export class CamRig {
  constructor() { this.pos = new THREE.Vector3(0, 5, 10); this.target = new THREE.Vector3(); this.fov = 42; this.shake = 0; this.sway = .06; this.t = 0; }
  set(s) { this.pos.copy(s.pos); this.target.copy(s.target); this.fov = s.fov || 42; }
  go(tl, s, dur = 1, e) {
    const p0 = this.pos.clone(), t0 = this.target.clone(), f0 = this.fov, f1 = s.fov || 42;
    const id = this.moving = {}; // newest move wins
    return tl.to(dur, k => { if (this.moving !== id) return; this.pos.lerpVectors(p0, s.pos, k); this.target.lerpVectors(t0, s.target, k); this.fov = f0 + (f1 - f0) * k; }, e);
  }
  apply(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 1.6);
    camera.position.copy(this.pos); const s = this.shake * this.shake * .6;
    camera.position.x += Math.sin(this.t * .6) * this.sway + (Math.sin(this.t * 71) * s); camera.position.y += Math.cos(this.t * .5) * this.sway + (Math.cos(this.t * 83) * s);
    camera.lookAt(this.target);
    if (Math.abs(camera.fov - this.fov) > .01) { camera.fov = this.fov; camera.updateProjectionMatrix(); }
  }
}
export function project(v, out = {}) { _v.copy(v).project(camera); out.x = (_v.x * .5 + .5) * view.w; out.y = (-_v.y * .5 + .5) * view.h; out.on = _v.z < 1; return out; }

export function dispose(root) {
  root.traverse(o => {
    if (o.userData.own && o.geometry) o.geometry.dispose();
    if (o.userData.ownMat && o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); }
    if (o.isInstancedMesh) o.dispose();
    if (o.isLight && o.shadow && o.shadow.map) o.shadow.dispose();
  });
}

/* ---------- sky, light, water ---------- */
export function sky(top, mid, bot, opt = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(bot) }, uTime: U.time, stars: { value: opt.stars || 0 }, aur: { value: opt.aurora || 0 }, fg: { value: new THREE.Color(opt.fog ?? bot) }, fk: { value: opt.fog != null ? 1 : 0 }, sun: { value: new THREE.Vector4(...(opt.sun || [0, 0, -1, 0])) } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c;uniform float uTime,stars,aur,fk;uniform vec3 fg;uniform vec4 sun;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=n.y;vec3 k=y>0.?mix(b,a,smoothstep(0.,.65,y)):mix(b,c,smoothstep(0.,-.35,y));
     k=mix(k,mix(fg,k,smoothstep(.015,.26,y)),fk);
     if(sun.w>0.){float s=dot(n,normalize(sun.xyz));k+=vec3(1.,.93,.7)*(smoothstep(.985,.988,s)*.9+pow(max(s,0.),24.)*.35)*sun.w;}
     if(stars>0.){vec2 q=vec2(atan(n.x,n.z)*22.,n.y*34.);vec2 g=floor(q);float r=h(g);vec2 o=vec2(h(g+3.),h(g+7.))*.6+.2;float m=smoothstep(.13*r,.0,length(fract(q)-o))*step(.62,r);k+=m*stars*(.6+.4*sin(uTime*2.+r*40.));}
     if(aur>0.){float x=atan(n.x,-n.z);float w=.34+.09*sin(x*3.+uTime*.25)+.05*sin(x*7.-uTime*.4);float v=(y-w);float f=smoothstep(0.,.03,v)*exp(-v*7.);f*=.65+.35*sin(x*46.+sin(x*9.+uTime)*3.);k+=aur*f*mix(vec3(.15,1.,.6),vec3(.65,.3,1.),clamp(v*3.5,0.,1.));}
     gl_FragColor=vec4(k,1.);
     #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), mat); m.frustumCulled = false; m.renderOrder = -10; m.userData.own = m.userData.ownMat = true; return m;
}
export function water(size, deep, shallow, foam = 0xffffff) {
  const mat = new THREE.ShaderMaterial({
    fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), a: { value: new THREE.Color(deep) }, b: { value: new THREE.Color(shallow) }, f: { value: new THREE.Color(foam) }, uTime: U.time, uBend: U.bend },
    vertexShader: `varying vec2 w;uniform float uBend;\n#include <fog_pars_vertex>\nvoid main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xz;vec4 mvPosition=viewMatrix*p;mvPosition.y-=uBend*mvPosition.z*mvPosition.z;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec2 w;uniform vec3 a,b,f;uniform float uTime;\n#include <fog_pars_fragment>\n
    vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
    float cell(vec2 p){vec2 i=floor(p),q=fract(p);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=.5+.42*sin(uTime*.8+6.28*h(i+g));float d=length(g+o-q);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return d2-d1;}
    void main(){float c=cell(w*.62+vec2(uTime*.05,0.));float s=.5+.5*sin(w.x*.25+w.y*.18+uTime*.3);vec3 k=mix(a,b,s*.7+.15);k=mix(k,f,(1.-smoothstep(.0,.13,c))*.2);gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
    }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 24, 24).rotateX(-Math.PI / 2), mat); m.userData.own = m.userData.ownMat = true; return m;
}
export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xdff2ff, o.ground ?? 0xb08d6a, o.hemi ?? 1.5);
  const sun = new THREE.DirectionalLight(o.sun ?? 0xfff0d2, o.sunK ?? 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera, r = o.range ?? 11; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = 60; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 4;
  const dir = new THREE.Vector3(...(o.dir ?? [-5, 11, 6]));
  scene.add(hemi, sun, sun.target); scene.environment = envMap; scene.environmentIntensity = o.env ?? .55;
  const follow = p => { sun.target.position.copy(p); sun.position.copy(p).add(dir.clone().multiplyScalar(2)); }; follow(new THREE.Vector3());
  return { hemi, sun, follow, dir };
}

/* text / icon sprites */
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function sprite(tex, size = 1, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, ...o })); s.scale.setScalar(size); s.userData.ownMat = true; s.renderOrder = 20; return s;
}
/* small transparent picture of a model, for buttons */
const shots = new Map(); let studio = null;
export function picture(key, make, o = {}) {
  if (shots.has(key)) return shots.get(key); const N = 176;
  if (!studio) { const s = new THREE.Scene(); lights(s, { dir: [-3, 6, 8], hemi: 1.05, env: .42 }); s.background = null; const t = new THREE.WebGLRenderTarget(N, N, { samples: 4, colorSpace: THREE.SRGBColorSpace }); studio = { s, t, c: new THREE.PerspectiveCamera(24, 1, .1, 60) }; }
  const { s, t, c } = studio, m = make(); s.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), q = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), d = new THREE.Vector3(...(o.dir || [.45, .5, 1])).normalize();
  const w = o.wide ? o.wide / 2 : Math.max(z.x, z.y, z.z * .8) * (o.zoom || .62); c.position.copy(q).addScaledVector(d, w / Math.tan(12 * Math.PI / 180) + z.z / 2); c.lookAt(q); const bend = U.bend.value, old = renderer.getRenderTarget(), col = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha(); U.bend.value = 0;
  renderer.setRenderTarget(t); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(t, 0, 0, N, N, px); renderer.setRenderTarget(old); renderer.setClearColor(col, al); U.bend.value = bend; s.remove(m); dispose(m);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N); for (let y = 0; y < N; y++) for (let i = 0; i < N * 4; i += 4) { const a = (N - 1 - y) * N * 4 + i, e = y * N * 4 + i, A = px[a + 3]; for (let k = 0; k < 3; k++) im.data[e + k] = A ? Math.min(255, px[a + k] * 255 / A) : 0; im.data[e + 3] = A; } x.putImageData(im, 0, 0);
  const url = cv.toDataURL(); shots.set(key, url); return url;
}
