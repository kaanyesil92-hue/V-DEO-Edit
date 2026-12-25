"""Çit labirent (tepeden dron görünümü, altın saat). src/maze.json'daki duvarları boyar.
Katmanlar: mz_ground (çim + çakıl + çit gölgeleri), mz_hedge (çitler), mz_trees (kenar ağaçları)."""
import json, math, os
import numpy as np
from core import *

HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE, '..', 'src', 'maze.json')))
G = M['grid']
YY = np.arange(CH, dtype=np.float32)[:, None] / SS - OY
XX = np.arange(CW, dtype=np.float32)[None, :] / SS - OX
SH = (18, 14)  # çit gölgesi kayması (güneş sol üstte, alçak)


def rects_mask(rects, grow=0.0):
    m = mask(); d = draw(m)
    for x0, y0, x1, y1 in rects:
        d.rectangle(PP([(x0 - grow, y0 - grow), (x1 + grow, y1 + grow)]), fill=255)
    return arr(m)


def hedge_mask():
    hw = G['wall'] / 2
    rects = [(min(x0, x1) - hw, min(y0, y1) - hw, max(x0, x1) + hw, max(y0, y1) + hw) for x0, y0, x1, y1 in M['walls']]
    m = rects_mask(rects)
    # yapraklı, hafif düzensiz kenar
    n = fbm(301, 3.0, 3) - 0.5
    b = gblur(m, 2.2)
    return smooth(b + n * 0.45, 0.42, 0.58)


def ground(hm):
    x0, y0 = G['x0'], G['y0']; P_ = G['pitch']; cols, rows = G['cols'], G['rows']
    hw = G['wall'] / 2
    # çim
    stripes = (np.floor((YY + 0.25 * XX) / 64) % 2)[..., None]
    lawn = col((98, 126, 62))[None, None] * (1 + (fbm(311, 40, 3)[..., None] - 0.5) * 0.25) * (1 + (N('fine')[..., None] - 0.5) * 0.14)
    lawn = lawn * (0.96 + stripes * 0.06)
    blade = smooth(fbm(310, 1.1, 2), 0.6, 0.8)[..., None]
    lawn = lawn * (1 - blade * 0.15) + col((150, 170, 80)) * blade * 0.15
    rgb = lawn
    # çakıl alanı: labirent içi + giriş/çıkış yolları + çıkış meydanı
    area = rects_mask([(x0 - hw, y0 - hw, x0 + cols * P_ + hw, y0 + rows * P_ + hw)])
    ent = M['entrance']; ex = M['exit']
    area = np.maximum(area, rects_mask([(ent[0] - 37, y0 + rows * P_, ent[0] + 37, H + OY + 10)]))
    area = np.maximum(area, rects_mask([(ex[0] - 37, ex[1] - 80, ex[0] + 37, ex[1] + 10)]))
    area = np.maximum(area, rects_mask([(ex[0] - 165, ex[1] - 235, ex[0] + 165, ex[1] - 62)]))   # dikdörtgen avlu (oval meydan göze benziyordu)
    area = gblur(area, 1.5)
    peb = smooth(fbm(320, 1.3, 2), 0.55, 0.75)
    grav = col((186, 186, 180))[None, None] * (1 + (N('grain')[..., None] - 0.5) * 0.22) * (1 + (N('med')[..., None] - 0.5) * 0.08)
    grav = grav * (1 - peb[..., None] * 0.12) + col((238, 232, 216)) * smooth(fbm(321, 0.9, 2), 0.78, 0.86)[..., None] * 0.22
    dk = smooth(fbm(322, 0.8, 2), 0.8, 0.88)[..., None]
    grav = grav * (1 - dk * 0.25)
    hgt = peb * 0.3 + (N('grain') - 0.5) * 0.2
    grav = shade(hgt, grav, k=0.8) * 1.08
    # kenarlarda toprak/ezilmiş çakıl
    edge = gblur(hm, 5) * (1 - hm)
    grav = grav * (1 - edge[..., None] * 0.35) + col((150, 120, 84)) * edge[..., None] * 0.2
    rgb = rgb * (1 - area[..., None]) + grav * area[..., None]
    # çit gölgesi (uzun, mavimsi)
    s = np.roll(np.roll(hm, int(SH[1] * SS), 0), int(SH[0] * SS), 1)
    s = gblur(np.maximum(s, 0), 4.0) * 0.62
    rgb = rgb * (1 - s[..., None] * np.array([0.62, 0.58, 0.45], np.float32))
    # sıcak ışık
    rgb = rgb * np.array([1.06, 0.99, 0.86], np.float32)
    cv = Canvas(); cv.put(np.ones((CH, CW), np.float32), rgb)
    return cv


