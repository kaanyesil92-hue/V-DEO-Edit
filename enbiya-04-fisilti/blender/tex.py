"""Dokular: taş duvar (yükseklik+renk), sayfa eskitme, masa. Kullanım: PAINT_SS=1.5 python3 blender/tex.py OUT"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'paint'))
from core import *
T = sys.argv[1]


def wall():
    rng = np.random.default_rng(21)
    m = mask(); d = draw(m); y = -OY - 60
    while y < H + OY + 60:
        h = rng.uniform(170, 260); x = -OX - rng.uniform(0, 260)
        while x < W + OX + 60:
            w = rng.uniform(230, 470); j = lambda: rng.uniform(-6, 6)
            d.polygon(PP([(x + 5 + j(), y + 5 + j()), (x + w * .5, y + 5 + j()), (x + w - 5 + j(), y + 5 + j()), (x + w - 5 + j(), y + h * .5),
                          (x + w - 5 + j(), y + h - 5 + j()), (x + w * .5, y + h - 5 + j()), (x + 5 + j(), y + h - 5 + j()), (x + 5 + j(), y + h * .5)]), fill=int(rng.uniform(150, 255)))
            x += w
        y += h
    st = arr(m); sm = worn((st > .05).astype(np.float32), 22, .5, 5, 14)
    tone = gblur(st, 2)
    pits = smooth(fbm(23, 9, 3), .80, .92) * .16 + smooth(fbm(24, 30, 4), .74, .92) * .22
    cr = np.zeros_like(sm)  # kıvrımlı çatlak yok: yazıya benzeyebiliyor
    hm = gblur(sm, 5) * .42 + tone * .18 + (fbm(26, 130, 5) - .5) * .5 + (fbm(27, 12, 4) - .5) * .16 - pits * sm * .35 - cr * .3
    hm = (hm - hm.min()) / (hm.max() - hm.min())
    alb = limestone(sm, base=(206, 188, 156), stain=.18) * (.84 + .2 * tone[..., None])
    alb = alb * sm[..., None] + tint(col((150, 134, 108)), N('med'), .4) * (1 - sm[..., None])
    alb *= (1 - .3 * cr[..., None])
    Image.fromarray((hm * 65535).astype(np.uint16)).save(f'{T}/{os.environ.get('WALL','wall')}_h.png')
    rgba(alb, np.ones_like(sm)).convert('RGB').save(f'{T}/{os.environ.get('WALL','wall')}_c.png')


def pages():
    global CW, CH
    h, w = 2100, 1500; s = (h, w)
    n1 = fbm(31, 90, 5, shape=s); n2 = fbm(32, 14, 4, shape=s); fib = fbm(33, 3, 3, sx=.4, sy=6, shape=s) - .5; sp = smooth(fbm(34, 7, 3, shape=s), .8, .87)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); e = np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy))
    edge = np.exp(-(e + (n1 - .5) * 90).clip(0) / 95)
    def age(k):
        a = col((248, 240, 222))[None, None] * (1 - k) + col((222, 196, 148))[None, None] * k
        a = a * (1 + (n1[..., None] - .5) * (.05 + .20 * k)) * (1 + fib[..., None] * (.03 + .16 * k)) * (1 + (n2[..., None] - .5) * .10 * k)
        a *= 1 - sp[..., None] * .3 * k
        return a * (1 - edge[..., None] * np.array([.38, .52, .66]) * k)
    for i in range(11):
        t = np.asarray(Image.open(f'{T}/p{i}.png').convert('RGB'), np.float32) / 255
        k = [0, .1, .25, .4, .55, .7, .8, .9, .1, .3, .5][i]
        rgba(t * age(k), np.ones(s, np.float32)).convert('RGB').save(f'{T}/a{i}.jpg', quality=93)
    # eski sayfa: okunmayan, solmuş mürekkep gölgeleri (harf taklidi yok)
    ink = np.zeros(s, np.float32); r = np.random.default_rng(5)
    for y in range(260, 1900, 118):
        x = 190
        while x < 1300:
            L = r.uniform(60, 190); ink[y:y + 26, int(x):int(min(x + L, 1310))] = r.uniform(.5, 1); x += L + r.uniform(26, 50)
    ink = np.asarray(Image.fromarray((ink * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(13)), np.float32) / 255
    ink *= .35 + .65 * n1
    old = age(1.0) * (1 - ink[..., None] * .22 * np.array([.8, 1, 1.1]))
    rgba(old, np.ones(s, np.float32)).convert('RGB').save(f'{T}/old.jpg', quality=94)
    rgba(age(1.0), np.ones(s, np.float32)).convert('RGB').save(f'{T}/oldv.jpg', quality=94)


def desk():
    g1 = fbm(51, 6, 4, sx=.35, sy=10); g2 = fbm(52, 30, 3, sx=.5, sy=6)
    XX = np.arange(CW, dtype=np.float32)[None, :] / SS
    rings = np.sin((XX + g2 * 170) / 8. + g1 * 6) * .5 + .5
    alb = col((128, 98, 74))[None, None] * (.65 + .5 * g1[..., None]) * (.8 + .28 * rings[..., None])
    rgba(alb, np.ones_like(g1)).convert('RGB').save(f'{T}/desk.jpg', quality=93)


for f in (sys.argv[2:] or ['wall', 'pages', 'desk']): globals()[f]()
