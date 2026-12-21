"""Enbiyâ 4 katmanları: ay ışıklı taş zemin (tepeden), koyu ahşap masa, parşömen, basılı sayfa.
Kullanım: cd paint && python3 layers.py [ground desk parch paper]"""
import sys
import numpy as np
from core import *

YY = np.arange(CH, dtype=np.float32)[:, None] / SS - OY
XX = np.arange(CW, dtype=np.float32)[None, :] / SS - OX
MOON = np.array([0.74, 0.80, 0.94], np.float32)
NIGHT = np.array([0.14, 0.15, 0.20], np.float32)


def ground():
    """düzensiz taş döşeme, harç aralıkları, ay ışığı (sol üstten)."""
    rng = np.random.default_rng(4)
    m = mask(); d = draw(m)
    y = -OY - 40
    while y < H + OY + 40:
        h = rng.uniform(110, 210); x = -OX - rng.uniform(0, 120)
        while x < W + OX + 40:
            w = rng.uniform(110, 300); hh = h * rng.uniform(0.93, 1.0); yo = rng.uniform(0, h - hh)
            j = lambda: rng.uniform(-7, 7)
            pts = [(x + 6 + j(), y + yo + 6 + j()), (x + w * 0.5 + j(), y + yo + 4 + j()), (x + w - 6 + j(), y + yo + 6 + j()),
                   (x + w - 4 + j(), y + yo + hh * 0.5 + j()), (x + w - 6 + j(), y + yo + hh - 6 + j()), (x + 6 + j(), y + yo + hh - 6 + j())]
            d.polygon(PP(pts), fill=int(rng.uniform(150, 255)))
            x += w
        y += h
    stones = arr(m)
    sm = (stones > 0.05).astype(np.float32)
    sm = worn(sm, 41, 0.35, 5.0, 10)
    var = stones  # her taşın kendi tonu
    alb = limestone(sm, base=(168, 160, 148), stain=0.35) * (0.78 + 0.3 * var[..., None])
    mortar = tint(col((96, 90, 80)), N('med'), 0.5)
    alb = alb * sm[..., None] + mortar * (1 - sm[..., None])
    hm = stone_height(sm, bevel=5, rough=0.12) + (N('fine') - 0.5) * 0.05
    cr = crack_mask(43, 60, (-OX, -OY, W + OX, H + OY), (20, 70), 1.5) * sm
    hm -= cr * 0.25; alb *= (1 - cr[..., None] * 0.35)
    rgb = shade(hm, alb, k=5.0, sun=MOON * 0.42, amb=NIGHT * 1.1, light=np.array([-0.7, -0.5, 0.5], np.float32))
    # toz ve ince kum
    dust = smooth(N('coarse'), 0.55, 0.85)[..., None]
    rgb = rgb * (1 - dust * 0.2) + col((120, 118, 120)) * dust * 0.2 * 0.5
    # merkezde hafif sıcak yansıma yok (fener yok); kenarlar kararır
    r = np.sqrt(((XX - 540) / 700) ** 2 + ((YY - 980) / 1000) ** 2)
    rgb *= np.clip(1.1 - r * 0.6, 0.25, 1.05)[..., None]
    save(rgba(rgb, np.ones_like(sm)), 'st_ground')


def desk():
    """koyu ceviz masa, yatay damar."""
    g1 = fbm(51, 6, 4, sx=10, sy=0.35); g2 = fbm(52, 30, 3, sx=6, sy=0.5)
    rings = (np.sin((YY + g2 * 140) / 9.0 + g1 * 6) * 0.5 + 0.5)
    alb = col((88, 56, 34))[None, None] * (0.75 + 0.35 * g1[..., None]) * (0.85 + 0.2 * rings[..., None])
    alb *= (1 + (N('grain')[..., None] - 0.5) * 0.15)
    plank = (np.mod(YY + 30, 420) < 3).astype(np.float32)
    alb *= (1 - gblur(plank, 1.2)[..., None] * 0.6)
    hm = g1 * 0.15 + rings * 0.03
    rgb = shade(hm, alb, k=3.0, sun=np.array([1.0, 0.86, 0.66], np.float32) * 0.55, amb=np.array([0.25, 0.22, 0.24], np.float32), light=np.array([-0.5, -0.6, 0.6], np.float32))
    r = np.sqrt(((XX - 540) / 650) ** 2 + ((YY - 960) / 950) ** 2)
    rgb *= np.clip(1.25 - r * 0.75, 0.25, 1.15)[..., None]
    save(rgba(rgb, np.ones(rgb.shape[:2], np.float32)), 'desk')


