"""python yagmur.py CIKTI.png : ıslak sokak, arkadan iki kişi, sarı şemsiye"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ortak; from ortak import *
ortak.SIS = ((.105, .135, .175), 4.5, 34., .93); AC = float(os.environ.get('AC', 1))
kamera((0, -3.7, 1.42), (0, 0, 1.42), 56, -.32, f=2.0, odak=3.7)
w = dunya((.2, .25, .32), 1.); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.3, 1.3, 3.6); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.3; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .56; n.inputs['Distortion'].default_value = .5; r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .40, .66; e[0].color = (.012, .018, .032, 1); e[1].color = (.30, .37, .45, 1)
L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 1.15
isik('AREA', (-.6, 7, 6.5), (0, 0, 1), 1000, (.62, .76, 1.), 5); isik('AREA', (-4, -3, 4.5), (0, 0, 1.2), 150, (.65, .78, 1), 3); isik('AREA', (3.6, -.6, 2.2), (.2, 0, 1.2), 85, (1, .62, .30), 1.2)
# zemin: ıslak arnavut kaldırımı + su birikintileri
g = M((.05, .055, .062), .35); nn, ll = g.N, g.L; mp = nn.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.78, 1.12, 1); ll.new(g.tc.outputs['Object'], mp.inputs[0]); vo = nn.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 11.5; vo.inputs['Randomness'].default_value = .38; ll.new(mp.outputs[0], vo.inputs['Vector']); mr = nn.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .13; mr.interpolation_type = 'SMOOTHSTEP'; ll.new(vo.outputs[0], mr.inputs[0])
pn = nn.new('ShaderNodeTexNoise'); pn.inputs['Scale'].default_value = .85; pn.inputs['Detail'].default_value = 3; ll.new(g.tc.outputs['Object'], pn.inputs['Vector']); su = nn.new('ShaderNodeMapRange'); su.inputs[1].default_value = .50; su.inputs[2].default_value = .56; ll.new(pn.outputs[0], su.inputs[0]); ters = nn.new('ShaderNodeMath'); ters.operation = 'SUBTRACT'; ters.inputs[0].default_value = 1; ll.new(su.outputs[0], ters.inputs[1]); hm = nn.new('ShaderNodeMath'); hm.operation = 'MULTIPLY'; ll.new(mr.outputs[0], hm.inputs[0]); ll.new(ters.outputs[0], hm.inputs[1])
rr = nn.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .32; rr.inputs[4].default_value = .035; ll.new(su.outputs[0], rr.inputs[0]); ll.new(rr.outputs[0], g.b.inputs['Roughness']); g.gurultu(26, kab=.004); g.bump(hm.outputs[0], .016, .8); ll.new(g.rampa(mr.outputs[0], (0, .8), ((.014, .016, .019), (.052, .056, .064))), g.b.inputs['Base Color'])
mesh('yer', [(-14, -5, 0), (14, -5, 0), (14, 60, 0), (-14, 60, 0)], [(0, 1, 2, 3)], g, smooth=False)
# evler: iki yanda sıra, sokak sonda daralır
renk = [(.17, .085, .055), (.10, .125, .14), (.20, .15, .085), (.075, .10, .115), (.16, .10, .10), (.12, .13, .10)]; cati = M((.035, .022, .02), .5); cer = M((.10, .09, .08), .5); sicak = [M((.9, .6, .3)).isi((1, .60, .24), g_) for g_ in (2.3, 1.5, .8)]
for c_ in sicak:   # perde: düşey kıvrım + aşağıda koyulaşan ışık
    wv = c_.N.new('ShaderNodeTexNoise'); mp_ = c_.N.new('ShaderNodeMapping'); mp_.inputs['Scale'].default_value = (9, 9, .5); c_.L.new(c_.tc.outputs['Object'], mp_.inputs[0]); c_.L.new(mp_.outputs[0], wv.inputs['Vector']); wv.inputs['Scale'].default_value = 1.4; c_.L.new(c_.rampa(wv.outputs[0], (.32, .68), ((.42, .15, .035), (1, .66, .30))), c_.b.inputs['Emission Color']); kor = M((.012, .018, .026), .08); tas = M((.09, .092, .095), .3).gurultu(9, kab=.01)
for yan in (-1, 1):
    y = -1.6
    for i in range(9):
        gen = rng.uniform(2.3, 3.2); h = rng.uniform(5.2, 7.6); X = 2.35 + .05 * i + rng.uniform(-.08, .12); m = M(renk[(i * 2 + (yan > 0) * 3) % 6], .55).gurultu(3.5, tuple(tuple(np.array(renk[(i * 2 + (yan > 0) * 3) % 6]) * k) for k in (.6, 1.15)), .012); f = lambda a, b, c, d, p, q, mm: kutu((min(yan * a, yan * b), c, p), (max(yan * a, yan * b), d, q), mm)
        f(X, X + 4, y, y + gen, 0, h, m); f(X - .22, X + 4, y - .05, y + gen + .05, h, h + .14, cati); f(X - .05, X, y, y + gen, 0, .45, tas)
        for kat in range(int((h - .5) // 1.75)):
            z = .95 + kat * 1.75
            for j in range(2):
                yy = y + gen * (.27 + .46 * j); f(X - .035, X + .02, yy - .40, yy + .40, z - .06, z + 1.16, cer); f(X - .045, X, yy - .33, yy + .33, z, z + 1.1, sicak[rng.integers(3)] if rng.random() < .46 else kor); f(X - .06, X, yy - .02, yy + .02, z, z + 1.1, cer); f(X - .06, X, yy - .33, yy + .33, z + .62, z + .65, cer); f(X - .13, X, yy - .46, yy + .46, z - .11, z - .05, tas)
        y += gen
# insanlar (arkadan)
def kisi(x, y, col, bere, atki, kol, boy=1., egik=0.):
    T = lambda P: [(x + a * boy, y + b * boy - egik * max(0, c - .9) ** 1.5, c * boy) for a, b, c in P]; ym = M(col, .78, Sheen_Weight=.35).gurultu(240, kab=.0016).gurultu(5, tuple(tuple(np.array(col) * k) for k in (.62, 1.12))); pm = M((.014, .017, .025), .7).gurultu(160, kab=.001); bm = M((.035, .018, .010), .28); sm = M((.022, .013, .009), .55).gurultu(60, kab=.004, gerg=(1, 1, .1)); km = M(tuple(np.array(col) * .35), .7)
    for s in (-1, 1): boru(T([(s * .085, .01, .82), (s * .092, .0, .5), (s * .098, .015, .14)]), [.092 * boy, .072 * boy, .062 * boy], pm, kir=.07); boru(T([(s * .098, .02, .30), (s * .10, .02, .13), (s * .104, .03, .045), (s * .112, .10, .035), (s * .12, .19, .03)]), [.068 * boy, .066 * boy, .062 * boy, .055 * boy, .042 * boy], bm, k=24); kutu(*[tuple(np.array(q)) for q in ((x + s * .108 * boy - .05, y - .045, 0), (x + s * .108 * boy + .05, y + .23, .028))], M((.01, .008, .007), .5), .012)
    # palto: kesitler (z, rx, ry)
    K = np.array([(.50, .262, .185), (.60, .250, .176), (.80, .222, .158), (.98, .200, .142), (1.08, .197, .138), (1.22, .212, .142), (1.33, .222, .136), (1.395, .205, .120), (1.435, .150, .098), (1.47, .090, .080), (1.50, .072, .070)]); z = np.linspace(.50, 1.50, 90); rx, ry = [np.interp(z, K[:, 0], K[:, i]) for i in (1, 2)]; q = 160; v = []
    for i, zz in enumerate(z):
        for t in np.arange(q) / q * 2 * np.pi:
            al = max(0, (1.02 - zz) / .52); kv = .075 * al ** 1.2 * math.sin(7 * t + 1.3 * math.sin(2 * t) + x * 5) + .045 * fbm(2.2 * math.cos(t) + x, 2.2 * math.sin(t), zz * 4.2) + .022 * fbm(5 * math.cos(t) + x, 5 * math.sin(t), zz * 9 + 3) + .018 * math.exp(-((zz - 1.04) / .06) ** 2) * math.sin(11 * t + x); ke = -.030 * math.exp(-((zz - 1.045) / .020) ** 2); yirt = -.05 * al * math.exp(-((t - 1.5 * np.pi) / .035) ** 2); dk = -.012 * math.exp(-((t - 1.5 * np.pi) / .02) ** 2); s = 1 + kv + ke + yirt + dk; v.append((x + rx[i] * s * math.cos(t) * boy, y + ry[i] * s * math.sin(t) * boy - egik * max(0, zz - .9) ** 1.5, zz * boy))
    mesh('palto', v, [(j * q + a, j * q + (a + 1) % q, (j + 1) * q + (a + 1) % q, (j + 1) * q + a) for j in range(89) for a in range(q)], ym, sub=1)
    kutu((x - .075 * boy, y - .152 * boy - egik * .03, 1.025 * boy), (x + .075 * boy, y - .138 * boy - egik * .03, 1.066 * boy), km, .006)
    # baş: ense, saç, bere
    boru(T([(0, 0, 1.44), (0, .005, 1.56)]), [.056 * boy, .055 * boy], M((.36, .20, .13), .5, Subsurface_Weight=.15)); mesh('sac', *kafa(x, y - egik * .5 ** 1.0 * .65, 1.615 * boy, .092 * boy, .104 * boy, .115 * boy, .0), sm, sub=1)
    if bere: be = M(bere, .85, Sheen_Weight=.4); be.gurultu(90, kab=.003, gerg=(1, 1, .12)); vv, ff = kafa(x, y - egik * .33, 1.662 * boy, .102 * boy, .114 * boy, .100 * boy, .25); mesh('bere', vv, ff, be, sub=1); boru([(x + .103 * boy * math.cos(t), y - egik * .33 + .115 * boy * math.sin(t), 1.640 * boy) for t in np.linspace(0, 2 * np.pi, 17)], [.017 * boy] * 17, be, n=80, k=14, kapak=False)
    if atki:
        am = M(atki, .85, Sheen_Weight=.4).gurultu(120, kab=.003)
        for zz, R, r_ in ((1.455, .108, .040), (1.500, .094, .036)): boru([(x + R * boy * math.cos(t), y + R * .92 * boy * math.sin(t) - egik * .3, (zz + .012 * math.sin(2 * t)) * boy) for t in np.linspace(0, 2 * np.pi, 17)], [r_ * boy] * 17, am, n=90, k=20, kir=.16, kf=2, kapak=False)
        boru([(x - .07 * boy, y - .11 * boy, 1.46 * boy), (x - .20, y - .18, 1.44), (x - .36, y - .17, 1.42), (x - .52, y - .12, 1.47)], [.038, .042, .044, .046], am, basik=.28, kir=.25, kf=2)
    dm = M((.36, .20, .13), .5, Subsurface_Weight=.15)
    for P, R in kol: boru(T(P), [r * boy for r in R], ym, kir=.24, kf=2.1, n=90, k=40, ek=lambda u, t: .035 * math.sin(u * 38 + 2 * math.sin(t)) * math.sin(math.pi * u)); e_ = T([P[-1]])[0]; d = np.array(T([P[-1]])[0]) - np.array(T([P[-2]])[0]); d /= np.linalg.norm(d); boru([np.array(e_) - d * .01, np.array(e_) + d * .04, np.array(e_) + d * .085], [.030 * boy, .040 * boy, .026 * boy], dm, n=14, k=16)
def kafa(cx, cy, cz, rx, ry, rz, kes):   # elipsoit
    a = np.linspace(-np.pi / 2 * (1 - kes), np.pi / 2, 26); q = 36; v = [(cx + rx * math.cos(p) * math.cos(t), cy + ry * math.cos(p) * math.sin(t), cz + rz * math.sin(p)) for p in a for t in np.arange(q) / q * 2 * np.pi]; return v, [(j * q + k, j * q + (k + 1) % q, (j + 1) * q + (k + 1) % q, (j + 1) * q + k) for j in range(25) for k in range(q)]
R4 = [.046, .064, .059, .053, .047, .043]
kisi(-.50, 0, (.020, .060, .105), (.42, .13, .035), (.62, .50, .32), [([(-.150, 0, 1.392), (-.215, 0, 1.345), (-.262, -.005, 1.18), (-.285, .02, 1.02), (-.272, .06, .88), (-.262, .085, .80)], R4), ([(.150, 0, 1.392), (.215, 0, 1.345), (.268, .02, 1.20), (.270, .10, 1.10), (.215, .17, 1.18), (.170, .185, 1.26)], R4)])
kisi(.60, -.05, (.30, .070, .030), (.075, .085, .10), None, [([(-.130, 0, 1.36), (-.215, .01, 1.375), (-.295, .02, 1.42), (-.335, .05, 1.56), (-.25, .07, 1.70), (-.185, .07, 1.77)], R4), ([(.130, 0, 1.36), (.215, .01, 1.375), (.295, .02, 1.42), (.335, .05, 1.56), (.25, .07, 1.70), (.185, .07, 1.77)], R4)], .97, .10)
# başa tutulan gazete (yazısız gri şeritler)
gz = M((.70, .67, .58), .8); a = np.linspace(-1, 1, 41); b = np.linspace(-1, 1, 21); v = [(.60 + .27 * u, -.05 + .19 * t, 1.835 - .075 * abs(u) ** 1.8 + .018 * fbm(u * 2, t * 2, 3) + .075 * t) for t in b for u in a]; o = mesh('gazete', v, izgara(41, 21), gz); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012
# şemsiye
sx, sy, tz = -.33, .19, 2.16; Rm = .62 * (.12 + .88 * AC); dus = .27 + .5 * (1 - AC); sr = M((.80, .40, .03), .75); tr = sr.N.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = (.95, .52, .06, 1); mx = sr.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .45; out = sr.N['Material Output']; onceki = out.inputs[0].links[0].from_socket; sr.L.new(onceki, mx.inputs[1]); sr.L.new(tr.outputs[0], mx.inputs[2]); sr.L.new(mx.outputs[0], out.inputs[0]); sr.gurultu(300, kab=.0006)
SX = -.42; v = [(SX, sy, tz)]; f = []; nj, nk = 26, 128
def kubbe(u, t): sg = abs(math.sin(4 * t)); r_ = Rm * math.sin(u * 1.32) / math.sin(1.32) * (1 - .055 * sg * u ** 2); return (SX + r_ * math.cos(t), sy + r_ * math.sin(t), tz - dus * (1 - math.cos(u * 1.32)) / (1 - math.cos(1.32)) + .030 * sg * u ** 3 - .010 * sg * math.sin(np.pi * u))
for j in range(1, nj + 1):
    for k in range(nk): v.append(kubbe(j / nj, k / nk * 2 * np.pi))
f = [(0, 1 + k, 1 + (k + 1) % nk) for k in range(nk)] + [(1 + j * nk + k, 1 + (j + 1) * nk + k, 1 + (j + 1) * nk + (k + 1) % nk, 1 + j * nk + (k + 1) % nk) for j in range(nj - 1) for k in range(nk)]; mesh('kumas', v, f, sr); mt = M((.5, .5, .5), .25, 1.); ah = M((.10, .045, .018), .3)
for k in range(8): boru([np.array(kubbe(u, k / 8 * 2 * np.pi)) - [0, 0, .006] for u in np.linspace(.02, 1, 8)], [.0035] * 8, mt, n=20, k=8); p = np.array(kubbe(1, k / 8 * 2 * np.pi)); boru([p + [0, 0, .01], p - [0, 0, .02]], [.006, .003], mt, n=4, k=8)
boru([(SX, sy, tz + .07), (SX, sy, tz)], [.004, .010], ah, n=5, k=10); boru([(SX, sy, tz), (-.345, sy, 1.18)], [.0075, .0075], mt, n=6, k=12); boru([(-.352, sy, 1.27), (-.340, sy, 1.12)], [.015, .015], ah, n=5, k=12)
# yağmur
ym = bpy.data.materials.new('yag'); ym.use_nodes = True; nd, lk = ym.node_tree.nodes, ym.node_tree.links; nd.clear(); em = nd.new('ShaderNodeEmission'); em.inputs[0].default_value = (.66, .78, .92, 1); em.inputs[1].default_value = .85; tp = nd.new('ShaderNodeBsdfTransparent'); mx = nd.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .34; ou = nd.new('ShaderNodeOutputMaterial'); lk.new(tp.outputs[0], mx.inputs[1]); lk.new(em.outputs[0], mx.inputs[2]); lk.new(mx.outputs[0], ou.inputs[0]); v = []; f = []
if not os.environ.get('YAGMURSUZ'):
    for _ in range(5200):
        y = rng.uniform(-2.2, 9); xx = rng.uniform(-1.1, 1.1) * (1 + (y + 3.7) * .32); z = rng.uniform(-.1, 4.6)
        if (xx - SX) ** 2 + (y - sy) ** 2 < .64 ** 2 and z < tz - .1: continue
        l = rng.uniform(.10, .24); g_ = .0011 + .00025 * (y + 3.7) * .6; s = len(v); v += [(xx, y, z), (xx + g_, y, z), (xx + g_ - l * .13, y, z - l), (xx - l * .13, y, z - l)]; f.append((s, s + 1, s + 2, s + 3))
    o = mesh('yagmur', v, f, ym, smooth=False); o.visible_shadow = False; o.visible_glossy = False
    v = []; f = []   # yerde sıçramalar
    for _ in range(900):
        y = rng.uniform(-1.6, 6); xx = rng.uniform(-1, 1) * (1 + (y + 3.7) * .32)
        for _ in range(4): a = rng.uniform(0, 7); h = rng.uniform(.008, .035); s = len(v); X = xx + .014 * math.cos(a); v += [(X, y, .004), (X + .0014, y, .004), (X + .012 * math.cos(a), y, h)]; f.append((s, s + 1, s + 2))
    o = mesh('sicrama', v, f, ym, smooth=False); o.visible_shadow = False
ciz(sys.argv[-1])
