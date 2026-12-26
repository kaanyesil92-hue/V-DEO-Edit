"""Tarla ve sokaktan ortak parçalar: obek (lavanta), tas_yer (döşeme malzemesi), ev (kasaba evi). Pencerede yatay çıta yok (artı biçimi olmasın)."""
from ari import *
DAR = float(os.environ.get('DAR', 0))   # sokağı iki yandan bu kadar daraltır (m)
def obek(sd, MOR, LM, TOM=False):
    """lavanta öbeği (tarla.py ile aynı): MOR=False kuru"""
    R_ = np.random.default_rng(sd); n = 170 if MOR else 120; V, F, K = [], [], []
    def ekle(v, f, c): s = len(V); V.extend(v); F.extend([tuple(s + i for i in t) for t in f]); K.extend([c] * len(v))
    for i in range(n):
        az = R_.uniform(0, 7); eg = R_.beta(2, 1.6) * (.85 if MOR else 1.0); h = R_.uniform(.40, .60) * (1 if MOR else .95); d = np.array([math.cos(az), math.sin(az), 0]); sark = (.02 if MOR else R_.uniform(.02, .20)); p = [d * .05 * eg + d * eg * h * .75 * u ** 1.15 + np.array([0, 0, h * math.cos(eg * .6) * u - sark * u ** 4]) for u in np.linspace(0, 1, 7)]; yon_ = np.array([-math.sin(az), math.cos(az), 0]); g = .0022
        c = np.array((.10, .17, .055) if MOR else (.23, .165, .085)) * R_.uniform(.7, 1.25); v = [q_ + s * yon_ * g for q_ in p for s in (-1, 1)] + [q_ + s * d * g for q_ in p for s in (-1, 1)]; ekle(v, [(b_ + 2 * j, b_ + 2 * j + 1, b_ + 2 * j + 3, b_ + 2 * j + 2) for b_ in (0, 14) for j in range(6)], c)
        if not MOR and R_.random() < .10: continue
        T = p[-1] - p[-2]; T = T / np.linalg.norm(T); A_ = np.cross(T, [.3, .2, 1]); A_ /= np.linalg.norm(A_); B_ = np.cross(T, A_); Lb = R_.uniform(.085, .135) * (1 if MOR else .75); hal = 13 if MOR else 9; c0 = np.array((.25, .105, .42) if MOR else (.235, .150, .070)) * R_.uniform(.7, 1.35) + (np.array([.05, .0, .0]) * R_.random() if MOR else 0); c0 = np.array((.17, .24, .10)) * c0.sum() / .6 if TOM else c0
        for k in range(hal):
            u = k / (hal - 1); m_ = p[-1] + T * (u * Lb - .012); rr = (.0058 if TOM else .0098 if MOR else .0085) * math.sin(math.pi * (.18 + .74 * u)) + .002
            for t in range(6 if MOR else 4):
                if not MOR and R_.random() < .3: continue
                th = t * 2 * math.pi / (6 if MOR else 4) + k * .63; o_ = A_ * math.cos(th) + B_ * math.sin(th); q_ = m_ + o_ * rr; s_ = rr * .55; e_ = np.cross(T, o_); ekle([q_ - T * s_ * .9, q_ + e_ * s_, q_ + o_ * s_ * 1.1, q_ - e_ * s_, q_ + T * s_ * 1.7 + o_ * s_ * .5], [(0, 1, 2), (0, 2, 3), (4, 2, 1), (4, 3, 2), (0, 3, 1), (4, 1, 3)], c0 * (.75 + .5 * u) * R_.uniform(.8, 1.2))
    for i in range(420 if MOR else 260):   # dip yaprakları
        az = R_.uniform(0, 7); rr = R_.uniform(0, .20); h = R_.uniform(.10, .30); d = np.array([math.cos(az), math.sin(az), 0]); q0 = d * rr; e_ = np.array([-d[1], d[0], 0]) * .0055; q1 = q0 + d * h * .35 + [0, 0, h * (1 if MOR else .75)]; q2 = q1 + d * h * .22 + [0, 0, h * (.25 if MOR else -.15)]; ekle([q0 - e_, q0 + e_, q1 + e_, q1 - e_, q2], [(0, 1, 2, 3), (3, 2, 4)], np.array((.13, .19, .095) if MOR else (.25, .185, .105)) * R_.uniform(.6, 1.2))
    me = bpy.data.meshes.new('obek'); me.from_pydata([tuple(map(float, q)) for q in V], [], F); me.materials.append(LM.m); me.polygons.foreach_set('use_smooth', [True] * len(F)); a_ = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); K = np.asarray(K, float); a_.data.foreach_set('color', np.column_stack([K, np.ones(len(K))]).ravel()); return me
