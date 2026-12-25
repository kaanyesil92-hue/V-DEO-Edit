"""Zaman planı (SENARYO-v2): src/score.json. Süreler ve kelime anları Cem kaydından (audio/vo/kes.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(H + '/audio/vo/kes.json')); TOP, LOGO = 60.0, 2.6
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .15, [(0, .28), (1, .28), (2, 0)], .95, ['Bu arı yolu *ezbere* biliyor.', 'Ama bugün *aç kaldı.*', 'Çünkü bildiği çiçek *kurudu.*']),
 ('soru', .20, [(3, 0)], 1.55, ['Sen olsan *ne yapardın?*']),
 ('kovan', 1.0, [(4, .30), (5, 1.45), (6, .35), (7, 0)], 1.15, ['O, *kovana döndü.*', 'Orada bir arı *dans ediyor.*', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatıyor.', 'Çünkü o, *gidip görmüş.*']),
 ('bulur', .30, [(8, .45), (9, 0)], 1.5, ['Arkasına geçti, izledi', 've *hiç görmediği* çiçeği buldu.']),
 ('nahl', .35, [(10, .35), (11, 0)], 1.75, []),
 ('dugum', .35, [(12, .40), (13, 0)], 1.5, ['Yolu ona *Rabbi* kolaylaştırdı.', 'O yine de *bir bilene danıştı.*']),
 ('biz', .45, [(14, .30), (15, 0)], 1.6, ['Biz ise aynı sokaktan', '*üçüncü kez* geçeriz,', 'yine de *sormayız.*']),
 ('itiraz', .25, [(16, 0)], 1.15, ['Peygamberin insan olmasına', '*itiraz edenlere* şöyle denildi:']),
 ('meal', .35, [(17, 1.15), (18, 0)], 2.6, []),
 ('kapanis', .45, [(19, .75), (20, 0)], 1.6, ['Arı bunu *yapıyor.*', 'Peki sen, *en son kime sordun?*'])]
ses = sum(V[n]['s'] for s in A for n, _ in s[2]); bos = sum(s[1] + s[3] + sum(b for _, b in s[2]) for s in A); k = (TOP - LOGO - ses) / bos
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
S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'v21.wav', 't': round(t + .55, 3)}); S['duration'] = TOP; json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('boşluk çarpanı', round(k, 2)); print({a: b for a, b in S['scenes'].items()}); print('meal tam kalış', round(S['scenes']['meal'][1] - S['K']['meal'][-1] - .4, 2), 'nahl', round(S['scenes']['nahl'][1] - S['K']['nahl'][-1] - .4, 2))
