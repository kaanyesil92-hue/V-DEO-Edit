"""Karede karede poz değiştirebilen insan. Kisi(renk, ...).poz(P) örgü noktalarını yerinde günceller (el.insan ile aynı deri hesabı).
yuru(faz): gerçek yürüyüş döngüsü; Yol: basan ayak yerde sabit kalacak biçimde ilerleme. kol(...): yalnız el ve gömlek kolu."""
from kapi import *
import el as E_, insan as IN
from mathutils import Matrix
giy = lambda ad: doku('../../../enbiya-18-anahtar/blender/doku/' + ad + '.jpg', 'surucu_n.jpg' if RENK[ad] == '03' else 'amca_n.jpg', .9)
RENK = dict(mavi='03', kahve='03', yesil='03', krem='03', antrasit='03', kiremit='03', gri='05', lacivert='05')
_PK = {}
def pk(f): _PK.setdefault(f, paket(f)); return _PK[f]
class Kisi:
    def __init__(s, renk, P, yasli=False, kilo=0., yer=(0, 0), don=0., tut=None):
        """tut: (nokta, J) -> bool; verilirse yalnız o noktalar kalır (ilk poza göre)"""
        yas = 'old' if yasli else 'young'; g, h, ayak = f'outfit_male_casualsuit{RENK[renk]}.pack', 'hair_short04.pack' if yasli else 'hair_short02.pack', 'shoes_shoes01.pack'
        v = s.v = govde(yas, kilo); nv = len(v); nb = len(KM); W = np.zeros((nv, nb), np.float32); wo = Ba['wOff'].astype(int); np.add.at(W, (np.repeat(np.arange(nv), np.diff(wo)), Ba['wBone'].astype(int)), Ba['wVal']); s.kat = []; sil = np.zeros(nv, bool); s.no = {k: i for i, k in enumerate(KM)}
        s.e = bpy.data.objects.new('insan', None); C.objects.link(s.e); L = []
        for f, m, sb in ((g, giy(renk), 1), (ayak, doku('ayakkabi.jpg', rough=.5), 0), (h, doku('sac_kir.png' if yasli else 'sac_koyu.png', rough=.6, alfa=True), 0)):
            b, a = pk(f); r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); q = [abs(v[p[0]][i] - v[p[1]][i]) / p[2] for i, p in enumerate(b['scale'])] if b.get('scale') else [1, 1, 1]
            Pn = np.einsum('ij,ijk->ik', w, v[r]) + a['offsets'].reshape(-1, 3) * np.array(q) * (1.3 if f == g else 1.); ww = np.einsum('ij,ijk->ik', w, W[r]); dv = a.get('deleteVerts')
            if dv is not None: sil[dv.astype(int)] = True
            L.append((f, Pn, ww, yuzler(a['faceSizes'], a['faceVerts']), yuzler(a['faceSizes'], a['faceUVs']), a['uvs'].reshape(-1, 2), m, sb))
        F = Ba['faceVerts'].reshape(-1, 4).astype(int); U = Ba['faceUVs'].reshape(-1, 4).astype(int); k = ~sil[F].any(1); L.append(('ten', v, W, F[k].tolist(), U[k].tolist(), Ba['uvs'].reshape(-1, 2), doku('ten_yasli.jpg' if yasli else 'ten_genc.jpg', rough=.5, Subsurface_Weight=.12), 1))
        s.R = s.T = None; s._coz(P); J = s._J(0.); V0 = {}
        for f, Pn, ww, *_ in L: V0[f] = BL(s._deri(Pn, ww))
        z0 = V0[ayak][:, 2].min(); J = s._J(z0); by, el_ = J['neck01'], [J[f'finger3-1.{y}'] for y in 'LR']
        for f, Pn, ww, Fy, Uy, uv, m, sb in L:
            Q = V0[f] - [0, 0, z0]
            if f == 'ten': t = ((Q[:, 2] > by[2] - .02) & (np.hypot(Q[:, 0] - by[0], Q[:, 1] - by[1]) < .125)) | (np.minimum(*[np.linalg.norm(Q - q, axis=1) for q in el_]) < .165)
            else: t = np.ones(len(Q), bool)
            if tut: t &= np.array([tut(f, p, J) for p in Q]) if t.any() else t
            if not t.any(): continue
            yk = [i for i, y in enumerate(Fy) if t[list(y)].all()]; kul = np.zeros(len(Q), bool); [kul.__setitem__(list(Fy[i]), True) for i in yk]; yeni = np.cumsum(kul) - 1
            o = orgu(f, Q[kul], [tuple(int(yeni[q]) for q in Fy[i]) for i in yk], [Uy[i] for i in yk], uv, m, sb); o.parent = s.e; s.kat.append((o, Pn[kul], ww[kul]))
        b, a = pk(ayak); s.ay = next((q[1], q[2]) for q in L if q[0] == ayak); s.e.location = (*yer, 0); s.e.rotation_euler = (0, 0, don); s.poz(P)
    def _coz(s, P): s.P = P; s.R, s.T = E_.iskelet(s.v, P)
    def _deri(s, P, w): w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); A = np.tensordot(w, s.R, (1, 0)); return np.einsum('ikl,il->ik', A, P) + w @ s.T
    def _J(s, z0): return {k: BL((s.R[i] @ s.v[Bm['joints'][b['head']]].mean(0) + s.T[i])[None])[0] - [0, 0, z0] for i, (k, b) in enumerate(KM.items())}
    def poz(s, P, z0=None):
        s._coz(P); s.z0 = BL(s._deri(*s.ay))[:, 2].min() if z0 is None else z0; s.J = s._J(s.z0)
        for o, Pn, w in s.kat: V = BL(s._deri(Pn, w)); V[:, 2] -= s.z0; o.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); o.data.update()
        return s
    def el(s, yan='R'): return tutus(s.J, yan)
