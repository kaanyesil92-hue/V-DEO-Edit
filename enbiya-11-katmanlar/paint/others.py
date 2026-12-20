"""Diğer katmanlar: Truva, Çatalhöyük, Pompei (+Vezüv), höyükler, yeni şehir, toprak/kül dokusu, yer altı kesiti."""
import json, math, os
import numpy as np
from core import *
import gobekli as GB
import efes as EF

YY, XX = GB.YY, GB.XX


def ground(cv, hor, base=(168, 138, 98), seed=900, top=None, grass=0.2):
    t1 = persp(tex(seed, 60), hor); t2 = persp(tex(seed + 1, 12), hor); t3 = persp(tex(seed + 2, 3, 3), hor)
    tuft = smooth(persp(tex(seed + 3, 4, 2), hor, 1.0, 0.5), 0.66, 0.76)
    peb = smooth(persp(tex(seed + 4, 2.5, 2), hor), 0.8, 0.86)
    alb = col(base)[None, None] * (1 + (t1[..., None] - 0.5) * 0.35) * (1 + (t2[..., None] - 0.5) * 0.25) * (1 + (t3[..., None] - 0.5) * 0.18)
    alb = alb * (1 - tuft[..., None] * grass) + col((150, 140, 80)) * tuft[..., None] * grass
    alb = alb * (1 - peb[..., None] * 0.5) + col((210, 196, 166)) * peb[..., None] * 0.5
    h = (t2 - 0.5) * 0.25 + peb * 0.3 + tuft * 0.2 + (t1 - 0.5) * 0.4
    rgb = shade(h, alb, k=3) * (0.86 + 0.16 * smooth(YY, hor, hor + 500))[..., None]
    haze = (1 - smooth(YY, hor, hor + 160))[..., None] * 0.35
    rgb = rgb * (1 - haze) + col((228, 176, 136)) * haze
    m = (YY > (top if top is not None else hor)).astype(np.float32)
    cv.put(gblur(m, 0.8), rgb)


def ashlar(cv, m, seed, row=26, blk=(40, 90), base=(196, 176, 140), dark=1.0, slope=0.0, k=6, mud=None):
    """kesme taş örgü (sıralar + düşey derzler), isteğe bağlı eğimli duvar."""
    rng = np.random.default_rng(seed)
    jm = mask(); d = draw(jm)
    ys, xs = np.nonzero(m > 0.5)
    if len(ys) == 0:
        return
    y0, y1 = ys.min() / SS - OY, ys.max() / SS - OY
    x0, x1 = xs.min() / SS - OX, xs.max() / SS - OX
    y = y1
    while y > y0 - row:
        rh = row * rng.uniform(0.8, 1.2)
        d.line([P(x0 - 50, y - rh), P(x1 + 50, y - rh)], fill=255, width=max(1, int(2 * SS)))
        x = x0 - rng.uniform(0, blk[1])
        while x < x1:
            xx = x + (y1 - y) * slope
            d.line([P(xx, y - rh), P(xx + rh * slope, y)], fill=255, width=max(1, int(2 * SS)))
            x += rng.uniform(*blk)
        y -= rh
    J = arr(jm) * m
    a = limestone(m, seed, base) * dark * (1 - J[..., None] * 0.5)
    blocks = (fbm(seed + 1, row * 1.5, 2) - 0.5) * 0.18
    a = a * (1 + blocks[..., None])
    h = stone_height(m, 2.5, 0.12) - gblur(J, 1.0) * 0.4
    cv.put(m, shade(h, a, k=k))


def mudbrick(m, seed, base=(176, 138, 96)):
    a = tint(col(base), N('coarse'), 0.18) * (1 + (N('med')[..., None] - 0.5) * 0.2) * (1 + (N('grain')[..., None] - 0.5) * 0.1)
    straw = smooth(fbm(seed, 1.5, 2, sx=3, sy=0.3), 0.75, 0.82)[..., None]
    return a * (1 - straw * 0.15) + straw * 0.15 * col((214, 186, 130))


