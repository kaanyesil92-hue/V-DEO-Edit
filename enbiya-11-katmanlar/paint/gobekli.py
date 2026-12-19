"""Göbekli Tepe katmanları: gökyüzü (altın saat), uzak/orta tepeler, D yapısı benzeri çevre, kahraman dikilitaş, ön plan."""
import math
import numpy as np
from core import *
import reliefs as R

YY = np.arange(CH, dtype=np.float32)[:, None] / SS - OY  # dünya y
XX = np.arange(CW, dtype=np.float32)[None, :] / SS - OX  # dünya x
SUNX, SUNY = 250, 1000


# ---------------- gökyüzü ----------------
def sky(name='gb_sky', stops=None, sun=(SUNX, SUNY), clouds=True, seed=3):
    stops = stops or [(0, (38, 50, 86)), (520, (104, 92, 124)), (860, (214, 140, 112)), (1040, (248, 186, 128)), (1300, (252, 214, 160))]
    ys = np.array([s[0] for s in stops], np.float32)
    cs = np.array([s[1] for s in stops], np.float32) / 255
    y = np.clip(YY[:, 0], ys[0], ys[-1])
    rgb = np.stack([np.interp(y, ys, cs[:, k]) for k in range(3)], -1)[:, None, :] * np.ones((1, CW, 1), np.float32)
    d = np.sqrt((XX - sun[0]) ** 2 + ((YY - sun[1]) * 1.3) ** 2)
    glow = np.exp(-d / 260)[..., None] * col((255, 196, 120)) * 0.55 + np.exp(-d / 60)[..., None] * col((255, 236, 190)) * 0.7
    rgb = rgb + glow
    disc = smooth(-d, -42, -36)[..., None]
    rgb = rgb * (1 - disc) + col((255, 244, 214)) * disc
    if clouds:
        n = fbm(seed, 160, 5, sx=3.2, sy=0.7)
        band = smooth(YY, 160, 300) * (1 - smooth(YY, 760, 900))
        c = smooth(n, 0.55, 0.78) * band
        lit = smooth(fbm(seed + 1, 40, 3, sx=2, sy=0.6), 0.3, 0.8)
        under = np.clip((YY - 200) / 700, 0, 1)
        ccol = col((118, 98, 128))[None, None] * (1 - (lit * under)[..., None]) + col((252, 168, 128))[None, None] * (lit * under)[..., None]
        ccol = ccol * (1 + np.exp(-np.abs(XX - sun[0]) / 400)[..., None] * 0.25)
        rgb = rgb * (1 - c[..., None] * 0.85) + ccol * c[..., None] * 0.85
    rgb = rgb * (1 + (N('grain')[..., None] - 0.5) * 0.02)
    save(rgba(rgb, np.ones((CH, CW), np.float32)), name)


# ---------------- tepeler ----------------
def ridge(seed, y0, amp, cell, octs=4):
    xs = np.arange(CW, dtype=np.float32)
    n = fbm(seed, cell, octs, shape=(4, CW))[1]
    return y0 - n * amp  # dünya y per piksel sütunu


def hills(name, ridges, haze_col, light=True):
    """ridges: [(seed,y0,amp,cell,base_rgb,haze)] uzaktan yakına."""
    cv = Canvas()
    for seed, y0, amp, cell, base, haze in ridges:
        top = ridge(seed, y0, amp, cell)
        m = (YY >= top[None, :]).astype(np.float32)
        m = gblur(m, 0.8)
        g = N('med'); f = N('fine')
        alb = tint(col(base), N('coarse'), 0.22) * (1 + (gblur(g, 3)[..., None] - 0.5) * 0.12)
        scrub = gblur(smooth(fbm(seed + 7, 7, 3), 0.8, 0.86), 1.2)[..., None]  # çalı noktaları
        alb = alb * (1 - scrub * 0.45)
        rock = gblur(smooth(fbm(seed + 9, 30, 4), 0.74, 0.8), 2)[..., None] * smooth(YY - top[None, :], 10, 60)[..., None]
        alb = alb * (1 - rock) + col((206, 190, 158)) * rock
        hgt = gblur(m * (YY - top[None, :]).clip(0, 300) / 300, 25) + (g - 0.5) * 0.15 + (fbm(seed + 3, 90, 4) - 0.5) * 0.6
        rgb = shade(hgt * m, alb, k=4.0) if light else alb
        hz = haze
        rgb = rgb * (1 - hz) + col(haze_col) * hz
        # tepeye doğru hafif sis
        mist = smooth(-(YY - top[None, :]), -80, 0)[..., None] * 0.15
        rgb = rgb * (1 - mist) + col(haze_col) * mist
        cv.put(m, rgb)
    save(cv.image(), name)


