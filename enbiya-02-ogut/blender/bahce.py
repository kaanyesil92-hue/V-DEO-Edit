"""Enbiyâ 2-3 v5 · 3B bahçe labirenti (Blender/Cycles). Metre; x sağ, y ileri (çıkış +y), z yukarı. Labirent planı src/maze.json (v4 ile aynı).
kur(yakin=[(x,y,r)...]) sahneyi kurar: çit, çakıl, çim, ağaçlar, güneş. yakin: sık yapraklı çit istenen bölgeler."""
import sys, os, json, math
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(H, '../../enbiya-07-bilene-sor/blender'), os.path.join(H, '../../enbiya-04-alamet/blender')]
import ortak; from ortak import *
MZ = json.load(open(os.path.join(H, '../src/maze.json'))); G = MZ['grid']; HU = 2.4; K = HU / G['pitch']; T = .62; BOY = 1.85
CX, CY = 540., G['y0'] + G['rows'] * G['pitch'] / 2
m2 = lambda x, y: ((x - CX) * K, (CY - y) * K)      # plan pikseli -> metre
YG, YC = -G['rows'] * HU / 2, G['rows'] * HU / 2    # giriş ve çıkış çizgisi
R = np.random.default_rng(5)
PUS = dict(renk=(1.0, .84, .62), a=14., b=135., en=1., us=1.7)
TASZ = .115
def pusla(m, k=1.):
    """uzaklıkla ılık sabah pusu: yalnız kamera ışınında"""
    N, L = m.N, m.L; o = N['Material Output']; s = o.inputs[0].links[0].from_socket; lp = N.new('ShaderNodeLightPath'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = PUS['a']; mr.inputs[2].default_value = PUS['b']; mr.inputs[4].default_value = PUS['en'] * k
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = PUS['us']; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*PUS['renk'], 1); mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Ray Length'], mr.inputs[0]); L.new(mr.outputs[0], pw.inputs[0]); L.new(pw.outputs[0], mu.inputs[0]); L.new(lp.outputs['Is Camera Ray'], mu.inputs[1]); L.new(mu.outputs[0], mx.inputs[0]); L.new(s, mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); return m
def yaprak_m(koyu, acik, parlak=.42, gecir=.35):
    m = M(koyu, parlak, Specular_IOR_Level=.4); a = m.N.new('ShaderNodeAttribute'); a.attribute_name = 'ton'; r = m.rampa(a.outputs['Fac'], (0., 1.), (koyu, acik)); m.L.new(r, m.b.inputs['Base Color'])
    tr = m.N.new('ShaderNodeBsdfTranslucent'); hs = m.N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.15; hs.inputs['Value'].default_value = 1.7; m.L.new(r, hs.inputs['Color']); m.L.new(hs.outputs[0], tr.inputs[0]); mx = m.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = gecir
    m.L.new(m.b.outputs[0], mx.inputs[1]); m.L.new(tr.outputs[0], mx.inputs[2]); m.L.new(mx.outputs[0], m.N['Material Output'].inputs[0]); return pusla(m)
def hiz_mesh(ad, V, F, m, ton=None):
    """üçgen dizisinden hızlı mesh; ton: yüz başına 0-1"""
    me = bpy.data.meshes.new(ad); V = np.asarray(V, np.float32).reshape(-1, 3); F = np.asarray(F, np.int32).reshape(-1, 3); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32))
    if ton is not None: at = me.attributes.new('ton', 'FLOAT', 'FACE'); at.data.foreach_set('value', np.asarray(ton, np.float32))
    me.update(calc_edges=True); me.materials.append(m.m); return me
