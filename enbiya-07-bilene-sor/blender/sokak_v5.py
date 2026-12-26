"""Sokak v5: insan.py ile gerçek oranlı kişiler (hep arkadan). python sokak_v5.py sor|ic CIKTI.png
sor: araba durmuş, cam açık; amca yolu gösterir, altın ok taşlara yatar · ic: arabanın içi, telefon çekmiyor, amca ve çeşme ön camda"""
from insan import *
MOD, OUT = sys.argv[1:3]; ortak.SIS = ((.86, .66, .47), 9, 60, .85); r = sc.render; ALTIN = (1, .70, .26)
if MOD == 'ic': kamera((-.36, -1.90, 1.27), (-.16, 2, 1.20), 29, -.17, f=6.3, odak=1.1)
if MOD == 'sor': kamera((.86, -1.35, 1.72), (-.32, 4, 1.16), 38, -.10, f=4., odak=3.7)
if MOD == 'dukkan': kamera((-.25, 9.1, 1.62), (.62, 14, 1.30), 36, -.10, f=4.5, odak=3.6)
w = dunya((1, 1, 1), 1); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (.98, .70, .46, 1); e[1].color = (.24, .42, .62, 1); e[1].position = .55; q = e.new(.20); q.color = (.78, .66, .58, 1); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .85
isik('SUN', (-1.0, -3.2, 3.2), (0, 0, 0), 5.4, (1, .80, .56), .03); isik('AREA', (-2, -4.5, 4), (0, 0, 1), 60, (.85, .9, 1), 3)
# taş döşeme
g = M((.2, .17, .13), .8); nn, ll = g.N, g.L; mp = nn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.85, 1.1, 1); ll.new(g.tc.outputs['Object'], mp.inputs[0]); vo = nn.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 8.8; vo.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vo.inputs['Vector']); mr = nn.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .12; mr.interpolation_type = 'SMOOTHSTEP'; ll.new(vo.outputs[0], mr.inputs[0])
vc = nn.new('ShaderNodeTexVoronoi'); vc.inputs['Scale'].default_value = 8.8; vc.inputs['Randomness'].default_value = .50; ll.new(mp.outputs[0], vc.inputs['Vector']); bw = nn.new('ShaderNodeRGBToBW'); ll.new(vc.outputs['Color'], bw.inputs[0]); tas_ = g.rampa(bw.outputs[0], (.2, .8), ((.20, .155, .11), (.42, .345, .26))); mx = nn.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ll.new(mr.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.075, .055, .038, 1); ll.new(tas_, mx.inputs[7]); ll.new(mx.outputs[2], g.b.inputs['Base Color']); g.gurultu(24, kab=.006); g.bump(mr.outputs[0], .014, .8)
mesh('yer', [(-20, -30, 0), (20, -30, 0), (20, 70, 0), (-20, 70, 0)], [(0, 1, 2, 3)], g, smooth=False)
# evler: badanalı alt kat, ahşap cumbalı üst kat, kiremit saçak
badana = [(.80, .72, .58), (.72, .42, .24), (.62, .66, .62), (.84, .76, .64), (.70, .54, .34), (.50, .58, .62)]; ahsap = [M(c, .6).gurultu(5, (tuple(np.array(c) * .65), tuple(np.array(c) * 1.25)), .004, gerg=(9, 9, .6)) for c in ((.20, .095, .045), (.13, .075, .045), (.26, .14, .07))]; cam_ = M((.03, .045, .055), .06, Coat_Weight=.5); perde = M((.72, .66, .55), .8); kir = M((.42, .15, .07), .7).gurultu(9, ((.30, .09, .04), (.52, .22, .11)), .02); beyaz = M((.80, .76, .68), .6); tasm = M((.45, .39, .31), .85).gurultu(6, ((.33, .28, .22), (.55, .48, .38)), .02).gurultu(40, kab=.006)
yes = renkli(.6)
def saksi(x0, x1, y0, y1, z):
    kutu((x0, y0, z), (x1, y1, z + .10), kir, .01); V, F, K = [], [], []
    for _ in range(420):
        c_ = np.array([rng.uniform(x0, x1), rng.uniform(y0, y1), z + .10]) + rng.normal(0, .05, 3) + [0, 0, rng.uniform(0, .20)]; R = rng.uniform(.018, .040); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * R; s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.55, .035, .045) if rng.random() < .30 else (.10, .22, .05)) * rng.uniform(.6, 1.3)] * 4
    boya(mesh('cicek', V, F, yes, smooth=False), K)
