"""Renders the soundtrack: six original rock songs (action and thinking versions) and a pack of guitar, engine and metal hits.
Usage: python3 tools-music.py public/music [song,song|hits]
Everything is synthesised here: plucked-string guitars through a distorted amp, bass, drums, a firing V8. Needs numpy, scipy, ffmpeg."""
import sys, os, json, subprocess, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100; OUT = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
R = np.random.default_rng(7); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
bp = lambda x, lo, hi, n=2: sosfilt(butter(n, [lo, hi], 'band', fs=SR, output='sos'), x)
lp = lambda x, f, n=2: sosfilt(butter(n, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f, n=2: sosfilt(butter(n, f, 'high', fs=SR, output='sos'), x)
T = lambda d: np.arange(int(d * SR)) / SR
def put(b, x, at, g=1.0):
    """Mix x into the loop b; whatever rings past the end wraps round to the start, so the loop has no seam."""
    i = int(round(at * SR)) % len(b)
    while len(x): n = min(len(x), len(b) - i); b[i:i + n] += g * x[:n]; x = x[n:]; i = 0

# ---------- strings
def string(m, d, damp=.5, sustain=.996, pick=.13, bright=1.0):
    f = hz(m); N = int(SR / f - damp); n = int(d * SR * 1.02) + 8; ex = np.zeros(n); b = R.uniform(-1, 1, N); b = lp(b, min(18000, 2500 + 9000 * bright), 1); k = max(1, int(N * pick)); b = b - .85 * np.roll(b, k); ex[:N] = b
    a = np.zeros(N + 2); a[0] = 1; a[N] = -sustain * (1 - damp); a[N + 1] = -sustain * damp; y = lfilter([1], a, ex); real = SR / (N + damp)
    return np.interp(np.arange(int(d * SR)) * f / real, np.arange(n), y)  # retune the whole-sample loop
def release(x, ms=12): n = min(len(x), int(ms * SR / 1000)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x
def amp(x, gain, tone=4600):
    """High-gain amp: tighten the lows, clip twice, then a speaker cabinet."""
    x = hp(x, 130, 1); x = np.tanh(gain * x + .12) - np.tanh(.12); x = lp(x, 7000, 1); x = np.tanh(1.7 * x); x = hp(x, 85); return lp(x, tone, 4) + .35 * bp(x, 1700, 3300, 1)
def chord(m, d, mute=False):
    """Power chord: root, fifth, octave. Muted = palm on the bridge."""
    s = sum(string(m + i, d, damp=.5 if not mute else .72, sustain=.9975 if not mute else .955, bright=1 if not mute else .35) * g for i, g in ((0, 1), (7, .8), (12, .6))); return release(s, 10 if mute else 18)
def solo(m, d, bend=0, vib=.22):
    t = T(d); s = string(m, d * 1.12 + .02, damp=.35, sustain=.9992, pick=.2); cents = vib * np.clip((t - .16) / .2, 0, 1) * np.sin(2 * np.pi * 5.8 * t) + bend * np.minimum(0, t / .09 - 1); pos = np.cumsum(2 ** (cents / 12)); return release(np.interp(pos, np.arange(len(s)), s), 25)
def clean(m, d): s = string(m, d, damp=.5, sustain=.994, pick=.25, bright=.5); return release(s, 30)
def bass(m, d): t = T(d); f = hz(m); s = string(m, d, damp=.5, sustain=.997, pick=.3, bright=.25); x = np.tanh(2.2 * (s + .5 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3))); return release(lp(x, 1100), 14)

# ---------- drums
def kick(): t = T(.32); return np.tanh(2.2 * np.sin(2 * np.pi * (46 * t + 5.5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11)) + .5 * lp(R.normal(size=len(t)), 5000) * np.exp(-t * 260)
def snare(): t = T(.34); n = R.normal(size=len(t)); return 1.1 * bp(n, 900, 9000, 1) * np.exp(-t * 17) + .9 * np.sin(2 * np.pi * (188 * t + 1.2 * (1 - np.exp(-t * 60)))) * np.exp(-t * 24) + .5 * n * np.exp(-t * 190)
def hat(o=False): t = T(.3 if o else .07); return hp(R.normal(size=len(t)), 7200, 4) * np.exp(-t * (13 if o else 62))
def crash(): t = T(1.9); return hp(R.normal(size=len(t)), 3600, 2) * np.exp(-t * 2.6) * .8 + bp(R.normal(size=len(t)), 5200, 7600) * np.exp(-t * 3.4)
def tom(f): t = T(.36); return np.tanh(1.6 * np.sin(2 * np.pi * (f * t + .8 * (1 - np.exp(-t * 26)))) * np.exp(-t * 9)) + .18 * lp(R.normal(size=len(t)), 3000) * np.exp(-t * 70)
def stick(): t = T(.05); return bp(R.normal(size=len(t)), 1500, 4200) * np.exp(-t * 90)
def room(x, wet, d=.5):
    t = T(d); ir = hp(R.normal(size=len(t)), 250) * np.exp(-t * 11); ir /= np.sqrt(np.sum(ir ** 2)); y = fftconvolve(np.concatenate([x[-len(ir):], x]), ir)[len(ir):len(ir) + len(x)]; return x + wet * y

# ---------- the songs. Riffs: one letter per sixteenth. X = chord that rings, m = palm-muted chug, . = hold, - = silence.
# Chords per bar and melodies are semitones above the key; melodies are (semitone, length in sixteenths), None = rest.
MEL = lambda s: [(None if a == 'r' else int(a), int(b)) for a, b in (w.split(':') for w in s.split())]
SONGS = {
  # road-trip opener, bright and proud
  'title': dict(bpm=138, key=40, riff=['X..mm.X.mmX.mmmm', 'X..mm.X.X...X...'], prog=[0, 0, 5, 3, 0, 0, 10, 5, 0, 0, 5, 3, 5, 7, 0, 0], beat='rock',
    lead='7:4 9:2 12:6 r:4 9:4 7:2 4:6 r:4 5:4 9:2 12:4 14:6 12:8 r:8 7:4 9:2 12:6 r:4 16:4 14:2 12:6 r:4 14:4 12:2 10:4 14:6 9:12 r:4'),
  # rolling groove for the map
  'map': dict(bpm=116, key=45, riff=['X.-mX.-mX-mmX.m-', 'X.-mX.-mX.X.X...'], prog=[0, 0, 3, 5, 0, 0, 10, 5, 0, 0, 3, 5, 3, 5, 0, 0], beat='groove',
    lead='r:8 0:2 3:2 5:4 7:8 r:8 r:8 5:2 7:2 10:4 9:12 r:4 r:8 12:2 10:2 7:4 5:8 3:4 5:4 7:8 5:4 3:4 0:12 r:4'),
  # flat-out race
  'race': dict(bpm=164, key=40, riff=['XmmmXmmmXmmmXmX.', 'XmmmXmmmX.X.X.mm'], prog=[0, 0, 3, 3, 5, 5, 0, 10, 0, 0, 3, 3, 8, 8, 10, 10], beat='drive',
    lead='12:3 10:3 7:2 10:8 12:3 15:3 12:2 10:8 7:3 10:3 12:2 15:4 17:4 15:8 12:8 17:3 15:3 12:2 15:8 12:3 10:3 7:2 5:8 7:4 10:4 12:4 15:4 14:16'),
  # stomping cave and space riff
  'stomp': dict(bpm=104, key=38, riff=['X.mmX-mmX.-mXmmm', 'X.mmX-mmXmXmX...'], prog=[0, 0, 3, 5, 0, 0, 5, 10, 0, 0, 3, 5, 5, 10, 0, 0], beat='stomp',
    lead='0:6 3:2 5:8 7:6 5:2 3:8 5:6 7:2 10:8 7:16 12:6 10:2 7:8 10:6 7:2 5:8 3:4 5:4 7:4 10:4 12:16'),
  # sunny highway for sky, lake and ice
  'cruise': dict(bpm=146, key=43, riff=['X...X.mmX...X.mm', 'X...X.mmX.X.X.X.'], prog=[0, 0, 7, 7, 5, 5, 0, 7, 0, 0, 9, 9, 5, 7, 0, 0], beat='rock',
    lead='12:6 11:2 7:8 4:4 7:4 9:8 11:6 9:2 7:8 2:4 7:4 11:8 12:6 14:2 16:8 14:4 12:4 9:8 9:4 12:4 14:4 11:4 12:16'),
  # big and warm for the finale
  'night': dict(bpm=92, key=45, riff=['X.......X...X.mm', 'X.......X.X.X...'], prog=[0, 0, 8, 8, 3, 3, 10, 10, 0, 0, 8, 8, 5, 10, 0, 0], beat='half',
    lead='7:8 12:8 10:4 7:12 8:8 12:8 15:4 12:12 15:8 14:4 10:4 7:16 14:8 12:4 10:4 14:16'),
}
BEATS = {  # kick, snare, hats
  'rock': ('X-----X-X-X-----', '----X-------X---', 'x-x-x-x-x-x-x-x-'), 'groove': ('X--X------XX----', '----X--x----X---', 'x-xxx-xxx-xxx-xx'), 'drive': ('X-X---X-X-X---X-', '----X-------X---', 'x-x-x-x-x-x-x-x-'),
  'stomp': ('X-----X---X--X--', '----X-------X--x', 'x---x---x---x---'), 'half': ('X---------X-----', '--------X-------', 'x---x---x---x---')}
def norm(x, lufsish=-15):
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 10 ** (lufsish / 20); return np.tanh(x * 1.1) / 1.1  # gentle limiter
def song(n):
    s = SONGS[n]; q = 60 / s['bpm'] / 4; L = int(round(16 * 16 * q * SR)); Z = lambda: np.zeros(L); key = s['key']; K, C = BEATS[s['beat']], [kick() for _ in range(2)]; SN = [snare() for _ in range(3)]
    hit = Z(); gl = Z(); gr = Z(); ld = Z(); bs = Z()
    ck = Z(); cg = Z(); cb = Z()
    for b in range(16):
        t0 = b * 16; root = s['prog'][b]; low = key + root - (12 if root > 8 else 0); riff = s['riff'][1 if b % 4 == 3 else 0]; fill = b % 8 == 7
        for i in range(16):
            at = (t0 + i) * q
            if riff[i] in 'Xm':
                j = i + 1
                while j < 16 and riff[j] == '.': j += 1
                d = (j - i) * q
                for buf in (gl, gr): put(buf, chord(low, d if riff[i] == 'X' else min(d, q * 1.1), riff[i] == 'm'), at + R.uniform(0, .006), 1 if riff[i] == 'X' else .95)
            if K[0][i] == 'X': put(hit, C[i % 2], at, .95)
            if K[1][i] in 'Xx' and not (fill and i > 7): put(hit, SN[(b + i) % 3], at, .75 if K[1][i] == 'X' else .22)
            if K[2][i] == 'x' and not (fill and i > 7): put(hit, hat(i % 8 == 6), at, .2 if i % 4 == 0 else .13)
            if fill and i > 7: put(hit, SN[i % 3] if i < 10 else tom((190, 190, 150, 150, 112, 92)[i - 10]), at, .5 + .04 * (i - 8))
            if i % 2 == 0: put(bs, bass(low - 12 if low > 39 else low, q * 1.9), at, 1 if i % 4 == 0 else .8)
            # thinking version: soft kick, sticks, picked clean guitar, walking bass
            if i in (0, 10): put(ck, C[0], at, .5)
            if i in (4, 12): put(ck, stick(), at, .5)
            if i % 4 == 2: put(ck, hat(), at, .07)
            if i % 2 == 0: put(cg, clean(low + 12 + (0, 7, 12, 7, 14, 12, 7, 12)[i // 2], q * 5), at, .5 if i % 4 == 0 else .38)
            if i in (0, 6, 8, 14): put(cb, bass(low - 12 if low > 39 else low, q * (5 if i in (0, 8) else 1.8)), at, .8)
        if b % 8 == 0: put(hit, crash(), t0 * q, .3)
    pos = 128 if n not in ('race', 'stomp') else 0  # the lead waits for the second half, except in the hard songs
    notes = MEL(s['lead']); i = 0
    while i < 256:
        for m, l in notes:
            if i >= 256: break
            if m is not None and (i >= pos or pos == 0 and i >= 64): put(ld, solo(key + 24 + m - (12 if m > 14 and key > 43 else 0), l * q * .97, bend=1 if l >= 6 else 0), i * q)
            i += l
    guitar = amp(gl, 9, 4300) + amp(gr, 6.5, 5000); lead = amp(ld, 7, 5200); echo = np.roll(lead, int(q * 3 * SR)) * .3 + np.roll(lead, int(q * 6 * SR)) * .13
    r = lambda x: x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    act = .92 * r(guitar) + .72 * r(room(hit, .28)) * 1.25 + .62 * r(lp(bs, 700)) + .62 * r(room(lead, .2) + echo) * (np.sqrt(np.mean(np.abs(ld) > 1e-4)) if ld.any() else 0)
    calm = .85 * r(room(cg, .35)) + .5 * r(ck) + .7 * r(lp(cb, 600)); return norm(act, -14), norm(calm, -17)

# ---------- one-shot hits
def engine(d, f0, f1, wob=0):
    """Firing pulses of a lopey V8, through exhaust-pipe resonances."""
    t = T(d); u = t / d; f = f0 + (f1 - f0) * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.4 * (1 + wob * np.sin(2 * np.pi * 9 * t)); ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1; lope = 1 + .45 * np.sin(2 * np.pi * ph / 4) + .25 * np.sin(2 * np.pi * ph / 2)
    x = np.sign(saw + .55) * np.abs(saw) ** .6 * lope + .5 * R.normal(size=len(t)) * (np.exp(-6 * (ph % 1))); x = np.tanh(1.8 * x); y = lp(x, 420) * 1.2 + bp(x, 90, 190) + .5 * bp(x, 500, 1100) + .22 * bp(x, 1800, 3000); return y * np.minimum(1, t * 25) * np.clip((d - t) * 9, 0, 1)
def metal(d, fs, dec): t = T(d); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * dec * (1 + .25 * i)) / (1 + .4 * i) for i, f in enumerate(fs)) + 1.2 * hp(R.normal(size=len(t)), 2000) * np.exp(-t * 60)
def mix(d, *p): b = np.zeros(int(d * SR)); [b.__setitem__(slice(int(a * SR), int(a * SR) + len(x[:len(b) - int(a * SR)])), b[int(a * SR):int(a * SR) + len(x)] + g * x[:len(b) - int(a * SR)]) for x, a, g in p]; return b
def stab(ms, times, d, gain=9):
    b = np.zeros(int(d * SR));
    for m, (a, l) in zip(ms, times): c = chord(m, l); i = int(a * SR); c = c[:len(b) - i]; b[i:i + len(c)] += c
    return amp(b, gain, 4800)
def sweep(d, a, b, dec=0): t = T(d); f = a * (b / a) ** (t / d); return np.stack([t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)])[1]
def air(d, a, b): t = T(d); n = R.normal(size=len(t)); u = t / d; return (bp(n, a, a * 2.2, 1) * (1 - u) + bp(n, b, min(b * 2.2, 18000), 1) * u) * np.sin(np.pi * u ** .7)
def slidechord(m0, m1, d): c = chord(m1, d * 1.3); t = T(d); sh = (m0 - m1) * np.clip(1 - t / (d * .35), 0, 1); return amp(release(np.interp(np.cumsum(2 ** (sh / 12)), np.arange(len(c)), c), 60), 9, 4800)
def hits():
    un = lambda x: x / np.max(np.abs(x)); q = .115
    H = {
      'win': mix(1.9, (un(stab([40, 40, 45, 47, 52], [(0, q), (q, q), (2 * q, 2 * q), (4 * q, 2 * q), (6 * q, 1.1)], 1.9)), 0, .8), (kick(), 0, .7), (kick(), 2 * q, .6), (snare(), 4 * q, .6), (crash(), 6 * q, .4), (kick(), 6 * q, .8)),
      'okay': mix(.75, (un(stab([45, 52], [(0, .1), (.12, .5)], .75)), 0, .75), (snare(), 0, .35), (kick(), .12, .7)),
      'go': mix(1, (un(engine(.8, 46, 150)), 0, .7), (un(stab([40], [(0, .8)], .9)), .05, .55), (kick(), .05, .8)),
      'rev': mix(1.05, (un(engine(.42, 44, 128)), 0, .8), (un(engine(.62, 50, 185, .02)), .36, 1)), 'revs': un(engine(.55, 48, 170)),
      'boost': mix(1.3, (un(air(1.1, 400, 3800)), 0, .6), (un(slidechord(40, 52, 1.1)), .04, .6), (un(engine(.9, 90, 210)), 0, .55)),
      'transform': mix(2.3, *[(un(metal(.3, np.array([310, 742, 1190, 1833]) * (1 + .09 * i), 16)), i * .125, .42) for i in range(9)], *[(un(sweep(.1, 190 + 40 * i, 420 + 60 * i)) * .5, i * .125 + .03, .3) for i in range(9)], (un(engine(1.2, 50, 170)), 0, .35), (un(stab([40, 52], [(0, .95), (0, .95)], 1)), 1.24, .75), (crash(), 1.24, .3), (kick(), 1.24, 1)),
      'smash': mix(.7, (kick(), 0, 1), (un(metal(.5, np.array([210, 533, 871, 1410, 2210]), 9)), 0, .5), (un(lp(R.normal(size=int(.35 * SR)), 2400) * np.exp(-T(.35) * 13)), 0, .8)),
      'crush': mix(.75, (kick(), 0, .9), *[(un(metal(.22, np.array([260, 610, 1130, 1720]) * R.uniform(.8, 1.3), 20)), a, g) for a, g in ((0, .55), (.06, .4), (.13, .45), (.22, .25))], (un(bp(R.normal(size=int(.3 * SR)), 500, 3200) * np.exp(-T(.3) * 10)), 0, .5)),
      'land': mix(.5, (kick(), 0, 1), (un(lp(R.normal(size=int(.25 * SR)), 900) * np.exp(-T(.25) * 16)), 0, .5), (un(metal(.2, np.array([180, 430, 790]), 24)), .02, .22)),
      'jump': mix(.5, (un(air(.45, 500, 2600)), 0, .5), (un(slidechord(45, 52, .42)), 0, .4)),
      'laser': mix(.4, (un(np.tanh(3 * sweep(.24, 2300, 210, 6))), 0, .5), (un(np.tanh(4 * sweep(.3, 900, 90, 8))), 0, .5)),
      'kick': mix(.6, (kick(), 0, 1), (un(lp(R.normal(size=int(.4 * SR)), 800) * np.exp(-T(.4) * 10)), 0, .8)),
      'wrong': mix(.8, (un(slidechord(46, 41, .7)), 0, .55), (un(tom(90)), 0, .5)),
      'tap': mix(.1, (un(metal(.08, np.array([900, 2150]), 60)), 0, .5), (stick(), 0, .4)), 'drop': mix(.25, (un(metal(.2, np.array([420, 1010, 1640]), 26)), 0, .6), (kick()[:4000], 0, .5)),
    }
    return H
def save(x, path, rate): x = np.clip(x, -.98, .98); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '1', '-b:a', rate, '-map_metadata', '-1', path], input=x.astype(np.float32).tobytes(), check=True)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in SONGS:
        if ONLY and n not in ONLY: continue
        a, c = song(n); pad = int(.15 * SR); wrap = lambda x: np.concatenate([x[-pad:], x, x[:pad]])  # the loop points sit inside, clear of mp3 padding
        save(wrap(a), f'{OUT}/{n}.mp3', '64k'); save(wrap(c), f'{OUT}/{n}-calm.mp3', '48k'); print(n, round(len(a) / SR, 4), 's', flush=True)
    if not ONLY or 'hits' in ONLY:
        idx, blob = {}, b''
        for n, x in hits().items(): p = f'{OUT}/_{n}.mp3'; save(.9 * x / np.max(np.abs(x)), p, '64k'); d = open(p, 'rb').read(); os.unlink(p); idx[n] = [len(blob), len(d)]; blob += d
        open(f'{OUT}/hits.mp3', 'wb').write(blob); json.dump({'hits': idx, 'loops': {n: round(16 * 16 * 60 / s['bpm'] / 4, 6) for n, s in SONGS.items()}}, open(f'{OUT}/music.json', 'w')); print('hits', len(blob))
