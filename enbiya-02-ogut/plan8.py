"""Enbiyâ 2–3 · v8 "Elin hâlâ o duvarda mı?" zaman planı -> src/v8/score.json (SENARYO-v8.md)
Değişmeyen cümleler eski Cem kaydından (audio/vo). Yeni cümleler: audio/vo8/kes.json + vo_all.mp3 varsa oradan, yoksa hece sayısından tahmin (sessiz taslak)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); r = lambda x: round(x, 3)
ESKI = json.load(open(H + '/audio/vo/kes.json')); y8 = H + '/audio/vo8/kes.json'; YENI = json.load(open(y8)) if os.path.exists(y8) else None
METIN = ['Basit bir kural:', 'Girişteki duvara elini koy ve hiç kaldırmadan ilerle.', 'Kimse bile bile kaybolmaz.', 'Bir an dalar… elini çeker.', 'İçeriden çıkış görünmez.',
         'Çıkışı, labirenti tasarlayan bilir.', 'Hayat da bir labirent gibidir.', 'Onu yaratan, yolu bilir.', "Elini koyacağın duvar… O'nun öğüdü.", 'Ama insan oyuna dalar.', 'Öğüdü duyar… ve geçip gider.',
         'Dinliyorlar… ama alay ederek, kalpleri başka yerde.', 'Amacını unutan, hayatı oyun sanır.', 'Bu yüzden hatırla. Yola neden çıkmıştın?', 'Sana neler tavsiye edilmişti?', 'Peki elin… hâlâ o duvarda mı?']
HIZ = 6.6   # hece/sn (tahmin)
hece = lambda s: sum(c in 'aeıioöuüâîû' for c in s.lower())
def tahmin(s):
    k, q = [], .04
    for w in s.split(): k.append(r(q)); q += hece(w) / HIZ + (.34 if w[-1] == '…' else .2 if w[-1] in '.!?' else .08 if w[-1] in ',:' else 0)
    return {'a': 0, 'b': r(q - .06), 'k': k}
K = {('e', i): x for i, x in enumerate(ESKI)}; K.update({('y', i): (YENI[i] if YENI else tahmin(s)) for i, s in enumerate(METIN)})
d = lambda k: K[k]['b'] - K[k]['a']; vo = []
def ses(k, at):
    if k[0] == 'e' or YENI: vo.append({'file': 'audio/vo/vo_all.mp3' if k[0] == 'e' else 'audio/vo8/vo_all.mp3', 'a': K[k]['a'], 'b': K[k]['b'], 'at': r(at)})
    return [r(at + x) for x in K[k]['k']], at + d(k)
Y = lambda i: ('y', i); caps = []; OKU = 1.5
def cap(text, k, b, t0=None, son=None):   # yazı, son kelime belirdikten en az OKU sn sonra kalkar; yenisi gelince küçülüp yukarı çıkar
    assert len(text.replace('|', '').split()) == len(k), text
    caps.append({'t0': r(k[0] - .15 if t0 is None else t0), 't1': r(max(b + .2, k[-1] + .3 + OKU, son or 0)), 'text': text, 'k': k})
# --- kanca + kural
k0, e = ses(('e', 0), .12); KN = 2.6; k1, e = ses(Y(0), e + .15); k2, b2 = ses(Y(1), e + .2); OG = k2[0] - .22
cap('Bu labirentten çıkmanın |*kesin* bir yolu var.', k0, 0, t0=0)
cap('*Basit* bir kural: |*Girişteki* duvara elini koy |ve *hiç kaldırmadan* ilerle.', k1 + k2, b2)
# --- telefon (klip 4,5 sn), kaybolan adam, elin düştüğü an
TL = b2 - .05; DA = TL + 3.63; k, b = ses(Y(2), DA - .35); cap('Kimse bile bile |kaybolmaz.', k, b); k, b = ses(Y(3), b + .2); cap('*Bir an* dalar… |elini çeker.', k, b)
KD = k[3] - .12; k, b = ses(Y(4), b + .25); cap('İçeriden |çıkış *görünmez.*', k, b)
# --- kuşbakışı: altın yol, sonra duvar
KO = b + .1; k, b = ses(Y(5), KO + .15); cap('*Çıkışı,* labirenti |tasarlayan bilir.', k, b); k, b = ses(Y(6), b + .4); HY = k[0]; cap('*Hayat* da bir |labirent gibidir.', k, b); caps[-1]['size'] = 78
k, b = ses(Y(7), b + .5); cap('Onu yaratan, |*yolu* bilir.', k, b); k, b = ses(Y(8), b + .5); DV = k[2] - .1; cap("Elini koyacağın *duvar…* |O'nun *öğüdü.*", k, b); caps[-1]['size'] = 74
OY = b + .72; caps[-1]['t1'] = r(OY + .15); k, b = ses(Y(9), OY + .15); cap('Ama insan |oyuna dalar.', k, b); k, b = ses(Y(10), b + .15); GC = k[3]; cap('Öğüdü *duyar…* |ve geçip gider.', k, b)
AY = b + .55; caps[-1]['t1'] = r(AY + .05); KAY = .35; ATLA = .45   # âyet sahnesi v5'tekinin aynısı, KAY sn içeriden başlar
A5 = json.load(open(H + '/src/score.json')); s5 = A5['scenes']['ayet'][0]; a5 = A5['ayet']; yer = lambda i: AY + next(v['at'] for v in A5['vo'] if v['a'] == ESKI[i]['a']) - s5 - KAY - (ATLA if i > 11 else 0)
ses(('e', 11), yer(11)); ses(('e', 12), yer(12)); k, b = ses(Y(11), yer(13)); ATLA += .2; v2 = [r(x - AY + KAY + ATLA) for x in k]; v1 = [r(x + .2) for x in a5['v1']]   # görüntü sesten .2 sn önce atlar: meal yukarı çıkmış olur
# --- hatırlatma ve soru
KS = b + .58; k, b = ses(Y(12), KS + .12); cap('Amacını unutan, |*hayatı* oyun sanır.', k, b); EL = b + .3; caps[-1]['t1'] = r(EL + .15)
k, b = ses(Y(13), EL + .15); cap('Bu yüzden *hatırla.* |Yola neden çıkmıştın?', k, b); k, b = ses(Y(14), b + .2); cap('Sana *neler* |tavsiye edilmişti?', k, b)
SO = b + .4; caps[-1]['t1'] = r(SO + .15); k, b = ses(Y(15), SO + .2); DD = k[4]; cap('Peki elin… |*hâlâ* o duvarda mı?', k, b); caps[-1]['size'] = 82; BZ = b + .08; EN = BZ + .87; caps[-1]['t1'] = r(EN + .1)
kd, b = ses(('e', 14), EN + .35); DUR = round((EN + 2.4) * 30) / 30
cek = {'kanca': 0, 'genis': KN, 'ogut': OG, 'telefon': TL, 'dalgin': DA, 'cek': KD, 'kopru': KO, 'oyun': OY, 'ayet': AY, 'kosu': KS, 'el': EL, 'soru': SO, 'son': EN, 'bitis': DUR}
E_ = lambda t, k, **kw: {'t': r(t), 'k': k, **kw}
sfx = [E_(0, 'whoosh'), E_(KN - .25, 'whoosh'), E_(OG + .1, 'leaf'), E_(TL - .05, 'leaf'), E_(KO + .1, 'shimmer'), E_(HY - .1, 'bell'), E_(DV, 'shimmer'), E_(DV + .8, 'ting'), E_(OY - .05, 'whoosh'), E_(KS, 'whoosh'), E_(EL, 'shimmer'), E_(EN + .6, 'bell')]
S = {'sfx': sorted(sfx, key=lambda e: e['t']), 'music': {'silence': [r(SO + .1), r(EN + .1)]}, 'fps': 30, 'duration': DUR, 'taslak': YENI is None, 'cek': {a: r(b) for a, b in cek.items()}, 'ayetKay': KAY, 'ayetAtla': ATLA, 'captions': [{'size': 68, **c} for c in caps], 'v1': v1, 'v2': v2, 'bzz': r(BZ), 'duvar': r(DV - KO), 'gecip': r(GC), 'duvarda': r(DD), 'vo': vo,
     'end': {'devam': [r(x - EN) for x in kd]}}
json.dump(S, open(H + '/src/v8/score.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
L = list(cek.items()); print('süre', DUR); [print(f'  {a:8s} {x:6.2f}–{y:6.2f}  {y-x:.2f}') for (a, x), (_, y) in zip(L, L[1:])]
print('yeni cümle karakter:', sum(map(len, METIN)))
