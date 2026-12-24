"""Asıl cümle: alçak bakış, boş toprak; filiz sonradan çıkar. python toprak4.py CIKTI_DIZINI ; KARE=.. ; 45 kare (0 = boş)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
D = sys.argv[-1]; os.makedirs(D, exist_ok=True); r = sc.render; r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; N = 45
kamera((0, -3.0, .86), (0, 0, .22), 98, -.20, f=1.6, odak=3.03); dunya((.46, .50, .50), 1.0)
isik('SUN', (3.4, 1.2, 2.4), (0, 0, 0), 6.5, (1, .84, .62), .06); isik('AREA', (-3, -2, 3), (0, 0, 0), 60, (.62, .76, 1), 3)
# toprak: kesek kesek, ortası hafif kabarık
q = 420; a = np.linspace(-1, 1, q); X, Y = np.meshgrid(np.sign(a) * np.abs(a) ** 1.7 * 5.5, -2.6 + (a + 1) / 2 * 9)
def hz(x, y): k = mn.voronoi(Vector((x * 3.2 + .3 * fbm(x * 3, y * 3), y * 3.2, 0)))[0]; return .07 * fbm(x * .9, y * .9) + .13 * max(0, .45 - k[0]) + .035 * fbm(x * 7, y * 7, 2) + .012 * fbm(x * 22, y * 22, 4, 3) + .05 * math.exp(-(x * x + y * y) / .10)
Z = np.array([hz(x, y) for x, y in zip(X.ravel(), Y.ravel())]).reshape(X.shape); H0 = hz(0, 0)
tp = M((.05, .03, .018), .95).gurultu(6, ((.032, .018, .010), (.125, .074, .040))); tp.gurultu(70, kab=.012); mesh('toprak', np.stack([X, Y, Z - H0], -1).reshape(-1, 3), izgara(q, q), tp)
def tas(n, col, r0, r1, m):
    v = []; f = []; ph = np.linspace(-np.pi / 2, np.pi / 2, 6); th = np.arange(9) / 9 * 2 * np.pi
    for _ in range(n):
        x, y = rng.normal(0, 1.5), rng.uniform(-2.2, 4); R = r0 + (r1 - r0) * rng.random() ** 3
        if x * x + y * y < .02: continue
        z = hz(x, y) - H0 + R * .35; s = len(v); e = rng.uniform(.6, 1.2, 3); sd = rng.uniform(0, 99)
        for p in ph:
            for t in th: k = R * (1 + .28 * fbm(math.cos(t) * math.cos(p) * 1.5 + sd, math.sin(t) * math.cos(p) * 1.5, math.sin(p) * 1.5, 2)); v.append((x + e[0] * k * math.cos(p) * math.cos(t), y + e[1] * k * math.cos(p) * math.sin(t), z + e[2] * k * math.sin(p) * .7))
        f += [(s + j * 9 + k, s + j * 9 + (k + 1) % 9, s + j * 9 + 9 + (k + 1) % 9, s + j * 9 + 9 + k) for j in range(5) for k in range(9)]
    mesh('tas', v, f, m)
tas(2600, 0, .006, .045, tp); tas(260, 0, .008, .035, M((.16, .14, .12), .8).gurultu(30, kab=.004))
# birkaç kuru yaprak (kütüğün ormanı)
for i in range(46):
    x, y = rng.uniform(-2.2, 2.2), rng.uniform(-1.2, 5) ; L = rng.uniform(.16, .30)
    if abs(x) < .55 and -1.2 < y < 1.2: continue
    U = np.linspace(0, 1, 11); W_ = L * .34 * np.sin(np.pi * U ** .8); c = [(.36, .13, .03), (.50, .27, .05), (.22, .09, .035)][i % 3]; cu = rng.uniform(.2, 1) * L; A = rng.uniform(0, 7); t1, t2 = rng.normal(0, .25, 2); v = []
    for j, u in enumerate(U):
        for e in (-1, 0, 1): a_, b_ = (u - .5) * L, e * W_[j] * (1 + .12 * (j % 2)); v.append((x + a_ * math.cos(A) - b_ * math.sin(A), y + a_ * math.sin(A) + b_ * math.cos(A), hz(x, y) - H0 + .035 + cu * (u - .5) ** 2 + abs(b_) * .4 + t1 * a_ + t2 * b_))
    mesh('yap', v, izgara(3, 11), M(c, .6, Subsurface_Weight=.1, Subsurface_Scale=.02))
# arkada bulanık gövdeler ve puslu fon (ışık huzmesi yok)
bg = M((0, 0, 0), 1); bg.L.new(bg.rampa(bg.tc.outputs['Generated'], (.0, .8), ((.34, .27, .13), (.60, .62, .44))), bg.b.inputs['Emission Color']); bg.b.inputs['Emission Strength'].default_value = 1.1
gr = bg.N.new('ShaderNodeSeparateXYZ'); bg.L.new(bg.tc.outputs['Generated'], gr.inputs[0]); rp = next(n for n in bg.N if n.type == 'VALTORGB'); bg.L.new(gr.outputs[2], rp.inputs[0]); mesh('fon', [(-14, 14, -2), (14, 14, -2), (14, 14, 9), (-14, 14, 9)], [(0, 1, 2, 3)], bg, smooth=False)
for i in range(15):
    y = 7.5 + 6 * i / 15; x = rng.uniform(-1, 1) * (1.2 + y * .36); R = rng.uniform(.10, .24); p = (y - 5) / 9; c = np.array([.085, .062, .040]) * (1 - p) + np.array([.42, .38, .24]) * p; eg = rng.normal(0, .2); o = boru([(x, y, -.5), (x + eg * .5, y, 3), (x + eg, y, 7)], [R * 1.15, R, R * .8], M(tuple(c * .7), .95).isi(tuple(c), .3 + .7 * p), n=8, k=12); o.visible_shadow = False
# filiz: eğik gövde toprağı yarar, doğrulur, iki çenek açılır, ardından iki gerçek yaprak
gs = M((.26, .40, .11), .45, Subsurface_Weight=.25, Subsurface_Scale=.02); ym = M((.10, .30, .035), .42, Subsurface_Weight=.15, Subsurface_Scale=.02).gurultu(40, ((.075, .24, .025), (.16, .38, .05)), .002); yum = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))
FL = []
def yaprak(p, az, el, L, gen, kiv, m):
    ca, sa = math.cos(az), math.sin(az); v = []
    for u in np.linspace(0, 1, 15):
        w = L * gen * math.sin(math.pi * min(1, u ** .75)) ** .8 + .0006; e_ = el - kiv * u; ax = L * (u * math.cos(el) + .0); az_ = L * (u * math.sin(el) - kiv * u * u * .5)
        for e in np.linspace(-1, 1, 7): y_ = e * w; z_ = az_ + .28 * w * e * e - .010 * L * math.cos(e * 9) * 0; v.append((p[0] + ax * ca - y_ * sa, p[1] + ax * sa + y_ * ca, p[2] + z_))
    o = mesh('y', v, izgara(7, 15), m, sub=1); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; FL.append(o)
def filiz(f):
    for o in FL: bpy.data.objects.remove(o)
    FL.clear(); g = f / (N - 1)
    if g <= 0: return
    b = yum(g / .75); h = .035 + .40 * b; kv = 1 - yum((g - .12) / .5); P = [(0, 0, -.05), (.012 * b, 0, h * .35), (.02 - .05 * kv, 0, h * .75), (.035 - .10 * kv, 0, h)]
    FL.append(boru(P, [.021, .019, .016, .014], gs, n=30, k=14)); uc = np.array(P[-1]); ac = yum((g - .22) / .55); L = .06 + .20 * yum((g - .10) / .75)
    for az, k in ((.25, 1), (math.pi + .15, .94)): yaprak(uc, az, 1.45 - .78 * ac, L * k, .30, .30 * ac, ym)
    g2 = yum((g - .55) / .45)
    if g2 > 0:
        for az, k in ((1.9, 1), (-1.25, .85)): yaprak(uc + [0, 0, .01], az, 1.5 - .5 * g2, .16 * g2 * k + .004, .26, .3 * g2, ym)
for f in ([int(x) for x in os.environ['KARE'].split(',')] if os.environ.get('KARE') else range(N)):
    p = f'{D}/f{f:02d}.jpg'
    if os.path.exists(p): continue
    filiz(f); r.filepath = p
    if f and os.environ.get('KES'): x0, y0, x1, y1 = [int(k) for k in os.environ['KES'].split(',')]; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / 1080, x1 / 1080, 1 - y1 / 1920, 1 - y0 / 1920
    bpy.ops.render.render(write_still=True); print('KARE', f, flush=True)
