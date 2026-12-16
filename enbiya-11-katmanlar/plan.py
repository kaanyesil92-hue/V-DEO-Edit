"""Enbiyâ 11 · Toprağın altındakiler (senaryo v2.1): zamanlama -> src/score.json.
Kayıtlı ses: meal ve "Devam edecek" (../enbiya-11/audio/kanca1.mp3, trafik videosunun kaydı).
Diğer cümleler henüz kaydedilmedi: tahmini süreyle altyazı olarak yer alır (pending)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))

ORDER = [('hook', 5.8), ('merak', 5.4), ('kayip', 6.2), ('katman', 7.4), ('gez', 6.8),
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
    cap('kayip', 0.2, 2.6, 'Sonra Göbekli Tepe toprağın altında kayboldu.', pending=True),
    cap('kayip', 3.0, 5.4, 'başkaları geldi.', kind='echo', lead='Onlardan sonra…', leadT=A('kayip', 3.0), pending=True),
    cap('katman', 0.2, 2.0, 'Bu topraklarda hep böyle oldu.', pending=True),
    cap('katman', 2.3, 4.6, 'Truva’da kazdıkça şehrin altından şehir çıktı.', pending=True),
    cap('katman', 4.9, 7.1, 'Efes, toprağın altından yeniden doğdu.', pending=True),
    cap('gez', 0.2, 3.2, 'Bugün bilet alıp geziyoruz, fotoğraf çekip çıkıyoruz.', pending=True),
    cap('gez', 3.4, 4.55, 'Ama hiç sormuyoruz:', pending=True),
    cap('gez', 4.75, 6.7, 'Bu toprakların altındakiler kimdi?', pending=True),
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
sfx = [
    E('hook', 0.0, 'deep'), E('hook', 1.45, 'shimmer'), E('hook', 3.12, 'thud'), E('hook', 3.15, 'deep'),
    E('merak', 0.35, 'stone'), E('merak', 0.85, 'stone'), E('merak', 1.35, 'stone'),
    E('merak', 1.75, 'chisel'), E('merak', 1.95, 'chisel'), E('merak', 2.15, 'chisel'), E('merak', 2.35, 'chisel'),
    E('merak', 5.25, 'chime'),
    E('kayip', 0.25, 'soil', len=2.3), E('kayip', 2.7, 'whoosh'), E('kayip', 2.95, 'shimmer'),
    E('kayip', 4.1, 'knock'), E('kayip', 4.3, 'knock'), E('kayip', 4.5, 'knock'),
    E('kayip', 5.0, 'soil', len=0.9), E('kayip', 5.75, 'ting'),
    E('katman', 0.25, 'knock'), E('katman', 0.45, 'soil', len=0.4), E('katman', 0.95, 'knock'), E('katman', 1.15, 'soil', len=0.4),
    E('katman', 1.65, 'knock'), E('katman', 1.8, 'knock'),
    E('katman', 2.1, 'ting'), E('katman', 4.72, 'ting'),
    E('gez', 0.35, 'turn'), E('gez', 0.9, 'shutter'), E('gez', 1.5, 'shutter'), E('gez', 2.1, 'shutter'), E('gez', 2.55, 'shutter'),
    E('gez', 3.0, 'shutter'), E('gez', 4.62, 'deep'),
    E('ayet', meal_t[5] + 0.05, 'rumble'),
    E('ayet', meal_t[10] + 0.1, 'chime'), E('ayet', meal_t[12], 'chime'), E('ayet', meal_t[13] + 0.2, 'chime'),
    E('sessiz', 0.9, 'shimmer'),
    E('end', 0.1, 'whoosh'), E('end', 5.55, 'bell'),
]
mus = {'mute': [A('gez', 4.62), A('ayet', 0.4)]}

S = {'fps': 30, 'duration': DUR, 'scenes': sc, 'captions': caps, 'sfx': sorted(sfx, key=lambda e: e['t']),
     'vo': vo, 'voFile': '../enbiya-11/audio/kanca1.mp3', 'mealTimes': meal_t, 'mealRefT': meal_ref_t,
     'mealRef': '(Enbiyâ, 11)', 'music': mus}
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for k, v in sc.items(): print(f'  {k:8s} {v[0]:6.2f}–{v[1]:6.2f}')
print('meal', meal_t, 'ref', meal_ref_t)
