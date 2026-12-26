"""Yakın plan arı katmanları (saydam). python yakin.py kuru|polen CIKTI.png
kuru: arı kurumuş lavanta başağına konmuş, taç yaprakları ufalanıyor · polen: yandan-arkadan uçan arı, arka bacaklarında sarı polen"""
from ari import *
from parca import *
import ari as A_
HAL, OUT = sys.argv[1:3]; r = sc.render; r.film_transparent = True; sc.cycles.transparent_max_bounces = 64; sc.cycles.max_bounces = 4; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
_km = A_.kanat_mal
def km(al): m = _km(min(1, al * (1.0 if HAL == 'polen' else 1.3))); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .86, .62, 1); b.inputs['Emission Strength'].default_value = .12 if HAL == 'polen' else .03; return m
A_.kanat_mal = km; A_.BAS_KIL = 2.
if HAL == 'polen': A_.KANAT_ARA, A_.KANAT_ON = (.80, 1.32), (1.12, 1.02)   # kanatlar yukarıda: gövdenin ve bacağın önüne binmez
else: A_.KANAT_KATLI = (.24, .17)
if HAL == 'polen':
    r.resolution_x, r.resolution_y = 1300, 1100; dunya((.62, .50, .50), .95); isik('SUN', (-2.4, 1.5, 2.9), (0, 0, 0), 7., (1, .74, .46), .035); isik('AREA', (5, -8, 3), (0, 0, 0), 1100, (.90, .88, 1), 7); isik('AREA', (-6, 3, 4), (0, 0, 0), 500, (1, .70, .45), 4)
    kamera((5.3, -2.1, 1.7), (0, -.12, .06), 98, f=60, odak=6.); koy(ari('a', True, True), (0, 0, 0), 1, (.32, 0, 0))
else:
    r.resolution_x, r.resolution_y = 1080, 1920; dunya((.50, .45, .38), .8); isik('SUN', (3.0, -.6, 3.4), (0, 0, 0), 4.6, (1, .85, .62), .03); isik('AREA', (-4, -5, 3), (0, 0, 0), 420, (.86, .89, 1), 5); isik('AREA', (1, 5, 3), (0, 0, 0), 500, (1, .86, .66), 3)
    kamera((-2.3, -6.3, 1.7), (.05, -.35, .22), 128, -.265, f=30, odak=6.5)
    BM = kuru_malz(); V, F, K = [], [], []
    basak(0, 0, .22, 2.0, -1.15, 1., V, F, K); basak(-1.75, 1.4, -.35, 1.7, -2.0, .9, V, F, K); basak(1.75, 2.0, .25, 1.9, -1.7, .95, V, F, K)
    for _ in range(60):   # ufalanıp düşen kırık yaprak kırıntıları (arının altında)
        h = rng.uniform(0, 1); a_, b_, n_ = nrm(rng.normal(0, 1, (3, 3))); burusuk(np.array([.05 + rng.normal(0, .20 + .40 * h), -.35 + rng.normal(0, .15), -.42 - 1.0 * h]), a_, b_, n_, rng.uniform(.012, .042), V, F, K, np.array((.33, .235, .14)) * rng.uniform(.6, 1.3), 1.5)
    boya(mesh('basak', V, F, BM), K); koy(ari('a', False, False), (.02, -.44, .20), 1.02, (math.radians(76), math.radians(4), math.radians(-24)))
r.image_settings.color_mode = 'RGBA'; ciz(OUT)
