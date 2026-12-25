"""Aynı lavanta tarlası, iki hâl. python tarla.py kuru|mor CIKTI.png"""
from ari import *
HAL, OUT = sys.argv[-2:]; MOR = HAL == 'mor'
ortak.SIS = ((.80, .50, .36), 5, 60, .80) if MOR else ((.50, .42, .32), 4, 42, .88)
r = sc.render; sc.cycles.transparent_max_bounces = 32
kamera((0, -1., 1.02), (0, 5, 1.02), 38, -.335, f=26, odak=.85)
w = dunya((1, 1, 1), 1); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.02; mr.inputs[2].default_value = .42; rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
D_ = ((.95, .56, .34), (.62, .50, .52), (.20, .31, .50)) if MOR else ((.60, .49, .36), (.46, .41, .34), (.30, .30, .28))
e[0].color = (*D_[0], 1); e[1].color = (*D_[2], 1); q = e.new(.42); q.color = (*D_[1], 1); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], mr.inputs[0])
nz = N.new('ShaderNodeTexNoise'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 9); nz.inputs['Scale'].default_value = 2.4; nz.inputs['Detail'].default_value = 8; L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector']); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; ad.inputs[2].default_value = -.27; L.new(nz.outputs[0], ad.inputs[0]); tp = N.new('ShaderNodeMath'); L.new(mr.outputs[0], tp.inputs[0]); L.new(ad.outputs[0], tp.inputs[1]); L.new(tp.outputs[0], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .95 if MOR else .85
if MOR: isik('SUN', (-1.7, 4., 2.7), (0, 0, 0), 9.5, (1, .72, .44), .035); isik('AREA', (1.6, -2.4, 2.6), (0, 0, .95), 60, (.80, .84, 1), 2)
else: isik('SUN', (2.6, 1.6, 3.2), (0, 0, 0), 4.2, (1, .86, .66), .03); isik('AREA', (-1.6, -2.4, 2.6), (0, 0, .95), 60, (.85, .88, 1), 2)
# toprak: karık karık, kuruda çatlak
ARA = 1.22
def yz(x, y): return .10 * (np.cos(2 * np.pi * x / ARA) * -.5) - .02 + .05 * fbm(x * .35, y * .35) + .018 * fbm(x * 6, y * 6, 2)
a = np.linspace(0, 1, 420); Y = -1.4 + a ** 2.1 * 75; b = np.linspace(-1, 1, 320); V = [(t * (2.2 + (y + 1.4) * .85), y) for y in Y for t in b]; tp_ = M((.1, .06, .035), .95).gurultu(5, ((.13, .080, .045), (.26, .175, .105)) if not MOR else ((.13, .080, .048), (.27, .175, .10)), .01).gurultu(60, kab=.006)
if not MOR: vo = tp_.N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 6.5; dn = tp_.N.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 5; dn.inputs['Detail'].default_value = 5; tp_.L.new(tp_.tc.outputs['Object'], dn.inputs['Vector']); vm = tp_.N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'; vm.inputs[1].default_value = (.22, .22, 0); tp_.L.new(dn.outputs['Color'], vm.inputs[0]); tp_.L.new(tp_.tc.outputs['Object'], vm.inputs[2]); tp_.L.new(vm.outputs[0], vo.inputs['Vector']); m2 = tp_.N.new('ShaderNodeMapRange'); m2.inputs[2].default_value = .05; tp_.L.new(vo.outputs[0], m2.inputs[0]); tp_.bump(m2.outputs[0], .03, .9)
mesh('yer', [(x, y, yz(x, y)) for x, y in V], izgara(320, 420), tp_)
# lavanta öbeği: gövdeler + başaklar (yandan başak, papatya değil)
def obek(sd):
    R_ = np.random.default_rng(sd); n = 170 if MOR else 120; V, F, K = [], [], []
    def ekle(v, f, c): s = len(V); V.extend(v); F.extend([tuple(s + i for i in t) for t in f]); K.extend([c] * len(v))
    for i in range(n):
        az = R_.uniform(0, 7); eg = R_.beta(2, 1.6) * (.85 if MOR else 1.0); h = R_.uniform(.40, .60) * (1 if MOR else .95); d = np.array([math.cos(az), math.sin(az), 0]); sark = (.02 if MOR else R_.uniform(.02, .20)); p = [d * .05 * eg + d * eg * h * .75 * u ** 1.15 + np.array([0, 0, h * math.cos(eg * .6) * u - sark * u ** 4]) for u in np.linspace(0, 1, 7)]; yon_ = np.array([-math.sin(az), math.cos(az), 0]); g = .0022
        c = np.array((.10, .17, .055) if MOR else (.23, .165, .085)) * R_.uniform(.7, 1.25); v = [q_ + s * yon_ * g for q_ in p for s in (-1, 1)] + [q_ + s * d * g for q_ in p for s in (-1, 1)]; ekle(v, [(b_ + 2 * j, b_ + 2 * j + 1, b_ + 2 * j + 3, b_ + 2 * j + 2) for b_ in (0, 14) for j in range(6)], c)
        if not MOR and R_.random() < .10: continue
        T = p[-1] - p[-2]; T = T / np.linalg.norm(T); A_ = np.cross(T, [.3, .2, 1]); A_ /= np.linalg.norm(A_); B_ = np.cross(T, A_); Lb = R_.uniform(.085, .135) * (1 if MOR else .75); hal = 13 if MOR else 9; c0 = np.array((.25, .105, .42) if MOR else (.235, .150, .070)) * R_.uniform(.7, 1.35) + (np.array([.05, .0, .0]) * R_.random() if MOR else 0)
        for k in range(hal):
            u = k / (hal - 1); m_ = p[-1] + T * (u * Lb - .012); rr = (.0098 if MOR else .0085) * math.sin(math.pi * (.18 + .74 * u)) + .002
            for t in range(6 if MOR else 4):
                if not MOR and R_.random() < .3: continue
                th = t * 2 * math.pi / (6 if MOR else 4) + k * .63; o_ = A_ * math.cos(th) + B_ * math.sin(th); q_ = m_ + o_ * rr; s_ = rr * .55; e_ = np.cross(T, o_); ekle([q_ - T * s_ * .9, q_ + e_ * s_, q_ + o_ * s_ * 1.1, q_ - e_ * s_, q_ + T * s_ * 1.7 + o_ * s_ * .5], [(0, 1, 2), (0, 2, 3), (4, 2, 1), (4, 3, 2), (0, 3, 1), (4, 1, 3)], c0 * (.75 + .5 * u) * R_.uniform(.8, 1.2))
    for i in range(420 if MOR else 260):   # dip yaprakları
        az = R_.uniform(0, 7); rr = R_.uniform(0, .20); h = R_.uniform(.10, .30); d = np.array([math.cos(az), math.sin(az), 0]); q0 = d * rr; e_ = np.array([-d[1], d[0], 0]) * .0055; q1 = q0 + d * h * .35 + [0, 0, h * (1 if MOR else .75)]; q2 = q1 + d * h * .22 + [0, 0, h * (.25 if MOR else -.15)]; ekle([q0 - e_, q0 + e_, q1 + e_, q1 - e_, q2], [(0, 1, 2, 3), (3, 2, 4)], np.array((.13, .19, .095) if MOR else (.25, .185, .105)) * R_.uniform(.6, 1.2))
    me = bpy.data.meshes.new('obek'); me.from_pydata([tuple(map(float, q)) for q in V], [], F); me.materials.append(LM.m); me.polygons.foreach_set('use_smooth', [True] * len(F)); a_ = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); K = np.asarray(K, float); a_.data.foreach_set('color', np.column_stack([K, np.ones(len(K))]).ravel()); return me
