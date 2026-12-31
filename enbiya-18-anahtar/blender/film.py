"""Hareketli sahneler. python film.py SAHNE CIKTI_DIZINI [ADIM [KALAN]] | python film.py SAHNE CIKTI_DIZINI @2.5,3.1 (yalnız o saniyeler)
Kareler genel film karesi numarasıyla yazılır (30 kare/sn); ADIM=2 ise iki karede bir. Zamanlar src/score.json'dan gelir."""
import json, time
from canli import *
import kilit as KL
from sahne_esya import bavul, bohca
S_ = json.load(open(os.path.join(K_, '../src/score.json'))); SC, K = S_['scenes'], S_['K']; NE, OUT = sys.argv[1:3]; EK = os.environ.get('EKRAN', os.path.join(K_, 'doku/ekran_parlak.png')); AN = 2.02
sc.render.use_persistent_data = True; ORT = dict(kanca='avlu', kapi='avlu', meal='avlu', cevap='avlu', gecis='avlu', delil='avlu', soru='avlu', pul='avlu', birak='avlu').get(NE, 'kesit'); OLC = .215
R0 = np.random.default_rng(3)
def cam(o, loc, tgt, lens=None, shift=None, odak=None):
    o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.data.dof.focus_distance = odak or (Vector(tgt) - Vector(loc)).length
    if lens: o.data.lens = lens
    if shift is not None: o.data.shift_y = shift
ara = lambda a, b, t: tuple(np.array(a, float) * (1 - t) + np.array(b, float) * t)
class Pul:
    """altın pullar: tek örgü, her pul kendi yeri ve dönüşüyle"""
    def __init__(s, n, boy, sd=5):
        r = s.r = np.random.default_rng(sd); s.n = n; b = boy * r.uniform(.45, 1.25, (n, 1, 1)); a = np.sort(r.uniform(0, 2 * np.pi, (n, 5)), 1); s.k = np.stack([np.cos(a), np.sin(a) * .75, r.uniform(-.12, .12, (n, 5))], -1) * b; s.ax = nrm(r.normal(0, 1, (n, 3))); s.a0 = r.uniform(0, 7, n)
        s.o = mesh('pul', np.zeros((n * 5, 3)), np.arange(n * 5).reshape(n, 5), M((1., .58, .13), .26, .75, Coat_Weight=.6).isi((1., .52, .10), .22), smooth=False)
    def yaz(s, p, aci, yat):   # yat 1: yerde düz yatar
        a = aci[:, None]; ax = s.ax; k = s.k; c, n_ = np.cos(a)[..., None], np.sin(a)[..., None]; ax_ = ax[:, None, :]; d = k * c + np.cross(np.broadcast_to(ax_, k.shape), k) * n_ + ax_ * (k * ax_).sum(-1, keepdims=True) * (1 - c)
        ca, sa = np.cos(s.a0)[:, None], np.sin(s.a0)[:, None]; y = np.stack([k[..., 0] * ca - k[..., 1] * sa, k[..., 0] * sa + k[..., 1] * ca, np.abs(k[..., 2])], -1); w = np.asarray(yat, float).reshape(-1, 1, 1) * np.ones((s.n, 1, 1)); v = p[:, None, :] + d * (1 - w) + y * w; s.o.data.vertices.foreach_set('co', v.astype(np.float32).ravel()); s.o.data.update()
def tel_kur(W=.078, H=.164):
    kas = M((.020, .021, .024), .30, .6, Coat_Weight=.5); g = kutu((-W / 2, -.0045, -H / 2), (W / 2, .0045, H / 2), kas, .0040, 4); q = .0035; e = M((0, 0, 0), .4, Specular_IOR_Level=.12); e.resim(EK, emis=1.5); [e.L.remove(l) for l in list(e.b.inputs['Base Color'].links)]; e.b.inputs['Base Color'].default_value = (0, 0, 0, 1); e.b.inputs['Emission Strength'].default_value = 1.5
    h_ = min(.5 * (H - 2 * q) / (W - 2 * q) * 1080 / 1920, 1.); ek = mesh('ekran', [(-W / 2 + q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, -H / 2 + q), (W / 2 - q, -.0048, H / 2 - q), (-W / 2 + q, -.0048, H / 2 - q)], [(0, 1, 2, 3)], e, uv=[(.25, .5 - h_ / 2), (.75, .5 - h_ / 2), (.75, .5 + h_ / 2), (.25, .5 + h_ / 2)], smooth=False)
    T = bpy.data.objects.new('tel', None); C.objects.link(T); g.parent = T; ek.parent = T; return T
def tel_koy(T, k, yan, don=.74):   # telefon, tutan elin içinde
    w, b3, u, n, s_ = k.el(yan); b3 = b3 + n * (.030 - .046) - u * .024 + s_ * .026; ez = nrm(u * math.cos(don) + s_ * math.sin(don)); T.parent = k.e; T.matrix_basis = mat(np.cross(-n, ez), -n, ez, b3 + n * .046 + u * .034 + s_ * .006)
def an_elde(A, k, yan='R', olc=OLC):   # anahtar, tutan elin içinde (el.kaldiran ile aynı tutuş)
    w, b3, u, n, s_ = k.el(yan); ex = nrm(u + s_ * .10); ey = -n; ez = np.cross(ex, ey); A.parent = k.e; A.matrix_basis = mat(ex, ey, ez, b3 + n * .042 + ex * olc * .52 - u * .050 - ez * olc * .06, olc)