# ---------------- Truva ----------------
def truva():
    cv = Canvas()
    hor = 1120
    ground(cv, hor, (164, 138, 96), 910, grass=0.35)
    # Truva VI eğimli sur duvarı: kesme taş, kademeli
    G_ = 1500
    # Hisarlık höyüğü
    hill = poly([(-120, G_ + 30), (-120, G_ - 120), (200, G_ - 210), (900, G_ - 220), (1200, G_ - 130), (1200, G_ + 30)])
    hill = hill * (YY > G_ - 240 + fbm(9101, 40, 3) * 30)
    halb = tint(col((150, 134, 90)), N('coarse'), 0.3)
    hgr = smooth(fbm(9102, 3, 2, sx=0.5, sy=2), 0.5, 0.65)[..., None]
    halb = halb * (1 - hgr * 0.5) + col((132, 128, 70)) * hgr * 0.5
    cv.put(gblur(hill, 2), shade(gblur(hill, 30) * 3 + (fbm(9103, 20, 3) - 0.5) * 0.4, halb, k=4))
    wall = poly([(40, G_), (1040, G_), (1000, G_ - 230), (80, G_ - 230)])
    wall = wall * (YY > G_ - 230 + np.clip(fbm(9104, 25, 4) - 0.35, 0, 1) * 160)
    cv.shadow(wall, 30, 10, 10, 0.5)
    ashlar(cv, wall, 911, row=30, blk=(50, 120), slope=0.17, base=(198, 180, 146))
    # dikey kademeler (offset) — Truva VI surunun tipik çıkıntıları
    for xo in (250, 520, 790):
        st = poly([(xo, G_ - 230), (xo + 10, G_ - 230), (xo + 50, G_), (xo + 40, G_)])
        cv.put(st, np.broadcast_to(col((90, 76, 60)), (CH, CW, 3)) * 1.0)
    # üstte kerpiç duvar kalıntısı (aşınmış)
    # duvar dibinde ve üstünde otlar, yığıntı taşlar
    deb = np.clip(poly([(0, G_ + 20), (1080, G_ + 20), (1080, G_ - 30), (0, G_ - 30)]) * (YY > G_ - 30 + fbm(912, 12, 3) * 50), 0, 1)
    rubble_ = smooth(fbm(913, 6, 3), 0.5, 0.6)
    dalb = tint(col((176, 160, 128)), N('med'), 0.3) * (1 - (1 - rubble_)[..., None] * 0.3)
    cv.put(deb, shade(rubble_ * 0.6 + (N('fine') - 0.5) * 0.2, dalb, k=5))
    # kule (doğu kulesi gibi): kare, kesme taş
    tw = poly([(620, G_ + 6), (900, G_ + 6), (885, G_ - 380), (635, G_ - 380)]) * (YY > G_ - 380 + np.clip(fbm(916, 20, 3) - 0.3, 0, 1) * 140)
    cv.shadow(tw, 40, 12, 12, 0.5)
    ashlar(cv, tw, 915, row=34, blk=(60, 110), base=(204, 186, 150))

    # kapı geçidi
    gate = poly([(330, G_ + 4), (430, G_ + 4), (430, G_ - 160), (330, G_ - 160)])
    cv.put(gate, np.broadcast_to(col((54, 44, 38)), (CH, CW, 3)) * (0.8 + 0.4 * smooth(YY, G_ - 160, G_))[..., None])
    # taş rampa (Truva II)
    ramp = poly([(300, G_ + 120), (460, G_ + 120), (430, G_ + 4), (330, G_ + 4)])
    ashlar(cv, ramp, 919, row=16, blk=(20, 40), base=(186, 168, 136), dark=0.95)
    save(cv.image(), 'tr_main')


