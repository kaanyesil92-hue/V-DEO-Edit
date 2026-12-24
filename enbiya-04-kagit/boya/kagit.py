"""Yırtık kâğıt motoru: her parça = şekil maskesi + yırtık beyaz kenar + boya dokusu + kabartma + gölge."""
import numpy as np, json, os
from scipy.ndimage import gaussian_filter, distance_transform_edt, zoom
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1920
CIK = os.environ.get('CIK', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'k')); os.makedirs(CIK, exist_ok=True)
_r = np.random.default_rng(5); NN = 1536
def _gn(s, sy=None):
    a = gaussian_filter(_r.standard_normal((NN, NN)), (sy or s, s), mode='wrap'); return a / a.std()
N1, N2, N3, N4 = _gn(1.1), _gn(3.2), _gn(11), _gn(46); BR = _gn(22, 5); LIF = _gn(5, .8) * .6 + _gn(.8, 5) * .6; N6 = _gn(130)
def hx(c):
    if isinstance(c, str):
        c = c.lstrip('#'); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
    return np.asarray(c, float)
def kar(a, b, t): return hx(a) * (1 - t) + hx(b) * t
def smooth(P, closed=True, n=10):
    P = np.asarray(P, float); m = len(P); o = []
    for i in range(m if closed else m - 1):
        g = lambda k: P[(i + k) % m] if closed else P[min(m - 1, max(0, i + k))]
        a, b, c, d = g(-1), g(0), g(1), g(2); t = np.linspace(0, 1, n, endpoint=False)[:, None]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(o + ([] if closed else [P[-1:]]))
def don(P, ac, c=(0, 0), s=1.0):
    P = np.asarray(P, float); k, q = np.cos(ac), np.sin(ac); return (P * s) @ np.array([[k, q], [-q, k]]) + np.asarray(c)
