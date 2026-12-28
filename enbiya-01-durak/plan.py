"""Zaman planı (SENARYO-v2): src/score.json. Cem'in kelime anları + her film karesine düşen kaynak kare.
Kaynak: Kling videosu, sahne parçaları 96 kare/sn'ye çoğaltılmış (araclar/ara.sh). kare = "parça/no" """
import json, os
H = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(H + '/audio/vo/kes.json')); LOGO = 2.3; k = .76
A = [
 ('kanca', .12, [(0, .28), (1, 0)], 1.6, ['Burası bir *ev* değil.', '*Otobüs durağı.*']),
 ('koltuk', .10, [(2, 0)], .45, ['Bu teyze, *koltuğunu*', 'buraya kadar sürüklemiş.']),
 ('saat', .15, [(3, .45), (4, 0)], .75, ['Duraktaki saatin', '*akrebi* de yok, *yelkovanı* da.', 'Otobüs ne zaman gelecek,', '*belli değil.*']),
 ('yerles', .10, [(5, .35), (6, .95), (7, 0)], .75, ['O ise *halısını* serdi,', '*tablosunu* astı.', '|', 'Bir otobüs geldi,', '*amca bindi.*', '|', 'O *avizesini* taktı,', '*çayını* aldı.']),
 ('far', .10, [(8, .40), (9, 0)], .30, ['Derken *farlar*', 'yüzüne vurdu.', 'Bu kez otobüs *onun içindi.*']),
 ('kalan', .85, [(10, .55), (11, 0)], 1.2, ['*Koltuk* kaldı.', '*Çay* daha sıcaktı.']),
 ('bavul', .15, [(12, .50), (13, 0)], .85, ['*Bavulundan* halı çıktı,', 'avize çıktı.', '*Yol için* hiçbir şey çıkmadı.']),
 ('dunya', .10, [(14, .40), (15, .35), (16, 0)], .35, ['*Dünya* da bir durak.', '*Hesap gününün* saatini', 'biz de bilmiyoruz.', '|', 'Ama *yaklaştığı*', 'bize haber verildi:']),
 ('meal', .35, [(17, .45), (18, 0)], 2.25, []),
 ('geri', .95, [(19, .30), (20, .55), (21, .15), (22, 0)], 1.2, ['Yanındaki amcanın', '*gittiğini gördü.*', 'Sonra döndü, *avizesini taktı.*', '|', '*Gaflet* bazen böyledir:', 'Görürsün, ama', '*üstüne alınmazsın.*']),
 ('soru', .45, [(23, 0)], 1.75, ['Peki senin bavulunda,', '*o gün için* ne var?'])]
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
        P[-1].append(sat)
    for p in P:   # her cümle, söze başlarken hızlıca açılır (yazı okunacak kadar kalsın)
        a0 = None
        for sat in p:
            for w in sat:
                if a0 is None: a0 = w[2]
                w[2] = round(a0 + (w[2] - a0) * .13, 3)
                if w[0][-1] in '.?:': a0 = None
    assert not Y or i == len(W), (ad, i, len(W))
    for p in P:
        if p and p[0]: S['yazi'].append({'ad': ad, 'satir': p})
TOP = round((t + LOGO) * 30) / 30; S['scenes']['logo'] = [round(t, 3), TOP]; S['vo'].append({'f': 'devam.wav', 't': round(t + .5, 3)}); S['duration'] = TOP
for y, z in zip(S['yazi'], S['yazi'][1:] + [None]):   # yazı, sonraki yazıya ya da meale/logoya kadar kalır
    e = S['scenes']['meal'][0] + .15 if y['satir'][0][0][0] == 'Ama' else (z['satir'][0][0][2] - .22 if z else t - .1)
    if y['satir'][0][0][0] == 'Gaflet': e = S['scenes']['soru'][0] - .2
    y['t1'] = round(min(e, S['scenes'][y['ad']][1] + .5) if z else e, 3); kal = y['t1'] - y['satir'][-1][-1][2] - .3; print(f"{y['ad']:8} {y['satir'][0][0][2]:6.2f}-{y['t1']:6.2f}  tam yazı kalış {kal:.2f}", 'KISA' if kal < 1.5 else '')
