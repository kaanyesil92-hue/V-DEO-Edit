"""Örnek kareler. python sahne.py ekran|kanca|acik|esik CIKTI.png  (ekran önce çizilir: telefon ekranlarındaki görüntü)"""
from kapi import *
NE, OUT = sys.argv[1:3]; DK = os.path.join(K_, 'doku/'); EK = os.environ.get('EKRAN', os.path.join(K_, 'doku/ekran_parlak.png'))
def giy(ad): return doku('../../../enbiya-18-anahtar/blender/doku/' + ad + '.jpg', 'surucu_n.jpg' if RENK[ad] == '03' else 'amca_n.jpg', .9)
RENK = dict(mavi='03', kahve='03', yesil='03', krem='03', antrasit='03', gri='05', lacivert='05')
def kisi(renk, poz, yasli=False, kilo=0., yer=(0, 0), don=0.):
    e, J, X = insan('old' if yasli else 'young', f'outfit_male_casualsuit{RENK[renk]}.pack', 'hair_short04.pack' if yasli else 'hair_short02.pack', poz, kilo=kilo, giysi_m=giy(renk), ten='ten_yasli.jpg' if yasli else 'ten_genc.jpg', sac_m='sac_kir.png' if yasli else 'sac_koyu.png'); e.location = (*yer, 0); e.rotation_euler = (0, 0, don); bpy.context.view_layer.update(); return e, J, X
def telefon(par, b3, u, n, s_, kay=(0, 0), don=.45, W=.078, H=.164):
    u, n, s_ = (np.array((0, 0, 1.)), np.array((0, -1., 0)), np.array((1., 0, 0))) if b3 is None else (u, n, s_); """ekranı n yönüne bakan telefon; don: parmaklara göre eğim"""
    ez = nrm(u * math.cos(don) + s_ * math.sin(don)); ey = -n; ex = np.cross(ey, ez); o0 = set(C.objects); kas = M((.020, .021, .024), .30, .6, Coat_Weight=.5)
    g = kutu((-W / 2, -.0045, -H / 2), (W / 2, .0045, H / 2), kas, .0040, 4)
    q = .0035; e = M((0, 0, 0), .4, Specular_IOR_Level=.12); e.resim(EK, emis=float(os.environ.get('EM', 1.5))); [e.L.remove(l) for l in list(e.b.inputs['Base Color'].links)]; e.b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    k = (H - 2 * q) / (W - 2 * q); w_ = .5; h_ = w_ * k * 1080 / 1920; cx, cy = .5 + kay[0], .5 + kay[1]; h_ = min(h_, 1.); ek = mesh('ekran', [(-W / 2 + q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, H / 2 - q), (-W / 2 + q, -.0048, H / 2 - q)], [(0, 1, 2, 3)], e, uv=[(cx - w_ / 2, cy - h_ / 2), (cx + w_ / 2, cy - h_ / 2), (cx + w_ / 2, cy + h_ / 2), (cx - w_ / 2, cy + h_ / 2)], smooth=False)
    T = bpy.data.objects.new('tel', None); C.objects.link(T); g.parent = T; ek.parent = T
    if b3 is not None: tuttur(T, ex, ey, ez, b3 + n * .046 + u * .034 + s_ * .006, 1.); T.parent = par
    return T
IB = [float(q) for q in os.environ.get('IB', '-8,4,4,14').split(',')]
EGIK = .74   # önkol içe eğik gelir, telefon dik durur: parmaklar arkadan çapraz geçip kenarı kavrar
def cekim(yan, yuk=.0, ac=.0):
    s = 1 if yan == 'R' else -1; P = {f'upperarm01.{yan}': [('yon', MH(s * (.42 + ac), .82, .22 + yuk))], f'lowerarm01.{yan}': [('yon', MH(-s * .60, .28, .74))]}
    P = avuc(P, yan, (0, -1, .06)); P.update(kapat(yan, [[IB[0], IB[1], IB[2]], [12, 38, 58], [16, 42, 58], [22, 46, 58]], ((4, 14), (10, 0), (24, 0)))); P[f'finger2-1.{yan}'].append(('yn', IB[3] * s)); o = 'L' if yan == 'R' else 'R'; P[f'upperarm01.{o}'] = ('yon', MH(-s * .14, .05, -.98)); P['neck01'] = ('don', (1, 0, 0), -4); return P
def cekimci(renk, yan, yer, yuk=0., kay=(0, 0), don=0., **k): e, J, X = kisi(renk, cekim(yan, yuk), yer=yer, don=don, **k); w, b3, u, n, s_ = tutus(J, yan); T = telefon(e, b3 + n * (.030 - .046) - u * .024 + s_ * .026, u, n, s_, kay, don=EGIK); return e, T, (b3, u, n, s_, J)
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
AN = 2.02   # yerdeki anahtarın yönü: kapı ve eşik karelerinde aynı
ortak.SIS = SISK; sc.cycles.use_light_tree = True
if NE == 'tel':
    for i, (r, yn) in enumerate((('mavi', 'R'), ('yesil', 'L'))): e, T, (b3, u, n, s_, J) = cekimci(r, yn, (0, 0)); e.location = tuple(np.array([-.13 + .28 * i, 0, 1.5]) - b3)
    kamera((0, -1.2, 1.5), (0, 0, 1.5), 62, 0, f=16); dunya((.6, .65, .75), .7); isik('AREA', (2, -2, 3.5), (0, 0, 1.5), 90, (1, .9, .75), 1)