def birim(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def yapraklar(P, Nn, boy, rg, sac=.75, ince=False, yukari=.35):
    """P noktalarına, Nn yönüne bakan katlı yapraklar -> V, F, ton"""
    n = len(P); nr = birim(Nn + rg.normal(0, sac, (n, 3)) * .8); d = rg.normal(0, 1, (n, 3)); d[:, 2] += yukari; d += Nn * .5; d = birim(d - nr * (d * nr).sum(1)[:, None]); s = np.cross(d, nr); L = (boy * rg.uniform(.65, 1.25, n))[:, None]; g = L * .30; kat = L * .10
    if ince:
        q = [P, P + d * L * .3 + s * g * .9 + nr * kat, P + d * L * .7 + s * g * .75 + nr * kat, P + d * L, P + d * L * .7 - s * g * .75 + nr * kat, P + d * L * .3 - s * g * .9 + nr * kat, P + d * L * .5]; V = np.stack(q, 1).reshape(-1, 3); f = np.array([(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)])
    else: V = np.stack([P, P + d * L * .45 + s * g + nr * kat, P + d * L, P + d * L * .45 - s * g + nr * kat], 1).reshape(-1, 3); f = np.array([(0, 1, 2), (0, 2, 3)])
    k = V.shape[0] // n; F = (np.arange(n)[:, None, None] * k + f[None]).reshape(-1, 3); return V, F, np.repeat(np.clip(rg.normal(.42, .24, n), 0, 1), len(f))
def cit_yuzey(n, uz, rg, kab=.035):
    """kesilmiş çitin yüzeyinden örnek: iki yan, üst, iki uç; köşeler yuvarlak"""
    A = np.array([uz * BOY, uz * BOY, uz * T, T * BOY, T * BOY]); k = rg.choice(5, n, p=A / A.sum()); u, v = rg.random(n), rg.random(n); P = np.zeros((n, 3)); N_ = np.zeros((n, 3))
    for i, (ax, s) in enumerate(((1, 1), (1, -1), (2, 1), (0, 1), (0, -1))):
        q = k == i; N_[q, ax] = s
        if ax == 1: P[q] = np.column_stack([(u[q] - .5) * uz, np.full(q.sum(), s * T / 2), v[q] * BOY])
        elif ax == 2: P[q] = np.column_stack([(u[q] - .5) * uz, (v[q] - .5) * T, np.full(q.sum(), BOY)])
        else: P[q] = np.column_stack([np.full(q.sum(), s * uz / 2), (u[q] - .5) * T, v[q] * BOY])
    r = .10; lim = np.array([uz / 2 - r, T / 2 - r, BOY - r]); C_ = np.clip(P, -lim, lim); C_[:, 2] = np.clip(P[:, 2], 0, BOY - r); d = P - C_; l = np.linalg.norm(d, axis=1); d = np.where(l[:, None] > 1e-6, d / np.maximum(l, 1e-6)[:, None], N_); P = C_ + d * r
    dal = np.array([fbm(p[0] * 2.3, p[1] * 2.3 + 7, p[2] * 2.3, 3) for p in P[:]]) if n < 60000 else np.zeros(n); return P + d * (dal[:, None] * kab + rg.normal(0, .012, (n, 1))), d
KOL = {}
def cit_karo(ad, n, boy, ince, m, cek, uz=HU + T):
    rg = np.random.default_rng(abs(hash(ad)) % 99 + 3); P, d = cit_yuzey(n, uz, rg); P2, d2 = cit_yuzey(n // 3, uz, rg); P = np.vstack([P, P2 - d2 * .05]); d = np.vstack([d, d2]); V, F, t = yapraklar(P, d, boy, rg, ince=ince); t[-len(t) // 4:] *= .45
    e = [(x, y, z) for x in (-uz / 2 + .06, uz / 2 - .06) for y in (-T / 2 + .06, T / 2 - .06) for z in (0, BOY - .06)]; f = [(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (1, 5, 7), (1, 7, 3)]; o = len(V); me = hiz_mesh(ad, np.vstack([V, e]), np.vstack([F, np.array(f) + o]), m, np.concatenate([t, np.zeros(len(f))])); me.materials.append(cek.m); mi = np.zeros(len(me.polygons), np.int32); mi[-len(f):] = 1; me.polygons.foreach_set('material_index', mi); return me
def cit_uzak(ad, m, uz=HU + T, ad_=.045):
    """uzaktan görünen çit: yaprak iriliğinde pürüzlü tek kabuk (iç içe yaprak yok, çok daha hızlı çizilir)"""
    rg = np.random.default_rng(abs(sum(map(ord, ad)))); cev = np.array([(-T / 2, z) for z in np.arange(0, BOY, ad_)] + [(y, BOY) for y in np.arange(-T / 2, T / 2, ad_)] + [(T / 2, z) for z in np.arange(BOY, -.01, -ad_)]); nx = int(uz / ad_); xs = np.linspace(-uz / 2, uz / 2, nx); nc = len(cev); V = np.zeros((nx, nc, 3)); V[..., 0] = xs[:, None]; V[..., 1:] = cev[None]
    lim = np.array([uz / 2 - .1, T / 2 - .1, BOY - .1]); P = V.reshape(-1, 3); Cc = np.clip(P, -lim, lim); Cc[:, 2] = np.clip(P[:, 2], 0, BOY - .1); d = birim(P - Cc); P = Cc + d * .1 + rg.normal(0, .017, P.shape) + d * rg.uniform(-.035, .03, (len(P), 1)); i = np.arange(nx * nc).reshape(nx, nc); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); F = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    e = []; VV = [P]; n0 = len(P)   # iki uç
    for sx in (-1, 1):
        gy, gz = np.meshgrid(np.arange(-T / 2 + .03, T / 2, ad_), np.arange(0, BOY - .02, ad_)); h, w = gy.shape; U = np.column_stack([np.full(gy.size, sx * uz / 2), gy.ravel(), gz.ravel()]) + rg.normal(0, .017, (gy.size, 3)); j = np.arange(h * w).reshape(h, w) + n0; q = np.stack([j[:-1, :-1], j[:-1, 1:], j[1:, 1:], j[1:, :-1]], -1).reshape(-1, 4); q = q if sx > 0 else q[:, ::-1]; e += [q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; VV.append(U); n0 += len(U)
    F = np.vstack([F] + e); t = np.clip(rg.normal(.36, .25, len(F)), 0, 1); return hiz_mesh(ad, np.vstack(VV), F, m, t)
def koy(me, yer, don=0., olcek=(1, 1, 1)): o = bpy.data.objects.new('k', me); C.objects.link(o); o.location = yer; o.rotation_euler = (0, 0, don); o.scale = olcek if hasattr(olcek, '__len__') else (olcek,) * 3; return o
def agac(ad, seed, m, gov, n=42000, r=2.3, h=6.2):
    rg = np.random.default_rng(seed); K_ = []   # yan yana binen kümeler: tepeden bakınca halka olmasın
    for i in range(46):
        u = rg.random() ** .8; a = rg.uniform(0, 6.28); g_ = math.sin(math.pi * min(1, .16 + u * .80)) ** .7; q = r * g_ * math.sqrt(rg.uniform(.25, 1)); K_.append((q * math.cos(a), q * math.sin(a) * .9, h * (.26 + .66 * u), rg.uniform(.6, 1.25) * r * .33))
    K_ = np.array(K_); k = rg.integers(0, len(K_), n); d = birim(rg.normal(0, 1, (n, 3))); P = K_[k, :3] + d * K_[k, 3:4] * np.clip(rg.normal(.95, .14, (n, 1)), .5, 1.3) * [1, 1, .82]; ic = np.zeros(n, bool)
    for j, c in enumerate(K_): ic |= (np.linalg.norm(P - c[:3], axis=1) < c[3] * .55) & (k != j)
    P, d = P[~ic], d[~ic]; V, F, t = yapraklar(P, d, .20, rg, sac=.9); me = hiz_mesh(ad, V, F, m, t); a = np.linspace(0, 6.28, 9)[:-1]; gv = [(math.cos(x) * q, math.sin(x) * q, z) for z, q in ((0, .24), (.5, .16), (h * .7, .09)) for x in a]; gf = [(j * 8 + i, j * 8 + (i + 1) % 8, (j + 1) * 8 + (i + 1) % 8, (j + 1) * 8 + i) for j in range(2) for i in range(8)]; g = mesh('govde', gv, gf, gov); C.objects.unlink(g); return me, g.data
def kur(yakin=(), cimb=(), aksam=False, agaclar=True, gunes=(-.66, .62, .84)):
    """gunes: güneşin bulunduğu yön. aksam: alacakaranlık (fısıltı sahnesi)"""
    if aksam: PUS.update(renk=(.05, .07, .15), a=8, b=90, en=.9)
    yp = yaprak_m((.022, .058, .012), (.150, .245, .036)); cek = pusla(M((.006, .012, .004), .95))
    uzak = [cit_uzak(f'cit{i}', yp) for i in range(4)]; yk = [cit_karo(f'yak{i}', 46000, .040, True, yp, cek) for i in range(3)] if len(yakin) else []
    for i, (x0, y0, x1, y1) in enumerate(MZ['walls']):
        (ax, ay), (bx, by) = m2(x0, y0), m2(x1, y1); c = ((ax + bx) / 2, (ay + by) / 2); L = yk if any(math.hypot(c[0] - q[0], c[1] - q[1]) < q[2] for q in yakin) else uzak; koy(L[i % len(L)], (*c, 0), (0 if abs(ay - by) < 1e-6 else math.pi / 2) + math.pi * (i // 3 % 2))
    # zemin: çakıl ve çim
    ck = M((.5, .4, .3), .95).gurultu(2.2, ((.40, .285, .185), (.60, .455, .31)), 0, (.3, .7)); nz = ck.N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 95; nz.inputs['Detail'].default_value = 4; ck.L.new(ck.tc.outputs['Object'], nz.inputs['Vector']); vo = ck.N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 42; ck.L.new(ck.tc.outputs['Object'], vo.inputs['Vector']); ck.bump(vo.outputs['Distance'], .012, .8); ck.bump(nz.outputs[0], .006, .7); pusla(ck)
    def alan(x0, y0, x1, y1, z, m): return mesh('alan', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, smooth=False)
    ex = m2(MZ['exit'][0], 0)[0]; W2 = G['cols'] * HU / 2; TER = (ex - 4.2, YC + 2.6, ex + 4.2, YC + 7.4)
    alan(-W2, YG, W2, YC, .012, ck); alan(-.95, YG - 24, .95, YG, .012, ck); alan(ex - .95, YC, ex + .95, TER[1], .012, ck)
    # çakıl taneleri: yakın bölgelere
    if len(yakin):
        cm = pusla(M((.5, .4, .3), .7).gurultu(30, ((.34, .25, .17), (.74, .62, .47)), 0, (.25, .75))); rg = np.random.default_rng(4); n = 5200; ik = np.array([(0, 0, 1), (1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0)], float); f = np.array([(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)]); a = rg.uniform(0, 6.28, n); b = rg.uniform(.004, .013, n) * rg.uniform(.6, 1.25, n)
        q = ik[None] * np.stack([b, b * rg.uniform(.6, 1, n), b * .75], 1)[:, None]; V = np.stack([q[..., 0] * np.cos(a)[:, None] - q[..., 1] * np.sin(a)[:, None], q[..., 0] * np.sin(a)[:, None] + q[..., 1] * np.cos(a)[:, None], q[..., 2]], -1) + np.column_stack([rg.uniform(-.6, .6, (n, 2)), np.full(n, .012)])[:, None]; me = hiz_mesh('tas', V, (np.arange(n)[:, None, None] * 5 + f[None]), cm); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        for i in range(-9, 10):
            for j in range(-26, 14):
                x, y = i * 1.2, j * 1.2
                if any(math.hypot(x - q[0], y - q[1]) < q[2] + 1.5 for q in yakin) and (YG < y < YC or abs(x) < .1):
                    for dx in ((-.36, .36) if y < YG else (0,)): koy(me, (x + dx, y, 0), 0)
    # taş avlu: tek tek döşenmiş dikdörtgen taşlar
    ts = M((.62, .54, .43), .8).gurultu(5, ((.33, .27, .195), (.50, .42, .32)), .004); oi = ts.N.new('ShaderNodeObjectInfo'); pusla(ts); rg = np.random.default_rng(8); y = TER[1]; alan(TER[0], TER[1], TER[2], TER[3], .02, cek)
    while y < TER[3] - .05:
        x = TER[0]; h = .8
        while x < TER[2] - .05: g = min(rg.uniform(.9, 1.5), TER[2] - x); g = TER[2] - x if TER[2] - x - g < .5 else g; kutu((x + .02, y + .02, 0), (x + g - .02, y + h - .02, .11 + rg.uniform(0, .008)), ts, .015, 2); x += g
        y += h
    ci = M((.10, .17, .03), .9).gurultu(.35, ((.050, .090, .015), (.092, .142, .026)), 0, (.3, .7)); nz = ci.N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 26; nz.inputs['Detail'].default_value = 5; nz.inputs['Roughness'].default_value = .75; ci.L.new(ci.tc.outputs['Object'], nz.inputs['Vector']); ci.bump(nz.outputs[0], .10, .8); wv = ci.N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .16; wv.inputs['Distortion'].default_value = .5; mp_ = ci.N.new('ShaderNodeMapping'); mp_.inputs['Rotation'].default_value = (0, 0, .5); ci.L.new(ci.tc.outputs['Object'], mp_.inputs[0]); ci.L.new(mp_.outputs[0], wv.inputs[0]); hs = ci.N.new('ShaderNodeHueSaturation'); esk = ci.b.inputs['Base Color'].links[0].from_socket; rr_ = ci.N.new('ShaderNodeMapRange'); rr_.inputs[1].default_value = .35; rr_.inputs[2].default_value = .65; rr_.inputs[3].default_value = .86; rr_.inputs[4].default_value = 1.12; ci.L.new(wv.outputs['Fac'], rr_.inputs[0]); ci.L.new(rr_.outputs[0], hs.inputs['Value']); ci.L.new(esk, hs.inputs['Color']); ci.L.new(hs.outputs[0], ci.b.inputs['Base Color']); pusla(ci); alan(-170, -170, 170, 190, 0, ci)
    cimb = [(q[0], q[1], 10.) for q in yakin] + list(cimb)
    if cimb:
        cm = yaprak_m((.040, .085, .012), (.17, .26, .045), .6, .4); n = 5200; rg = np.random.default_rng(2); P = np.column_stack([rg.uniform(-.77, .77, (n, 2)), np.zeros(n)]); a = rg.uniform(0, 6.28, n); h = rg.uniform(.035, .085, n); e = rg.uniform(-.03, .03, (n, 2)); s = np.column_stack([np.cos(a), np.sin(a), np.zeros(n)]) * .0045; tp = P + np.column_stack([e, h]); V = np.stack([P - s, P + s, tp], 1).reshape(-1, 3); ck_ = hiz_mesh('cim', V, np.arange(3 * n), cm, np.clip(rg.normal(.45, .25, n), 0, 1))
        for i in range(-24, 25):
            for j in range(-28, 36):
                x, y = i * 1.5, j * 1.5
                kk = max(1 - math.hypot(x - q[0], y - q[1]) / q[2] for q in cimb)
                if kk <= 0: continue
                boyz = min(1, .25 + kk * 2.2)
                if abs(x) < W2 + .4 and YG - .4 < y < YC + .4: continue
                if abs(x) < 1.6 and y < YG: [koy(ck_, (q, y, 0), 0, (.86, 1, boyz)) for q in ((1.60, -1.60) if not x else ())]; continue
                if TER[0] < x < TER[2] and TER[1] < y < TER[3]: continue
                if not x and YC < y < TER[1]: [koy(ck_, (ex + q, min(y, TER[1] - .7), 0), 0, (.86, 1, boyz)) for q in (1.60, -1.60)]; continue
                if YC < y < TER[1] and abs(abs(x) - 1.5) < .01: continue
                koy(ck_, (x, y, 0), R.integers(4) * math.pi / 2, (1, 1, boyz))
    if agaclar:
        ym = yaprak_m((.020, .050, .010), (.14, .20, .030), .5, .4); gv = pusla(M((.16, .10, .06), .9)); A = [agac(f'agac{i}', 20 + i, ym, gv, r=2.2 + .4 * i, h=6 + i * .8) for i in range(4)]; YER = []
        for x, y in [(-15.2, -14), (15.8, -12.5), (-16, -5), (16.4, -2.8), (-15.4, 5.5), (15.6, 7), (-15.8, 15), (16, 16.5), (-9, 22.5), (9.6, 23), (-4.8, 27.5), (5.2, 28), (0, 31), (-13, -21), (13.5, -22), (-8.5, -27)]: YER.append((x, y))
        for i in range(70): a = R.uniform(0, 6.28); q = R.uniform(36, 95); YER.append((q * math.cos(a), q * math.sin(a) + 2))
        for i, (x, y) in enumerate(YER):
            if abs(x) < 6 and y < YG - 6: continue
            s = R.uniform(.85, 1.2) * (1.5 if i > 15 else 1); d = R.uniform(0, 6.28); [koy(q, (x, y, 0), d, s) for q in A[i % 4]]
    # ışık
    g = Vector(gunes).normalized()
    if aksam: isik('SUN', g, (0, 0, 0), 3.4, (.50, .66, 1.), .06); dunya((.11, .17, .34), 1.9)
    else:
        isik('SUN', g, (0, 0, 0), 8.0, (1., .80, .56), .018); w = dunya((.5, .65, .95), 1.35); w.cycles.sampling_method = 'NONE'; nt = w.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); se = nt.nodes.new('ShaderNodeSeparateXYZ'); rm = nt.nodes.new('ShaderNodeValToRGB'); e = rm.color_ramp.elements; e[0].position = 0.; e[0].color = (.98, .80, .56, 1); e[1].position = .55; e[1].color = (.30, .47, .78, 1); q = e.new(.16); q.color = (.80, .78, .74, 1); nt.links.new(tc.outputs['Generated'], se.inputs[0]); nt.links.new(se.outputs[2], rm.inputs[0]); # ince bulutlar
        dv = nt.nodes.new('ShaderNodeVectorMath'); dv.operation = 'DIVIDE'; cb = nt.nodes.new('ShaderNodeCombineXYZ'); ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = .12; nt.links.new(se.outputs[2], ad.inputs[0]); [nt.links.new(ad.outputs[0], cb.inputs[i]) for i in range(3)]; nt.links.new(tc.outputs['Generated'], dv.inputs[0]); nt.links.new(cb.outputs[0], dv.inputs[1]); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 1.5, 0); mp.inputs['Rotation'].default_value = (0, 0, .5); nt.links.new(dv.outputs[0], mp.inputs[0]); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .58; nt.links.new(mp.outputs[0], nz.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .47; mr.inputs[2].default_value = .78; mr.inputs[4].default_value = .8; nt.links.new(nz.outputs[0], mr.inputs[0]); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(mr.outputs[0], mx.inputs[0]); nt.links.new(rm.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1.15, .98, .80, 1); nt.links.new(mx.outputs[2], nt.nodes['Background'].inputs[0])
def ayar(pct, spp):
    cy = sc.cycles; sc.render.resolution_percentage = pct; cy.samples = spp; cy.use_adaptive_sampling = False; cy.use_light_tree = False; cy.max_bounces = 2; cy.diffuse_bounces = 1; cy.debug_use_compact_bvh = False; cy.debug_use_spatial_splits = True; cy.glossy_bounces = 1; cy.transmission_bounces = 2; cy.transparent_max_bounces = 3; cy.sample_clamp_indirect = 4; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; cy.denoising_prefilter = 'FAST'; cy.use_fast_gi = True; cy.ao_bounces_render = 1; sc.render.use_persistent_data = True; sc.view_settings.exposure = float(os.environ.get('POZ', 0))
