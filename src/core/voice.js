// Speech: recorded Lithuanian clips, or the device's own text-to-speech. Every line also goes to the caption bubble.
import { audio, sfx } from './audio.js'; import { save } from './save.js'; import { LINES } from '../lines.js'; import { file, json } from './files.js';
let pack = null, index = null, loading = null, token = 0, src = null, keep = null, ttsVoice = null, voices = [];
const bufs = new Map(), synth = window.speechSynthesis;
function scanVoices() { try { voices = synth ? synth.getVoices() : []; } catch { voices = []; } ttsVoice = voices.find(v => /^lt([-_]|$)/i.test(v.lang)) || null; }
if (synth) { scanVoices(); try { synth.addEventListener('voiceschanged', scanVoices); } catch { synth.onvoiceschanged = scanVoices; } }
export const voice = {
  onLine: null, fallback: null, speaking: false,
  load() { return loading ||= Promise.all([json('voice/voice.json'), file('voice/voice.bin')]).then(([i, b]) => { index = i; pack = b; }).catch(() => { loading = null; }); },
  status() { scanVoices(); return { recorded: !!pack, tts: !!synth, ltVoice: ttsVoice ? ttsVoice.name : null, voices: voices.length }; },
  stop() { token++; if (src) { try { src.stop(); } catch { /* ended */ } src = null; } try { synth && synth.cancel(); } catch { /* */ } this.speaking = false; audio.duck(false); },
  // Always resolves, even if the device swallows the "finished" event.
  async say(id, { quiet = false } = {}) {
    const L = LINES[id]; if (!L) return; this.stop(); const me = token, [who, text] = L; const est = 500 + text.length * 72;
    const show = this.onLine || this.fallback; if (!quiet && show) show(who, text, est, id); this.speaking = true; this.who = who; audio.duck(true);
    const mode = save.d.set.voice; let done;
    if (mode === 'rec' && pack && index[id] && audio.ctx) done = this.clip(id); else if (mode === 'tts' && synth && (ttsVoice || !voices.length)) done = this.tts(who, text, est); else if (mode !== 'off') done = this.babble(who, text, est); else done = new Promise(r => setTimeout(r, est));
    try { await done; } catch { /* keep playing */ } if (me === token) { this.speaking = false; audio.duck(false); }
  },
  async clip(id) {
    let b = bufs.get(id); const me = token;
    if (!b) { const [o, n] = index[id]; b = await new Promise((r, j) => audio.ctx.decodeAudioData(pack.slice(o, o + n), r, j)); bufs.set(id, b); if (bufs.size > 40) bufs.delete(bufs.keys().next().value); }
    if (me !== token) return; const s = src = audio.ctx.createBufferSource(); s.buffer = b; s.connect(audio.voiceBus); s.start();
    await Promise.race([new Promise(r => { s.onended = r; }), new Promise(r => setTimeout(r, b.duration * 1000 + 250))]);
  },
  tts(who, text, est) {
    return new Promise(r => {
      const u = keep = new SpeechSynthesisUtterance(text.replace(/[„“]/g, '')); u.lang = 'lt-LT'; if (ttsVoice) u.voice = ttsVoice; u.pitch = { j: 1.25, b: .85, g: .5, a: 1.6 }[who]; u.rate = .95; u.onend = u.onerror = r; setTimeout(r, est * 2 + 1500); synth.resume(); synth.speak(u);
    });
  },
  babble(who, text, est) { const me = token, n = Math.min(18, Math.ceil(text.length / 4)), p = { j: 1.5, b: .9, g: .55, a: 1.9 }[who]; for (let i = 0; i < n; i++) setTimeout(() => me === token && sfx('babble', p), i * 95); return new Promise(r => setTimeout(r, Math.max(est, n * 95 + 200))); },
};
