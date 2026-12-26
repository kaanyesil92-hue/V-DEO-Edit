"""Çıkmaz sokak: taş duvar, ahşap kapı, arkasında lavanta tarlası, duvar dibinde kuru lavanta. İnsan yok.
python cikmaz.py CIKTI.png ACIKLIK(0-1) KAMERA_Y [OK=1 altın ok yerde] [YAPRAK=1 kapı altından mor yaprak]
Kapıdan ışık sızmaz: arkası sıradan gündüz, yalnız çiçek görünür."""
import os; os.environ.setdefault('DAR', '1.0'); os.environ.setdefault('SAKSI', '0')
from ari import *
AR = sys.argv[1:]; OUT, AC, KY = AR[0], float(AR[1]), float(AR[2]); OK, YAP = (os.environ.get(k, '0') == '1' for k in ('OK', 'YAPRAK'))
ortak.SIS = ((.84, .66, .56), 14, 90, .80)
from parca import *
r = sc.render; WY = 4.2   # duvarın ön yüzü
kamera((0, KY, 1.55), (0, KY + 6, 1.55), float(os.environ.get('LENS', 30)), -.235, f=5.6, odak=WY - KY)
w = dunya((1, 1, 1), 1); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = (.92, .68, .52, 1); e[1].color = (.24, .40, .60, 1); e[1].position = .55; q = e.new(.20); q.color = (.72, .64, .62, 1); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .85
isik('SUN', (-.42, -2.6, 3.0), (0, 0, 0), 5.0, (1, .82, .60), .035); isik('AREA', (.6, -3, 4), (0, 3, 1), 70, (.86, .9, 1), 3)
mesh('yer', [(-20, -12, 0), (20, -12, 0), (20, WY + .35, 0), (-20, WY + .35, 0)], [(0, 1, 2, 3)], tas_yer(), smooth=False)
for yan in (-1, 1):
    y = WY + .1
    for i in (1, 2, 3, 4): y -= ev(yan, i, y, True)
# duvar: sıra sıra düzensiz taşlar, ortada kapı boşluğu
KW, KH, DH = .56, 2.12, 3.05; har = M((.20, .165, .125), .95).gurultu(30, kab=.01); tas3 = [M(c, .88).gurultu(7, (tuple(np.array(c) * .72), tuple(np.array(c) * 1.2)), .012).gurultu(45, kab=.005) for c in ((.42, .355, .27), (.36, .30, .225), (.47, .40, .31), (.33, .285, .23))]
for a_, b_, z0, z1 in ((-3.4, -KW, 0, DH), (KW, 3.4, 0, DH), (-KW, KW, KH, DH)): kutu((a_, WY + .05, z0), (b_, WY + .45, z1), har)
z = 0; k = 0
while z < DH - .05:
    h = min(rng.uniform(.17, .27), DH - z); x = -3.4 - rng.uniform(0, .3)
    while x < 3.4:
        g_ = rng.uniform(.26, .58); a_, b_ = x, x + g_; x = b_; d = rng.uniform(0, .035)
        for lo, hi in (((a_, min(b_, -KW - .14)), (max(a_, KW + .14), b_)) if z < KH + .16 else ((a_, b_),)):
            if hi - lo > .07: kutu((lo + .007, WY + d, z + .007), (hi - .007, WY + .2, z + h - .007 - rng.uniform(0, .012)), tas3[rng.integers(4)], rng.uniform(.018, .040), 3)
    z += h
for s in (-1, 1): kutu((min(s * KW, s * (KW + .14)), WY - .05, 0), (max(s * KW, s * (KW + .14)), WY + .46, KH + .02), tas3[2], .02)
kutu((-KW - .24, WY - .07, KH), (KW + .24, WY + .47, KH + .20), tas3[2], .025); kutu((-KW - .10, WY - .16, 0), (KW + .10, WY + .5, .07), tas3[0], .02)
for i in range(16): kutu((-3.4 + i * .43, WY - .10, DH + rng.uniform(0, .012)), (-3.4 + i * .43 + .42, WY + .56, DH + .085), kir, .018)
V, F, K = [], [], []   # duvarın solundan sarkan sarmaşık
for P_, n in (([(-1.62, WY - .03, 3.12), (-1.25, WY - .05, 3.05), (-1.02, WY - .05, 2.62), (-1.06, WY - .04, 2.1)], 900), ([(1.7, WY - .03, 3.12), (1.2, WY - .05, 3.10), (.75, WY - .05, 2.95)], 520)):
    boru(P_, [.018, .014, .012, .008], M((.13, .075, .04), .85), n=40, k=8); Q = egri(P_, 300)
    for _ in range(n):
        c_ = Q[rng.integers(300)] + np.clip(rng.normal(0, 1, 3), -1.5, 1.5) * [.09, .03, .09] + [0, -.03, -.03]; R = rng.uniform(.022, .045); a_ = nrm(np.array([rng.normal(), rng.normal() * .4, rng.normal()])); b_ = nrm(np.cross(a_, [rng.normal() * .4, 1, rng.normal() * .4])); s = len(V); V += [c_ + (a_ * math.cos(t) + b_ * math.sin(t)) * R * q for t, q in ((0, 1.15), (.75, .62), (1.35, 1.), (2.1, .6), (2.8, .85), (3.5, .85), (4.2, .6), (4.95, 1.), (5.55, .62))]; F.append(tuple(range(s, s + 9))); K += [np.array((.11, .19, .05)) * rng.uniform(.5, 1.5)] * 9
