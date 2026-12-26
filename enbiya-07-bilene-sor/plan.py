"""Zaman planı (SENARYO-v5): src/score.json. Süreler ve kelime anları Cem kayıtlarından (audio/vo/kes*.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = sum((json.load(open(f'{H}/audio/vo/{a}.json')) for a in ('kes', 'kes_ek', 'kes_v5')), []); LOGO = 2.6; k = .72   # v00-21, v22-24 (v2 filmi), v25-33 (v5)
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .15, [(0, .28), (1, .28), (2, 0)], 1.05, ['Bu arı yolu *ezbere* biliyor.', 'Ama bugün *aç kaldı.*', 'Çünkü bildiği çiçek *kurudu.*']),
 ('kovan', .75, [(4, .30), (5, 1.40), (6, .55), (25, 1.60), (7, 0)], 1.05, ['O, *kovana döndü.*', 'Orada bir arı *dans ediyor.*', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatıyor.', 'Sanki *konum attı.*', '|', 'Çünkü o, *gidip görmüş.*']),
 ('bulur', .30, [(26, 2.05), (27, 0)], 1.25, ['Aç arı kovanda *izledi,*', '*tarifi aldı.*', '|', '*Tek başına* uçup,', 'hiç görmediği çiçeği *buldu.*']),
 ('nahl', .35, [(10, .35), (11, 0)], 2.5, []),
 ('dugum', .45, [(28, 0)], 1.55, ['İşte o *kolaylıklardan* biri:', 'bir *bilenin* tarifi.']),
 ('biz', .75, [(29, 1.5), (30, 0)], 1.35, ['Biz de *yolu kaybederiz.*', '|', 'Bilen *karşımızda,*', 'ama *sormaya* çekiniriz.']),
 ('meal', .75, [(18, 0)], 2.9, []),
 ('sorar', .95, [(31, .85), (32, 0)], 2.2, ['*Sordu,* tarifi aldı,', '*buldu.*']),
 ('soru', .20, [(33, 0)], 1.8, ['Peki *hayatta* en çok neyi', 'sormaya *çekiniyorsun?*'])]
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
