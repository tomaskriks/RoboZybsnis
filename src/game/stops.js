// The journey: nine robot levels with thirteen workshops between them, in one line.
import { LEVELS } from './levels.js'; import { SHOPS } from './shops.js'; import { save } from '../core/save.js';
const ORDER = [1, 'find', 'length', 2, 'weight', 3, 'ramp', 'gear', 4, 'float', 'tank', 5, 'sling', 6, 'wire', 7, 'slide', 'pulley', 8, 'beat', 'bridge', 9];
export const STOPS = ORDER.map(q => (typeof q === 'number' ? { sid: q, L: LEVELS[q - 1] } : { sid: q, W: SHOPS.find(s => s.key === q) }));
export const stopIndex = sid => STOPS.findIndex(s => s.sid === sid);
export const isDone = s => !!(s.W ? save.d.shop[s.sid] : save.d.done[s.sid]);
// A stop opens when the one before it is done. Levels that were open before the workshops were added stay open;
// the finale waits until everything else is finished.
export function isOpen(i) {
  const s = STOPS[i]; if (save.d.set.unlock || i === 0 || isDone(s) || i <= stopIndex(save.d.open)) return true;
  return i === STOPS.length - 1 ? STOPS.slice(0, -1).every(isDone) : isDone(STOPS[i - 1]);
}
export const nextStop = () => { const i = STOPS.findIndex((s, k) => !isDone(s) && isOpen(k)); return i; }; // -1 = all done
