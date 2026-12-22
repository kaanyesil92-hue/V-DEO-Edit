"""Enbiyâ 4 · "Fark ettin mi?" (senaryo v7) zaman planı → src/score.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
ORDER = [('kanca', 4), ('ekran', 5), ('gece', 4.5), ('soru', 2.5), ('ayet', 8), ('kisik', 6), ('silinen', 6.5),
         ('ayet110', 6.5), ('geri', 5.9), ('sonuc', 5.5), ('end', 3.1)]
sc = {}; t = 0.0
for k, d in ORDER:
    sc[k] = [round(t, 3), round(t + d, 3)]; t += d
DUR = round(t, 3)
# Anlatım (Cem) kayıtlı değil → kinetik yazı. (başlangıç, bitiş, metin, üst, kelime adımı, punto, renk)
caps = [  # kanca satırları 'video' içinde çizilir (telefonda da görünür): HOOK
    (5.3, 7.65, "Peki sana *nasıl* ulaştı?", 190, .09, 76, 'light'),
    (9.45, 13.25, "Yaklaşık *1400_yıl* önce, *gizlice* konuştular.", 170, .16, 76, 'light'),
    (13.8, 16.3, "Peki bu fısıltıyı *kim_duydu?*", 190, .12, 86, 'light'),
    (31.9, 34.95, "Yazdın. *Sildin.*", 235, 1.2, 96, 'light'),
    (35.0, 37.15, "Ya hiç *yazmadıkların?*", 130, .13, 88, 'light'),
]
captions = [dict(t0=a, t1=b, text=x, top=y, step=s, size=z, tone=c) for a, b, x, y, s, z, c in caps]
hook = [dict(t0=-1.0, t1=2.1, text="Bu cümleyi *kimse_duymasın* istediler."), dict(t0=2.2, t1=99, text="Ama şu an *sen* okuyorsun.")]
kisik = [dict(t0=24.35, text="Biri duyar diye sesini *kısarsın.*"), dict(t0=27.3, t1=30.25, text="Asıl düşünmen gereken, seni *zaten_duyan.*")]
yaz = {'text': "Aslında iyi değilim", 'type': [30.85, 31.85], 'erase': [32.9, 33.7]}
geri = {'map': [[42.95, 42.95], [43.15, 42.8], [43.32, 39.3], [43.75, 37.06], [44.8, 37.0], [45.0, 27.2], [45.42, 22.4], [45.52, 18.7], [45.95, 18.5], [46.25, 15.5], [46.6, 3.3], [48.9, 2.9]],
        'text': [dict(t0=43.85, t1=46.25, text="Baştan beri *buradaydı.*"), dict(t0=46.7, t1=48.75, text="*Fark ettin mi?*")]}
sonuc = [dict(t0=48.92, t1=51.77, text="Fark etmesen de her an *biliniyorsun.*"), dict(t0=51.85, t1=54.5, text="Söyleyemediğin *dua* da.")]
# Diyanet mealleri birebir (Arapça yok)
M4 = [["Peygamber,", "onlara", "dedi", "ki:"], ["\"Rabbim", "yerdeki", "ve", "gökteki"], ["*her", "sözü*", "bilir."],
      ["O,", "hakkıyla", "*işitendir,*"], ["hakkıyla", "*bilendir.\"*"]]
M110 = [["\"Şüphesiz,", "Allah"], ["sözün", "*açığa", "vurulanını*"], ["da", "bilir,"], ["*gizlediğinizi*"], ["de", "bilir.\""]]
def meal(M, t0, st, ref):
    n = sum(map(len, M)); T = [round(t0 + i * st, 2) for i in range(n)]
    return {'meal': M, 'mealT': T, 'refT': round(T[-1] + .35, 2), 'ref': ref}
ayet = meal(M4, 17.0, .29, '(Enbiyâ, 4)'); ayet110 = meal(M110, 38.9, .18, '(Enbiyâ, 110)')
# masa planı: film sn → masa sn (Blender kareleri)
desk = [[4, 0], [6.2, 2.6], [6.75, 3.9], [7.55, 4.78], [8.0, 6.3], [9.45, 8.25]]
inv = lambda d: next(a[0] + (d - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) for a, b in zip(desk, desk[1:]) if d <= b[1])
flips = [round(inv(6.35 + k * .245 + .28), 2) for k in range(6)]
W = lambda t, l, g, far=0: {'t': t, 'k': 'whisper', 'len': l, 'g': g, 'far': far}
keys = lambda a, b, n, g: [{'t': round(a + (b - a) * i / n, 3), 'k': 'key', 'g': g} for i in range(n)]
sfx = [
    W(0, 2.2, .8), {'t': .5, 'k': 'shimmer'}, {'t': 2.2, 'k': 'ting'}, {'t': 4.0, 'k': 'whoosh'}, {'t': 6.8, 'k': 'slide'}, {'t': 7.55, 'k': 'shimmer', 'g': .7},
    *[{'t': f, 'k': 'page'} for f in flips], W(7.6, 1.8, .5, .6),
    {'t': 8.7, 'k': 'wind', 'len': 4.8, 'g': 1}, W(10.0, 2.2, .9, .2), W(11.7, 1.75, 1.6),
    {'t': 16.05, 'k': 'shimmer'}, {'t': ayet['refT'], 'k': 'ting', 'g': .6},
    W(24.3, 1.3, .9), W(25.5, 1.5, .35),
    *keys(*yaz['type'], len(yaz['text']), .55), *keys(*yaz['erase'], len(yaz['text']), .35),
    {'t': 36.5, 'k': 'tick', 'g': .25}, {'t': 36.72, 'k': 'tick', 'g': .25}, {'t': 36.95, 'k': 'tick', 'g': .25}, {'t': 37.1, 'k': 'whoosh', 'g': .5}, {'t': 38.8, 'k': 'shimmer', 'g': .8}, {'t': ayet110['refT'], 'k': 'ting', 'g': .6},
    {'t': 43.1, 'k': 'rev'}, {'t': 43.8, 'k': 'ting'}, {'t': 44.8, 'k': 'rev'}, {'t': 45.5, 'k': 'ting'}, {'t': 45.95, 'k': 'rev'}, {'t': 46.6, 'k': 'ting', 'g': 1.3}, {'t': 46.8, 'k': 'shimmer'},
    {'t': 51.85, 'k': 'shimmer', 'g': .7}, {'t': 54.75, 'k': 'shimmer', 'g': .8}, {'t': 55.5, 'k': 'bell'},
]
music = {'silence': [[13.45, 16.0], [27.0, 28.45]], 'vol': [[24.9, 1], [27.0, 0], [28.45, 0], [29.2, .8], [32, 1]]}
json.dump({'fps': FPS, 'duration': DUR, 'scenes': sc, 'captions': captions, 'hook': hook, 'kisik': kisik, 'yaz': yaz, 'geri': geri, 'sonuc': sonuc, 'ayet': ayet,
           'ayet110': ayet110, 'desk': desk, 'vo': [], 'sfx': sfx, 'music': music}, open(os.path.join(HERE, 'src', 'score.json'), 'w'), ensure_ascii=False, indent=1)
# okuma süresi denetimi: tamamlanma → kaybolma
def rd(n, t0, t1, step, need):
    e = t0 + (n - 1) * step + .32; print(f"{'OK ' if t1 - e >= need - .001 else 'KISA'} {t1 - e:.2f} sn", n, t0)
for a, b, x, y, s, z, c in caps: rd(len(x.split()), a, b, s, 1.5)
rd(6, 27.3, 30.25, .12, 2); rd(3, 43.85, 46.25, .12, 1.5); rd(3, 46.7, 48.75, .1, 1.5); rd(6, 48.92, 51.77, .1, 2); rd(3, 51.85, 54.5, .12, 2)
rd(1, ayet['mealT'][-1], 23.75, 0, 2); rd(1, ayet110['mealT'][-1], 42.95, 0, 2)
print('süre', DUR, sc)