def ev(yan, i, y, geri=False):
    gen = rng.uniform(3.0, 3.9); y -= gen * geri; h1, h2 = 2.55 + rng.uniform(-.1, .2), 5.0 + rng.uniform(-.2, .7); X = 2.55 + rng.uniform(-.1, .15) + (.12 * max(i, 0) if yan < 0 else -.10 * max(i, 0)); c = badana[(i * 2 + (yan > 0) * 3) % 6]; m = M(c, .9).gurultu(1.6, (tuple(np.array(c) * .72), tuple(np.minimum(1, np.array(c) * 1.1))), .006).gurultu(14, kab=.008); a = ahsap[(i + (yan > 0)) % 3]; f = lambda p, q, y0, y1, z0, z1, mm, pah=0.: kutu((min(yan * p, yan * q), y0, z0), (max(yan * p, yan * q), y1, z1), mm, pah)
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
    return gen
for yan in (-1, 1):
    y = -3.6
    for i in range(9): y += ev(yan, i, y)
def ic_araba(ic):   # koltuklar + sürücü (arkadan)
    kum = M((.155, .125, .10), .9, Sheen_Weight=.3).gurultu(60, kab=.0015).gurultu(3, ((.12, .095, .075), (.19, .155, .125)))
    for s in (-1, 1):
        o = kutu((s * .34 - .25, 1.30, .42), (s * .34 + .25, 1.46, .98), kum, .07, 5); o.rotation_euler = (.16, 0, 0); o.location = (0, .17, -.235); kutu((s * .34 - .25, 1.50, .40), (s * .34 + .25, 2.0, .56), kum, .06, 5)
    kutu((-.70, 2.55, .62), (.70, 3.05, .90), M((.05, .04, .034), .6), .06, 5); kutu((-.72, 1.0, .36), (.72, 3.0, .40), ic)
SURUCU = {'upperleg01.L': ('yon', MH(-.10, .98, .12)), 'upperleg01.R': ('yon', MH(.10, .98, .12)), 'lowerleg01.L': ('yon', MH(0, .55, -.83)), 'lowerleg01.R': ('yon', MH(0, .60, -.80)), 'upperarm01.L': ('yon', MH(-.12, .62, -.72)), 'lowerarm01.L': ('yon', MH(.12, .92, .30)), 'upperarm01.R': ('yon', MH(.12, .62, -.72)), 'lowerarm01.R': ('yon', MH(-.12, .92, .30))}
def ayrinti(by, si, kr):   # kapı araları, kollar, yan ayna, cam çıtası
    for s in (-1, 1):
        for yy in (.62, 3.25): kutu((min(s * .765, s * .805), yy - .36, .30), (max(s * .765, s * .805), yy + .36, .66), by, .035, 4)
        for yy in (1.38, 2.42): kutu((s * .792 - .002, yy, .42), (s * .792 + .002, yy + .008, .80), si)
        for yy in (1.52, 2.55): kutu((min(s * .79, s * .815), yy, .70), (max(s * .79, s * .815), yy + .15, .725), kr, .006)
        kutu((min(s * .77, s * .80), .3, .50), (max(s * .77, s * .80), 3.8, .535), kr, .006); kutu((min(s * .74, s * .93), 2.62, .90), (max(s * .74, s * .93), 2.68, 1.02), by, .02, 4)
        kutu((s * .73 - .012, .95, .848), (s * .73 + .012, 3.0, .872), kr, .004)
# araba: köşeli eski sedan, arkadan; tekerler arkadan dikdörtgen görünür
def araba(x, y, a):
    once = set(C.objects); by = M((.055, .235, .27), .28, Coat_Weight=.8, Coat_Roughness=.06); kr = M((.75, .74, .70), .18, 1.); si = M((.015, .015, .016), .6); la = M((.02, .019, .018), .85); cm = M((.035, .05, .055), .05, Coat_Weight=1.); ic = M((.05, .035, .025), .8)
    kutu((-.79, 0, .34), (.79, 4.0, .80), by, .075, 4); kutu((-.765, .05, .60), (.765, 1.12, .885), by, .06, 4); kutu((-.765, 2.95, .60), (.765, 3.95, .86), by, .06, 4); kutu((-.74, .06, .22), (.74, 3.9, .40), si)
    A_ = [(-.71, .86, .86), (.71, .86, .86), (.71, 3.10, .86), (-.71, 3.10, .86)]; B_ = [(-.585, 1.34, 1.385), (.585, 1.34, 1.385), (.585, 2.55, 1.385), (-.585, 2.55, 1.385)]; lr = lambda p, q, t: tuple(np.array(p) * (1 - t) + np.array(q) * t)
    for i in range(4): boru([A_[i], B_[i]], [.045, .036], by, n=6, k=12)
    kutu((-.63, 1.28, 1.36), (.63, 2.60, 1.425), by, .035, 4)
    for i, j in ((0, 1), (2, 3), (3, 0)): mesh('cam', [A_[i], A_[j], B_[j], B_[i]], [(0, 1, 2, 3)], CS, smooth=False)
    for i, j in ((0, 1),): boru([lr(A_[i], A_[j], t) for t in (.02, .5, .98)], [.022] * 3, si, n=8, k=8)
    ic_araba(ic)
    ayrinti(by, si, kr)
    for s in (-1, 1):
        kutu((s * .60 - .135, -.022, .58), (s * .60 + .135, .03, .74), FREN, .012); kutu((s * .60 - .135, -.024, .505), (s * .60 + .135, .03, .572), M((.80, .32, .03), .15, Coat_Weight=1.), .010)
        for yy in (.62, 3.25): t = np.arange(40) / 40 * 2 * np.pi; V = [(s * .70 + q * .08, yy + R * math.cos(u), .285 + R * math.sin(u)) for q, R in ((-1, .255), (-.85, .285), (.85, .285), (1, .255)) for u in t]; mesh('teker', V, [(j * 40 + k, j * 40 + (k + 1) % 40, j * 40 + 40 + (k + 1) % 40, j * 40 + 40 + k) for j in range(3) for k in range(40)] + [tuple(range(39, -1, -1)), tuple(range(120, 160))], la, smooth=False)
    kutu((-.82, -.09, .385), (.82, .04, .485), kr, .03, 4); kutu((-.27, -.028, .555), (.27, .02, .685), M((.80, .79, .74), .5), .010); tx = bpy.data.curves.new('pl', 'FONT'); tx.body = 'ARI 7'; tx.size = .125; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; o = bpy.data.objects.new('pl', tx); C.objects.link(o); o.location = (0, -.031, .62); o.rotation_euler = (math.pi / 2, 0, 0); tx.materials.append(si.m)
    boru([(.45, -.10, .27), (.45, .1, .27)], [.026, .026], kr, n=5, k=12)
    e_ = bpy.data.objects.new('araba', None); C.objects.link(e_)
    for o in [o for o in C.objects if o not in once and o is not e_]: o.parent = e_
    e_.location = (x, y, 0); e_.rotation_euler = (0, 0, a); return e_
