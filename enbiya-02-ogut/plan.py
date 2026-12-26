"""Enbiyâ 2–3 · "Duydun ama dinledin mi?" v5 — Cem'in kaydına göre zamanlama -> src/score.json
Akış: Labirent (kanca, öğüt, oyun, dalgınlık, sonuç) → Sınav → Köprü → Âyet (Diyanet meali + vurgu) → Fısıltı → Devam edecek.
ANIM: film saniyesi -> labirent sahnesinin iç saati; WARP: film saniyesi -> gezginlerin dünya saati."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
KES = json.load(open(os.path.join(H, 'audio', 'vo', 'kes.json')))
d = lambda i: KES[i]['b'] - KES[i]['a']
r = lambda x: round(x, 3)

# --- labirent: kanca bitişi, öğüt bitişi, oyun bitişi, yavaş çekim bitişi, sahne sonu
v0 = .12; v1 = v0 + d(0) + .22; HK = v1 + d(1) + 1.15
v2 = HK + .30; v3 = v2 + d(2) + .12; OG = v3 + d(3) + 1.80
OY = OG + 6.7; YV = OY + 5.5; SN = OG + 15.65; US = OG + 13.3   # v5: telefon sahnesi OY–YV; US: "Üçü çıktı" (söz sabit)
ANIM = [[0, 0], [HK, 2.95], [OG, 6.0], [OY, 14.2], [OY + .7, 14.9], [YV, 18.0], [SN, 23.0]]
WARP = [[0, 0], [HK, 5.5], [OG, 6.0], [OY, 14.2], [OY + .7, 14.9], [YV, 15.985], [YV + 1.7, 19.985], [SN, 22.985]]
ORDER = [('maze', SN), ('sinav', 7.6), ('kopru', 3.95), ('ayet', 17.45), ('fisilti', 2.0), ('end', 2.9)]
sc = {}; t = 0.0
for k, u in ORDER: sc[k] = [r(t), r(t + u)]; t += u
DUR = r(round(t * 30) / 30)
A = lambda k, x=0.0: r(sc[k][0] + x)
F = lambda i, a: [r(a + x) for x in KES[i]['k']]   # kelimelerin film saniyesi
vo = []
def ses(i, at): vo.append({'file': 'audio/vo/vo_all.mp3', 'a': KES[i]['a'], 'b': KES[i]['b'], 'at': r(at)}); return F(i, at)

v4 = OG + 2.35; v5 = OG + 8.15; v6 = US
caps = [
    {'t0': 0, 't1': r(HK), 'text': 'Bu labirentten çıkmanın *kesin* bir yolu var. |*Sadece bir kez* söyleyeceğim.', 'k': ses(0, v0) + ses(1, v1)},
    {'t0': r(HK), 't1': r(OG), 'text': '*Girişteki* duvara elini koy… ve *hiç kaldırma.*', 'k': ses(2, v2) + ses(3, v3)},
    {'t0': r(v4), 't1': r(v4 + 2.5), 'text': 'Herkes *duydu…*', 'k': ses(4, v4)},
    {'t0': r(v5), 't1': r(OY + 4.5), 'text': 'Biri… yalnızca *bir an.*', 'k': ses(5, v5)},
    {'t0': r(v6), 't1': r(SN - .05), 'text': '*Üçü* çıktı.', 'k': ses(6, v6)},
]
# --- sınav
q0, q1 = .30, 2.0; sil = q1 + d(8) + .10; cev = sil + 2.0
sinav = {'hatirla': F(7, q0), 'soru': F(8, q1), 'sil': r(sil), 'cevap': r(cev)}
ses(7, A('sinav', q0)); ses(8, A('sinav', q1)); ses(9, A('sinav', cev + .05))
# --- köprü
caps.append({'t0': A('kopru'), 't1': A('kopru', 3.85), 'text': 'Sonu bilen, yolu *baştan* söyler.', 'k': ses(10, A('kopru', .30))})
# --- baloncuklar: hiçbiri diğerinin süresine binmez
G = [('L1', .5, 2.0, 'Bu kadar mı?'), ('L2', 2.1, 3.65, 'Kestirme varken mi?'), ('L3', 3.75, 5.25, 'Ben yolu bilirim.'), ('L4', 5.35, 6.6, 'Ha ha!'), ('L5', 5.75, 6.6, 'Hah!')]
bubbles = [{'w': w, 't0': r(OG + a), 't1': r(OG + b), 'text': x} for w, a, b, x in G]

# --- âyet (Diyanet meali birebir; Arapça yok: ne yazı ne tilavet) ---
MEAL = [["Rab'lerinden", 'kendilerine', 'yeni'], ['bir', 'öğüt', '(bir', 'uyarı)'], ['gelmez', 'ki,', 'onlar', 'mutlaka'],
        ['onu', '*alaya', 'alarak,*'], ['kalpleri', 'de', '*gaflette*'], ['olarak', '*dinlemesinler.*']]
m0 = .75; mb = m0 + d(11); V = mb + 1.75; w1 = V + .45; w2 = w1 + d(12) + .30
assert len(KES[11]['k']) == sum(map(len, MEAL))
ses(11, A('ayet', m0)); ses(12, A('ayet', w1)); ses(13, A('ayet', w2)); kal = sc['ayet'][1] - A('ayet', w2 + d(13)) - .4
ayet = {'meal': MEAL, 'mealT': F(11, m0), 'refT': r(mb - .5), 'ref': '(Enbiyâ, 2-3)', 'vurguT': r(V), 'v1': F(12, w1), 'v2': F(13, w2), 'son': r(sc['ayet'][1] - sc['ayet'][0])}
end = {'devam': F(14, .45)}; ses(14, A('end', .45))

I = lambda x: next(r(a + (x - p) * (b - a) / (q - p)) for (a, p), (b, q) in zip(ANIM, ANIM[1:]) if x <= q)   # iç saat -> film
E = lambda t, kind, **kw: {'t': r(t), 'k': kind, **kw}
sfx = [E(0, 'whoosh'), E(.1, 'steps', len=HK - .3), E(HK + .05, 'leaf'), E(v2 + .1, 'shimmer'), E(OG, 'whoosh'), E(OG + .2, 'steps', len=3.0),
       *[E(b['t0'], 'pop') for b in bubbles], E(OY - .05, 'whoosh'), E(YV, 'whoosh'), *[E(US + x, 'ting') for x in (-.6, -.4, -.2)],
       E(A('sinav', .1), 'pop'), E(A('sinav', 1.1), 'shimmer'), *[E(A('sinav', sil + .05 + i * .5), 'tick') for i in range(4)], E(A('sinav', cev), 'bell'),
       E(A('kopru', .1), 'shimmer'), E(A('fisilti', .15), 'whisper', len=1.75), E(A('end', .9), 'bell')]
mus = {'playful': [r(OG), r(OY + .1)], 'slow': [r(OY + 1.5), r(YV)], 'silence': [A('sinav', sil - .05), A('sinav', cev)]}
# --- telefon (film saniyesi): titreşim, zil, susma (telefon göze gelince), iniş; bag: âyetten sonraki tek titreşim
tel = {'bzz': [r(OY + .2), r(OY + .85)], 'zil': r(OY + 1.45), 'sus': r(OY + 2.85), 'in': r(OY + 4.4), 'bag': 53.4}
S = {'fps': 30, 'duration': DUR, 'scenes': sc, 'anim': [[r(a), b] for a, b in ANIM], 'warp': [[r(a), b] for a, b in WARP], 'captions': caps, 'bubbles': bubbles, 'sinav': sinav, 'ayet': ayet,
     'end': end, 'vo': vo, 'telefon': tel, 'sfx': sorted(sfx, key=lambda e: e['t']), 'music': mus}
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('süre', DUR); [print(f'  {k:8s} {v[0]:6.2f}–{v[1]:6.2f}') for k, v in sc.items()]
for c in caps: print(f"  {c['text'][:30]:30s} tamam {c['k'][-1] + .3:6.2f} kalış {c['t1'] - .25 - c['k'][-1] - .3:.2f}")
print('meal kalış', r(V - ayet['mealT'][-1] - .3), 'vurgu kalış', r(kal), 'cevap kalış', r(7.6 - .35 - cev - .45))
