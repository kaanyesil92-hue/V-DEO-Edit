"""Sokak filmi (kamera sabit). python sokak_film.py gec|dur|kol KLASOR [ilk son]
gec: araba önümüzden geçip uzaklaşır · dur: üçüncü turda ihtiyarın hizasında durur, fren lambası yanar · kol: ihtiyar bastonuyla değil eliyle yolu gösterir"""
from ari import *
MOD, OUT = sys.argv[1:3]; ortak.SIS = ((.86, .66, .47), 9, 60, .85); r = sc.render
kamera((0, -4.3, 1.62), (0, 5, 1.62), 40, -.235, f=2.6, odak=4.6)
w = dunya((1, 1, 1), 1); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (.98, .70, .46, 1); e[1].color = (.24, .42, .62, 1); e[1].position = .55; q = e.new(.20); q.color = (.78, .66, .58, 1); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .85
isik('SUN', (1.35, -3.4, 2.7), (0, 0, 0), 5.6, (1, .80, .56), .03); isik('AREA', (-2, -4.5, 4), (0, 0, 1), 60, (.85, .9, 1), 3)
# taş döşeme
g = M((.2, .17, .13), .8); nn, ll = g.N, g.L; mp = nn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.85, 1.1, 1); ll.new(g.tc.outputs['Object'], mp.inputs[0]); vo = nn.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 8.8; vo.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vo.inputs['Vector']); mr = nn.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .12; mr.interpolation_type = 'SMOOTHSTEP'; ll.new(vo.outputs[0], mr.inputs[0])
vc = nn.new('ShaderNodeTexVoronoi'); vc.inputs['Scale'].default_value = 8.8; vc.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vc.inputs['Vector']); bw = nn.new('ShaderNodeRGBToBW'); ll.new(vc.outputs['Color'], bw.inputs[0]); tas_ = g.rampa(bw.outputs[0], (.2, .8), ((.20, .155, .11), (.42, .345, .26))); mx = nn.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ll.new(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.075, .055, .038, 1); ll.new(tas_, mx.inputs[7]); ll.new(mx.outputs[2], g.b.inputs['Base Color']); g.gurultu(24, kab=.006); g.bump(mr.outputs[0], .014, .8)
mesh('yer', [(-20, -6, 0), (20, -6, 0), (20, 70, 0), (-20, 70, 0)], [(0, 1, 2, 3)], g, smooth=False)
# evler: badanalı alt kat, ahşap cumbalı üst kat, kiremit saçak
badana = [(.80, .72, .58), (.72, .42, .24), (.62, .66, .62), (.84, .76, .64), (.70, .54, .34), (.50, .58, .62)]; ahsap = [M(c, .6).gurultu(5, (tuple(np.array(c) * .65), tuple(np.array(c) * 1.25)), .004, gerg=(9, 9, .6)) for c in ((.20, .095, .045), (.13, .075, .045), (.26, .14, .07))]; cam_ = M((.03, .045, .055), .06, Coat_Weight=.5); perde = M((.72, .66, .55), .8); kir = M((.42, .15, .07), .7).gurultu(9, ((.30, .09, .04), (.52, .22, .11)), .02); beyaz = M((.80, .76, .68), .6); tasm = M((.45, .39, .31), .85).gurultu(6, ((.33, .28, .22), (.55, .48, .38)), .02).gurultu(40, kab=.006)
yes = renkli(.6)
def saksi(x0, x1, y0, y1, z):
    kutu((x0, y0, z), (x1, y1, z + .10), kir, .01); V, F, K = [], [], []
    for _ in range(420):
        c_ = np.array([rng.uniform(x0, x1), rng.uniform(y0, y1), z + .10]) + rng.normal(0, .05, 3) + [0, 0, rng.uniform(0, .20)]; R = rng.uniform(.018, .040); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * R; s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.55, .035, .045) if rng.random() < .30 else (.10, .22, .05)) * rng.uniform(.6, 1.3)] * 4
    boya(mesh('cicek', V, F, yes, smooth=False), K)
