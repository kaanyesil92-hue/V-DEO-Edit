"""Efes katmanları: gökyüzü, tepeler + Büyük Tiyatro, Celsus Kütüphanesi cephesi, Kuretler Caddesi, ön plan."""
import math
import numpy as np
from core import *
import gobekli as GB

YY, XX = GB.YY, GB.XX
GE = 1460  # cadde seviyesi (cephe önü)
HOR = 1180  # ufuk


def marble(m, seed=0, base=(234, 224, 204), stain=1.0):
    c = N('coarse'); md = N('med'); g = N('grain')
    a = tint(col(base), c, 0.10) * (1 + (md[..., None] - 0.5) * 0.08) * (1 + (g[..., None] - 0.5) * 0.06)
    vn = fbm(seed + 300, 40, 4)
    vein = np.exp(-np.abs(np.sin((XX * 0.012 + YY * 0.02 + vn * 9))) * 30)[..., None]
    a = a * (1 - vein * 0.12)
    st = smooth(N('vstreak'), 0.55, 0.85)[..., None] * stain
    pat = smooth(N('huge'), 0.45, 0.85)[..., None] * stain
    a = a * (1 - st * 0.22) * (1 - pat * 0.10) + pat * col((190, 150, 110)) * 0.06
    pits = smooth(N('fine'), 0.82, 0.9)[..., None]
    return a * (1 - pits * 0.15)


def put_block(cv, m, seed, hscale=1.0, bevel=3, alb=None, k=6, dark=1.0, rough=0.06, wear=0.25, shadow=None):
    if shadow is not None:
        cv.shadow(m, shadow[0], shadow[1], shadow[2], shadow[3])
    m = worn(m, seed, wear, 1.2, 5) if wear > 0 else m
    h = stone_height(m, bevel, rough) * hscale
    a = (alb if alb is not None else marble(m, seed)) * dark
    cv.put(m, shade(h, a, k=k))
    return m