def cekim(yan, yuk=0., ac=0.):
    s = 1 if yan == 'R' else -1; o = 'L' if yan == 'R' else 'R'; P = {f'upperarm01.{yan}': [('yon', MH(s * (.42 + ac), .82, .22 + yuk))], f'lowerarm01.{yan}': [('yon', MH(-s * .60, .28, .74))]}; P = avuc(P, yan, (0, -1, .06)); P.update(kapat(yan, [[-8, 4, 4], [12, 38, 58], [16, 42, 58], [22, 46, 58]], ((4, 14), (10, 0), (24, 0)))); P[f'finger2-1.{yan}'].append(('yn', 14 * s)); P[f'upperarm01.{o}'] = [('yon', MH(-s * .14, .05, -.98))]; P['neck01'] = [('don', (1, 0, 0), -4)]; return P
def indir(P, yan):   # aynı tutuş, kol aşağıda: telefon göğüs hizasında
    s = 1 if yan == 'R' else -1; Q = {k: list(v) for k, v in P.items()}; Q[f'upperarm01.{yan}'] = [('yon', MH(s * .22, .30, -.93))]; Q[f'lowerarm01.{yan}'] = [('yon', MH(-s * .30, .72, .62))] + list(P[f'lowerarm01.{yan}'][1:]); return Q
KAL = avuc(dict(KALDIR), 'R', (.10, -1, .05)); KAL.update(kapat('R', *SIKI))
INIK = {k: list(v) for k, v in KAL.items()}; INIK['upperarm01.R'] = [('yon', MH(.20, .34, -.92))]; INIK['lowerarm01.R'] = [('yon', MH(.02, .88, .30))] + list(KAL['lowerarm01.R'][1:])   # anahtar önde, bel hizası
SARK = {k: list(v) for k, v in KAL.items()}; SARK['upperarm01.R'] = [('yon', MH(.16, .03, -.98))]; SARK['lowerarm01.R'] = [('yon', MH(.07, .24, -.96))] + list(KAL['lowerarm01.R'][1:])
SOL = {'upperarm01.L': [('yon', MH(-.13, .02, -.98))], 'lowerarm01.L': [('yon', MH(-.05, .16, -.98))], **kapat('L', GEV, ((8, 0), (10, 0), (10, 0)))}
def yer_h(y): return .055 if -.10 < y < 1.05 else max(0, yer_z(0, y)) if y >= 1.05 else 0.
def zemin_h(x, y): return .055 if y > -.10 else 0.
# ---------------------------------------------------------------- avlu sahneleri
def avlu_kur(AC, koylu, guc=.80):
    ortak.SIS = SISK; sc.cycles.use_light_tree = True; duvar(); KN = kapi(AC); avlu(); gok(guc)
    if koylu: koy()
    return lambda a: [setattr(kn, 'rotation_euler', (0, 0, s * math.radians(88 * a))) for s, kn in zip((-1, 1), KN)]
def yerde(A): tuttur(A, (math.cos(AN), math.sin(AN), 0), (0, 0, -1), (math.sin(AN), -math.cos(AN), 0), (-.055, .115, .0695), OLC)
def kanca():
    avlu_kur(0, 0); b, e = SC['kanca']; m = Kisi('mavi', {**SOL, **KAL}); A = anahtar(YANLIS, altin()); c = m.el()[1]; D = np.array([-.10, -4.75, 0]) - [c[0], c[1], 0]; m.e.location = tuple(D); H = c + D
    isik('AREA', tuple(H + [1.6, -.7, 1.5]), tuple(H + [0, 0, .12]), 46, (1, .84, .60), .4); isik('AREA', tuple(H + [-.55, -2.6, 1.0]), tuple(H + [0, 0, .14]), 20, (1, .92, .80), .7); L = []
    for i, (r, yn, x, y, yk) in enumerate((('antrasit', 'R', .075, -5.66, .26), ('krem', 'R', .40, -4.45, .10), ('yesil', 'L', -.66, -4.30, .12), ('lacivert', 'R', -1.10, -3.35, .10), ('krem', 'R', .42, -2.9, .10), ('kahve', 'R', 1.10, -3.1, .10), ('gri', 'L', -.62, -2.5, .10))): P = cekim(yn, yk); L.append(((kol if i == 0 else Kisi)(r, P, yer=(x, y)), tel_kur(), yn, P, indir(P, yn), (1.05, .55, .30, .75, .95, .45, 1.15)[i], i))
    c_ = kamera((.02, -5.78, 2.07), (0, 0, 2.49), 27, -.27, f=16, odak=.95)
    def kare(T):
        t = T - b; u = .76 + .24 * cik(t, 0, .85); P = karis(INIK, KAL, u); sal = math.sin(t * 2.1) * 1.6; P['upperarm01.R'] = P['upperarm01.R'] + [('don', (0, 0, 1), sal)]; m.poz({**SOL, **P}); an_elde(A, m)
        for k, tl, yn, P1, P0, t0, i in L: w = cik(t, t0, t0 + .85); k.poz(karis(P0, P1, w) if i else P1, None); k.e.location.z = -.80 * (1 - w) if i == 0 else 0; tel_koy(tl, k, yn)
        q = yum(t, 0, e - b); cam(c_, (.02 - .02 * q, -5.90 + .12 * q, 2.07), (0, .0, 2.49), 27, -.27, .95 + .4 * (1 - cik(t, 1.0, 1.9)))
    return kare
def esya(k, yan, tur, *a):
    T = bavul(0, 0, 0, math.pi / 2, *a) if tur == 'bavul' else bohca(0, 0, 0, *a); H = a[1][2] + .035 if tur == 'bavul' else a[0] * 1.95; T.parent = k.e
    def koy_(): q = k.el(yan)[1] + k.el(yan)[2] * .045; T.location = (q[0] + (.12 if yan == 'R' else -.12) * (tur != 'bavul'), q[1], q[2] - H)
    return koy_