for yan in (-1, 1):
    y = -3.6
    for i in range(9):
        gen = rng.uniform(3.0, 3.9); h1, h2 = 2.55 + rng.uniform(-.1, .2), 5.0 + rng.uniform(-.2, .7); X = 2.55 + rng.uniform(-.1, .15) + (.12 * i if yan < 0 else -.10 * i); c = badana[(i * 2 + (yan > 0) * 3) % 6]; m = M(c, .9).gurultu(1.6, (tuple(np.array(c) * .72), tuple(np.minimum(1, np.array(c) * 1.1))), .006).gurultu(14, kab=.008); a = ahsap[(i + (yan > 0)) % 3]; f = lambda p, q, y0, y1, z0, z1, mm, pah=0.: kutu((min(yan * p, yan * q), y0, z0), (max(yan * p, yan * q), y1, z1), mm, pah)
        f(X, X + 5, y, y + gen, 0, h2, m); f(X - .05, X, y, y + gen, 0, .42, tasm); f(X - .55, X + 5, y - .1, y + gen + .1, h2, h2 + .10, a); f(X - .62, X + 5, y - .1, y + gen + .1, h2 + .10, h2 + .20, kir)
        f(X - .06, X + .02, y + .35, y + 1.25, 0, 2.02, tasm); f(X - .075, X, y + .44, y + 1.16, .02, 1.93, a)           # kapı
        for k in (0, 1): f(X - .09, X, y + .50 + k * .33, y + .77 + k * .33, .25 , 1.75, ahsap[1], .01)
        y0, y1 = y + gen * .52, y + gen * .88; f(X - .05, X + .02, y0 - .07, y1 + .07, .88, 1.92, beyaz); f(X - .06, X, y0, y1, .95, 1.85, cam_); f(X - .075, X, (y0 + y1) / 2 - .025, (y0 + y1) / 2 + .025, .95, 1.85, beyaz); f(X - .075, X, y0, y1, 1.38, 1.42, beyaz)
        for s_, yk in ((-1, y0 - .07), (1, y1 + .07)): f(X - .10, X - .04, min(yk, yk + s_ * .36), max(yk, yk + s_ * .36), .90, 1.90, ahsap[(i + 1) % 3], .008)
        if i % 2 == 0 or yan > 0: P0, P1 = sorted((yan * (X - .30), yan * (X - .04))); saksi(P0, P1, y0, y1, .74)
        cy0, cy1 = y + gen * .16, y + gen * .84; f(X - .52, X, cy0, cy1, h1 + .12, h2 - .12, a, .01)                    # cumba
        for k in range(4):
            u0 = cy0 + .10 + k * (cy1 - cy0 - .2) / 4; u1 = u0 + (cy1 - cy0 - .2) / 4 - .10; f(X - .55, X - .5, u0 - .03, u1 + .03, h1 + .72, h2 - .42, beyaz); f(X - .56, X - .5, u0 + .01, u1 - .01, h1 + .76, h2 - .46, cam_); f(X - .562, X - .5, u0 + .01, u1 - .01, h1 + .76, h1 + 1.15, perde)
        for k in (0, 1): yy = cy0 + .15 + k * (cy1 - cy0 - .38); mesh('payanda', [(yan * X, yy, h1 - .42), (yan * (X - .5), yy, h1 + .12), (yan * X, yy, h1 + .12), (yan * X, yy + .08, h1 - .42), (yan * (X - .5), yy + .08, h1 + .12), (yan * X, yy + .08, h1 + .12)], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (0, 2, 5, 3)], ahsap[1], smooth=False)
        y += gen