def column(cv, cx, y0, y1, r, seed, cap='cor', dark=1.0, shadow=(14, 6, 5, 0.5), broken=False):
    """düz gövdeli sütun: kaide, silindir gölgelemesi, Korint/İyon başlık."""
    if shadow:
        cv.shadow(rect(cx - r, y0, cx + r, y1), shadow[0], shadow[1], shadow[2], shadow[3])
    capH = r * 2.6 if cap == 'cor' else r * 1.3
    baseH = r * 1.1
    sh0 = y0 + (capH if cap else 0)
    shaft = rect(cx - r, sh0, cx + r, y1 - baseH)
    if broken:
        bm = mask(); rng = np.random.default_rng(seed)
        pts = [(cx - r - 2, y0 + r * 2)] + [(cx - r + 2 * r * k / 6, y0 + rng.uniform(0, r * 2.4)) for k in range(7)] + [(cx + r + 2, y0 + r * 2), (cx + r + 2, y1), (cx - r - 2, y1)]
        shaft = shaft * poly(pts)
    prof = np.sqrt(np.clip(1 - ((XX - cx) / r) ** 2, 0, 1))
    h = prof * r / 6.5 + (N('fine') - 0.5) * 0.05
    put_block(cv, shaft, seed, alb=marble(shaft, seed), dark=dark, wear=0.12) if False else None
    sm = worn(shaft, seed, 0.15, 0.8, 4)
    a = marble(sm, seed) * dark
    cv.put(sm, shade(h * sm, a, k=6))
    # kaide: torus halkaları
    for k_, (yy0, yy1, ww) in enumerate([(y1 - baseH, y1 - baseH * 0.55, r * 1.25), (y1 - baseH * 0.55, y1, r * 1.45)]):
        bm = rect(cx - ww, yy0, cx + ww, yy1)
        prof2 = np.sqrt(np.clip(1 - ((XX - cx) / ww) ** 2, 0, 1)) * np.sqrt(np.clip(1 - ((YY - (yy0 + yy1) / 2) / ((yy1 - yy0) / 2 + 0.01)) ** 2, 0, 1))
        cv.put(worn(bm, seed + k_, 0.2, 0.8, 4), shade(prof2 * r / 7 * bm, marble(bm, seed) * dark, k=6))
    if not cap or broken:
        return
    if cap == 'cor':
        # Korint: yukarı genişleyen çan + akantus yaprak sıraları + abakus
        cm = poly([(cx - r * 1.05, y0 + capH), (cx + r * 1.05, y0 + capH), (cx + r * 1.65, y0 + r * 0.55), (cx - r * 1.65, y0 + r * 0.55)])
        leaf = np.abs(np.sin((XX - cx) / (r * 0.38))) ** 0.6 * smooth(YY, y0 + r * 0.5, y0 + capH)
        curl = np.abs(np.sin((XX - cx) / (r * 0.6) + 1)) * (1 - smooth(YY, y0 + r * 0.5, y0 + r * 1.4))
        h = (leaf * 0.6 + curl * 0.4 + np.sqrt(np.clip(1 - ((XX - cx) / (r * 1.6)) ** 2, 0, 1))) * cm * r / 12
        h = h + (fbm(seed + 400, 3, 3) - 0.5) * 0.25 * cm
        cv.put(worn(cm, seed + 3, 0.25, 0.8, 3), shade(h, marble(cm, seed) * dark * 0.97, k=7))
        ab = rect(cx - r * 1.8, y0, cx + r * 1.8, y0 + r * 0.55)
        put_block(cv, ab, seed + 4, bevel=1.5, dark=dark)
    else:
        # İyon: volütler
        ab = rect(cx - r * 1.6, y0 + r * 0.3, cx + r * 1.6, y0 + capH)
        put_block(cv, ab, seed + 4, bevel=1.5, dark=dark)
        for sx in (-1, 1):
            vm = ellipse(cx + sx * r * 1.55, y0 + capH * 0.62, r * 0.55, r * 0.55)
            ang = np.arctan2(YY - (y0 + capH * 0.62), XX - (cx + sx * r * 1.55))
            rr = np.sqrt((XX - (cx + sx * r * 1.55)) ** 2 + (YY - (y0 + capH * 0.62)) ** 2)
            spiral = np.abs(np.sin(rr / (r * 0.09) - ang)) * vm
            cv.put(vm, shade((spiral * 0.4 + 0.6) * vm * r / 12, marble(vm, seed) * dark, k=6))


def entab(cv, x0, x1, y0, y1, seed, dark=1.0, dentils=True, shadow=(10, 10, 6, 0.55)):
    """saçaklık: arşitrav (3 bant), friz, diş sırası, korniş."""
    hgt = y1 - y0
    cv.shadow(rect(x0, y0, x1, y1), shadow[0], shadow[1], shadow[2], shadow[3])
    bands = [(0.62, 1.0, 0.0), (0.50, 0.62, 0.15), (0.40, 0.50, 0.3), (0.26, 0.40, 0.45), (0.14, 0.26, 0.6), (0.0, 0.14, 0.8)]
    for i, (a, b, out) in enumerate(bands):
        m = rect(x0 - out * hgt * 0.25, y0 + a * hgt * 0, y0 + (1 - a) * hgt, y0 + (1 - a) * hgt + 0) if False else rect(x0 - out * hgt * 0.22, y0 + (1 - b) * hgt, x1 + out * hgt * 0.22, y0 + (1 - a) * hgt)
        h = gblur(m, 1.5) * (0.6 + out) + (N('fine') - 0.5) * 0.02
        alb = marble(m, seed + i) * dark * (0.94 if i % 2 else 1.0)
        mm = worn(m, seed + i, 0.25, 1.0, 4)
        cv.put(mm, shade(h * mm, alb, k=6))
    if dentils:
        dm = mask(); d = draw(dm)
        yy0 = y0 + (1 - 0.26) * hgt; yy1 = y0 + (1 - 0.14) * hgt
        x = x0 - 0.12 * hgt
        while x < x1 + 0.1 * hgt:
            d.rectangle([P(x, yy0 + 1), P(x + hgt * 0.07, yy1 - 1)], fill=255)
            x += hgt * 0.12
        dmm = arr(dm)
        cv.put(dmm, shade(gblur(dmm, 0.8) * 0.8, marble(dmm, seed + 9) * dark * 1.04, k=6))
        gap = np.clip(rect(x0 - 0.12 * hgt, yy0, x1 + 0.12 * hgt, yy1) - dmm, 0, 1)
        cv.rgb *= (1 - gap[..., None] * 0.35)


