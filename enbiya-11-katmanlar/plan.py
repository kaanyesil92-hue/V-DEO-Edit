"""Enbiyâ 11 · Toprağın altındakiler (kurgu v3): zamanlama -> src/score.json.
Akış: Merak (kanca) → Toprak altı → Yeni topluluklar → İbret → Âyet → Devam edecek.
Kayıtlı ses: meal ve "Devam edecek" (../enbiya-11/audio/kanca1.mp3, Diyanet meali okunuşu).
Anlatım: audio/vo/vo_all.mp3 (ElevenLabs, "Cem - Deep documentary narrator", eleven_v4); kelime zamanları
audio/vo/vo_all-words.json. Kayıt cümle cümle kesilip sahnelere yerleştirilir (VO listesi)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))

ORDER = [('hook', 4.6), ('gomulu', 9.6), ('yeni', 4.8), ('ibret', 9.6), ('ayet', 22.5), ('end', 4.6)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
A = lambda k, x=0.0: round(sc[k][0] + x, 3)

# kayıtlı parçalar: ad, kesim [a,b], kayıttaki ilk/son kelime, videoda ilk kelime anı
# âyet sahnesi: önce Arapça tilavet (Mişârî Alafasy, everyayah.com/data/Alafasy_128kbps/021011.mp3; Whisper ile 21/11 doğrulandı),
# sonra Türkçe meal
TIL_AT, TIL_FILE = 0.5, 'audio/tilavet/Alafasy_128kbps_021011.mp3'
TIL_W = json.load(open(os.path.join(H, 'audio', 'tilavet', 'Alafasy_021011-words.json'), encoding='utf-8'))
TIL_END = 12.9
MEAL_SAY = round(TIL_AT + TIL_END + 0.5, 3)
CH = [
    ('J', 39.15, 46.00, 39.30, 45.84, A('ayet', MEAL_SAY)),
    ('K2', 48.50, 49.55, 48.64, 49.26, A('end', 1.0)),
]
vo = [{'name': n, 'a': a, 'b': b, 'at': round(say - (w0 - a), 3)} for n, a, b, w0, w1, say in CH]
# anlatım: ad, kesim [a,b], kayıttaki ilk kelime, videoda ilk kelime anı
VO = [
    ('N1', 0.00, 4.75, 0.00, A('hook', 0.1), 1.08),  # Piramitlerden … kayboldu. (%8 hızlı: "sonra" 2,58 sn)
    ('N2', 4.85, 7.20, 4.96, A('gomulu', 0.35)),   # Göbekli Tepe toprağın altında kaldı.
    ('N3', 7.30, 9.70, 7.44, A('gomulu', 2.7)),    # Sonra Efes de …
    ('N4', 9.80, 10.74, 9.92, A('gomulu', 4.95)),  # Truva…
    ('N5', 10.74, 11.78, 10.76, A('gomulu', 6.0)), # Çatalhöyük…
    ('N6', 11.78, 12.66, 11.80, A('gomulu', 7.1)), # Pompei…
    ('N7', 12.66, 13.60, 12.68, A('gomulu', 8.3)), # ve diğerleri…
    ('N8', 13.60, 15.25, 13.72, A('yeni', 0.3)),   # Bu topluluklar gitti…
    ('N9', 15.25, 16.80, 15.32, A('yeni', 2.1)),   # yerlerine yenileri geldi.
    ('N10', 16.85, 19.58, 16.96, A('ibret', 0.3)), # Buraları geziyoruz, fotoğraf çekiyoruz…
    ('N11', 19.58, 22.28, 19.64, A('ibret', 3.6)), # ama aslında … ibret almalıydık.
    ('N12', 22.28, 24.76, 22.32, A('ibret', 6.95)),# Nice medeniyet …
]
VO_FILE = 'audio/vo/vo_all.mp3'
vo.append({'name': 'TIL', 'a': 0.0, 'b': TIL_END, 'at': A('ayet', TIL_AT), 'file': TIL_FILE, 'kind': 'tilavet'})
vo += [{'name': v[0], 'a': v[1], 'b': v[2], 'at': round(v[4] - (v[3] - v[1]) / (v[5] if len(v) > 5 else 1.0), 3), 'file': VO_FILE,
        **({'tempo': v[5]} if len(v) > 5 else {})} for v in VO]

# ekrandaki cümleler (yerel zamanlar). kind: big (büyük ifade), label (yer adı). Kanca yazısı Hook sahnesinin içinde.
def cap(k, t0, t1, text, kind='big', **kw):
    return {'t0': A(k, t0), 't1': A(k, t1), 'text': text, 'kind': kind, **kw}
caps = [
    cap('gomulu', 0.25, 2.25, 'Göbekli Tepe *toprağın altında* kaldı.'),
    cap('gomulu', 2.6, 4.65, 'Sonra Efes de *toprağın altında* kaldı.'),
    cap('gomulu', 4.85, 5.85, 'TRUVA', 'label'),
    cap('gomulu', 5.95, 6.95, 'ÇATALHÖYÜK', 'label'),
    cap('gomulu', 7.05, 8.05, 'POMPEİ', 'label'),
    cap('gomulu', 8.25, 9.5, 've *diğerleri…*'),
    cap('yeni', 0.25, 1.95, 'Bu topluluklar *gitti…*'),
    cap('yeni', 2.05, 4.65, '…yerlerine *yenileri* geldi.'),
    cap('ibret', 0.25, 3.25, 'Buraları geziyoruz, *fotoğraf* çekiyoruz…'),
    cap('ibret', 3.55, 6.65, '…ama aslında buralardan *ibret* almalıydık.'),
    cap('ibret', 6.95, 9.5, '*Nice medeniyet* toprağın altında kaldı…'),
]
hook = {'kicker': 'GÖBEKLİ TEPE', 'l1': ['Piramitlerden', '7.000 yıl önce', 'yapıldı…'], 'l2': 'sonra toprağın altında kayboldu.'}

# meal kelimeleri (kayıttaki başlangıçlar) -> âyet sahnesine göre yerel zaman
W = json.load(open(os.path.join(H, '..', 'enbiya-11', 'audio', 'kanca1-words.json'), encoding='utf-8'))
mw = [w for w in W if 39.2 <= w[0] < 46.0 and w[2] != 'etmekte']  # "zulm etmekte" -> tek kelime
assert len(mw) == 15, mw
meal_t = [round(MEAL_SAY + (w[0] - 39.30), 3) for w in mw]
meal_ref_t = round(MEAL_SAY + (45.84 - 39.30) + 0.3, 3)

E = lambda k, x, kind, **kw: {'t': A(k, x), 'k': kind, **kw}
sfx = [
    E('hook', 0.0, 'deep'), E('hook', 0.0, 'whoosh'), E('hook', 0.45, 'shimmer'),
    E('hook', 1.3, 'crack'), E('hook', 1.35, 'soil', len=0.8),
    E('hook', 2.55, 'thud'), E('hook', 2.7, 'rumble'), E('hook', 2.7, 'soil', len=1.6),
    E('gomulu', 0.5, 'soil', len=1.6), E('gomulu', 2.4, 'whoosh'), E('gomulu', 2.9, 'soil', len=1.6),
    E('gomulu', 4.75, 'whoosh'), E('gomulu', 5.1, 'soil', len=0.7),
    E('gomulu', 5.85, 'whoosh'), E('gomulu', 6.2, 'soil', len=0.7),
    E('gomulu', 6.95, 'whoosh'), E('gomulu', 7.3, 'soil', len=0.7),
    E('gomulu', 8.1, 'whoosh'), E('gomulu', 8.3, 'ting'),
    E('yeni', 0.05, 'whoosh'), E('yeni', 1.45, 'shimmer'),
    *[E('ibret', x, 'shutter') for x in (1.3, 1.5, 1.75, 2.0, 2.15, 2.55, 2.7, 3.0)],
    E('ibret', 6.7, 'deep'), E('ibret', 7.9, 'rumble'),
    E('end', 1.85, 'bell'),
]
mus = {'tenseEnd': A('yeni', 0.3), 'hush': [A('ibret', 3.4), A('ibret', 4.2)]}

S = {'fps': 30, 'duration': DUR, 'scenes': sc, 'captions': caps, 'hook': hook, 'sfx': sorted(sfx, key=lambda e: e['t']),
     'vo': vo, 'voFile': '../enbiya-11/audio/kanca1.mp3', 'mealTimes': meal_t, 'mealRefT': meal_ref_t,
     'mealRef': '(Enbiyâ, 21/11)', 'music': mus,
     'tilavet': {'t0': A('ayet', TIL_AT), 't1': A('ayet', TIL_AT + TIL_END), 'words': [round(TIL_AT + w[1], 3) for w in TIL_W], 'mealSay': MEAL_SAY}}
json.dump(S, open(os.path.join(H, 'src', 'score.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duration', DUR)
for k, v in sc.items(): print(f'  {k:8s} {v[0]:6.2f}–{v[1]:6.2f}')
print('meal', meal_t, 'ref', meal_ref_t)