# araba: köşeli eski sedan, arkadan; tekerler arkadan dikdörtgen görünür
def araba(x, y, a):
    once = set(C.objects); by = M((.055, .235, .27), .28, Coat_Weight=.8, Coat_Roughness=.06); kr = M((.75, .74, .70), .18, 1.); si = M((.015, .015, .016), .6); la = M((.02, .019, .018), .85); cm = M((.035, .05, .055), .05, Coat_Weight=1.); ic = M((.05, .035, .025), .8)
    kutu((-.79, 0, .34), (.79, 4.0, .80), by, .075, 4); kutu((-.765, .05, .60), (.765, 1.12, .885), by, .06, 4); kutu((-.765, 2.95, .60), (.765, 3.95, .86), by, .06, 4); kutu((-.74, .06, .22), (.74, 3.9, .40), si)
    A_ = [(-.71, .86, .86), (.71, .86, .86), (.71, 3.10, .86), (-.71, 3.10, .86)]; B_ = [(-.585, 1.34, 1.385), (.585, 1.34, 1.385), (.585, 2.55, 1.385), (-.585, 2.55, 1.385)]; lr = lambda p, q, t: tuple(np.array(p) * (1 - t) + np.array(q) * t)
    for i in range(4): boru([A_[i], B_[i]], [.045, .036], by, n=6, k=12)
    kutu((-.63, 1.28, 1.36), (.63, 2.60, 1.425), by, .035, 4)
    for i, j in ((0, 1), (1, 2), (2, 3), (3, 0)): mesh('cam', [A_[i], A_[j], B_[j], B_[i]], [(0, 1, 2, 3)], cm if i else CS, smooth=False)
    for i, j in ((0, 1),): boru([lr(A_[i], A_[j], t) for t in (.02, .5, .98)], [.022] * 3, si, n=8, k=8)
    for s in (-1, 1): kutu((s * .27 - .15, 1.55, .80), (s * .27 + .15, 1.68, 1.06 if s > 0 else .70), ic, .04)
    kutu((.18, 1.57, 1.07), (.36, 1.65, 1.15), ic, .03)
    v, _, f = elipsoit((-.27, 1.62, 1.205), (.080, .095, .100)); mesh('surucu', v, f, M((.34, .19, .10), .8).isi((.34, .19, .10), .22)); boru([(-.27, 1.63, 1.06), (-.27, 1.63, 1.16)], [.050, .048], M((.42, .25, .16), .55), n=6, k=16)
    kutu((-.475, 1.60, .60), (-.065, 1.74, 1.075), M((.20, .27, .36), .9).gurultu(5, ((.15, .21, .29), (.25, .33, .43))), .085, 6); kutu((-.335, 1.61, 1.05), (-.205, 1.72, 1.10), M((.62, .60, .54), .9), .02)
    for s in (-1, 1):
        kutu((s * .60 - .135, -.022, .58), (s * .60 + .135, .03, .74), FREN, .012); kutu((s * .60 - .135, -.024, .505), (s * .60 + .135, .03, .572), M((.80, .32, .03), .15, Coat_Weight=1.), .010)
        for yy in (.62, 3.25): t = np.arange(40) / 40 * 2 * np.pi; V = [(s * .78 + q * .09 - s * .05, yy + R * math.cos(u), .285 + R * math.sin(u)) for q, R in ((-1, .255), (-.85, .285), (.85, .285), (1, .255)) for u in t]; mesh('teker', V, [(j * 40 + k, j * 40 + (k + 1) % 40, j * 40 + 40 + (k + 1) % 40, j * 40 + 40 + k) for j in range(3) for k in range(40)] + [tuple(range(39, -1, -1)), tuple(range(120, 160))], la, smooth=False)
    kutu((-.82, -.09, .385), (.82, .04, .485), kr, .03, 4); kutu((-.27, -.028, .555), (.27, .02, .685), M((.80, .79, .74), .5), .010); tx = bpy.data.curves.new('pl', 'FONT'); tx.body = 'ARI 7'; tx.size = .125; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; o = bpy.data.objects.new('pl', tx); C.objects.link(o); o.location = (0, -.031, .62); o.rotation_euler = (math.pi / 2, 0, 0); tx.materials.append(si.m)
    boru([(.45, -.10, .27), (.45, .1, .27)], [.026, .026], kr, n=5, k=12)
    e_ = bpy.data.objects.new('araba', None); C.objects.link(e_)
    for o in [o for o in C.objects if o not in once and o is not e_]: o.parent = e_
    e_.location = (x, y, 0); e_.rotation_euler = (0, 0, a); return e_
