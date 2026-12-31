// "Check for updates" in the parents' settings. The browser checks by itself too, but only when the game is opened, and shows the new version the time after that.
export const VERSION = __VERSION__; // from package.json
// '' | checking | newest | loading | ready | offline | nocheck | noload
export const update = { state: '', change: () => {} };
const sw = 'serviceWorker' in navigator && location.protocol.startsWith('http') ? navigator.serviceWorker : null;
const to = s => { if (update.state !== 'ready') { update.state = s; update.change(); } };
// a new version took over while this page still runs the old one (the first visit has no controller before)
if (sw?.controller) sw.addEventListener('controllerchange', () => to('ready'));
// only our own offline script: another game on the same address may have one for a wider folder
const ours = async () => { try { const r = await sw?.getRegistration(); return r && r.scope === new URL('./', location.href).href ? r : null; } catch { return null; } };
// false for the one-file version and inside other pages: nothing is installed there, so there is nothing to update
export const canUpdate = async () => !!(await ours());
export const restart = () => location.reload();
export async function check() {
  if (['checking', 'loading', 'ready'].includes(update.state)) return;
  if (!navigator.onLine) return to('offline'); to('checking'); const r = await ours(); if (!r) return to('nocheck');
  let failed = false; const fresh = () => r.installing || r.waiting;
  if (!fresh()) await Promise.race([r.update().catch(() => { failed = true; }), new Promise(ok => setTimeout(() => { failed = true; ok(); }, 20000))]);
  const w = fresh(); if (!w) return to(failed ? 'nocheck' : 'newest'); if (!r.active) return to('newest'); // the very first visit is still saving its own files
  to('loading'); const look = () => { if (w.state === 'activated') to('ready'); else if (w.state === 'redundant') to('noload'); }; w.addEventListener('statechange', look); look();
}