def elips(cx, cy, rx, ry, ac=0, n=48):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False); return don(np.stack([rx * np.cos(t), ry * np.sin(t)], 1), ac, (cx, cy))
class Katman:
    """Bir hareketli parça (sprite). Koordinatlar ekran koordinatı; kaydederken kırpılır."""
    def __init__(s, ad, tohum=1, x0=-300, y0=-300, x1=W + 300, y1=H + 300):
        s.ad, s.x0, s.y0 = ad, x0, y0; s.w, s.h = x1 - x0, y1 - y0; s.rgb = np.zeros((s.h, s.w, 3), np.float32); s.a = np.zeros((s.h, s.w), np.float32); s.q = np.random.default_rng(tohum)
    def maske(s, Ps, cizgi=None):
        """Ps: poligon listesi; cizgi verilirse açık çizgi kalınlığı"""
        al = np.concatenate([np.asarray(p, float) for p in Ps]); pad = 46 + (cizgi or 0)
        bx0, by0 = max(0, int(al[:, 0].min() - s.x0 - pad)), max(0, int(al[:, 1].min() - s.y0 - pad)); bx1, by1 = min(s.w, int(al[:, 0].max() - s.x0 + pad)), min(s.h, int(al[:, 1].max() - s.y0 + pad))
        if bx1 - bx0 < 3 or by1 - by0 < 3: return None
        o = 3 if max(bx1 - bx0, by1 - by0) < 500 else 2; im = Image.new('L', ((bx1 - bx0) * o, (by1 - by0) * o)); dr = ImageDraw.Draw(im); kay = np.array([bx0 + s.x0, by0 + s.y0])
        for P in Ps:
            q = [tuple(v) for v in ((np.asarray(P, float) - kay) * o)]
            if cizgi:
                dr.line(q, fill=255, width=max(1, round(cizgi * o)), joint='curve'); r = cizgi * o / 2; [dr.ellipse([x - r, y - r, x + r, y + r], fill=255) for x, y in (q[0], q[-1])]
            else: dr.polygon(q, fill=255)
        return np.asarray(im.reduce(o), np.float32) / 255, bx0, by0
    def orn(s, T, w, h, k=1.0):
        ox, oy = s.q.integers(0, NN, 2); return T[np.ix_((oy + (np.arange(h) * k).astype(int)) % NN, (ox + (np.arange(w) * k).astype(int)) % NN)]
    def parca(s, Ps, renk, renk2=None, aci=90, yirt=2.2, kenar=4.5, doku=1.0, golge=.42, gk=9, gm=9, firca=1.0, kesik='#F6EEDC', icer=False, cizgi=None, alfa=1.0, bant=0, aydin=1.0):
        """renk→renk2: aci yönünde geçiş. kenar: beyaz yırtık kenar genişliği. icer: yalnız var olan kâğıdın üstüne (dışına taşmaz)."""
        if isinstance(Ps, np.ndarray) or (len(Ps) and np.ndim(Ps[0]) == 1): Ps = [Ps]
        r = s.maske(Ps, cizgi)
        if r is None: return s
        m, bx, by = r; h, w = m.shape; ic = m > .5
        if not ic.any(): return s
        d = np.where(ic, distance_transform_edt(ic) - .5, -(distance_transform_edt(~ic) - .5)); yumu = (m > .02) & (m < .98); d = np.where(yumu & (np.abs(d) < 1.2), m - .5, d)
        if yirt: d = d + yirt * (.55 * s.orn(N2, w, h) + .45 * s.orn(N3, w, h) + .22 * s.orn(N1, w, h))
        a = np.clip(d + .5, 0, 1)
        if kenar:
            e = kenar * np.clip(.62 + .42 * s.orn(N3, w, h) + .25 * s.orn(N2, w, h), .12, 2.0); c = np.clip(d - e + .5, 0, 1)
        else: c = a
        yy, xx = np.mgrid[0:h, 0:w]; A = np.deg2rad(aci); t = xx * np.cos(A) + yy * np.sin(A); g = t[ic]; t = np.clip((t - g.min()) / max(1, np.ptp(g)), 0, 1)
        if bant: t = (np.floor(t * bant + .35 * s.orn(N4, w, h)) / max(1, bant - 1)).clip(0, 1)
        k1 = hx(renk); k2 = hx(renk2) if renk2 is not None else k1 * .90
        R = k1 + (k2 - k1) * t[..., None]
        v = 1 + doku * (.050 * s.orn(N4, w, h) + .030 * s.orn(N3, w, h) + firca * .014 * s.orn(BR, w, h) + .022 * s.orn(LIF, w, h) + .018 * s.orn(N1, w, h)); R = R * v[..., None]
        R = R + doku * .012 * s.orn(N6, w, h)[..., None] * np.array([1., .2, -1.])
        beyaz = hx(kesik) * (1 + .035 * s.orn(N1, w, h) + .03 * s.orn(LIF, w, h))[..., None]; R = beyaz * (1 - c[..., None]) + R * c[..., None]
        # kabartma: sol üstten ışık
        f = gaussian_filter(a, 1.6); gy, gx = np.gradient(f); em = -(gx * .7 + gy * .75); R = R * (1 + np.clip(em * 1.5 * aydin, -.30, .35))[..., None]
        tn = s.orn(N2, w, h); gy, gx = np.gradient(gaussian_filter(tn, .8)); R = R * (1 - doku * .05 * (gx + gy))[..., None]
        Y, X = slice(by, by + h), slice(bx, bx + w); va = s.a[Y, X]
        if icer: a = a * va
        if golge:
            sg = np.zeros_like(a); dy, dx = int(gk * .8), int(gk * .45); sg = (np.roll(a, dy, 0) if dy < 0 else sg); sg[max(dy, 0):, max(dx, 0):] = a[:h - dy, :w - dx] if dy >= 0 else sg; sg = gaussian_filter(sg, gm * .62) * golge; sg2 = gaussian_filter(a, 2.2) * golge * .55; sg = 1 - (1 - sg) * (1 - sg2)
            if icer: sg = sg * va
            s.ust(Y, X, np.broadcast_to(hx('#0B1420') * .7, R.shape), sg)
        s.ust(Y, X, np.clip(R, 0, 1), a * alfa); return s
    def ust(s, Y, X, R, a):
        va = s.a[Y, X]; o = a + va * (1 - a); n = np.where(o > 1e-4, o, 1)[..., None]; s.rgb[Y, X] = (R * a[..., None] + s.rgb[Y, X] * (va * (1 - a))[..., None]) / n; s.a[Y, X] = o
    def yaz(s, metin, x, y, boy, renk, font, orta=True, ac=0):
        f = ImageFont.truetype(font, boy); im = Image.new('L', (s.w, s.h)); ImageDraw.Draw(im).text((x - s.x0, y - s.y0), metin, font=f, fill=255, anchor='ms' if orta else 'ls')
        if ac: im = im.rotate(-ac, 3, center=(x - s.x0, y - s.y0))
        m = np.asarray(im) / 255.
        s.ust(slice(0, s.h), slice(0, s.w), np.broadcast_to(hx(renk), s.rgb.shape), m * (.93 + .05 * s.orn(N1, s.w, s.h)).clip(0, 1)); return s
    def kaydet(s, dolu=False, olcek=1):
        ys, xs = np.where(s.a > .004)
        if dolu: y0, y1, x0, x1 = 0, s.h, 0, s.w
        else: y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        im = np.concatenate([s.rgb[y0:y1, x0:x1], s.a[y0:y1, x0:x1, None]], 2); im = Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); im.save(f'{CIK}/{s.ad}.webp', quality=92, method=4)
        json.dump(dict(x=int(x0 + s.x0), y=int(y0 + s.y0), w=int(x1 - x0), h=int(y1 - y0)), open(f'{CIK}/{s.ad}.json', 'w')); print(s.ad, x1 - x0, y1 - y0, flush=True); return s

