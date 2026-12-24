"""Zaman planı: src/v4/score.json. Süreler anlatım kayıtlarından gelir: audio/vo (Cem) varsa o, yoksa audio/vo_kilavuz."""
import json, os, wave, glob
HERE = os.path.dirname(os.path.abspath(__file__)); VO = os.path.join(HERE, 'audio', 'vo'); VO = VO if len(glob.glob(VO + '/v??.wav')) == 27 else os.path.join(HERE, 'audio', 'vo_kilavuz')
def sure(i): w = wave.open(f'{VO}/v{i:02d}.wav'); return w.getnframes() / w.getframerate()
# (sahne, giriş boşluğu, [(ses no, [yazı şeritleri], sonrası boşluk)], sahne sonu payı)
A = [
 ('kanca', .15, [(0, ['Bu ağaç, yaşını', '*kimseye söylemedi.*'], .30), (1, ['Ama *içine yazdı.*'], .45), (2, ['*Okuyabilir* misin?'], 0)], 1.45),
 ('halka', .10, [(3, ['Her halka *bir yıl.*'], .45), (4, ['Dar halka: *kurak* yıl.'], .30), (5, ['Geniş halka: *bereketli* yıl.'], 0)], .75),
 ('bulut', .30, [(6, ['Kara bulut bir *mesajdır:*', 'yağmur geliyor.'], .35), (7, ['*Mesajı okuyan* şemsiyesini alır.'], .25), (8, ['*Okuyamayan* ıslanır.'], 0)], .95),
 ('anne', .45, [(9, ['*“İyiyim”* dersin.'], .40), (10, ['Annen *sesinden* anlar:'], .20), (11, ['iyi *değilsin.*'], 0)], 1.65),
 ('hekim', .40, [(12, ['Hekim kalbi *dinler:*'], .30), (13, ['sahibinin bile *bilmediğini* duyar.'], 0)], .7),
 ('alamet', .25, [(14, ['Ağaç, bulut, ses, kalp…'], .15), (15, ['hepsi *haber verdi.*'], .25), (16, ['Bunun adı: *alâmet.*'], 0)], .95),
 ('sinir', .10, [(17, ['Biz *alâmet varsa* biliriz.'], .45), (18, ['Bazen onu da *yanlış okuruz.*'], 0)], 1.25),
 ('asil', .55, [(19, ['Allah ise *alâmetsiz* bilir:'], .30), (20, ['olmadan *önce* de,'], .55), (21, ['sen *söylemeden önce* de.'], 0)], 1.0),
 ('meal', .55, [(22, [], .12), (23, [], .22), (24, [], 0)], 1.6),
 ('son', .45, [(25, ['O, ağacın *içinde yazanı* da bilir,'], .22), (26, ['senin *içinden geçeni* de.'], 0)], 1.0)]
LOGO = 2.6; TOP = 60.0
ses = sum(sure(l[0]) for s in A for l in s[2]); bos = sum(s[1] + s[3] + sum(l[2] for l in s[2]) for s in A); k = max(.72, min(1.35, (TOP - LOGO - ses) / bos))
t = 0; S = {'fps': 30, 'scenes': {}, 'L': {}, 'yazi': [], 'vo': []}
for ad, g, L, son in A:
    b = t; t += g * k; Z = []; Y = []
    for no, ser, ara in L:
        d = sure(no); Z.append([round(t, 3), round(t + d, 3)]); S['vo'].append({'f': f'v{no:02d}.wav', 't': round(t, 3)}); top = sum(len(x) for x in ser); u = t
        for x in ser: Y.append({'s': x, 't0': round(u - .12, 3), 'step': round(max(.05, d * len(x) / top * .8 / len(x.split())), 3)}); u += d * len(x) / top
        t += d + ara * k
    t += son * k; S['scenes'][ad] = [round(b, 3), round(t, 3)]; S['L'][ad] = Z
    if Y:
        S['yazi'].append({'ad': ad, 'satir': Y, 't1': round(t + (0 if ad in ('kanca', 'alamet') else 2), 3)})   # sahne değişince yeni sayfa üstünü örter
        kal = t - .12 - (Y[-1]['t0'] + .45); print(ad, round(b, 2), round(t, 2), 'son şerit kalış', round(kal, 2), 'KISA' if kal < 1.5 else '')
print('meal tam kalış', round(S['scenes']['meal'][1] - S['L']['meal'][2][1] + .6, 2)); S['scenes']['logo'] = [round(t, 3), round(t + LOGO, 3)]; S['duration'] = round(round((t + LOGO) * 30) / 30, 4); S['kilavuz'] = VO.endswith('kilavuz')
# sayılan yıllar: [zaman, tamamlanan yıl]
h = S['L']['halka']; e = S['scenes']['halka'][1]; S['say'] = [[round(a, 3), b] for a, b in ((h[0][0], 0), (h[1][0] - .1, 10), (h[1][1], 13), (h[2][0], 14), (h[2][1], 17), (e - .55, 24))]
# kalp atışları (hekim sahnesi ve kart)
S['atis'] = [round(S['scenes']['hekim'][0] + .55 + .88 * i, 3) for i in range(int((S['scenes']['sinir'][1] - S['scenes']['hekim'][0]) / .88))]
S['yil'] = json.load(open(os.path.join(HERE, 'src', 'score.json')))['yil']
json.dump(S, open(os.path.join(HERE, 'src', 'v4', 'score.json'), 'w'), ensure_ascii=False, indent=1); print('çarpan', round(k, 2), 'ses', round(ses, 1), 'süre', S['duration'], 'kılavuz' if S['kilavuz'] else 'CEM')
