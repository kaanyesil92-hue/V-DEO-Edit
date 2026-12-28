"""Lavanta tarlası, uçuş döngüsü. python tarla.py kuru|mor|tomurcuk DUZEN KLASOR [ilk son]
DUZEN: dongu (kusursuz döner) | dur (döngüden yavaşlayıp durur, yükselir) | giris (yüksekten alçalıp döngüye girer) | yol (alçak uçuş döngüsü) | tikali (yolun önü boydan boya kuru otla kapalı, önünde durur)
Tarla y yönünde PD metrede bir kendini tekrar eder; arı ayrı katmandır (ari_kat.py)."""
from ari import *
AR = sys.argv[1:]; HAL, DUZ, OUT = AR[:3]; MOR = HAL != 'kuru'; TOM = HAL == 'tomurcuk'; PD = 3.4; RD = PD / 2 / math.pi
def hlk(y): return RD * np.cos(y / RD), RD * np.sin(y / RD)   # y eksenini silindire sar: gürültü PD'de bir tekrar eder
def pf(x, y, s, o=5, sd=0.): a, b = hlk(y); return fbm(x * s + sd, a * s, b * s, o)
ortak.SIS = ((.80, .50, .36), 5, 60, .80) if MOR else ((.50, .42, .32), 4, 42, .88)
r = sc.render; sc.cycles.transparent_max_bounces = 32
KAM = kamera((0, -1., 1.02), (0, 5, 1.02), 38, -.335, f=26, odak=.85); BAG = []
w = dunya((1, 1, 1), 1); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.02; mr.inputs[2].default_value = .42; rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
D_ = ((.95, .56, .34), (.62, .50, .52), (.20, .31, .50)) if MOR else ((.60, .49, .36), (.46, .41, .34), (.30, .30, .28))
e[0].color = (*D_[0], 1); e[1].color = (*D_[2], 1); q = e.new(.42); q.color = (*D_[1], 1); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], mr.inputs[0])
nz = N.new('ShaderNodeTexNoise'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 9); nz.inputs['Scale'].default_value = 2.4; nz.inputs['Detail'].default_value = 8; L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector']); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .55; ad.inputs[2].default_value = -.27; L.new(nz.outputs[0], ad.inputs[0]); tp = N.new('ShaderNodeMath'); L.new(mr.outputs[0], tp.inputs[0]); L.new(ad.outputs[0], tp.inputs[1]); L.new(tp.outputs[0], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .95 if MOR else .85
if MOR: isik('SUN', (-1.7, 4., 2.7), (0, 0, 0), 9.5, (1, .72, .44), .035); BAG.append(isik('AREA', (1.6, -2.4, 2.6), (0, 0, .95), 60, (.80, .84, 1), 2))
else: isik('SUN', (2.6, 1.6, 3.2), (0, 0, 0), 4.2, (1, .86, .66), .03); BAG.append(isik('AREA', (-1.6, -2.4, 2.6), (0, 0, .95), 60, (.85, .88, 1), 2))
# toprak: karık karık, kuruda çatlak
ARA = 1.22
def yz(x, y): return .10 * (np.cos(2 * np.pi * x / ARA) * -.5) - .02 + .05 * pf(x, y, .5) + .018 * pf(x, y, 6, 5, 2.)
a = np.linspace(0, 1, 640); Y = -1.8 + a ** 1.9 * 80; b = np.linspace(-1, 1, 320); V = [(t * (2.6 + (y + 1.8) * .85), y) for y in Y for t in b]; tp_ = M((.1, .06, .035), .95); N, L = tp_.N, tp_.L; q = N.new('ShaderNodeSeparateXYZ'); L.new(tp_.tc.outputs['Object'], q.inputs[0]); cb = N.new('ShaderNodeCombineXYZ'); L.new(q.outputs[0], cb.inputs[0])
for i, op in ((1, 'COSINE'), (2, 'SINE')): a1, a2, a3 = [N.new('ShaderNodeMath') for _ in range(3)]; a1.operation = 'MULTIPLY'; a1.inputs[1].default_value = 1 / RD; a2.operation = op; a3.operation = 'MULTIPLY'; a3.inputs[1].default_value = RD; L.new(q.outputs[1], a1.inputs[0]); L.new(a1.outputs[0], a2.inputs[0]); L.new(a2.outputs[0], a3.inputs[0]); L.new(a3.outputs[0], cb.inputs[i])
class TC: outputs = {'Object': cb.outputs[0]}
tp_.tc = TC; tp_.gurultu(5, ((.13, .080, .045), (.26, .175, .105)) if not MOR else ((.13, .080, .048), (.27, .175, .10)), .01).gurultu(60, kab=.006)
if not MOR: vo = tp_.N.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 6.5; dn = tp_.N.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 5; dn.inputs['Detail'].default_value = 5; tp_.L.new(tp_.tc.outputs['Object'], dn.inputs['Vector']); vm = tp_.N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'; vm.inputs[1].default_value = (.22, .22, .22); tp_.L.new(dn.outputs['Color'], vm.inputs[0]); tp_.L.new(tp_.tc.outputs['Object'], vm.inputs[2]); tp_.L.new(vm.outputs[0], vo.inputs['Vector']); m2 = tp_.N.new('ShaderNodeMapRange'); m2.inputs[2].default_value = .05; tp_.L.new(vo.outputs[0], m2.inputs[0]); tp_.bump(m2.outputs[0], .03, .9)
mesh('yer', [(x, y, yz(x, y)) for x, y in V], izgara(320, 640), tp_)
# lavanta öbeği: gövdeler + başaklar (yandan başak, papatya değil)
def obek(sd):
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
LM = renkli(.6); OB = [obek(i) for i in range(7)]; say = 0
if MOR:   # ince yaprak ve çiçekten ışık geçer
    tr = LM.N.new('ShaderNodeBsdfTranslucent'); mx = LM.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .30; at_ = next(n for n in LM.N if n.type == 'ATTRIBUTE'); LM.L.new(at_.outputs['Color'], tr.inputs[0]); ls = [l for l in LM.L if l.from_node == LM.b][0]; to = ls.to_socket; LM.L.remove(ls); LM.L.new(LM.b.outputs[0], mx.inputs[1]); LM.L.new(tr.outputs[0], mx.inputs[2]); LM.L.new(mx.outputs[0], to)
