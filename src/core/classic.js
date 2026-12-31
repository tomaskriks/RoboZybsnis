// The first soundtrack: one light travelling melody, re-arranged for every place. Chosen in the parents' settings.
const MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], _ = null;
const A = [0, _, 2, 4, 5, _, 4, _, 3, _, 5, 3, 2, _, _, _, 1, _, 3, 5, 6, _, 5, _, 4, 3, 2, 1, 2, _, _, _], A2 = [0, _, 2, 4, 5, _, 7, _, 8, _, 7, 5, 4, _, _, _, 5, _, 4, 3, 4, _, 2, _, 1, 2, 1, -1, 0, _, _, _];
const Bm = [7, _, 7, 6, 4, _, _, 4, 5, _, 5, 4, 2, _, _, _, 3, _, 4, 5, 4, _, 2, _, 1, _, 2, 3, 4, _, _, _];
const T = {
  title: { bpm: 112, root: 60, sc: MAJ, lead: 'pluck', prog: [0, 3, 1, 4, 0, 3, 4, 0], drum: 1 }, map: { bpm: 96, root: 62, sc: MAJ, lead: 'bell', prog: [0, 5, 3, 4, 0, 5, 1, 4], drum: .6 },
  city: { bpm: 120, root: 60, sc: MAJ, lead: 'pluck', prog: [0, 3, 1, 4, 5, 3, 4, 0], drum: 1 }, cave: { bpm: 100, root: 57, sc: DOR, lead: 'bell', prog: [0, 3, 0, 6, 0, 3, 4, 0], drum: .7 }, factory: { bpm: 128, root: 62, sc: MAJ, lead: 'square', prog: [0, 4, 3, 4, 0, 4, 1, 4], drum: 1 },
  lake: { bpm: 104, root: 65, sc: MAJ, lead: 'flute', prog: [0, 3, 0, 4, 5, 3, 4, 0], drum: .5 }, sky: { bpm: 108, root: 67, sc: LYD, lead: 'bell', prog: [0, 1, 0, 4, 0, 1, 4, 0], drum: .5 }, space: { bpm: 116, root: 57, sc: LYD, lead: 'square', prog: [0, 1, 0, 1, 5, 4, 1, 0], drum: .9 },
  ice: { bpm: 106, root: 64, sc: MAJ, lead: 'bell', prog: [0, 5, 3, 4, 0, 2, 3, 4], drum: .6 }, music: { bpm: 124, root: 60, sc: MAJ, lead: 'brass', prog: [0, 3, 4, 0, 5, 1, 4, 0], drum: 1 }, night: { bpm: 88, root: 60, sc: MAJ, lead: 'flute', prog: [0, 2, 3, 4, 5, 3, 4, 0], drum: .4 },
};
let cur = null, step = 0, nextT = 0, timer = 0, soft = 0, ac, musicBus, tone, noise, hz;
const deg = (t, d, o = 0) => t.root + 12 * (o + Math.floor(d / 7)) + t.sc[((d % 7) + 7) % 7];
function lead(kind, m, len) {
  const f = hz(m), b = musicBus, at = nextT - ac.currentTime;
  if (kind === 'bell') { tone(f * 2, f * 2, len * 2, { vol: .2, at, bus: b }); tone(f * 6, f * 6, .16, { vol: .05, at, bus: b }); } else if (kind === 'flute') tone(f * 2, f * 2, len * 1.3, { vol: .24, at, a: .04, bus: b, type: 'triangle' }); else if (kind === 'square') tone(f, f, len * 1.1, { vol: .15, at, type: 'square', lp: 1700, bus: b }); else if (kind === 'brass') { tone(f, f * 1.003, len * 1.2, { vol: .14, at, a: .02, type: 'sawtooth', lp: 1500, bus: b }); } else { tone(f, f, len * 1.1, { vol: .3, at, type: 'triangle', bus: b }); tone(f * 2, f * 2, len * .5, { vol: .09, at, bus: b }); }
}
function tick() {
  if (!ac || ac.state !== 'running' || !cur) return; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .25) {
    const t = T[cur], e = 60 / t.bpm / 2, at = nextT - ac.currentTime, sec = Math.floor(step / 32) % 4, i = step % 32, bar = Math.floor(step / 8) % 8, c = t.prog[bar], b8 = step % 8, k = soft ? .55 : 1;
    if (b8 % 4 === 0) tone(hz(deg(t, c, -2) + (b8 === 4 ? 7 : 0)), hz(deg(t, c, -2) + (b8 === 4 ? 7 : 0)), e * 1.7, { vol: .4 * k, at, type: 'triangle', bus: musicBus, lp: 700 }); if (b8 === 7) tone(hz(deg(t, c, -2)), hz(deg(t, c, -2)), e * .8, { vol: .24 * k, at, type: 'triangle', bus: musicBus, lp: 700 });
    if (b8 % 2 === 1 || soft) { const q = [0, 2, 4, 2][Math.floor(b8 / 2) % 4]; tone(hz(deg(t, c + q)), hz(deg(t, c + q)), e * .8, { vol: .075, at, type: 'triangle', bus: musicBus }); }
    if (!soft) { const n = [A, A2, Bm, A2][sec][i]; if (n !== _) lead(t.lead, deg(t, n), e * 1.2); if (t.drum) { if (b8 % 4 === 0) tone(120, 45, .12, { vol: .5 * t.drum, at, bus: musicBus }); if (b8 % 4 === 2) noise(.09, { vol: .16 * t.drum, f: 1900, at, bus: musicBus }); noise(.03, { vol: .06 * t.drum * (b8 % 2 ? .6 : 1), f: 8000, type: 'highpass', at, bus: musicBus }); } }
    nextT += e; step++;
  }
}
export const classic = {
  play(n, calm, kit) { ({ ac, bus: musicBus, tone, noise, hz } = kit); soft = calm; if (n !== cur) { cur = n; step = 0; nextT = ac.currentTime + .1; } if (!timer) timer = setInterval(tick, 60); },
  calm(v) { soft = v; }, stop() { cur = null; clearInterval(timer); timer = 0; }, get playing() { return cur; },
};