def bekler(yan, t, i): a = math.sin(t * 1.1 + i * 1.7); return {'upperarm01.L': [('yon', MH(-.13, .02 + .008 * a, -.98))], 'lowerarm01.L': [('yon', MH(-.05, .16, -.98))], 'upperarm01.R': [('yon', MH(.13, .02 - .008 * a, -.98))], 'lowerarm01.R': [('yon', MH(.05, .16, -.98))], 'neck01': [('don', (0, 1, 0), 2.5 * a), ('don', (1, 0, 0), -3 + a)], **kapat(yan, TUT, ((8, 0), (10, 0), (10, 0))), **kapat('L' if yan == 'R' else 'R', GEV, ((8, 0), (10, 0), (10, 0)))}
KUME = (('krem', 'R', ('bavul', (.17, .075, .032), (.50, .18, .36)), 0), ('gri', 'L', ('bohca', .19, (.46, .16, .10)), 1), ('yesil', 'L', ('bavul', (.10, .13, .10), (.44, .17, .33)), 0), ('kahve', 'R', ('bohca', .17, (.62, .50, .32)), 0))
def kapiya():
    avlu_kur(0, 0); b, e = SC['kapi']; m = Kisi('mavi', yurur(0)); y = Yol(m, .92); A = anahtar(YANLIS, altin()); L = []
    for i, ((r, yn, es, ys), (x, yy, d)) in enumerate(zip(KUME, ((1.05, -3.5, .10), (-1.12, -3.75, -.12), (-1.18, -2.45, -.10), (1.22, -2.30, .12)))): k = Kisi(r, bekler(yn, 0, i), yasli=bool(ys), kilo=.3 * ys, yer=(x, yy), don=d); L.append((k, yn, esya(k, yn, *es), i))
    isik('AREA', (1.6, -5.2, 3.4), (0, -2, 1.5), 60, (1, .86, .64), 1.); c_ = kamera((0, -7, 1.9), (0, 0, 1.9), 30, -.12, f=8); tK = K['kapi'][7] - .10; HZ = .98; f1 = .12; tD = tK + .35   # 'Bu açar' derken durur ve anahtarı kaldırır
    fb = round(((tD - b) * HZ + f1) * 2) / 2 ; hz = (fb - f1) / (tD - b); y0 = -1.35 - y(fb)
    def kare(T):
        t = T - b; f = f1 + hz * t; w = yum(T, tK, tK + .75); d = yum(T, tD - .30, tD + .25); f = min(f, fb); P = bacak(f, .92) if T < tD else bacak(fb, .92); D_ = {f'{a}.{y_}': [('yon', MH((-1 if y_ == 'L' else 1) * .03, 0, -1))] for a in ('upperleg01', 'lowerleg01') for y_ in 'LR'}; D_.update({f'foot.{y_}': [('don', (1, 0, 0), 0)] for y_ in 'LR'}); P = karis(P, D_, d); kk = kollar(f, .9 * (1 - d))
        P.update({q: v for q, v in kk.items() if q.endswith('.L')}); P.update(karis(SARK, KAL, w)); P['neck01'] = [('don', (1, 0, 0), -4 * w)]; m.poz(P); m.e.location = (0, y0 + y(f) + .05 * d, 0); an_elde(A, m)
        for k, yn, es, i in L: k.poz(bekler(yn, t, i)); es()
        q = yum(t, -.6, e - b + .4); cam(c_, (.0, -7.0 + 3.05 * q, 1.95 - .10 * q), (0, 0, 1.95 - .02 * q), 30, -.10 - .06 * q, odak=max(2.3, 7.0 - 3.05 * q + m.e.location.y))
    return kare
PN = 340; _r = np.random.default_rng(12); P0 = np.column_stack([_r.normal(-.03, .42, PN), _r.normal(-.02, .30, PN) - .05, np.zeros(PN)]); P0[:, 1] = np.clip(P0[:, 1], -1.1, .36); P0[:, 2] = [zemin_h(*q[:2]) + .004 for q in P0]
def pul_yagmur():   # 'yaldız döküldü': pullar taş eşiğe düşer
    avlu_kur(0, 0); b, e = SC['zor'][1] - PULS, SC['zor'][1]; p = Pul(PN, .021); t0 = b - .55 + np.random.default_rng(4).uniform(0, PULS + .35, PN); h0 = 1.15; vz = np.random.default_rng(6).uniform(1.0, 1.6, PN); isik('AREA', (.9, -1.5, 1.3), (0, 0, 0), 26, (1, .82, .56), .35); c_ = kamera((.06, -1.45, .62), (0, .05, .10), 40, -.02, f=5.6)
    def kare(T):
        z = np.maximum(P0[:, 2], h0 - vz * np.maximum(0, T - t0)); d = z - P0[:, 2]; q = P0.copy(); q[:, 0] += .05 * np.sin(d * 9 + p.a0) * np.minimum(1, d * 6); q[:, 2] = np.where(T < t0, 9, z); p.yaz(q, p.a0 + d * 14, np.clip(1 - d / .02, 0, 1)); k = yum(T, b, e); cam(c_, (.06, -1.12 + .06 * k, .86 - .04 * k), (0, -.06, .05), 40, -.02)
    return kare
