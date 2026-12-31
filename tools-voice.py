"""Renders src/lines.js into mp3 clips; tools-pack.mjs then packs them for the game.
Usage: node -e "import('./src/lines.js').then(m=>console.log(JSON.stringify(m.LINES)))" > lines.json
       python3 tools-voice.py lines.json TTS_DIR ASR_DIR OUT_DIR PART PARTS [key,key]      (at most 3 PARTS side by side: memory)
       node tools-pack.mjs OUT_DIR        and to check every clip afterwards: python3 tools_asr.py
Voice: Supertonic 3 (MIT). Each sentence is spoken many times, in several spellings; the take wins whose words are understood best
AND whose typical mispronunciations (Trys → Tris, būgną → bugna) fit worst, at the speaker's usual pitch and an easy pace.
Stress: STRESS=stress.json (python3 tools_stress.py lines.json stress.json) gives the dictionary's stressed letter of every word. It is written as an
accent into the text for the voice, and ALIGN=folder of the CTC model lets every take be measured: the stressed syllable has to be the long one."""
import sys, json, subprocess, os, re, itertools, numpy as np, sherpa_onnx, parselmouth
from tools_asr import Asr, alts, plain
from tools_stress import accent, SYL
from tools_align import Align, stress
lines = json.load(open(sys.argv[1])); M = sys.argv[2] + '/'; OUT = sys.argv[4]; part, parts = int(sys.argv[5]), int(sys.argv[6])
# sid = voice, ps = pitch shift, go = tempo, hz = the voice's usual pitch before the shift
CH = {'j': dict(sid=1, ps=1.06, hz=194), 'b': dict(sid=8, ps=1.16, hz=123), 'g': dict(sid=6, ps=.92, hz=86), 'a': dict(sid=3, ps=1.27, go=1.05, hz=192)}
# spellings that may make the voice hold a long vowel or say a sound properly; tried next to the normal spelling
SAY = {'komandą': ['komandąą', 'komañdą'], 'Ledo': ['Lèdo', 'Leedo'], 'slėnis': ['slėėnis', 'slėnìs'], 'mėnulis': ['mėėnulis', 'mėnuulis'], 'Ištroškusi': ['Ištròškusi', 'Ištrooškusi'], 'sūpuoklių': ['sūūpuoklių', 'sūpuokliūū'], 'daržovė': ['daržòvė', 'daržovėė'], 'Pakelk': ['Pakèlk', 'Pakeelk'], 'Mieguistas': ['Miegùistas', 'Mieguuistas', 'Mieguįstas'], 'švyturys': ['švyyturys', 'švyturyys', 'švyyturyys'], 'mugė': ['mugėė', 'mùgė', 'muggė'], 'Mugėje': ['Mùgėje', 'Muggėje', 'Mugėėje'], 'sūrio': ['sūūrio', 'suurio'], 'Agurkėlis': ['Agurkėėlis', 'Agurkélis'], 'moliūgų': ['moliūūgų', 'moliūgūų'], 'pjūklą': ['pjūūklą', 'pjūkląą', 'pjúūklą', 'pjūūkląą'], 'atsuktuvą': ['atsuktuvąą', 'atsuktùvą', 'atsuuktuvąą'], 'pūkas': ['pūūkas'], 'laidynę': ['laidyynę', 'laidynęę', 'laidỹnę'], 'kablį': ['kablyy'], 'Trys': ['Tryys'], 'trys': ['tryys'], 'Pirmyn': ['Pirmyyn', 'Pirmỹn'], 'Slysk': ['Slyysk'], 'Dešinėn': ['Dešinėėn', 'Dešinė̃n', 'Dešinėėėn'], 'dešinėn': ['dešinėėn'], 'Aukštyn': ['Aukštyyn'], 'Mėlyna': ['Mėėlyna', 'Mėlyyna'], 'Penki': ['Penkii', 'Penkì'], 'Šeši': ['Šešii', 'Šešì'], 'Septyni': ['Septyyni'], 'Du': ['Dù', 'Duu'],
  'Juhū': ['Juhūū', 'Jūhūū'], 'Žybsnis': ['Žyybsnis', 'Žỹbsnis'], 'Žybsniui': ['Žyybsniui'], 'Laužytojas': ['Láužytojas'], 'Laužytojau': ['Láužytojau'], 'saulėgrąža': ['saulėėgrąža', 'saulėgrąąža', 'saulegrąža'], 'Saulėgrąža': ['Saulėėgrąža', 'Saulėgrąąža', 'Saulegrąža'], 'gniūžtė': ['gniūūžtė'], 'gniūžtės': ['gniūūžtės'], 'Spragėsių': ['Spragėsiūū', 'Spragėėsių'], 'Lelijų': ['Lelijūū'],
  'ženklelį': ['ženklelyy', 'ženklelįį'], 'būgną': ['būūgną', 'būgnąą', 'būūgnąą'], 'kibirą': ['kibirąą'], 'skaičių': ['skaičiūū'], 'Puiku': ['Puikù', 'Puikuu'], 'moliūgas': ['moliūūgas'], 'jūrų': ['jūūrūū'], 'pjūklas': ['pjūūklas'], 'gurkšnelį': ['gurkšnelyy'], 'Trūksta': ['Trūūksta'], 'ritmą': ['ritmąą'], 'tobulo': ['tòbulo'], 'kėliklį': ['kėėliklį', 'kėliklyy'], 'Mugė': ['Mugėė'], 'neskęsta': ['neskęęsta'], 'atsivėrė': ['atsivėėrė'], 'Kairėn': ['Kairėėn', 'Kairė̃n', 'Kairėėėn'], 'Spirk': ['Spiirk', 'Spìrk'], 'plunksnelė': ['plunksnelėė']}
