// Rokas speaks with the phone's own voice (no recordings in this mode). Without a Lithuanian voice, or with the voice switched off, the bubble alone must do.
import { audio } from '../core/audio.js'; import { save } from '../core/save.js'; import { aloud } from './aloud.js';
const synth = () => window.speechSynthesis || null, PITCH = 1.6, RATE = .95; // the family picked this voice
let turn = 0, keep = null, end = null;
const lithuanian = S => { let v = []; try { v = S.getVoices(); } catch { /* none */ } return [v.find(x => /^lt([-_]|$)/i.test(x.lang)) || null, v.length]; };
export const talk = {
  speaking: false, show: null, fast: 1, // fast: for the tests
  stop() { turn++; try { synth()?.cancel(); } catch { /* nothing to stop */ } this.speaking = false; audio.duck(false); if (end) { const f = end; end = null; f(); } },
  // small: a remark that never interrupts and isn't worth a bubble. Always resolves, also when somebody else starts to speak.
  say(text, { small = false } = {}) {
    if (small && this.speaking) return Promise.resolve(); this.stop(); const me = turn, ms = (600 + text.length * 72) / this.fast; if (!small && this.show) this.show(text, ms); this.speaking = true; audio.duck(true);
    return new Promise(done => {
      const stop = () => { if (me !== turn) return; this.speaking = false; audio.duck(false); end = null; done(); }; end = done; const S = synth(), [lt, n] = S ? lithuanian(S) : [null, 0];
      if (save.d.set.voice === 'off' || !S || (n && !lt)) return setTimeout(stop, small ? 50 : ms);
      try { const u = keep = new SpeechSynthesisUtterance(aloud(text)); u.lang = 'lt-LT'; if (lt) u.voice = lt; u.pitch = PITCH; u.rate = RATE; u.onend = u.onerror = stop; setTimeout(stop, ms * 1.5 + 700); S.resume(); S.speak(u); } catch { setTimeout(stop, ms); }
    });
  },
};
document.addEventListener('visibilitychange', () => { if (document.hidden && talk.speaking) talk.stop(); });
