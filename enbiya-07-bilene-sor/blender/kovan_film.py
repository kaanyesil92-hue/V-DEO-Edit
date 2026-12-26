"""Kovanda dans filmi: 84 karelik döngü (0-47 titreyerek düz koşu, 48-83 dönüş) + önünde 36 karelik yanaşma (kareler 100-135).
v9: 200-289 = bizim arı gelir (36), bekler (18), kâşif içeri yürür (36), dansın 0. karesine bağlanır.
python kovan_film.py KLASOR [kare ...]  ; ADIM=2 seyrek önizleme. Petek düzlemi z=0, ekranda yukarı = +y."""
from ari import *
OUT = sys.argv[1]; r = sc.render; os.makedirs(OUT, exist_ok=True); sc.cycles.transparent_max_bounces = 24; sc.cycles.max_bounces = 7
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
DX, DY = .02, .72; U_ = np.array([math.sin(D), math.cos(D)]); N_ = np.array([math.cos(D), -math.sin(D)]); BO = .62; NW, NT = 48, 36
BAS = np.array([DX, DY]) - U_ * BO * .5; smooth = lambda t: t * t * (3 - 2 * t)
def dans(k):   # -> yer, yön açısı (saat yönü, düşeyden)
    k %= NW + NT
    if k < NW:
        t = k / NW; a = np.sin(2 * math.pi * k / 6) * min(1, 6 * t, 6 * (1 - t)); return BAS + U_ * BO * t + N_ * .035 * a, D + .17 * a
    t = (k - NW) / NT; p = math.pi * smooth(t); m = BAS + U_ * BO * .5; R = BO * .5   # sağdan yarım dönüş, sonra başa bakış
    return m + (U_ * math.cos(p) + N_ * .62 * math.sin(p)) * R, D + 2 * math.pi * smooth(t)
def biz(k):   # dansçıyı arkasından izler: başı hep ona dönük, küçük adımlar
    y, _ = dans(k); y2, _ = dans(k - 5); h = np.array([-1.02, -.30]) + (y2 - [DX, DY]) * [.30, .34]; return h, math.atan2(y2[0] - h[0], y2[1] - h[1]) * .55 + .36
TE = koy(T, (DX, DY, .27), 1.12); BE = koy(A, (-1, -.3, .235), 1.0)
CEV = [(x, y, math.atan2(DX - x, DY + .05 - y), o) for x, y, o in ((1.18, -.46, .92), (-1.02, 1.55, .94), (.12, 2.42, .92), (1.72, .95, .9), (-1.65, -1.75, .95), (1.55, -1.75, .93), (.62, -2.75, .95), (-1.78, .72, .9), (1.55, 3.05, .92))]; CE = [koy(A, (x, y, .235 * o), o) for x, y, a, o in CEV]
bz = isik('SPOT', (-2.2, -1.9, 3.6), (-.95, -.25, 0), 210, (1, .80, .52)); bz.data.spot_size = .42; bz.data.spot_blend = 1.; bz.data.shadow_soft_size = .3
sc.view_settings.exposure = .32
def kasif(t):   # alttan, arıların arasından yürüyüp dansın başlangıcına gelir (t 0-1)
    P = np.array([(.10, -3.5), (-.12, -2.3), (.02, -1.15), (-.20, -.25), tuple(BAS)]); q = egri(np.column_stack([P, P[:, 0] * 0]), 400)[:, :2]; u = 1 - (1 - t) ** 1.55; i = u * 399; j = int(min(i, 398)); p = q[j] + (q[j + 1] - q[j]) * (i - j); d = q[min(399, j + 6)] - q[max(0, j - 6)]; a = math.atan2(d[0], d[1]); w = smooth(min(1, max(0, (t - .55) / .45))); return p, a * (1 - w) + D * w
def kur(k):
    if k >= 200:
        g = k - 200; kk = g - 90; y9 = min(1, max(0, (g - 58) / 32)); y9 = smooth(y9)
        if g < 53: TE.location = (0, -30, 0)
        else: p, a = kasif((g - 53) / 37); TE.location = (*p, .27 + .010 * math.sin(g * 2.1)); TE.rotation_euler = (0, 0, -a + .05 * math.sin(g * 1.5) * (1 - y9))
        p, a = biz(kk); a = a * y9 + (.62 + .20 * math.sin(g * .16)) * (1 - y9); p = p * y9 + np.array([-1.02, -.30]) * (1 - y9)   # beklerken sakin, etrafa bakınır; kâşif gelince ona döner
        if g < 36: t = 1 - (1 - (g + 1) / 36) ** 2.2; p0 = np.array([-.75, -2.7]); p = p0 * (1 - t) + p * t + np.array([.10, 0]) * math.sin(math.pi * t); a = .30 * (1 - t) + a * t + .05 * math.sin(g * 1.3) * (1 - t)
        BE.location = (*p, .235 + .004 * math.sin(kk * 1.05)); BE.rotation_euler = (0, .02 * math.sin(kk * 1.05), -a); cevre(kk); return
    g = k; k = k - 100 if k >= 100 else k; giris = g >= 100; kk = k + 48 if giris else k   # yanaşma, dansın dönüş bölümüyle biter
    p, a = dans(kk); TE.location = (*p, .27 + .012 * math.sin(kk * 2.1) * (kk % 84 < 48)); TE.rotation_euler = (0, 0, -a)
    p, a = biz(kk)
    if giris: t = 1 - (1 - (k + 1) / 36) ** 2.2; p0 = np.array([-.75, -2.7]); p = p0 * (1 - t) + p * t + np.array([.10, 0]) * math.sin(math.pi * t); a = .30 * (1 - t) + a * t + .05 * math.sin(k * 1.3) * (1 - t)
    BE.location = (*p, .235 + .004 * math.sin(kk * 1.05)); BE.rotation_euler = (0, .02 * math.sin(kk * 1.05), -a)
    cevre(kk)
def cevre(kk):
    for i, ((x, y, a, o), e) in enumerate(zip(CEV, CE)):
        w = 2 * math.pi * kk / 84; u = .030 * math.sin(w * (1 + i % 2) + i * 1.7); e.location = (x + u * math.sin(a), y + u * math.cos(a), .235 * o); e.rotation_euler = (0, 0, -a + .07 * math.sin(w + i * 2.3))
from bpy_extras.object_utils import world_to_camera_view as W2; import json
P = lambda x, y, z=.3: [round(q, 1) for q in (lambda c: (c.x * 1080, (1 - c.y) * 1920))(W2(sc, sc.camera, Vector((x, y, z))))]
kur(24); sc.view_layers[0].update(); json.dump({'dans': P(DX, DY), 'bas': P(DX + .55 * math.sin(D), DY + .55 * math.cos(D)), 'uc': P(DX + 1.75 * math.sin(D), DY + 1.75 * math.cos(D)), 'biz': P(-1.02, -.30), 'son': P(*(BAS + U_ * BO))}, open(OUT + '/yer.json', 'w'))
import time; r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04
for k in [int(q) for q in sys.argv[2:]] or [*range(100, 136), *range(84)][::int(os.environ.get('ADIM', 1))]:
    p = f'{OUT}/k{k:03d}.jpg'
    if os.path.exists(p): continue
    t0 = time.time(); kur(k); sc.frame_set(k + 1); r.filepath = p; bpy.ops.render.render(write_still=True); print('kare', k, round(time.time() - t0, 1), flush=True)