SC, K, L = S['scenes'], S['K'], S['L']; B = lambda a: SC[a][0]; Z = lambda a: SC[a][1]
# film anı → kaynak saniyesi: her parça [film başı, film sonu, kaynak başı, kaynak sonu]
c1, c2, c3 = K['yerles'][3] - .12, L['yerles'][1][1] + .22, K['yerles'][14] - .10      # tabloya / avizeye / çaya kesme
f1 = L['far'][1][0] - .08; b1 = L['bavul'][1][0] - .12
g0 = B('geri'); g1 = L['geri'][0][0] - .10; g2 = K['geri'][4] - .12; g3 = L['geri'][2][0] - .22
y0, y1 = L['saat'][1][0] - .17, L['saat'][1][1] + .09   # v2: 'Otobüs ne zaman gelecek, belli değil' = boş yol planı
k1 = L['kalan'][0][0] + .15
M = [[0, B('koltuk'), 14.08, 16.6], [B('koltuk'), B('saat'), .5, 2.84], [B('saat'), y0, 3.0, 4.52], [y0, y1, 0, 11 / 24],
 [y1, c1, 4.52, 5.96], [c1, c2, 6.0, 8.78], [c2, c3, 10.45, 13.45], [c3, Z('yerles'), 14.6, 16.2],
 [B('far'), f1, 17.02, 18.98], [f1, Z('far'), 19.0, 20.85], [B('kalan'), k1, 20.85, 21.75], [k1, Z('kalan'), 21.75, 22.62], [B('bavul'), b1, 22.62, 22.98], [b1, Z('bavul'), 23.0, 24.5],
 [B('dunya'), Z('dunya'), 24.5, 28.3], [B('meal'), g0, 28.3, 30.0], [g0, g1, 0, 0], [g1, g2, 7.25, 8.72], [g2, g3, 11.5, 13.9], [g3, Z('geri'), 14.3, 16.95], [B('soru'), Z('soru') + .5, 23.05, 24.2], [Z('soru') + .5, TOP, 24.2, 24.2]]
PAR = [(24, 72), (72, 144), (144, 216), (240, 336), (336, 408), (408, 456), (456, 552), (552, 636), (636, 721)]
HR = json.load(open(H + '/hareket.json'))   # komşu kaynak kareler arasındaki en büyük yerel fark (hızlı el-kol → ara kare hayalet yapar)
def kare(s):
    f = min(s * 24, 720); i = int(f)
    if i < len(HR) and HR[i] > 28: f = i + (f - i >= .5)   # hızlı harekette yalnız gerçek kare
    for p, (a, b) in enumerate(PAR):
        if a <= f < b: return f'{p}/{min(int(round((f - a) * 4)), (b - a - 1) * 4 - 4) + 1:04d}'
    raise ValueError(s)
R = [29, 28.4, 27.9, 22.4, 21.5, 20.5, 19.5, 18.5, 17.6, 16.5, 15.5, 14.5, 13.6, 12.9, 12.2, 11.5, 10.9]   # geri sarma: otobüsün hareket ettiği yerler (7–9, 23–27) yok, geri geri gitmesin
# v2 (halı sahnesi takılıyordu): 'koltuk' başından 'tablo' sonuna kadar kareler araclar/akici.py ile; kaynak ikişer kare duruyor, yinelenen kareler atılıp gerçek pozların arası doldurulur
POZ = [0] + [i for i in range(1, 216) if i in (72, 144) or HR[i - 1] > 2.4]; ILK = (72, 144, 216)
def akici(s, bos):
    f = s * 24; son = 12 if bos else next(x for x in ILK if f < x); P = list(range(13)) if bos else [p for p in POZ if p < son and p >= max([0] + [x for x in ILK if x <= f])]
    a = max(p for p in P if p <= f + 1e-6); d = [p for p in P if p > f]; t = round((f - a) / (d[0] - a), 3) if d else 0
    if a == 86 and not bos: t = float(t >= .5)   # bavul bu iki poz arasında birden beliriyor; ara kare hayalet yapar
    return [int(bos), a, d[0] if d else a, t]
S['kare'], S['src'], S['akici'] = [], [], {}
for f in range(round(TOP * 30)):
    q = f / 30; a, b, u, v = next(m for m in M if m[0] <= q + 1e-6 < m[1] or m is M[-1]); w = (q - a) / (b - a); k_ = u + (v - u) * max(0, w); S['src'].append(-1 if a == y0 else round(k_, 3))
    if B('koltuk') <= a < c2: S['kare'].append(f'y/{f:04d}'); S['akici'][f] = akici(k_, a == y0); continue
    S['kare'].append(kare(R[min(len(R) - 1, int(w * len(R)))] if u == v == 0 else u + (v - u) * max(0, w)))
S['an'] = {'y0': round(y0, 3), 'y1': round(y1, 3), 'aviz': round(c2 + (12.75 - 10.45) / 3.0 * (c3 - c2), 3), 'c1': round(c1, 3), 'c2': round(c2, 3), 'c3': round(c3, 3), 'f1': round(f1, 3), 'b1': round(b1, 3), 'g1': round(g1, 3), 'g2': round(g2, 3), 'g3': round(g3, 3)}
json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for a, b, u, v in M: print(f'{a:6.2f}-{b:6.2f} kaynak {u:5.2f}-{v:5.2f} hız {(v - u) / max(.01, b - a):.2f}')
print('TOPLAM', round(TOP, 2), 'kare', len(set(S['kare'])), 'meal kalış', round(Z('meal') - K['meal'][-1] - .4, 2)); assert TOP <= 60