def pediment(cv, x0, x1, ybase, hpk, seed, kind='tri', dark=1.0):
    cx = (x0 + x1) / 2
    if kind == 'tri':
        outer = poly([(x0 - 6, ybase), (x1 + 6, ybase), (cx, ybase - hpk - 6)])
        inner = poly([(x0 + 16, ybase - 4), (x1 - 16, ybase - 4), (cx, ybase - hpk + 14)])
    else:
        outer = ellipse(cx, ybase, (x1 - x0) / 2 + 6, hpk + 6) * (YY < ybase)
        inner = ellipse(cx, ybase - 4, (x1 - x0) / 2 - 14, hpk - 12) * (YY < ybase - 4)
    cv.shadow(outer, 10, 10, 6, 0.5)
    put_block(cv, outer, seed, bevel=2.5, dark=dark, wear=0.3)
    tymp = inner
    cv.put(tymp, shade(stone_height(tymp, 2, 0.04) * 0.4, marble(tymp, seed + 1) * dark * 0.84, k=5))


def statue(cv, cx, yb, h, seed, dark=1.0):
    """nişteki giyimli heykel (yüz detayı yok): dökümlü elbise kıvrımları."""
    w = h * 0.26
    pts = [(cx - w * 0.12, yb - h * 0.84), (cx - w * 0.52, yb - h * 0.8), (cx - w * 0.6, yb - h * 0.62), (cx - w * 0.5, yb - h * 0.42),
           (cx - w * 0.56, yb), (cx + w * 0.56, yb), (cx + w * 0.5, yb - h * 0.42), (cx + w * 0.62, yb - h * 0.6), (cx + w * 0.52, yb - h * 0.8), (cx + w * 0.12, yb - h * 0.84)]
    m = np.maximum(poly(pts), ellipse(cx, yb - h * 0.91, w * 0.17, h * 0.07))
    m = np.maximum(m, rect(cx - w * 0.07, yb - h * 0.87, cx + w * 0.07, yb - h * 0.82))
    m = worn(m, seed, 0.25, 0.8, 3)
    folds = np.abs(np.sin((XX - cx) / (w * 0.09) + fbm(seed + 9, 20, 2) * 3)) * smooth(YY, yb - h * 0.75, yb)
    h_ = (np.sqrt(np.clip(1 - ((XX - cx) / (w * 0.62)) ** 2, 0, 1)) + folds * 0.35) * m * h / 120
    cv.shadow(m, 8, 4, 4, 0.55)
    cv.put(m, shade(h_, marble(m, seed, (226, 214, 192)) * dark * 0.95, k=6))


