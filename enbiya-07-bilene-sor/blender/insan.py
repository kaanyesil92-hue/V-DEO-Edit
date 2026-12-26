"""Gerçek oranlı, giyimli insan (MakeHuman verisi, CC0: insan_veri/LISANS.txt). Yüzsüz kullanılır: kişi hep arkadan görünür, göz/kaş/diş eklenmez.
insan(yas, giysi, sac, poz) -> boş nesne (ayaklar z=0, +y'ye bakar). poz: {kemik: ('yon', (x,y,z)) | ('don', (x,y,z) eksen, derece)}; sıra kökten uca"""
from ari import *
import gzip, json, struct
VERI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'insan_veri/'); TUR = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint8Array': 'u1', 'Uint16Array': '<u2'}
def paket(f):
    b = gzip.decompress(open(VERI + f, 'rb').read()); n = struct.unpack_from('<I', b, 4)[0]; h = json.loads(b[8:8 + n]); return h['meta'], {a['name']: np.frombuffer(b, TUR[a['type']], a['length'], 8 + n + a['offset']) for a in h['arrays']}
Bm, Ba = paket('base.pack'); Hd = np.load(VERI + 'hedef.npz'); KM = {k['name']: k for k in Bm['bones']}
def govde(yas, kilo):
    v = Ba['positions'].reshape(-1, 3).astype(float).copy()
    for ad, w in ((f'caucasian-male-{yas}', 1.), ('universal-male-old-averagemuscle-maxweight', kilo)):
        if w: i = np.cumsum(Hd[ad + '|i'].astype(int)); d = np.cumsum(Hd[ad + '|d'].astype(np.int64), 0).astype(np.uint16).astype(np.int16) * .001; assert i.max() < len(v); v[i] += d * w
    return v
def dondur(a, t): a = nrm(np.asarray(a, float)); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K
def hizala(a, b): a, b = nrm(np.asarray(a, float)), nrm(np.asarray(b, float)); c = np.cross(a, b); s = np.linalg.norm(c); return np.eye(3) if s < 1e-6 else dondur(c, math.atan2(s, a @ b))
BL = lambda v: np.column_stack([-v[:, 0], v[:, 2], v[:, 1]]) * .1   # dm, y yukarı, +z'ye bakar -> m, z yukarı, +y'ye bakar
def iskelet(v, poz):
    J = {k: v[i].mean(0) for k, i in Bm['joints'].items()}; R, T = {}, {}
    def coz(k):
        if k in R: return
        b = KM[k]; p = b.get('parent'); h = J[b['head']]
        if p: coz(p); r, t = R[p], T[p]
        else: r, t = np.eye(3), np.zeros(3)
        e = np.eye(3)
        for q in ([poz[k]] if k in poz and isinstance(poz[k][0], str) else poz.get(k, [])): e = (hizala(e @ r @ (J[SON.get(k, b['tail'])] - h), np.array(q[1])) if q[0] == 'yon' else dondur(q[1], math.radians(q[2]))) @ e
        R[k] = e @ r; T[k] = (r @ h + t) - R[k] @ h
    for k in KM: coz(k)
    return np.stack([R[b['name']] for b in Bm['bones']]), np.stack([T[b['name']] for b in Bm['bones']])
SON = {f'{a}.{s}': f'{b}.{s}____head' for s in 'LR' for a, b in (('upperarm01', 'lowerarm01'), ('lowerarm01', 'wrist'), ('upperleg01', 'lowerleg01'), ('lowerleg01', 'foot'))}
def doku(renk, normal=None, rough=.8, alfa=False, kab=1., **e):
    m = M((.5, .5, .5), rough, **e); m.resim(VERI + renk)
    if alfa: t = [n for n in m.N if n.type == 'TEX_IMAGE'][0]; m.L.new(t.outputs['Alpha'], m.b.inputs['Alpha'])
    if normal: t = m.N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(VERI + normal); t.image.colorspace_settings.name = 'Non-Color'; m.L.new(m.tc.outputs['UV'], t.inputs[0]); q = m.N.new('ShaderNodeNormalMap'); q.inputs['Strength'].default_value = kab; m.L.new(t.outputs[0], q.inputs['Color']); m.nrm = q.outputs[0]; m.L.new(m.nrm, m.b.inputs['Normal'])
    return m