# ---------- hazır parçalar ----------
def zemin(ad, c1, c2, tohum=1, bant=0, doku=1.25):
    k = Katman(ad, tohum, -120, -120, W + 120, H + 120); k.parca([[-200, -200], [W + 200, -200], [W + 200, H + 200], [-200, H + 200]], c1, c2, kenar=0, yirt=0, golge=0, doku=doku, bant=bant); return k
def bulut(k, cx, cy, w, h, acik='#F6E8CE', koyu='#D3B68E', kat=4):
    """yan yana binen yırtık kümeler; iç içe geçmez (göze benzemesin). Altı düz."""
    q = k.q; yon = q.choice([-1, 1]); D = [(0, .66, 1.0, -.16), (-.25, .50, .72, -.02), (.24, .54, .80, .02), (-.03, .46, .50, .13)][:max(3, kat)]
    for j, (dx, fw, fh, dy) in enumerate(D):
        ww, hh = w * fw, h * fh; ox = cx + yon * dx * w; oy = cy + dy * h; n = max(3, int(ww / 105)); Ps = []
        for i in range(n):
            t = (i + .5) / n; e = np.sin(np.pi * (.12 + .76 * t)); r = (.26 + .34 * e) * hh * q.uniform(.8, 1.2); Ps.append(elips(ox - ww * .38 + ww * .76 * t, oy - r * .5 - e * hh * .2, max(r * 1.2, ww / n * .62), r))
        Ps.append(smooth([[ox - ww / 2, oy], [ox - ww * .42, oy - hh * .22], [ox + ww * .42, oy - hh * .22], [ox + ww / 2, oy], [ox + ww * .3, oy + hh * .06], [ox - ww * .28, oy + hh * .07]], True, 8)); c = (.15, .5, .7, .95)[j]
        k.parca(Ps, kar(koyu, acik, c), kar(koyu, acik, max(0, c - .35)), yirt=2.6, kenar=4.5, golge=.36, gk=9, gm=9)
    return k
def zigzag(q, a, b, n=9, g=16):
    t = np.linspace(0, 1, n)[:, None]; a, b = np.asarray(a, float), np.asarray(b, float); P = a + (b - a) * t; v = np.array([-(b - a)[1], (b - a)[0]]); v = v / np.linalg.norm(v); P[1:-1] += v * (q.uniform(-1, 1, (n - 2, 1)) * g); return P
