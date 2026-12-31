"""Shortens holes in finished clips: python3 tools_tidy.py CLIPS_DIR   (pauses over 0.75 s become 0.55 s, silence at the end 0.12 s)"""
import sys, glob, os, subprocess, numpy as np
SR = 32000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, dtype=np.float32)
for f in sorted(glob.glob(sys.argv[1] + '/*.mp3')):
    x = load(f); n = SR // 100; e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)]); loud = np.where(e >= .03 * e.max())[0]; cuts = []
    if len(e) - loud[-1] > 35: cuts.append((loud[-1] + 12, len(e) + 1))
    cuts += [(a + 28, b - 27) for a, b in zip(loud, loud[1:]) if b - a > 75]
    if not cuts: continue
    for a, b in sorted(cuts, reverse=True): l, r = x[:a * n].copy(), x[b * n:].copy(); k = min(n, len(l)); l[-k:] *= np.linspace(1, 0, k); r[:n] *= np.linspace(0, 1, len(r[:n])); x = np.concatenate([l, r])
    t = f + '.tmp.mp3'; subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '56k', t], input=x.tobytes(), check=True); os.replace(t, f); print(os.path.basename(f), 'cut', [(round((b - a) / 100, 2)) for a, b in cuts])
