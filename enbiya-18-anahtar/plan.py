"""Zaman planı (SENARYO-v3): src/score.json. Cem'in kaydı yokken (audio/vo/kes.json) kelime anları önceki kayıtlardaki hızdan tahmin edilir; kayıt gelince aynı dosya gerçek anlarla yeniden kurulur."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); HEC, KEL = .116, .045   # hece başına, kelime başına saniye (Durak kaydından ölçüldü)
LOGO = 2.3; VO = H + '/audio/vo/kes.json'; V = json.load(open(VO)) if os.path.exists(VO) else None
# ad, baş boşluğu, cümleler (söz | sonrasındaki boşluk), son boşluğu, yazı ('|' = yazı değişir, *vurgu*)
A = [
 ('kanca', .25, [('Bu anahtarı bin kişi paylaştı.', .25), ('Hiçbiri denemedi.', 0)], .75, ['Bu anahtarı *bin kişi* paylaştı.', '*Hiçbiri* denemedi.']),
 ('kapi', .20, [('Eve giden yol bu kapının ardındaydı.', .46), ('Adam “Bu açar” dedi, anahtar pırıl pırıldı.', 0)], .55, ['*Eve giden yol*', 'bu kapının ardındaydı.', '|', 'Adam *“Bu açar”* dedi,', 'anahtar *pırıl pırıldı.*']),
 ('cilingir', .10, [('Bir çilingir “Yanlış” deyip geçmedi, nedenini gösterdi.', 0)], .45, ['Bir çilingir *“Yanlış”* deyip geçmedi,', '*nedenini gösterdi.*']),
 ('pim', .15, [('Kilidin içinde beş pim var.', .30), ('Beşi birden hizaya gelmeden kilit dönmez.', .35), ('Bu anahtar dördünü hizaladı, beşincisi aşağıda kaldı.', 0)], .75, ['Kilidin içinde *beş pim* var.', '*Beşi birden* hizaya gelmeden', 'kilit dönmez.', '|', 'Bu anahtar *dördünü* hizaladı,', '*beşincisi* aşağıda kaldı.']),
 ('zor', .10, [('Adam zorladı; kapı açılmadı, yaldız döküldü.', 0)], .70, ['Adam zorladı; kapı açılmadı,', '*yaldız döküldü.*']),
 ('demir', .15, [('Ama yanlışı göstermek de kapıyı açmadı.', .30), ('Çilingir bir anahtar daha çıkardı.', .20), ('Hiç parlamıyordu.', .55), ('Beş pim de yerine oturdu.', 0)], 1.05, ['Ama *yanlışı göstermek* de', 'kapıyı açmadı.', '|', 'Çilingir *bir anahtar daha* çıkardı.', 'Hiç parlamıyordu.', '|', '*Beş pim* de yerine oturdu.']),
 ('meal', .30, [('Enbiyâ Sûresi’nde Allah şöyle buyurur:', .35), ('“Hayır, biz hakkı batılın üzerine atarız da beynini parçalar.', .30), ('Bir de bakarsın yok olup gitmiş.”', 0)], 1.75, []),
 ('cevap', .15, [('Âyet, Allah’a yakıştırılan asılsız sözlere cevaptır.', 0)], .55, ['Âyet, Allah’a yakıştırılan', '*asılsız sözlere* cevaptır.']),
 ('gecis', .55, [('Kapıdan ilk, yanıldığını gören adam geçti.', 0)], 1.05, ['Kapıdan ilk,', '*yanıldığını gören* adam geçti.']),
 ('delil', .20, [('Aynı sûrede, Allah’tan başka ilah edinenlere seslenilir:', .25), ('“Haydi getirin delilinizi!”', 0)], 1.55, ['Aynı sûrede, Allah’tan başka', 'ilah edinenlere seslenilir:']),
 ('soru', .45, [('Peki son paylaştığın haberin delili var mıydı?', 0)], 1.75, ['Peki son paylaştığın haberin', '*delili* var mıydı?'])]
hece = lambda w: max(1, len(re.findall('[aeıioöuüâîû]', w.lower())))
t = 0; n = 0; S = {'fps': 30, 'tahmin': V is None, 'scenes': {}, 'L': {}, 'K': {}, 'yazi': [], 'vo': []}
for ad, g, L, son, Y in A:
    b = t; t += g; Z, W = [], []
    for soz, ara in L:
        k = soz.split(' ')
        if V: kk, s = V[n]['k'], V[n]['s']
        else:
            kk, q = [], 0.
            for w in k: kk.append(q); q += hece(w) * HEC + KEL + (.12 if w[-1] in ',;:' else 0)
            s = q
        assert len(kk) == len(k), (n, len(kk), len(k)); S['vo'].append({'f': f'v{n:02d}.wav', 't': round(t, 3)}); Z.append([round(t, 3), round(t + s, 3)]); W += [round(t + q, 3) for q in kk]; t += s + ara; n += 1
    t += son; S['scenes'][ad] = [round(b, 3), round(t, 3)]; S['L'][ad] = Z; S['K'][ad] = W; P, i = [[]], 0
    for y in Y:
        if y == '|': P.append([]); continue
        em, sat = False, []
        for w in y.split(' '):
            if w[0] == '*': em = True; w = w[1:]
            bit = '*' in w; sat.append([w.replace('*', ''), em, round(W[i] - .10, 3)]); i += 1
            if bit: em = False
        P[-1].append(sat)
    for p in P:   # her yazı söze başlarken hızlıca açılır, okunacak kadar kalır
        if p: a0 = p[0][0][2]; [w.__setitem__(2, round(a0 + (w[2] - a0) * .16, 3)) for sat in p for w in sat]; S['yazi'].append({'ad': ad, 'satir': p})
TOP = round((t + LOGO) * 30) / 30; S['scenes']['logo'] = [round(t, 3), TOP]; S['duration'] = TOP
for y, z in zip(S['yazi'], S['yazi'][1:] + [None]):
    e = S['scenes'][y['ad']][1]; e = min(e, z['satir'][0][0][2] - .22) if z and z['ad'] == y['ad'] else e - .05
    if y['ad'] == 'delil': e = S['L']['delil'][1][0] - .15
    if y is [q for q in S['yazi'] if q['ad'] == 'demir'][-1]: e = S['K']['demir'][13] + 1.85   # kilit dönerken 'yerine oturdu' silinir (film.demirli: td)
    y['t1'] = round(e, 3); kal = e - y['satir'][-1][-1][2] - .3; print(f"{y['ad']:9}{y['satir'][0][0][2]:6.2f}-{e:6.2f} tam yazı {kal:.2f}", 'KISA' if kal < 1.5 else '')
json.dump(S, open(H + '/src/score.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for k, v in S['scenes'].items(): print(f'{k:9}{v[0]:6.2f}-{v[1]:6.2f} ({v[1] - v[0]:.1f})')
print('TOPLAM', round(TOP, 2), 'söz', sum(len(s.split()) for a in A for s, _ in a[2]))
