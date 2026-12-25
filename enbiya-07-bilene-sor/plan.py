"""Zaman planı (SENARYO-v3): src/score.json. Süreler ve kelime anları Cem kaydından (audio/vo/kes.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(H + '/audio/vo/kes.json')); LOGO = 2.6; k = .72
# v3'ün üç yeni cümlesi: ek kayıt (audio/vo/kes_ek.json) yoksa süreler TAHMİNİ
EK = ['Yani arı, konum atıyor.', 'İşte o kolaylıklardan biri: yolu bilen, bilmeyene tarif ediyor.', 'Oysa bize de yol gösterilmiş:']; YOL = H + '/audio/vo/kes_ek.json'; VAR = os.path.exists(YOL)
V += json.load(open(YOL)) if VAR else [{'s': len(m) * .066, 'k': [m.index(w) * .066 for w in m.split()]} for m in EK]
if not VAR: print('!!! ek kayıt yok, v22-v24 süreleri tahmini')
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .15, [(0, .28), (1, .28), (2, 0)], .95, ['Bu arı yolu *ezbere* biliyor.', 'Ama bugün *aç kaldı.*', 'Çünkü bildiği çiçek *kurudu.*']),
 ('soru', .20, [(3, 0)], 1.55, ['Sen olsan *ne yapardın?*']),
 ('kovan', 1.0, [(4, .30), (5, 1.40), (6, .35), (22, 1.25), (7, 0)], 1.05, ['O, *kovana döndü.*', 'Orada bir arı *dans ediyor.*', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatıyor.', 'Yani arı, *konum atıyor.*', '|', 'Çünkü o, *gidip görmüş.*']),
 ('bulur', .30, [(8, 1.80), (9, 0)], 1.35, ['Arkasına geçti, izledi', 've *hiç görmediği* çiçeği buldu.']),
 ('nahl', .35, [(10, .35), (11, 0)], 1.75, []),
 ('dugum', .35, [(23, 0)], 1.9, ['İşte o *kolaylıklardan* biri:', 'yolu bilen, *bilmeyene*', '*tarif ediyor.*']),
 ('biz', .45, [(14, .30), (15, 0)], 1.6, ['Biz ise aynı sokaktan', '*üçüncü kez* geçeriz,', 'yine de *sormayız.*']),
 ('itiraz', .25, [(24, 0)], 1.55, ['Oysa bize de', '*yol gösterilmiş:*']),
 ('meal', .75, [(18, 0)], 3.0, []),
 ('kapanis', .45, [(19, .75), (20, 0)], 1.6, ['Arı bunu *yapıyor.*', 'Peki sen, *en son kime sordun?*'])]
t = 0; S = {'fps': 30, 'scenes': {}, 'L': {}, 'K': {}, 'yazi': [], 'vo': []}
for ad, g, L, son, Y in A:
    b = t; t += g * k; Z, W = [], []
    for n, ara in L: S['vo'].append({'f': f'v{n:02d}.wav', 't': round(t, 3)}); Z.append([round(t, 3), round(t + V[n]['s'], 3)]); W += [round(t + q, 3) for q in V[n]['k']]; t += V[n]['s'] + ara * k
    t += son * k; S['scenes'][ad] = [round(b, 3), round(t, 3)]; S['L'][ad] = Z; S['K'][ad] = W
    P, i = [[]], 0
    for y in Y:
        if y == '|': P.append([]); continue
        em, sat = False, []
        for w in y.split(' '):
            if w[0] == '*': em = True; w = w[1:]
            bit = '*' in w; sat.append([w.replace('*', ''), em, round(W[i] - .10, 3)]); i += 1
            if bit: em = False
        a0 = sat[0][2]; sat = [[w, e, round(a0 + (q - a0) * .35, 3)] for w, e, q in sat]; P[-1].append(sat)   # satır, söze başlarken hızlıca açılır
    assert not Y or i == len(W), (ad, i, len(W))
    for j, p in enumerate(P):
        if not p: continue
        t1 = P[j + 1][0][0][2] - .30 if j + 1 < len(P) else t - .15; kal = t1 - p[-1][-1][2] - .3; S['yazi'].append({'ad': ad, 'satir': p, 't1': round(t1, 3)}); print(f'{ad:8}{b:6.2f}-{t:6.2f}  tam yazı kalış {kal:.2f}', 'KISA' if kal < 1.5 else '')
TOP = round((t + LOGO) * 30) / 30; assert TOP <= 60; S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'v21.wav', 't': round(t + .55, 3)}); S['duration'] = TOP; json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('TOPLAM', round(TOP, 2)); print({a: b for a, b in S['scenes'].items()}); print('meal tam kalış', round(S['scenes']['meal'][1] - S['K']['meal'][-1] - .4, 2), 'nahl', round(S['scenes']['nahl'][1] - S['K']['nahl'][-1] - .4, 2))