def meal():   # kapı aralanır, rüzgâr pulları alır götürür
    ac = avlu_kur(.001, 1); b, e = SC['meal']; p = Pul(PN, .023); k = K['meal']; ta, tb = k[9] - .25, k[18] + .05; r = np.random.default_rng(8); uz = np.hypot(P0[:, 0], P0[:, 1] - .3); ts = ta + (tb - ta) * np.clip(.12 + .62 * uz / 1.2 + r.uniform(-.12, .16, PN), 0, .93); vx = P0[:, 0] * 1.1 + r.normal(0, .5, PN); vy = -r.uniform(1.3, 2.6, PN); vz = r.uniform(.25, 1.1, PN); fz = r.uniform(0, 7, PN)
    isik('AREA', (.9, -1.9, 1.5), (0, 0, 0), 16, (1, .84, .60), .5); gl = isik('AREA', (0, 2.2, 3.0), (0, -1.0, .1), 0, (1, .86, .62), 1.6); c_ = kamera((0, -3.0, .95), (0, 0, .95), 30, .02, f=5.6)
    def kare(T):
        a = .40 * yum(T, b + .55, b + 3.6) + .06 * yum(T, b + 3.6, e); ac(max(.001, a)); gl.data.energy = 90 * min(1, a / .4); s = np.maximum(0, T - ts); q = P0.copy(); iv = s * s / (s + .28); q[:, 0] += vx * iv + .10 * np.sin(s * 5 + fz) * np.minimum(1, s * 2); q[:, 1] += vy * iv; q[:, 2] += vz * iv + .06 * np.abs(np.sin(s * 6 + fz)) * np.minimum(1, s * 3); tit = (T > ta - .5) * (s == 0) * np.minimum(1, np.maximum(0, T - ta + .5) * 2); q[:, 0] += .0015 * np.sin(T * 40 + fz) * tit; q[s > 2.6, 2] = -9; p.yaz(q, fz + s * 11, np.clip(1 - s / .12, 0, 1)); w = yum(T, b, e); cam(c_, (0, -3.0 + .30 * w, .95 + .05 * w), (0, 0, .95 + .05 * w), 30, .02)
    return kare
def cevap():
    ac = avlu_kur(.46, 1); b, e = SC['cevap']; isik('AREA', (0, 2.2, 3.4), (0, -1.5, .4), 60, (1, .86, .66), 2.4); c_ = kamera((0, -5, 2.1), (0, 0, 2), 29, -.10, f=8, odak=6.2)
    def kare(T): ac(.46 + .54 * yum(T, b - .1, b + 1.9)); q = yum(T, b - .3, e + .3); cam(c_, (0, -5.35 + .80 * q, 2.0 + .10 * q), (0, 0, 1.92 + .08 * q), 29, -.10, 6.2)
    return kare
BIR = 1.35   # anahtarı eşiğe bırakma planı (sn)
def birak():
    avlu_kur(1, 1); b = SC['gecis'][0]; temiz(); A = anahtar(YANLIS, soyuk(.50)); yerde(A); hd = A.matrix_world.copy(); k = kol('mavi', KAL); B = anahtar(YANLIS, altin()); an_elde(B, k); bpy.context.view_layer.update(); rel = B.matrix_world.inverted() @ k.e.matrix_world; [bpy.data.objects.remove(o) for o in list(B.children)]; isik('AREA', (1.4, 1.5, 1.0), (0, .1, .05), 34, (1, .82, .56), .35); isik('AREA', (-.7, -.3, 1.3), (.05, .1, .1), 7, (.85, .9, 1), .6); c_ = kamera((.03, -.50, .62), (.03, .10, .05), 40, -.02, f=9, odak=.62)
    def kare(T):
        t = T - b; g = 1 - yum(t, -.25, .50); c = yum(t, .62, 1.30); from_ = Matrix.Translation((.10 * g, -.10 * g, .30 * g)) @ hd @ Matrix.Rotation(-.30 * g, 4, 'Y'); A.matrix_world = from_; el_ = Matrix.Translation((.10 * c, -.42 * c, .26 * c + .004)) @ from_ @ Matrix.Translation((-.16 - .25 * c, 0, 0)); k.e.matrix_world = el_ @ rel; q = t / BIR; cam(c_, (.03, -.56 + .03 * q, .70 - .03 * q), (.0, .08, .06), 38, -.02, .66)
    return kare
def temiz(): [bpy.data.objects.remove(o) for o in list(C.objects) if o.name.split('.')[0] == 'k' and o.location.y < 3.2]
def gecis():
    avlu_kur(1, 1); b, e = SC['gecis'][0] + BIR, SC['gecis'][1]; A = anahtar(YANLIS, soyuk(.5)); yerde(A); m = Kisi('mavi', yurur(0)); ym = Yol(m); L = []; isik('AREA', (0, 2.2, 3.4), (0, -1.5, .4), 60, (1, .86, .66), 2.4)
    for i, ((r, yn, es, ys), (x, yy, f0, g)) in enumerate(zip(KUME, ((1.10, -2.55, .30, .85), (-1.12, -2.75, .62, .78), (-.80, -1.45, .10, .88), (.80, -1.30, .55, .88)))): k = Kisi(r, yurur(f0, g, yn), yasli=bool(ys), kilo=.3 * ys, yer=(x, yy)); L.append((k, yn, esya(k, yn, *es), i, x, yy, f0, g, Yol(k, g)))
    c_ = kamera((0, -4.45, 2.12), (0, 0, 2.02), 29, -.10, f=8, odak=6.2)
    def kare(T):
        t = T - b; f = .2 + t * .92; m.poz(yurur(f)); y = .42 + ym(f) - ym(.2); m.e.location = (-.06 + .5 * yol_x(y) * yum(y, 1.5, 4), y, zem(y))
        for k, yn, es, i, x, yy, f0, g, yl in L: f = f0 + t * (.88 if i != 1 else .80); k.poz(yurur(f, g, yn)); es(); y = yy + yl(f) - yl(f0); k.e.location = (x * (1 - .18 * yum(y, -1.6, .6)), y, zem(y))
        cam(c_, (0, -4.50 + .05 * t / (e - b), 2.12), (0, 0, 2.02), 29, -.10, 6.2)
    return kare
def zem(y): return .055 * yum(y, -.38, -.10) if y < .6 else .055 + (max(-.02, yer_z(0, max(1.2, y))) - .055) * yum(y, .85, 1.3)
def delil():   # senaryo kuralı: karede insan ve anahtar yok; kamera eşiği geçmiş olarak başlar, yalnız boş köy yolu
    avlu_kur(1, 1); b, e = SC['delil']; c_ = kamera((.05, .9, 1.92), (.2, 12, 1.85), 29, -.05, f=8)
    def kare(T): q = (T - b) / (e - b); q = q * .6 + .4 * yum(q, 0, 1); y = .75 + 2.6 * q; cam(c_, (.02 + .10 * q, y, 1.95 - .10 * q), (.22 + .10 * q, y + 11, 1.86 - .10 * q), 29, -.05, 12)
    return kare