boya(mesh('sarmasik', V, F, renkli(.6), smooth=False), K)
# kapı: dik tahtalar, menteşe solda, bahçeye doğru açılır
kapi = [M(c, .62).gurultu(4, (tuple(np.array(c) * .6), tuple(np.array(c) * 1.3)), .006, gerg=(11, 11, .5)) for c in ((.105, .20, .19), (.12, .22, .205), (.092, .18, .175))]; dem = M((.05, .042, .036), .45, .7).gurultu(50, kab=.002); once = set(C.objects)
for i in range(6): x0 = .012 + i * .1815; kutu((x0, 0, .09), (x0 + .176, .045, KH - .012), kapi[i % 3], .007)
kutu((.016, .020, .094), (1.095, .040, KH - .016), M((.030, .055, .052), .8), 0)   # tahtaların arkası kapalı: aradan ışık görünmez
for z_ in (.42, 1.70): kutu((.012, -.012, z_), (.70, .002, z_ + .055), dem, .004); [kutu((.10 + j * .1815 - .011, -.020, z_ + .017), (.10 + j * .1815 + .011, -.010, z_ + .038), dem, .004) for j in range(4)]
kutu((.955, -.012, .93), (1.03, .002, 1.17), dem, .006); boru([(.99, -.012, 1.12), (.99, -.065, 1.11), (.99, -.070, 1.02), (.99, -.012, 1.00)], [.010, .011, .011, .010], dem, n=20, k=10)
kp = bpy.data.objects.new('kapi', None); C.objects.link(kp)
for o in [o for o in C.objects if o not in once and o is not kp]: o.parent = kp
kp.location = (-KW + .01, WY + .13, 0); kp.rotation_euler = (0, 0, math.radians(84 * AC))
# arkası: toprak yol, lavanta sıraları, tepeler
LMm = renkli(.6); tr = LMm.N.new('ShaderNodeBsdfTranslucent'); mx = LMm.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .30; at_ = next(n for n in LMm.N if n.type == 'ATTRIBUTE'); LMm.L.new(at_.outputs['Color'], tr.inputs[0]); ls = [l for l in LMm.L if l.from_node == LMm.b][0]; to = ls.to_socket; LMm.L.remove(ls); LMm.L.new(LMm.b.outputs[0], mx.inputs[1]); LMm.L.new(tr.outputs[0], mx.inputs[2]); LMm.L.new(mx.outputs[0], to)
yk = lambda x, y: .03 * fbm(x * .8, y * .8, 2.) - .03; X = np.linspace(-1, 1, 90); Y = WY + .3 + np.linspace(0, 1, 160) ** 1.8 * 70
mesh('toprak', [(t * (4 + (y - WY) * .9), y, yk(t * (4 + (y - WY) * .9), y)) for y in Y for t in X], izgara(90, 160), M((.2, .14, .08), .95).gurultu(5, ((.13, .080, .048), (.29, .19, .11)), .01).gurultu(60, kab=.006))
if AC > .02:
    OB = [obek(i, True, LMm) for i in range(6)]
    for i in range(-14, 14):
        x0 = (i + .5) * 1.16; y = WY + .75
        while y < 34:
            if abs(x0) < 1.4 + (y - KY) * .26: o = bpy.data.objects.new('o', OB[rng.integers(6)]); C.objects.link(o); x = x0 + rng.normal(0, .04); o.location = (x, y, yk(x, y) - .02); o.rotation_euler = (0, 0, rng.uniform(0, 7)); o.scale = [rng.uniform(1.0, 1.3)] * 3
            y += rng.uniform(.30, .38) * (1 + max(0, y - 14) * .05)
    for k, (yy, hh, sd) in enumerate(((70, 5.5, 3), (95, 10, 9))):
        XX = np.linspace(-60, 60, 120); m = M((0, 0, 0), 1); c = np.array([.40, .28, .34]) * (1 - k * .4) + np.array([.80, .56, .48]) * k * .4; m.isi(tuple(c), 1.); m.L.new(m.b.outputs[0], m.N['Material Output'].inputs[0]); mesh('tepe', [(x, yy, -3) for x in XX] + [(x, yy, hh * (.55 + .8 * fbm(x * .02 + sd, sd, 0, 4))) for x in XX], izgara(120, 2), m)
