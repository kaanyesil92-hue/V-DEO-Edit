"""Halka dokuları: kütük yüzü (24 yıl, kurak/bereketli), meşe, budaklı çam, iris. python3 doku.py CIKTI"""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
O = sys.argv[1]; os.makedirs(O, exist_ok=True); rng = np.random.default_rng(4)
def ns(h, w, s, sy=None):
    a = gf(rng.standard_normal((h, w)).astype(np.float32), (sy or s, s), mode='wrap'); return a / a.std()
def mix(a, b, t): return np.array(a, np.float32) * (1 - t[..., None]) + np.array(b, np.float32) * t[..., None]
def save(n, a): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{O}/{n}.png')
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# --- yıl kalınlıkları: 11-13 kurak (dar), 15-17 bereketli (geniş)
W = 1 + .25 * rng.standard_normal(24); W = np.clip(W, .65, 1.4); W[10:13] = [.36, .30, .38]; W[14:17] = [1.75, 1.9, 1.65]
E = np.concatenate([[0], np.cumsum(W)]); E = .03 + .97 * E / E[-1]; np.save(f'{O}/yil.npy', E)
N = 2600; y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = x / N * 2 - 1; y = y / N * 2 - 1
th = np.arctan2(y, x); r = np.hypot(x, y)
wob = lambda t: .030 * np.sin(2 * t + .6) + .018 * np.sin(3 * t + 2) + .010 * np.sin(5 * t + 1) + .006 * np.sin(9 * t)
R = r / (.92 * (1 + wob(th) * np.clip(r * 1.2, 0, 1))) + .0022 * ns(N, N, 26) + .0009 * ns(N, N, 7)
i = np.clip(np.searchsorted(E, R.ravel()) - 1, 0, 23).reshape(N, N); f = np.clip((R - E[i]) / (E[i + 1] - E[i]), 0, 1)
late = ss(f, .45, .97) * (1 - ss(f, .985, 1)) ** .6           # yaz sonu odunu: koyulaşan çizgi
polar = ns(1, 7200, 1.6)[0]; ray = mc(polar, [((th + np.pi) / (2 * np.pi) * 7199).ravel()], order=1).reshape(N, N) * ss(r, .05, .5)
yt = np.array(rng.uniform(-1, 1, 24), np.float32)[i]
c = mix([.80, .60, .36], [.40, .215, .085], np.clip(late * .92 + .05 * yt, 0, 1))
heart = 1 - ss(R, .30, .62); c *= mix([1, 1, 1], [.80, .66, .54], heart * .8)
saw = ns(N, N, 90, 1.1) * .5 + ns(N, N, 1.2) * .5           # testere izi + lif
c *= (1 + .035 * ray + .035 * saw + .05 * ns(N, N, 120))[..., None]
crack = np.zeros((N, N), np.float32)
for a0, l0, l1, wd in ((.7, .04, .62, .010), (2.5, .1, .45, .006), (-1.9, .05, .52, .008), (-.5, .5, .93, .007)):
    a = np.angle(np.exp(1j * (th - a0 - .10 * np.sin(R * 9 + a0) - .012 * ns(N, N, 14))))
    crack = np.maximum(crack, np.exp(-(a * r / (wd * (1 - np.abs((R - (l0 + l1) / 2) / ((l1 - l0) / 2)).clip(0, 1)) + 1e-4)) ** 2) * ((R > l0) & (R < l1)))