def tas_yer():
    # taş döşeme
    g = M((.2, .17, .13), .8); nn, ll = g.N, g.L; mp = nn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.85, 1.1, 1); ll.new(g.tc.outputs['Object'], mp.inputs[0]); vo = nn.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 8.8; vo.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vo.inputs['Vector']); mr = nn.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .12; mr.interpolation_type = 'SMOOTHSTEP'; ll.new(vo.outputs[0], mr.inputs[0])
    vc = nn.new('ShaderNodeTexVoronoi'); vc.inputs['Scale'].default_value = 8.8; vc.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vc.inputs['Vector']); bw = nn.new('ShaderNodeRGBToBW'); ll.new(vc.outputs['Color'], bw.inputs[0]); tas_ = g.rampa(bw.outputs[0], (.2, .8), ((.20, .155, .11), (.42, .345, .26))); mx = nn.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ll.new(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.075, .055, .038, 1); ll.new(tas_, mx.inputs[7]); ll.new(mx.outputs[2], g.b.inputs['Base Color']); g.gurultu(24, kab=.006); g.bump(mr.outputs[0], .014, .8)
    return g
badana = [(.80, .72, .58), (.72, .42, .24), (.62, .66, .62), (.84, .76, .64), (.70, .54, .34), (.50, .58, .62)]; ahsap = [M(c, .6).gurultu(5, (tuple(np.array(c) * .65), tuple(np.array(c) * 1.25)), .004, gerg=(9, 9, .6)) for c in ((.20, .095, .045), (.13, .075, .045), (.26, .14, .07))]; cam_ = M((.03, .045, .055), .06, Coat_Weight=.5); perde = M((.72, .66, .55), .8); kir = M((.42, .15, .07), .7).gurultu(9, ((.30, .09, .04), (.52, .22, .11)), .02); beyaz = M((.80, .76, .68), .6); tasm = M((.45, .39, .31), .85).gurultu(6, ((.33, .28, .22), (.55, .48, .38)), .02).gurultu(40, kab=.006)
yes = renkli(.6)
def saksi(x0, x1, y0, y1, z):
    if os.environ.get('SAKSI') == '0': return
    kutu((x0, y0, z), (x1, y1, z + .10), kir, .01); V, F, K = [], [], []
    for _ in range(420):
        c_ = np.array([rng.uniform(x0, x1), rng.uniform(y0, y1), z + .10]) + rng.normal(0, .05, 3) + [0, 0, rng.uniform(0, .20)]; R = rng.uniform(.018, .040); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * R; s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.55, .035, .045) if rng.random() < .30 else (.10, .22, .05)) * rng.uniform(.6, 1.3)] * 4
    boya(mesh('cicek', V, F, yes, smooth=False), K)
