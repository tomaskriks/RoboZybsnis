"""Finds where every letter of a known text sits in a clip (CTC forced alignment), and measures each syllable: length, loudness, pitch.
Model: omnilingual-asr 300M CTC (Apache 2.0), from the sherpa-onnx releases."""
import re, numpy as np, onnxruntime as ort, parselmouth
from tools_stress import V
SY = re.compile(r'ie|uo|ai|au|ei|ui|i(?=[aąeęouųūė])(?:uo|au|ai|[aąeęouųūė])|[' + V + ']')
def syls(w): return [(m.start(), m.end()) for m in SY.finditer(w.lower())]
class Align:
    def __init__(s, d, th=1):
        o = ort.SessionOptions(); o.intra_op_num_threads = th; o.inter_op_num_threads = 1; s.m = ort.InferenceSession(d + '/model.int8.onnx', o, providers=['CPUExecutionProvider']); s.t = {}
        for l in open(d + '/tokens.txt', encoding='utf8'):
            a, b = l.rstrip('\n').rsplit(' ', 1); s.t[a or ' '] = int(b)
    def run(s, x, text):  # x 16 kHz → [(word, [(letter, from, to) seconds])], mean log probability
        x = np.concatenate([np.zeros(3200, np.float32), x, np.zeros(4800, np.float32)]); L = s.m.run(None, {'x': ((x - x.mean()) / (x.std() + 1e-7)).astype(np.float32)[None]})[0][0]; L = L - np.logaddexp.reduce(L, 1, keepdims=True); T = len(L); fr = len(x) / 16000 / T
        words = re.findall(r'[a-ząčęėįšųūž]+', text.lower()); ids = []; own = []
        for i, w in enumerate(words):
            if i: ids.append(s.t[' ']); own.append(None)
            for j, c in enumerate(w): ids.append(s.t[c]); own.append((i, j))
        z = [0]; [z.extend((i, 0)) for i in ids]; N = len(z); D = np.full((T, N), -1e9); B = np.zeros((T, N), int); D[0, 0] = L[0, 0]; D[0, 1] = L[0, z[1]]
        for t in range(1, T):
            a = D[t - 1]; b = np.r_[-1e9, a[:-1]]; c = np.r_[-1e9, -1e9, a[:-2]]; ok = np.array([k > 1 and z[k] != 0 and z[k] != z[k - 2] for k in range(N)]); c = np.where(ok, c, -1e9); Q = np.stack([a, b, c]); B[t] = Q.argmax(0); D[t] = Q.max(0) + L[t, z]
        k = N - 1 if D[-1, -1] > D[-1, -2] else N - 2; sc = D[-1, k] / max(1, len(ids)); P = np.zeros(T, int)
        for t in range(T - 1, -1, -1): P[t] = k; k -= B[t, k]
        on = [int(np.argmax(P == 2 * i + 1)) for i in range(len(ids))]; end = [int(T - 1 - np.argmax(P[::-1] == 2 * i + 1)) for i in range(len(ids))]
        o = [(w, []) for w in words]
        for n, q in enumerate(own):
            if q: a = on[n] * fr - .2; nx = on[n + 1] * fr - .2 if n + 1 < len(ids) else end[n] * fr - .2 + .12; o[q[0]][1].append((words[q[0]][q[1]], a, min(nx, end[n] * fr - .2 + .25)))
        return o, float(sc)
def feats(x, sr, al):  # per word: [vowel letters, seconds, dB, semitones, dB of the higher band]
    f = parselmouth.Sound(x.astype(float), sr).to_pitch(time_step=.005, pitch_floor=60, pitch_ceiling=600).selected_array['frequency']; n = sr // 200; e = np.array([np.sqrt(np.mean(x[i:i + 4 * n] ** 2)) for i in range(0, max(1, len(x) - n), n)]) + 1e-5; d = np.diff(x, prepend=0); h = np.array([np.sqrt(np.mean(d[i:i + 4 * n] ** 2)) for i in range(0, max(1, len(x) - n), n)]) + 1e-6; o = []
    for w, q in al:
        r = []
        for a, b in syls(w):
            t0, t1 = max(0, q[a][1]), q[b - 1][2]; i, j = int(t0 * 200), max(int(t0 * 200) + 3, int(t1 * 200)); p = f[i:j]; p = p[p > 0]; r.append([w[a:b], t1 - t0, 20 * np.log10(e[i:j].max() if len(e[i:j]) else 1e-5), 12 * np.log2(np.percentile(p, 80)) if len(p) else np.nan, 20 * np.log10(h[i:j].max() if len(h[i:j]) else 1e-6)])
        o.append((w, r))
    return o
LONG = set('yįūųėąę') | {'ie', 'uo', 'ai', 'au', 'ei', 'ui'}
W = [2.152, 0.318, 0.03, 0.831, -0.083, -0.915, -0.003, -0.502, -0.085, -0.017]  # learned from 180 takes with a known stressed syllable: mostly length, then brightness and loudness
def chance(r):  # r: the syllables of one word from feats → how likely each of them carries the stress
    a = np.array([[np.log(max(.02, q[1])), q[2] / 6, 0 if q[3] != q[3] else q[3] / 4, q[4] / 6] for q in r], float); z = a[:, 2] != 0; a[:, 2] = np.where(z, a[:, 2] - (a[z, 2].mean() if z.any() else 0), 0).clip(-2, 2); a[:, [0, 1, 3]] -= a[:, [0, 1, 3]].mean(0)
    e = np.array([[q[0][-1] in LONG or q[0] in LONG, len(q[0]) > 1, q[0][-1] in 'iu', q[0][-1] in 'ao', i == len(r) - 1, i == 0] for i, q in enumerate(r)], float); v = np.c_[a, e] @ np.array(W); p = np.exp(v - v.max()); return p / p.sum()
def stress(x, sr, al, want):  # want: the stressed letter of each word (or None) → [(word, chance of the right syllable × number of syllables)]
    o = []
    for (w, r), i in zip(feats(x, sr, al), want):
        if len(r) > 1 and i is not None: k = max([n for n, (a, b) in enumerate(syls(w)) if a <= i], default=0); o.append((w, float(chance(r)[k] * len(r))))
    return o