def karis(A, B, t):
    """iki pozun arası: yön ve açı değerleri kendi türünde karıştırılır (iki pozda aynı sırada olmalı)"""
    O = {}
    for k in {**A, **B}:
        a, b = A.get(k), B.get(k); a, b = (([q] if isinstance(q[0], str) else q) if q else None for q in (a, b)); a = a or [(q[0], *((q[1], 0) if q[0] == 'don' else (0,) if q[0] != 'yon' else (q[1],))) for q in b]; b = b or [(q[0], *((q[1], 0) if q[0] == 'don' else (0,) if q[0] != 'yon' else (q[1],))) for q in a]; r = []
        for i in range(max(len(a), len(b))):
            p, q = (a[i] if i < len(a) else (b[i][0], *((b[i][1], 0) if b[i][0] == 'don' else (0,)))), (b[i] if i < len(b) else (a[i][0], *((a[i][1], 0) if a[i][0] == 'don' else (0,)))); assert p[0] == q[0], (k, p, q)
            r.append(('yon', tuple(nrm(nrm(np.array(p[1], float)) * (1 - t) + nrm(np.array(q[1], float)) * t))) if p[0] == 'yon' else (p[0], p[1], p[2] * (1 - t) + q[2] * t) if p[0] == 'don' else (p[0], p[1] * (1 - t) + q[1] * t))
        O[k] = r
    return O
GEV = [[28, 34, 20]] * 4; TUT = [[70, 80, 45]] * 4
def bacak(f, g=1.):
    """yürüyüş fazı f (0-1: sol topuk basışı 0); g adım büyüklüğü. Kalça, diz ve ayak bileği açıları ölçülmüş yürüyüş eğrilerinden."""
    P = {}; X = np.linspace(0, 1, 11)
    for y, k in (('L', 0.), ('R', .5)):
        p = (f + k) % 1.; ip = lambda Y: float(np.interp(p, np.linspace(0, 1, len(Y)), Y)); kal = ip([27, 23, 14, 4, -6, -12, -7, 9, 23, 29, 27]) * g; diz = 3 + ip([2, 13, 13, 7, 4, 10, 36, 56, 44, 14, 2]) * g; bil = ip([-8, 4, 2, -4, -8, -4, 22, 14, 0, -6, -8]) * g; s = -1 if y == 'L' else 1
        a, b = math.radians(kal), math.radians(kal - diz); P[f'upperleg01.{y}'] = [('yon', MH(s * .035, math.sin(a), -math.cos(a)))]; P[f'lowerleg01.{y}'] = [('yon', MH(s * .02, math.sin(b), -math.cos(b)))]; P[f'foot.{y}'] = [('don', (1, 0, 0), kal - diz + bil)]
    return P
