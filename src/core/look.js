// Two ways to draw the same game. "high": full lighting, shadows, smooth edges. "low": light per corner, spots instead of
// shadows, simpler shapes, for slow tablets. "auto" starts from what is known about the graphics chip; if the title screen
// still turns out slow, main.js remembers that in set.slow. The choice is made once, when the page opens.
import { save } from './save.js';
const WEAK = /Mali-(4\d\d|T\d+|G31|G5[127]\b)|PowerVR.*(SGX|GE8|G6\d\d\d|Rogue)|Adreno.*\b([345]\d\d|60\d|61[0-2])\b|Apple A([6-9]|10)\b|Videocore|Intel.*(HD Graphics [2345]\d\d\b|HD Graphics$)/i;
function chip() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return ''; }
}
export const weak = (name, memory, cores) => WEAK.test(name) || memory <= 2 || (memory <= 3 && cores <= 4);
let guess = null; const guessed = () => (guess ??= weak(chip(), navigator.deviceMemory || 8, navigator.hardwareConcurrency || 8));
const forced = /[?&]look=(low|high)/.exec(location.search)?.[1]; // for tests: ?look=low
export const wantsLite = () => { if (forced) return forced === 'low'; const S = save.d.set; return S.look === 'low' || (S.look === 'auto' && (S.slow || guessed())); };
export const LITE = wantsLite();
if (LITE) document.documentElement.classList.add('lite');