FREN = M((.55, .02, .012), .15, Coat_Weight=1.).isi((1, .04, .01), .4)
CS = bpy.data.materials.new('cs'); CS.use_nodes = True; b_ = CS.node_tree.nodes['Principled BSDF']; b_.inputs['Base Color'].default_value = (.10, .13, .13, 1); b_.inputs['Roughness'].default_value = .04; b_.inputs['Alpha'].default_value = .20
ARB = araba(-.98, 1.15, .06)
# çeşme: taş blok, sivri kemerli niş, dikdörtgen yalak; yazı yok
def cesme(x, y, a):
    once = set(C.objects); ko = M((.22, .19, .15), .9).gurultu(8, ((.15, .125, .10), (.27, .23, .18)), .01); su = M((.10, .16, .16), .03, Coat_Weight=1.)
    kutu((-.85, 0, 0), (.85, .5, 2.05), tasm, .02); kutu((-.95, -.06, 2.05), (.95, .56, 2.17), tasm, .02); kutu((-.90, -.03, 2.17), (.90, .53, 2.25), kir, .02)
    kp = [(-.46, .55)] + [(-.46, 1.15)] + [(-.46 + .46 * (1 - math.cos(t)) , 1.15 + .48 * math.sin(t)) for t in np.linspace(.15, 1.5, 9)]; kp = kp + [(-px, pz) for px, pz in kp[::-1]]; mesh('nis', [(px, -.012, pz) for px, pz in kp], [tuple(range(len(kp)))], ko, smooth=False); boru([(px, -.02, pz) for px, pz in kp], [.045] * len(kp), tasm, n=60, k=10)
    kutu((-.62, -.55, 0), (.62, 0, .46), tasm, .02); kutu((-.53, -.47, .40), (.53, -.03, .463), su); boru([(0, 0, .98), (0, -.13, .98), (0, -.17, .93)], [.022, .020, .016], M((.55, .36, .12), .3, 1.), n=12, k=10); boru([(0, -.17, .92), (0, -.175, .46)], [.010, .007], M((.7, .8, .82), .05), n=6, k=8)
    e_ = bpy.data.objects.new('cesme', None); C.objects.link(e_)
    for o in [o for o in C.objects if o not in once and o is not e_]: o.parent = e_
    e_.location = (x, y, 0); e_.rotation_euler = (0, 0, a)
cesme(1.72, 1.75, -.62)
# ihtiyar: taş sekide, arkası dönük; kasket, yelek, baston
KOLLAR = []
def ihtiyar(x, y, a):
    once = set(C.objects); cekt = M((.115, .085, .060), .85, Sheen_Weight=.4).gurultu(200, kab=.0016).gurultu(4, ((.080, .058, .040), (.150, .112, .080))); kas = M((.075, .068, .060), .9, Sheen_Weight=.4).gurultu(130, kab=.002); sac = M((.62, .60, .56), .8).gurultu(60, kab=.004, gerg=(1, 1, .15)); ten = M((.42, .25, .16), .55, Subsurface_Weight=.15); gom = M((.70, .66, .58), .8); ah = M((.16, .07, .03), .4)
    K = np.array([(.44, .235, .185), (.55, .225, .180), (.72, .212, .160), (.88, .218, .150), (.99, .215, .135), (1.045, .185, .115), (1.08, .120, .095), (1.105, .080, .080)]); z = np.linspace(.44, 1.105, 70); q = 120; v = []
    for i, zz in enumerate(z):
        rx, ry = np.interp(zz, K[:, 0], K[:, 1]), np.interp(zz, K[:, 0], K[:, 2]); one = .10 * max(0, zz - .5) ** 1.3
        for t in np.arange(q) / q * 2 * np.pi: s = 1 + .040 * fbm(2 * math.cos(t), 2 * math.sin(t), zz * 6) + .025 * fbm(4 * math.cos(t), 4 * math.sin(t), zz * 14) - .012 * math.exp(-((t - 1.5 * np.pi) / .025) ** 2) + .03 * math.exp(-((zz - .60) / .05) ** 2) * math.sin(5 * t); v.append((rx * s * math.cos(t), ry * s * math.sin(t) + one, zz))
    mesh('ceket', v, [(j * q + a_, j * q + (a_ + 1) % q, (j + 1) * q + (a_ + 1) % q, (j + 1) * q + a_) for j in range(69) for a_ in range(q)], cekt, sub=1)
    boru([(.072 * math.cos(t), .055 + .072 * math.sin(t), 1.105) for t in np.linspace(0, 2 * np.pi, 17)], [.018] * 17, gom, n=60, k=10, kapak=False); boru([(0, .055, 1.06), (0, .075, 1.20)], [.055, .054], ten)
    v, _, f = elipsoit((0, .10, 1.265), (.080, .098, .110)); mesh('sac', v, f, sac); v, _, f = elipsoit((0, .095, 1.325), (.100, .122, .052)); v[:, 2] = np.maximum(v[:, 2], 1.300); mesh('kasket', v, f, kas, sub=1); boru([(.090 * math.cos(t), .095 + .110 * math.sin(t), 1.302) for t in np.linspace(0, 2 * np.pi, 17)], [.012] * 17, kas, n=60, k=10, kapak=False); kutu((-.075, .19, 1.290), (.075, .285, 1.302), kas, .005)
    for s in (-1, 1): v, _, f = elipsoit((s * .083, .105, 1.255), (.012, .022, .032), 12, 16); mesh('kulak', v, f, ten)
    KOLLAR.clear()
    def kol(P): q = [boru(P, [.066, .066, .058, .052, .044], cekt, kir=.20, kf=2.2, n=70, k=30)]; d = nrm(np.array(P[-1]) - np.array(P[-2])); q.append(boru([P[-1], np.array(P[-1]) + d * .07], [.034, .028], ten, n=6, k=12)); return q
    kol([(.17, .05, 1.0), (.265, .06, .90), (.285, .10, .74), (.22, .30, .68), (.06, .42, .77)])
    P0 = np.array([(-.17, .05, 1.0), (-.265, .06, .90), (-.285, .10, .74), (-.22, .30, .68), (-.10, .42, .76)]); P1 = np.array([(-.17, .05, 1.0), (-.27, .13, .985), (-.36, .24, 1.01), (-.42, .40, 1.075), (-.465, .56, 1.14)])
    for t in (np.linspace(0, 1, 16) if MOD == 'kol' else [0]):   # omuzdan ileri: el yolun sonunu gösterir
        w = t * t * (3 - 2 * t); Q = P0 * (1 - w) + P1 * w; Q[2] += np.array([-.05, .02, -.04]) * math.sin(math.pi * w); KOLLAR.append(kol(Q))
        if t > .5: d = nrm(Q[-1] - Q[-2]); KOLLAR[-1].append(boru([Q[-1] + d * .06, Q[-1] + d * .135], [.013, .010], ten, n=5, k=10))
    boru([(-.01, .48, .84), (-.01, .50, .02)], [.014, .012], ah, n=8, k=10); boru([(-.09, .48, .845), (-.01, .48, .86), (.07, .48, .84)], [.015, .017, .015], ah, n=12, k=10)
    for s in (-1, 1): boru([(s * .10, .10, .50), (s * .13, .50, .52), (s * .13, .56, .30), (s * .13, .54, .06)], [.10, .085, .075, .06], M((.06, .055, .05), .85), kir=.1)
    e_ = bpy.data.objects.new('ihtiyar', None); C.objects.link(e_)
    for o in [o for o in C.objects if o not in once and o is not e_]: o.parent = e_
    e_.location = (x, y, 0); e_.rotation_euler = (0, 0, a)