def soru():
    avlu_kur(1, 1); temiz(); b, e = SC['soru']; A = anahtar(YANLIS, soyuk(.50)); yerde(A); P = cekim('R'); k = kol('antrasit', P); tl = tel_kur(); tel_koy(tl, k, 'R'); bpy.context.view_layer.update(); rel = tl.matrix_world.inverted() @ k.e.matrix_world
    isik('AREA', (1.4, 1.5, 1.0), (0, .1, .05), 34, (1, .82, .56), .35); isik('AREA', (-.7, -.3, 1.3), (.05, .1, .1), 7, (.85, .9, 1), .6); c_ = kamera((.03, -.50, .62), (.03, .10, .05), 50, -.10, f=9, odak=.62)
    def kare(T):
        t = T - b; q = cik(t, -.2, 2.4); KM_, HD = np.array(ara((.0, -.72, .92), (.03, -.50, .62), q)), np.array(ara((.0, .10, .05), (.03, .10, .05), q)); cam(c_, tuple(KM_), tuple(HD), 50, -.10, .62 + .2 * (1 - q)); bak = nrm(HD - KM_); sag = np.array([1., 0, 0]); yk = np.cross(sag, bak); w = 1 - cik(t, .35, 1.45); eg = -.10 - .35 * w; ex, ez = sag * math.cos(eg) + yk * math.sin(eg), -sag * math.sin(eg) + yk * math.cos(eg); s = .003 * math.sin(t * 1.7)
        k.e.matrix_world = mat(ex, bak, ez, KM_ + bak * .46 + sag * (.070 + .10 * w + s * .6) - yk * (.035 + .34 * w - s)) @ rel
    return kare
# ---------------------------------------------------------------- kilidin içi (birim: anahtar ağzı boyu)
S, TOP, UST, AR_ = KL.S, KL.TOP, KL.UST, KL.AR_
def ust_cizgi(kes):   # anahtarın diş yüksekliği: x -> z (dışarıda -9)
    q = [p for p in profil(kes)]; i = next(j for j, p in enumerate(q) if p[0] <= .001 and p[1] > .2); u = q[:i + 1][::-1]; X, Z = np.array([p[0] for p in u]), np.array([p[1] for p in u]); return lambda x: np.interp(x, X, Z, left=.235, right=-9)
_u = np.linspace(-.052, .052, 41); _uc = np.interp(np.abs(_u), [0, .012, .0478, .052], [0, .001, .046, .056]); DIN = .030
def pim_z(cz, x, dx): return max(DIN, float((cz(x + _u - dx) - _uc).max()))
class Pimler:
    def __init__(s, R=.052):
        alt = M((.86, .30, .13), .24, 1.).gurultu(4, kab=.003, gerg=(1, 1, 9)); ust = M((.62, .67, .74), .22, 1.).gurultu(4, kab=.003, gerg=(1, 1, 9)); yay = M((.50, .47, .42), .30, 1.); s.a, s.u, s.y = [], [], []; n = 6; t = np.linspace(0, 1, 150); a = t * n * 2 * np.pi
        for x, d in zip(PX, DOGRU):
            L = S - d; s.a.append(KL.torna([(.0, 0), (.012, .001), (R * .92, .046), (R, .056), (R, L - .010), (R - .009, L - AR_), (0, L - AR_)], alt, 0, 0)); s.u.append(KL.torna([(0, AR_), (R - .009, AR_), (R, .010), (R, UST - .012), (R - .012, UST), (0, UST)], ust, 0, 0)); s.y.append(boru(np.stack([(R - .011) * np.cos(a), (R - .011) * np.sin(a), t], 1), [.0115] * 150, yay, n=420, k=10)); s.y[-1]['v0'] = 0
        s.v0 = [np.array([v.co for v in o.data.vertices]) for o in s.y]
    def yaz(s, hs, ayri=False):   # ayri: kesme çizgisinde ayrılmış (dönmüş) durumda üst pim çizginin üstünde kalır
        for i, (x, d, h) in enumerate(zip(PX, DOGRU, hs)):
            L = S - d; s.a[i].location = (x, 0, h - (.016 if ayri else 0)); z = h + L; s.u[i].location = (x, 0, z); z0 = z + UST + .008; v = s.v0[i]; q = v.copy(); m_ = s.mk if hasattr(s, 'mk') else None
            # yay telinin kalınlığı sabit kalır, yalnız adımı değişir
            t = np.clip(v[:, 2], 0, 1); q[:, 2] = z0 + (TOP - .008 - z0) * t + (v[:, 2] - t) ; s.y[i].location = (x, 0, 0); s.y[i].data.vertices.foreach_set('co', q.astype(np.float32).ravel()); s.y[i].data.update()