# a word shouted alone loses its long vowels, the same word in running speech does not: it is said at the end of a sentence and cut out
LEADS = {True: ('Jų yra ', 'Čia yra ', 'Iš viso yra '), False: ('Dabar ', 'O dabar ', 'Ir dabar ')}; NOLEAD = ('Juhū', 'Oi', 'Opa', 'Hi', 'Ha', 'Ei', 'Burr', 'Labas', 'Valio', 'Hmm', 'Ojojoj'); NUMBERS = 'Vienas Du Trys Keturi Penki Šeši Septyni Šimtas Dešimt Dvidešimt Trisdešimt Keturiasdešimt Penkiasdešimt Šešiasdešimt Septyniasdešimt Aštuoniasdešimt Devyniasdešimt'.split()
REF = 'Kur šiandien keliausime?'  # short clips are judged right after this clean sentence: alone they are too short for a fair hearing
T = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=M+'duration_predictor.int8.onnx', text_encoder=M+'text_encoder.int8.onnx', vector_estimator=M+'vector_estimator.int8.onnx', vocoder=M+'vocoder.int8.onnx', tts_json=M+'tts.json', unicode_indexer=M+'unicode_indexer.bin', voice_style=M+'voice.bin'), num_threads=1)))
R = Asr(sys.argv[3])
def rms(x, n): return np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, max(1, len(x) - n), n)])
def trim(x, sr, a=.03, b=.1): nz = np.where(np.abs(x) > max(.008, .02 * np.abs(x).max()))[0]; return x[max(0, nz[0] - int(a * sr)):nz[-1] + int(b * sr)] if len(nz) else x
def quiet(x, sr, least):  # silent stretches (a breath counts as silence), in samples
    n = sr // 100; e = np.convolve(rms(x, n), np.ones(3) / 3, 'same'); q = e < .055 * e.max(); o = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= least: o.append((i * n, j * n))
        i = max(j, i + 1)
    return o
def gen(text, sid, steps, speed):
    g = sherpa_onnx.GenerationConfig(); g.sid = sid; g.num_steps = steps; g.speed = speed; g.extra = {'lang': 'lt'}; r = T.generate(text, g); sr = r.sample_rate; return trim(np.array(r.samples, dtype=np.float32), sr), sr
rs = lambda x, sr: np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
def squeeze(x, sr, most=.42):  # no long holes inside a sentence, no breath before and after it
    q = quiet(x, sr, 5); a = q[0][1] if q and q[0][0] == 0 else 0; b = q[-1][0] if q and q[-1][1] >= len(x) - sr // 50 else len(x); x = x[max(0, a - int(.05 * sr)):b + int(.16 * sr)].copy(); k = int(.03 * sr); x[-k:] *= np.linspace(1, 0, k)
    for a, b in reversed(quiet(x, sr, int(most * 100))):
        if a > 0 and b < len(x) - .1 * sr: x = np.concatenate([x[:a + int(most / 2 * sr)], x[b - int(most / 2 * sr):]])
    return x
def tune(x, sr):
    v = parselmouth.Sound(x.astype(float), sr).to_pitch(time_step=.01).selected_array['frequency']; v = v[v > 0]
    return (float(np.median(v)), float(np.std(np.clip(12 * np.log2(v / np.median(v)), -9, 9)))) if len(v) > 4 else (0, 0)
