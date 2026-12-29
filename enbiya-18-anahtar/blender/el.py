"""İnsan modeline parmak pozu: ('bk', parmak yönüne dik eksende derece) = parmağı avuca doğru kapatır; ('yn', derece) = yana açar.
kapat(yan, [4 parmak x 3 boğum], [başparmak 3x(bükme, yan)]) poz sözlüğü döndürür. Yöne duyarsız: kol nereye uzanırsa uzansın çalışır."""
from anahtar import *
import insan as I_
from insan import *
_eski = I_.iskelet
def iskelet(v, poz):
    J = {k: v[i].mean(0) for k, i in Bm['joints'].items()}; R, T = {}, {}; bas = lambda k: J[KM[k]['head']]; uc = lambda k: J[KM[k]['tail']]
    def eksen(k):   # dinlenme pozunda: d parmak yönü, n avuç içi normali
        s = k[-1]; b2, b5, w = bas(f'finger2-1.{s}'), bas(f'finger5-1.{s}'), bas(f'wrist.{s}'); n = nrm(np.cross(b2 - w, b5 - w)) * (1 if s == 'R' else -1); d = nrm(uc(k) - bas(k)); return d, n
    def coz(k):
        if k in R: return
        b = KM[k]; p = b.get('parent'); h = J[b['head']]
        if p: coz(p); r, t = R[p], T[p]
        else: r, t = np.eye(3), np.zeros(3)
        e = np.eye(3); g = poz.get(k, []); g = [g] if g and isinstance(g[0], str) else g
        for q in g:
            if q[0] == 'yon': e = hizala(e @ r @ (J[SON.get(k, b['tail'])] - h), np.array(q[1])) @ e
            elif q[0] == 'don': e = dondur(q[1], math.radians(q[2])) @ e
            else:
                d, n = eksen(k); a = nrm(np.cross(d, n)) if q[0] == 'bk' else n if q[0] == 'yn' else d; e = e @ (r @ dondur(a, math.radians(q[1])) @ r.T)
        R[k] = e @ r; T[k] = (r @ h + t) - R[k] @ h
    for k in KM: coz(k)
    return np.stack([R[b['name']] for b in Bm['bones']]), np.stack([T[b['name']] for b in Bm['bones']])
I_.iskelet = iskelet
_insan = I_.insan
def insan(*a, **k):   # gömleğin altındaki ten silinir: kumaştan dışarı taşıp leke yapmasın; yalnız eller, boyun ve baş kalır
    e, J, X = _insan(*a, **k); by, el_ = J['neck01'], [J[f'finger3-1.{y}'] for y in 'LR']
    for o in e.children:
        if o.name.startswith('ten'):
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not ((v.co.z > by[2] - .02 and math.hypot(v.co.x - by[0], v.co.y - by[1]) < .125) or min(np.linalg.norm(np.array(v.co) - q) for q in el_) < .165)], context='VERTS'); bm.to_mesh(o.data); bm.free()
    return e, J, X
def kapat(yan, P, bp=((0, 0), (0, 0), (0, 0)), don=0):
    z = {f'finger{f}-{b}.{yan}': [('bk', P[f - 2][b - 1])] for f in range(2, 6) for b in (1, 2, 3)}; z.update({f'finger1-{b}.{yan}': [('yn', bp[b - 1][1]), ('bk', bp[b - 1][0])] for b in (1, 2, 3)}); return z
def tenli(ten='ten_genc.jpg'): return doku(ten, rough=.5, Subsurface_Weight=.12)
def tutus(J, yan='R'):   # elin yerel ekseni: u parmak yönü, n avuçtan dışarı, s başparmak tarafı
    w, b2, b3, b5 = (J[k] for k in (f'wrist.{yan}', f'finger2-1.{yan}', f'finger3-1.{yan}', f'finger5-1.{yan}')); u = nrm(b3 - w); s_ = b2 - b5; s_ = nrm(s_ - u * (s_ @ u)); n = nrm(np.cross(u, s_)) * (-1 if yan == 'R' else 1); return w, b3, u, n, s_
