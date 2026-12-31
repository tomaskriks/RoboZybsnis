// A forgiving button press: small fingers slide while they push, and browsers then drop the "click".
// Counts when the finger lifts on the button or close to it. Keyboards and screen readers still use click.
// The browser still sends a "click" after the lift. If the press opened or closed something, that click would hit whatever is there now.
function swallow(b) {
  const kill = e => { if (e.detail && !b.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, off = () => { removeEventListener('click', kill, true); removeEventListener('pointerdown', off, true); }; addEventListener('click', kill, true); addEventListener('pointerdown', off, true); setTimeout(off, 700); // a new touch is a new wish
}
export function onPress(b, fn, m = 34) { // m: how far beside the button the finger may lift
  let id = null; b.style.touchAction = 'none';
  // listens on the window: the lift must be noticed even if the button was moved in the page meanwhile, or it would stay dead
  const off = () => { id = null; removeEventListener('pointerup', up); removeEventListener('pointercancel', gone); };
  const gone = e => { if (e.pointerId === id) off(); };
  const up = e => { if (e.pointerId !== id) return; off(); const r = b.getBoundingClientRect(); if (r.width && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) { swallow(b); fn(e); } };
  b.addEventListener('pointerdown', e => { if (e.button) return; off(); id = e.pointerId; addEventListener('pointerup', up); addEventListener('pointercancel', gone); }); // the newest finger counts
  b.addEventListener('click', e => { if (!e.detail) fn(e); }); return b;
}
// A phone sometimes swallows the lift of a finger: an edge swipe, a system gesture, a second hand, another app in front.
// held() → the drag in progress or null; drop() puts things back. Whatever took the finger, nothing stays hanging and the next touch works.
export function watchLift(held, drop) {
  let seen = 0; const now = () => { if (held()) drop(); }, soon = () => { const d = held(); if (d) setTimeout(() => { if (held() === d) drop(); }, 80); };
  const L = [
    // a first finger can only come down when no other one is on the screen; a further one takes over from a finger that has gone quiet
    [window, 'pointerdown', e => { if (e.isPrimary || performance.now() - seen > 1200) now(); seen = performance.now(); }],
    [window, 'pointermove', () => { seen = performance.now(); }],
    [window, 'touchend', e => { if (!e.touches.length) soon(); }], [window, 'touchcancel', e => { if (!e.touches.length) soon(); }],
    [window, 'blur', e => { if (e.target === window) soon(); }], [document, 'visibilitychange', () => { if (document.hidden) now(); }],
  ];
  L.forEach(([t, n, f]) => t.addEventListener(n, f, true)); const quiet = setInterval(() => { if (performance.now() - seen > 8000) now(); }, 1000); // nobody holds a finger perfectly still for this long
  return () => { clearInterval(quiet); L.forEach(([t, n, f]) => t.removeEventListener(n, f, true)); };
}
// Keep hearing this finger even if the thing under it is redrawn or it leaves the page.
export const grab = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* finger already gone */ } };
