"""Enbiyâ 4 · "Kim duydu?" (senaryo v5) zaman planı → src/score.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
ORDER = [('kanca', 4), ('ekran', 4), ('basili', 4), ('eski', 4), ('gece', 5), ('soru', 3), ('ayet', 9.5),
         ('cozum', 4.5), ('donus', 4), ('paylasim', 5.5), ('kopru', 3.5), ('end', 4)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
# Anlatım (Cem) kayıtlı değil → kinetik yazı. (başlangıç, bitiş, metin, üst, kelime adımı, punto, renk)
caps = [  # kancanın iki satırı 'video' içinde çizilir (telefonda da görünür): HOOK
    (5.45, 7.85, "Peki sana *nasıl* ulaştı?", 190, .09, 76, 'light'),
    (8.7, 11.7, "İzini *geriye* sürelim.", 150, .12, 76, 'light'),
    (16.5, 18.45, "Yaklaşık *1400 yıl* önce…", 250, .10, 76, 'light'),
    (18.6, 20.95, "*Gizlice* konuştular.", 250, .12, 84, 'light'),
    (21.35, 23.95, "Peki bu fısıltıyı *kim_duydu?*", 250, .12, 84, 'light'),
    (34.1, 37.3, "Sır, hiç *gizli_olmamıştı.*", 330, .13, 84, 'dark'),
    (38.35, 41.55, "“Kimse duymaz” dediğimiz *her_söz* gibi…", 210, .11, 74, 'light'),
    (47.95, 49.35, "Cevabı *duydular.*", 250, .10, 84, 'light'),
    (49.4, 51.05, "Ama *susmadılar…*", 250, .10, 84, 'light'),
]
captions = [dict(t0=a, t1=b, text=x, top=y, step=s, size=z, tone=c) for a, b, x, y, s, z, c in caps]
hook = [dict(t0=-1.0, t1=2.2, text="Bu cümleyi *kimse_duymasın* istediler."), dict(t0=2.3, t1=99, text="Ama şu an *sen* okuyorsun.")]
# 21/3'ün ilgili bölümü ve 21/4: Diyanet meali birebir (Arapça yok)
M3 = [["O", "zulmedenler"], ["*gizlice*", "şöyle"], ["konuştular:"], ["\"Bu", "da", "ancak"], ["sizin", "gibi"], ["bir", "insan…\""]]
MEAL = [["Peygamber,", "onlara", "dedi", "ki:"], ["\"Rabbim", "yerdeki", "ve", "gökteki"], ["*her", "sözü*", "bilir."],
        ["O,", "hakkıyla", "*işitendir,*"], ["hakkıyla", "*bilendir.\"*"]]
n = sum(map(len, MEAL)); n3 = sum(map(len, M3))
mealT = [round(25.35 + i * .36, 2) for i in range(n)]
m3T = [round(12.75 + i * .10, 2) for i in range(n3)]
ayet = {'meal': MEAL, 'mealT': mealT, 'refT': round(mealT[-1] + .5, 2), 'ref': '(Enbiyâ, 4)'}
eski = {'meal': M3, 'mealT': m3T, 'refT': round(m3T[-1] + .3, 2), 'ref': '(Enbiyâ, 3)'}
flips = [round(4 + 6.35 + k * .245 + .28, 2) for k in range(7)]
sfx = [
    {'t': 0.0, 'k': 'whisper', 'len': 2.2, 'g': .8}, {'t': 1.0, 'k': 'shimmer'}, {'t': 2.3, 'k': 'ting'},
    {'t': 4.0, 'k': 'whoosh'}, {'t': 7.9, 'k': 'slide'},
    {'t': 8.7, 'k': 'whisper', 'len': 2.6, 'g': .30, 'far': 1}, {'t': 9.45, 'k': 'shimmer', 'g': .7},
    *[{'t': f, 'k': 'page'} for f in flips],
    {'t': 11.4, 'k': 'whisper', 'len': 2.4, 'g': .55, 'far': .5}, {'t': 13.6, 'k': 'whisper', 'len': 2.4, 'g': .8, 'far': .25},
    {'t': 12.75, 'k': 'shimmer'}, {'t': 15.5, 'k': 'whoosh', 'g': .8},
    {'t': 16.1, 'k': 'whisper', 'len': 2.5, 'g': 1.25}, {'t': 18.5, 'k': 'whisper', 'len': 2.45, 'g': 1.7},
    {'t': 24.05, 'k': 'shimmer'}, {'t': ayet['refT'], 'k': 'ting', 'g': .6},
    {'t': 33.75, 'k': 'shimmer'}, {'t': 37.0, 'k': 'whoosh', 'g': .6}, {'t': 38.05, 'k': 'ting'},
    {'t': 43.0, 'k': 'shimmer', 'g': .8},
    {'t': 47.5, 'k': 'whisper', 'len': 1.8, 'g': .9}, {'t': 49.3, 'k': 'whisper', 'len': 1.8, 'g': 1.4},
    *[{'t': 49.45 + i * .22, 'k': 'pop', 'g': .5} for i in range(6)],
    {'t': 52.2, 'k': 'bell'},
]
music = {'silence': [20.95, 24.0]}
json.dump({'fps': FPS, 'duration': DUR, 'scenes': sc, 'captions': captions, 'hook': hook, 'ayet': ayet, 'eski': eski, 'vo': [], 'sfx': sfx, 'music': music},
          open(os.path.join(HERE, 'src', 'score.json'), 'w'), ensure_ascii=False, indent=1)
print('süre', DUR, 'meal biter', mealT[-1], 'eski', m3T[-1])