for i in range(-34, 35):
    x0 = (i + .5) * ARA; n = 10; sira = [(rng.normal(0, .035), k * PD / n + rng.uniform(-.03, .03), rng.integers(7), rng.uniform(0, 7), rng.uniform(.88, 1.15) * (1 if MOR else rng.uniform(.75, 1)), rng.random() < .10 and not MOR) for k in range(n)]
    for t in range(-1, 20):
        for dx, y, k, don, ol, bos in sira:
            y += t * PD
            if y < -1.7 or bos or abs(x0) >= 1.6 + (y + 1) * .62 or (y > 28 and rng.random() < .25): continue
            o = bpy.data.objects.new('o', OB[k]); C.objects.link(o); x = x0 + dx; o.location = (x, y, yz(x, y) - .02); o.rotation_euler = (0, 0, don); o.scale = [ol] * 3; say += 1
if DUZ == 'tikali':   # yolu enine kesen, göz hizasına varan sık kuru otlar
    TK = 3.5
    for sr in range(7):
        for x in np.arange(-7, 7, .20): o = bpy.data.objects.new('o', OB[rng.integers(7)]); C.objects.link(o); xx = x + rng.normal(0, .07); yy_ = TK + sr * .21 + rng.normal(0, .07) + .10 * math.sin(x * 1.7); o.location = (xx, yy_, yz(xx, yy_) - .03); o.rotation_euler = (rng.normal(0, .10), rng.normal(0, .12), rng.uniform(0, 7)); q_ = rng.uniform(1.25, 1.75) + .07 * sr; o.scale = (q_ * .9, q_ * .9, q_ * 1.12); say += 1