def yuvarlak(x0, x1, r, m, z=.016, yari=False, n=96):   # x ekseninde silindir; yari: yalnız y>0 yarısı (kesit yüzü y=0)
    a = np.linspace(-np.pi / 2, np.pi / 2, n) if yari else np.arange(n) / n * 2 * np.pi; P = [(r * math.cos(t), r * math.sin(t)) for t in a]; k = len(P); bm = bmesh.new(); A = [bm.verts.new((x0, y, w)) for y, w in P]; B = [bm.verts.new((x1, y, w)) for y, w in P]; [bm.faces.new((A[i], A[(i + 1) % k], B[(i + 1) % k], B[i])) for i in range(k)]; bm.faces.new(A[::-1]); bm.faces.new(B); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('sil'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('sil', me); C.objects.link(o); me.materials.append(m.m); o.location = (0, 0, z); return o
def kesit_kur():
    """örnek karedeki gövdenin aynısı; silindir artık gerçekten yuvarlak ve dönebiliyor"""
    ortak.SIS = None; g = M((.150, .140, .135), .42, .95).gurultu(2.2, ((.105, .098, .096), (.215, .200, .188)), .002).gurultu(7, kab=.0045, gerg=(.35, 1, 16)); s = M((.30, .33, .36), .36, 1.).gurultu(2.5, ((.23, .25, .275), (.38, .41, .44)), .002).gurultu(7, kab=.0045, gerg=(.35, 1, 16)); X0, X1, D = -.085, 1.75, .5; D_ = []
    for x in PX: bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.060, depth=1.105, location=(x, 0, TOP - .5525)); D_.append(bpy.context.object)
    yol = kutu((-1, -.05, -.135), (1.16, .05, .262), g); oy = yuvarlak(-.2, 1.31, .404, g); D2 = []
    for x in PX: bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.060, depth=1.105, location=(x, 0, TOP - .5525)); D2.append(bpy.context.object)
    gv = kutu((X0, 0, -3.), (X1, D, 3.2), g); sil = yuvarlak(X0, 1.30, .400, s, yari=True); [kes(gv, d) for d in D_ + [oy]]; [kes(sil, d) for d in D2 + [yol]]; kutu((X0, D - .01, -.6), (1.4, D, .7), g)
    for o in (gv, sil): q = o.modifiers.new('p', 'BEVEL'); q.width = .005; q.segments = 2; q.limit_method = 'ANGLE'; q.angle_limit = .6
    kp = M((.055, .050, .048), .5, .8).gurultu(9, kab=.006); kutu((X0 - .05, 0, S + .02), (X0 - .004, D, 3.2), kp, .012); kutu((X0 - .05, 0, -3), (X0 - .004, D, -.40), kp, .012)
    ah = M((.155, .078, .038), .60).gurultu(3.0, ((.085, .043, .021), (.225, .113, .055)), .010, gerg=(9, 9, .45)); kutu((X1, .02, -5), (X1 + 5, D, 5), ah); kutu((X0 - .0, .1, 3.2), (X1, D, 5), ah); kutu((X0, .1, -5), (X1, D, -3.0), ah)
    dv = M((0, 0, 0), 1.); n1 = dv.N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = .22; n1.inputs['Detail'].default_value = 3; dv.L.new(dv.tc.outputs['Object'], n1.inputs['Vector']); dv.L.new(dv.rampa(n1.outputs[0], (.25, .75), ((.105, .074, .048), (.175, .124, .080))), dv.b.inputs['Emission Color']); dv.b.inputs['Emission Strength'].default_value = 1.; mesh('fon', [(-9, 5, -7), (6, 5, -7), (6, 5, 7), (-9, 5, 7)], [(0, 1, 2, 3)], dv, smooth=False)   # açık havada bulanık taş duvar
    c = M((0, 0, 0), 1); c.isi((1, .56, .16), 5.5); c1 = kutu((X0, .062, S - .0035), (1.30, .07, S + .0035), c); c2 = M((0, 0, 0), 1); c2.isi((1, .56, .16), 2.6); [kutu((a, -.0015, S - .0032), (b, .004, S + .0032), c2) for a, b in zip([X0] + [x + .060 for x in PX], [x - .060 for x in PX] + [1.30])]
    PV = bpy.data.objects.new('don', None); C.objects.link(PV); PV.location = (0, 0, .016); bpy.context.view_layer.update()
    for o in [sil, yol] + D2: o.matrix_parent_inverse = PV.matrix_world.inverted(); o.parent = PV
    dunya((.42, .47, .58), .42); w = sc.world.node_tree; lp = w.nodes.new('ShaderNodeLightPath'); bg = w.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.040, .026, .018, 1); mx = w.nodes.new('ShaderNodeMixShader'); w.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); w.links.new(w.nodes['Background'].outputs[0], mx.inputs[1]); w.links.new(bg.outputs[0], mx.inputs[2]); w.links.new(mx.outputs[0], w.nodes['World Output'].inputs[0])
    isik('AREA', (-1.6, -2.2, 2.6), (.5, 0, .4), 95, (1, .84, .62), 1.2); isik('AREA', (2.6, -1.6, 1.2), (.5, 0, .3), 34, (.72, .84, 1), 1.0); isik('AREA', (.4, -3.5, -1.6), (.5, 0, .1), 22, (1, .72, .45), 1.6)
    def cizgi(k): c.b.inputs['Emission Strength'].default_value = 5.5 * k; c2.b.inputs['Emission Strength'].default_value = 2.6 * k
    return cizgi, PV
KC = ((.22, -4.3, .92), (.452, 0, .245))   # örnek karedeki kamera
_b = [float(q) for q in os.environ.get('BP', '19.3,35.1,-6.1,20.2,-34.6,-13.3').split(',')]; ELP = {**KAL, **kapat('R', [[float(q) for q in os.environ.get('PR', '-10,-2,0').split(',')]] * 4, ((_b[0], _b[1]), (_b[2], _b[3]), (_b[4], _b[5])))}; ELK = tuple(float(q) for q in os.environ.get('EK_', '-.06,-.01,-.06').split(','))
def elli(renk):   # anahtarı tutan el: başparmak anahtarın ön yüzüne basar, öbür parmaklar arkadan kavrar (açılar sayısal arandı)
    k = kol(renk, ELP); B = anahtar(YANLIS, altin()); an_elde(B, k); bpy.context.view_layer.update(); rel = B.matrix_world.inverted() @ k.e.matrix_world; [bpy.data.objects.remove(o) for o in list(B.children)]
    def koy_(M_, kay=ELK): k.e.matrix_world = M_ @ Matrix.Translation(kay) @ rel
    koy_.k = k; return koy_