FREN = M((.55, .02, .012), .15, Coat_Weight=1.).isi((1, .04, .01), .4)
CS = bpy.data.materials.new('cs'); CS.use_nodes = True; b_ = CS.node_tree.nodes['Principled BSDF']; b_.inputs['Base Color'].default_value = (.10, .13, .13, 1); b_.inputs['Roughness'].default_value = .04; b_.inputs['Alpha'].default_value = .20
# çeşme: taş blok, sivri kemerli niş, dikdörtgen yalak; yazı yok
def cesme(x, y, a):
    once = set(C.objects); ko = M((.22, .19, .15), .9).gurultu(8, ((.15, .125, .10), (.27, .23, .18)), .01); su = M((.10, .16, .16), .03, Coat_Weight=1.)
    kutu((-.85, 0, 0), (.85, .5, 2.05), tasm, .02); kutu((-.95, -.06, 2.05), (.95, .56, 2.17), tasm, .02); kutu((-.90, -.03, 2.17), (.90, .53, 2.25), kir, .02)
    kp = [(-.46, .55)] + [(-.46, 1.15)] + [(-.46 + .46 * (1 - math.cos(t)) , 1.15 + .48 * math.sin(t)) for t in np.linspace(.15, 1.5, 9)]; kp = kp + [(-px, pz) for px, pz in kp[::-1]]; mesh('nis', [(px, -.012, pz) for px, pz in kp], [tuple(range(len(kp)))], ko, smooth=False); boru([(px, -.02, pz) for px, pz in kp], [.045] * len(kp), tasm, n=60, k=10)
    kutu((-.62, -.55, 0), (.62, 0, .46), tasm, .02); kutu((-.53, -.47, .40), (.53, -.03, .463), su); boru([(0, 0, .98), (0, -.13, .98), (0, -.17, .93)], [.022, .020, .016], M((.55, .36, .12), .3, 1.), n=12, k=10); boru([(0, -.17, .92), (0, -.175, .46)], [.010, .007], M((.7, .8, .82), .05), n=6, k=8)
    e_ = bpy.data.objects.new('cesme', None); C.objects.link(e_)
    for o in [o for o in C.objects if o not in once and o is not e_]: o.parent = e_
    e_.location = (x, y, 0); e_.rotation_euler = (0, 0, a)
def asma(P, n, yay):   # asma: kalın dal + salkım salkım yaprak
    P = np.asarray(P, float); boru(P, [.030, .024, .020, .014], M((.13, .075, .04), .85).gurultu(20, kab=.01), n=50, k=10); Q = egri(P, 400); V, F, K = [], [], []
    for _ in range(n):
        c_ = Q[rng.integers(400)] + rng.normal(0, 1, 3) * yay + [0, 0, -abs(rng.normal(0, yay * .9))]; R = rng.uniform(.030, .062); a_ = nrm(rng.normal(0, 1, 3)); b_ = nrm(np.cross(a_, rng.normal(0, 1, 3))); s = len(V); V += [c_ + (a_ * math.cos(t) + b_ * math.sin(t)) * R * q for t, q in ((0, 1.15), (.75, .62), (1.35, 1.), (2.1, .6), (2.8, .85), (3.5, .85), (4.2, .6), (4.95, 1.), (5.55, .62))]; F.append(tuple(range(s, s + 9))); K += [np.array((.13, .24, .045)) * rng.uniform(.55, 1.5) + np.array((.10, .04, 0)) * (rng.random() < .15)] * 9
    boya(mesh('asma', V, F, yes, smooth=False), K)