kutu((.58, -.30, 0), (2.2, .22, .44), tasm, .03, 4); ihtiyar(.98, -.08, .10)
def asma(P, n, yay):   # asma: kalın dal + salkım salkım yaprak
    P = np.asarray(P, float); boru(P, [.030, .024, .020, .014], M((.13, .075, .04), .85).gurultu(20, kab=.01), n=50, k=10); Q = egri(P, 400); V, F, K = [], [], []
    for _ in range(n):
        c_ = Q[rng.integers(400)] + rng.normal(0, 1, 3) * yay + [0, 0, -abs(rng.normal(0, yay * .9))]; R = rng.uniform(.030, .062); a_ = nrm(rng.normal(0, 1, 3)); b_ = nrm(np.cross(a_, rng.normal(0, 1, 3))); s = len(V); V += [c_ + (a_ * math.cos(t) + b_ * math.sin(t)) * R * q for t, q in ((0, 1.15), (.75, .62), (1.35, 1.), (2.1, .6), (2.8, .85), (3.5, .85), (4.2, .6), (4.95, 1.), (5.55, .62))]; F.append(tuple(range(s, s + 9))); K += [np.array((.13, .24, .045)) * rng.uniform(.55, 1.5) + np.array((.10, .04, 0)) * (rng.random() < .15)] * 9
    boya(mesh('asma', V, F, yes, smooth=False), K)
