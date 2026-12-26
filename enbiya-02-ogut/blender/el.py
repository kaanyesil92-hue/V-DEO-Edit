"""Yakın plan: izleyicinin kendi kolu (POV). Bilek hedefe iki kemikli çözümle gider, avuç çite döner."""
import insanlar; from insanlar import *
J0 = None
def iskelet2(v, poz):
    """insan.iskelet + ('mat', M): kemiğe mutlak dönüş"""
    J = {k: v[i].mean(0) for k, i in I.Bm['joints'].items()}; R_, T_ = {}, {}
    def coz(k):
        if k in R_: return
        b = I.KM[k]; p = b.get('parent'); h = J[b['head']]
        if p: coz(p); r, t = R_[p], T_[p]
        else: r, t = np.eye(3), np.zeros(3)
        q = poz.get(k)
        if q is None: e = r
        elif q[0] == 'mat': e = q[1]
        elif q[0] == 'yon': e = I.hizala(r @ (J[I.SON.get(k, b['tail'])] - h), np.array(q[1])) @ r
        else: e = r; [e := I.dondur(a, math.radians(d)) @ e for _, a, d in q]
        R_[k] = e; T_[k] = (r @ h + t) - e @ h
    for k in I.KM: coz(k)
    return np.stack([R_[b['name']] for b in I.Bm['bones']]), np.stack([T_[b['name']] for b in I.Bm['bones']]), J, R_, T_