for x, y, q in ((-2.18, .15, .15), (-2.22, .62, .11), (2.05, .55, .13)):   # saksılar: yandan görünür
    mesh('saksi', [(x + q * k * math.cos(t), y + q * k * math.sin(t), z) for k, z in ((.72, 0), (1, q * 1.7), (1.1, q * 1.7), (1.1, q * 2), (.85, q * 2), (.0, q * 1.8)) for t in np.arange(28) / 28 * 2 * np.pi], [(j * 28 + (k + 1) % 28, j * 28 + 28 + (k + 1) % 28, j * 28 + 28 + k, j * 28 + k) for j in range(5) for k in range(28)], kir); V, F, K = [], [], []
    for _ in range(520): c_ = np.array([x, y, q * 2.5]) + rng.normal(0, 1, 3) * [q * .62, q * .62, q * .75]; R = rng.uniform(.014, .034); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * R; s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.62, .05, .06) if rng.random() < .28 and c_[2] > q * 2.4 else (.11, .24, .055)) * rng.uniform(.6, 1.35)] * 4
    boya(mesh('cicek', V, F, yes, smooth=False), K)
# tabelalar: her işin bir bileni var (yalnız yazı, simge yok)
def tabela(x, y, z, yazi, gen, zemin, renk):
    yan = -1 if x < 0 else 1; kutu((x - gen / 2, y, z), (x + gen / 2, y + .05, z + .36), M(zemin, .55, Coat_Weight=.3), .012); cer = M((.62, .50, .30), .4)
    for zz in (z + .015, z + .325): kutu((x - gen / 2 + .02, y - .006, zz), (x + gen / 2 - .02, y, zz + .02), cer)
    kutu((min(x, yan * 2.75), y + .015, z + .37), (max(x, yan * 2.75), y + .035, z + .39), M((.03, .03, .03), .4)); tx = bpy.data.curves.new('t', 'FONT'); tx.font = bpy.data.fonts.load(os.environ['YAZI']); tx.body = yazi; tx.size = .19; tx.align_x = 'CENTER'; tx.align_y = 'CENTER'; tx.extrude = .004; o = bpy.data.objects.new('t', tx); C.objects.link(o); o.location = (x, y - .006, z + .18); o.rotation_euler = (math.pi / 2, 0, 0); m = M(renk, .5).isi(renk, .25); tx.materials.append(m.m)
def sakali(P, y, amca):   # amca: kasket + elindeki mor demet
    e_, J, X = y; ks = M((.105, .088, .070), .9, Sheen_Weight=.4).gurultu(90, kab=.0025).gurultu(5, ((.075, .062, .048), (.14, .118, .092))); t = X['bas']; h = J['head']
    a = np.arange(48) / 48 * 2 * np.pi; V, F = [], []; pr = [(-.052, 1.0), (-.030, 1.05), (-.012, 1.16), (.004, 1.14), (.020, .92), (.030, .55), (.033, .02)]
    for z, k in pr: V += [(t[0] + .083 * k * math.cos(q), t[1] - .012 + (.105 + .018 * (k > 1.1) * max(0, math.sin(q))) * k * math.sin(q), t[2] - .012 + z + .012 * math.sin(q) * -1 * (k > .5)) for q in a]
    F = [(j * 48 + i, j * 48 + (i + 1) % 48, j * 48 + 48 + (i + 1) % 48, j * 48 + 48 + i) for j in range(len(pr) - 1) for i in range(48)]; o = mesh('kasket', V, F, ks, sub=2); o.parent = e_; o = kutu((t[0] - .07, t[1] + .07, t[2] - .072), (t[0] + .07, t[1] + .155, t[2] - .062), ks, .005); o.parent = e_
