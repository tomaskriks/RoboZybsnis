// Screenshots of any screen: node test/shots.mjs OUT_DIR phone|tablet|small name...
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const [out, dev, ...names] = process.argv.slice(2); const D = { phone: [390, 844], tablet: [820, 1180], small: [360, 640] }[dev];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const c = await b.newContext({ viewport: { width: D[0], height: D[1] }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage();
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('PAGEERR', e.message, e.stack?.split('\n')[1]));
await p.goto((process.env.URL || 'http://localhost:4173') + '/#test'); await p.waitForFunction(() => window.__game?.game.scene, null, { timeout: 30000 });
const shot = n => p.screenshot({ path: `${out}/${dev}-${n}.png` });
for (const n of names) {
  const m = n.match(/^c(\d)(\d)(s|f|w)?$/), t0 = Date.now();
  if (n === 'title') await p.waitForTimeout(1500); else if (n === 'map' || n === 'garage') { await p.evaluate(n => { __game.save.d.done = { 1: 1, 2: 1, 3: 1, 4: 1 }; __game.save.d.bolts = 160; return __game.game[n](); }, n); await p.waitForTimeout(2000); }
  else if (/^d\d$/.test(n)) { await p.evaluate(n => { __game.game.play(n); }, +n[1]); await p.waitForFunction(() => __game.game.scene?.live, null, { timeout: 20000 }); await p.waitForTimeout(5000); }
  else if (/^t\d$/.test(n)) { await p.evaluate(n => { __game.transform(n); }, +n[1]); await p.waitForTimeout(3300); }
  else if (/^p\d$/.test(n)) { await p.evaluate(async n => { __game.party(n); }, +n[1]); await p.waitForTimeout(5000); }
  else if (m) { await p.evaluate(([l, i]) => __game.stage(l, i), [+m[1], +m[2]]); await p.evaluate(() => { __game.game.speed = 2; }); await p.waitForFunction(() => __game.game.scene?.state === 'edit', null, { timeout: 60000 }); await p.waitForTimeout(1500); await p.evaluate(() => { __game.game.speed = 1; });
    if (m[3]) { await p.evaluate(w => { const s = __game.game.scene, P = s.panel; const sol = __game.solve(s.stage); if (w === 'f') { const L = sol.findIndex(Boolean); const o = s.stage.palette.find(x => x !== sol[L].id && x !== 'loop'); if (sol[L].id === 'loop') sol[L].n = s.stage.dial.find(n => n !== sol[L].n); else sol[L] = o ? { id: o } : null; } P.prog = sol; P.render(); s.go(); }, m[3]); if (m[3] === 'f') { await p.waitForFunction(() => __game.game.scene.state === 'edit', null, { timeout: 60000 }); await p.waitForTimeout(900); } else if (m[3] === 'w') { await p.waitForFunction(() => __game.game.scene.closeup, null, { timeout: 90000 }); await p.waitForTimeout(+process.env.WAIT || 2200); } else await p.waitForTimeout(1500); } }
  await shot(n); console.log(n, Date.now() - t0, 'ms', await p.evaluate(() => { const r = __game.renderer.info.render; return `calls ${r.calls} tris ${r.triangles}`; }));
}
await b.close();
