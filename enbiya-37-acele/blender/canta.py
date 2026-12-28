"""Okul çantası: bez gövde, biye, dikiş, fermuar, askı, yan cep; COKUK=0..1 çökme. Birim metre, ön yüz -y, taban z=0."""
from ortak import *
W, D, H = .33, .17, .45
COKUK = 0.
def hx(s): v = np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return tuple(np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4))
def bez(renk, olcek=520, puruz=.85):
    m = M(hx(renk), puruz, Sheen_Weight=.25, Sheen_Roughness=.5); c = np.array(hx(renk)); m.gurultu(9, (tuple(c * .8), tuple(np.minimum(c * 1.18, 1))), .0, (.3, .7)); m.gurultu(38, None, .0035); m.gurultu(120, None, .0009)
    for ax in 'XZ':   # dokuma
        w = m.N.new('ShaderNodeTexWave'); w.bands_direction = ax; w.inputs['Scale'].default_value = olcek / 6.3; m.L.new(m.tc.outputs['Object'], w.inputs[0]); m.bump(w.outputs[1], .0003, .5)
    return m
def bicim(p):
    """buruşma + çökme: bütün parçalar aynı fonksiyondan geçer, birbirinden ayrılmaz"""
    x, y, z = p; n = fbm(x * 7 + 3, y * 7, z * 7, 3); q = fbm(x * 16, y * 9 + 5, z * 20, 3); t = max(z, 0) / H; k = min(1, t * 6)
    on = max(0, -y / (D / 2))
    x += .007 * n * k + .012 * COKUK * math.sin(z * 30 + 1) * k * (.2 + .8 * math.tanh(x / .05)); y += (.007 * q + .008 * n * on) * k
    if COKUK:
        s = COKUK; y -= s * (.030 * math.exp(-((t - .30) / .22) ** 2) * on + .075 * t ** 2.4); x *= 1 + s * .07 * math.exp(-((t - .25) / .25) ** 2)
        y -= s * .010 * math.sin(t * 22 + x * 9) * on * k; z = z * (1 - .20 * s) - s * .03 * t ** 3 * (1 + 1.2 * x / W) + s * .005 * math.sin(x * 40) * t
    return x, y, z
def cerceve(w, h, rt, rb, dar=.10, z0=0., n=200):
    """üstü kemerli ön siluet, saat yönü, eşit aralıklı (x,z)"""
    P = []
    def yay(cx, cz, r, a, b): P.extend((cx + r * math.cos(t), cz + r * math.sin(t)) for t in np.linspace(a, b, 24))
    pi = math.pi; yay(w / 2 - rb, rb, rb, -pi / 2, 0); yay(w / 2 - rt, h - rt, rt, 0, pi / 2); yay(-w / 2 + rt, h - rt, rt, pi / 2, pi); yay(-w / 2 + rb, rb, rb, pi, 1.5 * pi); P.append((w / 2 - rb, 0))
    P = np.array(P); P[:, 0] *= 1 - dar * P[:, 1] / h; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, s[-1], n, endpoint=False); return np.column_stack([np.interp(t, s, P[:, 0]), np.interp(t, s, P[:, 1]) + z0])
