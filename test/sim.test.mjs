import test from 'node:test'; import assert from 'node:assert';
import { LEVELS, makeStage } from '../src/game/levels.js'; import { run, solve, flatten, diagnose, repair, nextFix } from '../src/game/sim.js'; import { rng } from '../src/core/time.js';
const check = (L, i, st, tag) => {
  const sol = solve(st); assert(sol, `${tag} solvable`); assert(sol.length === st.slots, `${tag} solution fits ${sol.length} ${st.slots}`);
  assert(run(st, sol).ok, `${tag} solution runs`);
  if (st.program.some(Boolean)) assert(!run(st, st.program).ok, `${tag} given program must be broken`);
  if (st.loop) { assert(st.slots < st.need.length, `${tag} needs loop`); assert(st.dial.includes(st.loop)); }
  for (const b of sol.filter(Boolean)) assert(st.palette.includes(b.id), `${tag} palette has ${b.id}`);
};
test('hand-made stages', () => LEVELS.forEach(L => L.stages.forEach((_, i) => check(L, i, makeStage(L, i), `L${L.id}.${i}`))));
test('random replays', () => LEVELS.forEach(L => L.stages.forEach((_, i) => { for (let s = 0; s < 300; s++) check(L, i, makeStage(L, i, rng(s * 77 + L.id)), `L${L.id}.${i} seed ${s}`); })));
test('star stages', () => LEVELS.forEach(L => { for (let s = 0; s < 300; s++) check(L, 3, makeStage(L, 3, rng(s * 31 + L.id)), `L${L.id} star seed ${s}`); }));
test('every mistake points at an existing, sensible block', () => LEVELS.forEach(L => { for (let i = 0; i < 4; i++) for (let s = 0; s < 200; s++) {
  const r = rng(s * 13 + i), st = makeStage(L, i, r), prog = Array.from({ length: st.slots }, () => { const id = r.pick([...st.palette, null]); return !id ? null : id === 'loop' ? { id, n: r.pick(st.dial), body: Array.from({ length: st.bodySize }, () => r.pick(st.palette.filter(x => x !== 'loop'))) } : { id }; }).sort((a, b) => !a - !b);
  if (!prog.some(Boolean)) continue; const res = run(st, prog); if (res.ok) continue; const d = diagnose(st, prog, res.events.at(-1)); assert(d.line && d.slot >= 0 && d.slot < st.slots, `L${L.id}.${i} ${JSON.stringify(d)}`); if (d.type !== 'short') assert(prog[d.slot], 'points at a block'); if (d.dial) assert(prog[d.slot].id === 'loop');
  if (d.type === 'extra' && !st.cells) { const b = prog.filter(Boolean); assert(b.length > 1, `L${L.id}.${i} extra needs company`); }
} }));
test('following only the hints always ends in a right program', () => LEVELS.forEach(L => { for (let i = 0; i < 4; i++) for (let s = 0; s < 300; s++) {
  const r = rng(s * 19 + i), st = makeStage(L, i, r), rnd = () => { const id = r.pick([...st.palette, null]); return !id ? null : id === 'loop' ? { id, n: r.pick([0, ...st.dial]), body: Array.from({ length: st.bodySize }, () => r.pick([...st.palette.filter(x => x !== 'loop'), null])) } : { id }; }, p = Array.from({ length: st.slots }, rnd); const res = run(st, p); if (res.ok) continue;
  const sol = repair(st, p.filter(Boolean), res.events.at(-1).i); let f, n = 0; while ((f = nextFix(p, sol))) { assert(++n < 40, `L${L.id}.${i} endless hints`); const b = p[f.slot]; if (f.kind === 'remove') { assert(b); p[f.slot] = null; } else if (f.kind === 'dial') b.n = f.n; else if (f.inner != null) b.body[f.inner] = f.id; else if (f.id === 'loop') p[f.slot] = { id: 'loop', n: 0, body: Array.from({ length: st.bodySize }, (_, q) => (q || !b ? null : b.id)) }; else p[f.slot] = { id: f.id }; }
  assert(run(st, p).ok, `L${L.id}.${i} seed ${s} hints lead to a win`);
} }));
test('stray block before a correct loop is the one blamed', () => { const st = makeStage(LEVELS[5], 1), p = [{ id: 'laser' }, { id: 'loop', n: 7, body: ['laser'] }]; const d = diagnose(st, p, run(st, p).events.at(-1)); assert.equal(d.slot, 0); assert.equal(d.type, 'extra'); });
test('errors', () => {
  const st = makeStage(LEVELS[0], 0), S = { id: 'smash' };
  assert.equal(run(st, [S]).events.at(-1).type, 'short'); assert.equal(run(st, [S, S, S]).events.at(-1).type, 'extra'); assert.equal(run(st, []).events.at(-1).type, 'short');
  const c = makeStage(LEVELS[1], 0); const e = run(c, [{ id: 'jump' }, S]).events; assert.equal(e.length, 1); assert.equal(e[0].type, 'wrong'); assert.equal(e[0].slot, 0);
  const g = makeStage(LEVELS[4], 1); assert.equal(run(g, g.program).events.at(-1).type, 'wrong'); assert.equal(run(g, g.program).events.at(-1).slot, 2);
  assert.equal(flatten([{ id: 'loop', n: 3, body: ['slide', 'dodge'] }]).length, 6);
});