elif NE in ('ekran', 'kanca'):
    duvar(); kapi(0); avlu(); gok(.80); e, J, X, A, (w, b3, u, n, s_) = kaldiran(altin(), .215); c = np.array(b3); print('EL', c, 'n', n); D = np.array([-.10, -4.75, 0]) - [c[0], c[1], 0]; e.location = tuple(D); H = c + D
    isik('AREA', tuple(H + [1.6, -.7, 1.5]), tuple(H + [0, 0, .12]), 46, (1, .84, .60), .4); isik('AREA', tuple(H + [-.55, -2.6, 1.0]), tuple(H + [0, 0, .14]), 20, (1, .92, .80), .7)
    if NE == 'ekran': kamera(tuple(H + [.02, -1.0, .10]), tuple(H + [0, 0, .125]), 78, 0, f=4)
    else:
        cekimci('antrasit', 'R', (.075, -5.66), .26); cekimci('krem', 'R', (.40, -4.45), .10); cekimci('yesil', 'L', (-.66, -4.30), .12)
        for r, y, x, yn in (('lacivert', -3.35, -1.10, 'R'), ('krem', -2.9, .42, 'R'), ('kahve', -3.1, 1.10, 'R'), ('gri', -2.5, -.62, 'L')): cekimci(r, yn, (x, y), .10)
        kamera((.02, -5.78, 2.07), (0, 0, 2.07 + .42), 27, -.27, f=16, odak=.95)
elif NE == 'acik':
    duvar(); kapi(1); avlu(); gok(.80); koy()
    e, J, X = kisi('mavi', yuruyus(1.), yer=(-.10, 1.75)); tasiyan('krem', (1.16, -1.05), 'R', ('bavul', (.17, .075, .032), (.50, .18, .36)), .24, yuruyus(.8)); tasiyan('gri', (-1.12, -1.35), 'L', ('bohca', .19, (.46, .16, .10)), -.24, yuruyus(-.7), yasli=True, kilo=.3)
    tasiyan('yesil', (-.80, -.10), 'L', ('bavul', (.10, .13, .10), (.44, .17, .33)), -.16, yuruyus(.8)); tasiyan('kahve', (.80, .05), 'R', ('bohca', .17, (.62, .50, .32)), .16, yuruyus(-.85)); K2 = anahtar(YANLIS, soyuk(.5)); tuttur(K2, (math.cos(AN), math.sin(AN), 0), (0, 0, -1), (math.sin(AN), -math.cos(AN), 0), (-.055, .115, .0695), .215)
    isik('AREA', (0, 2.2, 3.4), (0, -1.5, .4), 60, (1, .86, .66), 2.4)
    kamera((0, -4.45, 2.12), (0, 0, 2.12 - .10), 29, -.10, f=8, odak=6.2)
elif NE == 'esik':
    duvar(); kapi(1); avlu(); gok(.80); koy(); [bpy.data.objects.remove(o) for o in list(C.objects) if o.name.split('.')[0] == 'k' and o.location.y < 3.2]; A = anahtar(YANLIS, soyuk(.50)); tuttur(A, (math.cos(AN), math.sin(AN), 0), (0, 0, -1), (math.sin(AN), -math.cos(AN), 0), (-.055, .115, .055 + .0145), .215)
    # telefon yerde değil, izleyicinin kendi elinde: soru ona soruluyor
    KM_, HD = np.array([.03, -.50, .62]), np.array([.03, .10, .05]); kamera(tuple(KM_), tuple(HD), 50, -.10, f=9, odak=.62); bak = nrm(HD - KM_); sag = np.array([1., 0, 0]); yuk_ = np.cross(sag, bak)
    e, T, (b3, u, n, s_, J) = cekimci('antrasit', 'R', (0, 0)); E_ = np.array(T.matrix_world.to_3x3()); T0 = np.array(T.matrix_world.translation); egim_ = -.10; ex, ez = sag * math.cos(egim_) + yuk_ * math.sin(egim_), -sag * math.sin(egim_) + yuk_ * math.cos(egim_); H_ = np.column_stack([ex, bak, ez]); Rn = H_ @ E_.T; hed = KM_ + bak * .46 + sag * .070 - yuk_ * .035
    from mathutils import Matrix
    e.matrix_world = Matrix([[*Rn[i], (hed - Rn @ T0)[i]] for i in range(3)] + [[0, 0, 0, 1]])
    bl, dr = np.array(J['wrist.R']), np.array(J['lowerarm01.R']); q_ = dr - bl; el_ = bl + u * .08
    for o in list(e.children_recursive):   # yalnız el ve kol kumaşı kalır; baş, saç ve gövde silinir
        if o.type != 'MESH' or o.name.split('.')[0] in ('kutu', 'ekran'): continue
        if not (o.name.startswith('ten') or o.name.startswith('outfit')): bpy.data.objects.remove(o); continue
        kal = (lambda p: np.linalg.norm(p - el_) < .135) if o.name.startswith('ten') else (lambda p: (lambda t: -.40 < t < 1.6 and np.linalg.norm(p - bl - q_ * t) < .085)((p - bl) @ q_ / (q_ @ q_)))
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not kal(np.array(v.co))], context='VERTS'); bm.to_mesh(o.data); bm.free()
    isik('AREA', (1.4, 1.5, 1.0), (0, .1, .05), 34, (1, .82, .56), .35); isik('AREA', (-.7, -.3, 1.3), (.05, .1, .1), 7, (.85, .9, 1), .6)
ciz(OUT)