bark = ss(R, .985, 1.0); c = c * (1 - bark[..., None]) + np.array([.085, .05, .03]) * (1 + .35 * ns(N, N, 9))[..., None] * bark[..., None]
c *= (1 - .85 * crack)[..., None]
save('kutuk', np.clip(c, 0, 1) ** (1 / 1.0)); save('kutuk_h', np.clip(.55 - .10 * late + .02 * saw + .012 * ray - .5 * crack + .05 * bark * ns(N, N, 7), 0, 1))
# --- çam: budağın çevresinde akan damar; meşe: gözenekli
H, WW = 2400, 1200; y, x = np.mgrid[0:H, 0:WW].astype(np.float32); u = x / WW - .5; v = y / H * 2 - 1; vk = v + .0
k = np.hypot(u * 1.0, vk * .82); q = u + .16 * np.sign(u + 1e-6) * -1 * np.exp(-(vk / .33) ** 2) * np.exp(-np.abs(u) / .16) + .03 * np.sin(v * 2.2 + 1) + .006 * ns(H, WW, 30, 160)
g = (q * 11 + .5 * np.sin(q * 9)) % 1; la = ss(g, .35, .93) * (1 - ss(g, .95, 1))
c = mix([.86, .64, .37], [.58, .30, .10], la * .8); c *= (1 + .035 * ns(H, WW, .8, 40) + .04 * ns(H, WW, 60, 200))[..., None]
kr = k + .004 * ns(H, WW, 22); kn = 1 - ss(kr, .098, .112); rg = ss((kr * 62) % 1, .3, .9)
kc = mix([.44, .215, .075], [.20, .085, .03], np.clip(rg * .8 + ss(kr, .085, .108) * .7, 0, 1)); c = c * (1 - kn[..., None]) + kc * kn[..., None]
save('cam', c); save('cam_h', np.clip(.5 - .10 * la - .05 * kn * rg + .012 * ns(H, WW, .8, 40), 0, 1))
q = u * 1.0 + .07 * np.exp(-((v + .25) / .8) ** 2) * np.cos(u * 3) + .012 * ns(H, WW, 40, 260); g = (q * 21) % 1; la = ss(g, .3, .95) * (1 - ss(g, .96, 1))
c = mix([.50, .315, .165], [.255, .135, .06], la * .75)
po = np.clip(gf((rng.random((H, WW)) > .9965).astype(np.float32), (13, .8)) * 55, 0, 1) * (.35 + .65 * la); fl = np.clip(ns(H, WW, 9, 3) - 2.0, 0, 1)
c = c * (1 - .62 * po[..., None]) * (1 + .05 * ns(H, WW, .9, 50) + .05 * ns(H, WW, 80, 200))[..., None] + .10 * fl[..., None]
save('mese', c); save('mese_h', np.clip(.6 - .5 * po - .05 * la, 0, 1))
# --- iris + sararmış göz akı (küre üstüne önden izdüşüm); 1 = göz yarıçapı
N = 2400; y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = x / N * 2 - 1; y = y / N * 2 - 1; th = np.arctan2(y, x); r = np.hypot(x, y); IR = .47
t = np.clip((r / IR - .33) / .67, 0, 1); A = ((th + np.pi) / (2 * np.pi) * 3599)
fib = ns(260, 3600, 2.2, 22); fib2 = ns(260, 3600, 7, 40); s = lambda F: mc(F, [(t * 259).ravel(), A.ravel()], order=1, mode='wrap').reshape(N, N)
F = s(fib) * .6 + s(fib2) * .5; col = mix([.60, .34, .13], [.26, .14, .06], ss(t, .15, .95)); col += (np.clip(F, -1.6, 2) * .30 * (1 - .4 * t))[..., None] * np.array([.30, .185, .08])
cr = np.exp(-((t - .30 - .03 * s(fib2)) / .07) ** 2); col += (cr * .16)[..., None] * np.array([1, .62, .25]); col *= (1 - .75 * ss(t, .78, 1))[..., None]
ve = np.zeros((N, N), np.float32)
for n in range(70):
    a = rng.uniform(-np.pi, np.pi); rr = rng.uniform(.95, 1.05); px, py = rr * np.cos(a), rr * np.sin(a); d = a + np.pi + rng.uniform(-.5, .5); wd = rng.uniform(1.2, 3)
    for _ in range(int(rng.uniform(120, 330))):
        d += rng.normal(0, .16); px += .0017 * np.cos(d); py += .0017 * np.sin(d)
        a_, b_ = int((py + 1) / 2 * N), int((px + 1) / 2 * N)
        if 3 < a_ < N - 4 and 3 < b_ < N - 4 and np.hypot(px, py) > IR + .06: ve[a_ - 1:a_ + 2, b_ - 1:b_ + 2] += wd * .18
ve = np.clip(gf(ve, 1.6), 0, 1); sc = mix([.90, .80, .56], [.88, .68, .44], ss(r, .55, 1.05)) * (1 + .012 * ns(N, N, 60))[..., None]; sc = sc * (1 - .55 * ve[..., None]) + np.array([.55, .10, .05]) * .55 * ve[..., None]
w = ss(r, IR - .022, IR + .03)[..., None]; col = col * (1 - w) + sc * w; pu = ss(r, IR * .335, IR * .36)[..., None]; save('goz', np.clip(col, 0, 1) * pu + .004)
print('doku tamam')
