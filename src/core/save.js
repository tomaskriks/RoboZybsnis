const KEY = 'burzgis1';
const SHOP_KEYS = ['find', 'length', 'weight', 'ramp', 'gear', 'float', 'tank', 'sling', 'wire', 'slide', 'pulley', 'beat', 'bridge'];
// seek: searching levels 1-60, more: surprise levels done, sticker: the place whose sticker he wears. done/star: robot levels 1-9. shop/wstar: workshops by name. open: furthest level that was already open before workshops existed.
const def = () => ({ done: {}, star: {}, shop: {}, wstar: {}, open: 1, bolts: 0, paint: 0, tool: '', plays: 0, seek: {}, more: 0, sticker: '', turn: null });
// turn: a limited number of levels set by a grown-up, { track, left, total }, or null. left 0 = locked. extra (a player's own setting, like unlock): star and "what if" levels are offered during a turn too. hard (a player's own setting too): 0, 1 or 2, how many things there are in the searching levels; lit: no dark ones.
const TRACK = ['code', 'seek', 'both'], turnOf = t => (t && typeof t === 'object' && TRACK.includes(t.track) && Number.isInteger(t.total) && t.total >= 1 && t.total <= 30 ? { track: t.track, total: t.total, left: Math.min(num(t.left, 30), t.total) } : null);
// Never trust stored data: anything odd falls back to a fresh value, so a damaged save can't stop the game.
const pick = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => ok(k) && v).map(([k, v]) => [k, +v || 1]));
const obj = o => pick(o, k => +k >= 1 && +k <= 9), shops = o => pick(o, k => SHOP_KEYS.includes(k)), num = (v, max) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : 0);
// Saves from before the choice hold true or false. snd 2: the recorded sounds exist; an earlier 'rock' was only the default then, so it moves on to them.
const style = (v, snd) => (v === false || v === 'off' ? 'off' : v === 'old' ? 'old' : v === 'rock' && snd === 2 ? 'rock' : 'new');
const reached = done => { let n = 1; for (let i = 1; i <= 9; i++) if (done[i]) n = Math.max(n, Math.min(9, i + 1)); return n; };
const PLACES = ['garage', 'bedroom', 'kitchen', 'track', 'garden', 'lab', 'beach', 'site', 'camp', 'space'], seeks = o => pick(o, k => /^\d+$/.test(k) && +k >= 1 && +k <= 60);
const progress = d => { const done = obj(d.done); return { done, star: obj(d.star), shop: shops(d.shop), wstar: shops(d.wstar), open: Number.isInteger(d.open) && d.open >= 1 && d.open <= 9 ? d.open : reached(done), bolts: num(d.bolts, 1e6), paint: num(d.paint, 11), tool: SHOP_KEYS.includes(d.tool) ? d.tool : '', plays: num(d.plays, 1e6), seek: seeks(d.seek), more: num(d.more, 1e6), sticker: PLACES.includes(d.sticker) ? d.sticker : '', turn: turnOf(d.turn) }; };
// Players: each has a name, an animal picture and their own progress. Sound settings belong to the device, "all levels open" to the player.
export const FACES = ['katinas', 'meskinas', 'anciukas', 'ruoniukas', 'peledziukas', 'karve', 'eziukas', 'peliukas'], MAX = 4;
const title = v => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 14) : '');
const player = (d, used = []) => { const P = d && typeof d === 'object' ? d : {}; return { ...progress(P), name: title(P.name), face: FACES.includes(P.face) && !used.includes(P.face) ? P.face : FACES.find(f => !used.includes(f)), unlock: P.unlock === true, extra: P.extra === true, hard: [1, 2].includes(P.hard) ? P.hard : 0, lit: P.lit === true }; };
const load = raw => { // before players existed the whole save was one child's progress: that becomes the first player
  const d = raw && typeof raw === 'object' ? raw : {}, s = d.set && typeof d.set === 'object' ? d.set : {}, list = Array.isArray(d.who) && d.who.length ? d.who.slice(0, MAX) : [{ ...d, unlock: s.unlock }], who = [];
  for (const q of list) who.push(player(q, who.map(x => x.face)));
  return { who, cur: Number.isInteger(d.cur) && who[d.cur] ? d.cur : 0, set: { voice: ['rec', 'tts', 'off'].includes(s.voice) ? s.voice : 'rec', music: style(s.music, s.snd), sfx: style(s.sfx, s.snd), snd: 2, look: ['auto', 'high', 'low'].includes(s.look) ? s.look : 'auto', slow: s.slow === true, names: s.names === true, edge: s.edge === true, turn: { track: TRACK.includes(s.turn?.track) ? s.turn.track : 'both', n: num(s.turn?.n, 30) || 5 } } };
};
let all = load(null); try { all = load(JSON.parse(localStorage.getItem(KEY))); } catch { /* private mode or damaged: play from the start */ }
// everybody sees the same settings object; "unlock" in it follows the player
const { set } = all; const join = () => { set.unlock = all.who[all.cur].unlock; for (const p of all.who) { p.set = set; if (p !== all.who[all.cur] && !p.turn?.left) p.turn = null; } }; join(); // a used-up turn ends with the change of player, so nobody comes back to an old lock; an unfinished one waits for the grown-up's answer (ui/turns.js)
export const save = {
  get d() { return all.who[all.cur]; }, get who() { return all.who; }, get cur() { return all.cur; },
  put() { this.d.unlock = set.unlock; const { unlock, ...own } = set; try { localStorage.setItem(KEY, JSON.stringify({ v: 2, cur: all.cur, who: all.who.map(({ set: _, ...p }) => p), set: own })); } catch { /* ignore */ } },
  use(i) { if (!all.who[i]) return; this.put(); all.cur = i; join(); this.put(); },
  add(name, face) { if (all.who.length >= MAX) return; this.put(); all.who.push(player({ name, face }, all.who.map(p => p.face))); all.cur = all.who.length - 1; join(); this.put(); },
  edit(i, name, face) { const p = all.who[i]; p.name = title(name); if (FACES.includes(face) && !all.who.some(q => q !== p && q.face === face)) p.face = face; this.put(); },
  // the last player can't disappear, they start afresh instead
  remove(i) { this.put(); const cur = all.who[all.cur]; all.who.splice(i, 1); if (!all.who.length) all.who.push(player({})); all.cur = Math.max(0, all.who.indexOf(cur)); join(); this.put(); },
  reset() { const { name, face, unlock, extra, hard, lit } = this.d; all.who[all.cur] = { ...def(), name, face, unlock, extra, hard, lit }; join(); this.put(); },
};