# ---------------- dikilitaş ----------------
def t_pillar(cv, x, yb, hgt, sw, hw, hh, front=1, seed=0, rel=None, sc=1.0, shadow=True, under=None, dark=1.0, relh=0.55, ncr=None, base=(200, 182, 150)):
    """x: gövde ortası, yb: taban. rel: [(fn, x, y, s, flip, rot)] kabartmalar (dünya koord.)."""
    t = sw * 0.22  # yan yüz kalınlığı
    x0, x1 = x - sw / 2, x + sw / 2
    over = hw - sw
    hx0 = x0 - over * (0.25 if front == 1 else 0.75)
    hx1 = hx0 + hw
    ytop = yb - hgt
    # gölge (zemine, sağa uzanır)
    if shadow:
        sh = poly([(x0, yb - 6 * sc), (x1 + t, yb - 6 * sc), (x1 + t + hgt * 0.9, yb + hgt * 0.10), (x0 + hgt * 0.75, yb + hgt * 0.12)])
        cv.shadow(sh, 0, 0, 6 * sc, 0.55)
    # yan yüz (karanlık)
    side = poly([(x1, ytop + hh), (x1 + t, ytop + hh - t * 0.5), (x1 + t, yb - t * 0.2), (x1, yb)])
    side = np.maximum(side, poly([(hx1, ytop), (hx1 + t, ytop - t * 0.5), (hx1 + t, ytop + hh - t * 0.5), (hx1, ytop + hh)]))
    side = np.maximum(side, poly([(hx0, ytop), (hx0 + t, ytop - t * 0.5), (hx1 + t, ytop - t * 0.5), (hx1, ytop)]))  # üst yüz
    topf = poly([(hx0, ytop), (hx0 + t, ytop - t * 0.5), (hx1 + t, ytop - t * 0.5), (hx1, ytop)])
    side = worn(side, seed + 1, 0.3, 1.5 * sc, 6 * sc)
    alb = limestone(side, seed) * 0.62 * dark
    alb = alb * (1 - topf[..., None]) + limestone(side, seed) * 1.12 * dark * topf[..., None]
    cv.put(side, shade(stone_height(side, 3 * sc, 0.12), alb, k=5))
    # ön yüz
    m = np.maximum(rect(x0, ytop + hh - 2, x1, yb), rect(hx0, ytop, hx1, ytop + hh))
    m = worn(m, seed + 2, 0.35, 2.0 * sc, 8 * sc)
    hm = stone_height(m, 7 * sc, 0.10)
    if rel:
        rm = mask()
        for fn, rx, ry, rs, fl, ro in rel:
            fn(rm, rx, ry, rs, fl, ro) if fn is not R.arms else None
        rmask = arr(rm)
        hm = hm + gblur(rmask, 1.6 * sc) * relh * m
    if under is not None:
        hm = hm + gblur(under, 1.6 * sc) * relh * m
    cm = crack_mask(seed + 5, int(2 * sc) + 2 if ncr is None else ncr, (x0, ytop, x1, yb), (30 * sc, 110 * sc), 1.0 * sc)
    hm = hm - gblur(cm, 0.8 * sc) * 0.12
    alb = limestone(m, seed, base) * dark
    alb = alb * (1 - gblur(cm, 0.6)[..., None] * 0.25)
    dirt = smooth(YY, yb - hgt * 0.35, yb)[..., None]
    alb = alb * (1 - dirt * 0.22)
    hshadow = smooth(YY, ytop + hh - 2, ytop + hh + 2) * (1 - smooth(YY, ytop + hh + 4, ytop + hh + hh * 0.55))
    hshadow = hshadow * (XX < x1 + 2)
    alb = alb * (1 - hshadow[..., None] * 0.35)
    cv.put(m, shade(hm, alb, k=6))
    return m