def demet(P, yon, n=26, R=.075, L=.34):   # kraft kâğıda sarılı lavanta
    P = np.asarray(P, float); d = nrm(np.asarray(yon, float)); u = nrm(np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0))); v = np.cross(d, u); kg = M((.50, .36, .21), .85).gurultu(30, kab=.002).gurultu(6, ((.42, .29, .165), (.58, .43, .26))); a = np.arange(40) / 40 * 2 * np.pi; V = []
    for q, k in ((-.13, .30), (-.03, .22), (.10, .75), (.20, 1.10)): V += [P + d * (q + (.03 * math.sin(3 * t + 1) if q > .15 else 0)) + (u * math.cos(t) + v * math.sin(t)) * R * k * (1 + .06 * math.sin(7 * t)) for t in a]
    o = [mesh('kagit', V, [(j * 40 + i, j * 40 + (i + 1) % 40, j * 40 + 40 + (i + 1) % 40, j * 40 + 40 + i) for j in range(3) for i in range(40)], kg, sub=1)]; V, F, K = [], [], []
    for _ in range(n):
        t = rng.uniform(0, 6.28); k = math.sqrt(rng.random()); w = (u * math.cos(t) + v * math.sin(t)) * k; p0 = P + w * R * .5; g = nrm(d + w * .38); l = L * rng.uniform(.85, 1.1); o.append(boru([p0, p0 + g * l * .6, p0 + g * l], [.0022, .002, .0016], M((.16, .24, .09), .7), n=6, k=6))
        for q in np.linspace(.60, 1.05, 15):
            for _ in range(7): c_ = p0 + g * l * q + rng.normal(0, .006, 3); s_ = rng.uniform(.005, .0095) * (1.25 - .5 * q); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * s_; m_ = len(V); V += [c_ - a_, c_ + b_, c_ + a_ * 1.3, c_ - b_]; F.append((m_, m_ + 1, m_ + 2, m_ + 3)); K += [np.array((.26, .10, .46)) * rng.uniform(.6, 1.5)] * 4
    o.append(boya(mesh('lavanta', V, F, yes, smooth=False), K)); return o
def ok(P0, P1, g=.34):   # kovandaki altın ok, taşların üstünde ışık
    P0, P1 = np.array(P0), np.array(P1); d = nrm(P1 - P0); n = np.array([-d[1], d[0]]); L = np.linalg.norm(P1 - P0); b = L - .95 * g / .34; p = [P0 + n * g * .5, P0 + d * b + n * g * .5, P0 + d * b + n * g * 1.25, P1, P0 + d * b - n * g * 1.25, P0 + d * b - n * g * .5, P0 - n * g * .5]; m = M((0, 0, 0), 1., Specular_IOR_Level=0.).isi((1, .47, .07), .95); return mesh('ok', [(*q, .012) for q in p], [(0, 1, 5, 6), (2, 3, 4)], m, smooth=False)
def cicekci(y, yan=1):   # uzakta: önü mor çiçekli dükkân
    X = yan * 2.35
    for k in range(3):
        for j in range(2): kutu((X - yan * (.55 - j * .28) - .16, y + k * .62, 0), (X - yan * (.55 - j * .28) + .16, y + k * .62 + .5, .28 + j * .24), ahsap[1], .01); V, F, K = [], [], []
        for _ in range(900): c_ = np.array([X - yan * .40 + rng.normal(0, .17), y + k * .62 + .25 + rng.normal(0, .13), .55 + abs(rng.normal(0, .15))]); a_, b_ = nrm(rng.normal(0, 1, (2, 3))) * rng.uniform(.012, .028); s = len(V); V += [c_ - a_, c_ + b_, c_ + a_, c_ - b_]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.28, .10, .48) if rng.random() < .75 else (.10, .20, .06)) * rng.uniform(.6, 1.5)] * 4
        boya(mesh('mor', V, F, yes, smooth=False), K)