def tuttur(o, ex, ey, ez, yer, olcek):   # nesneyi verilen eksenlere oturtur
    from mathutils import Matrix
    A = np.column_stack([ex, ey, ez]) * olcek; o.matrix_world = Matrix([[*A[i], yer[i]] for i in range(3)] + [[0, 0, 0, 1]])
KALDIR = {'upperarm01.R': [('yon', MH(.16, .42, .88))], 'lowerarm01.R': [('yon', MH(-.10, .10, .98)), ('dn', float(os.environ.get('T1', 60)))], 'lowerarm02.R': [('dn', float(os.environ.get('T2', 60)))], 'wrist.R': [('dn', float(os.environ.get('T3', 45)))]}
SIKI = ([[float(q) for q in os.environ.get('SK', '-4,6,4').split(',')]] * 4, ((float(os.environ.get('B1', 14)), float(os.environ.get('B2', 30))), (float(os.environ.get('B3', 20)), float(os.environ.get('B4', 0))), (28, 0)))
def avuc(P, yan='R', hedef=(0, -1, 0)):   # önkol dönüşünü avuç hedefe bakacak biçimde çözer
    v = govde('young', 0); en = None; h = nrm(np.array(hedef, float))
    for t in range(-60, 261, 10):
        Q = {k: ([q for q in (g if isinstance(g, list) else [g]) if q[0] != 'dn']) for k, g in P.items()}
        for k, c in ((f'lowerarm01.{yan}', .30), (f'lowerarm02.{yan}', .40), (f'wrist.{yan}', .30)): Q.setdefault(k, []).append(('dn', t * c))
        R, T = iskelet(v, Q); J = {k: BL((R[i] @ v[Bm['joints'][b['head']]].mean(0) + T[i])[None])[0] for i, (k, b) in enumerate(KM.items())}; s = tutus(J, yan)[3] @ h
        if en is None or s > en[0]: en = (s, t, Q)
    print('avuc', round(en[0], 3), en[1]); return en[2]
def kaldiran(m, olcek=.20, **k):
    """anahtarı arkasındakilere gösteren kişi: avuç bize dönük"""
    P = avuc(dict(KALDIR), 'R', (.10, -1, .05)); P.update(kapat('R', *SIKI)); a = dict(sis=1.3, giysi_m=doku('../../../enbiya-18-anahtar/blender/doku/mavi.jpg', 'surucu_n.jpg', .9), ten='ten_genc.jpg', sac_m='sac_koyu.png'); a.update(k); e, J, X = insan('young', 'outfit_male_casualsuit03.pack', 'hair_short02.pack', P, **a)
    w, b3, u, n, s_ = tutus(J); A = anahtar(YANLIS, m); ex = nrm(u + s_ * .10); ey = -n; ez = np.cross(ex, ey); tuttur(A, ex, ey, ez, b3 + n * float(os.environ.get('KN', .042)) + ex * olcek * .52 + u * float(os.environ.get('KU', -.050)) - ez * olcek * .06, olcek); A.parent = e; return e, J, X, A, (w, b3, u, n, s_)
if __name__ == '__main__':
    ortak.SIS = None; e, J, X, A, (w, b3, u, n, s_) = kaldiran(altin()); print('BILEK', w, 'u', u, 'n', n, 's', s_)
    c = b3 + np.array([0, 0, .05]); KA = {'arka': (c[0], c[1] - 1.1, c[2]), 'on': (c[0], c[1] + 1.1, c[2]), 'sag': (c[0] + 1.1, c[1], c[2])}[os.environ.get('K', 'arka')]
    kamera(KA, c, 105, f=16); dunya((.6, .65, .75), .7); isik('AREA', (c[0] + 2, c[1] - 2, c[2] + 2), c, 90, (1, .9, .75), 1); isik('AREA', (c[0] - 2, c[1] + 1, c[2] + 1), c, 50, (.8, .9, 1), 1); ciz(sys.argv[-1])