def hedges(hm):
    # yükseklik: düz budanmış üst + yuvarlak omuz + yaprak kümeleri (ışıkta kabarır, arası gölgeli)
    core_ = np.clip(gblur(hm, 6) * 1.6 - 0.3, 0, 1)
    clump = (fbm(330, 3.2, 3) - 0.5) * 0.55 + (fbm(331, 1.1, 2) - 0.5) * 0.25
    h = core_ * 1.0 + clump * hm
    alb = col((44, 80, 34))[None, None] * (1 + (fbm(332, 18, 3)[..., None] - 0.5) * 0.3) * (1 + (fbm(335, 60, 2)[..., None] - 0.5) * 0.2)
    tips = smooth(fbm(333, 1.0, 2), 0.64, 0.8)[..., None] * smooth(clump, 0.0, 0.2)[..., None]
    alb = alb * (1 - tips * 0.45) + col((136, 158, 70)) * tips * 0.45
    rgb = shade(h, alb, k=7.0, light=np.array([-0.7, -0.6, 0.45], np.float32), sunk=1.15)
    holes = smooth(-clump, 0.12, 0.3)[..., None]
    rgb = rgb * (1 - holes * 0.5)
    # gölge tarafı kenar (sağ-alt) koyu, ışık tarafı (sol-üst) parlak
    sh_side = np.clip(hm - np.roll(np.roll(hm, -int(3 * SS), 0), -int(3 * SS), 1), 0, 1)
    lit_side = np.clip(hm - np.roll(np.roll(hm, int(3 * SS), 0), int(3 * SS), 1), 0, 1)
    rgb = rgb * (1 - gblur(sh_side, 1.5)[..., None] * 0.45) + col((170, 180, 96)) * gblur(lit_side, 1.2)[..., None] * 0.18
    rgb = rgb * np.array([1.07, 1.0, 0.84], np.float32)
    cv = Canvas(); cv.put(hm, rgb)
    return cv


def trees():
    cv = Canvas()
    spots = [(-30, 250, 120), (1110, 300, 110), (-40, 1250, 95), (1120, 1100, 100), (-20, 1950, 130), (1100, 1900, 120), (230, 300, 70), (850, 280, 78)]
    for i, (x, y, r) in enumerate(spots):
        m = ellipse(x, y, r, r)
        lob = fbm(400 + i, r / 4, 3)
        m = smooth(gblur(m, r * 0.15) + (lob - 0.5) * 0.5, 0.45, 0.55)
        cv.shadow(m, r * 0.55, r * 0.42, r * 0.12, 0.55)
        dx, dy = XX - x, YY - y
        dome = np.clip(1 - (dx * dx + dy * dy) / (r * r), 0, 1) ** 0.5
        hgt = dome * 1.4 + (fbm(410 + i, r / 10, 3) - 0.5) * 0.5
        alb = col((54, 92, 40))[None, None] * (1 + (fbm(420 + i, r / 6, 3)[..., None] - 0.5) * 0.4)
        tip = smooth(fbm(430 + i, 2.0, 2), 0.66, 0.8)[..., None]
        alb = alb * (1 - tip * 0.3) + col((140, 156, 70)) * tip * 0.3
        rgb = shade(hgt, alb, k=12.0, light=np.array([-0.75, -0.55, 0.5], np.float32)) * np.array([1.07, 1.0, 0.84], np.float32)
        cv.put(m, rgb)
    return cv


if __name__ == '__main__':
    import sys
    hm = hedge_mask()
    which = sys.argv[1:] or ['ground', 'hedge', 'trees']
    if 'ground' in which: save(ground(hm).image(), 'mz_ground')
    if 'hedge' in which: save(hedges(hm).image(), 'mz_hedge')
    if 'trees' in which: save(trees().image(), 'mz_trees')
