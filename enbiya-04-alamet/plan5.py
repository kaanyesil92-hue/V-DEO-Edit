"""Zaman planı (SENARYO-v5): src/v4/score.json. Süreler anlatım kayıtlarından gelir: audio/vo (Cem) varsa o, yoksa audio/vo_kilavuz."""
import json, os, wave, glob
HERE = os.path.dirname(os.path.abspath(__file__)); VO = os.path.join(HERE, 'audio', 'vo'); NV = 23; VO = VO if len(glob.glob(VO + '/v??.wav')) == NV else os.path.join(HERE, 'audio', 'vo_kilavuz')
def sure(i): w = wave.open(f'{VO}/v{i:02d}.wav'); return w.getnframes() / w.getframerate()
Y = 'yeni sayfa'
# (sahne, giriş boşluğu, [(ses no, [yazı şeritleri], sonrası boşluk[, Y])], sahne sonu payı) ; şerit '@0.5 …' sesin yarısında başlar
A = [
 ('kanca', .12, [(0, ['Bu ağaç, yaşını', '*kimseye söylemedi.*'], .28), (1, ['Ama *içine yazdı.*'], .40), (2, ['*Okuyabilir* misin?'], 0)], 1.45),
 ('halka', .15, [(3, ['Her halka *bir yıl.*'], 0)], 2.55),
 ('bulut', .30, [(4, ['Kara bulut bir *mesajdır:*', 'yağmur geliyor.'], .30), (5, ['*Mesajı okuyan* şemsiyesini alır.'], .20), (6, ['*Okuyamayan* ıslanır.'], 0)], 1.25),
 ('anne', .40, [(7, ['*“İyiyim”* dersin.'], .32), (8, ['Annen *sesinden* anlar:'], .16), (9, ['iyi *değilsin.*'], 0)], 1.5),
 ('kok', .55, [(10, ['Hepsinin adı: *alâmet.*'], 1.75), (11, ['@.50 Üçü de *aynı kökten.*'], 0, Y)], 1.5),
 ('hekim', .30, [(12, ['Hekim, kalpteki *alâmeti* okur:', 'bu, *ilimdir.*'], .32), (13, ['İlimde derinleşen, *âlim* olur.'], 0)], 1.35),
 ('sinir', .75, [(14, ['Ama âlim, ancak', '*gösterileni* bilir.'], 0)], 1.4),
 ('asil', .50, [(15, ['Allah ise *el-Alîm’dir:*', 'mutlak bilen.'], 2.2), (16, ['Biz alâmeti *okuruz.*'], .28, Y), (17, ['O, alâmeti *yaratandır.*'], 0)], 1.75),
 ('meal', .50, [(18, [], .12), (19, [], .20), (20, [], 0)], 1.6),
 ('son', .40, [(21, ['O, ağacın *içinde yazanı* da bilir,'], .20), (22, ['senin *içinden geçeni* de.'], 0)], 1.35)]
LOGO = 2.3; TOP = 60.0
ses = sum(sure(l[0]) for s in A for l in s[2]); bos = sum(s[1] + s[3] + sum(l[2] for l in s[2]) for s in A); k = max(.62, min(1.35, (TOP - LOGO - ses) / bos))
t = 0; S = {'fps': 30, 'scenes': {}, 'L': {}, 'yazi': [], 'vo': []}
for ad, g, L, son in A:
    b = t; t += g * k; Z = []; P = [[]]
    for no, ser, ara, *yeni in L:
        if yeni: P.append([])
        d = sure(no); Z.append([round(t, 3), round(t + d, 3)]); S['vo'].append({'f': f'v{no:02d}.wav', 't': round(t, 3)}); u = t; dd = d
        if ser and ser[0][0] == '@': o, ser0 = ser[0].split(' ', 1); u += d * float(o[1:]); dd = d * (1 - float(o[1:])); ser = [ser0] + ser[1:]
        top = sum(len(x) for x in ser)
        for x in ser: P[-1].append({'s': x, 't0': round(u - .12, 3), 'step': round(max(.05, dd * len(x) / top * .62 / len(x.split())), 3)}); u += dd * len(x) / top
        t += d + ara * k
    t += son * k; S['scenes'][ad] = [round(b, 3), round(t, 3)]; S['L'][ad] = Z
    for i, p in enumerate(P):
        if not p: continue
        t1 = (P[i + 1][0]['t0'] - .12) if i + 1 < len(P) else t - .12; tam = p[-1]['t0'] + p[-1]['step'] * (len(p[-1]['s'].split()) - 1) + .35; kal = t1 - tam
        if ad == 'kok' and i == 0: t1 = Z[1][0] - .30; kal = t1 - tam
        S['yazi'].append({'ad': ad, 'satir': p, 't1': round(t1, 3)}); print(f'{ad:6} {b:6.2f}-{t:6.2f}  tam yazı kalış {kal:.2f}', 'KISA' if kal < 1.0 else '')
print('meal tam kalış', round(S['scenes']['meal'][1] - S['L']['meal'][2][1] + .4, 2)); S['scenes']['logo'] = [round(t, 3), round(t + LOGO, 3)]; S['duration'] = round(round((t + LOGO) * 30) / 30, 4); S['kilavuz'] = VO.endswith('kilavuz')
# köklerdeki kelimeler: alâmet, ilim, âlim söylendiği an
a, b = S['L']['kok'][1]; S['kelime'] = [round(a + (b - a) * o, 3) for o in (.0, .20, .36)]
# sayılan yıllar: [zaman, tamamlanan yıl]; kurak ve bereketli yalnız etiket
h = S['L']['halka'][0][0]; e = S['scenes']['halka'][1]; f = (e - h) / 3.55; S['etiket'] = [round(h + .95 * f, 3), round(h + 1.50 * f, 3)]
S['say'] = [[round(h + a * f, 3), b] for a, b in ((0, 0), (.9, 10), (1.3, 13), (1.5, 14), (2.2, 17), (3.0, 24))]
S['atis'] = [round(S['scenes']['hekim'][0] + .55 + .88 * i, 3) for i in range(int((S['scenes']['sinir'][1] - S['scenes']['hekim'][0]) / .88))]
S['yil'] = json.load(open(os.path.join(HERE, 'src', 'score.json')))['yil']
json.dump(S, open(os.path.join(HERE, 'src', 'v4', 'score.json'), 'w'), ensure_ascii=False, indent=1); print('çarpan', round(k, 2), 'ses', round(ses, 1), 'süre', S['duration'], 'kılavuz' if S['kilavuz'] else 'CEM')
