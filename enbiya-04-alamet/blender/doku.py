"""Halka dokuları: kütük yüzü (24 yıl, kurak/bereketli), meşe, çam. KURAL: tek göz ve göze benzeyen budak çizilmez. python3 doku.py CIKTI"""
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
# --- çam: budaksız, düz ve geniş damar (budak göze benziyordu); meşe: gözenekli
H, WW = 2400, 1200; y, x = np.mgrid[0:H, 0:WW].astype(np.float32); u = x / WW - .5; v = y / H * 2 - 1
q = u + .030 * np.sin(v * 2.2 + 1) + .008 * ns(H, WW, 40, 260); g = (q * 13 + .5 * np.sin(q * 9)) % 1; la = ss(g, .35, .93) * (1 - ss(g, .95, 1))
c = mix([.88, .69, .43], [.62, .35, .13], la * .8); c *= (1 + .035 * ns(H, WW, .8, 40) + .04 * ns(H, WW, 60, 200))[..., None]
save('cam', c); save('cam_h', np.clip(.5 - .10 * la + .012 * ns(H, WW, .8, 40), 0, 1))
q = u * 1.0 + .07 * np.exp(-((v + .25) / .8) ** 2) * np.cos(u * 3) + .012 * ns(H, WW, 40, 260); g = (q * 21) % 1; la = ss(g, .3, .95) * (1 - ss(g, .96, 1))
c = mix([.50, .315, .165], [.255, .135, .06], la * .75)
po = np.clip(gf((rng.random((H, WW)) > .9965).astype(np.float32), (13, .8)) * 55, 0, 1) * (.35 + .65 * la); fl = np.clip(ns(H, WW, 9, 3) - 2.0, 0, 1)
c = c * (1 - .62 * po[..., None]) * (1 + .05 * ns(H, WW, .9, 50) + .05 * ns(H, WW, 80, 200))[..., None] + .10 * fl[..., None]
save('mese', c); save('mese_h', np.clip(.6 - .5 * po - .05 * la, 0, 1))
print('doku tamam')
