"""python hekim.py CIKTI.png : dinleme aleti yandan, kazaklı göğse değer; arkada bulanık beyaz önlük (yüz görünmez)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
VUR = float(os.environ.get('VUR', 0)); kamera((.0, -5.0, .22), (0, 0, .22), 90, -.17, f=.9, odak=4.95); dunya((.10, .16, .20), .5)
isik('AREA', (1.6, -2.2, 2.6), (-.2, 0, .1), 95, (1, .84, .64), 1.0); isik('AREA', (-.4, 2.2, 2.4), (-.3, 0, .2), 120, (.55, .78, 1), 1.2); isik('AREA', (-2.4, -3, -.5), (-.6, 0, 0), 16, (.5, .7, 1), 2)
# göğüs: örgü kazak
q, r = 900, 620; th = np.linspace(-np.pi * .62, np.pi * .30, q); z = np.linspace(-2.3, 1.9, r); TH, Z = np.meshgrid(th, z); CX = -1.62; prof = 1.50 + .16 * np.exp(-((Z - .05) / .95) ** 2) - .10 * np.clip(-Z - .7, 0, 3) - .13 * np.clip(Z - .8, 0, 3); s = TH * 46; rib = np.abs(np.sin(s)) ** .7; ilm = .5 + .5 * np.sin(Z * 105 + 2.2 * np.abs(np.sin(s)) * np.sign(1)); K_ = .020 * rib + .010 * rib * ilm
kv = np.array([.055 * fbm(t * 1.1, zz * .7 + t * .9, 2, 3) for t, zz in zip(TH[::10, ::10].ravel(), Z[::10, ::10].ravel())]).reshape(TH[::10, ::10].shape); from scipy.ndimage import zoom; kv = zoom(kv, (r / kv.shape[0], q / kv.shape[1]), order=3)[:r, :q]
a0 = np.exp(-((TH / .115) ** 2 + ((Z - .20) / .33) ** 2)); R = prof + K_ + kv * (1 - a0) - .035 * np.exp(-((TH / .15) ** 2 + ((Z - .2) / .36) ** 2) ** 3) + .018 * VUR * np.exp(-((TH / .5) ** 2 + ((Z - .2) / .7) ** 2)); X = CX + R * np.cos(TH); Y = R * np.sin(TH)
kz = M((.40, .115, .045), .92, Sheen_Weight=.6).gurultu(340, kab=.002); kz.gurultu(1.7, ((.27, .070, .030), (.46, .145, .055))); mesh('kazak', np.stack([X, Y, Z], -1).reshape(-1, 3), izgara(q, r)[:, ::-1], kz)
x0 = CX + 1.50 + .16 + .012 + .018 * VUR
# dinleme aleti: ekseni x, yandan görünür
me = M((.78, .79, .80), .16, 1.); mg = M((.80, .58, .27), .22, 1.); si = M((.015, .018, .020), .5); tb = M((.010, .075, .058), .30, Coat_Weight=.3)
def torna(P, m, n=160):
    P = np.array(P); a = np.arange(n) / n * 2 * np.pi; v = [(x0 + x, rr * math.cos(t), .20 + rr * math.sin(t)) for x, rr in P for t in a]; mesh('torna', v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], m)
yl = lambda x0_, x1_, r0, p=.012: [(x0_, 0), (x0_, r0 - p), (x0_ + p * .3, r0 - p * .3), (x0_ + p, r0), (x1_ - p, r0), (x1_ - p * .3, r0 - p * .3), (x1_, r0 - p), (x1_, 0)]
torna(yl(-.01, .038, .300), si); torna(yl(.036, .108, .312, .018), me); torna(yl(.104, .128, .272), mg); torna([(.124, .262), (.150, .235), (.172, .165), (.190, .098), (.212, .072), (.262, .066), (.300, .074), (.318, .098), (.336, .150), (.352, .182), (.372, .190), (.384, .184), (.386, 0)], me)
boru([(x0 + .238, 0, .15), (x0 + .240, 0, .0), (x0 + .262, 0, -.10)], [.044, .040, .040], me, n=16, k=24); boru([(x0 + .256, 0, -.07), (x0 + .272, 0, -.19)], [.052, .050], mg, n=6, k=24)
boru([(x0 + .262, 0, -.10), (x0 + .33, .02, -.42), (x0 + .62, .12, -.60), (x0 + .92, .45, -.25), (x0 + 1.02, .95, .55), (x0 + .98, 1.5, 1.5), (x0 + .95, 1.7, 2.6)], [.058] * 7, tb, n=120, k=30)
# arkada hekimin önlüğü: bulanık, yüz kadrajın dışında
on = M((.72, .75, .76), .85).gurultu(3, kab=.03); g2 = M((.045, .16, .16), .8); q = 200; X, Z = np.meshgrid(np.linspace(-.35, 3.2, q), np.linspace(-3.2, 3.6, 160)); Yb = 2.45 + .32 * ((X - 1.45) / 1.6) ** 2 + .05 * np.sin(X * 6 + Z * .8) + .04 * np.sin(X * 11 - Z); mesh('onluk', np.stack([X + .10 * np.sin(Z * .8), Yb, Z], -1).reshape(-1, 3), izgara(q, 160)[:, ::-1], on)
mesh('gomlek', [(1.12, 2.30, 3.6), (1.95, 2.30, 3.6), (1.52, 2.30, .35)], [(0, 1, 2)], g2, smooth=False)
for a, b in ((-1, 1.06), (1, 2.0)): mesh('yaka', [(b, 2.22, 3.6), (b + a * .42, 2.24, 3.5), (b + a * .34, 2.22, 1.35), (1.52 + a * .02, 2.2, .28)], [(0, 1, 2, 3)], on, smooth=False)
bg = M((0, 0, 0), 1); bg.L.new(bg.rampa(bg.tc.outputs['Generated'], (0, 1), ((.010, .030, .036), (.045, .115, .125))), bg.b.inputs['Emission Color']); bg.b.inputs['Emission Strength'].default_value = 1; mesh('duvar', [(-8, 6, -8), (8, 6, -8), (8, 6, 8), (-8, 6, 8)], [(0, 1, 2, 3)], bg, smooth=False)
ciz(OUT := sys.argv[-1])