# baştaki kuru çiçekten bir tane, duvarın dibinde
KM = kuru_malz(); V, F, K = [], [], []; DK = .235
for x_, e_, b_, o_, k_ in ((KW + .40, -.30, 2.0, 1.1, 1.9), (KW + .47, .75, 1.7, 1.0, 1.15)): basak(0, 0, e_, b_, k_, o_, V, F, K, DK, (x_, WY - .13, 0), k_ + .1)
boya(mesh('kurubasak', V, F, KM), K); KM = renkli(.7)
# sapların dibi: taşların arasına birikmiş, kenarı düzensiz alçak toprak ve ufak kesekler
TX, TY = np.linspace(KW + .12, KW + .80, 90), np.linspace(WY - .36, WY + .03, 60); tz = lambda x, y: .050 * max(0, 1 - ((x - KW - .43) / .24) ** 2 - ((y - WY + .06) / .17) ** 2) ** .6 * (.7 + .6 * fbm(x * 9, y * 9, 4.)) + .022 * fbm(x * 16, y * 16, 8.) - .016
tm = M((.13, .092, .060), .97).gurultu(24, ((.085, .060, .038), (.19, .135, .088)), .010).gurultu(90, kab=.006)
mesh('birikinti', [(x, y, tz(x, y)) for y in TY for x in TX], izgara(60, 90), tm); r2 = np.random.default_rng(5)
for _ in range(34): x, y = KW + .43 + r2.normal(0, .15), WY - .10 - abs(r2.normal(0, .08)); R = r2.uniform(.005, .013); v_, _, f_ = elipsoit((0, 0, 0), (R, R * .8, R * .7), 8, 10); mesh('kesek', v_ + [x, y, max(0, tz(x, y)) + R * .3], f_, tm)
V, F, K = [], [], []
def yaprak(n, fx, fy, renk):
    for _ in range(n): x, y = fx(), fy(); t = rng.uniform(0, 7); R = rng.uniform(.008, .017); b_ = rng.uniform(-.4, .4); s = len(V); z = .012 + (.07 if y > WY - .16 else 0); V.extend([(x + R * a_ * math.cos(t) - R * c_ * math.sin(t) * .55, y + R * a_ * math.sin(t) + R * c_ * math.cos(t) * .55, z + R * abs(a_) * .5 * abs(b_)) for a_, c_ in ((-1, 0), (-.2, 1), (1, .1), (-.2, -1))]); F.append((s, s + 1, s + 2, s + 3)); K.extend([np.array(renk) * rng.uniform(.6, 1.4)] * 4)
yaprak(60, lambda: KW + .5 + rng.normal(0, .22), lambda: WY - .16 - abs(rng.normal(0, .16)), (.26, .17, .08))
if YAP: yaprak(300, lambda: rng.normal(.05, .30), lambda: WY - .02 - abs(rng.normal(0, .55)), (.36, .15, .56))
boya(mesh('yapraklar', V, F, KM, smooth=False), K)
if OK:   # altın ok, taşların üstünde kapıya yatar (gönder okuyla aynı biçim); gölgesi ve üstüne düşen yapraklar gerçek
    P = [(-.105, -.46), (-.105, .06), (-.30, .06), (0, .44), (.30, .06), (.105, .06), (.105, -.46)]; m = M((.95, .50, .07), .38, .55).isi((1, .46, .05), .22); OY = WY - .66; v = [(x, OY + y, .050) for x, y in P]
    o = mesh('ok', v + [(x, y, .016) for x, y, _ in v], [tuple(range(7)), tuple(range(13, 6, -1)), *[(i, i + 7, (i + 1) % 7 + 7, (i + 1) % 7) for i in range(7)]], m, smooth=False); q = o.modifiers.new('p', 'BEVEL'); q.width = .010; q.segments = 3
    isik('AREA', (0, OY - .3, .9), (0, OY, 0), 5, (1, .80, .50), .5); V, F, K = [], [], []; r3 = np.random.default_rng(11)
    for x_, y_ in ((-.05, .28), (.09, .19), (-.13, .13), (.02, .36), (.05, -.12)):
        t = r3.uniform(0, 7); R = .020; s_ = len(V); V += [(x_ + R * (a_ * math.cos(t) - c_ * math.sin(t) * .55), OY + y_ + R * (a_ * math.sin(t) + c_ * math.cos(t) * .55), .056 + .007 * abs(a_)) for a_, c_ in ((-1, 0), (-.2, 1), (1, .1), (-.2, -1))]; F.append((s_, s_ + 1, s_ + 2, s_ + 3)); K += [(.36, .15, .56)] * 4
    boya(mesh('okyaprak', V, F, KM, smooth=False), K)
sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 16; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03
if os.environ.get('BOLGE'):   # yalnız şu bölgeleri yeniden çiz: "x0,x1,y0,y1;..." (0-1, y alttan) → CIKTI.0.png, ...
    for i, b in enumerate(os.environ['BOLGE'].split(';')): r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, b.split(',')); ciz(OUT.replace('.png', f'.{i}.png'))
else: ciz(OUT)
