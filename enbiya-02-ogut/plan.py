"""Enbiyâ 2–3 · "Duydun ama dinledin mi?" — zamanlama -> src/score.json
Akış: Labirent (kanca, öğüt, oyun, dalgınlık, sonuç) → Sınav → Köprü → Âyet (tilavet + meal + vurgu) → Fısıltı → Devam edecek.
Seslendirme (Cem) henüz kaydedilmedi: altyazılar tahmini sürelerle (pending). Tilavet: Mişârî Alafasy (everyayah.com),
Whisper ile doğrulandı: 21/2 tamamı + 21/3'ün ilk iki kelimesi (لَاهِيَةً قُلُوبُهُمْ)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))

ORDER = [('maze', 23.0), ('sinav', 6.8), ('kopru', 3.2), ('ayet', 30.0), ('fisilti', 2.6), ('end', 4.4)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
A = lambda k, x=0.0: round(sc[k][0] + x, 3)

# labirent sahnesi: dünya zamanı (yavaş çekim 14.9–18.0 sn, sonra yetişme)
WARP = [[0, 0], [14.9, 14.9], [18.0, 15.985], [20.0, 19.985], [23.0, 22.985]]


def cap(k, t0, t1, text, **kw):
    return {'t0': A(k, t0), 't1': A(k, t1), 'text': text, 'pending': True, **kw}


caps = [
    cap('maze', 0.0, 2.95, 'Bu labirentten çıkmanın *kesin* bir yolu var. *Sadece bir kez* söyleyeceğim.', step=0.07),
    cap('maze', 3.25, 5.95, 'Sağ elini duvara koy… ve *hiç kaldırma.*'),
    cap('maze', 8.6, 10.8, 'Herkes *duydu…*'),
    cap('maze', 15.0, 17.7, 'Biri… yalnızca *bir an.*'),
    cap('maze', 20.4, 22.85, '*Üçü* çıktı.'),
    cap('kopru', 0.15, 3.05, 'Sonu bilen, yolu *baştan* söyler.'),
]
bubbles = [
    {'w': 'L1', 't0': A('maze', 6.8), 't1': A('maze', 8.7), 'text': 'Bu kadar mı?'},
    {'w': 'L2', 't0': A('maze', 8.3), 't1': A('maze', 10.3), 'text': 'Kestirme varken mi?'},
    {'w': 'L3', 't0': A('maze', 9.9), 't1': A('maze', 11.9), 'text': 'Ben yolu bilirim.'},
    {'w': 'L4', 't0': A('maze', 11.3), 't1': A('maze', 12.7), 'text': 'Ha ha!'},
    {'w': 'L5', 't0': A('maze', 12.1), 't1': A('maze', 13.6), 'text': 'Hah!'},
]

# --- âyet ---
TIL = [  # dosya, kesim [a,b], sahnede başlama
    ('audio/tilavet/Alafasy_128kbps_021002.mp3', 0.0, 12.25, 0.6),
    ('audio/tilavet/Alafasy_128kbps_021003.mp3', 0.0, 3.25, 12.95),
]
W2 = json.load(open(os.path.join(H, 'audio', 'tilavet', 'Alafasy_021002-words.json'), encoding='utf-8'))
W3 = json.load(open(os.path.join(H, 'audio', 'tilavet', 'Alafasy_021003-words.json'), encoding='utf-8'))
# Whisper parçaları -> metindeki kelimeler (baştaki rakam atlanır; "إن"+"لا" = اِلَّا ; "لا"+"هية" = لَاهِيَةً)
w2 = [w for w in W2 if not w[0].strip('.').isdigit()]
starts2 = [w2[0][1], w2[1][1], w2[2][1], w2[3][1], w2[4][1], w2[5][1], w2[6][1], w2[7][1], w2[9][1], w2[10][1], w2[11][1]]
w3 = [w for w in W3 if not w[0].strip('.').isdigit()]
starts3 = [w3[0][1], w3[2][1]]
AR_LINES = ['مَا يَأْت۪يهِمْ مِنْ ذِكْرٍ مِنْ رَبِّهِمْ', 'مُحْدَثٍ اِلَّا اسْتَمَعُوهُ وَهُمْ يَلْعَبُونَۙ', 'لَاهِيَةً قُلُوبُهُمْۜ']
ar_t = [round(TIL[0][3] + s, 3) for s in starts2] + [round(TIL[1][3] + s, 3) for s in starts3]
til_end = TIL[1][3] + TIL[1][2]
MEAL = [["Rab'lerinden", 'kendilerine', 'yeni'], ['bir', 'öğüt', '(bir', 'uyarı)'], ['gelmez', 'ki,', 'onlar', 'mutlaka'],
        ['onu', '*alaya', 'alarak,*'], ['kalpleri', 'de', '*gaflette*'], ['olarak', '*dinlemesinler.*']]
MEAL_T0 = round(til_end + 0.55, 3)
nmw = sum(len(l) for l in MEAL)
meal_t = [round(MEAL_T0 + i * 0.34, 3) for i in range(nmw)]
ayet = {'arLines': AR_LINES, 'arT': ar_t, 'tilEnd': round(til_end, 3), 'meal': MEAL, 'mealT': meal_t,
        'refT': round(meal_t[-1] + 0.6, 3), 'ref': '(Enbiyâ, 2-3)', 'vurguT': round(meal_t[-1] + 1.8, 3)}

vo = [{'file': f, 'a': a, 'b': b, 'at': A('ayet', s), 'kind': 'tilavet'} for f, a, b, s in TIL]

E = lambda k, x, kind, **kw: {'t': A(k, x), 'k': kind, **kw}
sfx = [
    E('maze', 0.0, 'whoosh'), E('maze', 0.1, 'steps', len=1.6), E('maze', 3.05, 'shimmer'), E('maze', 3.4, 'leaf'),
    E('maze', 6.0, 'whoosh'), E('maze', 6.2, 'steps', len=3.0),
    *[E('maze', b['t0'] - sc['maze'][0], 'pop') for b in bubbles],
    E('maze', 14.6, 'whoosh'), E('maze', 16.2, 'snap'), E('maze', 18.0, 'whoosh'),
    E('maze', 19.3, 'ting'), E('maze', 19.85, 'ting'), E('maze', 20.45, 'ting'),
    E('sinav', 0.25, 'pop'), E('sinav', 1.5, 'shimmer'), *[E('sinav', 3.3 + i * 0.5, 'tick') for i in range(4)],
    E('sinav', 5.3, 'bell'),
    E('kopru', 0.1, 'shimmer'),
    E('fisilti', 0.2, 'whisper', len=2.0),
    E('end', 1.85, 'bell'),
]
mus = {'playful': [A('maze', 6.0), A('maze', 14.6)], 'slow': [A('maze', 14.9), A('maze', 18.0)],
       'silence': [A('sinav', 3.2), A('sinav', 5.25)], 'tilavet': [A('ayet', 0.45), A('ayet', til_end + 0.2)]}

S = {'fps': 30, 'duration': DUR, 'scenes': sc, 'warp': WARP, 'captions': caps, 'bubbles': bubbles, 'ayet': ayet,
     'vo': vo, 'sfx': sorted(sfx, key=lambda e: e['t']), 'music': mus}
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for k, v in sc.items(): print(f'  {k:8s} {v[0]:6.2f}–{v[1]:6.2f}')
print('arT', ar_t, 'tilEnd', til_end, 'meal', MEAL_T0, '→', meal_t[-1], 'vurgu', ayet['vurguT'])