CES = cesme(2.02, 4.35, -1.05) if MOD != 'ic' else cesme(2.02, 5.6, -1.25);   # araba içinde musluk amcanın ağzına denk gelmesin
(MOD == 'sor' and kutu((1.35, 2.55, 0), (2.4, 3.05, .44), tasm, .03, 4)); asma([(-2.42, 1.7, .0), (-2.36, 1.8, 1.4), (-2.05, 2.5, 2.42), (-1.90, 5.2, 2.50)], 2600, .13); asma([(2.35, 2.6, 2.32), (2.1, 3.4, 2.40), (1.95, 4.4, 2.36), (1.9, 5.4, 2.42)], 1700, .11); tabela(1.30, 7.9, 2.06, 'TERZİ', .92, (.10, .20, .17), (.90, .78, .50));   # çiçekçi burada GÖRÜNMEZ: görünse sormaya gerek kalmazdı
tabela(-1.72, 7.4, 2.02, 'HEKİM', .92, (.80, .77, .68), (.05, .16, .13))
AMCA = {'upperarm01.R': ('yon', MH(.62, .76, .06)), 'lowerarm01.R': ('yon', MH(.50, .82, .26)), 'upperarm01.L': ('yon', MH(-.42, .0, -.90)), 'lowerarm01.L': ('yon', MH(-.50, .52, -.02)), 'neck01': ('don', (0, 1, 0), 8), 'spine03': ('don', (1, 0, 0), 5)}
for f in range(2, 6): AMCA[f'finger{f}-1.R'] = ('don', (1, 0, 0), 0) if f == 2 else ('don', nrm(np.array(MH(1, 0, 0))), -70); AMCA[f'finger{f}-2.R'] = ('don', nrm(np.array(MH(1, 0, 0))), 0 if f == 2 else -85); AMCA[f'finger{f}-1.L'] = ('don', nrm(np.array(MH(0, 1, 0))), -55); AMCA[f'finger{f}-2.L'] = ('don', nrm(np.array(MH(0, 1, 0))), -60)
if MOD == 'sor':
    ARB = araba(-1.18, .55, .02); s_, Js, _ = insan('young', 'outfit_male_casualsuit03.pack', 'hair_short02.pack', SURUCU, giysi_m=doku('surucu.jpg', 'surucu_n.jpg', .9), ten='ten_genc.jpg', sac_m='sac_koyu.png'); s_.parent = ARB; s_.scale = (.95,) * 3; s_.location = (-.34, 1.70, .50 - .95 * Js['pelvis.L'][2]); s_.rotation_euler = (.13, 0, 0)
    m0 = np.array([-.34, 1.70, .50 - .95 * Js['pelvis.L'][2]]) + dondur((1, 0, 0), .13) @ (.95 * (Js['wrist.L'] + Js['wrist.R']) / 2) + [0, .07, -.01]; vs = nrm(np.array([0, .42, .90])); si_ = M((.012, .012, .013), .35, Coat_Weight=.5)   # direksiyon: halka + kol (ortası boş, daire içinde daire yok)
    for o in (boru([m0 + (np.array([1., 0, 0]) * math.cos(t) + vs * math.sin(t)) * .185 for t in np.linspace(0, 2 * np.pi, 49)], [.0135] * 49, si_, n=120, k=12, kapak=False), kutu(tuple(m0 + [-.18, .01, -.03]), tuple(m0 + [.18, .035, .01]), si_, .008)): o.parent = ARB
    A = insan('old', 'outfit_male_casualsuit05.pack', 'hair_short04.pack', AMCA, kilo=.4, giysi_m=doku('amca.jpg', 'amca_n.jpg', .9)); sakali(None, A, True); e_, J, X = A; w_ = J['wrist.L']; print('bilek', w_, J['wrist.R'], X['bas'])
    for o in demet(w_ + [.0, .085, .0], (-.10, .25, .95)): o.parent = e_
    e_.location = (.14, 2.35, 0); e_.rotation_euler = (0, 0, .10); OKM = ok((.72, 3.5), (.80, 7.9), .38); li = isik('AREA', (-.9, 1.5, 1.33), (-1.5, 2.2, 1.1), 7, (1, .86, .70), .4); li.visible_glossy = li.visible_transmission = li.visible_camera = False