def donuk(dx, a=0., z=0., eg=0.): return Matrix.Translation((dx, 0, .016 + z)) @ Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(eg, 4, 'Y') @ Matrix.Translation((0, 0, -.016))
def cilingir():   # çilingirin eli kilidin kapağını indirir, içi görünür
    ciz_, PV = kesit_kur(); ciz_(0); b, e = SC['cilingir']; p = Pimler(); p.yaz([DIN] * 5); dm = M((.060, .054, .050), .45, .85).gurultu(5, ((.040, .036, .034), (.105, .090, .078)), .006).gurultu(60, kab=.0022); o0 = set(C.objects); kutu((-.13, -.17, -.95), (1.95, -.085, 1.62), dm, .025, 4)
    for x in (.05, 1.77): [prizma('civi', [(x - .06, z - .06), (x + .06, z - .06), (x + .06, z + .06), (x - .06, z + .06)], -.215, -.16, dm, .02) for z in (-.77, 1.44)]
    kutu((.25, -.24, 1.20), (1.55, -.165, 1.32), dm, .03, 4); KP = bpy.data.objects.new('kapak', None); C.objects.link(KP); [setattr(o, 'parent', KP) for o in list(C.objects) if o not in o0 and o is not KP]
    P = {'upperarm01.R': [('yon', MH(.10, .05, .99))], 'lowerarm01.R': [('yon', MH(0, .03, 1.))], **kapat('R', [[24, 34, 20], [26, 36, 22], [28, 36, 22], [30, 36, 22]], ((6, 10), (8, 0), (10, 0)))}; k = kol('kiremit', P); w, b3, u, n, s_ = k.el(); F = mat(s_, n, u, b3); rel = F.inverted(); q0 = 1 / OLC; c_ = kamera(*KC, 98, 0, f=5.6)
    def kare(T):
        t = T - b; g = cik(t, -.35, .65); in_ = yum(t, .85, 2.05); dz = -2.9 * in_; KP.location = (0, -.02 * yum(t, .7, .95), dz); yk = ara((1.75, -.75, -2.6), (.98, -.32, 1.16), g); hu = nrm(np.array([-.30, .02, .95])); hn = nrm(np.array([-.05, 1, .0]) - hu * np.dot([-.05, 1, 0], hu)); hs = np.cross(hu, hn) * -1; hs = np.cross(hn, hu) if np.linalg.det(np.column_stack([hs, hn, hu])) < 0 else hs
        k.e.matrix_world = mat(hs, hn, hu, np.array(yk) + [0, 0, dz], q0) @ rel; q = yum(t, .55, e - b - .1); cam(c_, ara((.62, -8.2, 1.05), KC[0], q), ara((.75, 0, .10), KC[1], q), 98, 0, ara((8.,), (4.35,), q)[0]); c_.data.dof.aperture_fstop = 5.6
    return kare
def pim():
    ciz_, PV = kesit_kur(); b, e = SC['pim']; k = K['pim']; p = Pimler(); A = anahtar(YANLIS, altin()); cz = ust_cizgi(YANLIS); c_ = kamera(*KC, 98, 0, f=5.6, odak=4.35); ti, ts = b + .05, b + 1.65; tz = k[9] - .15; t3 = k[12] - .25; t5 = k[15] - .30; tg = k[17] + .55
    def kare(T):
        x = min(1, max(0, (T - ti) / (ts - ti))); dx = -1.36 * (1 - (x * .55 + .45 * (x * x * (3 - 2 * x)))); z_ = max(0, T - tz); a = math.radians(3.2) * math.sin(z_ * 17) * math.exp(-z_ * 2.6) if z_ else 0; A.matrix_world = donuk(dx, a); PV.rotation_euler = (a * .5, 0, 0); p.yaz([pim_z(cz, x_, dx) for x_ in PX]); ciz_(.25 + .75 * yum(T, k[5] - .2, k[7] + .2))
        u1 = yum(T, t3 - .3, t5 + .3); v = yum(T, t5, e + .4); L, G = ara(KC[0], (.50, -3.55, .84), u1), ara(KC[1], (.50, 0, .27), u1); L, G = ara(L, (.56, -3.42, .82), v), ara(G, (.53, 0, .27), v); cam(c_, L, G, 98, 0, odak=float(np.linalg.norm(np.array(L) - [G[0], 0, .35])))   # beş pim ve kesme çizgisi hep birlikte görünür
    return kare
