"""Enbiyâ 11 · Toprağın altındakiler (senaryo v2.2): zamanlama -> src/score.json.
Kayıtlı ses: meal ve "Devam edecek" (../enbiya-11/audio/kanca1.mp3, trafik videosunun kaydı).
Diğer cümleler henüz kaydedilmedi: tahmini süreyle altyazı olarak yer alır (pending)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))

ORDER = [('hook', 5.8), ('merak', 5.4), ('kayip', 4.0), ('diger', 8.4), ('gez', 9.4),
         ('ayet', 11.4), ('sessiz', 1.8), ('end', 7.0)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
A = lambda k, x=0.0: round(sc[k][0] + x, 3)

# kayıtlı parçalar: ad, kesim [a,b], kayıttaki ilk/son kelime, videoda ilk kelime anı
MEAL_SAY = 3.9
CH = [
    ('J', 39.15, 46.00, 39.30, 45.84, A('ayet', MEAL_SAY)),
    ('K2', 48.50, 49.55, 48.64, 49.26, A('end', 4.8)),
]
vo = [{'name': n, 'a': a, 'b': b, 'at': round(say - (w0 - a), 3)} for n, a, b, w0, w1, say in CH]

# altyazılar (yerel zamanlar). pending: kaydı yok. kind: hook (kanca kutusu), echo (altın "Onlardan sonra")
def cap(k, t0, t1, text, **kw):
    return {'t0': A(k, t0), 't1': A(k, t1), 'text': text, **kw}
caps = [
    cap('hook', 0.15, 3.1, 'Göbekli Tepe, Mısır piramitlerinden 7.000 yıl önce yapıldı…', kind='hook', pending=True),
    cap('hook', 3.3, 5.6, '…ama yapanların adını bile bilmiyoruz.', pending=True),
    cap('merak', 0.2, 2.6, 'Tonlarca taşı dikip üstlerine hayvanlar kazıdılar.', pending=True),
    cap('merak', 2.8, 5.2, 'Ama geride tek bir isim bırakmadılar.', pending=True),
    cap('kayip', 0.2, 2.7, 'Sonra Göbekli Tepe toprağın altında kayboldu.', pending=True),
    cap('diger', 0.2, 3.0, 'Efes de, daha nice antik şehir de toprağın altında kaldı.', pending=True),
    cap('diger', 3.2, 4.2, 'Onlar gitti…', pending=True),
    cap('diger', 4.5, 8.0, 'yeni insanlar, yeni medeniyetler geldi.', kind='echo', pending=True),
    cap('gez', 0.2, 2.5, 'Binlerce yıl sonra toprağın altından yeniden çıkarıldılar.', pending=True),
    cap('gez', 2.8, 5.8, 'Bugün bilet alıp geziyoruz, fotoğraf çekip çıkıyoruz.', pending=True),
    cap('gez', 6.0, 7.15, 'Ama hiç sormuyoruz:', pending=True),
    cap('gez', 7.35, 9.3, 'Bu toprakların altındakiler kimdi?', pending=True),
    cap('ayet', 0.2, 3.55, 'Kur’an’da, adları verilmeyen nice memleket için şöyle buyrulur:', pending=True),
    cap('end', 0.2, 3.0, 'Peki bu memleketlere azap geldiğinde ne yaptılar?', pending=True),
    cap('end', 3.1, 4.5, 'Sonraki âyet anlatıyor…', pending=True),
]

# meal kelimeleri (kayıttaki başlangıçlar) -> âyet sahnesine göre yerel zaman
W = json.load(open(os.path.join(H, '..', 'enbiya-11', 'audio', 'kanca1-words.json'), encoding='utf-8'))
mw = [w for w in W if 39.2 <= w[0] < 46.0 and w[2] != 'etmekte']  # "zulm etmekte" -> tek kelime
assert len(mw) == 15, mw
meal_t = [round(MEAL_SAY + (w[0] - 39.30), 3) for w in mw]
meal_ref_t = round(MEAL_SAY + (45.84 - 39.30) + 0.15, 3)

E = lambda k, x, kind, **kw: {'t': A(k, x), 'k': kind, **kw}
G = 2.6  # gezenler: kazı bölümünün süresi (yüzey sahnesi bundan sonra başlar)
sfx = [
    E('hook', 0.0, 'deep'), E('hook', 1.45, 'shimmer'), E('hook', 3.12, 'thud'), E('hook', 3.15, 'deep'),
    E('merak', 0.35, 'stone'), E('merak', 0.85, 'stone'), E('merak', 1.35, 'stone'),
    E('merak', 1.75, 'chisel'), E('merak', 1.95, 'chisel'), E('merak', 2.15, 'chisel'), E('merak', 2.35, 'chisel'),
    E('merak', 5.25, 'chime'),
    E('kayip', 0.25, 'soil', len=2.1), E('kayip', 2.85, 'ting'),
    E('diger', 0.1, 'whoosh'), E('diger', 1.0, 'soil', len=0.9), E('diger', 1.9, 'ting'),
    E('diger', 2.3, 'soil', len=0.9), E('diger', 3.15, 'ting'),
    E('diger', 4.3, 'whoosh'), E('diger', 4.5, 'shimmer'),
    E('diger', 4.65, 'knock'), E('diger', 4.85, 'knock'), E('diger', 5.05, 'knock'),
    E('diger', 6.1, 'stone'), E('diger', 7.3, 'knock'), E('diger', 7.55, 'knock'), E('diger', 7.8, 'knock'),
    E('gez', 0.4, 'soil', len=1.8), E('gez', 2.4, 'whoosh'),
    E('gez', G + 0.35, 'turn'), E('gez', G + 0.9, 'shutter'), E('gez', G + 1.5, 'shutter'), E('gez', G + 2.1, 'shutter'),
    E('gez', G + 2.55, 'shutter'), E('gez', G + 3.0, 'shutter'), E('gez', G + 4.62, 'deep'),
    E('ayet', meal_t[5] + 0.05, 'rumble'),
    E('ayet', meal_t[10] + 0.1, 'chime'), E('ayet', meal_t[11] + 0.1, 'chime'), E('ayet', meal_t[12] + 0.1, 'chime'),
    E('sessiz', 0.9, 'shimmer'),
    E('end', 0.1, 'whoosh'), E('end', 5.55, 'bell'),
]
mus = {'mute': [A('gez', G + 4.62), A('ayet', 0.4)]}

S = {'fps': 30, 'duration': DUR, 'scenes': sc, 'captions': caps, 'sfx': sorted(sfx, key=lambda e: e['t']),
     'vo': vo, 'voFile': '../enbiya-11/audio/kanca1.mp3', 'mealTimes': meal_t, 'mealRefT': meal_ref_t,
     'mealRef': '(Enbiyâ, 11)', 'music': mus, 'gezKazi': G}
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for k, v in sc.items(): print(f'  {k:8s} {v[0]:6.2f}–{v[1]:6.2f}')
print('meal', meal_t, 'ref', meal_ref_t)
