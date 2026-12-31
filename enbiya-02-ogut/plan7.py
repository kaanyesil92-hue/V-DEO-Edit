"""Enbiyâ 2–3 · v7 "Hatırla" zaman planı -> src/v7/score.json (SENARYO-v7.md)
Değişmeyen cümleler eski Cem kaydından (audio/vo). Yeni cümleler: audio/vo7/kes.json + vo_all.mp3 varsa oradan, yoksa hece sayısından tahmin (sessiz taslak)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); r = lambda x: round(x, 3)
ESKI = json.load(open(H + '/audio/vo/kes.json')); y7 = H + '/audio/vo7/kes.json'; YENI = json.load(open(y7)) if os.path.exists(y7) else None
METIN = ['Basit bir kural:', 'Girişteki duvara elini koy ve hiç kaldırmadan ilerle.', 'Çıkabilmek için ne tavsiye edilmişti?', 'Elini hiç kaldırma!',
         'Labirenti tasarlayan, çıkış yolunu bilir.', 'Hayat da bir labirent gibi. Onu yaratan da yolu bilir.', 'Bilmekle kalmaz, bize öğüt verir.',
         'Ama insan oyuna öyle dalar ki, öğüde aldırış etmez.', 'Amacını unutan, hayatı oyun sanır.', 'Uyarıyı da ciddiye almadan dinler.',
         'Bu yüzden hatırla! Yola neden çıkmıştın?', 'Bu yolda sana neler tavsiye edilmişti, bir bak…']
HIZ = 6.5   # hece/sn (tahmin)
hece = lambda s: sum(c in 'aeıioöuüâîû' for c in s.lower())
def tahmin(s):
    k, q = [], .04
    for w in s.split(): k.append(r(q)); q += hece(w) / HIZ + (.16 if w[-1] in '.!?' else .08 if w[-1] in ',:' else 0)
    return {'a': 0, 'b': r(q - .06), 'k': k}
K = {('e', i): x for i, x in enumerate(ESKI)}; K.update({('y', i): (YENI[i] if YENI else tahmin(s)) for i, s in enumerate(METIN)})
d = lambda k: K[k]['b'] - K[k]['a']; vo = []
def ses(k, at):
    if k[0] == 'e' or YENI: vo.append({'file': 'audio/vo/vo_all.mp3' if k[0] == 'e' else 'audio/vo7/vo_all.mp3', 'a': K[k]['a'], 'b': K[k]['b'], 'at': r(at)})
    return [r(at + x) for x in K[k]['k']], at + d(k)
Y = lambda i: ('y', i); caps = []; OKU = 1.5
def cap(text, k, b, t0=None, son=None):   # yazı, son kelime belirdikten en az OKU sn sonra kalkar; yenisi gelince küçülüp yukarı çıkar
    assert len(text.replace('|', '').split()) == len(k), text
    caps.append({'t0': r(k[0] - .15 if t0 is None else t0), 't1': r(max(b + .2, k[-1] + .3 + OKU, son or 0)), 'text': text, 'k': k})
# --- kanca + kural
k0, e = ses(('e', 0), .12); KN = 2.6; k1, e = ses(Y(0), e + .15); k2, b2 = ses(Y(1), e + .2); OG = k2[0] - .22
caps.append({'t0': 0, 't1': r(OG), 'text': 'Bu labirentten çıkmanın *kesin* bir yolu var. |*Basit* bir kural:', 'k': k0 + k1})
cap('*Girişteki* duvara elini koy |ve *hiç kaldırmadan* ilerle.', k2, b2)
# --- telefon (klip 4,5 sn) ; sınav
TL = b2 - .05; SI = TL + 4.2; _, e = ses(('e', 7), SI + .25); kh = [r(x - SI) for x in _]; _, e = ses(Y(2), e + .28); ks = [r(x - SI) for x in _]
sil = e - SI + .1; cev = sil + 1.6; _, e = ses(Y(3), SI + cev + .05); KO = SI + cev + 1.85
# --- kuşbakışı, çıkan üç kişi, kalabalık
k, b = ses(Y(4), KO + .12); cap('Labirenti tasarlayan, |*çıkış yolunu* bilir.', k, b); k, b = ses(Y(5), b + .2); cap('Hayat da bir *labirent* gibi. |Onu yaratan da *yolu* bilir.', k, b)
UC = b + .12; k, b = ses(Y(6), b + .2); cap('Bilmekle kalmaz, |bize *öğüt* verir.', k, b); OY = b + .20; k, b = ses(Y(7), OY + .15); cap('Ama insan |oyuna öyle *dalar* ki, |öğüde *aldırış etmez.*', k, b)
AY = b + .8; caps[-1]['t1'] = r(AY + .05); KAY = .35   # âyet sahnesi v5'tekinin aynısı, KAY sn içeriden başlar (score.json içi zamanlar)
A5 = json.load(open(H + '/src/score.json')); a5 = A5['ayet']; s5 = A5['scenes']['ayet'][0]
for i in (11, 12, 13): ATLA = .25; at = next(v['at'] for v in A5['vo'] if v['a'] == ESKI[i]['a']) - s5; _, b = ses(('e', i), AY + at - KAY - (ATLA if i > 11 else 0))
# --- hatırlatma
KS = b + .75; k, b = ses(Y(8), KS + .12); cap('Amacını unutan, |hayatı *oyun* sanır.', k, b); DA = b + .1; k, b = ses(Y(9), b + .22); cap('Uyarıyı da |*ciddiye almadan* dinler.', k, b)
EL = b + .15; k, b = ses(Y(10), EL + .15); cap('Bu yüzden *hatırla!* |Yola *neden* çıkmıştın?', k, b); k, b = ses(Y(11), b + .2); BZ = b + .05; EN = b + .8; cap('Bu yolda sana neler |*tavsiye edilmişti,* bir bak…', k, b, son=EN + .1)
kd, b = ses(('e', 14), EN + .4); DUR = round((EN + 2.5) * 30) / 30
bal = {'t0': r(OY + 1.0), 't1': r(OY + 2.9), 'yaz': ['Ben yolu', 'bilirim.']}
cek = {'kanca': 0, 'genis': KN, 'ogut': OG, 'telefon': TL, 'sinav': SI, 'kopru': KO, 'uc': UC, 'oyun': OY, 'ayet': AY, 'kosu': KS, 'dalgin': DA, 'el': EL, 'son': EN, 'bitis': DUR}
E_ = lambda t, k, **kw: {'t': r(t), 'k': k, **kw}
sfx = [E_(0, 'whoosh'), E_(KN - .25, 'whoosh'), E_(OG + .1, 'leaf'), E_(TL - .05, 'leaf'), E_(SI + .1, 'pop'), E_(SI + .8, 'shimmer'), *[E_(SI + sil + .05 + i * .4, 'tick') for i in range(4)], E_(SI + cev, 'bell'),
       E_(KO + .1, 'shimmer'), *[E_(UC + .1 + i * .2, 'ting') for i in range(3)], E_(OY - .05, 'whoosh'), E_(bal['t0'], 'pop'), E_(KS, 'whoosh'), E_(EL, 'shimmer'), E_(EN + .7, 'bell')]
S = {'sfx': sorted(sfx, key=lambda e: e['t']), 'music': {'silence': [r(SI + sil - .05), r(SI + cev)]}, 'fps': 30, 'duration': DUR, 'taslak': YENI is None, 'cek': {a: r(b) for a, b in cek.items()}, 'ayetKay': KAY, 'ayetAtla': ATLA, 'captions': caps, 'balon': bal, 'bzz': r(BZ), 'vo': vo,
     'sinav': {'hatirla': kh, 'soru': ks, 'sil': r(sil), 'cevap': r(cev)}, 'end': {'devam': [r(x - EN) for x in kd]}}
json.dump(S, open(H + '/src/v7/score.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
L = list(cek.items()); print('süre', DUR); [print(f'  {a:8s} {x:6.2f}–{y:6.2f}  {y-x:.2f}') for (a, x), (_, y) in zip(L, L[1:])]
print('yeni cümle karakter:', sum(map(len, METIN)))
