"""Yürüyen insanlar: MakeHuman gövdesinden (CC0) pozlanmış, tek parça meshler; renkler nesne özelliğinden (gomlek, pant, sac)."""
import bahce; from bahce import *
import insan as I
def don(ad, *q): return [('don', a, d) for a, d in q]
X = (1, 0, 0); Y = (0, 1, 0); Z = (0, 0, 1)
def yuru(f, tur='yuru', el=0):
    """f: 0-1 adım evresi (0: sağ topuk basar). tur: yuru | kos | dur. el: sağ el sağdaki çitte"""
    A = dict(yuru=(24, 4, 6, 50, 4, 22, 18), kos=(36, 12, 22, 78, 14, 38, 82), dur=(0, 0, 3, 0, 0, 0, 12))[tur]; hip, ofs, diz0, diz, egim, kol, dir_ = A; P = {}
    for s, e in (('R', 0), ('L', .5)):
        u = (f + e) % 1; h = hip * math.cos(2 * math.pi * u) + ofs; k = diz0 + diz * math.exp(-((u - .72) / .125) ** 2) + (10 if tur != 'dur' else 0) * math.exp(-((u - .14) / .1) ** 2)
        ay = np.interp(u, [0, .1, .40, .60, .78, .92, 1], [-14, 0, 0, 38, 25, -10, -14]) * (tur != 'dur')
        P[f'upperleg01.{s}'] = [('don', X, -h)]; P[f'lowerleg01.{s}'] = [('don', X, k)]; P[f'foot.{s}'] = [('don', X, h - k + ay)]
        w = kol * math.cos(2 * math.pi * (u + .5)) if tur != 'dur' else 0; w = math.radians(w); y = -1 if s == 'R' else 1
        P[f'upperarm01.{s}'] = ('yon', (y * .16, -math.cos(w), math.sin(w))); q = w + math.radians(dir_ + (8 if w > 0 else 0)); P[f'lowerarm01.{s}'] = ('yon', (y * .04, -math.cos(q), math.sin(q)))
    if el:   # 0-1: kol yandan çite uzanır
        for b, h in (('upperarm01.R', (-.66, -.50, .52)), ('lowerarm01.R', (-.60, .02, .80))): P[b] = ('yon', tuple(birim((1 - el) * np.array(P[b][1]) + el * np.array(h))))
        P['wrist.R'] = [('don', Z, 78 * el), ('don', X, -35 * el)]
    t = 7 * math.cos(2 * math.pi * f) * (tur != 'dur'); P['spine03'] = [('don', Y, t), ('don', X, egim)]; P['spine05'] = [('don', Y, -t * .6)]; P['neck01'] = [('don', Y, -t), ('don', X, -egim * .6)]; return P
_L = {}
def parcalar(pack):
    """gömlek/pantolon ayrımı: bağlı parçalar; bileğe inen parça pantolondur"""
    if pack in _L: return _L[pack]
    h, a = I.paket(pack); F = I.yuzler(a['faceSizes'], a['faceVerts']); r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); v = I.govde('young', 0); P = np.einsum('ij,ijk->ik', w, v[r]); p = np.arange(len(P))
    def bul(i):
        while p[i] != i: p[i] = p[p[i]]; i = p[i]
        return i
    for f in F:
        for q in f[1:]: p[bul(q)] = bul(f[0])
    k = np.array([bul(i) for i in range(len(P))]); alt = {c: P[k == c, 1].min() for c in set(k)}; mn_ = P[:, 1].min(); s = P[:, 1].max() - mn_; _L[pack] = (h, a, F, np.array([alt[k[f[0]]] < mn_ + .25 * s for f in F])); return _L[pack]
MAT = {}
def mat():
    if MAT: return MAT
    def oz(m, ad): a = m.N.new('ShaderNodeAttribute'); a.attribute_type = 'OBJECT'; a.attribute_name = ad; m.L.new(a.outputs['Color'], m.b.inputs['Base Color']); return m
    MAT['ten'] = pusla(oz(M((.5, .33, .24), .55), 'ten')); g = oz(M((.5, .5, .5), .85, Sheen_Weight=.25), 'gomlek'); g.gurultu(16, None, .012); MAT['gomlek'] = pusla(g); p = oz(M((.1, .1, .1), .9), 'pant'); p.gurultu(20, None, .008); MAT['pant'] = pusla(p); MAT['ayak'] = pusla(M((.09, .07, .055), .5)); MAT['sac'] = pusla(oz(M((.05, .035, .025), .55), 'sac')); return MAT
