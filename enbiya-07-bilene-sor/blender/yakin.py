"""Yakın plan arı katmanları (saydam). python yakin.py kuru|polen CIKTI.png  (tek örnek kare) | KLASOR (film katmanları)
kuru: arı kurumuş lavanta başağına konmuş, taç yaprakları ufalanıyor · polen: yandan-arkadan uçan arı, arka bacaklarında sarı polen"""
from ari import *
from parca import *
import ari as A_
HAL, OUT = sys.argv[1:3]; r = sc.render; r.film_transparent = True; sc.cycles.transparent_max_bounces = 64; sc.cycles.max_bounces = 4; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
_km = A_.kanat_mal
def km(al): m = _km(min(1, al * (1.0 if HAL == 'polen' else .85))); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .86, .62, 1); b.inputs['Emission Strength'].default_value = .12 if HAL == 'polen' else 0.; return m
A_.kanat_mal = km; A_.BAS_KIL = 2.
if HAL == 'polen': A_.KANAT_ARA, A_.KANAT_ON = (.80, 1.32), (1.12, 1.02)   # kanatlar yukarıda: gövdenin ve bacağın önüne binmez
else: A_.KANAT_KATLI = (.24, .17)
A_.POLEN, A_.TOZ, A_.TOZ_N, A_.TOZ_R = (.84, .74, .50), (.92, .84, .62), .7, .58   # lavanta poleni soluk, beyazımsıdır (ucanr.edu)
FILM = not OUT.endswith('.png'); r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True; R = math.radians
def diz(ad, n, f):   # n karelik katman: f(k) sahneyi kurar
    os.makedirs(f'{OUT}/{ad}', exist_ok=True)
    for k in range(n):
        p = f'{OUT}/{ad}/a{k:02d}.png'
        if not os.path.exists(p): f(k); sc.frame_set(k + 1); ciz(p); print('kare', ad, k, flush=True)
def bolge(*b): r.use_border = b[0] is not None; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = b if r.use_border else (0, 1, 0, 1)
if HAL == 'polen':
    r.resolution_x, r.resolution_y = 1300, 1100; dunya((.62, .50, .50), .95); isik('SUN', (-2.4, 1.5, 2.9), (0, 0, 0), 7., (1, .74, .46), .035); isik('AREA', (5, -8, 3), (0, 0, 0), 1100, (.90, .88, 1), 7); isik('AREA', (-6, 3, 4), (0, 0, 0), 500, (1, .70, .45), 4)
    kamera((5.3, -2.1, 1.7), (0, -.12, .06), 98, f=60, odak=6.); e = koy(ari('a', True, True), (0, 0, 0), 1, (.32, 0, 0))
    def uc(k): t = 2 * math.pi * k / 24; e.rotation_euler = (.32 + .035 * math.sin(t), .08 * math.sin(t + .6), .05 * math.sin(t)); e.location = (0, 0, .018 * math.sin(2 * t + 1))
    if FILM: diz('polen', 24, uc)
    else: ciz(OUT)
else:
    r.resolution_x, r.resolution_y = 1080, 1920; dunya((.50, .45, .38), .8); isik('SUN', (3.0, -.6, 3.4), (0, 0, 0), 4.6, (1, .85, .62), .03); isik('AREA', (-4, -5, 3), (0, 0, 0), 420, (.86, .89, 1), 5); isik('AREA', (1, 5, 3), (0, 0, 0), 500, (1, .86, .66), 3)
    kamera((-2.3, -6.3, 1.7), (.05, -.35, .22), 128, -.265, f=30, odak=6.5)
    BM = kuru_malz(); V, F, K = [], [], []
    basak(0, 0, .22, 2.0, -1.15, 1., V, F, K); basak(-1.75, 1.4, -.35, 1.7, -2.0, .9, V, F, K); basak(1.75, 2.0, .25, 1.9, -1.7, .95, V, F, K); boya(mesh('basak', V, F, BM), K); BS = [o for o in C.objects if o.type == 'MESH']
    KR = []   # ufalanıp düşen kırıntılar: her biri ayrı nesne (yer, hız, dönüş)
    for i in range(84):
        V, F, K = [], [], []; a_, b_, n_ = nrm(rng.normal(0, 1, (3, 3))); iri = i % 9 == 0; burusuk(np.zeros(3), a_, b_, n_, rng.uniform(.045, .075) if iri else rng.uniform(.012, .040), V, F, K, np.array((.33, .235, .14)) * rng.uniform(.6, 1.3), 1.5); o = boya(mesh('kr', V, F, BM), K)
        KR.append((o, np.array([.05 + rng.normal(0, .17), -.38 + rng.normal(0, .10), rng.uniform(-.62, -.22)]), rng.uniform(0, .55) ** 1.4, np.array([rng.normal(0, .26), rng.normal(0, .12), rng.uniform(-.1, .35)]), rng.uniform(1.0, 1.9) * (1.2 if iri else 1), rng.uniform(0, 7), rng.normal(0, 4, 3)))
    def dus(t):   # t sn: bırakılmamış parça görünmez
        for o, p, t0, v, vt, fz, w in KR:
            q = t - t0; o.hide_render = q < 0; q = max(0, q); d = vt * (q - .22 * (1 - math.exp(-q / .22))); o.location = (p[0] + v[0] * .5 * (1 - math.exp(-q / .5)) + .05 * math.sin(5 * q + fz) * min(1, q), p[1] + v[1] * q * .4, p[2] + v[2] * .16 * (1 - math.exp(-q / .16)) - d); o.rotation_euler = tuple(w * q)
    YER, DON = (.02, -.44, .20), (R(76), R(4), R(-24)); oturan = koy(ari('a', False, False), YER, 1.02, DON)
    if not FILM: dus(.62); ciz(OUT); sys.exit()
    A_.KANAT_ARA = (-.10, 1.05); ucan = koy(ari('u', True, False), YER, 1.02, DON)
    def goster(b, o, u, kr):
        for x in BS: x.hide_render = not b
        oturan.hide_render, ucan.hide_render = not o, not u
        for x in KR: x[0].hide_render = not kr
    def f_kon(k): t = 2 * math.pi * k / 16; oturan.rotation_euler = (DON[0] + .020 * math.sin(t), DON[1] + .012 * math.sin(2 * t + 1), DON[2] + .030 * math.sin(t + 2)); oturan.location = (YER[0] + .006 * math.sin(2 * t), YER[1] + .010 * math.sin(t), YER[2] + .010 * math.sin(2 * t + .5))
    def f_uc(k): t = 2 * math.pi * k / 24; ucan.rotation_euler = (DON[0] - .16 + .05 * math.sin(t), DON[1] + .07 * math.sin(t + .6), DON[2] + .05 * math.sin(t))
    goster(1, 0, 0, 0); diz('basak', 1, lambda k: 0)
    goster(0, 0, 1, 0); diz('uc', 24, f_uc)
    goster(1, 1, 0, 0); bolge(.18, .80, .42, .92); diz('kon', 16, f_kon); bolge(None)
    goster(0, 0, 0, 1); sc.cycles.samples = 16; diz('kirinti', 54, lambda k: dus((k + .5) / 30))