def ev(yan, i, y, geri=False):
    gen = rng.uniform(3.0, 3.9); y -= gen * geri; h1, h2 = 2.55 + rng.uniform(-.1, .2), 5.0 + rng.uniform(-.2, .7); X = 2.55 - DAR + rng.uniform(-.1, .15) + (.12 * max(i, 0) if yan < 0 else -.10 * max(i, 0)); c = badana[(i * 2 + (yan > 0) * 3) % 6]; m = M(c, .9).gurultu(1.6, (tuple(np.array(c) * .72), tuple(np.minimum(1, np.array(c) * 1.1))), .006).gurultu(14, kab=.008); a = ahsap[(i + (yan > 0)) % 3]; f = lambda p, q, y0, y1, z0, z1, mm, pah=0.: kutu((min(yan * p, yan * q), y0, z0), (max(yan * p, yan * q), y1, z1), mm, pah)
    f(X, X + 5, y, y + gen, 0, h2, m); f(X - .05, X, y, y + gen, 0, .42, tasm); f(X - .55, X + 5, y - .1, y + gen + .1, h2, h2 + .10, a); f(X - .62, X + 5, y - .1, y + gen + .1, h2 + .10, h2 + .20, kir)
    f(X - .06, X + .02, y + .35, y + 1.25, 0, 2.02, tasm); f(X - .075, X, y + .44, y + 1.16, .02, 1.93, a)           # kapı
    for k in (0, 1): f(X - .09, X, y + .50 + k * .33, y + .77 + k * .33, .25 , 1.75, ahsap[1], .01)
    y0, y1 = y + gen * .52, y + gen * .88; f(X - .05, X + .02, y0 - .07, y1 + .07, .88, 1.92, beyaz); f(X - .06, X, y0, y1, .95, 1.85, cam_); f(X - .075, X, (y0 + y1) / 2 - .025, (y0 + y1) / 2 + .025, .95, 1.85, beyaz)
    for s_, yk in ((-1, y0 - .07), (1, y1 + .07)): f(X - .10, X - .04, min(yk, yk + s_ * .36), max(yk, yk + s_ * .36), .90, 1.90, ahsap[(i + 1) % 3], .008)
    if i % 2 == 0 or yan > 0: P0, P1 = sorted((yan * (X - .30), yan * (X - .04))); saksi(P0, P1, y0, y1, .74)
    cy0, cy1 = y + gen * .16, y + gen * .84; f(X - .52, X, cy0, cy1, h1 + .12, h2 - .12, a, .01)                    # cumba
    for k in range(4):
        u0 = cy0 + .10 + k * (cy1 - cy0 - .2) / 4; u1 = u0 + (cy1 - cy0 - .2) / 4 - .10; f(X - .55, X - .5, u0 - .03, u1 + .03, h1 + .72, h2 - .42, beyaz); f(X - .56, X - .5, u0 + .01, u1 - .01, h1 + .76, h2 - .46, cam_); f(X - .562, X - .5, u0 + .01, u1 - .01, h1 + .76, h1 + 1.15, perde)
    for k in (0, 1): yy = cy0 + .15 + k * (cy1 - cy0 - .38); mesh('payanda', [(yan * X, yy, h1 - .42), (yan * (X - .5), yy, h1 + .12), (yan * X, yy, h1 + .12), (yan * X, yy + .08, h1 - .42), (yan * (X - .5), yy + .08, h1 + .12), (yan * X, yy + .08, h1 + .12)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (0, 2, 5, 3)], ahsap[1], smooth=False)
    return gen

def kuru_malz():
    m = renkli(.82, Sheen_Weight=.15); m.gurultu(90, kab=.004); m.gurultu(26, kab=.008); return m
def burusuk(c, a, b, n, R, V, F, K, renk, kiv=1.):   # kıvrılıp büzüşmüş ince kuru yaprak
    s = len(V); q = 6; sd = rng.uniform(0, 90)
    for i in range(q):
        for j in range(q):
            u, v = i / (q - 1) * 2 - 1, j / (q - 1) * 2 - 1; w = math.sqrt(max(0, 1 - .80 * u * u)) * (1 + .25 * fbm(u * 2 + sd, 3.)); h = kiv * (.55 * v * v + .30 * u * u) + .45 * fbm(u * 1.6 + sd, v * 1.6, 1.); V.append(c + (a * u + b * v * w * .60 + n * h) * R); K.append(np.array(renk) * (.78 + .5 * abs(v) + .35 * fbm(u * 3 + sd, v * 3, 7.)))
    F.extend([(s + i * q + j, s + i * q + j + 1, s + i * q + q + j + 1, s + i * q + q + j) for i in range(q - 1) for j in range(q - 1)])
