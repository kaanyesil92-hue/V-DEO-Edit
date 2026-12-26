"""Bal arısı modeli. Boyu 1 birim, +y'ye bakar, z yukarı. Göz ayrı çizilmez: baş koyu ve mat (tek göz kuralı).
ari(ad, ucus, tozlu) -> koleksiyon; koy(kol, yer, olcek, don) -> sahneye kopya"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../enbiya-04-alamet/blender'))
import ortak; from ortak import *
from mathutils import Euler
def renkli(rough=.6, **e):   # rengi nokta renginden alan malzeme
    m = M((.5, .5, .5), rough, **e); a = m.N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; m.L.new(a.outputs['Color'], m.b.inputs['Base Color']); return m
def boya(o, c): c = np.asarray(c, float); a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.column_stack([c, np.ones(len(c))]).ravel()); return o
def nrm(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def tuyler(P, Nn, L, renk, m, w=.0035, geri=.55, dagin=.35, yon=(0, -1, 0)):   # her tüy sivrilen ince şerit
    n = len(P); L = L * rng.uniform(.6, 1.15, n)[:, None]; d = nrm(Nn + np.array(yon) * geri + rng.normal(0, dagin, (n, 3))); s = nrm(np.cross(d, rng.normal(0, 1, (n, 3)))) * w; o_ = P + d * L * .55; u = P + d * L + np.array(yon) * L * .22
    V = np.stack([P - s, P + s, o_ + s * .7, o_ - s * .7, u], 1).reshape(-1, 3); b = np.arange(n) * 5; F = [t for k in b for t in ((k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4))]; me = bpy.data.meshes.new('tuy'); me.from_pydata(V.tolist(), [], [tuple(int(q) for q in t) for t in F]); o = bpy.data.objects.new('tuy', me); C.objects.link(o); me.materials.append(m.m)
    c = np.asarray(renk, float) * rng.uniform(.65, 1.25, (n, 1)); return boya(o, np.repeat(c, 5, 0) * np.tile([[.55], [.55], [.9], [.9], [1.15]], (n, 1)))
def elipsoit(c, r, nu=30, nv=44):
    a = np.linspace(-np.pi / 2, np.pi / 2, nu); t = np.arange(nv) / nv * 2 * np.pi; A, T = np.meshgrid(a, t, indexing='ij'); n = np.stack([np.cos(A) * np.cos(T), np.sin(A), np.cos(A) * np.sin(T)], -1).reshape(-1, 3); f = [(j * nv + (k + 1) % nv, j * nv + k, (j + 1) * nv + k, (j + 1) * nv + (k + 1) % nv) for j in range(nu - 1) for k in range(nv)]; return np.array(c) + n * r, nrm(n / r), f
def rast(c, r, n): q = nrm(rng.normal(0, 1, (n, 3))); return np.array(c) + q * r, nrm(q / np.array(r))
KU, KR = [0, .06, .22, .48, .74, .92, 1], [.05, .125, .185, .192, .145, .066, .004]
def karin(u, t):   # karın yüzeyi: u baştan sona, t çevre
    s = (u * 6) % 1.; R = np.interp(u, KU, KR) * (1 + .035 * s * (u < .97)); return np.stack([R * np.cos(t), -.135 - .62 * u, -.015 - .11 * u ** 1.7 + .9 * R * np.sin(t)], -1)
BAS_KIL = .86   # yandan görünen arıda 2: başın yanı da tüylü olur, koyu oval (göz gibi) kalmaz
KANAT_ARA, KANAT_ON, KANAT_KATLI = (-.35, .95), (.55, .52), (.10, .04)   # uçuşta çırpma aralığı, belirgin kanadın kalkması (ön, arka), katlı kanadın kalkması
POLEN, TOZ, TOZ_N, TOZ_R = (.86, .44, .03), (1., .62, .06), 1., 1.   # polen yükü ve toz rengi; tane sayısı ve boyu çarpanı
AMBER, KOYU = np.array([.62, .25, .025]), np.array([.022, .011, .006])
def kanat_mal(al):
    m = bpy.data.materials.new('kanat'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (.78, .66, .46, 1); b.inputs['Roughness'].default_value = .22; b.inputs['Alpha'].default_value = al; return m
def kanat(yan, kok, boy, en, acik, kalk, m, damar=None, geri=0.):
    """acik: gövdeyle açı (0 = arkaya katlı, pi/2 = yana açık), kalk: yukarı kalkma"""
    nu, nv = 26, 9; U, Vv = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); kr = en * np.sin(np.pi * np.clip(U, 0, 1) ** 1.25 * .93 + .07) ** .75 * (.35 + .65 * U ** .5); on = .05 * boy * np.sin(np.pi * U) ; X = U * boy; Y = on - Vv * kr; Z = .018 * np.sin(Vv * 7 + U * 3) * U + .05 * boy * np.sin(np.pi * U)
    def yer(X, Y, Z):
        a = np.pi / 2 - acik; x = X * math.cos(a) + Y * math.sin(a); y = -X * math.sin(a) + Y * math.cos(a); z = Z + np.hypot(x, y) * math.sin(kalk); x = x * math.cos(kalk); return np.stack([yan * (kok[0] + x), kok[1] + y, kok[2] + z], -1)
    o = mesh('kanat', yer(X, Y, Z).reshape(-1, 3), izgara(nu, nv), m); o.visible_shadow = damar is not None
    if damar:
        for vv, u1, r in ((0, .97, .0065), (.13, .90, .0038), (.40, .80, .0028), (.68, .66, .0024)):
            i = [np.argmin(abs(np.linspace(0, 1, nu) - q)) for q in np.linspace(0, u1, 9)]; j = int(round(vv * (nv - 1))); G_ = yer(X, Y, Z)[j, i]; boru(G_, np.linspace(r, r * .45, 9), damar, n=24, k=6)
        for u0, a_, b_ in ((.38, .13, .40), (.66, 0, .27), (.52, .40, .68)): i = int(u0 * (nu - 1)); G_ = yer(X, Y, Z); boru([G_[int(round(a_ * 8)), i], G_[int(round(b_ * 8)), min(nu - 1, i + 4)]], [.0024, .0020], damar, n=4, k=6)
def ari(ad, ucus=False, tozlu=False, tuy=1.):
    once = set(C.objects); sert = renkli(.38, Coat_Weight=.35, Coat_Roughness=.25); kil = renkli(.75, Sheen_Weight=.3); by = M((.028, .013, .007), .42, Coat_Weight=.2)
    U, T = np.meshgrid(np.linspace(0, 1, 97), np.arange(56) / 56 * 2 * np.pi, indexing='ij'); P = karin(U, T).reshape(-1, 3); s = (U.ravel() * 6) % 1; k = 1 / (1 + np.exp((s - .50 + .10 * np.sin(T.ravel()) ** 2 * 0) * 26)); k = k * np.where(U.ravel() > .82, .25, 1); k = np.clip(k - .5 * (np.sin(T.ravel()) < -.5), 0, 1); c = KOYU + (AMBER * (1 - .35 * U.ravel()[:, None]) - KOYU) * k[:, None]
    boya(mesh('karin', P, [(i * 56 + (q + 1) % 56, i * 56 + q, (i + 1) * 56 + q, (i + 1) * 56 + (q + 1) % 56) for i in range(96) for q in range(56)], sert), c)
    n = int(9000 * tuy); u = np.concatenate([rng.integers(0, 6, n) / 6 + rng.uniform(.0, .055, n), rng.uniform(.02, .97, n // 2)]); t = rng.uniform(0, 2 * np.pi, len(u)); u = np.clip(u, .01, .97); e = 1e-3; p = karin(u, t); Nn = np.stack([np.cos(t), np.zeros_like(t), np.sin(t)], -1); Nn[:, 1] = -(u - .45) * .8; tuyler(p, nrm(Nn), .036, (.55, .38, .17), kil, .0013, 1.25, .18)
    v, _, f = elipsoit((0, .02, 0), (.150, .175, .142)); boya(mesh('gogus', v, f, sert), np.tile([.035, .018, .009], (len(v), 1))); p, q = rast((0, .02, 0), (.150, .175, .142), int(30000 * tuy)); tuyler(p, q, .082, (.62, .36, .10) if not tozlu else (.78, .50, .12), kil, .0015, .5, .28)
    v, _, f = elipsoit((0, .245, -.035), (.118, .070, .108)); boya(mesh('bas', v, f, renkli(.7)), np.tile([.030, .016, .009], (len(v), 1))); p, q = rast((0, .245, -.035), (.118, .070, .108), int(8000 * tuy)); q_ = abs(q[:, 0]) < BAS_KIL; tuyler(p[q_], q[q_], .040, (.42, .26, .10), kil, .0013, .2, .3)
    for y in (-1, 1):
        boru([(y * .035, .29, .02), (y * .070, .35, .085), (y * .085, .385, .095), (y * .125, .47, .055), (y * .155, .535, .0)], [.0095, .009, .011, .0115, .009], by, n=26, k=10)
        K = ((.10, .11, -.09), (.20, .22, -.06), (.27, .27, -.16), (.31, .36, -.215)), ((.12, .01, -.10), (.27, .03, -.05), (.37, -.03, -.16), (.44, -.08, -.215)), ((.11, -.08, -.10), (.25, -.17, -.03), (.33, -.33, -.13), (.37, -.47, -.215))
        if ucus: K = ((.09, .11, -.10), (.13, .18, -.16), (.11, .11, -.24), (.10, .05, -.27)), ((.10, .0, -.11), (.17, -.02, -.20), (.15, -.12, -.27), (.14, -.18, -.30)), ((.09, -.09, -.11), (.17, -.20, -.18), (.17, -.38, -.27), (.16, -.50, -.31))
        for i, B in enumerate(K): boru([(y * a, b, c_) for a, b, c_ in B], [.026, .024 + .006 * (i == 2), .017, .009], by, n=26, k=10, basik=.8)
        pa = np.array(K[2][1]) * .45 + np.array(K[2][2]) * .55; p, q = rast((y * pa[0], pa[1], pa[2]), (.034, .06, .034), 500); tuyler(p, q, .03, (.25, .15, .07), kil, .002, .5)
        if tozlu: v, _, f = elipsoit((0, 0, 0), (.050, .080, .046), 18, 24); v = v * (1 + .16 * np.array([fbm(*(q * 34)) for q in v]))[:, None] + [y * (pa[0] + .012), pa[1], pa[2] + .012]; mesh('polen', v, f, M(POLEN, .85).gurultu(60, kab=.006))
    if tozlu:   # üstüne bulaşan çiçek tozu: iri taneler
        n1, n2 = int(900 * TOZ_N), int(700 * TOZ_N); p, q = rast((0, .02, 0), (.150, .175, .142), n1); u = rng.uniform(.03, .7, n2); t = rng.uniform(.2, np.pi - .2, n2); p = np.vstack([p + q * rng.uniform(.03, .085, (n1, 1)), karin(u, t) + np.stack([np.cos(t), 0 * t, np.sin(t)], -1) * .012]); R = rng.uniform(.0035, .0085, len(p)) * TOZ_R; O = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]); V = (p[:, None] + O * R[:, None, None]).reshape(-1, 3); F = [(k * 6 + a, k * 6 + b, k * 6 + c_) for k in range(len(p)) for a, b, c_ in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]; mesh('toz', V, F, M(TOZ, .8))
    dm = M((.10, .055, .025), .5)
    for y in (-1, 1):
        if ucus:   # hızlı kanat: üst üste saydam duruşlar
            for i, h in enumerate(np.linspace(*KANAT_ARA, 13)): m = kanat_mal(.040 + .020 * (i in (0, 12))); kanat(y, (.07, .06, .115), .74, .27, 1.42 + .10 * math.sin(i * .5), h, m); kanat(y, (.08, -.03, .10), .50, .22, 1.05 + .10 * math.sin(i * .5), h * .95, m)
            kanat(y, (.07, .06, .115), .74, .27, 1.46, KANAT_ON[0], kanat_mal(.16), dm); kanat(y, (.08, -.03, .10), .50, .22, 1.08, KANAT_ON[1], kanat_mal(.13), dm)
        else: kanat(y, (.055, .04, .135), .76, .26, .40, KANAT_KATLI[0], kanat_mal(.24), dm); kanat(y, (.065, -.04, .12), .52, .21, .30, KANAT_KATLI[1], kanat_mal(.20), dm)
    K_ = bpy.data.collections.new(ad)
    for o in [o for o in C.objects if o not in once]: K_.objects.link(o); C.objects.unlink(o)
    return K_
def koy(K, yer, olcek=1., don=(0, 0, 0)): e = bpy.data.objects.new(K.name, None); e.instance_type = 'COLLECTION'; e.instance_collection = K; C.objects.link(e); e.location = yer; e.scale = [olcek] * 3; e.rotation_euler = don; return e
if __name__ == '__main__':   # deneme karesi: solda uçan, sağda tozlu yürüyen
    r = sc.render; r.resolution_x, r.resolution_y = 1400, 900; kamera((0, -2.6, 2.2), (0, -.05, 0), 62, f=22); dunya((.75, .78, .8), .8); isik('SUN', (2, 1.5, 4), (0, 0, 0), 4, (1, .88, .7), .05); mesh('z', [(-9, -9, -.32), (9, -9, -.32), (9, 9, -.32), (-9, 9, -.32)], [(0, 1, 2, 3)], M((.33, .28, .2), .9))
    koy(ari('u', True), (-.62, 0, .15), 1, (.15, 0, 0)); koy(ari('t', False, True), (.75, 0, -.1), 1, (0, 0, -.5)); ciz(sys.argv[-1])