# ---------------- Çatalhöyük ----------------
def catal():
    cv = Canvas()
    hor = 1120
    ground(cv, hor, (170, 146, 104), 920, grass=0.3)
    rng = np.random.default_rng(921)
    houses = []
    for row in range(3):
        y = 1330 + row * 70
        x = -40 + row * 30
        while x < 1100:
            w = rng.uniform(110, 170); h = rng.uniform(90, 150) - row * 8
            houses.append((y, x, w, h))
            x += w - 2
    houses.sort()
    for i, (y, x, w, h) in enumerate(houses):
        d = 26  # çatı derinliği (üstten görünüm)
        front = poly([(x, y), (x + w, y), (x + w, y - h), (x, y - h)])
        roof = poly([(x, y - h), (x + w, y - h), (x + w + 18, y - h - d), (x + 18, y - h - d)])
        side = poly([(x + w, y), (x + w + 18, y - d), (x + w + 18, y - h - d), (x + w, y - h)])
        cv.shadow(front, 22, 6, 8, 0.5)
        for m_, k_ in ((side, 0.62), (front, 0.92), (roof, 1.12)):
            mm = worn(m_, 930 + i, 0.18, 1.2, 6)
            cv.put(mm, shade(stone_height(mm, 3, 0.12), mudbrick(mm, 940 + i, (178, 140, 98)) * k_, k=4))
        # çatı ağzı + merdiven (kapı yok: girişler çatıdan)
        hx = x + w * rng.uniform(0.35, 0.6); hy = y - h - d * 0.5
        hm = ellipse(hx, hy, 14, 6)
        cv.put(hm, np.broadcast_to(col((40, 30, 24)), (CH, CW, 3)) * 1.0)
        lm = mask(); dd = draw(lm)
        for sx in (-7, 7):
            dd.line([P(hx + sx, hy + 2), P(hx + sx + 6, hy - 62)], fill=255, width=int(3.2 * SS))
        for k in range(5):
            yy = hy - 8 - k * 12
            dd.line([P(hx - 7 + (hy - yy) * 0.1, yy), P(hx + 7 + (hy - yy) * 0.1, yy)], fill=255, width=int(2.4 * SS))
        lmm = arr(lm)
        cv.shadow(lmm, 8, 4, 2, 0.5)
        cv.put(lmm, np.broadcast_to(col((96, 70, 44)), (CH, CW, 3)) * (0.8 + 0.4 * N('fine')[..., None]))
    save(cv.image(), 'ca_main')


# ---------------- Pompei ----------------
def vesuv():
    cv = Canvas()
    # Somma-Vezüv: geniş koni, iki tepe
    top = 1090 - 330 * np.exp(-((XX - 560) / 330) ** 2) - 120 * np.exp(-((XX - 820) / 140) ** 2)
    top = top + (fbm(950, 30, 3, shape=(4, CW))[1][None, :] - 0.5) * 20
    m = gblur((YY >= top).astype(np.float32), 0.8)
    alb = tint(col((112, 104, 104)), N('coarse'), 0.2)
    gul = np.abs(np.sin((XX - 560) / 18 + fbm(951, 40, 3) * 4)) * smooth(YY, 800, 1100)
    rgb = shade(((1090 - top) / 400).clip(0, 1) * 0 + gul * 0.15 + (fbm(952, 60, 4) - 0.5) * 0.6, alb, k=4)
    rgb = rgb * 0.72 + col((200, 160, 150)) * 0.28
    cv.put(m, rgb)
    save(cv.image(), 'po_vesuv')


def pompei():
    cv = Canvas()
    hor = 1130
    ground(cv, hor, (150, 140, 122), 960, grass=0.25)
    G_ = 1470
    # Jüpiter tapınağı podyumu + basamaklar
    pod = poly([(330, G_ - 40), (760, G_ - 40), (760, G_ - 190), (330, G_ - 190)])
    cv.shadow(pod, 30, 10, 10, 0.5)
    ashlar(cv, pod, 961, row=22, blk=(30, 60), base=(170, 156, 136))
    for i in range(7):
        sm = poly([(430 + i * 4, G_ - 40 - i * 21), (660 - i * 4, G_ - 40 - i * 21), (660 - i * 4, G_ - 61 - i * 21), (430 + i * 4, G_ - 61 - i * 21)])
        cv.put(sm, EF.marble(sm, 962 + i, (190, 178, 158)) * (0.75 + 0.12 * (i % 2)))
    # podyum üstünde kırık sütunlar
    for i, x in enumerate([360, 430, 500, 590, 660, 730]):
        fr = [0.95, 0.45, 0.7, 0.3, 0.8, 0.55][i]
        EF.column(cv, x, G_ - 190 - 280 * fr, G_ - 190, 15, 963 + i, 'cor', 0.9, (20, 6, 6, 0.45), broken=fr < 0.9)
    # forum sütun dizisi (öne ve yanlara; tüf, gri)
    for side in (-1, 1):
        for k in range(5):
            x = 540 + side * (330 + k * 70)
            y = G_ + 40 + k * 40
            s_ = 1 + k * 0.12
            fr = [0.9, 0.5, 0.75, 0.35, 0.6][k]
            EF.column(cv, x, y - 260 * fr * s_, y, 13 * s_, 970 + k + (side > 0) * 10, 'ion', 0.82, (24, 6, 6, 0.45), broken=fr < 0.85)
    # kemer (Germanicus kemeri benzeri) arkada sağ
    ar = np.clip(poly([(820, G_ - 20), (960, G_ - 20), (960, G_ - 260), (820, G_ - 260)]) - (ellipse(890, G_ - 120, 40, 50) + poly([(850, G_ - 20), (930, G_ - 20), (930, G_ - 120), (850, G_ - 120)])), 0, 1)
    ar = ar * (YY > G_ - 260 + fbm(980, 10, 3) * 50)
    cv.shadow(ar, 20, 8, 8, 0.45)
    cv.put(worn(ar, 981, 0.3, 1.2, 6), shade(stone_height(ar, 3, 0.15), mudbrick(ar, 982, (176, 120, 96)), k=4))
    save(cv.image(), 'po_main')


