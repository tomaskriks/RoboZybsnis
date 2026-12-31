// The "computer": pure logic, no graphics. Turns a block program into steps and judges them against the puzzle.
export function flatten(program) {
  const out = [];
  program.forEach((b, slot) => {
    if (!b) return;
    if (b.id === 'loop') { const body = b.body.map((id, inner) => ({ id, inner })).filter(x => x.id); for (let it = 0; it < (b.n || 0); it++) for (const x of body) out.push({ cmd: x.id, slot, inner: x.inner, iter: it }); }
    else out.push({ cmd: b.id, slot });
  });
  return out;
}
// Result: {ok, events:[{type:'ok'|'wrong'|'extra'|'short', cmd, slot, inner, iter, i, to}]}
export function run(stage, program) {
  const steps = flatten(program), ev = [];
  if (stage.cells) {
    let p = [...stage.start];
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i], d = stage.moves[s.cmd], to = d ? [p[0] + d[0], p[1] + d[1]] : p;
      if (!d || !stage.cells.some(c => c[0] === to[0] && c[1] === to[1])) { ev.push({ ...s, type: 'wrong', i, from: p, to }); return { ok: false, events: ev }; }
      ev.push({ ...s, type: 'ok', i, from: p, to }); p = to;
      if (p[0] === stage.goal[0] && p[1] === stage.goal[1]) return { ok: true, events: ev };
    }
    ev.push({ type: 'short', i: steps.length, from: p }); return { ok: false, events: ev };
  }
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (i >= stage.need.length) { ev.push({ ...s, type: 'extra', i }); return { ok: false, events: ev }; }
    if (s.cmd !== stage.need[i]) { ev.push({ ...s, type: 'wrong', i, need: stage.need[i] }); return { ok: false, events: ev }; }
    ev.push({ ...s, type: 'ok', i });
  }
  if (steps.length < stage.need.length) { ev.push({ type: 'short', i: steps.length }); return { ok: false, events: ev }; }
  return { ok: true, events: ev };
}
// One correct program (used by hints and tests).
export function solve(stage) {
  const pad = a => Array.from({ length: stage.slots }, (_, i) => a[i] || null);
  if (stage.cells) {
    const key = c => c.join(), q = [[stage.start, []]], seen = new Set([key(stage.start)]);
    while (q.length) {
      const [p, path] = q.shift();
      if (key(p) === key(stage.goal)) return pad(path.map(id => ({ id })));
      for (const id of stage.palette) { const d = stage.moves[id], to = [p[0] + d[0], p[1] + d[1]]; if (!seen.has(key(to)) && stage.cells.some(c => key(c) === key(to))) { seen.add(key(to)); q.push([to, [...path, id]]); } }
    }
    return null;
  }
  if (stage.sol) return pad(JSON.parse(JSON.stringify(stage.sol)));
  if (stage.loop) return pad([{ id: 'loop', n: stage.loop, body: stage.need.slice(0, stage.need.length / stage.loop) }]);
  return pad(stage.need.map(id => ({ id })));
}
// The hint after an error: keep the child's correct beginning when it can still reach the goal.
export function repair(stage, program, err) {
  if (!stage.cells) { // several right answers may exist: aim for the one closest to what the child built
    const sol = solve(stage); if (!stage.sol) return sol; const pad = a => Array.from({ length: stage.slots }, (_, i) => a[i] || null), all = [stage.sol, [...stage.sol].reverse(), ...(stage.alts || [])].map(a => pad(JSON.parse(JSON.stringify(a)))).filter(a => run(stage, a).ok);
    const score = a => a.reduce((t, b, i) => { const p = program[i]; return t + (!p || !b ? 0 : same(p, b) ? 4 : p.id === b.id ? 1 + (b.id === 'loop' ? (p.n === b.n) + same(p.body, b.body) : 0) : 0); }, 0); return all.sort((a, b) => score(b) - score(a))[0] || sol;
  }
  const pre = flatten(program).slice(0, err).map(s => s.cmd); let p = [...stage.start]; for (const c of pre) p = [p[0] + stage.moves[c][0], p[1] + stage.moves[c][1]];
  const rest = solve({ ...stage, start: p, slots: 99 }); if (!rest) return solve(stage); const all = [...pre.map(id => ({ id })), ...rest.filter(Boolean)];
  return all.length <= stage.slots ? Array.from({ length: stage.slots }, (_, i) => all[i] || null) : solve(stage);
}
// Which block should the child look at? Returns {slot, inner?, dial?, type, line}.
export function diagnose(stage, used, ev, fails = 1) {
  const loops = used.map((b, i) => (b && b.id === 'loop' ? i : -1)).filter(i => i >= 0), empty = used.findIndex(b => !b), N = stage.need ? stage.need.length : 0;
  if (stage.loop && !loops.length) return ev.type === 'short' ? { slot: empty < 0 ? used.length - 1 : empty, type: 'short', line: 'bad_loop' } : { slot: ev.slot, type: ev.type, line: ev.type === 'extra' ? 'bad_extra' : 'bad_wrong' };
  const gap = loops.map(i => [i, used[i].body.findIndex(x => !x)]).find(x => x[1] >= 0);
  if (gap) return { slot: gap[0], inner: gap[1], type: 'short', line: 'bad_short' };
  if (stage.loop) {
    const li = loops.at(-1), L = used[li], total = flatten(used).length, single = used.findIndex(b => b && b.id !== 'loop');
    const without = i => run(stage, used.map((b, k) => (k === i ? null : b))).ok;
    if (single >= 0 && without(single)) return { slot: single, type: 'extra', line: 'bad_extra' };
    if (ev.type === 'wrong') {
      // a loop whose body matches the start of the pattern is innocent; look at what comes before or after it
      const body = stage.need.slice(0, L.body.length), k = L.body.findIndex((x, i) => x !== body[i]);
      if (single >= 0 && single < li && k < 0) return { slot: single, type: 'extra', line: 'bad_extra' };
      if (k >= 0 && loops.length === 1 && single !== 0) return { slot: li, inner: k, type: 'wrong', line: 'bad_wrong' };
      if (k < 0 && ev.slot === li) return { slot: li, dial: true, type: 'dial', line: 'bad_dial_less' };
      return { slot: ev.slot, inner: ev.inner, type: 'wrong', line: 'bad_wrong' };
    }
    if (total > N) { const can = loops.find(i => used[i].n > Math.min(...stage.dial)); return can == null ? { slot: li, type: 'extra', line: 'bad_extra' } : { slot: L.n > Math.min(...stage.dial) ? li : can, dial: true, type: 'dial', line: 'bad_dial_less' }; }
    if (empty >= 0 && stage.sol) return { slot: empty, type: 'short', line: 'bad_short' };
    return { slot: li, dial: true, type: 'dial', line: 'bad_dial_more' };
  }
  if (ev.type === 'short') return empty < 0 ? { slot: used.length - 1, type: 'wrong', line: 'bad_wrong' } : { slot: empty, type: 'short', line: 'bad_short' };
  if (ev.type === 'extra') return { slot: ev.slot, type: 'extra', line: 'bad_extra' };
  return { slot: ev.slot, inner: ev.inner, type: 'wrong', line: fails > 1 ? 'bad_wrong2' : 'bad_wrong' };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// The next single fix that leads from the child's program to a right one. Everything the hints show, say and do comes from here.
// Of several equal blocks too many, the last one goes: that is where the program ran too far.
// {kind:'place', id, slot, inner?, over?} | {kind:'remove', slot} | {kind:'dial', slot, n, up} | null when nothing is left to fix
export function nextFix(prog, sol) {
  const want = sol.filter(Boolean), have = prog.filter(Boolean); if (same(have, want)) return null;
  for (let j = prog.length - 1; j >= 0; j--) if (prog[j] && same(prog.filter((b, k) => b && k !== j), want)) return { kind: 'remove', slot: j };
  const i = prog.findIndex((b, k) => !same(b, sol[k] || null)), w = sol[i], h = prog[i];
  if (!w) return { kind: 'remove', slot: i };
  if (w.id === 'loop' && h && h.id === 'loop') { const k = w.body.findIndex((x, q) => x !== h.body[q]); return k >= 0 ? { kind: 'place', id: w.body[k], slot: i, inner: k, over: !!h.body[k] } : { kind: 'dial', slot: i, n: w.n, up: w.n > h.n }; }
  return { kind: 'place', id: w.id, slot: i, over: !!h };
}
