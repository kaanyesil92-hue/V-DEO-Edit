"""Örnek kareler. python sahne.py ekran|kanca|acik|esik CIKTI.png  (ekran önce çizilir: telefon ekranlarındaki görüntü)"""
from kapi import *
NE, OUT = sys.argv[1:3]; DK = os.path.join(K_, 'doku/'); EK = os.environ.get('EKRAN', os.path.join(K_, 'doku/ekran.png'))
def giy(ad): m = doku('surucu.jpg', 'surucu_n.jpg', .9) if ad == 'mavi' else doku('../../../enbiya-18-anahtar/blender/doku/' + ad + '.jpg', 'surucu_n.jpg' if ad in ('kahve', 'yesil', 'krem') else 'amca_n.jpg', .9); return m
RENK = dict(mavi='03', kahve='03', yesil='03', krem='03', gri='05', lacivert='05')
def kisi(renk, poz, yasli=False, kilo=0., yer=(0, 0), don=0.):
    e, J, X = insan('old' if yasli else 'young', f'outfit_male_casualsuit{RENK[renk]}.pack', 'hair_short04.pack' if yasli else 'hair_short02.pack', poz, kilo=kilo, giysi_m=giy(renk), ten='ten_yasli.jpg' if yasli else 'ten_genc.jpg', sac_m='sac_kir.png' if yasli else 'sac_koyu.png'); e.location = (*yer, 0); e.rotation_euler = (0, 0, don); bpy.context.view_layer.update(); return e, J, X
def telefon(par, b3, u, n, s_, kay=(0, 0), don=.45, W=.078, H=.164):
    u, n, s_ = (np.array((0, 0, 1.)), np.array((0, -1., 0)), np.array((1., 0, 0))) if b3 is None else (u, n, s_); """ekranı n yönüne bakan telefon; don: parmaklara göre eğim"""
    ez = nrm(u * math.cos(don) + s_ * math.sin(don)); ey = -n; ex = np.cross(ey, ez); o0 = set(C.objects); kas = M((.020, .021, .024), .30, .6, Coat_Weight=.5)
    g = kutu((-W / 2, -.0045, -H / 2), (W / 2, .0045, H / 2), kas, .0040, 4)
    q = .0035; e = M((0, 0, 0), .12, Coat_Weight=.0); e.resim(EK, emis=float(os.environ.get('EM', 1.5))); [e.L.remove(l) for l in list(e.b.inputs['Base Color'].links)]; e.b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    k = (H - 2 * q) / (W - 2 * q); w_ = .5; h_ = w_ * k * 1080 / 1920; cx, cy = .5 + kay[0], .5 + kay[1]; h_ = min(h_, 1.); ek = mesh('ekran', [(-W / 2 + q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, H / 2 - q), (-W / 2 + q, -.0048, H / 2 - q)], [(0, 1, 2, 3)], e, uv=[(cx - w_ / 2, cy - h_ / 2), (cx + w_ / 2, cy - h_ / 2), (cx + w_ / 2, cy + h_ / 2), (cx - w_ / 2, cy + h_ / 2)], smooth=False)
    T = bpy.data.objects.new('tel', None); C.objects.link(T); g.parent = T; ek.parent = T
    if b3 is not None: tuttur(T, ex, ey, ez, b3 + n * .046 + u * .034 + s_ * .006, 1.); T.parent = par
    return T
def cekim(yan, yuk=.0, ac=.0):   # telefonu iki göz hizasından yukarıda tutan kol
    s = 1 if yan == 'R' else -1; P = {f'upperarm01.{yan}': [('yon', MH(s * (.20 + ac), .86, .30 + yuk))], f'lowerarm01.{yan}': [('yon', MH(-s * .12, .30, .95))]}
    P = avuc(P, yan, (0, -1, .06)); P.update(kapat(yan, [[2, 20, 16], [3, 20, 16], [4, 22, 18], [6, 26, 20]], ((0, 22), (14, 0), (26, 0)))); o = 'L' if yan == 'R' else 'R'; P[f'upperarm01.{o}'] = ('yon', MH(-s * .14, .05, -.98)); return P
