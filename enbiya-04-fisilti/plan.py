"""Enbiyâ 4 · "Şu an sen okuyorsun" zaman planı → src/score.json"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
ORDER = [('kanca', 3.0), ('gece', 6.0), ('yolculuk', 11.0), ('soru', 3.0), ('ayet', 19.0),
         ('kanit', 5.0), ('kisisel', 3.0), ('yorum', 2.6), ('kopru', 2.2), ('end', 3.6)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)

# Anlatım (Cem) henüz kayıtlı değil → kinetik yazı (pending)
caps = [
    (0.0, 1.45, "Bu cümle *gizlice* söylendi.", 250, 0.08),
    (1.5, 2.95, "Şu an *sen* okuyorsun.", 250, 0.08),
    (3.3, 6.6, "Gece… kimse *duymasın* diye fısıldadılar.", 250, 0.1),
    (6.9, 8.9, "Ama o fısıltı… *yolculuğa* çıktı.", 250, 0.1),
    (9.9, 12.4, "Fısıltıları *âyet* oldu.", 150, 0.1),
    (14.7, 16.9, "Kimse duymasın diye söylediler…", 150, 0.09),
    (17.0, 19.8, "…*1400 yıldır* okunuyor.", 150, 0.1),
    (20.3, 22.8, "Peki onlara verilen *cevap* neydi?", 820, 0.1),
    (sc['kopru'][0] + 0.1, sc['kopru'][1] - 0.05, "Ama sözleri bir türlü *bir yerde* durmadı…", 250, 0.09),
]
captions = [{'t0': a, 't1': b, 'text': x, 'top': y, 'step': s, 'pending': True} for a, b, x, y, s in caps]

# Âyet 21/4: Alafasy, kelime zamanları (Whisper)
words = json.load(open(os.path.join(HERE, 'audio', 'tilavet', 'Alafasy_021004-words.json')))
TIL_AT = 0.6
arT = [round(TIL_AT + w[1], 2) for w in words]
tilEnd = round(TIL_AT + 10.97, 2)
MEAL = [["Peygamber,", "onlara", "dedi", "ki:"], ["\"Rabbim", "yerdeki", "ve", "gökteki"], ["*her", "sözü*", "bilir."],
        ["O,", "hakkıyla", "*işitendir,*"], ["hakkıyla", "*bilendir.\"*"]]
n = sum(len(l) for l in MEAL)
m0 = tilEnd + 0.55
mealT = [round(m0 + i * 0.32, 2) for i in range(n)]
ayet = {
    'arLines': ['قَالَ رَبّ۪ي يَعْلَمُ الْقَوْلَ فِي السَّمَٓاءِ', 'وَالْاَرْضِۘ وَهُوَ السَّم۪يعُ الْعَل۪يمُ'],
    'arT': arT, 'tilEnd': tilEnd, 'meal': MEAL, 'mealT': mealT,
    'refT': round(mealT[-1] + 0.6, 2), 'ref': '(Enbiyâ, 4)',
}
assert len(arT) == sum(len(l.split(' ')) for l in ayet['arLines'])

A = sc['ayet'][0]
vo = [{'file': 'audio/tilavet/Alafasy_128kbps_021004.mp3', 'a': 0.0, 'b': 10.97, 'at': round(A + TIL_AT, 2), 'kind': 'tilavet'}]

K = sc['kanit'][0]; Y = sc['yorum'][0]; E = sc['end'][0]; KO = sc['kopru'][0]
sfx = [
    {'t': 0.0, 'k': 'whisper', 'len': 2.8}, {'t': 1.45, 'k': 'shimmer'},
    {'t': 3.0, 'k': 'whoosh'}, {'t': 3.4, 'k': 'whisper', 'len': 3.4},
    {'t': 7.0, 'k': 'shimmer'}, {'t': 8.5, 'k': 'whoosh'},
    {'t': 9.2, 'k': 'scratch', 'len': 2.4}, {'t': 10.6, 'k': 'ting'},
    {'t': 12.5, 'k': 'page'}, {'t': 13.0, 'k': 'page'}, {'t': 13.45, 'k': 'page'}, {'t': 13.85, 'k': 'page'}, {'t': 14.25, 'k': 'page'},
    {'t': 15.4, 'k': 'ting'}, {'t': 17.4, 'k': 'whoosh'}, {'t': 19.3, 'k': 'blip'}, {'t': 19.6, 'k': 'whoosh'},
    {'t': A + 0.05, 'k': 'shimmer'},
    {'t': K + 0.1, 'k': 'shimmer'}, {'t': K + 2.35, 'k': 'ting'},
    {'t': sc['kisisel'][0] + 0.2, 'k': 'pop'},
    {'t': Y + 0.9, 'k': 'pop'}, {'t': Y + 1.15, 'k': 'pop'},
    {'t': KO, 'k': 'whoosh'}, {'t': KO + 0.2, 'k': 'whisper', 'len': 1.9},
    {'t': E + 1.85, 'k': 'bell'},
]
music = {'dark': [0.0, 9.2], 'travel': [9.0, 20.0], 'silence': [20.0, 23.0], 'tilavet': [round(A + TIL_AT - 0.15, 2), round(A + tilEnd + 0.2, 2)]}

score = {'fps': FPS, 'duration': DUR, 'scenes': sc, 'captions': captions, 'ayet': ayet, 'vo': vo, 'sfx': sfx, 'music': music}
json.dump(score, open(os.path.join(HERE, 'src', 'score.json'), 'w'), ensure_ascii=False, indent=1)
print('süre', DUR, sc)