def celsus(cv, cx=470, W_=640, base=GE, sc=1.0, dark=1.0):
    """Celsus Kütüphanesi: iki katlı cephe (oranlar gerçeğe yakın)."""
    x0, x1 = cx - W_ / 2, cx + W_ / 2
    u = W_ / 740
    # merdiven (9 basamak)
    nst = 9; sh = 7 * u
    for i in range(nst):
        yy1 = base - i * sh; yy0 = yy1 - sh
        ext = 40 * u + (nst - i) * 2.0 * u
        m = rect(x0 - ext, yy0, x1 + ext, yy1)
        alb = marble(m, 500 + i, (220, 206, 182)) * dark
        tread = 1 - smooth(YY, yy0 + sh * 0.25, yy0 + sh * 0.45)
        lit = 0.62 + 0.38 * tread
        cv.put(worn(m, 500 + i, 0.3, 0.8, 4), alb * lit[..., None] * (0.82 + 0.1 * (i / nst)))
    pod = base - nst * sh
    top = pod - 640 * u
    # arka duvar (taş blok örgüsü)
    wall = rect(x0, top + 40 * u, x1, pod) * (YY > top + 40 * u + fbm(601, 14, 3) * 50 * u)
    jm = mask(); d = draw(jm)
    y = pod
    row = 0
    while y > top:
        y2 = y - 26 * u
        d.line([P(x0, y2), P(x1, y2)], fill=255, width=max(1, int(1.2 * SS)))
        off = (row % 2) * 30 * u
        x = x0 + off
        while x < x1:
            d.line([P(x, y2), P(x, y)], fill=255, width=max(1, int(1.2 * SS)))
            x += 60 * u
        y = y2; row += 1
    joints = arr(jm) * wall
    walb = marble(wall, 600, (222, 206, 180)) * dark * 0.88 * (1 - joints[..., None] * 0.18)
    cv.put(wall, shade(stone_height(wall, 2, 0.05) * 0.3 - joints * 0.1, walb, k=5))
    pairs = [cx + W_ * f for f in (-0.43, -0.145, 0.145, 0.43)]
    gaps = [(pairs[i] + pairs[i + 1]) / 2 for i in range(3)]
    # kapılar
    for i, gx in enumerate(gaps):
        dw = (96 if i == 1 else 74) * u; dh = (190 if i == 1 else 158) * u
        dm = rect(gx - dw / 2, pod - dh, gx + dw / 2, pod)
        inside = smooth(YY, pod - dh, pod) * 0.25
        cv.put(dm, (col((52, 40, 34)) * (0.8 + inside[..., None]))[None, None] if False else np.broadcast_to(col((48, 38, 32)), (CH, CW, 3)) * (0.8 + inside[..., None]))
        fr = np.clip(rect(gx - dw / 2 - 12 * u, pod - dh - 16 * u, gx + dw / 2 + 12 * u, pod) - dm, 0, 1)
        put_block(cv, fr, 610 + i, bevel=2, dark=dark)
        # pencere/çerçeve kapı üstü
        wm = rect(gx - dw * 0.35, pod - dh - 70 * u, gx + dw * 0.35, pod - dh - 28 * u)
        cv.put(wm, np.broadcast_to(col((70, 56, 46)), (CH, CW, 3)) * 1.0)
    # nişler ve heykeller (çiftlerin arasında)
    for i, px in enumerate(pairs):
        nm = np.maximum(rect(px - 26 * u, pod - 170 * u, px + 26 * u, pod - 50 * u), ellipse(px, pod - 170 * u, 26 * u, 22 * u) * (YY < pod - 170 * u))
        cv.put(nm, marble(nm, 620 + i) * dark * 0.7)
        statue(cv, px, pod - 52 * u, 118 * u, 630 + i, dark)
    # alt kat: kaideler + sütun çiftleri
    ped_top = pod - 48 * u
    col_top = pod - 300 * u
    for i, px in enumerate(pairs):
        pm = rect(px - 62 * u, ped_top, px + 62 * u, pod)
        put_block(cv, pm, 640 + i, bevel=2.5, dark=dark, shadow=(14, 4, 6, 0.5))
        for sx in (-1, 1):
            column(cv, px + sx * 38 * u, col_top, ped_top, 13 * u, 650 + i * 2 + (sx > 0), 'cor', dark)
        entab(cv, px - 66 * u, px + 66 * u, col_top - 62 * u, col_top, 660 + i, dark)
    # aradaki geri çekik saçaklık
    entab(cv, x0, x1, col_top - 52 * u, col_top - 4 * u, 670, dark * 0.85, shadow=(4, 6, 6, 0.4)) if False else None
    for i in range(3):
        a, b = pairs[i] + 66 * u, pairs[i + 1] - 66 * u
        entab(cv, a, b, col_top - 52 * u, col_top - 6 * u, 671 + i, dark * 0.82, dentils=True, shadow=(2, 4, 5, 0.3))
    # üst kat
    up_base = col_top - 62 * u
    ucol_top = up_base - 200 * u
    for i, gx in enumerate(gaps):
        wm = rect(gx - 34 * u, up_base - 150 * u, gx + 34 * u, up_base - 40 * u)
        cv.put(wm, np.broadcast_to(col((64, 50, 42)), (CH, CW, 3)) * 1.0)
        pm = rect(gx - 58 * u, up_base - 26 * u, gx + 58 * u, up_base)
        put_block(cv, pm, 680 + i, bevel=2, dark=dark, shadow=(10, 4, 5, 0.45))
        for sx in (-1, 1):
            column(cv, gx + sx * 34 * u, ucol_top, up_base - 26 * u, 10.5 * u, 690 + i * 2 + (sx > 0), 'cor', dark)
        entab(cv, gx - 58 * u, gx + 58 * u, ucol_top - 48 * u, ucol_top, 700 + i, dark)
        pediment(cv, gx - 58 * u, gx + 58 * u, ucol_top - 48 * u, (46 if i != 1 else 52) * u, 710 + i, 'tri' if i != 1 else 'seg', dark)
    # kenar sütunları (üst)
    for i, ex in enumerate((x0 + 22 * u, x1 - 22 * u)):
        column(cv, ex, ucol_top, up_base, 10 * u, 720 + i, 'cor', dark)
        entab(cv, ex - 30 * u, ex + 30 * u, ucol_top - 48 * u, ucol_top, 725 + i, dark)
    # kırık üst kenar: duvarın tepesi düzensiz
    return top


