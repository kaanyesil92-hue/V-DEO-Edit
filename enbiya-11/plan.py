"""Enbiyâ 11: seslendirme (audio/kanca1.mp3) üzerinden zamanlama -> src/score.json.
Ses cümle cümle kesilir (cut a-b), ilk kelimesi 'say' anında duyulacak şekilde yerleştirilir."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(H, 'src', 'score.json'), encoding='utf-8'))

# sahne süreleri (sn) ve hız çarpanı
ORDER = [('arcade', 4.9), ('crack', 2.7), ('rule', 2.55), ('warn', 6.4), ('fines', 8.0), ('freeze', 5.3),
         ('crash', 2.5), ('confess', 2.6), ('town', 9.5), ('ayet', 11.2), ('end', 3.9)]
SPEED = {'warn': 1.25}
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
A = lambda k, x=0.0: round(sc[k][0] + x, 3)

# ses parçaları: ad, kesim [a,b], kayıttaki ilk/son kelime, videoda ilk kelime anı
CH = [
    ('A1', 0.00, 2.80, 0.00, 2.72, A('arcade', 0.0)),
    ('A2', 2.90, 5.25, 2.98, 5.14, A('arcade', 2.85)),
    ('B', 5.40, 7.70, 5.50, 7.48, A('crack', 0.55)),
    ('C', 7.80, 10.15, 7.90, 9.88, A('rule', 0.1)),
    ('D', 10.25, 13.55, 10.30, 13.38, A('warn', 0.25)),
    ('E1', 13.65, 15.20, 13.72, 15.06, A('fines', 0.3)),
    ('E2', 15.30, 17.35, 15.44, 17.18, A('fines', 2.0)),
    ('E3', 17.40, 19.05, 17.54, 18.82, A('fines', 4.2)),
    ('F1', 19.10, 21.85, 19.18, 21.56, A('freeze', 0.3)),
    ('F2', 21.95, 24.50, 22.08, 24.26, A('freeze', 2.95)),
    ('G', 24.60, 26.40, 24.70, 26.22, A('confess', 0.25)),
    ('H1', 26.50, 29.95, 26.66, 29.82, A('town', 0.2)),
    ('H2', 30.00, 32.55, 30.12, 32.36, A('town', 4.1)),
    ('H3', 32.60, 35.50, 32.70, 35.36, A('town', 6.6)),
    ('I', 35.60, 39.10, 35.70, 38.92, A('ayet', 0.1)),
    ('J1', 39.15, 42.50, 39.30, 42.38, A('ayet', 3.6)),
    ('J2', 42.55, 46.00, 42.68, 45.84, A('ayet', 6.98)),
    ('K1', 46.10, 48.40, 46.22, 48.16, A('end', 0.1)),
    ('K2', 48.50, 49.55, 48.64, 49.26, A('end', 2.25)),
]
vo = []; span = {}
for n, a, b, w0, w1, say in CH:
    at = say - (w0 - a)
    vo.append({'name': n, 'a': a, 'b': b, 'at': round(max(0, at), 3)})
    span[n] = (say, say + (w1 - w0))

def cap(text, names, first=False):
    return {'t0': 0.0 if first else round(span[names[0]][0] - 0.1, 2), 't1': round(span[names[-1]][1] + 0.3, 2), 'text': text}
caps = [
    cap('Atari oyununda makas atarsın, puan toplarsın. Çarparsan… baştan başlarsın.', ['A1', 'A2'], True),
    cap('Ama hayat, atari oyunu gibi değildir.', ['B']),
    cap('Önce uyarı gelir… sonra ceza.', ['C']),
    cap('Korna, selektör… O duymaz, müziği açar.', ['D']),
    cap('Sonra cezalar kesilir. Biri, ikisi, üçü… Ambulansa bile yol vermez.', ['E1', 'E2', 'E3']),
    cap('Bunun adı zulüm: başkasının hakkını yemek.', ['F1']),
    cap('Ama o hâlâ “Kim soracak?” diyordu.', ['F2']),
    cap('Evet… zalimmişim.', ['G']),
    cap('Böyle insanlar çoğalınca, bütün bir topluluk aynı yola girer.', ['H1']),
    cap('Hiçbir topluluk uyarılmadan helak olmadı.', ['H2']),
    cap('Ama onlar öğüt almadılar, ders çıkarmadılar.', ['H3']),
    cap('İşte böyle topluluklar için Enbiyâ sûresinde şöyle buyrulur:', ['I']),
    cap('Peki azabı hissedince ne yaptılar?', ['K1']),
]
for i in range(len(caps) - 1):
    caps[i]['t1'] = min(caps[i]['t1'], caps[i + 1]['t0'] - 0.05)

# meal kelimeleri: kayıttaki başlangıçlar -> âyet sahnesine göre yerel zaman
W = json.load(open(os.path.join(H, 'audio', 'kanca1-words.json'), encoding='utf-8'))
def wt(word_rec_t, chunk):
    n, a, b, w0, w1, say = [c for c in CH if c[0] == chunk][0]
    return round(say + (word_rec_t - w0) - sc['ayet'][0], 3)
mw = [w for w in W if 39.2 <= w[0] < 46.0]
starts = [w[0] for w in mw if w[2] != 'etmekte']  # "zulm etmekte" -> tek kelime
assert len(starts) == 15, (len(starts), mw)
meal_t = [wt(x, 'J1' if x < 42.5 else 'J2') for x in starts]
meal_ref_t = round(span['J2'][1] + 0.15 - sc['ayet'][0], 3)

hud = [{'t': A('warn', 2.0), 'add': 200}, {'t': A('warn', 4.8), 'add': 300}, {'t': A('fines', 6.35), 'add': 500}]
E = lambda k, x, kind: {'t': A(k, x), 'k': kind}
sfx = [E('arcade', x, 'coin') for x in (0.5, 1.2, 1.9, 2.5)] + [
    E('arcade', 2.9, 'boom8'), E('arcade', 3.15, 'gameover'),
    E('arcade', 3.6, 'blip'), E('arcade', 3.95, 'blip'), E('arcade', 4.3, 'blip'),
    E('crack', 0.35, 'glass'),
    E('rule', 0.25, 'sign'), E('rule', 0.9, 'sign'), E('rule', 1.5, 'sign2'),
    E('warn', 1.2, 'horn'), E('warn', 1.44, 'horn'), E('warn', 2.0, 'lose'), E('warn', 2.16, 'warn'),
    E('warn', 4.72, 'horn'), E('warn', 4.8, 'lose'), E('warn', 4.88, 'horn2'), E('warn', 5.04, 'horn'), E('warn', 5.12, 'warn'), E('warn', 5.2, 'horn'),
    E('fines', 0.5, 'snap'), E('fines', 1.05, 'paper'), E('fines', 1.6, 'whoosh'), E('fines', 2.2, 'thud'),
    E('fines', 2.1, 'snap'), E('fines', 2.4, 'paper'), E('fines', 2.5, 'whoosh'), E('fines', 2.8, 'thud'),
    E('fines', 2.75, 'snap'), E('fines', 3.0, 'paper'), E('fines', 3.1, 'whoosh'), E('fines', 3.5, 'thud'),
    E('fines', 4.0, 'siren'), E('fines', 6.35, 'lose'),
    E('freeze', 0.0, 'freeze'), E('freeze', 0.4, 'stamp'), E('freeze', 1.2, 'whoosh'), E('freeze', 2.1, 'thud'),
    E('crash', 0.5, 'crash'), E('crash', 1.7, 'nocont'),
    E('town', 0.4, 'horn'), E('town', 0.8, 'horn2'), E('town', 1.2, 'horn'), E('town', 1.7, 'horn'), E('town', 2.1, 'horn2'),
    E('town', 8.8, 'deep'), E('town', 9.0, 'freeze'),
    E('ayet', meal_t[5], 'rumble'),
    E('ayet', meal_t[10] + 0.2, 'chime'), E('ayet', meal_t[10] + 0.7, 'chime'), E('ayet', meal_t[10] + 1.2, 'chime'),
    E('end', 2.8, 'bell'),
]
mus = {  # müzik seviyesi basamakları (araba teybi) ve sessizlikler
    'stereoSteps': [A('warn', 2.56), A('warn', 5.28), A('fines', 6.82)],
    'crackMute': [A('crack', 0.35), A('crack', 1.25)],
}
S.update({'fps': 30, 'duration': DUR, 'scenes': sc, 'speed': SPEED, 'captions': caps, 'score': hud, 'sfx': sorted(sfx, key=lambda e: e['t']),
          'vo': vo, 'voFile': 'audio/kanca1.mp3', 'mealTimes': meal_t, 'mealRefT': meal_ref_t, 'music': mus})
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for c in caps: print(c)
print('meal', meal_t, 'ref', meal_ref_t)