def normal(c): d = np.roll(c, -1, 0) - np.roll(c, 1, 0); d /= np.linalg.norm(d, axis=1)[:, None]; return np.column_stack([d[:, 1], -d[:, 0]])
class Canta:
    def __init__(s, cokuk=0., poset=0, tuy=False, yatik=False):
        global COKUK; COKUK = cokuk; s.kok = bpy.data.objects.new('canta', None); C.objects.link(s.kok); s.hepsi = []
        mavi, biye, taban, cep = bez('#2F5F86'), bez('#1D3C58', puruz=.7), bez('#26323D'), bez('#2A567A'); iplik = M(hx('#8FA9BD'), .8); bant = bez('#1B2F42'); dis = M(hx('#B9B6AC'), .35, .7); serit_m = M(hx('#C9CBC8'), .35, .0, Sheen_Weight=.3); plastik = M(hx('#20262B'), .4)
        s.yastik(cerceve(W, H, .125, .03), D / 2, -D / 2, .022, .016, mavi)
        s.yastik(cerceve(W * 1.012, .052, .010, .026, 0), D / 2 + .002, -D / 2 - .004, .022, .016, taban, 8)
        c = cerceve(W, H, .125, .03); s.biye(c, -D / 2 + .008, .0032, biye); s.biye(c, D / 2 - .008, .0032, biye); s.dikis(c, -D / 2 - .0005, .012, iplik)
        # ön cep + fermuarı
        oc = cerceve(.258, .205, .05, .022, .04, .040); y0 = -D / 2 - .012; s.yastik(oc, y0 + .03, y0 - .034, .016, .012, cep); s.biye(oc, y0 - .030, .0027, biye); s.dikis(oc, y0 - .0345, .010, iplik)
        X = np.linspace(-.105, .105, 60); s.fermuar(np.column_stack([X, np.full(60, y0 - .0475), .196 - 1.2 * X ** 2 * 1.0]), np.tile([0, 0, 1.], (60, 1)), np.tile([0, -1., 0], (60, 1)), bant, dis)
        s.uc((.098, y0 - .050, .182), plastik, serit_m)
        # yansıtıcı şerit
        X = np.linspace(-.124, .124, 40); s.kayis(np.column_stack([X, y0 - .047 + .35 * X ** 2, np.full(40, .098)]), np.tile([0, 0, 1.], (40, 1)), .020, .0012, serit_m)
        # ana fermuar: üst kemerde körük boyunca
        k = c[(c[:, 1] > .17)]; k = k[np.argsort(-np.arctan2(k[:, 0], k[:, 1] - .17))]; nn = np.gradient(k, axis=0); nn /= np.linalg.norm(nn, axis=1)[:, None]; nn = np.column_stack([nn[:, 1], -nn[:, 0]]); nn *= np.sign((nn * (k - [0, .2])).sum(1).mean())
        P = np.column_stack([k[:, 0] + nn[:, 0] * .0022, np.full(len(k), -.040), k[:, 1] + nn[:, 1] * .0022]); s.fermuar(P, np.tile([0, 1., 0], (len(k), 1)), np.column_stack([nn[:, 0], 0 * nn[:, 0], nn[:, 1]]), bant, dis); s.uc((-.128, -.060, .345), plastik, serit_m)
        # yan cepler
        for q in (-1, 1): s.yancep(q, cep, biye)
        # tutma kulpu ve askılar
        s.kayis(egri([(-.045, .062, H - .004), (-.038, .064, H + .020), (0, .066, H + .027), (.038, .064, H + .020), (.045, .062, H - .004)], 40), None, .020, .006, biye, (0, 1, .25))
        for q in (-1, 1): s.kayis(egri([(q * .060, .088, .415), (q * .120, .105, .425), (q * .205, .100, .380), (q * .262 - .02, .075, .270), (q * .262 - .03, .060, .150), (q * .215, .065, .050), (q * .140, .080, .030)] if yatik else [(q * .060, .088, .415), (q * .115, .115, .405), (q * .190, .120, .335), (q * .222, .095, .215), (q * .205, .080, .095), (q * .150, .086, .035)], 70), None, .055, .011, biye, (q * .9, .35, .1) if yatik else (q * .75, .8, 0))
        s.askilar = s.hepsi[-2:]
        if poset: s.poset(poset)
        if tuy: s.tuy()
    def _ek(s, o, bicimle=True):
        v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        if bicimle: v = np.array([bicim(p) for p in v])
        o.data.vertices.foreach_set('co', v.ravel()); o.data.update(); o.parent = s.kok; s.hepsi.append(o); return o
    def yastik(s, c, ya, yo, e, kubbe, m, ns=26):
        n = len(c); N = normal(c); mr = c.mean(0); R = []
        for r in np.linspace(.0008, 1, ns): i = c - N * e; R.append((mr + (i - mr) * r, yo - kubbe * (1 - r ** 2.2)))
        for f in np.linspace(0, math.pi / 2, 7)[1:]: R.append((c - N * e * (1 - math.sin(f)), yo + e * (1 - math.cos(f))))
        for y in np.linspace(yo + e, ya - e, 10)[1:]: R.append((c, y))
        for f in np.linspace(math.pi / 2, 0, 7)[1:]: R.append((c - N * e * (1 - math.sin(f)), ya - e * (1 - math.cos(f))))
        for r in np.linspace(1, .0008, 10)[1:]: i = c - N * e; R.append((mr + (i - mr) * r, ya))
        v = np.concatenate([np.column_stack([a[:, 0], np.full(n, y), a[:, 1]]) for a, y in R]); f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(R) - 1) for i in range(n)]; return s._ek(mesh('yastik', v, f, m))
    def biye(s, c, y, r, m): q = np.vstack([c, c[:2]]) + 0; P = np.column_stack([q[:, 0], np.full(len(q), y), q[:, 1]]); return s._ek(boru(P, [r], m, n=len(q) * 2, k=8, kapak=False))
    def dikis(s, c, y, ic, m):
        i = c - normal(c) * ic; g = np.linalg.norm(np.diff(np.vstack([i, i[:1]]), axis=0), axis=1); u = np.r_[0, np.cumsum(g)]; t = np.arange(0, u[-1], .0055); I = np.vstack([i, i[:1]]); v, f = [], []
        for a in t:
            p, q = [np.array([np.interp(b, u, I[:, 0]), np.interp(b, u, I[:, 1])]) for b in (a, a + .0034)]; d = (q - p) / (np.linalg.norm(q - p) + 1e-9); w = np.array([-d[1], d[0]]) * .0006; b = len(v)
            for h in (.0012, -.0016): v += [(p[0] - w[0], y + h, p[1] - w[1]), (q[0] - w[0], y + h, q[1] - w[1]), (q[0] + w[0], y + h, q[1] + w[1]), (p[0] + w[0], y + h, p[1] + w[1])]
            f += [(b + 4, b + 5, b + 6, b + 7), (b, b + 1, b + 5, b + 4), (b + 1, b + 2, b + 6, b + 5), (b + 2, b + 3, b + 7, b + 6), (b + 3, b, b + 4, b + 7)]
        return s._ek(mesh('dikis', v, f, m, smooth=False))
    def kayis(s, P, G, w, t, m, yon=None, bicimle=True):
        """yassı kayış: P yolu, G genişlik yönü"""
        P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; G = np.tile(np.array(yon, float), (len(P), 1)) if G is None else np.asarray(G, float); G = G - T * (G * T).sum(1)[:, None]; G /= np.linalg.norm(G, axis=1)[:, None]; K = np.cross(T, G); a = np.arange(16) / 16 * 2 * np.pi; ca, sa = np.cos(a), np.sin(a); u, h = np.sign(ca) * abs(ca) ** .35 * w / 2, np.sign(sa) * abs(sa) ** .6 * t / 2
        v = (P[:, None] + G[:, None] * u[None, :, None] + K[:, None] * h[None, :, None]).reshape(-1, 3); f = [(j * 16 + i, j * 16 + (i + 1) % 16, (j + 1) * 16 + (i + 1) % 16, (j + 1) * 16 + i) for j in range(len(P) - 1) for i in range(16)] + [tuple(range(16))[::-1], tuple(range(len(v) - 16, len(v)))]; return s._ek(mesh('kayis', v, f, m), bicimle)
    def fermuar(s, P, G, K, bant, dis):
        s.kayis(P, G, .020, .0016, bant); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; v, f = [], []
        for j, a in enumerate(np.arange(.002, u[-1] - .002, .0022)):
            p, g, k = [np.array([np.interp(a, u, Q[:, i]) for i in range(3)]) for Q in (P, G, K)]; q = P[min(np.searchsorted(u, a) + 1, len(P) - 1)] - p; q /= np.linalg.norm(q) + 1e-9; b = len(v); o = p + k * .0010 + g * (.0009 if j % 2 else -.0009)
            v += [o + q * .0008 * x + g * .0024 * y + k * .0012 * z for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)]; f += [tuple(b + i for i in t) for t in ((0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5))]
        s._ek(mesh('dis', v, f, dis, smooth=False))
    def uc(s, p, plastik, kumas):
        x, y, z = p; o = kutu((x - .005, y - .003, z + .006), (x + .005, y + .004, z + .020), plastik, .0015); s._ek(o); s.kayis([(x, y - .002, z + .008), (x + .001, y - .003, z - .008), (x + .002, y - .001, z - .026)], None, .010, .0022, kumas, (1, .1, 0))
    def yancep(s, q, m, biye):
        """yan yüzde, ağzı lastikli torba cep"""
        nu, nv = 40, 30; v = []; hh = .135
        for j in range(nv):
            t = j / (nv - 1)
            for i in range(nu): u = i / (nu - 1) * 2 - 1; sis = (1 - abs(u) ** 3.2) * (.014 + .020 * math.sin(math.pi * min(1, t * .8 + .12)) ** .8); buz = .0022 * math.sin(u * 34) * t ** 3; z = .030 + hh * t - .010 * (1 - u * u) * t; dar = 1 - .10 * z / H; v.append((q * (W / 2 * dar + .001 + sis + buz), u * .066, z))
        o = mesh('yancep', v, izgara(nu, nv), m); k = o.modifiers.new('k', 'SOLIDIFY'); k.thickness = .0022; s._ek(o); P = np.array(v[-nu:]); s._ek(boru(P, [.0036], biye, n=80, k=8))
    def poset(s, dolu):
        """saydam yem poşeti; dolu=1 yemli, 2 boş ve buruşuk"""
        n, m = 64, 44; tam = dolu == 1; c0 = np.array([W / 2 + .026, -.012, .090]); hh = .185 if tam else .165; v = []; bo = .70   # bo: bağın yüksekliği
        def yar(t):
            if t < bo: return (.052 if tam else .040) * math.sin(math.pi * min(1, .12 + t / bo * .50)) ** .6 * (1 - .82 * max(0, (t / bo - .62) / .38) ** 1.6)
            return .009 + .030 * min(1, (t - bo) / (1 - bo)) ** .7
        for j in range(m):
            t = j / (m - 1); r = yar(t); k = max(0, (t - bo * .6) / (1 - bo * .6))
            for i in range(n): a = i / n * 2 * math.pi; b = 1 + (.08 if tam else .30) * fbm(math.cos(a) * 2.2, math.sin(a) * 2.2, t * 6 + 3, 4) + .20 * k * math.sin(a * 11); v.append(c0 + [r * b * math.cos(a) * (.68 if tam else .45), r * b * math.sin(a), hh * t + (.006 * math.sin(a * 3 + 1) if t > .95 else 0)])
        a = np.linspace(0, 2 * math.pi, 30); ip = M(hx('#EFE8D8'), .8)
        for h in (0, .0032): s._ek(boru(np.column_stack([c0[0] + .0078 * np.cos(a), c0[1] + .0112 * np.sin(a), c0[2] + hh * bo + h + 0 * a]), [.0018], ip, n=60, k=8, kapak=False))
        for q in (-1, 1): s._ek(boru([c0 + [.008, -.008, hh * bo], c0 + [.015, -.013 + q * .006, hh * bo - .010], c0 + [.014, -.014 + q * .011, hh * bo - .032]], [.0015], ip, n=16, k=8))
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)] + [tuple(range(n))[::-1]]; mt = M((.95, .97, 1.), .12); mt.gurultu(60, None, .002); N, L = mt.N, mt.L; tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .16; mr.inputs[4].default_value = .75; L.new(lw.outputs[1], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(mt.b.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0]); s._ek(mesh('poset', v, f, mt))
        if dolu:
            mm = [M(hx(q), .55) for q in ('#D9A441', '#B9772C', '#E3C98A', '#6E4A26')]; g = [([], []) for _ in mm]; ay = [(0, 0, 1), (1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, -1)]
            for _ in range(1000 if tam else 26):
                t = rng.uniform(.03, .46) if tam else rng.uniform(.02, .07); a = rng.uniform(0, 2 * math.pi); r = yar(t) * math.sqrt(rng.uniform(.2, 1)) * .90; p = c0 + [r * math.cos(a) * (.64 if tam else .42), r * math.sin(a), hh * t]; V, F = g[rng.integers(4)]; b = len(V); d = rng.normal(size=3); d /= np.linalg.norm(d)
                for q in ay: q = np.array(q, float) * .0034; V.append(p + q + d * d.dot(q) * 1.1)
                F += [(b, b + 1, b + 2), (b, b + 2, b + 3), (b, b + 3, b + 4), (b, b + 4, b + 1), (b + 5, b + 2, b + 1), (b + 5, b + 3, b + 2), (b + 5, b + 4, b + 3), (b + 5, b + 1, b + 4)]
            for (V, F), q in zip(g, mm): s._ek(mesh('yem', V, F, q, sub=1))
    def tuy(s, p=(-.070, -.106, .222), aci=17, boy=.150):
        """gri kuş tüyü: sapı cebin içinde, ucu yukarıda; tek tek tellerden, dibi havlı, kenarı iki yerden yarık"""
        m = M(hx('#C3C6C6'), .75, Sheen_Weight=.4); m2 = M(hx('#A9AEB0'), .75, Sheen_Weight=.4); hav = M(hx('#DADAD6'), .9, Sheen_Weight=.5); sap = M(hx('#EFECE2'), .45); tr = np.random.default_rng(5); par = {0: ([], []), 1: ([], []), 2: ([], [])}
        def orta(t): return np.array([-.030 * t ** 2.1, -.006 * math.sin(t * 3) - .010 * t ** 2, t * boy])
        def tel(k, a, yon, L, kal, kiv, n=7, dal=0.):
            v, f = par[k]; b0 = len(v); yon = np.array(yon, float); yon /= np.linalg.norm(yon); dik = np.array([-yon[2], 0, yon[0]])
            for i in range(n): u = i / (n - 1); c = a + yon * L * u + dik * kiv * L * u * u + np.array([0, -.10 * L * u * u, 0]) + (tr.normal(size=3) * dal * L * u if dal else 0); e = dik * kal * (1 - .75 * u); v += [c - e, c + e]
            f += [(b0 + 2 * i, b0 + 2 * i + 2, b0 + 2 * i + 3, b0 + 2 * i + 1) for i in range(n - 1)]
        for q in (-1, 1):
            for t in np.linspace(.27, .995, 210):
                if (q < 0 and .585 < t < .612) or (q > 0 and .44 < t < .462): continue
                g = .0215 * (1 if q < 0 else .80) * min(1, ((t - .20) / .22)) ** .6 * max(.05, 1 - max(0, (t - .60) / .42) ** 2.2) ** .5; ac = math.radians(58 - 26 * t); g *= 1 + .035 * tr.normal() + .05 * math.sin(t * 60) * (t > .7)
                tel(1 if .5 + .5 * math.sin(t * 34) > .72 and t > .45 else 0, orta(t) + [0, tr.uniform(-.0006, .0002), 0], [q * math.sin(ac), 0, math.cos(ac)], g / math.sin(ac) * .9, .00052, q * -.10)
            for _ in range(95): t = tr.uniform(.13, .34); ac = math.radians(tr.uniform(35, 105)); tel(2, orta(t), [q * math.sin(ac), tr.normal() * .25, math.cos(ac)], tr.uniform(.010, .020), .00022, tr.normal() * .5, 9, .05)
        o = [mesh('tuy', v, f, q) for (v, f), q in zip((par[0], par[1], par[2]), (m, m2, hav))] + [boru([orta(t) for t in np.linspace(-.05, .97, 16)], np.linspace(.0013, .00025, 16), sap, n=50, k=8)]
        a = math.radians(aci); R = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]); taban = np.array(bicim(p)) + [0, -.004, 0]
        for w in o:
            for k in w.data.vertices: k.co = Vector(R @ np.array(k.co) + taban)
            s._ek(w, False)
        s.tuyler = o
    def koy(s, x, y, don=0., egik=0., yan=0., yat=0., ez=0.):
        """don: düşey eksen, egik: arkaya yaslanma, yan: yana yatma (derece); tabanı yere oturtur"""
        from mathutils import Matrix
        A = Matrix.Rotation(math.radians(don), 4, 'Z') @ Matrix.Rotation(-math.radians(yat), 4, 'X') @ Matrix.Shear('XY', 4, (0, math.tan(math.radians(egik)))) @ Matrix.Rotation(math.radians(yan), 4, 'Y'); z = min((A @ w.co).z for o in s.hepsi if o not in s.askilar for w in o.data.vertices); s.kok.matrix_world = Matrix.Translation((x, y, -z - ez)) @ A
        if ez:   # bez taban yere yaslanıp ezilir: [-ez, 3ez] aralığı [0, 3ez] aralığına sıkışır
            Q = s.kok.matrix_world; I = Q.inverted()
            for o in s.hepsi:
                if o in s.askilar: continue
                for w in o.data.vertices:
                    g = Q @ w.co
                    if g.z < 3 * ez: u = (g.z + ez) / (4 * ez); g.z = 3 * ez * (.25 * u + .75 * u ** 2) / 1. if u < 1 else g.z; g.y -= .020 * (1 - u) ** 2; w.co = I @ g
        for o in s.askilar:   # askı yere girmesin: dünya z'si 4 mm altına inen nokta yere serilir
            I = s.kok.matrix_world.inverted()
            for w in o.data.vertices:
                g = s.kok.matrix_world @ w.co
                if g.z < .012: g.z = .012 - (.012 - g.z) * .04; w.co = I @ g
if __name__ == '__main__':
    import sys
    cok, pos, ty = float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); c = Canta(cok, pos, bool(ty)); c.koy(0, 0, float(sys.argv[5]), 6 if not cok else 2); zem = M(hx('#B9AE9A'), .8); kutu((-4, -4, -.05), (4, 4, 0), zem); kutu((-4, .16, 0), (4, .2, 3), zem)
    kamera((0, -1.5, .5), (0, 0, .22), 62, 0, 5.6); isik('AREA', (-1.2, -1.2, 1.5), (0, 0, .2), 38, (1, .88, .74), .5); dunya((.55, .65, .8), .5); sc.render.resolution_x, sc.render.resolution_y = 1080, 1080; ciz(sys.argv[1])