def rubble(cv, band, seed, size, dark=1.0, base=(196, 178, 142), sc=1.0):
    """moloz taş duvar: düzensiz taşlar + koyu harç."""
    rng = np.random.default_rng(seed)
    st = mask(); d = draw(st)
    ys, xs = np.nonzero(band > 0.5)
    if len(ys) == 0:
        return
    y0, y1 = ys.min() / SS - OY, ys.max() / SS - OY
    x0, x1 = xs.min() / SS - OX, xs.max() / SS - OX
    y = y0
    while y < y1 + size:
        f = 0.7 + 0.55 * (y - y0) / max(1.0, (y1 - y0))
        sz = size * f
        hh = sz * rng.uniform(0.32, 0.62)
        x = x0 - rng.uniform(0, sz * 2)
        while x < x1 + sz:
            ww = sz * rng.uniform(1.0, 3.2)
            if rng.random() < 0.18:
                ww = sz * rng.uniform(0.4, 0.8)  # takoz taş
            pts = []
            n = 10
            for k in range(n):
                a = 2 * math.pi * k / n
                ca, sa = math.cos(a), math.sin(a)
                ex = np.sign(ca) * abs(ca) ** 0.45; ey = np.sign(sa) * abs(sa) ** 0.45
                rr = 1 + rng.uniform(-0.14, 0.08)
                pts.append((x + ww / 2 + ex * ww / 2 * rr, y + hh / 2 + ey * hh / 2 * rr + rng.uniform(-1, 1) * hh * 0.08))
            d.polygon(PP(pts), fill=int(rng.uniform(120, 255)))
            x += ww + sz * rng.uniform(0.04, 0.12)
        y += hh + sz * rng.uniform(0.03, 0.09)
    S = arr(st) * band
    each = S.copy()
    S = (S > 0.05).astype(np.float32) * band
    hm = gblur(S, size * 0.22) * band + (N('fine') - 0.5) * 0.08
    alb = limestone(band, seed, base) * (0.70 + 0.38 * each[..., None]) * dark
    alb = alb * (1 - (1 - S)[..., None] * 0.72)
    cv.put(band, shade(hm, alb, k=7))


