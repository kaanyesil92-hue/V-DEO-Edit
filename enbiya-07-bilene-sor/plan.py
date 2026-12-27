"""Zaman planı (SENARYO-v11): src/score.json. Süreler ve kelime anları Cem kayıtlarından (audio/vo/kes*.json). Boşluklar 60 sn'ye göre ölçeklenir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = sum((json.load(open(f'{H}/audio/vo/{a}.json')) for a in ('kes', 'kes_ek', 'kes_v5', 'kes_v7', 'kes_v7b', 'kes_v9', 'kes_v10')), []); LOGO = 2.3; k = .80; TEMPO = 1.06   # tempo: anlatım bir tık hızlı (perde değişmez, sound.py uygular)
# v11'in yeni cümleleri (v60-72) henüz kaydedilmedi: süre harf sayısından tahmin edilir; kayıt gelince kes_v11.json okunur
YENI = ['Bu arı, hiç görmediği bir çiçeği bulacak.', 'Hep gittiği bahçe kurudu.', 'Peki çiçeğini nasıl bulacak?', 'Kovana döner ve bekler.', 'Derken bir kâşif arı gelir,', 'bulduğu çiçeklerin yerini titreşimli dansıyla tarif eder.', 'Dansın yönü yolu, süresi uzaklığı anlatır.', 'Yani adresi verir.', 'Bekleyen arı, bu dansı kovanda izler.', 'Tek başına uçar, hiç görmediği çiçeği bulur.', 'Kovana nektar ve polenle döner.', 'Yolu bilmiyordu, bir bilenden öğrendi.', 'Biz de amacımıza giderken yolumuzu kaybedebiliriz.']
def tahmin(c): s = .10 + .0545 * len(c); return {'s': s, 'k': [.05 + (s - .1) * sum(len(w) + 1 for w in c.split()[:i]) / (len(c) + 1) for i in range(len(c.split()))]}
_y = f'{H}/audio/vo/kes_v11.json'; V += json.load(open(_y)) if os.path.exists(_y) else [tahmin(c) for c in YENI]
for v in V: v['s'] /= TEMPO; v['k'] = [q / TEMPO for q in v['k']]
  # v00-21, v22-24 (v2 filmi), v25-33 (v5), v34-41 (v7), v43 (v7b), v44-57 (v9), v58-59 (v10)
# (sahne, giriş boşluğu, [(ses no, sonrası boşluk)], sahne sonu payı, [sayfa: [satır,...]]) ; sayfadaki kelimeler seslerle sırayla eşleşir; '|' = yeni sayfa
A = [
 ('kanca', .20, [(60, .15), (61, 1.00), (46, .20), (62, 0)], .85, ['Bu arı, *hiç görmediği*', 'bir çiçeği *bulacak.*', 'Hep gittiği bahçe *kurudu.*', '|', 'Bütün gün rastgele arasa,', 'gücü *boşa* gidebilir.', 'Peki çiçeğini', '*nasıl bulacak?*']),
 ('kovan', .15, [(63, .15), (64, .40), (65, .55), (66, .10), (67, 0)], .70, ['Kovana döner ve *bekler.*', 'Derken bir *kâşif arı* gelir,', '|', 'bulduğu çiçeklerin yerini', '*titreşimli dansıyla* tarif eder.', '|', 'Dansın *yönü* yolu,', '*süresi* uzaklığı anlatır.', 'Yani *adresi verir.*']),
 ('bulur', .05, [(68, 1.00), (69, .75), (70, 0)], 1.15, ['Bekleyen arı,', 'bu dansı kovanda *izler.*', '|', '*Tek başına* uçar,', 'hiç görmediği çiçeği *bulur.*', '|', 'Kovana *nektar ve polenle* döner.']),
 ('yabiz', .10, [(71, .85), (56, 0)], 1.80, ['Yolu *bilmiyordu,*', 'bir *bilenden öğrendi.*', '|', '*Ya biz?*']),
 ('meal', .35, [(18, 0)], 2.60, []),
 ('cikmaz', .45, [(72, 0)], 1.95, ['Biz de amacımıza giderken', '*yolumuzu kaybedebiliriz.*']),
 ('biz', 2.40, [(58, .35), (59, 0)], 1.00, ['*“Zaten biliyorum”* dedikçe,', 'öğrenmeye kendimizi *kapatırız.*', '|', 'Oysa bizden *daha iyi bilen* biri,', 'belki *yanı başımızda.*']),
 ('soru', 2.40, [(41, 0)], 2.40, ['Bizi bir bilene danışmaktan', '*alıkoyan ne?*'])]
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
        if ad == 'kanca' and y.startswith('Hep'): sat = [[w, e, round(W[i - len(sat) + j] - .10, 3)] for j, (w, e, q) in enumerate(sat)]   # tarla sözle birlikte kurur: bu satır söylendiği anda açılır
        else: a0 = sat[0][2]; sat = [[w, e, round(a0 + (q - a0) * .35, 3)] for w, e, q in sat]
        P[-1].append(sat)   # satır, söze başlarken hızlıca açılır
    assert not Y or i == len(W), (ad, i, len(W))
    for j, p in enumerate(P):
        if not p: continue
        t1 = P[j + 1][0][0][2] - .30 if j + 1 < len(P) else t - .15 + {'yabiz': .05, 'bulur': -.22}.get(ad, 0); kal = t1 - p[-1][-1][2] - .3; S['yazi'].append({'ad': ad, 'gok': p[0][0][0] == 'Ya', 'ust': ad in ('soru', 'biz'), 'satir': p, 't1': round(t1, 3)}); print(f'{ad:8}{b:6.2f}-{t:6.2f}  tam yazı kalış {kal:.2f}', 'KISA' if kal < 1.5 else '')
# mesaj ekranı: "Hocam," yazılı gelir, gerisi sessizce yazılır, durur; "Zaten biliyorum" ile silinmeye başlar, "kapatırız" derken biter
M = 'Hocam, bir şey\nsoracaktım.'; kb = S['K']['biz']; bb = S['scenes']['biz'][0]; HZ = 7; S['mesaj'] = M
def rit(a, b, n, us=1.): return [round(a + (b - a) * max(0, min(1, (i + .22 * ((i * 7) % 5 - 2) / 2) / (n - 1))) ** us, 3) for i in range(n)]
S['yaz'] = [bb] * HZ + rit(bb + .55, kb[0] - .60, len(M) - HZ); S['sil'] = rit(kb[0] + .12, kb[5] + .25, len(M))
TOP = round((t + LOGO) * 30) / 30; S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'v21.wav', 't': round(t + .55, 3)}); S['duration'] = TOP; json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('TOPLAM', round(TOP, 2)); print({a: b for a, b in S['scenes'].items()}); print('meal tam kalış', round(S['scenes']['meal'][1] - S['K']['meal'][-1] - .4, 2))
