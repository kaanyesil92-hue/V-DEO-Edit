"""Enbiyâ 11 (senaryo v6): seslendirme (audio/kanca1.mp3) üzerinden zamanlama -> src/score.json.
Ses cümle cümle kesilir (cut a-b), ilk kelimesi 'say' anında duyulacak şekilde yerleştirilir.
Henüz kaydedilmemiş yeni cümleler 'yer tutucu' olarak tahmini süreyle yerleştirilir (ses yok, altyazı var)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(H, 'src', 'score.json'), encoding='utf-8'))

# sahne süreleri (sn) ve hız çarpanı
ORDER = [('arcade', 4.9), ('crack', 2.7), ('rule', 2.55), ('warn', 8 / 1.4), ('fines', 8.0), ('zulum', 6.6),
         ('kim', 3.8), ('crash', 2.5), ('ride', 2.7), ('hospital', 3.3), ('town', 14.2), ('ayet', 11.2), ('end', 4.0)]
SPEED = {'warn': 1.4}
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
A = lambda k, x=0.0: round(sc[k][0] + x, 3)
Wn = lambda x: A('warn', x / SPEED['warn'])  # warn sahnesinin kendi (hızlandırılmamış) zamanı

# ses parçaları: ad, kesim [a,b], kayıttaki ilk/son kelime, videoda ilk kelime anı, efekt
CH = [
    ('A1', 0.00, 2.80, 0.00, 2.72, A('arcade', 0.0)),
    ('A2', 2.90, 5.25, 2.98, 5.14, A('arcade', 2.85)),
    ('B', 5.40, 7.70, 5.50, 7.48, A('crack', 0.55)),
    ('C', 7.80, 10.15, 7.90, 9.88, A('rule', 0.1)),
    ('D', 10.25, 13.55, 10.30, 13.38, A('warn', 0.25)),
    ('E1', 13.65, 15.20, 13.72, 15.06, A('fines', 0.3)),
    ('E2', 15.30, 17.35, 15.44, 17.18, A('fines', 2.0)),
    ('E3', 17.40, 19.05, 17.54, 18.82, A('fines', 4.2)),
    ('G', 24.60, 26.40, 24.70, 26.22, A('hospital', 0.6), 'inner'),
    ('H2', 30.00, 32.55, 30.12, 32.36, A('town', 8.55)),
    ('H3', 32.60, 35.50, 32.70, 35.36, A('town', 11.1)),
    ('I', 35.60, 39.10, 35.70, 38.92, A('ayet', 0.1)),
    ('J1', 39.15, 42.50, 39.30, 42.38, A('ayet', 3.6)),
    ('J2', 42.55, 46.00, 42.68, 45.84, A('ayet', 6.98)),
    ('K1', 46.10, 48.40, 46.22, 48.16, A('end', 0.1)),
    ('K2', 48.50, 49.55, 48.64, 49.26, A('end', 2.25)),
]
# henüz kaydedilmemiş cümleler: ad, tahmini süre, videoda başlangıç
NEW = [
    ('N1', 1.8, A('zulum', 0.3)),   # Oysa yol, onların hakkıydı.
    ('N2', 3.0, A('zulum', 2.3)),   # Hakları olan yolu vermeyerek onlara zulmetti.
    ('N5', 3.3, A('kim', 0.3)),     # Ama o ders almadı… Önündeki duvarı görmedi.
    ('N3', 3.9, A('town', 0.25)),   # Önce biri yapar… Sonra arkasındaki "Herkes yapıyor" der.
    ('N4', 3.9, A('town', 4.4)),    # Herkes hakkı alınca, kimsenin hakkı kalmaz. Yol kilitlenir.
]
vo = []; span = {}
for c in CH:
    n, a, b, w0, w1, say = c[:6]
    at = say - (w0 - a)
    v = {'name': n, 'a': a, 'b': b, 'at': round(max(0, at), 3)}
    if len(c) > 6: v['fx'] = c[6]
    vo.append(v)
    span[n] = (say, say + (w1 - w0))
for n, d, say in NEW:
    span[n] = (say, say + d)

HOOK_END = 1.6
def cap(text, names, first=False, **kw):
    c = {'t0': HOOK_END if first else round(span[names[0]][0] - 0.1, 2), 't1': round(span[names[-1]][1] + 0.3, 2), 'text': text}
    c.update(kw); return c
caps = [
    cap('Atari oyununda makas atarsın, puan toplarsın. Çarparsan… baştan başlarsın.', ['A1', 'A2'], True),
    cap('Ama hayat, atari oyunu gibi değildir.', ['B']),
    cap('Önce uyarı gelir… sonra ceza.', ['C']),
    cap('Korna, selektör… O duymaz, müziği açar.', ['D']),
    cap('Sonra cezalar kesilir. Biri, ikisi, üçü… Ambulansa bile yol vermez.', ['E1', 'E2', 'E3']),
    cap('Oysa yol, onların hakkıydı.', ['N1'], pending=True),
    cap('Hakları olan yolu vermeyerek onlara zulmetti.', ['N2'], pending=True),
    cap('Ama o ders almadı… Önündeki duvarı görmedi.', ['N5'], pending=True),
    cap('Evet… zalimmişim.', ['G'], inner=True),
    cap('Önce biri yapar… Sonra arkasındaki “Herkes yapıyor” der.', ['N3'], pending=True),
    cap('Herkes hakkı alınca, kimsenin hakkı kalmaz. Yol kilitlenir.', ['N4'], pending=True),
    cap('Hiçbir topluluk uyarılmadan helak olmadı.', ['H2']),
    cap('Ama onlar öğüt almadılar, ders çıkarmadılar.', ['H3']),
    cap('İşte böyle topluluklar için Enbiyâ sûresinde şöyle buyrulur:', ['I']),
    cap('Peki azabı hissedince ne yaptılar?', ['K1']),
]
for i in range(len(caps) - 1):
    caps[i]['t1'] = min(caps[i]['t1'], caps[i + 1]['t0'] - 0.05)
hook = {'t0': 0.0, 't1': HOOK_END, 'text': 'Hayat atari olsaydı…'}

# meal kelimeleri: kayıttaki başlangıçlar -> âyet sahnesine göre yerel zaman
W = json.load(open(os.path.join(H, 'audio', 'kanca1-words.json'), encoding='utf-8'))
def wt(word_rec_t, chunk):
    n, a, b, w0, w1, say = [c for c in CH if c[0] == chunk][0][:6]
    return round(say + (word_rec_t - w0) - sc['ayet'][0], 3)
mw = [w for w in W if 39.2 <= w[0] < 46.0]
starts = [w[0] for w in mw if w[2] != 'etmekte']  # "zulm etmekte" -> tek kelime
assert len(starts) == 15, (len(starts), mw)
meal_t = [wt(x, 'J1' if x < 42.5 else 'J2') for x in starts]
meal_ref_t = round(span['J2'][1] + 0.15 - sc['ayet'][0], 3)

TOWN_OLD = 4.8  # 9c: eski kasaba yolu sahnesi, yerel zaman = t - TOWN_OLD
E = lambda k, x, kind, **kw: {'t': A(k, x), 'k': kind, **kw}
sfx = [E('arcade', x, 'coin') for x in (0.5, 1.2, 1.9, 2.5)] + [
    E('arcade', 2.9, 'boom8'), E('arcade', 3.15, 'gameover'),
    E('arcade', 3.6, 'blip'), E('arcade', 3.95, 'blip'), E('arcade', 4.3, 'blip'),
    E('crack', 0.35, 'glass'),
    E('rule', 0.22, 'whoosh'), E('rule', 1.45, 'whoosh'),
    # uyarılar: sollama + sıra kesme; plaka söner
    {'t': Wn(1.5), 'k': 'horn'}, {'t': Wn(1.8), 'k': 'horn'}, {'t': Wn(2.5), 'k': 'off'}, {'t': Wn(2.7), 'k': 'warn'},
    {'t': Wn(4 + 1.9), 'k': 'horn'}, {'t': Wn(4 + 2.0), 'k': 'off'}, {'t': Wn(4 + 2.1), 'k': 'horn2'}, {'t': Wn(4 + 2.4), 'k': 'warn'},
    E('fines', 0.5, 'snap'), E('fines', 1.05, 'paper'), E('fines', 1.6, 'whoosh'), E('fines', 2.2, 'thud'),
    E('fines', 2.1, 'snap'), E('fines', 2.4, 'paper'), E('fines', 2.5, 'whoosh'), E('fines', 2.8, 'thud'),
    E('fines', 2.75, 'snap'), E('fines', 3.0, 'paper'), E('fines', 3.1, 'whoosh'), E('fines', 3.5, 'thud'),
    E('fines', 4.0, 'siren', len=4.0), E('fines', 6.35, 'off'),
    # zulüm: donma, VERMEDİ damgaları (cümle bitince), ZALİM etiketi
    E('zulum', 0.0, 'freeze'), E('zulum', 5.35, 'stamp'), E('zulum', 5.6, 'stamp'), E('zulum', 5.85, 'stamp'), E('zulum', 6.1, 'thud'),
    E('kim', 0.0, 'whoosh'),
    E('crash', 0.5, 'crash'), E('crash', 1.7, 'nocont'),
    # 2. siren: onu taşıyan ambulans
    E('ride', 0.0, 'siren', len=2.7, rise=0.9),
    E('hospital', 0.15, 'beep'), E('hospital', 1.05, 'beep'), E('hospital', 1.95, 'beep'), E('hospital', 2.85, 'beep'),
    # 9a: önce biri, sonra arkasındaki, sonra herkes
    E('town', 1.55, 'horn'), E('town', 1.75, 'off'),
    E('town', 3.0, 'horn'), E('town', 3.25, 'off'),
    E('town', 3.6, 'off'), E('town', 3.9, 'off'), E('town', 4.15, 'horn'), E('town', 4.25, 'horn2'),
    # 9b: kilit
    E('town', 4.35, 'whoosh'),
    E('town', 5.8, 'horn'), E('town', 6.0, 'horn2'), E('town', 6.2, 'horn'), E('town', 6.35, 'horn'), E('town', 6.5, 'horn2'),
    E('town', 6.65, 'horn'), E('town', 6.8, 'horn'), E('town', 6.9, 'horn2'), E('town', 7.0, 'horn'),
    E('town', 8.45, 'whoosh'),
    E('town', TOWN_OLD + 8.8, 'deep'), E('town', TOWN_OLD + 9.0, 'freeze'),
    E('ayet', meal_t[5], 'rumble'),
    E('ayet', meal_t[10] + 0.2, 'chime'), E('ayet', meal_t[10] + 0.7, 'chime'), E('ayet', meal_t[10] + 1.2, 'chime'),
    E('end', 1.6, 'blip'), E('end', 3.0, 'bell'),
]
mus = {  # müzik seviyesi basamakları (araba teybi) ve sessizlikler
    'stereoSteps': [Wn(3.2), Wn(6.6), A('fines', 6.82)],
    'crackMute': [A('crack', 0.35), A('crack', 1.25)],
    'jamMute': [A('town', 7.15), A('town', 8.4)],
}
S.update({'fps': 30, 'duration': DUR, 'scenes': sc, 'speed': SPEED, 'captions': caps, 'hook': hook, 'sfx': sorted(sfx, key=lambda e: e['t']),
          'vo': vo, 'voFile': 'audio/kanca1.mp3', 'mealTimes': meal_t, 'mealRefT': meal_ref_t, 'music': mus, 'townOld': TOWN_OLD})
S.pop('score', None)
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for k, v in sc.items(): print(f'  {k:9s} {v[0]:6.2f}–{v[1]:6.2f}')
for c in caps: print(c)
print('meal', meal_t, 'ref', meal_ref_t)