def yuzler(boy, f): i = np.concatenate([[0], np.cumsum(boy.astype(int))]).astype(int); return [tuple(int(q) for q in f[a:b]) for a, b in zip(i, i[1:])]
def orgu(ad, V, F, U, uv, m, sub):   # her yüz köşesinin kendi uv'si var
    F2 = [tuple(dict.fromkeys(f)) for f in F]; me = bpy.data.meshes.new(ad); me.from_pydata(V.tolist(), [], F2); o = bpy.data.objects.new(ad, me); C.objects.link(o); me.materials.append(m.m); l = me.uv_layers.new(); d = []
    for f, g, u in zip(F, F2, U):
        s = dict(zip(f, u)); d += [uv[s[k]] for k in g]
    l.data.foreach_set('uv', np.asarray(d, float).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    return o
def insan(yas, giysi, sac, poz, kilo=.0, giysi_m=None, ten='ten_yasli.jpg', sac_m='sac_kir.png', ayak='shoes_shoes01.pack', sub=1, sis=1.0):
    v = govde(yas, kilo); R, T = iskelet(v, poz); nv = len(v); W = np.zeros((nv, len(R))); wo = Ba['wOff'].astype(int); say = np.diff(wo); np.add.at(W, (np.repeat(np.arange(nv), say), Ba['wBone'].astype(int)), Ba['wVal'])
    def deri(P, w): w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); return np.einsum('ij,jkl,il->ik', w, R, P, optimize=True) + w @ T
    sil = np.zeros(nv, bool); O = []; yer = {}
    for f, m, s in ((giysi, giysi_m, sub), (ayak, doku('ayakkabi.jpg', rough=.5), 0), (sac, doku(sac_m, rough=.6, alfa=True) if sac else None, 0)):
        if not f: continue
        h, a = paket(f); r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); sc_ = [abs(v[p[0]][i] - v[p[1]][i]) / p[2] for i, p in enumerate(h['scale'])] if h.get('scale') else [1, 1, 1]
        P = np.einsum('ij,ijk->ik', w, v[r]) + a['offsets'].reshape(-1, 3) * np.array(sc_) * (sis if f == giysi else 1.); Q = deri(P, np.einsum('ij,ijk->ik', w, W[r])); dv = a.get('deleteVerts')
        if dv is not None: sil[dv.astype(int)] = True
        yer[f] = Q
        O.append((f, Q, yuzler(a['faceSizes'], a['faceVerts']), yuzler(a['faceSizes'], a['faceUVs']), a['uvs'].reshape(-1, 2), m, s))
    G = deri(v, W); F = Ba['faceVerts'].reshape(-1, 4).astype(int); U = Ba['faceUVs'].reshape(-1, 4).astype(int); k = ~sil[F].any(1); F, U = F[k], U[k]; O.append(('ten', G, F.tolist(), U.tolist(), Ba['uvs'].reshape(-1, 2), doku(ten, rough=.55, Subsurface_Weight=.08), 1))
    e_ = bpy.data.objects.new('insan', None); C.objects.link(e_); z0 = min(BL(yer[ayak])[:, 2]) if ayak else 0
    for ad, V, F, U, uv, m, s in O: V = BL(V); V[:, 2] -= z0; o = orgu(ad, V, F, U, uv, m, s); o.parent = e_
    e_['boy'] = float(BL(G)[:, 2].max() - z0); J = {k: BL((R[i] @ v[Bm['joints'][b['head']]].mean(0) + T[i])[None])[0] - [0, 0, z0] for i, (k, b) in enumerate(KM.items())}; TP = BL((R[list(KM).index('head')] @ v[Bm['joints']['head____tail']].mean(0) + T[list(KM).index('head')])[None])[0] - [0, 0, z0]
    return e_, J, dict(bas=TP, R={k: R[i] for i, k in enumerate(KM)})
MH = lambda x, y, z: (-x, z, y)   # sahne yönü -> model yönü
if __name__ == '__main__':
    ortak.SIS = None; e, J, X = insan('old', 'outfit_male_casualsuit05.pack', 'hair_short04.pack', {'upperarm01.R': ('yon', MH(.35, .92, .10)), 'lowerarm01.R': ('yon', MH(.25, .96, .12)), 'upperarm01.L': ('yon', MH(-.22, .02, -.97)), 'lowerarm01.L': ('yon', MH(-.10, .42, -.9)), 'neck01': ('don', (0, 1, 0), -8)}, kilo=.35, giysi_m=doku('amca.jpg', 'amca_n.jpg', .9))
    print('boy', e['boy'], {k: J[k].round(2).tolist() for k in ('head', 'wrist.R', 'wrist.L', 'foot.L')}, X['bas'])
    kamera((.9, -3.2, 1.6), (0, 0, .95), 50); dunya((.7, .75, .85), .6); isik('SUN', (3, -2, 4), (0, 0, 0), 4, (1, .85, .65), .05); mesh('yer', [(-5, -5, 0), (5, -5, 0), (5, 9, 0), (-5, 9, 0)], [(0, 1, 2, 3)], M((.4, .37, .33), .9), smooth=False); ciz(sys.argv[-1])