# ---------------- höyükler ("ve diğerleri") ----------------
def mounds():
    cv = Canvas()
    hor = 1120
    ground(cv, hor, (168, 140, 96), 990, grass=0.45)
    # ufukta puslu antik kent silüetleri: sütun öbekleri, kemer, basamaklı höyük, burçlu sur
    sm = mask(); d = draw(sm); r = np.random.default_rng(1980)
    def cols(x0, n, hmin, hmax):
        for k in range(n):
            hh = r.uniform(hmin, hmax); xx = x0 + k * 16
            d.rectangle(PP([(xx, hor + 4 - hh), (xx + 7, hor + 6)]), fill=255)
            if r.random() < 0.6: d.rectangle(PP([(xx - 2, hor + 4 - hh - 4), (xx + 9, hor + 4 - hh)]), fill=255)
    cols(40, 6, 26, 62); cols(610, 4, 30, 56)
    d.rectangle(PP([(150, hor - 4 - 10), (240, hor + 6)]), fill=255)  # yıkık duvar
    for k in range(5): d.rectangle(PP([(150 + k * 19, hor - 24), (160 + k * 19, hor - 10)]), fill=255)
    for k, (w_, h_) in enumerate([(150, 14), (116, 14), (84, 14), (52, 12)]):  # basamaklı höyük
        d.rectangle(PP([(420 - w_ / 2, hor + 4 - 14 * (k + 1)), (420 + w_ / 2, hor + 6 - 14 * k)]), fill=255)
    d.polygon(PP([(820, hor + 6), (820, hor - 40), (836, hor - 56), (860, hor - 62), (884, hor - 56), (900, hor - 40), (900, hor + 6),
                  (884, hor + 6), (884, hor - 34), (860, hor - 44), (836, hor - 34), (836, hor + 6)]), fill=255)  # kemer
    cols(940, 5, 20, 48)
    smm = gblur(arr(sm), 1.1)
    cv.put(smm * 0.8, col((142, 98, 90))[None, None] * (1 + (N('vstreak')[..., None] - 0.5) * 0.1))
    spec = [(180, 1210, 520, 55), (760, 1200, 600, 70), (420, 1330, 700, 95), (1000, 1370, 560, 80), (90, 1520, 620, 110), (700, 1580, 820, 140)]
    spec.sort(key=lambda t: t[1])
    for i, (x, y, w, h) in enumerate(spec):
        q = np.clip(np.abs((XX - x) / (w / 2)), 0, 1)
        prof = 0.5 + 0.5 * np.cos(q * math.pi)
        top = y - h * prof + (fbm(991 + i, 30, 3) - 0.5) * 10
        m = gblur(((YY >= top) * (YY <= y + 40 * prof) * (q < 1)).astype(np.float32), 2.0)
        hm = np.clip((YY - top) / (h + 1), 0, 1) * 0 + prof * 1.2 + (fbm(995 + i, 15, 3) - 0.5) * 0.12
        hm = gblur(hm * m, 6)
        t2 = N('med')
        alb = col((176, 146, 98))[None, None] * (1 + (N('coarse')[..., None] - 0.5) * 0.3)
        grass = smooth(fbm(996 + i, 3, 2, sx=0.5, sy=2), 0.5, 0.65)[..., None]
        alb = alb * (1 - grass * 0.45) + col((150, 140, 76)) * grass * 0.45
        # yamaçta açığa çıkmış taş sırası (kalıntı izi)
        if i in (2, 5):  # kazı açması: basamaklı kesit, taş duvar izleri
            cut = poly([(x - w * 0.12, y - h * 0.5), (x + w * 0.1, y - h * 0.55), (x + w * 0.12, y - h * 0.1), (x - w * 0.14, y - h * 0.05)]) * m
            calb = tint(col((150, 118, 82)), N('med'), 0.3)
            wallb = smooth(np.sin((YY - y) / 7), 0.6, 0.9) * smooth(fbm(1999 + i, 8, 3), 0.4, 0.6)
            calb = calb * (1 - wallb[..., None] * 0.5) + col((206, 190, 160)) * wallb[..., None] * 0.5
            alb = alb * (1 - cut[..., None]) + calb * cut[..., None]
        cv.shadow(m, 60, 4, 24, 0.3)
        cv.put(m, shade(hm, alb, k=4))
        if i in (2, 5):  # açmanın ızgara ipleri, kazıklar, elek yığını
            gm = mask(); d = draw(gm)
            x0c, x1c, y0c, y1c = x - w * 0.12, x + w * 0.11, y - h * 0.52, y - h * 0.08
            for k in range(5):
                xx = x0c + (x1c - x0c) * k / 4
                d.line(PP([(xx, y0c), (xx + 4, y1c)]), fill=255, width=max(1, int(1.2 * SS)))
            for k in range(4):
                yy = y0c + (y1c - y0c) * k / 3
                d.line(PP([(x0c, yy), (x1c + 3, yy)]), fill=255, width=max(1, int(1.2 * SS)))
            cv.put(arr(gm) * 0.75, np.broadcast_to(col((236, 228, 206)), (CH, CW, 3)) * 1.0)
            pm = mask(); d = draw(pm)
            for (px, pyy) in [(x0c, y0c), (x1c, y0c), (x0c, y1c), (x1c, y1c)]:
                d.rectangle(PP([(px - 2, pyy - 12), (px + 2, pyy + 2)]), fill=255)
            cv.put(arr(pm), np.broadcast_to(col((120, 86, 52)), (CH, CW, 3)) * 1.0)
            hpm = ellipse(x + w * 0.24, y - h * 0.25, w * 0.07, h * 0.12) * (YY < y - h * 0.22)
            cv.shadow(hpm, 18, 3, 8, 0.3)
            cv.put(gblur(hpm, 1.0), shade(np.clip(1 - np.abs((XX - (x + w * 0.24)) / (w * 0.07)), 0, 1) * 0.8 + (N('fine') - 0.5) * 0.2, col((150, 116, 80))[None, None] * np.ones((CH, CW, 1), np.float32), k=4))
        if i == 3:  # gölgelik çadır (kazı alanı)
            tx, ty = x - w * 0.05, y - h * 0.62
            pole = np.maximum(rect(tx - 70, ty, tx - 66, ty + 46), rect(tx + 66, ty, tx + 70, ty + 46))
            cv.put(pole, np.broadcast_to(col((96, 80, 64)), (CH, CW, 3)) * 1.0)
            roof = poly([(tx - 84, ty + 4), (tx + 84, ty + 4), (tx + 60, ty - 12), (tx, ty - 26), (tx - 60, ty - 12)])
            cv.shadow(roof, 30, 26, 10, 0.35)
            cv.put(roof, col((226, 222, 208))[None, None] * (1 - smooth(YY, ty - 26, ty + 4)[..., None] * 0.22) * np.ones((CH, CW, 1), np.float32))
    save(cv.image(), 'mo_main')