if MOD == 'ic':
    ONC = set(C.objects); EK = sys.argv[3]; X0, Y0 = -.45, -1.05; T = lambda x, y, z: (X0 + x, Y0 + y, z)   # arabanın içi: pano, cam çerçevesi, direksiyondaki eller, telefon
    deri_ = M((.055, .045, .038), .55, Coat_Weight=.15).gurultu(160, kab=.0012).gurultu(3, ((.060, .044, .034), (.10, .074, .056))); si = M((.012, .012, .013), .35, Coat_Weight=.5); kr = M((.70, .68, .64), .2, 1.); tav = M((.52, .45, .36), .9).gurultu(220, kab=.0008).gurultu(4, ((.44, .37, .29), (.58, .50, .40))); by = M((.055, .235, .27), .28, Coat_Weight=.8)
    XX = np.linspace(-1.1, 1.1, 60); pr = egri([(0, a, b) for a, b in [(-.12, .30), (-.12, .55), (-.13, .70), (-.11, .80), (-.05, .845), (.05, .862), (.20, .868), (.42, .86), (.62, .82)]], 60)[:, 1:]; mesh('pano', [T(x, y, z + .010 * math.cos(x * 1.3)) for y, z in pr for x in XX], izgara(60, 60), deri_)
    for q in range(6): kutu(T(-.10, -.150, .655 + q * .014), T(.26, -.12, .661 + q * .014), si, .001)
    kutu(T(-.13, -.146, .52), T(.29, -.12, .63), M((.10, .055, .028), .35, Coat_Weight=.6).gurultu(6, ((.075, .036, .018), (.15, .080, .040)), gerg=(1, 6, 9)), .008); kutu(T(-1.1, -.136, .752), T(1.1, -.118, .760), kr, .002)
    KAPUT = kutu(T(-1.0, .60, .70), T(1.0, 1.75, .84), by, .10, 5)                                              # kaput
    for q in (-1, 1): boru([T(q * .92, .52, .80), T(q * .84, .20, 1.32), T(q * .76, -.10, 1.72)], [.045, .040, .045], tav, n=20, k=16)
    kutu(T(-1.0, -1.3, 1.72), T(1.0, -.04, 1.86), tav, .05, 5); kutu(T(-1.2, -1.4, .28), T(1.2, .1, .33), M((.04, .035, .03), .9)); kutu(T(-1.2, -.13, .28), T(1.2, -.09, .60), M((.03, .026, .022), .9))
    for q in (-1, 1): o = kutu(T(q * .40 - .22, -.12, 1.640), T(q * .40 + .22, -.095, 1.735), tav, .012, 4)
    kutu(T(-.105, -.13, 1.575), T(.105, -.105, 1.640), si, .012, 4); kutu(T(-.012, -.11, 1.62), T(.012, -.09, 1.74), si)
    # telefon
    e_ = bpy.data.objects.new('tel', None); C.objects.link(e_); once = set(C.objects); w, h = .066, .138
    kutu((-w, -.006, -h), (w, .006, h), si, .005, 5); o = mesh('ekran', [(-w + .004, -.0068, -h + .005), (w - .004, -.0068, -h + .005), (w - .004, -.0068, h - .005), (-w + .004, -.0068, h - .005)], [(0, 1, 2, 3)], M((0, 0, 0), .15, Coat_Weight=.4).resim(EK, emis=.9), uv=[(0, 0), (1, 0), (1, 1), (0, 1)], smooth=False); [o.data.materials[0].node_tree.links.remove(l) for l in list(o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].links)]
    for q in (-1, 1): kutu((q * w - .007, -.011, -.04), (q * w + .007, .012, .01), si, .003)
    for o in [o for o in C.objects if o not in once]: o.parent = e_
    e_.location = T(.10, -.13, .985); e_.rotation_euler = (-.12, .02, .06); boru([T(.10, -.10, .97), T(.10, -.04, .90), T(.10, 0, .85)], [.010, .012, .028], si, n=20, k=14)
    # sürücünün kolları: direksiyon iki bileğe göre yerleşir
    PZ = dict(SURUCU); PZ.update({'upperarm01.L': ('yon', MH(-.10, .60, -.62)), 'lowerarm01.L': ('yon', MH(.10, .96, .30)), 'upperarm01.R': ('yon', MH(.22, .60, -.62)), 'lowerarm01.R': ('yon', MH(-.12, .96, .30))})
    for s_ in 'LR':
        for f in range(2, 6): PZ[f'finger{f}-1.{s_}'] = ('don', nrm(np.array(MH(1, 0, 0))), -55); PZ[f'finger{f}-2.{s_}'] = ('don', nrm(np.array(MH(1, 0, 0))), -70)
    D, Jd, _ = insan('young', 'outfit_male_casualsuit03.pack', None, PZ, giysi_m=doku('surucu.jpg', 'surucu_n.jpg', .9), ten='ten_genc.jpg'); wl, wr = Jd['wrist.L'], Jd['wrist.R']; hed = np.array(T(-.27, -.36, .97)); D.location = tuple(hed - (wl + wr) / 2); print('bilek', wl, wr)
    DIR = [D]; m_ = hed + [0, .075, -.03]; Rr = .185; u_, v_ = np.array([1., 0, 0]), nrm(np.array([0, .42, .90])); DIR += [boru([m_ + (u_ * math.cos(t) + v_ * math.sin(t)) * Rr for t in np.linspace(0, 2 * np.pi, 49)], [.0135] * 49, si, n=160, k=14, kapak=False), kutu(tuple(m_ + [-Rr, .02, -.035]), tuple(m_ + [Rr, .045, .015]), si, .010, 4)]; ICO = [o for o in C.objects if o not in ONC]
    # amca: sekide oturur, demet elinde
    OT = {k: v for k, v in AMCA.items() if '.R' not in k}; OT.update({'upperleg01.L': ('yon', MH(-.16, .98, -.05)), 'upperleg01.R': ('yon', MH(.16, .98, -.05)), 'lowerleg01.L': ('yon', MH(0, .10, -.99)), 'lowerleg01.R': ('yon', MH(0, .10, -.99)), 'upperarm01.R': ('yon', MH(.22, .35, -.90)), 'lowerarm01.R': ('yon', MH(-.10, .90, -.35))})
    A = insan('old', 'outfit_male_casualsuit05.pack', 'hair_short04.pack', OT, kilo=.4, giysi_m=doku('amca.jpg', 'amca_n.jpg', .9)); sakali(None, A, True); e2, J, X = A
    for o in demet(J['wrist.L'] + [.0, .085, .0], (-.10, .25, .95)): o.parent = e2
    kutu((.58, .98, 0), (1.45, 1.48, .46), tasm, .03, 4); e2.location = (.90, 1.10, .54 - J['pelvis.L'][2]); e2.rotation_euler = (0, 0, .14)
    ICO.append(isik('AREA', T(.3, -.9, 1.40), T(0, 0, .8), 1.6, (1, .86, .68), .5))
