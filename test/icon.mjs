// Renders the app icons from the real 3D hero.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [n, s, k] of [['icon-512', 512, 1], ['maskable-512', 512, 1.3], ['icon-192', 192, 1], ['icon-180', 180, 1.06]]) {
  const p = await (await b.newContext({ viewport: { width: 512, height: 512 }, deviceScaleFactor: s / 512 })).newPage(); await p.goto('' + (process.env.URL || 'http://localhost:4173') + '/#test'); await p.waitForFunction(() => window.__game?.game.scene); await p.waitForTimeout(500);
  await p.evaluate(k => { const { game: g, THREE: T, camera, renderer } = __game, s = g.scene, h = s.hero; g.paused = true; s.s.children.forEach(o => { if (!o.isLight && o !== h) o.visible = false; }); s.s.background = new T.Color('#1f6fe8'); s.s.fog = null; document.getElementById('ui').style.display = 'none'; const a = document.getElementById('app'); a.style.width = '512px'; h.setRobot(0); h.rotation.y = .5; h.position.y = 0; h.scale.setScalar(1); h.mood = 'smile'; h.update(.001); h.eyes.lid(0); camera.clearViewOffset(); camera.fov = 30; camera.aspect = 1; camera.position.set(0, 2.1, 8.7 * k); camera.lookAt(0, 1.35, 0); camera.updateProjectionMatrix(); renderer.setSize(512, 512, false); renderer.render(s.s, camera); }, k);
  await p.screenshot({ path: `public/icons/${n}.png` }); await p.close();
}
await b.close();