STRESS = json.load(open(os.environ['STRESS'])); AL = Align(os.environ['ALIGN'])
FIRST = {'metrai': 'mę́trai', 'metras': 'mę́tras', 'metrų': 'mę́trų'}  # written normally it says "mietrai"
def spellings(s, want):  # (text for the voice, 1 = every long word carries its accent)
    ws = list(re.finditer(r'[A-Za-zĄ-Žą-ž]+', s)); o = []
    def put(least, sign, say=-1):
        t = s
        for m, (w, i) in reversed(list(zip(ws, want))):
            z = FIRST[w.lower()] if w.lower() in FIRST else SAY[w][min(say, len(SAY[w]) - 1)] if say >= 0 and w in SAY else accent(w, i, sign) if i is not None and SYL(w) >= least else w; t = t[:m.start()] + z + t[m.end():]
        if t not in [q for q, _ in o]: o.append((t, 1 if least == 2 else .6 if least == 3 else 0))
    put(2, '\u0301'); put(2, '\u0300'); [put(2, '\u0301', n) for n in range(min(2, max((len(SAY[w]) for w, _ in want if w in SAY), default=0)))]; put(3, '\u0301'); put(9, '')
    return o
refs = {}
def ctx(y, sr, s, c):  # how well is s understood after a clean sentence, and does a clip with a leftover or a lost first sound fit better?
    if c['sid'] not in refs: refs[c['sid']] = rs(max((gen(REF, c['sid'], 12, 1)[0] for _ in range(3)), key=lambda x: R.judge(rs(x, sr), REF)[0]), sr)
    t = plain(s); w = t[0].lower() + t[1:]; kv = R.encode(np.concatenate([refs[c['sid']], np.zeros(4000, np.float32), rs(y, sr)]), 3); a = R.score(kv, f'{REF} {t}')
    b = max((R.score(kv, f'{REF} {z}') - a, n) for z, n in [(q[2], f'{q[0]}>{q[1]}') for q in alts(t)] + [('Bar' + w, 'Bar+'), ('Ar ' + w, 'Ar+'), ('A ' + w, 'A+'), (w[1].upper() + w[2:], 'first sound lost')]); return a, b[0], b[1]
def split(x, sr, s, c):  # where does the wanted word begin? try the quietest moments, then a little around the best one
    n = sr // 200; e = np.convolve(rms(x, n), np.ones(3) / 3, 'same'); lo, hi = int(.2 * len(e)), len(e) - int(.2 * 200); I = sorted((i for i in range(lo, hi) if e[i] == e[max(0, i - 6):i + 7].min()), key=lambda i: e[i])[:6]; seen = {}
    def at(i):
        if i in seen or i < lo or i > hi: return
        y = trim(x[i * n:].copy(), sr, .01); k = int(.006 * sr); y[:k] *= np.linspace(0, 1, k); seen[i] = (*ctx(y, sr, s, c), y)
    good = lambda q: q[0] - .8 * max(0, q[1] + 3)
    for i in I: at(i)
    for step in (8, 4):
        if not seen: return None
        i = max(seen, key=lambda i: good(seen[i]))
        if good(seen[i]) > -1.2: break
        at(i - step); at(i + step)
    return max(seen.values(), key=good) if seen else None