PAGE = (100, 330, 980, 1600)


def page_mask(rag=0.0, seed=61):
    x0, y0, x1, y1 = PAGE
    m = mask(); draw(m).rounded_rectangle(PP([(x0, y0), (x1, y1)]), radius=int(10 * SS), fill=255)
    m = arr(m)
    if rag:
        m = worn(m, seed, rag, 3.0, 6)
    return m


def parch():
    """eski parşömen: lif, leke, kararmış kenar, yıpranmış sınır."""
    m = page_mask(0.8, 66)
    base = tint(col((216, 192, 146)), N('coarse'), 0.16) * (1 + (N('med')[..., None] - 0.5) * 0.16)
    fib = (fbm(62, 2.0, 3, sx=0.3, sy=5) - 0.5)
    base *= (1 + fib[..., None] * 0.2)
    st = smooth(fbm(63, 90, 4), 0.62, 0.85)[..., None]
    base = base * (1 - st * 0.14) + col((150, 110, 60)) * st * 0.08
    spots = smooth(fbm(64, 6, 3), 0.8, 0.86)[..., None]
    base *= (1 - spots * 0.25)
    inner = gblur(page_mask(), 40)
    edge = np.clip(1 - inner, 0, 1)[..., None]
    base = base * (1 - edge * 0.7) + col((100, 62, 26)) * edge * 0.3
    hm = (fbm(65, 50, 3) - 0.5) * 0.4 + fib * 0.05
    rgb = shade(hm, base, k=2.5, sun=np.array([1.0, 0.9, 0.74], np.float32) * 0.85, amb=np.array([0.42, 0.38, 0.36], np.float32), light=np.array([-0.5, -0.6, 0.7], np.float32))
    c = Canvas(); c.rgb[:] = 0; c.put(m, rgb)
    sh = gblur(np.roll(np.roll(m, int(14 * SS), 0), int(10 * SS), 1), 14) * 0.6
    out = c.image()
    a = np.asarray(out, np.float32) / 255.0
    rgb_o = a[..., :3]; al = a[..., 3]
    al2 = np.maximum(al, sh * (1 - al))
    rgb_o = np.where(al[..., None] > 0.01, rgb_o, 0.03)
    save(rgba(rgb_o, al2), 'parch')


def paper():
    """basılı mushaf sayfası: temiz kâğıt, sırta doğru kıvrım gölgesi, ince çerçeve."""
    m = page_mask()
    x0, y0, x1, y1 = PAGE
    base = tint(col((246, 238, 218)), N('coarse'), 0.06) * (1 + (N('grain')[..., None] - 0.5) * 0.05)
    u = np.clip((XX - x0) / (x1 - x0), 0, 1)
    curl = (np.exp(-u / 0.06) * 0.35 + np.exp(-(1 - u) / 0.03) * 0.12)[..., None]
    base *= (1 - curl)
    fr = mask(); dd = draw(fr)
    for k, w in ((40, 4), (52, 1.5)):
        dd.rounded_rectangle(PP([(x0 + k, y0 + k), (x1 - k, y1 - k)]), radius=int(14 * SS), outline=255, width=max(1, int(w * SS)))
    fr = arr(fr)
    base = base * (1 - fr[..., None]) + col((150, 110, 40)) * fr[..., None]
    c = Canvas(); c.put(m, base)
    sh = gblur(np.roll(np.roll(m, int(16 * SS), 0), int(12 * SS), 1), 16) * 0.55
    a = np.asarray(c.image(), np.float32) / 255.0
    al = a[..., 3]
    save(rgba(np.where(al[..., None] > 0.01, a[..., :3], 0.02), np.maximum(al, sh * (1 - al))), 'paper')


if __name__ == '__main__':
    which = sys.argv[1:] or ['ground', 'desk', 'parch', 'paper']
    for w in which:
        print(w); globals()[w]()