# ---------------- yeni şehir ----------------
def _hash(ix, iy, k):
    return np.mod(np.sin(ix * 12.9898 + iy * 78.233 + k * 37.719) * 43758.5453, 1.0)


ROAD = (1588, 1668)  # yol bandı (dünya y); Remotion'daki araçlar bu banda göre


def city():
    cv = Canvas()
    hor = 1300
    ground(cv, hor, (128, 140, 90), 1000, grass=0.6)
    # ufukta puslu alçak şehir (derinlik)
    rng = np.random.default_rng(1050)
    fm = mask(); d = draw(fm); x = -60
    while x < W + 60:
        w_ = rng.uniform(18, 60); h_ = rng.uniform(14, 70) * (1.6 if rng.random() < 0.12 else 1)
        d.rectangle(PP([(x, hor + 6 - h_), (x + w_, hor + 12)]), fill=255); x += w_ + rng.uniform(0, 8)
    fmm = gblur(arr(fm), 0.8)
    far = col((150, 150, 168))[None, None] * (1 + (N('vstreak')[..., None] - 0.5) * 0.12)
    cv.put(fmm, far)
    # yol, kaldırım, ağaç sırası
    r0, r1 = ROAD
    side = rect(-OX, r0 - 16, W + OX, r0); cv.put(side, col((176, 170, 158))[None, None] * (1 + (N('fine')[..., None] - 0.5) * 0.2))
    road = rect(-OX, r0, W + OX, r1)
    asph = col((70, 72, 76))[None, None] * (1 + (N('fine')[..., None] - 0.5) * 0.35) * (1 + (N('med')[..., None] - 0.5) * 0.2)
    mid = (r0 + r1) / 2
    dash = (np.abs(YY - mid) < 2.2) * (np.mod(XX, 90) < 48)
    edge = (np.abs(YY - (r0 + 5)) < 1.6) + (np.abs(YY - (r1 - 5)) < 1.6)
    asph = asph * (1 - np.clip(dash + edge, 0, 1)[..., None] * 0.9) + col((222, 214, 190)) * np.clip(dash + edge, 0, 1)[..., None] * 0.9
    cv.put(road, asph)
    cv.put(rect(-OX, r1, W + OX, r1 + 14), col((170, 164, 152))[None, None] * (1 + (N('fine')[..., None] - 0.5) * 0.2))
    save(cv.image(), 'yn_ground')

    # --- kuleler ---
    # x, genişlik, yükseklik, tür, yan yüz oranı
    spec = [(70, 130, 520, 'frame'), (205, 112, 770, 'spire'), (332, 138, 600, 'glass'), (472, 134, 910, 'setback'),
            (612, 150, 700, 'glass'), (748, 116, 830, 'slant'), (872, 136, 560, 'frame'), (1002, 140, 670, 'setback')]
    cv2 = Canvas()
    G_ = 1560
    towers = []
    clouds = fbm(1060, 70, 4, sx=5, sy=1)
    sky_hi, sky_mid, sky_lo = col((98, 128, 172)), col((196, 176, 172)), col((232, 204, 176))
    for i, (x, w, h, kind) in enumerate(spec):
        x0, x1, y0 = x - w / 2, x + w / 2, G_ - h
        sw = w * 0.24                      # gölgede kalan yan yüz
        xf = x1 - sw
        top_extra = 0
        if kind == 'setback':
            m = np.maximum(rect(x0, y0 + h * 0.18, x1, G_), rect(x0 + w * 0.16, y0, x1 - w * 0.16, G_))
            m = np.maximum(m, rect(x0 + w * 0.32, y0 - 40, x1 - w * 0.32, y0 + 4))
            top_extra = 40
        elif kind == 'spire':
            m = rect(x0, y0, x1, G_)
            m = np.maximum(m, poly([(x0 + w * 0.2, y0 + 2), (x1 - w * 0.2, y0 + 2), (x + 2, y0 - 120)]))
            top_extra = 120
        elif kind == 'slant':
            m = poly([(x0, y0 + 70), (x1, y0 - 30), (x1, G_), (x0, G_)])
            top_extra = 30
        else:
            m = rect(x0, y0, x1, G_)
        yt = y0 - top_extra
        rel = np.clip((YY - yt) / (G_ - yt), 0, 1)[..., None]
        if kind == 'frame':
            # beton çerçeve + delik pencereler
            cw_, ch_ = 16.0, 22.0
            u = np.mod((XX - x0) / cw_, 1.0); v = np.mod((YY - y0) / ch_, 1.0)
            winm = ((u > 0.22) & (u < 0.86) & (v > 0.28) & (v < 0.86)).astype(np.float32)
            conc = col((198, 190, 178))[None, None] * (1 + (N('med')[..., None] - 0.5) * 0.12) * (1 + (N('vstreak')[..., None] - 0.5) * 0.1)
            glassc = (sky_mid * 0.5 + sky_hi * 0.5) * 0.55
            a = conc * (1 - winm[..., None]) + glassc * winm[..., None]
            ix = np.floor((XX - x0) / cw_); iy = np.floor((YY - y0) / ch_)
        else:
            cw_, ch_ = 18.0, 24.0
            # gökyüzü yansıması: her panel hafif farklı açı -> örnek y kayması
            ix = np.floor((XX - x0) / cw_); iy = np.floor((YY - y0) / ch_)
            jit = (_hash(ix, iy, i) - 0.5) * 0.10 + (_hash(ix, 0, i + 9) - 0.5) * 0.08
            r_ = np.clip(rel[..., 0] * 0.9 + jit, 0, 1)[..., None]
            refl = sky_hi * (1 - smooth(r_, 0.0, 0.6)) + sky_mid * smooth(r_, 0.0, 0.6)
            refl = refl * (1 - smooth(r_, 0.55, 1.0)) + sky_lo * smooth(r_, 0.55, 1.0)
            cl = smooth(np.roll(clouds, int(i * 90), axis=1), 0.5, 0.78)[..., None] * (1 - rel * 0.6) * 0.55
            refl = refl * (1 - cl) + col((250, 236, 226)) * cl
            a = refl * (0.82 + 0.1 * (_hash(ix, iy, i + 3)[..., None]))
            u = np.mod((XX - x0) / cw_, 1.0); v = np.mod((YY - y0) / ch_, 1.0)
            mull = (u < 0.07).astype(np.float32); span = (v < 0.2).astype(np.float32)
            a = a * (1 - mull[..., None] * 0.35) * (1 - span[..., None] * 0.32)
            # güneş parıltısı (sol üst yüzde)
            glint = np.exp(-(((XX - (x0 + w * 0.3)) / (w * 0.5)) ** 2 + ((YY - (yt + h * 0.25)) / (h * 0.25)) ** 2))[..., None]
            a = a + col((255, 230, 190)) * glint * 0.28
        # yanan pencereler (şafak)
        lit = ((_hash(ix, iy, i + 21) > 0.955) & (np.mod((XX - x0) / cw_, 1.0) > 0.12) & (np.mod((YY - y0) / ch_, 1.0) > 0.28)).astype(np.float32)
        lit = lit * (0.6 + 0.4 * _hash(ix, iy, i + 22))
        a = a * (1 - lit[..., None] * 0.7) + col((255, 206, 140)) * lit[..., None] * 0.7
        # yan yüz gölgede
        sidem = smooth(XX, xf - 0.5, xf + 0.5)[..., None]
        a = a * (1 - sidem * 0.48) * (1 - sidem * col((0.0, 0.03, -0.06)))
        # sol köşe ışık çizgisi, alt kat gölgesi, hafif pus
        edgel = (np.abs(XX - (x0 + 1.5)) < 1.6).astype(np.float32)[..., None]
        a = a * (1 - edgel * 0.4) + col((255, 236, 210)) * edgel * 0.4
        a = a * (1 - (smooth(YY, G_ - 60, G_)[..., None]) * 0.35)
        a = a * 0.9 + col((226, 196, 176)) * 0.1
        # tepe: teknik kat / anten
        cv2.put(m, a)
        crown_y = yt
        if kind in ('glass', 'frame'):
            cr = rect(x0 + 6, y0 - 14, x1 - 6, y0)
            cv2.put(cr, np.broadcast_to(col((96, 104, 114)), (CH, CW, 3)) * 1.0)
            crown_y = y0 - 14
        if kind in ('spire', 'setback'):
            ant = rect(x - 1.5, crown_y - 60, x + 1.5, crown_y + 2)
            cv2.put(ant, np.broadcast_to(col((120, 124, 130)), (CH, CW, 3)) * 1.0)
            crown_y -= 60
        towers.append({'x0': x0, 'x1': x1, 'y0': crown_y, 'y1': G_})
    save(cv2.image(), 'yn_towers')
    json.dump(towers, open(os.path.join(os.path.dirname(OUT), '..', 'src', 'towers.json'), 'w'))
    json.dump({'road': ROAD}, open(os.path.join(os.path.dirname(OUT), '..', 'src', 'city.json'), 'w'))