MD = lambda x, y, z: np.array([-x, z, y], float)   # sahne -> model yönü
def eksen(f, n): f = birim(f); n = birim(n - f * (n @ f)); return np.stack([f, n, np.cross(f, n)], 1)
class Kol:
    """bilek(hedef sahne koordinatı, kişi orijini ve yönü +y kabul) -> mesh. kivrim: parmak kıvrımı (derece)"""
    def __init__(s, gomlek, ten=(.52, .33, .23)):
        s.v = I.govde('young', 0); mt = mat(); s.o = None; s.g = gomlek; s.t = ten; h, a, F, pn = parcalar('outfit_male_casualsuit03.pack'); s.a = a; nv = len(s.v); W = np.zeros((nv, len(I.Bm['bones']))); wo = I.Ba['wOff'].astype(int); np.add.at(W, (np.repeat(np.arange(nv), np.diff(wo)), I.Ba['wBone'].astype(int)), I.Ba['wVal']); s.W = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
        r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); sc_ = [abs(s.v[p[0]][i] - s.v[p[1]][i]) / p[2] for i, p in enumerate(h['scale'])]; s.P = np.einsum('ij,ijk->ik', w, s.v[r]) + a['offsets'].reshape(-1, 3) * np.array(sc_); s.PW = np.einsum('ij,ijk->ik', w, s.W[r]); s.PW /= s.PW.sum(1, keepdims=True)
        kem = [i for i, b in enumerate(I.Bm['bones']) if b['name'].endswith('.R') and any(q in b['name'] for q in ('arm0', 'wrist', 'finger', 'metacarpal'))]; kg = s.PW[:, kem].sum(1) > .5; kt = s.W[:, kem].sum(1) > .5; U = I.yuzler(a['faceSizes'], a['faceUVs']); sil = np.zeros(nv, bool); sil[a['deleteVerts'].astype(int)] = True
        s.GF = [(f, u) for f, u, p in zip(F, U, pn) if not p and all(kg[q] for q in f)]; f = I.Ba['faceVerts'].reshape(-1, 4).astype(int); u = I.Ba['faceUVs'].reshape(-1, 4).astype(int); k = kt[f].all(1) & ~sil[f].any(1); s.TF = list(zip(f[k].tolist(), u[k].tolist())); s.uv = (a['uvs'].reshape(-1, 2), I.Ba['uvs'].reshape(-1, 2)); s.kur()
    def poz(s, B, avuc=(1, 0, 0), parmak=(0, .82, .57), kivrim=8., ac=1., bas=None):
        P = {'neck01': [('don', X, 0)]}; _, _, J, R_, T_ = iskelet2(s.v, P); h = lambda k: J[I.KM[k]['head']]; om = h('upperarm01.R'); di = h('lowerarm01.R'); bi = h('wrist.R'); a, b = np.linalg.norm(di - om), np.linalg.norm(bi - di); s.z0 = 0; hedef = np.array([-B[0], B[2], B[1]]) * 10 + s.kay
        d = hedef - om; L = min(np.linalg.norm(d), (a + b) * .995); u = birim(d); c = (a * a + L * L - b * b) / (2 * a * L); pole = MD(.25, -.35, -1); pole = birim(pole - u * (pole @ u)); dr = om + u * a * c + pole * a * math.sqrt(max(0, 1 - c * c)); P['upperarm01.R'] = ('yon', birim(dr - om)); P['lowerarm01.R'] = ('yon', birim(om + u * L - dr))
        f0 = h('finger3-1.R') - bi; n0 = np.cross(h('finger2-1.R') - bi, h('finger5-1.R') - bi); n0 = n0 if n0 @ MD(0, 0, -1) > 0 else -n0; P['wrist.R'] = ('mat', eksen(MD(*parmak), MD(*avuc)) @ eksen(f0, n0).T); Mw = P['wrist.R'][1]; ekn = np.cross(birim(MD(*avuc)), birim(MD(*parmak)))
        for i in range(2, 6):
            for j, q in ((1, .5), (2, 1.), (3, .7)): P[f'finger{i}-{j}.R'] = [('don', ekn, -(kivrim + (i - 3.5) * 1.5) * q)] + ([('don', MD(*avuc), (3.4 - i) * 4.5 * ac)] if j == 1 else [])
        if bas: P['finger1-1.R'] = [('don', MD(*avuc), bas[0]), ('don', MD(*parmak), bas[1])]; P['finger1-3.R'] = [('don', MD(*parmak), bas[2])]   # başparmak: avuç düzleminde açılma, öne kalkma, uç kıvrımı
        return iskelet2(s.v, P)[:2]
    def kur(s):
        ay = bpy.data.objects.new('kol', None); C.objects.link(ay); s.kok = ay; gm = doku_('surucu.jpg', 'surucu_n.jpg', s.g); tm = I.doku('ten_genc.jpg', rough=.5, Subsurface_Weight=.12, Subsurface_Radius=(.6, .25, .12), Subsurface_Scale=.012); tm.gurultu(900, None, .0004); s.z = min(s.v[:, 1]); s.kay = np.array([0, s.z, 0.]); R_, T_ = s.poz(np.array([.5, .4, 1.3]))
        s.Og = I.orgu('gomlek', I.BL(np.einsum('ij,jkl,il->ik', s.PW, R_, s.P) + s.PW @ T_), [f for f, _ in s.GF], [u for _, u in s.GF], s.uv[0], gm, 2); s.Ot = I.orgu('ten', I.BL(np.einsum('ij,jkl,il->ik', s.W, R_, s.v) + s.W @ T_), [f for f, _ in s.TF], [u for _, u in s.TF], s.uv[1], tm, 2)
        for o in (s.Og, s.Ot): o.parent = ay; o.location = (0, 0, -s.z * .1)
        q = s.Og.modifiers.new('k', 'SOLIDIFY'); q.thickness = .003
    def guncelle(s, yer, B, **k):
        s.kok.location = yer; R_, T_ = s.poz(np.asarray(B, float) - np.array([*yer]), **k)
        for o, V, W in ((s.Og, s.P, s.PW), (s.Ot, s.v, s.W)): o.data.vertices.foreach_set('co', I.BL(np.einsum('ij,jkl,il->ik', W, R_, V, optimize=True) + W @ T_).astype(np.float32).ravel()); o.data.update()
def doku_(renk, nrm, tint):
    m = I.doku(renk, nrm, .85, kab=1.); t = [n for n in m.N if n.type == 'TEX_IMAGE' and n.outputs[0].links and n.outputs[0].links[0].to_node == m.b][0]; bw = m.N.new('ShaderNodeRGBToBW'); m.L.new(t.outputs[0], bw.inputs[0]); r = m.rampa(bw.outputs[0], (.18, .52), (tuple(q * .45 for q in tint), tint)); m.L.new(r, m.b.inputs['Base Color']); m.gurultu(420, None, .0006); return m