def dagsira(k, zirve, alt, c, isik='#FFE2B0', golge='#14283A', kar_c=None, kenar=4):
    """zirve: (x, y, solgen, saggen); ışık soldan. Yamaç parçaları ayrı kâğıtlardır."""
    q = k.q
    for x, y, L, R in zirve:
        sol = zigzag(q, (x - L, alt), (x, y), 9, L * .05); sag = zigzag(q, (x, y), (x + R, alt), 9, R * .05); sirt = zigzag(q, (x, y), (x + R * .18, alt), 8, R * .09)
        k.parca(np.concatenate([sol, sag]), kar(c, isik, .22), kar(c, isik, .02), yirt=2.4, kenar=kenar)
        k.parca(np.concatenate([sirt, sag[::-1][:-1]]), kar(c, golge, .34), kar(c, golge, .18), yirt=2, kenar=1.4, golge=.22, gk=4, gm=5, icer=True)
        for _ in range(9):
            t = q.uniform(.12, .8); yy = y + (alt - y) * t; s_ = q.random() < .5; xx = x + (-L * t * q.uniform(.15, .8) if s_ else R * t * q.uniform(.35, .85)); l = (alt - y) * q.uniform(.12, .30); g = l * q.uniform(.22, .42)
            k.parca([[xx, yy], [xx + (-g if s_ else g) * .4, yy + l * .5], [xx + (-g if s_ else g), yy + l], [xx + g * .15, yy + l * .8]], kar(c, isik if s_ and q.random() < .6 else golge, q.uniform(.22, .42)), yirt=1.8, kenar=0, golge=.14, gk=3, gm=4, icer=True)
        if kar_c:
            t = .26; a_ = np.array([x - L * t, y + (alt - y) * t]); b_ = np.array([x + R * t, y + (alt - y) * t]); z = zigzag(q, b_, a_, 10, (alt - y) * .07); k.parca(np.concatenate([[[x, y - 4]], z]), kar_c, kar(kar_c, golge, .12), yirt=1.6, kenar=1.5, golge=.2, gk=3, gm=4, icer=True); k.parca(np.concatenate([[[x, y - 4]], [b_], [(b_ + [x, y + (alt - y) * .36]) / 2], [[x + R * .04, y + (alt - y) * .16]]]), kar(kar_c, golge, .30), yirt=1.4, kenar=0, golge=.1, gk=2, gm=3, icer=True)
    return k
def profil(q, x0, x1, y, gen, n=9, puruz=.35):
    X = np.linspace(x0, x1, n); Y = y + q.uniform(-1, 1, n) * gen; P = smooth(np.stack([X, Y], 1), False, 14); P[:, 1] += np.interp(P[:, 0], np.linspace(x0, x1, n * 6), q.uniform(-1, 1, n * 6) * gen * puruz * .3); return P
def cam(k, x, y, h, c='#2F5A4A'):
    """küçük kâğıt çam: üç katlı"""
    q = k.q
    for t in (0, .27, .52): w = h * .27 * (1 - t * 1.15); yy = y - h * t; k.parca([[x - w, yy], [x, yy - h * .48], [x + w, yy], [x, yy - h * .05]], kar(c, '#FFF0C0', .08 + t * .2), kar(c, '#0A1A1A', .25), aci=0, yirt=1.0, kenar=1.3, golge=.28, gk=3, gm=3)