asma([(-2.42, -1.7, .0), (-2.36, -1.6, 1.4), (-2.05, -.9, 2.42), (-1.90, 1.6, 2.50)], 2600, .13); asma([(2.35, .3, 2.32), (1.9, 1.0, 2.40), (1.75, 1.8, 2.36), (1.7, 2.6, 2.42)], 1700, .11)
for x, y, q in ((-2.18, .15, .15), (-2.22, .62, .11), (2.05, .55, .13), (.86, 1.52, .12)):   # saksılar: yandan görünür
    mesh('saksi', [(x + q * k * math.cos(t), y + q * k * math.sin(t), z) for k, z in ((.72, 0), (1, q * 1.7), (1.1, q * 1.7), (1.1, q * 2), (.85, q * 2), (.0, q * 1.8)) for t in np.arange(28) / 28 * 2 * np.pi], [(j * 28 + (k + 1) % 28, j * 28 + 28 + (k + 1) % 28, j * 28 + 28 + k, j * 28 + k) for j in range(5) for k in range(28)], kir); V, F, K = [], [], []
    for _ in range(520): c_ = np.array([x, y, q * 2.5]) + rng.normal(0, 1, 3) * [q * .62, q * .62, q * .75]; R = rng.uniform(.014, .034); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * R; s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.62, .05, .06) if rng.random() < .28 and c_[2] > q * 2.4 else (.11, .24, .055)) * rng.uniform(.6, 1.35)] * 4
    boya(mesh('cicek', V, F, yes, smooth=False), K)
# tabelalar: her işin bir bileni var (yalnız yazı, simge yok)
def tabela(x, y, z, yazi, gen, zemin, renk):
    yan = -1 if x < 0 else 1; kutu((x - gen / 2, y, z), (x + gen / 2, y + .05, z + .36), M(zemin, .55, Coat_Weight=.3), .012); cer = M((.62, .50, .30), .4)
    for zz in (z + .015, z + .325): kutu((x - gen / 2 + .02, y - .006, zz), (x + gen / 2 - .02, y, zz + .02), cer)
    kutu((min(x, yan * 2.75), y + .015, z + .37), (max(x, yan * 2.75), y + .035, z + .39), M((.03, .03, .03), .4)); tx = bpy.data.curves.new('t', 'FONT'); tx.font = bpy.data.fonts.load(os.environ['YAZI']); tx.body = yazi; tx.size = .19; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; tx.extrude = .004; o = bpy.data.objects.new('t', tx); C.objects.link(o); o.location = (x, y - .006, z + .18); o.rotation_euler = (math.pi / 2, 0, 0); m = M(renk, .5).isi(renk, .25); tx.materials.append(m.m)
tabela(-1.72, 4.1, 2.02, 'HEKİM', .92, (.80, .77, .68), (.05, .16, .13)); tabela(1.12, 5.0, 2.12, 'TERZİ', .84, (.10, .20, .17), (.90, .78, .50))
smooth = lambda t: t * t * (3 - 2 * t); NC, NS, X0, A0 = 36, 40, -.98, .06; import time; os.makedirs(OUT, exist_ok=True); r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04
if MOD != 'kol': r.use_motion_blur = True; r.motion_blur_shutter = .4
if MOD == 'gec': N_ = NC; YOL = lambda k: -1.9 + 30 * (k / NC) ** 1.25
if MOD == 'dur': N_ = NS; YOL = lambda k: -1.9 + 3.05 * (1 - (1 - min(1, max(0, k) / (NS - 6))) ** 2.1) if k >= 0 else -1.9 + 3.05 * 2.1 * k / (NS - 6)
if MOD == 'kol': N_ = 16; YOL = lambda k: 1.15
for k in range(-1, N_ + 1): y = YOL(k) if MOD != 'gec' or k >= 0 else -2.2; ARB.location = (X0 + .06 * max(0, 1.15 - y) - .05 * max(0, min(1, (y - 1.15) / 9)), y, .008 * math.sin(k * 1.9) * (MOD != 'kol') * (k < NS - 8)); ARB.rotation_euler = (0, 0, A0 * (1 if y < 3 else max(0, 1 - (y - 3) / 4))); ARB.keyframe_insert('location', frame=k + 1); ARB.keyframe_insert('rotation_euler', frame=k + 1)
a, b = (int(q) for q in sys.argv[3:5]) if len(sys.argv) > 4 else (0, N_)
for k in range(a, min(b, N_), int(os.environ.get('ADIM', 1))):
    p = f'{OUT}/k{k:03d}.jpg'
    if os.path.exists(p): continue
    t0 = time.time(); FREN.b.inputs['Emission Strength'].default_value = .4 + 3.2 * (min(1, max(0, (k - 10) / 5)) if MOD == 'dur' else MOD == 'kol')
    for i, q in enumerate(KOLLAR):
        for o in q: o.hide_render = i != (k if MOD == 'kol' else 0)
    sc.frame_set(k + 1); r.filepath = p; bpy.ops.render.render(write_still=True); print('kare', k, round(time.time() - t0, 1), flush=True)