def kollar(f, g=1., tut=None, bos=GEV):   # kollar bacakların tersine sallanır; yük taşıyan kol az sallanır
    P = {}
    for y, k in (('L', .5), ('R', 0.)):
        c = math.cos(2 * math.pi * (f + k)) * g * (.25 if tut == y else 1.); s = -1 if y == 'L' else 1; a = math.radians(2 + 17 * c); b = a + math.radians(9 + 9 * max(0, c + .3)); P[f'upperarm01.{y}'] = [('yon', MH(s * .15, math.sin(a), -math.cos(a)))]; P[f'lowerarm01.{y}'] = [('yon', MH(s * .06, math.sin(b), -math.cos(b)))]; P.update(kapat(y, TUT if tut == y else bos, ((8, 0), (10, 0), (10, 0))))
    return P
def yurur(f, g=1., tut=None): return {**bacak(f, g), **kollar(f, g, tut)}
class Yol:
    """adım döngüsünde gövdenin aldığı yol: yere basan ayak kaymasın"""
    def __init__(s, k, g=1., n=48):
        Y, Z = [], []
        for i in range(n + 1): k._coz(bacak(i / n, g)); J = k._J(0.); Y.append([J['foot.L'][1], J['foot.R'][1]]); Z.append([min(J['foot.L'][2], J['toe1-1.L'][2]), min(J['foot.R'][2], J['toe1-1.R'][2])])
        Y, Z = np.array(Y), np.array(Z); d = np.zeros(n); f = (np.arange(n) + .5) / n; sol = (f < .55); dY = -np.diff(Y, axis=0); w = np.clip((Z[:-1, 1] - Z[:-1, 0]) / .02 * .5 + .5, 0, 1); d = dY[:, 0] * w + dY[:, 1] * (1 - w); d = np.maximum(d, 0); s.u = np.concatenate([[0], np.cumsum(d)]); s.boy = s.u[-1]; s.n = n
    def __call__(s, f): return math.floor(f) * s.boy + float(np.interp(f % 1., np.linspace(0, 1, s.n + 1), s.u))
def kol(renk, P, yan='R', boy=.40, **k):
    """yalnız el ve gömlek kolu kalan kişi"""
    def tut(f, p, J):
        bl, dr = J[f'wrist.{yan}'], J[f'lowerarm01.{yan}']; q = dr - bl; w, b3, u, n, s_ = tutus(J, yan)
        if f == 'ten': return np.linalg.norm(p - (bl + u * .08)) < .135
        if not f.startswith('outfit'): return False
        t = (p - bl) @ q / (q @ q)
        if -.40 < t < 1.05 and np.linalg.norm(p - bl - q * t) < .085: return True
        om = J[f'upperarm01.{yan}'] - dr; t = (p - dr) @ om / (om @ om); return -.10 < t < .86 and np.linalg.norm(p - dr - om * t) < .10
    return Kisi(renk, P, tut=tut, **k)
def oturt(e, par, hedef):   # e'yi öyle taşır ki ona bağlı parçanın dünya matrisi hedef olsun
    bpy.context.view_layer.update(); e.matrix_world = hedef @ par.matrix_world.inverted() @ e.matrix_world; bpy.context.view_layer.update()
def mat(ex, ey, ez, yer, olc=1.): A = np.column_stack([ex, ey, ez]).astype(float) * olc; return Matrix([[*map(float, A[i]), float(yer[i])] for i in range(3)] + [[0, 0, 0, 1]])
def yum(t, a, b): x = min(1., max(0., (t - a) / (b - a))); return x * x * (3 - 2 * x)
def cik(t, a, b): x = min(1., max(0., (t - a) / (b - a))); return 1 - (1 - x) ** 3
