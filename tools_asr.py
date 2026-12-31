"""Checks spoken Lithuanian clips: how sure is Whisper of the right text, and does a typical mispronunciation (Trys -> Tris) fit better?
As a program:  python3 tools_asr.py lines.json ASR_DIR CLIPS_DIR PART PARTS   → one line per doubtful clip (run at most 3 PARTS side by side)"""
import base64, json, re, subprocess, sys, numpy as np, onnxruntime as ort
def melfb(sr=16000, nf=400, nm=128):
    h2m = lambda f: np.where(f < 1000, f / (200 / 3), 15 + np.log(np.maximum(f, 1e-9) / 1000) / (np.log(6.4) / 27)); m2h = lambda m: np.where(m < 15, m * 200 / 3, 1000 * np.exp((np.log(6.4) / 27) * (m - 15)))
    fr = np.linspace(0, sr / 2, nf // 2 + 1); p = m2h(np.linspace(h2m(np.array(0.)), h2m(np.array(sr / 2.)), nm + 2)); W = np.zeros((nm, len(fr)))
    for i in range(nm): lo, c, hi = p[i:i + 3]; W[i] = np.maximum(0, np.minimum((fr - lo) / (c - lo), (hi - fr) / (hi - c))) * 2 / (hi - lo)
    return W
FB = melfb(); WIN = np.hanning(401)[:-1]
# sound swaps a child would hear as a wrong word
SUB = [('y', 'i'), ('į', 'i'), ('ū', 'u'), ('ų', 'u'), ('ė', 'e'), ('š', 's'), ('ž', 'z'), ('č', 'c'), ('uo', 'o'), ('ie', 'e'), ('o', 'a'), ('ą', 'a'), ('ę', 'e'), ('y', 'e'), ('i', 'e')]
def alts(t):
    o = []
    for m in re.finditer(r'\w+', t):
        w = m.group()
        for s, r in SUB:
            for q in re.finditer(s, w.lower()):
                if s == 'o' and q.start() and w[q.start() - 1] == 'u': continue
                if s == 'i' and (len(w) > 6 or w.lower()[q.start() + 1:q.start() + 2] in 'aąeęėouūų' and q.end() < len(w)): continue
                w2 = w[:q.start()] + (r.upper() if w[q.start()].isupper() else r) + w[q.end():]; o.append((w, w2, t[:m.start()] + w2 + t[m.end():]))
    return o
NUM = {'dešimt': '10', 'dvidešimt': '20', 'trisdešimt': '30', 'keturiasdešimt': '40', 'penkiasdešimt': '50', 'šešiasdešimt': '60', 'septyniasdešimt': '70', 'aštuoniasdešimt': '80', 'devyniasdešimt': '90', 'šimtas': '100', 'vienas': '1', 'du': '2', 'trys': '3', 'keturi': '4', 'penki': '5', 'šeši': '6', 'septyni': '7'}
class Asr:
    def __init__(s, A):
        o = ort.SessionOptions(); o.intra_op_num_threads = o.inter_op_num_threads = 1; f = lambda n: ort.InferenceSession(f'{A}/turbo-{n}.int8.onnx', o, providers=['CPUExecutionProvider']); s.enc, s.dec = f('encoder'), f('decoder')
        md = s.enc.get_modelmeta().custom_metadata_map; s.sot = [50258, int(md['all_language_tokens'].split(',')[md['all_language_codes'].split(',').index('lt')]), 50360, 50364]; s.tok = {}
        for l in open(f'{A}/turbo-tokens.txt'): a, b = l.split(); s.tok[base64.b64decode(a)] = int(b)
        s.inv = {v: k for k, v in s.tok.items()}; s.Z = np.zeros((4, 1, 448, 1280), np.float32)
    def bpe(s, w):
        p = [bytes([c]) for c in w]
        while len(p) > 1:
            r = [s.tok.get(p[i] + p[i + 1], 1e9) for i in range(len(p) - 1)]; i = int(np.argmin(r))
            if r[i] >= 1e9: break
            p[i:i + 2] = [p[i] + p[i + 1]]
        return [s.tok[q] for q in p]
    def ids(s, t): return [z for w in re.findall(r" ?\w+| ?[^\s\w]+", ' ' + t) for z in s.bpe(w.encode())]
    def encode(s, x, tail=1.5):  # x: 16 kHz mono
        x = np.concatenate([np.zeros(5000, np.float32), x.astype(np.float32)]); T = int(len(x) / 160 + tail * 100); T += T % 2; x = np.concatenate([x, np.zeros(max(0, T * 160 - len(x)), np.float32)])[:T * 160]
        y = np.pad(x, 200, mode='reflect'); fr = np.lib.stride_tricks.sliding_window_view(y, 400)[::160][:T]; m = np.log10(np.maximum(np.abs(np.fft.rfft(fr * WIN, axis=1)) ** 2 @ FB.T, 1e-10)); m = np.maximum(m, m.max() - 8)
        return s.enc.run(None, {'mel': ((m + 4) / 4).T.astype(np.float32)[None]})
    def logits(s, kv, ids, k=None, v=None, off=0):
        r = s.dec.run(None, {'tokens': np.array([ids], np.int64), 'in_n_layer_self_k_cache': s.Z if k is None else k, 'in_n_layer_self_v_cache': s.Z if v is None else v, 'n_layer_cross_k': kv[0], 'n_layer_cross_v': kv[1], 'offset': np.array([off], np.int64)}); L = r[0][0]; L = L - L.max(-1, keepdims=True); return L - np.log(np.exp(L).sum(-1, keepdims=True)), r[1], r[2]
    def score(s, kv, text):  # Whisper likes to write numbers as digits: „Trisdešimt litrų“ = „30 litrų“
        d = re.sub(r'\b(' + '|'.join(NUM) + r')\b', lambda m: NUM[m.group().lower()], text, flags=re.I); a = s.score1(kv, text); return a if d == text else float(np.logaddexp(a, s.score1(kv, d)))
    def score1(s, kv, text): t = s.ids(text); l = s.logits(kv, s.sot + t[:-1])[0]; return sum(float(l[len(s.sot) - 1 + i, z]) for i, z in enumerate(t))
    def hear(s, kv, n=70):
        l, k, v = s.logits(kv, s.sot); o = []; off = len(s.sot)
        while len(o) < n:
            q = l[-1].copy(); q[50258:] = -99
            if not o: q[220] = q[50257] = -99
            z = int(q.argmax())
            if z == 50257: break
            o.append(z)
            if len(o) > 8 and len(o) % 2 == 0 and any(o[-c:] == o[-2 * c:-c] for c in range(1, len(o) // 2 + 1)): break  # without half a minute of silence it repeats itself
            l, k, v = s.logits(kv, [z], k, v, off); off += 1
        return b''.join(s.inv.get(i, b'') for i in o).decode('utf8', 'replace').strip()
    # (score of the right text per word, best wrong spelling relative to it, that spelling): above 0 the wrong one fits better
    def judge(s, x, text, tail=1.5):
        t = plain(text); kv = s.encode(x, tail); a = s.score(kv, t); b = max(((s.score(kv, z) - a, f'{w}>{q}') for w, q, z in alts(t)), default=(-9, '')); return a / len(t.split()), b[0], b[1], kv
plain = lambda t: re.sub('[„“]', '', t).replace(' –', ',').replace('!', '.')
def load(f, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-af', af, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout, np.float32)
if __name__ == '__main__':
    L = json.load(open(sys.argv[1])); R = Asr(sys.argv[2]); p, n = int(sys.argv[4]), int(sys.argv[5]); K = sys.argv[6].split(',') if len(sys.argv) > 6 else list(L)
    for k in K[p::n]:
        who, t = L[k]; x = load(f'{sys.argv[3]}/{k}.mp3', 'asetrate=32000/1.27,aresample=16000' if who == 'a' else 'anull'); a, b, w, kv = R.judge(x, t)
        if b > -1 or a < -1.6: print(json.dumps([k, round(a, 1), round(b, 1), w, t, R.hear(kv)], ensure_ascii=False), flush=True)