LM = renkli(.6, Subsurface_Weight=.35 if MOR else 0., Subsurface_Scale=.02); OB = [obek(i) for i in range(7)]; say = 0
for i in range(-34, 35):
    x0 = (i + .5) * ARA; y = -.75 if abs(i + .5) < 1 else -.6
    while y < 62:
        if abs(x0) < 1.6 + (y + 1) * .62 and not (not MOR and rng.random() < .10):
            o = bpy.data.objects.new('o', OB[rng.integers(7)]); C.objects.link(o); x = x0 + rng.normal(0, .035); o.location = (x, y, yz(x, y) - .02); o.rotation_euler = (0, 0, rng.uniform(0, 7)); o.scale = [rng.uniform(.88, 1.15) * (1 if MOR else rng.uniform(.75, 1))] * 3; say += 1
        y += rng.uniform(.30, .38) * (1 if y < 25 else 1.35)
print('obek', say, flush=True)
if MOR:
    V, F, K = [], [], []
    for _ in range(5200):
        x = rng.normal(0, .33); y = -.7 + rng.random() ** 1.8 * 14; z = yz(x, y) + .004; t = rng.uniform(0, 7); R = rng.uniform(.002, .0055); s = len(V); V += [(x + R * math.cos(t + q), y + R * math.sin(t + q), z + rng.uniform(0, .006)) for q in (0, 1.4, 3.1, 4.6)]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.30, .13, .46)) * rng.uniform(.6, 1.3)] * 4
    for _ in range(2600):
        x = rng.normal(0, .5); y = -.7 + rng.random() ** 1.6 * 16; z = yz(x, y); t = rng.uniform(0, 7); h = rng.uniform(.02, .075); s = len(V); V += [(x - .002, y, z), (x + .002, y, z), (x + .3 * h * math.cos(t), y + .3 * h * math.sin(t), z + h)]; F.append((s, s + 1, s + 2)); K += [np.array((.16, .22, .07)) * rng.uniform(.6, 1.3)] * 3
    boya(mesh('dokulen', V, F, LM, smooth=False), K)
# tepeler
for k, (yy, hh, sd) in enumerate(((68, 5.5, 3), (95, 11, 9), (130, 19, 21))):
    X = np.linspace(-95, 95, 160); H_ = np.array([hh * (.55 + .8 * fbm(x * .017 + sd, sd, 0, 4)) for x in X]); m = M((0, 0, 0), 1); c = (np.array([.36, .24, .30]) * (1 - k * .28) + np.array([.90, .56, .42]) * k * .28) if MOR else (np.array([.30, .245, .18]) * (1 - k * .28) + np.array([.57, .47, .35]) * k * .28); m.isi(tuple(c), 1.); m.L.new(m.b.outputs[0], m.N['Material Output'].inputs[0]); mesh('tepe', [(x, yy, -3) for x in X] + [(x, yy, h) for x, h in zip(X, H_)], izgara(160, 2), m)
# arı
K_ = ari('a', True); BO = .185
if MOR: koy(K_, (-.03, -.28, 1.075), BO, (1.02, -.10, .30))
else: koy(K_, (.015, -.28, 1.07), BO, (1.10, .04, -.10))
if MOR and True: pass
ciz(OUT)