def ground_street(cv, hor=HOR, cx=470, seed=800):
    """Kuretler Caddesi: perspektifte mermer döşeme + iki yanda toprak/ot."""
    dy = np.maximum(YY - hor, 2.0)
    depth = 1.0 / dy
    u = (XX - cx) * depth * 300
    v = depth * 300000
    road = (np.abs(u) < 150).astype(np.float32) * (YY > GE - 4)
    road = gblur(road, 1.0)
    # döşeme taşları
    su, sv = 46.0, 52.0
    iu = np.floor(u / su + np.floor(v / sv) * 0.5); iv = np.floor(v / sv)
    fu = (u / su + np.floor(v / sv) * 0.5) - iu; fv = v / sv - iv
    h = np.sin(iu * 12.9898 + iv * 78.233) * 43758.5453
    h = h - np.floor(h)
    jw_u = 0.035 / np.maximum(depth * 300 / su * 3, 0.02) * 0.6
    joint = np.maximum(smooth(-np.minimum(fu, 1 - fu), -0.03, -0.012), smooth(-np.minimum(fv, 1 - fv), -0.04, -0.015))
    t1 = persp(tex(801, 30), hor); t2 = persp(tex(802, 6, 3), hor)
    alb = col((222, 208, 184))[None, None] * (0.82 + 0.2 * h[..., None]) * (1 + (t1[..., None] - 0.5) * 0.2) * (1 + (t2[..., None] - 0.5) * 0.15)
    alb = alb * (1 - joint[..., None] * 0.45)
    crack = smooth(persp(tex(803, 8, 3), hor), 0.8, 0.83)
    alb = alb * (1 - crack[..., None] * 0.25)
    hh = (h - 0.5) * 0.08 - joint * 0.15 + (t2 - 0.5) * 0.06
    rgb = shade(hh, alb, k=3)
    # yanlar: toprak, ot
    t3 = persp(tex(804, 50), hor); t4 = persp(tex(805, 4, 2), hor, 1, 0.5)
    salb = col((150, 128, 92))[None, None] * (1 + (t3[..., None] - 0.5) * 0.4)
    grass = smooth(t4, 0.5, 0.62)[..., None]
    salb = salb * (1 - grass * 0.6) + col((128, 126, 66)) * grass * 0.6
    peb = smooth(persp(tex(806, 2.5, 2), hor), 0.8, 0.86)[..., None]
    salb = salb * (1 - peb * 0.6) + col((214, 204, 180)) * peb * 0.6
    srgb = shade((t3 - 0.5) * 0.5 + grass[..., 0] * 0.2, salb, k=3)
    g = (YY > hor + 2).astype(np.float32)
    rgb = srgb * (1 - road[..., None]) + rgb * road[..., None]
    haze = (1 - smooth(YY, hor, hor + 240))[..., None] * 0.35
    rgb = rgb * (1 - haze) + col((230, 196, 160)) * haze
    cv.put(g, rgb)