def site(name='gb_site', cx=540, cy=1330, rx=440, ry=150, wh=92, tk=34):
    cv = Canvas()
    # plato zemini (kuru toprak + ot)
    top = ridge(41, 1150, 18, 300)
    g = (YY >= top[None, :]).astype(np.float32)
    HOR = 1000
    t1 = persp(tex(101, 60), HOR); t2 = persp(tex(102, 12), HOR); t3 = persp(tex(103, 3, 3), HOR, 1.0, 1.0)
    tuft = smooth(persp(tex(104, 4, 2), HOR, 1.0, 0.5), 0.7, 0.78)
    pebble = smooth(persp(tex(105, 2.5, 2), HOR), 0.8, 0.86)
    alb = col((170, 138, 96))[None, None] * (1 + (t1[..., None] - 0.5) * 0.35) * (1 + (t2[..., None] - 0.5) * 0.25) * (1 + (t3[..., None] - 0.5) * 0.18)
    alb = alb * (1 - tuft[..., None] * 0.1) + col((206, 168, 100)) * tuft[..., None] * 0.1
    alb = alb * (1 - pebble[..., None] * 0.6) + col((214, 200, 170)) * pebble[..., None] * 0.6
    hgt = (t2 - 0.5) * 0.25 + pebble * 0.3 + tuft * 0.2 + (t1 - 0.5) * 0.4
    persp_l = smooth(YY, 1150, 1700)[..., None]
    rgb = shade(hgt, alb, k=3) * (0.86 + 0.16 * persp_l)
    haze = (1 - smooth(YY, 1140, 1300))[..., None] * 0.35
    rgb = rgb * (1 - haze) + col((228, 168, 128)) * haze
    cv.put(g, rgb)
    # çukur çevresinde kazı toprağı yığıntısı
    spoil = ellipse(cx, cy + 10, rx + 120, ry + 60) * (1 - ellipse(cx, cy, rx + tk, ry + tk * 0.4))
    cv.shadow(ellipse(cx + 30, cy + 40, rx + 40, ry + 30), 0, 0, 30, 0.25)
    # duvar halkası
    outer = ellipse(cx, cy, rx + tk, ry + tk * 0.4)
    inner = ellipse(cx, cy, rx, ry)
    ring = np.clip(outer - inner, 0, 1)
    back = (YY < cy).astype(np.float32); frontm = 1 - back
    interior = inner
    floor = interior * ellipse(cx, cy + wh, rx, ry)
    farface = np.clip(interior - floor, 0, 1)
    nearface = np.clip(ellipse(cx, cy + wh, rx + tk, ry + tk * 0.4) - outer, 0, 1) * frontm
    rubble(cv, ring * back, 51, 15, 1.05)
    rubble(cv, farface, 52, 15, 0.72)
    # taban: kazılmış toprak + düşmüş taşlar
    falb = tint(col((150, 118, 82)), N('coarse'), 0.3) * (1 + (N('med')[..., None] - 0.5) * 0.3)
    fst = smooth(fbm(53, 9, 3), 0.74, 0.8)
    falb = falb * (1 - fst[..., None]) + col((198, 182, 150)) * fst[..., None]
    occl = smooth(YY, cy - ry + wh - 10, cy - ry + wh + 120)[..., None]
    cv.put(floor, shade((N('med') - 0.5) * 0.2 + fst * 0.4, falb, k=4) * (0.7 + 0.3 * occl))
    # çevre dikilitaşları (arka yarı)
    angs = [200, 228, 256, 284, 312, 340, 20, 48, 76, 104, 132, 160]
    rel_cycle = [R.fox, R.boar, R.snake, R.vulture]
    pillars = []
    for i, a in enumerate(angs):
        ar = math.radians(a)
        px = cx + math.cos(ar) * (rx - 12)
        py = cy + math.sin(ar) * (ry - 6) + wh * 0.85
        pillars.append((py, px, i, a))
    pillars.sort()
    central = [(470, cy + 70, 330), (640, cy + 52, 318)]
    def draw_ring_pillar(py, px, i, a):
        depth = (py - (cy - ry)) / (2 * ry)
        s = 0.8 + 0.3 * depth
        front = 1 if px < cx else -1
        fn = rel_cycle[i % 4]
        sw = 34 * s; hgt = 150 * s
        rel = [(fn, px, py - hgt * 0.5, 30 * s, front == -1, 0 if fn is not R.snake else 0)]
        t_pillar(cv, px, py, hgt, sw, 86 * s, 32 * s, front, seed=60 + i, rel=rel, sc=s * 0.6, shadow=True, dark=0.92)
    for py, px, i, a in pillars:
        if py < cy + wh * 0.6:
            draw_ring_pillar(py, px, i, a)
    # merkez dikilitaşlar
    for k, (px, py, h) in enumerate(central):
        under = mask()
        R.arms(under, px - 26, px + 26, py - h + 60, py - 70, 0.45)
        rel = [(R.fox, px, py - h * 0.55, 40, True, math.pi / 2)] if k == 1 else []
        t_pillar(cv, px, py, h, 54, 150, 52, 1, seed=80 + k, rel=rel, under=arr(under), sc=1.0)
    for py, px, i, a in pillars:
        if py >= cy + wh * 0.6:
            draw_ring_pillar(py, px, i, a)
    rubble(cv, ring * frontm, 54, 16, 1.08)
    rubble(cv, nearface, 55, 16, 0.85)
    save(cv.image(), name)