print('obek', say, flush=True)
if MOR and not TOM:
    V, F, K = [], [], []
    def kat(v, c):   # periyot boyunca çoğalt
        for t in range(-1, 5): s = len(V); V.extend([(a, b + t * PD, z) for a, b, z in v]); F.append(tuple(range(s, s + len(v)))); K.extend([c] * len(v))
    for _ in range(1500): x = rng.normal(0, .33); y = rng.random() * PD; z = yz(x, y) + .004; t = rng.uniform(0, 7); R = rng.uniform(.002, .0055); kat([(x + R * math.cos(t + q), y + R * math.sin(t + q), z + rng.uniform(0, .006)) for q in (0, 1.4, 3.1, 4.6)], np.array((.30, .13, .46)) * rng.uniform(.6, 1.3))
    for _ in range(700): x = rng.normal(0, .5); y = rng.random() * PD; z = yz(x, y); t = rng.uniform(0, 7); h = rng.uniform(.02, .075); kat([(x - .002, y, z), (x + .002, y, z), (x + .3 * h * math.cos(t), y + .3 * h * math.sin(t), z + h)], np.array((.16, .22, .07)) * rng.uniform(.6, 1.3))
    boya(mesh('dokulen', V, F, LM, smooth=False), K)
# tepeler
for k, (yy, hh, sd) in enumerate(((68, 5.5, 3), (95, 11, 9), (130, 19, 21))):
    X = np.linspace(-95, 95, 160); H_ = np.array([hh * (.55 + .8 * fbm(x * .017 + sd, sd, 0, 4)) for x in X]); m = M((0, 0, 0), 1); c = (np.array([.36, .24, .30]) * (1 - k * .28) + np.array([.90, .56, .42]) * k * .28) if MOR else (np.array([.30, .245, .18]) * (1 - k * .28) + np.array([.57, .47, .35]) * k * .28); m.isi(tuple(c), 1.); m.L.new(m.b.outputs[0], m.N['Material Output'].inputs[0]); BAG.append(mesh('tepe', [(x, yy, -3) for x in X] + [(x, yy, h) for x, h in zip(X, H_)], izgara(160, 2), m))
# uçuş: her kare (y, z)
ND, NS, NG, NY = 54, 48, 26, 60; ye = lambda t: 1 - (1 - t) ** 3; v = PD / (ND if HAL == 'kuru' else 60)
if DUZ == 'dongu': N_ = ND if HAL == 'kuru' else 60; YOL = [(PD * k / N_, 1.02) for k in range(N_)]
if DUZ == 'dur': YOL = [(v * NS * (t - t ** 2 / 2) , 1.02 + .75 * t * t * (3 - 2 * t)) for t in (np.arange(NS) + 1) / NS]
if DUZ == 'giris': YOL = [(v * (k - NG) + PD, 1.02 + 2.3 * (1 - k / NG) ** 2.2) for k in range(NG)]
if DUZ == 'yol': YOL = [(PD * k / NY, .70) for k in range(NY)]
if DUZ == 'tikali': YOL = [(2.55 * (1 - (1 - t) ** 2.1), 1.02) for t in np.linspace(0, 1, 78)]
if DUZ in ('dongu', 'yol'): YOL2 = [(YOL[1][0] * k, YOL[0][1]) for k in range(-1, len(YOL) + 1)]
else: YOL2 = [(2 * YOL[0][0] - YOL[1][0], 2 * YOL[0][1] - YOL[1][1])] + YOL + [YOL[-1] if DUZ in ('dur', 'tikali') else (YOL[-1][0] * 2 - YOL[-2][0], YOL[-1][1])]
B0 = [(o, o.location.y) for o in BAG]; r.use_persistent_data = True; r.use_motion_blur = True; r.motion_blur_shutter = float(os.environ.get('OBT', .4)); sc.cycles.max_bounces = 4; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04; os.makedirs(OUT, exist_ok=True)
for k, (y, z) in enumerate(YOL2):
    KAM.location = (0, -1 + y, z); KAM.keyframe_insert('location', frame=k)
    for o, b in B0: o.location.y = b + y; o.keyframe_insert('location', index=1, frame=k)
a, b = (int(q) for q in AR[3:5]) if len(AR) > 4 else (0, len(YOL)); ad_ = int(os.environ.get('ADIM', 1)); r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; import time
for k in range(a, min(b, len(YOL)), ad_):
    p = f'{OUT}/k{k:03d}.jpg'
    if os.path.exists(p): continue
    t0 = time.time(); sc.frame_set(k + 1); r.filepath = p; bpy.ops.render.render(write_still=True); print('kare', k, round(time.time() - t0, 1), flush=True)