def street_columns(cv, hor=HOR, cx=470, seed=820):
    """caddenin iki yanında kırık sütunlar ve kaideler (perspektifle ölçeklenir)."""
    rng = np.random.default_rng(seed)
    items = []
    for k in range(6):
        v = 260 + k * 210
        for side in (-1, 1):
            if rng.random() < 0.25:
                continue
            near = k / 5
            items.append((v + rng.uniform(-40, 40), side, rng.uniform(0.3, 1.0) * (1 - near * 0.55), rng.random()))
    items.sort(key=lambda t: t[0])
    for v, side, frac, rnd in items:
        dy = 300000 / v
        y = hor + dy
        if y < GE + 8 or y > 1880:
            continue
        s = dy / 280.0
        x = cx + side * 215 * dy / 300 + side * 20 * s
        r = 15 * s
        H_ = 330 * s * frac
        pedh = 40 * s
        pm = rect(x - r * 2.0, y - pedh, x + r * 2.0, y)
        put_block(cv, pm, seed + int(v), bevel=2 * s, dark=0.95, shadow=(30 * s, 6 * s, 6 * s, 0.5))
        full = frac > 0.85
        column(cv, x, y - pedh - H_, y - pedh, r, seed + int(v) + 1, 'ion' if rnd < 0.5 else 'cor', 0.97, (24 * s, 6 * s, 6 * s, 0.45), broken=not full)
        if not full and rnd > 0.55:
            # devrilmiş sütun başlığı yerde
            bx = x + side * 60 * s
            bm = rect(bx - 26 * s, y - 22 * s, bx + 26 * s, y + 4 * s)
            put_block(cv, bm, seed + int(v) + 7, bevel=3 * s, dark=0.9, wear=0.45, shadow=(20 * s, 4 * s, 5 * s, 0.45))


def theatre(cv, cx=1010, cy=1175, R=300, seed=850):
    """Büyük Tiyatro: yamaca oyulmuş yarım daire oturma sıraları (uzakta, puslu)."""
    hz = 0.28
    hc = col((226, 186, 160))
    rows = 22
    for i in range(rows):
        f = i / rows
        ro = R * (1 - f * 0.55); ri = ro - R * 0.55 / rows
        ry_o = ro * 0.5; ry_i = ri * 0.5
        m = np.clip(ellipse(cx, cy, ro, ry_o) - ellipse(cx, cy - 2, ri, ry_i), 0, 1) * (YY < cy)
        alb = marble(m, seed + i, (214, 196, 170)) * (0.62 if i % 2 else 0.98) * (0.85 + 0.15 * (i % 6 != 0))
        rgb = alb * (1 - hz) + hc * hz
        cv.put(worn(m, seed + i, 0.35, 0.8, 8), rgb)
    # orkestra + sahne binası kalıntıları
    orch = ellipse(cx, cy, R * 0.45, R * 0.45 * 0.5) * (YY < cy + 10)
    cv.put(orch, (col((196, 170, 140)) * (1 - hz) + hc * hz)[None, None] * np.ones((CH, CW, 1), np.float32))
    stg = rect(cx - R * 0.75, cy - 26, cx + R * 0.75, cy + 18)
    stg = worn(stg * (YY > cy - 26 + fbm(seed + 3, 12, 3) * 30), seed + 4, 0.5, 1.0, 6)
    cv.put(stg, (marble(stg, seed + 5, (220, 204, 180)) * 0.9) * (1 - hz) + hc * hz)


