"""Zaman planı (SENARYO-v9): src/score.json. Süreler ve kelime anları Cem kayıtlarından (audio/vo/kes*.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = sum((json.load(open(f'{H}/audio/vo/{a}.json')) for a in ('kes', 'kes_ek', 'kes_v5', 'kes_v7', 'kes_v7b', 'kes_v9')), []); LOGO = 2.5; k = .80; TEMPO = 1.04   # tempo: anlatım bir tık hızlı (perde değişmez, sound.py uygular)
for v in V: v['s'] /= TEMPO; v['k'] = [q / TEMPO for q in v['k']]
  # v00-21, v22-24 (v2 filmi), v25-33 (v5), v34-41 (v7), v43 (v7b), v44-57 (v9)
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .30, [(0, .15), (44, .75), (45, 0)], 1.20, ['Bu arı yolu *ezbere* biliyor.', 'Ama bahçesi *kurumuş.*', '|', 'Şimdi çiçeğini', '*nasıl bulacak?*']),
 ('yorgun', .10, [(46, 0)], .80, ['Bütün gün rastgele arasa,', 'gücü *boşa* gidebilir.']),
 ('kovan', .25, [(47, .35), (48, .55), (49, .62), (6, .15), (43, 0)], .80, ['Kovana döndü ve *bekledi.*', 'Derken bir *kâşif arı* geldi,', '|', 'bulduğu çiçeklerin yerini', '*titreşimli dansıyla* tarif etti.', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatıyor.', 'Yani *adresi verdi.*']),
 ('bulur', .10, [(37, 1.15), (27, .95), (50, 0)], 1.45, ['Bizim arı bu dansı', 'kovanda *izledi.*', '|', '*Tek başına* uçup,', 'hiç görmediği çiçeği *buldu.*', '|', 'Kovana *polenle* döndü.']),
 ('sokak', .20, [(51, .55), (52, 0)], .85, ['Hedefimize giderken', 'biz de bazen', '*çıkmaz sokakta* kalırız.', '|', 'Bildiklerimiz yetmez,', '*yerimizde sayarız.*']),
 ('kapi', .10, [(53, 0)], .75, ['*“Zaten biliyorum”* dedikçe de', 'kapıyı kendimize *kapatırız.*']),
 ('yaprak', .15, [(54, 0)], .70, ['Oysa o yolu bilen biri,', 'belki *yanı başımızda.*']),
 ('ok', .10, [(55, .25), (56, 0)], 1.10, ['Arı, bir bilenin', '*tarifine uydu.*', '*Ya biz?*']),
 ('meal', .35, [(18, 0)], 2.40, []),
 ('soru', .95, [(57, 0)], 2.75, ['Bizi sormaktan', '*alıkoyan ne?*'])]
t = 0; S = {'fps': 30, 'tempo': TEMPO, 'scenes': {}, 'L': {}, 'K': {}, 'yazi': [], 'vo': []}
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
            bit = '*' in w; sat.append([w.replace('*', ''), em, round(W[i] - .10, 3)] if not P[-1] else [w.replace('*', ''), em, round(P[-1][0][0][2] + (W[i] - .10 - P[-1][0][0][2]) * .62, 3)]); i += 1
            if bit: em = False
        a0 = sat[0][2]; sat = [[w, e, round(a0 + (q - a0) * .35, 3)] for w, e, q in sat]; P[-1].append(sat)   # satır, söze başlarken hızlıca açılır
    assert not Y or i == len(W), (ad, i, len(W))
    for j, p in enumerate(P):
        if not p: continue
        t1 = P[j + 1][0][0][2] - .30 if j + 1 < len(P) else t - .15; kal = t1 - p[-1][-1][2] - .3; S['yazi'].append({'ad': ad, 'ust': ad == 'soru', 'satir': p, 't1': round(t1, 3)}); print(f'{ad:8}{b:6.2f}-{t:6.2f}  tam yazı kalış {kal:.2f}', 'KISA' if kal < 1.5 else '')
S['mesaj'] = 'Hocam, bunu\nbilmiyorum. Size\nsorabilir miyim?'   # yazılmış, gönderilmemiş
TOP = round((t + LOGO) * 30) / 30; S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'v21.wav', 't': round(t + .55, 3)}); S['duration'] = TOP; json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('TOPLAM', round(TOP, 2)); print({a: b for a, b in S['scenes'].items()}); print('meal tam kalış', round(S['scenes']['meal'][1] - S['K']['meal'][-1] - .4, 2))
