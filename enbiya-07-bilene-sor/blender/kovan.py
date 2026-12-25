"""Kovanın içi: petek düzlemi z=0, ekranda yukarı = +y. python kovan.py CIKTI.png"""
from ari import *
OUT = sys.argv[-1]; r = sc.render; sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 7
kamera((0, -2.35, 6.6), (0, -.42, 0), 62, f=30, odak=6.9); dunya((.55, .30, .12), .10)
sp = isik('SPOT', (1.5, 2.3, 4.2), (-.15, .55, 0), 900, (1, .78, .48)); sp.data.spot_size = .66; sp.data.spot_blend = 1.; sp.data.shadow_soft_size = .35; isik('AREA', (-3.2, .6, 1.6), (0, .3, 0), 34, (1, .46, .16), 1.2); isik('AREA', (.6, 4.8, 1.0), (0, 1, 0), 44, (1, .72, .4), .8); isik('AREA', (0, -4, 4), (0, -.6, 0), 9, (.75, .75, 1), 3)
Rh = .236; bal = M((.80, .30, .02), .06, Coat_Weight=.6, Subsurface_Weight=.35, Subsurface_Scale=.10).isi((1, .30, .02), .07); bal.gurultu(3.2, ((.62, .17, .01), (.98, .48, .05)), .01); mum = M((.62, .36, .12), .55, Subsurface_Weight=.4, Subsurface_Scale=.05).gurultu(4, ((.40, .19, .05), (.74, .47, .18)), .01).gurultu(38, kab=.010); sir = M((.70, .46, .18), .62, Subsurface_Weight=.4, Subsurface_Scale=.05).gurultu(3, ((.52, .29, .09), (.82, .58, .27)), .01).gurultu(26, kab=.022)
VW, FW, VB, FB, VS, FS = [], [], [], [], [], []; h6 = [(math.sin(k * math.pi / 3), math.cos(k * math.pi / 3)) for k in range(6)]
def yuvarlak(n, p=.80):   # köşeleri yumuşamış altıgen
    t = np.arange(n) / n * 2 * np.pi; al = (t % (np.pi / 3)) - np.pi / 6; k = np.cos(np.pi / 6) / np.cos(al); return np.stack([np.sin(t), np.cos(t)], -1) * (k * p + (1 - p) * .93)[:, None]
Y6 = yuvarlak(36)
for i in range(-9, 10):
    for j in range(-12, 13):
        cx = (i + .5 * (j % 2)) * Rh * math.sqrt(3); cy = j * Rh * 1.5
        if abs(cx) > 3.1 or not -4.6 < cy < 4.4: continue
        jx, jy = .010 * fbm(cx * 3, cy * 3), .010 * fbm(cx * 3, cy * 3, 5); z0 = .05 * fbm(cx * .5, cy * .5, 1) + .012 * fbm(cx * 4, cy * 4); s = len(VW); hx = np.array(h6)
        ds, ic = hx * Rh, Y6 * Rh * .83; dz = Y6 * Rh * .995
        for ring, z in ((dz, 0.), (dz * .965, .016), (ic * 1.06, .016), (ic, 0.), (ic * .97, -.16)): VW += [(cx + jx + x, cy + jy + y, z0 + z) for x, y in ring]
        FW += [(s + a * 36 + (k + 1) % 36, s + a * 36 + k, s + a * 36 + 36 + k, s + a * 36 + 36 + (k + 1) % 36) for a in range(4) for k in range(36)]
        kap = fbm(cx * .55 + 4, cy * .55, 2) + rng.normal(0, .06) > .02; V_, F_ = (VS, FS) if kap else (VB, FB); s = len(V_); z = -.004 if kap else -.075 - .03 * rng.random()
        for a, q in enumerate((1.0, .72, .38)): V_ += [(cx + jx + x * q, cy + jy + y * q, z0 + z + ((.026 * (1 - q ** 2) + .010 * fbm(x * 20 + cx, y * 20 + cy)) if kap else -.012 * (1 - q ** 4))) for x, y in ic * .985]
        V_.append((cx + jx, cy + jy, z0 + z + (.026 if kap else -.012))); F_ += [(s + a * 36 + (k + 1) % 36, s + a * 36 + k, s + a * 36 + 36 + k, s + a * 36 + 36 + (k + 1) % 36) for a in range(2) for k in range(36)] + [(s + 72 + (k + 1) % 36, s + 72 + k, s + 108) for k in range(36)]
mesh('duvar', VW, FW, mum); mesh('bal', VB, FB, bal); mesh('sir', VS, FS, sir); mesh('dip', [(-4, -5, -.17), (4, -5, -.17), (4, 5, -.17), (-4, 5, -.17)], [(0, 1, 2, 3)], mum)
A = ari('sade'); T = ari('tozlu', tozlu=True); D = math.radians(40)
def bak(x, y, hx, hy, k=A, o=.98, e=0.): koy(k, (x, y, .235 * o), o, (0, 0, math.atan2(hy - y, hx - x) - math.pi / 2 + e))
DX, DY = .02, .72; koy(T, (DX, DY, .27), 1.12, (0, 0, -D))
bak(-1.02, -.30, DX - .1, DY - .1, e=.03)             # bizim arı: tam arkasında
bak(1.18, -.46, DX + .1, DY, o=.92); bak(-1.02, 1.55, DX, DY + .2, o=.94); bak(.12, 2.42, DX, DY, o=.92); bak(1.72, .95, DX + .3, DY + .1, o=.9)
bak(-1.65, -1.55, -.5, 0, o=.95); bak(1.55, -1.35, .4, .2, o=.93); bak(.15, -2.35, .5, -1, o=.95); bak(-1.78, .72, DX, DY, o=.9); bak(1.55, 3.05, .6, 1.2, o=.92)
from bpy_extras.object_utils import world_to_camera_view as W2; import json
P = lambda x, y, z=.3: [round(q, 1) for q in (lambda c: (c.x * 1080, (1 - c.y) * 1920))(W2(sc, sc.camera, Vector((x, y, z))))]
sc.view_layers[0].update(); json.dump({'dans': P(DX, DY), 'bas': P(DX + .55 * math.sin(D), DY + .55 * math.cos(D)), 'uc': P(DX + 1.75 * math.sin(D), DY + 1.75 * math.cos(D)), 'biz': P(-.98, -.02)}, open(OUT + '.json', 'w')); ciz(OUT)