PULS = 1.05
def zor():   # el zorlar, yaldız dökülür
    ciz_, PV = kesit_kur(); b, e = SC['zor'][0], SC['zor'][1] - PULS; m = soyuk(.24); rp = [n for n in m.N if n.type == 'VALTORGB'][0].color_ramp.elements; A = anahtar(YANLIS, m); p = Pimler(); p.yaz(YANLIS); ciz_(1); el_ = elli('mavi'); N = 150; pl = Pul(N, .034, 9); r = np.random.default_rng(2); ts = b + np.sort(np.concatenate([r.uniform(.36, .95, N // 2), r.uniform(1.24, 1.98, N - N // 2)])); q0 = np.column_stack([r.uniform(-.55, -.12, N), np.full(N, -.09), r.uniform(-.2, .32, N)]); v0 = np.column_stack([r.normal(0, .25, N), -r.uniform(.1, .6, N), r.uniform(-.1, .5, N)]); c_ = kamera((-.6, -6, .9), (-.5, 0, 0), 98, 0, f=5.6)
    def kare(T):
        t = T - b; g = yum(t, .20, .55); h = yum(t, .22, .50) * (1 - yum(t, .84, .98)) + 1.15 * yum(t, 1.14, 1.40) * (1 - yum(t, 1.92, 2.05)); a = math.radians(6.5) * h * (1 + .10 * math.sin(t * 41)); eg_ = math.radians(.7) * h * math.sin(t * 33); A.matrix_world = donuk(0, a, 0, eg_); el_(donuk(0, a * 2.0, 0, eg_)); PV.rotation_euler = (a * .25, 0, 0); o = .24 + .11 * yum(t, .34, .95) + .15 * yum(t, 1.22, 1.98); rp[0].position, rp[1].position = o - .006, o + .006
        s = np.maximum(0, T - ts); q = q0 + v0 * (1 - np.exp(-s * 2.2))[:, None] / 2.2 * 2; q[:, 2] -= 3.4 * (s + (np.exp(-s * 5) - 1) / 5); q[:, 0] += .10 * np.sin(s * 7 + pl.a0) * np.minimum(1, s * 2); q[s <= 0] = (0, 5, -9); pl.yaz(q, pl.a0 + s * 12, 0.); w = yum(T, b - .2, e + .3); cam(c_, ara((-.45, -5.9, .95), (-.36, -5.1, .9), w), ara((-.22, 0, .06), (-.18, 0, .06), w), 98, 0)
    return kare
def demirli():
    ciz_, PV = kesit_kur(); b, e = SC['demir']; k = K['demir']; p = Pimler(); A = anahtar(YANLIS, soyuk(.5)); cy = ust_cizgi(YANLIS); B = anahtar(DOGRU, demir()); cd = ust_cizgi(DOGRU); em, ek = elli('mavi'), elli('kiremit'); c_ = kamera(*KC, 98, 0, f=5.6); t0 = k[3] - .1; t1 = t0 + 1.15; tb = k[6] - .15; tg = k[11] + .10; ts = k[13] + .20; td = ts + 1.15; print('demir', b, t0, tb, tg, ts, td, e)
    isik('AREA', (-2.6, -2.6, .9), (-1.3, 0, .1), 30, (.80, .88, 1), .5)
    def kare(T):
        dx = -1.75 * yum(T, t0, t1); M_ = donuk(dx); A.matrix_world = M_ if T < tb else Matrix.Translation((0, 9, -30)); em(M_ if T < tb else Matrix.Translation((0, 9, -30)))
        g = cik(T, tb - .05, tb + .75); x = min(1, max(0, (T - tg) / (ts - tg))); x = x * x * (3 - 2 * x); db = -1.42 * (1 - x); a = math.radians(-52) * yum(T, td, td + .55); Mb = donuk(db, a, 0) if T >= tg else Matrix.Translation((-.55 * (1 - g), -.35 * (1 - yum(T, tg - .5, tg)), -1.5 * (1 - g) + .015 * math.sin((T - tb) * 2))) @ donuk(-1.42) @ Matrix.Rotation(-.55 * (1 - g), 4, 'Y') @ Matrix.Rotation(.25 * math.sin((T - tb) * 1.6) * (1 - yum(T, tg - .6, tg - .1)), 4, 'X')
        if T < tb: Mb = Matrix.Translation((0, 9, -40))
        B.matrix_world = Mb; ek(Mb); PV.rotation_euler = (a, 0, 0); h = [pim_z(cd, x_, db) if T >= tg else pim_z(cy, x_, dx) if T < tb else DIN for x_ in PX]; p.yaz(h)
        for i, o in enumerate(p.a):   # alt pimler silindirle birlikte döner
            q = np.array([PX[i], 0, h[i] - .016]); ca, sa = math.cos(a), math.sin(a); o.location = (q[0], -q[2] * sa, q[2] * ca + .016); o.rotation_euler = (a, 0, 0)
        ciz_(.35 + .65 * yum(T, ts - .15, ts + .15) + .5 * math.exp(-((T - ts - .18) / .14) ** 2)); w = yum(T, tb - .02, tb); v = yum(T, tg - .15, ts); L, G = ((ara((.10, -4.7, .92), (.22, -4.5, .92), 1 - yum(T, b, tb)), (.40, 0, .245)) if T < tb else (ara((-1.45, -6.6, .85), KC[0], v), ara((-1.35, 0, -.02), KC[1], v))); cam(c_, L, G, 98, 0)
    return kare
KUR = dict(kanca=kanca, kapi=kapiya, cilingir=cilingir, pim=pim, zor=zor, pul=pul_yagmur, demir=demirli, meal=meal, cevap=cevap, birak=birak, gecis=gecis, delil=delil, soru=soru)
def aralik(ne):
    b, e = SC.get({'pul': 'zor', 'birak': 'gecis'}.get(ne, ne)); return dict(zor=(b, e - PULS), pul=(e - PULS, e), birak=(b, b + BIR), gecis=(b + BIR, e)).get(ne, (b, e))
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); q = time.time(); kare = KUR[NE](); print(NE, 'kuruldu', round(time.time() - q, 1), flush=True); b, e = aralik(NE); sec = sys.argv[3] if len(sys.argv) > 3 else '1'; son = SC['logo'][0] + .5 if NE == 'soru' else e
    F = [round(float(x) * 30) for x in sec[1:].split(',')] if sec[0] == '@' else [f for f in range(math.ceil(b * 30 - 1e-6), math.ceil(son * 30 - 1e-6)) if f % int(sec) == 0]
    if len(sys.argv) > 4: i, n = map(int, sys.argv[4].split('/')); F = F[i::n]
    sc.render.image_settings.quality = 95
    for f in F:
        y = f'{OUT}/{f:05d}.jpg'
        if os.path.exists(y) and sec[0] != '@': continue
        q = time.time(); kare(f / 30); bpy.context.view_layer.update(); sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = y + '.tmp.jpg'; bpy.ops.render.render(write_still=True); os.replace(y + '.tmp.jpg', y); print(NE, f, round(time.time() - q, 1), flush=True)
