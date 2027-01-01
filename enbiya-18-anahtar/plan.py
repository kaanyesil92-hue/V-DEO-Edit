"""Zaman planı (SENARYO-v2) → src/score.json. Cem kaydı yokken süreler hece sayısından (arı filmindeki Cem hızı, ~6,5 hece/sn) tahmin edilir; kayıt gelince audio/kes.json ([{s, k:[kelime anları]}...], cümle sırasıyla) kullanılır.
Çekim (kl): (başlangıç, bitiş, kaynak sn a, kaynak sn b, yakınlık [z, x, y] baş, son). Kaynak: public/film, saniyede 96 kare."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); KES = f'{H}/audio/kes.json'; V = json.load(open(KES)) if os.path.exists(KES) else None
hece = lambda w: max(1, len(re.findall('[aeıioöuüâîû]', w.lower())))
# sahne: (ad, giriş boşluğu, [(cümle, sonrası boşluk)], sahne sonu payı)
A = [
 ('kanca', .12, [('Onlarca altın anahtar.', .30), ('Ama kapı hâlâ kapalı.', 0)], .75),
 ('dene', .15, [('Usta denedi, olmadı.', .40), ('Yine denedi, olmadı.', .55), ('Sonra en gösterişsizini denedi.', .35), ('Kapı aralandı.', 0)], .55),
 ('kapan', .15, [('Doğru anahtarı bulmuştu.', .30), ('Ötekiler artık bu kapı için sahteydi.', .35), ('Ama onları bırakmadı.', .35), ('Kapı geri kapandı.', 0)], .75),
 ('hak', .20, [('Gerçeğin adı hak,', 1.3), ('sahtenin adı batıl.', 1.2), ('İkisi karşılaşınca ne olur?', .45), ('Allah buyuruyor:', 0)], .20),
 ('meal', .15, [('“Hayır, biz hakkı batılın üzerine atarız da', .12), ('beynini parçalar.', .35), ('Bir de bakarsın yok olup gitmiş. …”', 0)], 2.1),
 ('kurdele', .10, [('Geriye tek anahtar kaldı.', .8), ('Ona bir kurdele bağladı;', .30), ('bir daha parlayana kanmasın diye.', 0)], .50),
 ('kapilar', .10, [('Bu kapıyı deneye deneye açtı.', .35), ('Ama hayatta milyonlarca kapı var.', .9), ('Onları nasıl açarsın?', 0)], 1.5),
 ('cevap', .10, [('Tek tek denemeye ömür yetmez.', .35), ('Ama aradığın anahtar hep aynı:', .25), ('hak.', .80), ('Bir dostta, bir işte, bir haberde', .15), ('önce şunu sor:', 1.0), ('Bu gerçek mi,', .30), ('yoksa sadece parlıyor mu?', 0)], .80),
 ('son', .20, [('Peki senin elindeki hangisi?', 0)], 1.9)]
BOS = .43; TAM = {'meal': 2.0, 'kapilar': 1.2, 'son': 1.4}   # boşluklar 60 sn'ye göre kısılır; meal, soru ve son sorunun kalışı kısılmaz
t = 0; S = {'fps': 30, 'scenes': {}, 'L': {}, 'K': {}}; n = 0
for ad, g, L, son in A:
    b = t; t += g * BOS; S['L'][ad], S['K'][ad] = [], []
    for c, ara in L:
        w = c.split(); h = [hece(x) for x in w]
        if V: sure, k = V[n]['s'], V[n]['k']
        else: sure = sum(h) / 6.5 + .12 * (c.count(',') - c.endswith(',')) + .1; k = [round(sure * sum(h[:i]) / sum(h), 3) for i in range(len(w))]
        S['L'][ad].append([round(t, 3), round(t + sure, 3)]); S['K'][ad].append([[x, round(t + q, 3)] for x, q in zip(w, k)]); t += sure + ara * BOS; n += 1
    t += TAM.get(ad, son * BOS); S['scenes'][ad] = [round(b, 3), round(t, 3)]
S['scenes']['logo'] = [round(t, 3), round(t + 2.3, 3)]; S['duration'] = round((t + 2.3) * 30) / 30
L = S['L']; B = lambda a: S['scenes'][a][0]; Z = lambda a: S['scenes'][a][1]; N = [1.13, .5, .5]; kes = lambda a, i: round(L[a][i][0] - .12, 3)
kl = lambda a, b, s0, s1, z0, z1=None: dict(a=round(a, 3), b=round(b, 3), s=[s0, s1], z=[z0, z1 or z0])
at = S['K']['meal'][0][-1][1]   # "atarız da"daki "da": anahtar altınlara değer
S['kl'] = [
 kl(0, B('dene'), 1.80, 2.92, [1.36, .375, .583], [1.42, .365, .532]),
 kl(B('dene'), kes('dene', 1), 3.06, 4.02, N, [1.2, .6, .47]), kl(kes('dene', 1), kes('dene', 2), 4.25, 5.95, [1.2, .6, .47], [1.25, .6, .5]),
 kl(kes('dene', 2), kes('dene', 3), 8.60, 10.0, N, [1.2, .6, .47]), kl(kes('dene', 3), B('kapan'), 10.0, 10.72, [1.2, .6, .47], [1.26, .65, .46]),
 kl(B('kapan'), kes('kapan', 1), 10.80, 11.10, N, [1.18, .45, .482]), kl(kes('kapan', 1), kes('kapan', 2), 10.90, 11.18, [1.75, .55, .68], [1.95, .58, .71]),
 kl(kes('kapan', 2), kes('kapan', 3) + .15, 11.14, 11.40, N, [1.2, .5, .478]), kl(kes('kapan', 3) + .15, B('hak'), 11.40, 12.20, [1.2, .5, .478], N),
 kl(B('hak'), kes('hak', 1), 12.20, 12.50, [1.25, .44, .46], [1.6, .34, .37]), kl(kes('hak', 1), kes('hak', 2), 12.50, 12.90, [1.6, .55, .655], [1.75, .56, .69]),
 kl(kes('hak', 2), B('meal'), 13.05, 13.38, [1.35, .5, .59], [1.25, .5, .56]),
 kl(B('meal'), at + .12, 13.38, 13.82, [1.25, .5, .56], N), kl(at + .12, L['meal'][2][0], 15.60, 16.15, N, [1.15, .5, .52]), kl(L['meal'][2][0], B('kurdele'), 16.15, 18.0, [1.15, .5, .52], [1.2, .5, .53]),
 kl(B('kurdele'), kes('kurdele', 1), 18.0, 18.6, [1.2, .5, .53], [1.35, .5, .55]), kl(kes('kurdele', 1), kes('kurdele', 2), 19.08, 20.15, N, [1.25, .45, .542]), kl(kes('kurdele', 2), B('kapilar'), 20.15, 20.85, [1.25, .45, .542], [1.13, .5, .5]),
 kl(B('kapilar'), L['kapilar'][1][0], 20.85, 21.90, N, N), kl(L['kapilar'][1][0], L['kapilar'][2][0], 21.90, 23.05, N, N), kl(L['kapilar'][2][0], B('cevap'), 23.05, 23.60, N, [1.3, .6, .5]),
 kl(B('cevap'), kes('cevap', 1), 4.45, 5.75, [1.25, .6, .48], [1.3, .62, .48]), kl(kes('cevap', 1), kes('cevap', 3), 23.30, 23.70, [1.3, .6, .5], [1.75, .68, .55]),
 kl(kes('cevap', 3), kes('cevap', 5), 23.60, 23.90, [1.9, .5, .47], [1.9, .70, .47]), kl(kes('cevap', 5), kes('cevap', 6), 18.1, 18.5, [1.35, .5, .55], [1.5, .5, .57]), kl(kes('cevap', 6), B('son'), 6.30, 7.45, [1.25, .5, .5], [1.4, .48, .53]),
 kl(B('son'), B('logo') + .3, 12.25, 12.95, N, [1.22, .5, .475])]
# altyazı sayfaları: en çok iki satır; *vurgu*; yer: alt / gok (aydınlık gökyüzü, koyu yazı) / ust
P = [('kanca', 'ust', ['Onlarca *altın* anahtar.', 'Ama kapı hâlâ *kapalı.*']),
 ('dene', 'alt', ['Usta denedi, *olmadı.*', 'Yine denedi, *olmadı.*', '|', 'Sonra en', '*gösterişsizini* denedi.', '|', 'Kapı *aralandı.*']),
 ('kapan', 'alt', ['Doğru anahtarı *bulmuştu.*', '>ust', 'Ötekiler artık', 'bu kapı için *sahteydi.*', '>alt', 'Ama onları *bırakmadı.*', 'Kapı geri *kapandı.*']),
 ('hak', 'alt', ['Gerçeğin adı *hak,*', '>ust', 'sahtenin adı *batıl.*', '>alt', 'İkisi karşılaşınca', '*ne olur?*', '|', 'Allah buyuruyor:']),
 ('kurdele', 'alt', ['Geriye *tek anahtar* kaldı.', '|', 'Ona bir *kurdele* bağladı;', '|', 'bir daha *parlayana*', 'kanmasın diye.']),
 ('kapilar', 'alt', ['Bu kapıyı', '*deneye deneye* açtı.', '|', 'Ama hayatta', '*milyonlarca kapı* var.', '>soru', 'Onları', '*nasıl açarsın?*']),
 ('cevap', 'alt', ['Tek tek denemeye', '*ömür yetmez.*', '>soru', 'Ama aradığın', 'anahtar hep aynı:', '>hak', '*hak.*', 'Bir *dostta,* bir *işte,* bir *haberde*', 'önce şunu sor:', '>ust', 'Bu *gerçek* mi,', 'yoksa *sadece parlıyor* mu?']),
 ('son', 'buyuk', ['Peki senin elindeki', '*hangisi?*'])]
S['yazi'] = []
for ad, yer, Y in P:
    W = [x for c in S['K'][ad] for x in c]; i = 0; say = [[yer, []]]
    for y in Y:
        if y[0] in '|>': say.append([y[1:] or say[-1][0], []]); continue
        em, sat = False, []
        for w in y.split():
            if w[0] == '*': em = True
            c = w.replace('*', ''); assert c == W[i][0], (ad, c, W[i]); sat.append([c, em, round(W[i][1] - .08, 3)]); i += 1
            if w.endswith('*'): em = False
        say[-1][1].append(sat)
    assert i == len(W), (ad, i, len(W))
    for j, (y, s) in enumerate(say):
        t1 = say[j + 1][1][0][0][2] - .22 if j + 1 < len(say) else Z(ad) - .1; S['yazi'].append({'ad': ad, 'yer': y, 'satir': s, 't1': round(t1, 3)})
S['yazi'][0]['satir'] = [[[w, e, -1] for w, e, q in S['yazi'][0]['satir'][0]], S['yazi'][0]['satir'][1]]   # ilk karede yazı hazır
json.dump(S, open(f'{H}/src/score.json', 'w'), ensure_ascii=False, indent=1)
print('TOPLAM', round(S['duration'], 2), '(Cem)' if V else '(tahmini)'); print({a: b for a, b in S['scenes'].items()})
for c in S['kl']: print(f"{c['a']:6.2f}-{c['b']:6.2f}  kaynak {c['s'][0]}-{c['s'][1]}  {(c['b'] - c['a']) / (c['s'][1] - c['s'][0]):.1f}x yavaş")