def hero(name='gb_hero', x=470, yb=2100, hgt=1300, sw=330, hw=780, hh=210):
    """kanca için yakın plan merkez dikilitaş: kollar, kemer, tilki postu, gövdede tilki."""
    cv = Canvas()
    under = mask()
    ytop = yb - hgt
    R.arms(under, x - sw / 2 + 6, x + sw / 2 - 6, ytop + hh + 30, 1680, 2.6)
    rel = [(R.fox, x + 6, ytop + hh + 250, 270, True, 0.0), (R.boar, x + 170, ytop + hh * 0.5, 230, True, 0.0)]
    t_pillar(cv, x, yb, hgt, sw, hw, hh, 1, seed=91, rel=rel, under=arr(under), sc=3.2, shadow=False, relh=1.3, ncr=2, base=(210, 180, 140))
    save(cv.image(), name)


def front(name='gb_front', seed=70):
    """ön plan: kaya parçaları ve kuru ot (Remotion'da bulanıklaştırılır)."""
    cv = Canvas()
    rng = np.random.default_rng(seed)
    for (bx, by, bw, bh) in [(-60, 1870, 420, 230), (190, 1950, 260, 130), (760, 1890, 420, 220), (620, 1990, 230, 110)]:
        pts = []
        for k in range(12):
            a = math.pi + math.pi * k / 11
            rr = 1 + rng.uniform(-0.15, 0.1)
            pts.append((bx + bw / 2 + math.cos(a) * bw / 2 * rr, by + math.sin(a) * bh * rr))
        pts += [(bx + bw, by + 200), (bx, by + 200)]
        m = worn(poly(pts), seed + bx, 0.4, 3, 14)
        alb = limestone(m, seed, (200, 182, 146))
        rim = np.clip(m - np.roll(np.roll(m, int(10 * SS), 0), int(8 * SS), 1), 0, 1)
        rgb_ = shade(stone_height(m, 18, 0.35), alb, k=5) * 0.5
        rgb_ = rgb_ + gblur(rim, 3)[..., None] * col((255, 190, 120)) * 0.55
        cv.put(m, rgb_)
    # kuru ot öbekleri
    d_m = mask(); d = draw(d_m)
    for k in range(260):
        gx = rng.uniform(-100, W + 100)
        if 300 < gx < 700 and rng.random() < 0.7:
            continue
        gy = rng.uniform(1880, 2020)
        L = rng.uniform(60, 190); a = -math.pi / 2 + rng.normal(0, 0.35)
        cx_ = gx + math.cos(a) * L * 0.5 + rng.normal(0, 10)
        pts = [P(gx, gy), P(cx_, gy + math.sin(a) * L * 0.6), P(gx + math.cos(a) * L, gy + math.sin(a) * L)]
        d.line(pts, fill=int(rng.uniform(160, 255)), width=int(rng.uniform(2, 5) * SS))
    gm = arr(d_m)
    galb = col((200, 150, 84))[None, None] * (0.45 + 0.75 * gm[..., None])
    cv.put(np.clip(gm * 1.6, 0, 1), galb)
    save(cv.image(), name)


if __name__ == '__main__':
    import sys
    which = sys.argv[1:] or ['sky', 'hills', 'site', 'hero', 'front']
    if 'sky' in which: sky()
    if 'hills' in which:
        hills('gb_far', [(21, 1010, 70, 260, (176, 132, 128), 0.55), (22, 1060, 60, 200, (170, 128, 104), 0.38)], (236, 170, 140))
        hills('gb_mid', [(23, 1110, 50, 220, (184, 146, 100), 0.18)], (236, 176, 140))
    if 'site' in which: site()
    if 'hero' in which: hero()
    if 'front' in which: front()