if MOD == 'dukkan':   # çiçekçiye varış: mor çiçekli dükkân, araba kenarda, sürücü arkadan
    XD = 2.12; SALLA = []; yk = M((.16, .26, .09), .7)
    def kasa(x0, x1, y0, y1, z, hh, n, renk=(.27, .10, .47)):   # ahşap kasa + dik lavanta demetleri; uçları rüzgârda sallanır
        kutu((x0, y0, z), (x1, y1, z + hh), ahsap[1], .012)
        for q in (.30, .62): kutu((x0 - .008, y0 - .008, z + hh * q), (x1 + .008, y1 + .008, z + hh * q + .012), M((.03, .018, .010), .9))
        V, F, KK = [], [], []; t0 = z + hh
        for _ in range(n):
            b0 = np.array([rng.uniform(x0 + .04, x1 - .04), rng.uniform(y0 + .04, y1 - .04), t0 - .02]); g_ = nrm(np.array([rng.normal(0, .20), rng.normal(0, .20), 1.])); l = rng.uniform(.30, .46); u = nrm(np.cross(g_, (0, 1, 0))) * .0022; m_ = len(V); V += [b0 - u, b0 + u, b0 + g_ * l + u, b0 + g_ * l - u]; F.append((m_, m_ + 1, m_ + 2, m_ + 3)); KK += [np.array((.13, .22, .07)) * rng.uniform(.7, 1.3)] * 4
            for _ in range(2): p_ = b0 + g_ * l * rng.uniform(.1, .5); a_ = nrm(rng.normal(0, 1, 3) + [0, 0, 1.2]) * .055; c_ = nrm(rng.normal(0, 1, 3)) * .006; m_ = len(V); V += [p_ - c_, p_ + c_, p_ + a_]; F.append((m_, m_ + 1, m_ + 2)); KK += [np.array((.14, .24, .08)) * rng.uniform(.6, 1.4)] * 3
            for q in np.linspace(.52, 1.02, 13):
                for _ in range(5): c_ = b0 + g_ * l * q + rng.normal(0, .0065, 3); s_ = rng.uniform(.006, .0105) * (1.3 - .5 * q); a_, d_ = nrm(rng.normal(0, 1, (2, 3))) * s_; m_ = len(V); V += [c_ - a_, c_ + d_, c_ + a_ * 1.3, c_ - d_]; F.append((m_, m_ + 1, m_ + 2, m_ + 3)); KK += [np.array(renk) * rng.uniform(.6, 1.55)] * 4
        o = boya(mesh('lav', V, F, yes, smooth=False), KK); SALLA.append((o, np.asarray(V, float), t0))
    for i, yy in enumerate((12.5, 13.55, 14.6)):
        for j, (xa, zz) in enumerate(((1.28, 0), (1.62, .28))): kasa(xa, xa + .32, yy, yy + .92, zz, .34, 150, ((.27, .10, .47), (.36, .17, .56), (.22, .09, .50))[(i + j) % 3])
        kutu((1.60, yy, 0), (2.2, yy + .92, .28), ahsap[1])
    kasa(.86, 1.50, 11.0, 11.42, 0, .62, 210); saksi(2.05 - .2, 2.05, 12.7, 15.3, 1.0)
    for q in range(12):   # tente: yeşil-krem çizgili bez
        y0 = 12.35 + q * .29; mesh('tente', [(XD + .1, y0, 2.62), (XD + .1, y0 + .29, 2.62), (1.18, y0 + .29, 2.30), (1.18, y0, 2.30), (1.17, y0 + .29, 2.16), (1.17, y0, 2.16)], [(0, 1, 2, 3), (3, 2, 4, 5)], M(((.09, .22, .17), (.80, .74, .60))[q % 2], .85, Sheen_Weight=.3).gurultu(160, kab=.0008), smooth=False)
    tabela(.98, 12.2, 2.20, 'ÇİÇEKÇİ', 1.36, (.20, .09, .32), (.95, .86, .62)); araba(-1.32, 12.6, .03); OKM = ok((.02, 10.7), (.46, 12.25), .26)
    DP = {'upperarm01.R': ('yon', MH(.10, .55, -.82)), 'lowerarm01.R': ('yon', MH(.02, .92, .10)), 'upperarm01.L': ('yon', MH(-.16, .06, -.98)), 'lowerarm01.L': ('yon', MH(-.05, .35, -.93)), 'neck01': ('don', (1, 0, 0), -12)}
    for f in range(2, 6): DP[f'finger{f}-1.R'] = DP[f'finger{f}-1.L'] = ('don', nrm(np.array(MH(1, 0, 0))), -28); DP[f'finger{f}-2.R'] = DP[f'finger{f}-2.L'] = ('don', nrm(np.array(MH(1, 0, 0))), -28)
    SU = insan('young', 'outfit_male_casualsuit03.pack', 'hair_short02.pack', DP, giysi_m=doku('surucu.jpg', 'surucu_n.jpg', .9), ten='ten_genc.jpg', sac_m='sac_koyu.png')[0]; SU.location = (.52, 12.75, 0); SU.rotation_euler = (0, 0, -.62)
    isik('AREA', (.2, 9.6, 2.6), (1.4, 13, .8), 26, (1, .86, .66), 1.2)
if os.environ.get('BORD'): r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, os.environ['BORD'].split(','))
if OUT != 'YOK': ciz(OUT)