def speak(s, c, want, most=10):  # many takes, a quick look at each, a thorough look at the best three
    words = len(re.findall(r'\w+', s)); vow = len(re.findall(r'ie|uo|ai|au|ei|ui|[aąeęėiįyouųū]', s.lower())); all = []; excl = s.endswith('!'); leads = LEADS[s.strip('!.?') in NUMBERS] if words == 1 and s.strip('!.?') not in NOLEAD else ('',); t = plain(s)
    for (st, v), lead, (sp, mk) in list(itertools.product(((12, 1), (16, .94), (10, .97), (14, .88)), leads, spellings(s, want)))[:most + 4 * bool(leads[0])]:
        if len(all) >= 4 and max(q[0] for q in all) > -.75: break  # good enough
        x, sr = gen(lead + (sp[0].lower() + sp[1:] if lead else sp), c['sid'], st, v); b = w = kv = None
        if lead:
            if R.score(R.encode(rs(x, sr)), plain(lead + s[0].lower() + s[1:])) / 3 < -3: continue
            q = split(x, sr, s, c)
            if not q: continue
            a, b, w, x = q
        else: a = None
        if len(x) < (.1 + .1 * vow) * sr: continue
        hz, live = tune(x, sr); off = abs(12 * np.log2(hz / c['hz'])) if hz else 6; rate = vow / (len(x) / sr)
        al, fit = AL.run(rs(x, sr), s); a = 3 * fit if a is None else a  # first look: the fast aligner tells how well the text fits
        q = stress(x, sr, al, [i for _, i in want]); g = [np.log(max(.15, min(1.6, p))) for _, p in q]
        # right stress, near the speaker's pitch, not rushed, not flat when it should be excited
        val = (.9 * float(np.mean(g)) + .5 * min(g) if g else 0) - .5 * (1 - mk) * bool(g) - .25 * max(0, off - 2.2) - .5 * max(0, rate - 6.3) - (.15 * max(0, 3 - live) if excl else 0); all.append([val + max(a, -12), val, x, sr, a, b, w, sp, round(hz), round(live, 1), [w for w, p in q if p < .7], kv])
    best = None
    for q, val, x, sr, a, b, w, sp, hz, live, bad, kv in sorted(all, key=lambda q: -q[0])[:3]:  # understood well, no wrong spelling close by
        if b is None and words <= 3: a, b, w = ctx(x, sr, s, c); a /= max(1, words - 1)
        elif b is None: kv = R.encode(rs(x, sr)); a = R.score(kv, t) / words; b, w = max(((R.score(kv, z) - a * words, f'{y}>{q}') for y, q, z in alts(t)), default=(-9, ''))
        val += max(a, -12) - .45 * max(0, b + 3)
        if best is None or val > best[0]: best = (val, x, sr, round(a, 1), round(b, 1), w, sp, hz, live, bad)
    return best
def chunks(S):  # very short sentences come out better together with their neighbour
    o = []; n = lambda s: len(re.findall(r'\w+', s))
    for s in S:
        if o and (n(o[-1]) < 3 or n(s) < 3): o[-1] += ' ' + s
        else: o.append(s)
    return o
def mix(key, who):  # sentences together, the speaker's pitch, and the same loudness for everyone
    z = np.load(f'{OUT}/{key}.npz'); sr = int(z['sr']); got = [z[q] for q in z.files if q != 'sr']; c = CH[who]; gap = np.zeros(int(.2 * sr), np.float32); lv = [np.sqrt(np.mean(g ** 2)) for g in got]; y = np.concatenate([z for i, g in enumerate(got) for z in ([gap] if i else []) + [squeeze(g, sr) * min(2, lv[0] / lv[i])]]); ps = c['ps']
    f = f'asetrate={int(sr*ps)},aresample=44100,atempo={c.get("go", 1)/ps:.4f},highpass=f=80,' + ('tremolo=f=38:d=.1,' if who == 'g' else ''); raw = ['ffmpeg', '-y', '-loglevel', 'info', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-']
    # even loudness: measure, then one fixed gain with a soft ceiling
    m = subprocess.run([*raw, '-af', f + 'apad=pad_dur=0.5,ebur128', '-f', 'null', '-'], input=y.tobytes(), capture_output=True).stderr.decode(); lu = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); g = max(-12, min(20, -16.5 - lu)) if lu > -60 else 6
    subprocess.run([*raw[:3], 'error', *raw[4:], '-af', f + f'volume={g:.2f}dB,alimiter=limit=.84:level=0,aresample=32000', '-ac', '1', '-b:a', '56k', f'{OUT}/{key}.mp3'], input=y.tobytes(), check=True)
os.makedirs(OUT, exist_ok=True); keys = [k for i, k in enumerate(sys.argv[7].split(',') if len(sys.argv) > 7 else lines) if i % parts == part]
for key in keys:
    who, text = lines[key]; c = CH[who]
    if os.path.exists(f'{OUT}/{key}.npz'): mix(key, who); continue  # already spoken: only the effects are made again (delete the .npz for new takes)
    txt = re.sub('[„“]', '', text).replace(' –', ','); S = chunks([z.strip() for z in re.findall(r'[^.!?]+[.!?]*', txt) if z.strip()]); n = 0; got = []
    for s in S: m = len(re.findall(r'[A-Za-zĄ-Žą-ž]+', s)); got.append(speak(s, c, STRESS[key][n:n + m])); n += m
    sr = got[0][2]
    np.savez(f'{OUT}/{key}.npz', sr=sr, **{f's{i}': g[1] for i, g in enumerate(got)})  # untouched takes, for trying other effects
    mix(key, who)
    print(json.dumps([key, round(min(q[0] for q in got), 2), [[q[3], q[4], q[5], q[6], q[7], q[8], q[9]] for q in got], round(sum(len(g[1]) for g in got) / sr, 2)], ensure_ascii=False), flush=True)
