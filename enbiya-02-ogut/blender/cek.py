"""Çekimler. Kullanım: python cek.py SAHNE CIKTI_KLASORU [ilk son adım]   (SPP, GEN=720)
Sahneler: kanca ogut oyun dalgin sonuc kopru fisilti. Kareler NNNN.png, izler (baş konumları) iz.json."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import time; t0_ = time.time()
import el; from el import *
from scipy.interpolate import PchipInterpolator
from bpy_extras.object_utils import world_to_camera_view as wcv
import plan_maze as pm
S = json.load(open(os.path.join(H, '../src/score.json'))); SAH, CIK = sys.argv[1], sys.argv[2]; os.makedirs(CIK, exist_ok=True)
if os.path.exists(CIK.rstrip('/') + '.bekle'): print(SAH, 'bekletiliyor'); sys.exit()   # onay bekleyen sahne
A_ = {b: a for a, b in S['anim']}; SN = S['scenes']; HK, OG, OY, YV, SON = (S['anim'][i][0] for i in (1, 2, 3, 5, 6))
ARA = dict(kanca=(0, HK), ogut=(HK, OG), oyun=(OG, OY), dalgin=(OY, YV), sonuc=(YV, SON), kopru=tuple(SN['kopru']), fisilti=tuple(SN['fisilti'])); a_, b_ = ARA[SAH]; N0, N1 = round(a_ * 30), round(b_ * 30); NK = N1 - N0
op = pm.gen(53); HU_ = [c for c, _ in pm.rh_walk(op, G['exitC']) if c]; GIR = (G['entC'], G['rows'] - 1); CIKC = (G['exitC'], 0); COZ = pm.bfs(op, GIR, CIKC)
def yol(hucre, o, bas=None, son=None): return Yol([m2(*p) for p in pm.polyline(hucre, o / K, bas, son)])
gx = pm.ctr(GIR)[0]; dis = lambda o, uz: (gx + o / K, G['y0'] + G['rows'] * G['pitch'] + uz / K)
def anahtar(D, t):
    """{sn: (konum, hedef, odak uzunluğu)} -> yumuşak kamera"""
    k = sorted(D); V = np.array([[*D[q][0], *D[q][1], D[q][2]] for q in k], float); v = PchipInterpolator(k, V, axis=0)(min(max(t, k[0]), k[-1])); return v[:3], v[3:6], v[6]
def yum(t, a, b): x = min(max((t - a) / (b - a), 0), 1); return x * x * (3 - 2 * x)
KAM = None
def kam(p, h, f, st=8., odak=None):
    global KAM
    if KAM is None: KAM = kamera(p, h, f, f=st)
    KAM.location = p; KAM.rotation_euler = (Vector(h) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); KAM.data.lens = f; KAM.data.dof.aperture_fstop = st; KAM.data.dof.focus_distance = odak or (Vector(h) - Vector(p)).length
KOT, SIY, HAKI, GRI, KAH = (.045, .07, .13), (.03, .03, .035), (.24, .19, .115), (.13, .135, .14), (.11, .065, .035); TEN = [(.50, .32, .22), (.44, .27, .18), (.56, .37, .26)]; SAC = [(.022, .015, .011), (.06, .035, .02), (.11, .07, .04), (.20, .19, .18)]
#        gömlek, pantolon, saç, ten, tip, boy
KIM = {'W1': ((.075, .16, .30), HAKI, 0, 0, 0, 1.0), 'W2': ((.62, .43, .13), KOT, 1, 2, 1, .97), 'W3': ((.26, .085, .065), GRI, 3, 1, 1, 1.02), 'D': ((.045, .23, .21), KOT, 0, 0, 0, 1.0), 'L0': ((.60, .57, .50), KOT, 1, 0, 0, 1.03), 'L1': ((.55, .17, .06), SIY, 0, 1, 1, 1.0), 'L2': ((.10, .13, .26), HAKI, 2, 2, 0, .98), 'L3': ((.30, .33, .15), SIY, 0, 0, 1, 1.01), 'L4': ((.40, .16, .24), KOT, 1, 2, 0, .96), 'L5': ((.13, .13, .15), HAKI, 0, 1, 0, 1.02)}
KS = {}
def kisi(ad):
    if ad not in KS: g, p, s, t, tip, b = KIM[ad]; KS[ad] = Kisi(g, p, SAC[s], TEN[t], tip, b)
    return KS[ad]
IZ = {}
def iz(f):
    bpy.context.view_layer.update(); d = {}
    for a, k in KS.items():
        if k.o.hide_render: continue
        q = wcv(sc, KAM, k.o.matrix_world @ Vector((0, 0, 1.86))); d[a] = [round(q.x * 1080, 1), round((1 - q.y) * 1920, 1), round(q.z, 2)]
    IZ[f] = d
rg = np.random.default_rng(77)
kay = {a: rg.uniform(0, 1.4) for a in KIM}
# ------------------------------------------------------------ sahneler
if SAH == 'kanca':
    kur([(0, YG, 5.5)]); Y = yol(HU_, .12, dis(.05, 6.3)); HIZ = 4.4; kisi('W1').renk(gomlek=(.55, .13, .055), pant=KOT)
    D = {0: ((-.62, YG - 8.3, .85), (.10, YG - .6, 1.35), 27), 1.1: ((-.55, YG - 4.9, 1.3), (.08, YG + 2.2, 1.25), 27), 2.0: ((-.8, YG - 4.4, 6.2), (.2, YG + 3.6, .5), 27), 3.4: ((-.9, YG - 7.0, 16.5), (.4, YG + 8.0, 0), 28), HK: ((-.6, YG - 9.4, 23), (.1, -3.2, 0), 29.5), HK + .1: ((-.6, YG - 9.5, 23.2), (.1, -3.2, 0), 29.5)}
    def kare(t): u = .7 + HIZ * t; x, y, a = Y.at(u); kisi('W1').poz(x, y, a, u, 'kos'); p, h, f = anahtar(D, t); kam(p, h, f, 5.6, max(3.2, (Vector((x, y, 1)) - Vector(p)).length))
elif SAH in ('ogut', 'dalgin'):
    D_ = SAH == 'dalgin'; bx, by = (0, YG) if not D_ else None or m2(*pm.ctr((G['cols'] - 3, 5))); kur([(bx, by + 2, 6.)]); ko = Kol((.30, .36, .42) if not D_ else (.05, .25, .23)); YUZ = bx + HU / 2 - T / 2
    if D_:   # kırmızı balon: ipi düz, damla biçimli
        bm = pusla(M((.62, .012, .015), .16, Specular_IOR_Level=.6, Coat_Weight=.6, Coat_Roughness=.06, Subsurface_Weight=.15, Subsurface_Radius=(.3, .02, .02))); n, k_ = 40, 48; V = []
        for i in range(n + 1): q = math.pi * i / n; sv = (1 - math.cos(q)) / 2; r = .165 * math.sin(q) * (1 - .30 * sv ** 2); z = .19 * math.cos(q) - .035 * sv ** 4; V += [(r * math.cos(w), r * math.sin(w), z) for w in np.linspace(0, 2 * math.pi, k_, endpoint=False)]
        bal = mesh('balon', V, [(i * k_ + j, (i + 1) * k_ + j, (i + 1) * k_ + (j + 1) % k_, i * k_ + (j + 1) % k_) for i in range(n) for j in range(k_)], bm); dg = mesh('dugum', [(.012 * math.cos(w), .012 * math.sin(w), -.226) for w in np.linspace(0, 6.28, 9)[:-1]] + [(0, 0, -.205)], [(i, (i + 1) % 8, 8) for i in range(8)], bm); dg.parent = bal; ip_ = kutu((-.0012, -.0012, -1.15), (.0012, .0012, -.21), pusla(M((.85, .82, .75), .6))); ip_.parent = bal; bal.scale = (1.2,) * 3
    HZ = .40 if not D_ else .42; TEM = 1.35; KALK = 2.08
    def kare(t):
        y0 = by - (1.05 if not D_ else .9) + HZ * t * (1 if not D_ else 1 - .35 * yum(t, 1.6, 2.6)); x0 = YUZ - .47; sal = math.sin(t * 2 * math.pi * .85); ey = np.array([x0, y0, 0]); bas = np.array([x0 - .10 + .006 * sal, y0 - .10, 1.60 + .008 * math.cos(t * 4 * math.pi * .85)])
        if not D_: k = yum(t, .55, TEM); geri = 0
        else: k = 1; geri = yum(t, KALK, KALK + .75)
        he = np.array([YUZ - .055, y0 + .47, 1.36 + .004 * sal]); ba = np.array([x0 + .16, y0 + .26, .98]); el_ = np.array([YUZ - .31, y0 + .46, 1.37 + .03 * yum(t, 2.6, 4)]); B = ba + (he - ba) * k + np.array([-.05, .02, .03]) * math.sin(math.pi * k); B = B + (el_ - B) * geri
        av = birim(np.array([1, .05, 0]) * (k * (1 - geri)) + np.array([.75, .35, -.55]) * (1 - k) + np.array([.30, .55, -.75]) * geri); pr = birim(np.array([.10, .80, .60]) * (k * (1 - geri)) + np.array([.3, .9, .15]) * (1 - k) + np.array([-.22, .90, .36]) * geri)
        ko.guncelle(ey, B, avuc=av, parmak=pr, kivrim=6 + 14 * (1 - k) + 16 * geri + 2.5 * math.sin(t * 3.1), ac=.5 + .5 * k * (1 - .6 * geri)); hd = B + pr * .09
        if not D_: b = bas + np.array([float(os.environ.get('KX', .09)), float(os.environ.get('KY', .13)), float(os.environ.get('KZ', .0))]); h = np.array([hd[0] - .08, hd[1] + .13, 1.36]); kam(b, h, 32, 2.6, float(np.linalg.norm(hd - b)))
        else:
            z = yum(t, 0, 4.0); BA = np.array([bx - .16 + .06 * math.sin(t * .8), by + 1.62 + .16 * t, 1.02 + .27 * t]); bal.location = BA; bal.rotation_euler = (.05 * math.sin(t * 1.3), .06 * math.sin(t * 1.1 + 1), 0); b = bas + np.array([float(os.environ.get('KX', .09)), float(os.environ.get('KY', .13)), float(os.environ.get('KZ', .0))]); h0 = np.array([hd[0] - .08, hd[1] + .13, 1.36]); w = yum(t, 1.5, 3.0); u0, u1 = birim(h0 - b), birim(np.array([.13, 1, -.10])); h = b + birim(u0 * (1 - w) + u1 * w); d1, d2 = np.linalg.norm(hd - b), np.linalg.norm(BA - b); kam(b, h, 30, 2.2, float(1 / ((1 - w) / d1 + w / d2)))
elif SAH == 'oyun':
    kur([], [(0, YG - 7, 12.)]); SIRA = ['L0', 'L1', 'W1', 'L2', 'W2', 'L3', 'D', 'L4', 'W3', 'L5']; ol = [c for c in op if len(op[c]) == 1 and c not in COZ and c != GIR]; ol.sort(key=lambda c: len(pm.bfs(op, GIR, c))); YL = {}
    for i, a in enumerate(SIRA):
        el_var = a[0] in 'WD'; o = .40 if el_var else (-.34, .02, -.18, .22, -.3, .1)[int(a[1])]; hc = HU_ if el_var else pm.bfs(op, GIR, ol[(int(a[1]) * 2 + 1) % len(ol)]); YL[a] = (yol(hc, o, dis(o, 17)), 17 + 1.0 - i * 1.25 + rg.uniform(-.15, .15), 1.80, el_var)
    D = {0: ((-2.4, YG - 8.6, 4.6), (.1, YG - .3, .9), 27), 2.2: ((-1.9, YG - 7.0, 6.6), (.1, YG + 1.0, .6), 27), 4.6: ((-.7, YG - 4.0, 7.6), (.2, YG + 2.6, .2), 28), 7.4: ((.5, YG - 2.6, 8.3), (.8, YG + 3.4, 0), 28), 7.8: ((.6, YG - 2.4, 8.5), (.85, YG + 3.6, 0), 28)}
    def kare(t):
        for a, (Y, s0, v, e) in YL.items(): u = s0 + v * t; x, y, q = Y.at(u); kisi(a).poz(x, y, q, u + kay[a], 'yuru', yum(u, 16.7, 17.5) if e else 0)
        p, h, f = anahtar(D, t); kam(p, h, f, 11)
elif SAH in ('sonuc', 'kopru'):
    if SAH == 'kopru': PUS.update(en=.35)
    kur([(m2(MZ['exit'][0], 0)[0], YC - .5, 4.)] if SAH == 'sonuc' else [], [(m2(MZ['exit'][0], 0)[0], YC + 5, 11.)] if SAH == 'sonuc' else []); ex = m2(MZ['exit'][0], 0)[0]; KAL = {}   # içeride kalanlar: çıkmazlar arasında dolanır
    ol = [c for c in op if len(op[c]) == 1 and c not in COZ[-5:] and c != GIR]; rr = np.random.default_rng(12); rr.shuffle(ol); ol = [tuple(int(q) for q in c) for c in ol]
    for i, a in enumerate(['D', 'L0', 'L1', 'L2', 'L3', 'L4', 'L5']): h = pm.bfs(op, ol[i], ol[(i * 3 + 8) % len(ol)]); KAL[a] = (yol(h + h[-2::-1], (-.15, .2, -.25, .1, .25, -.1, .15)[i]), rr.uniform(1, 9), rr.uniform(1.0, 1.5))
    def kalan(t):
        for a, (Y, s0, v) in KAL.items(): u = (s0 + v * t) % (Y.L - .5); x, y, q = Y.at(u); kisi(a).poz(x, y, q, u + kay[a])
    DUR_ = {'W1': (ex - 1.25, YC + 5.3), 'W2': (ex + .05, YC + 5.55), 'W3': (ex + 1.3, YC + 5.25)}
    if SAH == 'sonuc':
        D = {0: ((3.4, YC - 19, 17.5), (.6, YC - 5.0, 0), 28), 1.6: ((1.9, YC - 12.5, 11.5), (.2, YC + .8, .3), 28), 3.0: ((.35, YC - 1.6, 3.9), (ex, YC + 5.0, 1.0), 28), 4.4: ((.12, YC - .5, 3.1), (ex, YC + 5.4, 1.05), 28)}
        YW = {a: Yol([(ex + .3, YC - 6), (ex + .3, YC + 2.2), DUR_[a]], r=1.2) for a in DUR_}; S0 = {'W1': 7.0, 'W2': 5.5, 'W3': 4.0}
        def kare(t):
            kalan(t)
            for a, Y in YW.items():
                v = 2.05; u = S0[a] + v * t; k = Y.L - u
                if k < .5: u = Y.L - .5 * math.exp(-(.5 - k) / .5) if k < .5 else u
                x, y, q = Y.at(u); dr = Y.L - u < .06; q = q + (math.pi / 2 - q) * yum(u, Y.L - 1, Y.L); kisi(a).poz(x, y, q, u + kay[a], 'dur' if dr else 'yuru', 1 - yum(u, 5.4, 6.4)); kisi(a).o.location.z = TASZ * yum(y, YC + 2.45, YC + 2.7) + .004
            p, h, f = anahtar(D, t); kam(p, h, f, 9)
    else:
        lm = M((1, .5, .08), .5); lm.isi((1., .40, .025), 2.6); Y = yol(HU_, .40, dis(.40, 9), pm.ctr(CIKC) and (pm.ctr(CIKC)[0] + .4 / K, G['y0'] - 2.9 / K)); u_ = np.arange(0, Y.L, .12); P = np.array([Y.at(q)[:2] for q in u_]); d = np.gradient(P, axis=0); d = birim(d); s = np.column_stack([-d[:, 1], d[:, 0]]) * .055; V = np.vstack([np.column_stack([P + s, np.full(len(P), .16)]), np.column_stack([P - s, np.full(len(P), .16)])]); n = len(P); cz = mesh('altin', V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], lm, smooth=False); VT = V.copy()
        D = {0: ((-.4, YG - 10.5, 13), (.3, YG + 1.6, 0), 27), 1.4: ((-.3, YG - 6.0, 19), (.2, YG + 8.5, 0), 27.5), 2.9: ((0, -10.0, 28.5), (0, 1.0, 0), 28.5), 4: ((0, -8.4, 30.5), (0, 2.2, 0), 29.5)}
        for a, (x, y) in DUR_.items(): kisi(a).poz(x, y, math.pi / 2, 0, 'dur'); kisi(a).o.location.z = TASZ
        def kare(t):
            kalan(t + 9); g = Y.L * (.06 + .94 * (.35 * yum(t, .1, 3.45) + .65 * min(max((t - .1) / 3.35, 0), 1))); i = int(min(n - 1, g / .12)); W_ = VT.copy(); W_[i:n] = W_[i]; W_[n + i:] = W_[n + i]; cz.data.vertices.foreach_set('co', W_.astype(np.float32).ravel()); cz.data.update(); p, h, f = anahtar(D, t); kam(p, h, f, 16)
elif SAH == 'fisilti':
    c = m2(*pm.ctr((G['entC'] + 0, 7))); kur([], aksam=True); GR = {'L1': (-.58, .22, 38), 'L3': (.60, .20, 142), 'L2': (-.30, -.48, 74), 'L4': (.32, -.44, 108)}
    D = {0: ((c[0] - .7, c[1] - 3.9, 5.0), (c[0], c[1] + .55, 1.15), 34), 2.1: ((c[0] - .45, c[1] - 3.3, 4.5), (c[0], c[1] + .5, 1.2), 34)}
    def kare(t):
        for a, (x, y, q) in GR.items(): kisi(a).poz(c[0] + x * .8, c[1] + y * .8, math.radians(q + 2 * math.sin(t * 2 + x * 9)), 0, 'dur')
        p, h, f = anahtar(D, t); kam(p, h, f, 4)
ayar(100, int(os.environ.get('SPP', 8))); GEN = int(os.environ.get('GEN', 648)); sc.render.resolution_x, sc.render.resolution_y = GEN, round(GEN * 16 / 9)
q = [int(x) for x in sys.argv[3:6]]; ilk, son, adim = (q + [0, NK + (9 if SAH in ('kanca', 'ogut', 'oyun', 'dalgin') else 0), 1][len(q):])[:3]; print(f'{SAH}: {NK} kare; kurulum {time.time() - t0_:.0f} sn', flush=True)
for f in range(ilk, min(son, NK + 9), adim):
    y = os.path.join(CIK, f'{f:04d}.png'); kare(f / 30); iz(f)
    if os.environ.get('IZ') or (os.path.exists(y) and os.path.getsize(y)): continue
    t = time.time(); ciz(y); print(SAH, f, f'{time.time() - t:.1f} sn', flush=True)
json.dump(IZ, open(os.path.join(CIK, 'iz.json' if os.environ.get('IZ') else f'iz-{ilk}.json'), 'w'))
