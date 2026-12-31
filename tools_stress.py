"""Puts the correct Lithuanian stress on every word, so the voice does not have to guess.
Source: phonology_engine (BSD, Lithuanian stress engine):  pip install phonology_engine
  from tools_stress import marked;  marked('Suskaičiuok pagalves.') → 'Suskaičiúok pagálves.'
As a program:  python3 tools_stress.py lines.json stress.json  → also writes the stressed letter of every word, for tools-voice.py;  lists the words with several possible stresses that are not decided in FIX, and the unknown ones"""
import json, re, sys, unicodedata
V = 'aąeęėiįyouųū'
# Words whose stress depends on the meaning, as used in the game. (sentence pattern, word, stressed letter counted from 0)
FIX = [('', 'pagalvių', 1), ('', 'pagalves', 1), ('', 'ilga', 3), ('Ilga eilė', 'ilga', 1),  # chosen by the family, goes above the dictionary (pagálvių)
       ('', 'visas', 3), ('Visas šimtas', 'visas', 1), ('', 'trikampiai', 2), ('', 'trikampis', 2), ('', 'viską', 1), ('', 'gėlė', 3), ('Per aukštas', 'aukštas', 0), ('', 'trumpa', 5), ('Per lengva', 'lengva', 2), ('spalva pirma', 'pirma', 4),
       ('žinai kryptis', 'kryptis', 5), ('Kuria kryptimi', 'kuria', 4), ('', 'auksinė', 4), ('', 'auksinę', 4), ('', 'šiurkštaus', 8), ('', 'nupiešta', 1), ('akys labai', 'pastabios', 4), ('Pelytės sočios', 'sočios', 1), ('Pelytės alkanos', 'alkanos', 0),
       ('', 'kairėn', 4), ('', 'dešinėn', 5), ('', 'iki', 2), ('', 'nata', 3), ('', 'skenuoju', 4), ('', 'spragėsiai', 5), ('', 'spragėsių', 5), ('', 'nedariedėjo', 8), ('', 'kilimas', 1), ('', 'žybsnis', 1), ('', 'žybsniui', 1), ('', 'laužytojas', 1), ('', 'laužytojau', 1),
       ('', 'šaunu', 4), ('Tu tikrai gali', 'gali', 3), ('Tu puikiai girdi', 'girdi', 4), ('(trys|dvi) klaidos', 'klaidos', 3), ('', 'ištepiau', 7), ('Tu pastebi', 'pastebi', 6), ('', 'šita', 3)]  # the last ones are missing in the engine; spragėsiai as the family says it
SYL = lambda w: len(re.findall(r'ie|uo|ai|au|ei|ui|i(?=[aąeęouųū])[aąeęouųū]+|[' + V + ']', w.lower()))
ONE = lambda w: SYL(w) < 2
_e = None
def look(text):  # [(start, end, word, chosen letter, all possible letters)]
    global _e
    if _e is None:
        from phonology_engine import PhonologyEngine; _e = PhonologyEngine()
    o = []
    for m in re.finditer(r'[A-Za-zĄ-Žą-ž]+', text): o.append([m.start(), m.end(), m.group(), None, set()])
    for s in re.finditer(r'[^.!?,;:–„“…]+', text):  # phrase by phrase: the neighbours help to choose
        ws = [w for ph, *_ in _e.process(s.group()) if isinstance(ph, list) for w in ph if isinstance(w, dict)]; mine = [q for q in o if s.start() <= q[0] < s.end()]
        if len(ws) != len(mine): continue
        for q, w in zip(mine, ws):
            z = w['stress_options']; q[4] = {x[0] for x in z['options']}
            if z['options']: q[3] = z['options'][max(0, z['selected_index'])][0]
    for q in o:
        for pat, w, i in FIX:
            if q[2].lower() == w and re.search(pat, text, re.I): q[3] = i; q[4] = {i}
    return o
def accent(w, i, sign='\u0301'):  # one word with an accent on its stressed vowel
    while i > 0 and w[i].lower() not in V: i -= 1  # ver̃ti: the stressed r belongs to the vowel before it
    if w[i].lower() in 'iu' and i and w[i - 1:i + 1].lower() in ('ai', 'au', 'ei', 'ui'): i -= 1
    return w[:i] + unicodedata.normalize('NFC', w[i] + sign) + w[i + 1:]
def marked(text, words=None, least=2, sign='\u0301'):  # an accent on the stressed vowel; words = only these; least = only words with so many syllables
    for a, b, w, i, _ in reversed(look(text)):
        if i is None or SYL(w) < least or (words and w.lower() not in words): continue
        text = text[:a] + accent(w, i, sign) + text[b:]
    return text
if __name__ == '__main__':
    if len(sys.argv) > 2: json.dump({k: [[q[2], q[3]] for q in look(l[1])] for k, l in json.load(open(sys.argv[1])).items()}, open(sys.argv[2], 'w'), ensure_ascii=False)
    for k, l in json.load(open(sys.argv[1])).items():
        for a, b, w, i, al in look(l[1]):
            if len(al) > 1: print('several', k, w, sorted(al), 'chosen', i, '|', l[1])
            elif i is None and not ONE(w): print('unknown', k, w, '|', l[1])