def hills_efes():
    GB.hills('ef_far', [(31, 1060, 150, 340, (150, 140, 120), 0.5), (32, 1110, 110, 260, (128, 126, 90), 0.36)], (232, 186, 156))
    cv = Canvas()
    top = GB.ridge(33, 1080, 120, 300)
    m = (YY >= top[None, :]).astype(np.float32) * smooth(XX, 560, 760)
    m = gblur(m * (YY >= top[None, :]), 0.8)
    alb = tint(col((136, 128, 86)), N('coarse'), 0.25)
    pine = gblur(smooth(fbm(34, 9, 3), 0.7, 0.8), 1.0)[..., None]
    alb = alb * (1 - pine * 0.45) + col((72, 84, 52)) * pine * 0.45
    rgb = shade((fbm(35, 80, 4) - 0.5) * 0.7, alb, k=4)
    rgb = rgb * 0.82 + col((232, 186, 156)) * 0.18
    cv.put(m, rgb)
    theatre(cv)
    save(cv.image(), 'ef_mid')


def main_layer():
    cv = Canvas()
    ground_street(cv)
    celsus(cv)
    save(cv.image(), 'ef_main')


def street_layer():
    cv = Canvas()
    street_columns(cv)
    save(cv.image(), 'ef_cols')


def front_layer(seed=860):
    cv = Canvas()
    rng = np.random.default_rng(seed)
    # ön planda devrik sütun tamburu ve başlık
    m = poly([(-80, 1850), (330, 1790), (360, 1900), (-80, 2010)])
    m = worn(m, seed, 0.3, 3, 14)
    prof = np.clip(1 - ((YY - (1850 + (XX + 80) * -0.15 + 50)) / 70) ** 2, 0, 1)
    cv.put(m, shade(np.sqrt(prof) * m * 4, marble(m, seed) * 0.55, k=5))
    cm = worn(poly([(760, 1900), (980, 1860), (1150, 1900), (1150, 2010), (740, 2010)]), seed + 1, 0.45, 3, 16)
    cv.put(cm, shade(stone_height(cm, 14, 0.5), marble(cm, seed + 1) * 0.5, k=6))
    d_m = mask(); d = draw(d_m)
    for k in range(200):
        gx = rng.uniform(-100, W + 100)
        if 320 < gx < 740 and rng.random() < 0.8:
            continue
        gy = rng.uniform(1900, 2020)
        L = rng.uniform(50, 160); a = -math.pi / 2 + rng.normal(0, 0.35)
        pts = [P(gx, gy), P(gx + math.cos(a) * L * 0.5 + rng.normal(0, 8), gy + math.sin(a) * L * 0.6), P(gx + math.cos(a) * L, gy + math.sin(a) * L)]
        d.line(pts, fill=int(rng.uniform(150, 255)), width=int(rng.uniform(2, 5) * SS))
    gm = arr(d_m)
    cv.put(np.clip(gm * 1.6, 0, 1), col((170, 150, 80))[None, None] * (0.45 + 0.7 * gm[..., None]))
    save(cv.image(), 'ef_front')


if __name__ == '__main__':
    import sys
    which = sys.argv[1:] or ['sky', 'hills', 'main', 'cols', 'front']
    if 'sky' in which:
        GB.sky('ef_sky', stops=[(0, (52, 74, 112)), (560, (132, 128, 150)), (900, (226, 170, 132)), (1120, (250, 204, 150)), (1400, (252, 222, 176))], sun=(200, 1060), seed=9)
    if 'hills' in which: hills_efes()
    if 'main' in which: main_layer()
    if 'cols' in which: street_layer()
    if 'front' in which: front_layer()
