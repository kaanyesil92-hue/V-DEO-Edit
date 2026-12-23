"""Su sahnesi kareleri: dik bakışta halkaların eğimi yansımayı ve dibi kaydırır (numpy). python3 blender/su_kare.py OUT CIKTI [kare,kare]"""
import sys, json, os, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf, zoom
from multiprocessing import Pool
O, D = sys.argv[1:3]; S = json.load(open('src/score.json')); os.makedirs(D, exist_ok=True)
W, H, CX, CY, U = 1080, 1920, 540, 760, 1080 / 2.6
T0, T1 = 10.4, 17.2; F0, F1 = round(T0 * 30), round(T1 * 30)
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Yk = (xx - CX) / U, (yy - CY) / U       # Yk aşağı
def hazirla():
    global tab, mask, sky, drops
    tab = (np.asarray(Image.open(f'{O}/su_taban.jpg').convert('RGB').resize((W, H)), np.float32) / 255) ** 2.2
    Z = np.load(f'{O}/tas_z.npy')[..., 2]; gx = (X + 1.7) / 3.4 * 419; gy = (-Yk + 3.4) / 5.8 * 709; z = mc(Z, [gy, gx], order=1, mode='nearest'); mask = ss(-z, -.004, .010)
    r = np.random.default_rng(5); n = sum(zoom(r.standard_normal((24 * 2 ** k, 24 * 2 ** k)), 1536 / (24 * 2 ** k), order=3) / 1.75 ** k for k in range(5)); n = gf(n, 9); sky = (n - n.mean()) / n.std()
    a, b = S['yagmur']; P = []
    for k in range(150):
        t = a + (b - a) * r.random() ** .8; x, y = r.uniform(-1.25, 1.25), r.uniform(-1.2, 1.25)
        if (x - UX) ** 2 + (y - UY) ** 2 < .56 ** 2 and t > S['semsiye'][0]: continue        # şemsiyenin altı kuru kalır
        P.append((t, x, y, r.uniform(.35, .8), 0))
    drops = [(t, 0., 0., 1.7, 1) for t in S['damla']] + [(14.1, 0, 0, 1.4, 1), (15.2, 0, 0, 1.4, 1)] + P
UX, UY = .36, .79
def dalga(t):   # eğim alanı
    sx = np.zeros_like(X); sy = np.zeros_like(X)
    for td, x, y, A, ana in drops:
        dt = t - td
        if dt <= 0 or dt > (3.0 if ana else .9): continue
        c = .46 if ana else .34; R = c * dt; w = .10 + .16 * dt; dx, dy = X - x, Yk - y; ext = R + 3 * w
        y0, y1 = [int(np.clip((y + s * ext) * U + CY, 0, H)) for s in (-1, 1)]; x0, x1 = [int(np.clip((x + s * ext) * U + CX, 0, W)) for s in (-1, 1)]
        if y1 <= y0 or x1 <= x0: continue
        q = (slice(y0, y1), slice(x0, x1)); r = np.hypot(dx[q], dy[q]) + 1e-4; lam = .115 if ana else .06
        s = A * (.080 if ana else .085) * np.exp(-((r - R * .72) / (w + .3 * R)) ** 2) * np.sin((r - R) / lam * 2 * np.pi) * np.exp(-dt / (1.5 if ana else .4)) * np.clip(1 - (r - R) / (.12), 0, 1) * np.clip(r / .03, 0, 1)
        sx[q] += s * dx[q] / r; sy[q] += s * dy[q] / r
    k = float(ss(t, 15.9, 16.7))    # donma: dalga, tabağın oyuklarına oturur
    if k > 0:
        r = np.hypot(X, Yk) + 1e-4; s = -.085 * np.sin((r - .14) / .14 * 2 * np.pi) * (1 - ss(r, .86, .98)) * np.clip(r / .06, 0, 1); f = 1 - .9 * k; sx = sx * f + k * s * X / r; sy = sy * f + k * s * Yk / r
    return sx, sy
def semsiye(x, y, t):   # yansımadaki şemsiye: renk, örtü
    a, b = S['semsiye']; o = float(ss(t, a, b)); 
    if o <= 0: return None
    o = o + .07 * np.sin(np.pi * o) ; cx, cy = UX + (1 - float(ss(t, a - .1, b))) * .5, UY + (1 - float(ss(t, a - .1, b))) * .45 + .012 * np.sin(t * 2.1); an = .25 + .10 * np.sin(t * 1.3) + (1 - o) * 1.2
    dx, dy = x - cx, y - cy; r = np.hypot(dx, dy); th = np.arctan2(dy, dx) + an; n = 8; f = (th / (2 * np.pi) * n) % 1; kenar = .50 * (.18 + .82 * o) * (1 - .075 * np.sin(np.pi * f)); cov = 1 - ss(r, kenar - .008, kenar + .004)
    p = (np.floor(th / (2 * np.pi) * n) % 2)[..., None]; col = np.array([.90, .47, .035]) * (1 - p) + np.array([.90, .83, .66]) * p
    sh = .62 + .40 * np.sin(np.pi * f) ** .7 - .32 * (r / .5) ** 2 + .16 * (dx * -.6 + dy * -.6) / .5; col = col * np.clip(sh, .2, 1.2)[..., None] * (1 - .35 * np.exp(-(np.minimum(f, 1 - f) * r / .012) ** 2))[..., None]
    return col, cov
def kare(i):
    p = f'{D}/s{i:04d}.jpg'; t = i / 30; sx, sy = dalga(t); k = 1.0; x, y = X + k * sx * 2, Yk + k * sy * 2
    v = .05 * (t - T0) * (1 + 1.4 * float(ss(t, 11.2, 12.4))); d = -.6 + 1.9 * float(ss(t, 11.3, 12.6)); kar = float(ss(t, 10.9, 12.9))
    a = mc(sky, [((y * 1.0 + v * np.sin(d)) * 330 + 700) % 1535, ((x * 1.0 + v * np.cos(d)) * 330 + 700) % 1535], order=1, mode='wrap')
    g = np.clip(.5 + .27 * a, 0, 1)[..., None]; ac = np.array([.42, .45, .47]) * (1 - g) + np.array([.80, .78, .73]) * g; ko = np.array([.055, .075, .105]) * (1 - g) + np.array([.34, .38, .44]) * g; ref = ac * (1 - kar) + ko * kar
    u = semsiye(x, y, t)
    if u: ref = ref * (1 - u[1][..., None]) + u[0] * u[1][..., None]
    dip = np.stack([mc(tab[..., c], [yy + sy * 60, xx + sx * 60], order=1, mode='nearest') for c in range(3)], -1) * np.array([.55, .64, .70])
    isik = np.clip(-(sx * .7 + sy * .7), -.2, .3)[..., None]; su = .42 * dip + .60 * ref * (1 + 2.4 * isik) + .5 * np.clip(isik - .035, 0, 1) * (1 - .5 * kar)
    kuru = tab * (1 - .42 * kar); 
    im = kuru * (1 - mask[..., None]) + su * mask[..., None]; Image.fromarray((np.clip(im, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(p, quality=94); return i
hazirla()
if __name__ == '__main__':
    L = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(F0, F1 + 1)
    with Pool(int(os.environ.get('NP', 2))) as p:
        for i in p.imap_unordered(kare, L): pass
    print('su tamam', len(list(L)))