# ---------------- toprak/kül örtüsü dokusu ----------------
def soil(name='soil_tex', base=(132, 100, 68), ash=False, seed=1100):
    cv = Canvas()
    m = np.ones((CH, CW), np.float32)
    c = N('coarse'); md = N('med'); f = N('fine')
    strata = (np.sin(YY / 26 + fbm(seed, 80, 3) * 6) * 0.5 + 0.5)
    a = col(base)[None, None] * (1 + (strata[..., None] - 0.5) * 0.18) * (1 + (md[..., None] - 0.5) * 0.3) * (1 + (f[..., None] - 0.5) * 0.18)
    if not ash:
        peb = smooth(fbm(seed + 1, 3, 2), 0.82, 0.88)[..., None]
        a = a * (1 - peb * 0.6) + col((188, 170, 140)) * peb * 0.6
        dark = smooth(fbm(seed + 2, 30, 3), 0.6, 0.8)[..., None]
        a = a * (1 - dark * 0.2)
    h = (md - 0.5) * 0.4 + (f - 0.5) * 0.3 + (peb[..., 0] * 0.4 if not ash else 0)
    cv.put(m, shade(h, a, k=3, light=np.array([-0.5, -0.6, 0.6], np.float32)))
    save(cv.image(), name)


def under():
    """İbret sahnesindeki yer altı kesiti (dünya y 0..1920 → ekranda 1920 altına konur)."""
    cv = Canvas()
    m = np.ones((CH, CW), np.float32)
    c = N('coarse'); md = N('med'); f = N('fine')
    strata = smooth(np.sin(YY / 45 + fbm(1201, 160, 3, sx=6, sy=0.6) * 3), -0.3, 0.7)
    depth = smooth(YY, -90, 1900)
    a = col((150, 116, 80))[None, None] * (1 - depth[..., None] * 0.45) * (1 + (strata[..., None] - 0.5) * 0.22) * (1 + (gblur(md, 2)[..., None] - 0.5) * 0.12) * (1 + (N('hstreak')[..., None] - 0.5) * 0.15)
    peb = smooth(fbm(1202, 4, 2), 0.82, 0.88)[..., None]
    a = a * (1 - peb * 0.5) + col((176, 160, 130)) * peb * 0.5 * (1 - depth[..., None] * 0.4)
    cv.put(m, shade((md - 0.5) * 0.4 + peb[..., 0] * 0.4, a, k=3))
    # kökler (üstte)
    rm = mask(); d = draw(rm); rng = np.random.default_rng(1203)
    for k in range(40):
        x = rng.uniform(0, W); y = -60; ang = math.pi / 2 + rng.normal(0, 0.3); L = rng.uniform(80, 300); wd = rng.uniform(1.5, 5)
        pts = [(x, y)]
        for s in range(14):
            ang += rng.normal(0, 0.25); x += math.cos(ang) * L / 14; y += math.sin(ang) * L / 14; pts.append((x, y))
        d.line(PP(pts), fill=255, width=int(wd * SS))
    rmm = arr(rm)
    cv.put(rmm * 0.85, np.broadcast_to(col((92, 66, 44)), (CH, CW, 3)) * 1.0)
    # gömülü Göbekli dikilitaşları
    for k, (x, yb, h, sw) in enumerate([(250, 1560, 520, 80), (540, 1600, 640, 100), (830, 1560, 520, 80)]):
        rel = [((GB.R.fox, GB.R.boar, GB.R.vulture)[k], x, yb - h * 0.45, 70 + sw * 0.3, k == 2, 0.0)]
        GB.t_pillar(cv, x, yb, h, sw, sw * 2.6, sw * 0.9, 1 if k != 2 else -1, seed=1210 + k, rel=rel, sc=1.6, shadow=False, dark=0.78, relh=0.9)
    # devrik Efes sütun tamburu ve başlık
    dm = poly([(80, 1820), (360, 1760), (376, 1840), (96, 1900)])
    cv.put(worn(dm, 1220, 0.3, 1.5, 8), shade(stone_height(dm, 8, 0.2), EF.marble(dm, 1221) * 0.75, k=5))
    cm = worn(ellipse(800, 1830, 90, 46), 1222, 0.35, 1.5, 8)
    cv.put(cm, shade(stone_height(cm, 10, 0.3), EF.marble(cm, 1223) * 0.72, k=5))
    # çömlek kırıkları
    for k in range(14):
        x = rng.uniform(60, 1020); y = rng.uniform(300, 1800)
        sm_ = worn(ellipse(x, y, rng.uniform(7, 14), rng.uniform(3, 6)), 1230 + k, 0.5, 0.6, 3)
        cv.put(sm_ * 0.85, np.broadcast_to(col((146, 90, 62)), (CH, CW, 3)) * (0.7 + 0.3 * N('fine')[..., None]))
    save(cv.image(), 'ib_under')


if __name__ == '__main__':
    import sys
    which = sys.argv[1:] or ['truva', 'catal', 'vesuv', 'pompei', 'mounds', 'city', 'soil', 'under']
    for w in which:
        if w == 'soil':
            soil(); soil('ash_tex', (118, 112, 106), ash=True, seed=1150)
        else:
            globals()[w]()
