"""Zaman planı (SENARYO-v7): src/score.json. Süreler ve kelime anları Cem kayıtlarından (audio/vo/kes*.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = sum((json.load(open(f'{H}/audio/vo/{a}.json')) for a in ('kes', 'kes_ek', 'kes_v5', 'kes_v7', 'kes_v7b')), []); LOGO = 2.6; k = .72   # v00-21, v22-24 (v2 filmi), v25-33 (v5), v34-41 (v7), v43 (v7b)
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .15, [(0, .28), (34, .28), (2, 0)], 1.05, ['Bu arı yolu *ezbere* biliyor.', 'Ama bugün *yeterince*', '*nektar* toplayamadı.', 'Çünkü bildiği çiçek *kurudu.*']),
 ('kovan', .75, [(4, .35), (35, .55), (36, 1.25), (6, .50), (43, 0)], 1.35, ['O, *kovana döndü.*', 'Başka bir arı, çiçek dolu', 'bir tarla *bulup gelmiş.*', 'Yerini *dansla tarif ediyor.*', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatıyor.', 'Yani *adresi verdi.*']),
 ('bulur', .45, [(37, 2.2), (27, 0)], 1.25, ['Bizim arı bu dansı', 'kovanda *izledi.*', '|', '*Tek başına* uçup,', 'hiç görmediği çiçeği *buldu.*']),
 ('nahl', .35, [(10, .35), (11, 0)], 2.4, []),
 ('dugum', .45, [(28, 0)], 1.5, ['İşte o *kolaylıklardan* biri:', 'bir *bilenin* tarifi.']),
 ('biz', .20, [(38, 1.78), (39, .92), (40, 0)], 2.2, ['Arı, *kendi dilince*', 'bir bilene *danıştı.*', '|', 'Peki biz *danışıyor muyuz?*', 'Yoksa *her şeyi* biliyor muyuz?']),
 ('meal', .75, [(18, 0)], 2.7, []),
 ('soru', 1.0, [(41, 0)], 2.9, ['Bizi bir bilene danışmaktan', '*alıkoyan ne?*'])]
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
        t1 = P[j + 1][0][0][2] - .30 if j + 1 < len(P) else t - .15; kal = t1 - p[-1][-1][2] - .3; S['yazi'].append({'ad': ad, 'ust': ad == 'soru' or (ad == 'biz' and j > 0), 'satir': p, 't1': round(t1, 3)}); print(f'{ad:8}{b:6.2f}-{t:6.2f}  tam yazı kalış {kal:.2f}', 'KISA' if kal < 1.5 else '')
# mesaj ekranı: yazma ve silme anları (sn); ekran ve ses aynı listeden okur
kb = S['K']['biz']; M = 'Hocam, bir şey\nsoracaktım.'; bit = S['L']['biz'][0][1]; S['mesaj'] = M; S['ekran'] = round(bit - .10, 3)   # mesaj ekranının geldiği an
def rit(a, b, n, us=1.): return [round(a + (b - a) * max(0, min(1, (i + .22 * ((i * 7) % 5 - 2) / 2) / (n - 1))) ** us, 3) for i in range(n)]
v39 = S['L']['biz'][1]; S['klavye'] = round(v39[0] - .24, 3); S['yaz'] = rit(v39[0] + .10, v39[1] + .02, len(M)); S['sil'] = rit(kb[10] + .52, S['L']['biz'][2][1] + .42, len(M), .8)
TOP = round((t + LOGO) * 30) / 30; assert TOP <= 60; S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'v21.wav', 't': round(t + .55, 3)}); S['duration'] = TOP; json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('TOPLAM', round(TOP, 2)); print({a: b for a, b in S['scenes'].items()}); print('meal tam kalış', round(S['scenes']['meal'][1] - S['K']['meal'][-1] - .4, 2), 'nahl', round(S['scenes']['nahl'][1] - S['K']['nahl'][-1] - .4, 2))