def tepe(k, P, alt, c1, c2, kat=3, kenar=5, agac=0, agacr='#2F5A4A', aralik=(26, 64), **e):
    """profil P ile tepe; altına doğru kat kat kâğıtlar (eşyükselti gibi)"""
    q = k.q; yer = sorted(q.integers(4, len(P) - 4, agac), key=lambda i: P[i][1])
    for i in yer[:agac // 2]: cam(k, P[i][0], P[i][1] + 8, q.uniform(*aralik), agacr)
    Q = P.copy()
    for j in range(kat):
        t = j / max(1, kat); pol = np.concatenate([Q, [[Q[-1][0], alt], [Q[0][0], alt]]]); k.parca(pol, kar(c1, c2, t), kar(c1, c2, min(1, t + .5)), yirt=3, kenar=kenar * (1 if j == 0 else .7), golge=.45 if j == 0 else .3, **e)
        n = 7; Q = Q.copy(); Q[:, 1] += (alt - P[:, 1].mean()) * (.10 + .10 * j) + np.interp(Q[:, 0], np.linspace(Q[0][0], Q[-1][0], n), q.uniform(-1, 1, n) * 26)
    for i in yer[agac // 2:]: cam(k, P[i][0], P[i][1] + q.uniform(18, 60), q.uniform(*aralik) * 1.15, agacr)
    return k
def yaprak(cx, cy, L, ac, g=.42):
    t = np.linspace(0, 1, 9); u = np.sin(np.pi * t ** .85) * g * .5; P = np.concatenate([np.stack([t, u], 1), np.stack([t[::-1], -u[::-1]], 1)]); return don(P, ac, (cx, cy), L)
def yapraklik(k, cx, cy, rx, ry, renkler, n=150, kat=7, L=(34, 62), kenar=2.2):
    """yaprak kümesi: arkadan öne kat kat, öne doğru açılır"""
    q = k.q
    for j in range(kat):
        f = j / (kat - 1); Ps = [[] for _ in renkler]
        for _ in range(n // kat):
            t = q.uniform(0, 2 * np.pi); r = np.sqrt(q.random()) * (1.02 - .18 * f); x = cx + rx * r * np.cos(t) - rx * .06 * f; y = cy + ry * r * np.sin(t) - ry * .10 * f; Ps[q.integers(len(renkler))].append(yaprak(x, y, q.uniform(*L), t + q.normal(0, .7), q.uniform(.38, .55)))
        for c, P in zip(renkler, Ps):
            if P: k.parca(P, kar(kar(c, '#1A1410', .42 * (1 - f)), '#FFE9B0', .16 * f), yirt=.8, kenar=kenar * (.5 + .5 * f), golge=.40, gk=6, gm=5)
    return k
def govde(k, A, c1, c2, kabuk=26, koyu='#2A1A12', acik='#E9C99A'):
    """A: (x, y, yarı genişlik) listesi; gövde/dal + kabuk çizgileri"""
    A = np.asarray(A, float); q = k.q; S = smooth(A, False, 12); P = np.concatenate([np.stack([S[:, 0] - S[:, 2], S[:, 1]], 1), np.stack([S[:, 0] + S[:, 2], S[:, 1]], 1)[::-1]]); k.parca(P, c1, c2, aci=0, yirt=2.4, kenar=3.6, golge=.5)
    for _ in range(kabuk):   # kabuk: köşeli dikey şeritler (badem biçimi yok, göze benzemesin)
        i = q.integers(2, max(3, len(S) - 7)); l = q.integers(4, 8); sg = S[i:i + l]; u = q.uniform(-.8, .75); b = q.uniform(.05, .13)
        if len(sg) < 3: continue
        j = lambda: q.uniform(-.03, .03, len(sg)); sol = np.stack([sg[:, 0] + (u + j()) * sg[:, 2], sg[:, 1]], 1); sag = np.stack([sg[:, 0] + (u + b + j()) * sg[:, 2] + 1.5, sg[:, 1] + 3], 1); k.parca(np.concatenate([sol, sag[::-1]]), kar(c2, koyu, .6) if u > -.35 or q.random() < .5 else kar(c1, acik, .35), yirt=1.0, kenar=0, golge=0, icer=True)
    return k
def tas(k, cx, cy, r, c='#6F746F', kenar=3):
    q = k.q; n = q.integers(7, 10); t = np.sort(q.uniform(0, 2 * np.pi, n)); R = r * q.uniform(.78, 1.1, n); P = np.stack([cx + R * np.cos(t) * 1.25, cy + R * np.sin(t) * .8], 1); k.parca(P, kar(c, '#FFF3D6', .10), kar(c, '#101820', .30), aci=60, yirt=2, kenar=kenar)
    for _ in range(3):
        i = q.integers(n); T = np.array([[cx, cy], P[i], P[(i + 1) % n]]); T = T.mean(0) + (T - T.mean(0)) * .86; k.parca(T, kar(c, '#0E1620' if P[i][0] > cx else '#FFE9BE', q.uniform(.15, .35)), yirt=1.6, kenar=0, golge=.1, gk=2, gm=3, icer=True)
    return k
def cim(k, x0, x1, y, n, c, boy=(26, 60)):
    q = k.q
    for j in range(4):
        P = []
        for _ in range(n // 4):
            x = q.uniform(x0, x1); h = q.uniform(*boy); e = q.normal(0, .35) * h; b = q.uniform(3, 6); yy = y + j * 5; P.append(smooth([[x - b, yy], [x - b * .5 + e * .4, yy - h * .6], [x + e, yy - h], [x + b * .6 + e * .4, yy - h * .55], [x + b, yy]], True, 4))
        k.parca(P, kar(c, '#0F1E18' if j < 2 else '#FFF0B8', .30 - .1 * j if j < 2 else .1 * (j - 1)), yirt=.7, kenar=1.0 if j > 1 else 0, golge=.3, gk=3, gm=3)
    return k
