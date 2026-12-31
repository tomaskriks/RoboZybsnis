// Every workshop round, fixed and random, must be solvable by following the game's own hints, and wrong plans must be caught.
import test from 'node:test'; import assert from 'node:assert/strict';
import { SHOPS, makeRound, startPlan, apply } from '../src/game/shops.js'; import { rng } from '../src/core/time.js';
const solve = (W, R, p = startPlan(W, R)) => { for (let n = 0; n < 80; n++) { if (W.kind === 'pads' && p.length === R.seq.length) return p; const m = W.next(R, p); if (m.kind === 'go') return p; const q = apply(W, R, p, m); assert.ok(q !== null, `${W.key} hint impossible ${JSON.stringify([R, p, m])}`); p = q; if (m.kind === 'pull') return p; } assert.fail(`${W.key} hints never end ${JSON.stringify([R, p])}`); };
for (const W of SHOPS) test(W.key, () => {
  for (let i = 0; i < 4; i++) for (let s = 0; s < 150; s++) {
    const r = s ? rng(s * 31 + i) : null, R = makeRound(W, i, r), p0 = startPlan(W, R); assert.ok(R && (W.kind !== 'tiles' || R.w), `${W.key} ${i} ${s} empty`);
    const p = solve(W, R); assert.equal(W.judge(R, p).ok, true, `${W.key} ${i} ${s} ${JSON.stringify([R, p])}`);
    if (W.kind !== 'pads') assert.equal(W.judge(R, p0).ok, false, `${W.key} ${i} ${s} solved at start`);
    if (W.kind === 'pile' || W.kind === 'slots') { // from any messy plan the hints still lead home
      const q = rng(s + 7); let m = p0; for (let k = 0; k < 6; k++) { const z = apply(W, R, m, q() < .75 ? { kind: 'part', id: q.pick(R.parts) } : { kind: 'undo', at: q.i(0, Math.max(0, m.length - 1)) }); if (z) m = z; } const e = solve(W, R, m); assert.equal(W.judge(R, e).ok, true, `${W.key} ${i} ${s} from ${JSON.stringify([R, m])}`);
      const wrong = R.parts.some(id => { let z = W.kind === 'slots' ? p.map((x, k) => (k ? x : id)) : p.map((x, k) => (k ? x : id)); return W.judge(R, z).ok === false; }) || W.judge(R, p.slice(1)).ok === false; assert.ok(wrong, `${W.key} ${i} nothing can go wrong`);
    }
  }
});
