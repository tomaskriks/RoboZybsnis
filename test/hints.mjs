// A child who only follows the glow: starts from an all-wrong program and may touch nothing but what is highlighted.
// node test/hints.mjs phone "1,2,3" [failures before following hints, 3-4]
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const [dev, lv, fails = 3] = process.argv.slice(2), D = { phone: [390, 844], tablet: [820, 1180], small: [360, 640] }[dev], errs = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const c = await b.newContext({ viewport: { width: D[0], height: D[1] }, hasTouch: true, isMobile: true, deviceScaleFactor: .5 }); const p = await c.newPage();
p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.setDefaultTimeout(40000); await p.goto((process.env.URL || 'http://localhost:4173') + '/#test'); await p.waitForFunction(() => window.__game?.game.scene);
await p.evaluate(() => { __game.game.speed = 5; __game.game.skip = 15; });
const tap = async s => { const q = await p.$(s); if (!q) return false; const r = await q.boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(90); return true; };
const S = () => p.evaluate(() => { const s = __game.game.scene, P = s.panel; return { st: s.state, hint: P.hint, open: P.dialOpen, prog: JSON.stringify(P.prog), line: s.lastHint, fails: s.fails }; });
for (const n of lv.split(',').map(Number)) for (let i = 0; i < 4; i++) {
  await p.evaluate(([n, i]) => { __game.stage(n, i); }, [n, i]); await p.waitForFunction(i => __game.game.scene?.state === 'edit' && __game.game.scene.idx === i, i); const tag = `L${n}.${i + 1}`;
  await p.waitForTimeout(600);
  await p.evaluate(() => { const s = __game.game.scene, P = s.panel, st = s.stage, sol = __game.solve(st), sing = st.palette.filter(x => x !== 'loop'); P.prog = P.prog.map((_, k) => { const w = sol[k]; const o = sing.find(x => x !== w?.id) || sing[0]; return st.need && sing.length === 1 && !st.loop ? (k < st.slots ? { id: sing[0] } : null) : { id: o }; }); if (st.loop && st.slots === 1 && sing.length === 1) P.prog = [{ id: 'loop', n: st.dial.find(x => x !== st.loop && x < 90), body: [sing[0]] }]; P.render(); });
  if ((await p.evaluate(() => { const s = __game.game.scene; return __game.run(s.stage, s.panel.prog).ok; }))) await p.evaluate(() => { const P = __game.game.scene.panel; P.prog[P.prog.findLastIndex(Boolean)] = null; P.render(); });
  const go = async () => { await tap('.go'); await p.waitForFunction(() => __game.game.scene.state !== 'edit', null, { timeout: 9000 }); await p.waitForFunction(() => __game.game.scene.state !== 'run'); return S(); };
  let s = await go(), steps = 0; for (let f = 1; f < fails && s.st === 'edit'; f++) s = await go(); await p.waitForTimeout(200); if (s.st !== 'edit') { errs.push(tag + ' wrong program won?'); continue; }
  for (;;) { // follow highlights only
    s = await S(); if (++steps > 30) { errs.push(`${tag} stuck ${JSON.stringify(s)}`); break; }
    if (!s.hint) { s = await go(); if (s.st === 'edit') errs.push(`${tag} hints finished but program rejected ${s.prog}`); break; }
    const before = s.prog, sel = s.hint.kind === 'place' ? '.src.glow' : s.hint.kind === 'remove' ? '.rem' : s.open != null ? '.num.glow' : '.dial.want'; const ok = await tap(sel); const a = await S(); if (!ok || (a.prog === before && a.open === s.open)) { errs.push(`${tag} highlighted thing did nothing: ${sel} ${JSON.stringify(s)}`); break; }
  }
  console.log(tag, 'hint steps', steps, s.st);
}
console.log(errs.length ? 'PROBLEMS\n' + errs.join('\n') : 'no problems'); await b.close();