def cekimci(renk, yan, yer, yuk=0., kay=(0, 0), don=0., **k): e, J, X = kisi(renk, cekim(yan, yuk), yer=yer, don=don, **k); w, b3, u, n, s_ = tutus(J, yan); uc = max((J[f'finger{f}-3.{yan}'] - b3) @ n for f in range(2, 6)); telefon(e, b3 + n * (uc + .034 - .046), u, n, s_, kay); return e
def bavul(x, y, z, don, c=(.17, .075, .032), B=(.52, .19, .38)):
    o0 = set(C.objects); d = M(c, .45, Coat_Weight=.25).gurultu(6, (tuple(np.array(c) * .6), tuple(np.array(c) * 1.35)), .002).gurultu(120, kab=.0012); p = M((.55, .40, .20), .35, 1.); W, D, H = B; kutu((-W / 2, -D / 2, 0), (W / 2, D / 2, H), d, .03, 5); kutu((-W / 2 - .003, -.006, .02), (W / 2 + .003, .006, H - .005), M((.05, .028, .016), .6), .004)
    for s in (-1, 1): kutu((s * W * .30 - .022, -D / 2 - .008, 0), (s * W * .30 + .022, D / 2 + .008, H + .006), M((.075, .036, .018), .5), .005); kutu((s * W * .30 - .028, -D / 2 - .016, H * .62), (s * W * .30 + .028, -D / 2 - .004, H * .74), p, .004)
    boru([(-.085, 0, H - .01), (-.075, 0, H + .045), (.075, 0, H + .045), (.085, 0, H - .01)], [.011] * 4, M((.06, .030, .016), .5), n=30, k=12); T = bpy.data.objects.new('bavul', None); C.objects.link(T)
    for o in [o for o in C.objects if o not in o0 and o is not T]: o.parent = T
    T.location = (x, y, z); T.rotation_euler = (0, 0, don); return T
def bohca(x, y, z, r, c):
    o0 = set(C.objects); m = M(c, .9, Sheen_Weight=.3).gurultu(7, (tuple(np.array(c) * .7), tuple(np.array(c) * 1.15)), .006).gurultu(160, kab=.0015); nu, nv = 60, 90; a = np.linspace(-np.pi / 2, np.pi / 2, nu); V = []
    for A in a:
        for t in np.arange(nv) / nv * 2 * np.pi:
            y_ = math.sin(A); bz = max(0, y_) ** 1.5; q = 1 + .10 * bz * math.sin(9 * t + 2 * fbm(math.cos(t), math.sin(t), 3.)) + .10 * fbm(math.cos(t) * 1.4, math.sin(t) * 1.4, y_ * 1.6); R_ = math.cos(A) ** (.75 if y_ < 0 else 1.15) * q; V.append((r * R_ * math.cos(t), r * R_ * math.sin(t), r * (.78 + .80 * y_ + (.25 * bz))))
    mesh('bohca', V, [(j * nv + k, j * nv + (k + 1) % nv, (j + 1) * nv + (k + 1) % nv, (j + 1) * nv + k) for j in range(nu - 1) for k in range(nv)], m)
    for s in (-1, 1): boru([(0, 0, r * 1.75), (s * r * .22, .0, r * 2.02), (s * r * .52, .01, r * 2.0), (s * r * .68, .0, r * 1.80)], [r * .11, r * .13, r * .16, r * .03], m, n=40, k=16, basik=.45, kir=.25)
    boru([(-r * .13, 0, r * 1.78), (0, -r * .13, r * 1.84), (r * .13, 0, r * 1.78)], [r * .09] * 3, m, n=20, k=12); T = bpy.data.objects.new('bohca', None); C.objects.link(T)
    for o in [o for o in C.objects if o not in o0 and o is not T]: o.parent = T
    T.location = (x, y, z); return T
def yuruyus(f=1., kolL=None, kolR=None):
    P = {'upperleg01.L': ('yon', MH(-.03, .36 * f, -.93)), 'lowerleg01.L': ('yon', MH(-.02, -.02, -1)), 'upperleg01.R': ('yon', MH(.03, -.24 * f, -.97)), 'lowerleg01.R': ('yon', MH(.02, -.62 * f, -.80)), 'foot.R': ('don', (1, 0, 0), 28 * f), 'upperarm01.L': ('yon', MH(-.16, -.22 * f, -.96)), 'lowerarm01.L': ('yon', MH(-.10, .10, -.99)), 'upperarm01.R': ('yon', MH(.16, .24 * f, -.96)), 'lowerarm01.R': ('yon', MH(.08, .46 * f, -.88))}
    [P.update(kapat(y, [[28, 34, 20]] * 4, ((8, 0), (10, 0), (10, 0)))) for y in 'LR']; return P
def durus(yan=None, egim=0):
    P = {'upperarm01.L': ('yon', MH(-.13, .02, -.98)), 'lowerarm01.L': ('yon', MH(-.05, .16, -.98)), 'upperarm01.R': ('yon', MH(.13, .02, -.98)), 'lowerarm01.R': ('yon', MH(.05, .16, -.98)), 'neck01': ('don', (0, 1, 0), egim)}; [P.update(kapat(y, [[70, 80, 45]] * 4 if y == yan else [[28, 34, 20]] * 4, ((8, 0), (10, 0), (10, 0)))) for y in 'LR']; return P