def poz_mesh(ad, poz, pack='outfit_male_casualsuit03.pack', sac='hair_short02.pack', kilo=0., sub=0, bassiz=False, kaldir=0., ortu=False):
    mt = mat(); v = I.govde('young', kilo); R_, T_ = I.iskelet(v, poz); nv = len(v); W = np.zeros((nv, len(R_))); wo = I.Ba['wOff'].astype(int); np.add.at(W, (np.repeat(np.arange(nv), np.diff(wo)), I.Ba['wBone'].astype(int)), I.Ba['wVal']); sil = np.zeros(nv, bool); VS, FS, MS = [], [], []; no = 0
    def deri(P, w): w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); return np.einsum('ij,jkl,il->ik', w, R_, P, optimize=True) + w @ T_
    z0 = 0
    for f, mi in ((pack, None), ('shoes_shoes01.pack', 3), (sac, 4)):
        if not f: continue
        h, a, F, pn = parcalar(f); r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); s = [abs(v[p[0]][i] - v[p[1]][i]) / p[2] for i, p in enumerate(h['scale'])]; P = np.einsum('ij,ijk->ik', w, v[r]) + a['offsets'].reshape(-1, 3) * np.array(s); Q = I.BL(deri(P, np.einsum('ij,ijk->ik', w, W[r])))
        if len(a['deleteVerts']) and f != sac: sil[a['deleteVerts'].astype(int)] = True
        if mi == 3: z0 = Q[:, 2].min()
        VS.append(Q); FS += [tuple(int(q) + no for q in dict.fromkeys(x)) for x in F]; MS += [(2 if q else 1) for q in pn] if mi is None else [mi] * len(F); no += len(Q)
    F = I.Ba['faceVerts'].reshape(-1, 4).astype(int); F = F[~sil[F].any(1)]
    if bassiz: F = F[(v[F][:, :, 1].min(1) < I.Bm['joints'] and True) if False else (v[F][:, :, 1].mean(1) < v[I.Bm['joints'][I.KM['neck01']['head']]].mean(0)[1])]
    VS.append(I.BL(deri(v, W))); FS += [tuple(int(q) + no for q in dict.fromkeys(x)) for x in F]; MS += [0] * len(F); V = np.vstack(VS); V[:, 2] += kaldir - z0
    if ortu: zz = V[:, 2].max() - .27; MS = [4 if m == 0 and V[list(f), 2].min() > zz and abs(V[list(f), 0]).max() < .14 else m for f, m in zip(FS, MS)]   # kameraya dönük baş: yüz yerine saç
    me = bpy.data.meshes.new(ad); me.from_pydata(V.tolist(), [], FS); [me.materials.append(mt[k].m) for k in ('ten', 'gomlek', 'pant', 'ayak', 'sac')]; me.polygons.foreach_set('material_index', np.array(MS, np.int32)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me['bilek'] = [float(q) for q in I.BL((R_[list(I.KM).index('wrist.R')] @ v[I.Bm['joints'][I.KM['wrist.R']['head']]].mean(0) + T_[list(I.KM).index('wrist.R')])[None])[0] - np.array([0, 0, z0 - kaldir])]; me['bas'] = float(V[:, 2].max()); return me
NF = 20; DON = {}
def dongu(tur, el, tip, ortu=False):
    el = round(float(el) * 4) / 4; k = (tur, el, tip, ortu)
    if k not in DON:
        pk, sc_, kl = (('outfit_male_casualsuit03.pack', 'hair_short02.pack', 0.), ('outfit_male_casualsuit05.pack', 'hair_short04.pack', .3))[tip]; n = 1 if tur == 'dur' else NF
        DON[k] = [poz_mesh(f'{k}{i}', yuru(i / n, tur, el), pk, sc_, kl, kaldir=.05 * abs(math.sin(2 * math.pi * (i / n + .12))) if tur == 'kos' else 0, ortu=ortu) for i in range(n)]
    return DON[k]
ADIM = dict(yuru=1.45, kos=2.5, dur=1.)
class Kisi:
    def __init__(s, gomlek, pant, sac, ten, tip=0, olcek=1.): s.tip = tip; s.o = bpy.data.objects.new('kisi', dongu('dur', False, tip)[0]); C.objects.link(s.o); s.o.scale = (olcek,) * 3; s.ol = olcek; s.renk(gomlek=gomlek, pant=pant, sac=sac, ten=ten)
    def renk(s, **k):
        for a, c in k.items(): s.o[a] = [float(q) for q in c]
    def poz(s, x, y, aci, yol, tur='yuru', el=0): d = dongu(tur, el, s.tip, math.sin(aci) < -.2); s.o.data = d[int(yol / ADIM[tur] / s.ol * len(d)) % len(d)]; s.o.location = (x, y, .012); s.o.rotation_euler = (0, 0, aci - math.pi / 2)
class Yol:
    """köşeleri yuvarlatılmış yol; at(s) -> x, y, yön"""
    def __init__(s, P, r=.42, dn=.04):
        P = [np.array(p, float) for p in P]; Q = [P[0]]
        for a, b, c in zip(P, P[1:], P[2:]):
            q = min(r, np.linalg.norm(b - a) / 2, np.linalg.norm(c - b) / 2); u, w = b + birim(a - b) * q, b + birim(c - b) * q
            for t in np.linspace(0, 1, 9): Q.append((1 - t) ** 2 * u + 2 * t * (1 - t) * b + t * t * w)
        Q.append(P[-1]); Q = np.array(Q); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); k = np.concatenate([[True], np.diff(d) > 1e-6]); s.Q, s.d, s.L = Q[k], d[k], d[-1]
    def at(s, u): u = min(max(u, 0), s.L); x, y = (np.interp(u, s.d, s.Q[:, i]) for i in (0, 1)); a = max(0, u - .18); b = min(s.L, u + .18); p, q = (np.array([np.interp(z, s.d, s.Q[:, i]) for i in (0, 1)]) for z in (a, b)); return x, y, math.atan2(q[1] - p[1], q[0] - p[0])