def basak(x, y, egik, boy, z0, ol, V, F, K, olcek=1., yer=(0, 0, 0), kok=5., sira=19):
    """kurumuş lavanta başağı: sap + sıra sıra büzüşmüş çanaklar. olcek/yer: sahneye küçültüp koymak için"""
    ilk = len(V); G = lambda P: np.asarray(P, float) * olcek + np.array(yer)
    S_ = egri([(x, y, z0 - kok), (x + egik * .2, y, z0 - kok * .4), (x + egik * .5, y, z0), (x + egik, y + .05, z0 + boy)], 160); boru(G(np.vstack([S_[::8], S_[-1:]])), np.linspace(.046, .020, 21) * ol * olcek, M((.20, .150, .095), .85).gurultu(12 / olcek, ((.13, .10, .065), (.25, .195, .125)), .01 * olcek), n=80, k=10)
    P_ = S_[S_[:, 2] > z0 - .05]; T_ = nrm(np.gradient(P_, axis=0))
    for i in range(sira):
        u = i / (sira - 1); j = int(u * (len(P_) - 1)); T = T_[j]; A = nrm(np.cross(T, [.2, 1, .1])); B = np.cross(T, A); rr = (.20 * math.sin(math.pi * (.22 + .66 * u)) + .03) * ol
        for k in range(12):
            if rng.random() < .10: continue
            a = 2 * np.pi * k / 12 + i * .35 + rng.uniform(-.12, .12); o = A * math.cos(a) + B * math.sin(a); d = nrm(o * .95 + T * rng.uniform(.5, 1.3) + rng.normal(0, .10, 3)); A2 = nrm(np.cross(d, T)); B2 = np.cross(d, A2); c0 = P_[j] + o * rr * .30; L = rr * rng.uniform(.85, 1.25); R = rr * rng.uniform(.20, .27); sd = rng.uniform(0, 90); s = len(V); nu, nv = 8, 15; renk = np.array((.225, .160, .100) if rng.random() < .9 else (.215, .160, .165)) * rng.uniform(.65, 1.3)
            for p in range(nu):
                for q in range(nv):
                    t = p / (nu - 1); f = 2 * np.pi * q / nv; dis = max(0, t - .72) / .28; w = R * (.45 + 1.0 * math.sin(math.pi * min(1, t * 1.05) * .62)) * (1 + .22 * fbm(math.cos(f) * 2 + sd, math.sin(f) * 2, t * 3)) * (1 - .10 * math.cos(10 * f)); uz = t * L * (1 + dis * .30 * math.cos(5 * f)); V.append(c0 + d * uz + (A2 * math.cos(f) + B2 * math.sin(f)) * w * (1 - .35 * dis)); K.append(renk * (.55 + .75 * t))
            F.extend([(s + p * nv + q, s + p * nv + (q + 1) % nv, s + (p + 1) * nv + (q + 1) % nv, s + (p + 1) * nv + q) for p in range(nu - 1) for q in range(nv)])
            if rng.random() < .55: burusuk(c0 + d * L * 1.02, nrm(A2 + B2 * rng.normal(0, .5)), nrm(d + B2 * rng.normal(0, .5)), nrm(o + T * .4), rr * rng.uniform(.22, .36), V, F, K, np.array((.30, .215, .130)) * rng.uniform(.7, 1.25), 1.2)
    V[ilk:] = [G(v) for v in V[ilk:]]