def tasiyan(renk, yer, yan, esya, don=0., P=None, **k):
    e, J, X = kisi(renk, P or durus(yan), yer=yer, don=don, **k); w, b3, u, n, s_ = tutus(J, yan); q = b3 + u * .045; T = bavul(0, 0, 0, math.pi / 2, *esya[1:]) if esya[0] == 'bavul' else bohca(0, 0, 0, *esya[1:]); H = (T_ := (esya[2][2] if len(esya) > 2 else .38) + .035) if esya[0] == 'bavul' else esya[1] * 1.95; T.location = (q[0] + (.12 if yan == 'R' else -.12) * (esya[0] != 'bavul'), q[1], q[2] - H); T.parent = e; return e, J
ortak.SIS = SISK; sc.cycles.use_light_tree = True
if NE in ('ekran', 'kanca'):
    duvar(); kapi(0); avlu(); gok(.80); e, J, X, A, (w, b3, u, n, s_) = kaldiran(altin(), .215); c = np.array(b3); print('EL', c, 'n', n); D = np.array([-.10, -4.75, 0]) - [c[0], c[1], 0]; e.location = tuple(D); H = c + D
    isik('AREA', tuple(H + [1.6, -.7, 1.5]), tuple(H + [0, 0, .12]), 60, (1, .80, .52), .4); isik('AREA', tuple(H + [-.55, -2.6, 1.0]), tuple(H + [0, 0, .14]), 34, (1, .90, .74), .9)
    if NE == 'ekran': kamera(tuple(H + [.02, -1.0, .10]), tuple(H + [0, 0, .125]), 78, 0, f=4)
    else:
        cekimci('kahve', 'R', (-.085, -5.70), .10); cekimci('krem', 'R', (.40, -4.45), .10); cekimci('yesil', 'L', (-.66, -4.30), .12)
        for r, y, x, yn in (('lacivert', -3.35, -1.10, 'R'), ('krem', -2.9, .42, 'R'), ('kahve', -3.1, 1.10, 'R'), ('gri', -2.5, -.62, 'L')): cekimci(r, yn, (x, y), .10)
        kamera((.02, -5.78, 2.07), (0, 0, 2.07 + .42), 27, -.27, f=5.6, odak=1.05)
elif NE == 'acik':
    duvar(); kapi(1); avlu(); gok(.80); koy()
    e, J, X = kisi('mavi', yuruyus(1.), yer=(-.10, 1.15)); tasiyan('krem', (1.36, -1.45), 'R', ('bavul', (.17, .075, .032), (.50, .18, .36)), .16); tasiyan('gri', (-1.34, -1.55), 'L', ('bohca', .19, (.46, .16, .10)), -.12, yasli=True, kilo=.3); tasiyan('yesil', (-.92, -.75), 'L', ('bavul', (.10, .13, .10), (.44, .17, .33)), -.30, yuruyus(.7)); tasiyan('kahve', (.80, .05), 'R', ('bohca', .17, (.62, .50, .32)), .22, yuruyus(.85)); K2 = anahtar(YANLIS, soyuk(.5)); tuttur(K2, (.5, -.86, 0), (0, 0, -1), (.86, .5, 0), (.30, .02, .068), .215)
    isik('AREA', (0, 2.2, 3.4), (0, -1.5, .4), 60, (1, .86, .66), 2.4)
    kamera((0, -4.55, 1.60), (0, 0, 1.60 + .05), 29, -.08, f=8, odak=6.2)
elif NE == 'esik':
    duvar(); kapi(1); avlu(); gok(.80); koy(); A = anahtar(YANLIS, soyuk(.50)); an = 2.02; tuttur(A, (math.cos(an), math.sin(an), 0), (0, 0, -1), (-math.sin(an) * -1, math.cos(an) * -1, 0), (-.055, .115, .055 + .0145), .215)
    T = telefon(None, None, None, None, None); a2 = -.20; tuttur(T, (math.cos(a2), math.sin(a2), 0), (0, 0, -1), (-math.sin(a2), math.cos(a2), 0), (.118, .115, .055 + .0052), 1.35)
    isik('AREA', (1.4, 1.5, 1.0), (0, .1, .05), 34, (1, .82, .56), .35); isik('AREA', (-.5, -.5, 1.2), (.05, .1, .05), 5, (.8, .88, 1), .6); kamera((.035, -.47, .47), (.035, .125, .05), 60, -.13, f=8, odak=.72)
ciz(OUT)
