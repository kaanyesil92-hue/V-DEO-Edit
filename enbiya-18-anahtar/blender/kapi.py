"""Taş avlu, büyük kapı ve arkasındaki köy yolu. kapi_kur(AC): AC 0 kapalı, 1 ardına kadar açık. Kapı y=0 düzleminde, avlu -y tarafında, köy +y tarafında.
Halka, yuvarlak kapı tokmağı, haç biçimi ve kandil yok: çiviler kare, demir kuşaklar dört tane ve yatay."""
from el import *
from parca import renkli, obek
SISK = ((.70, .69, .64), 45, 330, .70)
GW, SP, RS, WD, WH = 1.75, 3.05, 1.15, .95, 6.0        # açıklık yarı eni, kemer başlangıcı, kemer yüksekliği, duvar kalınlığı, duvar boyu
kemer = lambda x, e=0.: SP + (RS + e) * math.sqrt(max(0, 1 - (x / (GW + e)) ** 2))
TAS = ((.40, .325, .235), (.47, .385, .28), (.35, .285, .21), (.44, .35, .245), (.50, .42, .32))
def tasm(c, k=1.): return M(c, .88).gurultu(3.1, (tuple(np.array(c) * .68), tuple(np.array(c) * 1.18)), .018 * k).gurultu(17, kab=.010 * k).gurultu(70, kab=.003)
def blok(a, b, m, pah=.02): return kutu(a, b, m, pah, 3)
def duvar():
    R = np.random.default_rng(5); T = [tasm(c) for c in TAS]; har = M((.27, .225, .17), .95).gurultu(30, kab=.01)
    X = np.concatenate([[-9, -GW - .0201], np.linspace(-GW - .02, GW + .02, 60), [GW + .0201, 9]]); V, F = [], []
    for x in X: b = kemer(x, .02) if abs(x) <= GW + .02 else 0; V += [(x, .05, b), (x, .05, WH), (x, WD, b), (x, WD, WH)]
    for i in range(len(X) - 1):
        a, b = 4 * i, 4 * i + 4; F += [(a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2), (a, a + 2, b + 2, b)]
    mesh('har', V, F, har, smooth=False)
    for yuz in (0, 1):
        z = 0.
        while z < WH - .05:
            h = min(R.uniform(.26, .40), WH - z); x = -7.2 - R.uniform(0, .4)
            zz = z + h * .5; ic = (GW + .42) if zz < SP else (GW + .42) * math.sqrt(max(0, 1 - ((zz - SP) / (RS + .42)) ** 2)) if zz < SP + RS + .42 else 0
            while x < 7.2:
                g = R.uniform(.42, .92); a, b = x, x + g; x = b
                for lo, hi in (((a, min(b, -ic)), (max(a, ic), b)) if ic > 0 else ((a, b),)):
                    if hi - lo > .09:
                        d = R.uniform(0, .05); y0, y1 = (d, .3) if not yuz else (WD - .2, WD + .05 - d); blok((lo + .008, y0, z + .008), (hi - .008, y1, z + h - .008), T[R.integers(5)], R.uniform(.018, .035))
            z += h
    K = [tasm(c, .7) for c in ((.55, .46, .34), (.50, .415, .305), (.58, .49, .37))]   # kemer ve söve taşları, daha açık
    for s in (-1, 1):
        z = 0.
        for i in range(8): h = SP / 8; w = .40 if i % 2 else .52; blok((min(s * GW, s * (GW + w)), -.05, z + .006), (max(s * GW, s * (GW + w)), WD + .08, z + h - .006), K[i % 3], .022); z += h
    n = 17; an = np.linspace(math.pi, 0, n + 1)
    for i in range(n):
        a0, a1 = an[i] - .006, an[i + 1] + .006; e = .56 if i == n // 2 else .44; q = [(GW * math.cos(a), SP + RS * math.sin(a)) for a in np.linspace(a0, a1, 4)]; w = [((GW + e) * math.cos(a), SP + (RS + e) * math.sin(a)) for a in np.linspace(a1, a0, 4)]; prizma('kemer', q + w, -.06 - (.03 if i == n // 2 else 0), WD + .06, K[i % 3], .018)
    kutu((-7.4, .0, WH - .02), (7.4, WD, WH + .15), har); x = -7.4
    while x < 7.4: g = R.uniform(.7, 1.1); blok((x, -.14, WH + R.uniform(0, .01)), (x + g - .012, WD + .14, WH + .17), K[R.integers(3)], .025); x += g
def kapi(AC):
    ah = [M(c, .60).gurultu(3.0, (tuple(np.array(c) * .55), tuple(np.array(c) * 1.45)), .010, gerg=(9, 9, .45)).gurultu(16, kab=.005, gerg=(6, 6, .3)) for c in ((.155, .078, .038), (.185, .094, .046), (.135, .068, .035), (.170, .084, .040))]; dm = M((.040, .036, .034), .48, .85).gurultu(12, ((.028, .025, .024), (.075, .060, .050)), .006); KN = []
    for s in (-1, 1):
        once = set(C.objects); n = 6; w = (GW - .02) / n
        for i in range(n):
            x0 = i * w; prizma('tahta', [(x0 + .004, .06), (x0 + w - .004, .06)] + [(a, kemer(GW - a, .012)) for a in np.linspace(x0 + w - .004, x0 + .004, 5)], 0, .09, ah[(i + (s > 0)) % 4], .009)
        prizma('arka', [(.0, .058), (GW - .02, .058)] + [(a, kemer(GW - a, .010)) for a in np.linspace(GW - .02, .0, 24)], .02, .075, ah[2], 0)
        if s > 0: blok((GW - .045, -.03, .06), (GW + .055, .02, SP + RS - .02), ah[1], .010)
        for z in (.42, 1.22, 2.02, 2.82):
            blok((.0, -.022, z), (GW - .06, .004, z + .13), dm, .006)
            for j in range(9): x = .10 + j * .19; prizma('civi', [(x - .026, z + .039), (x + .026, z + .039), (x + .026, z + .091), (x - .026, z + .091)], -.052, -.02, dm, .012, seg=2)
        if s > 0: blok((GW - .34, -.075, 1.42), (GW - .035, .0, 1.86), dm, .014); [prizma('civi', [(x - .014, z - .014), (x + .014, z - .014), (x + .014, z + .014), (x - .014, z + .014)], -.09, -.07, dm, .005) for x in (GW - .315, GW - .06) for z in (1.45, 1.83)]
        kn = bpy.data.objects.new('kanat', None); C.objects.link(kn)
        for o in [o for o in C.objects if o not in once and o is not kn]: o.parent = kn
        kn.scale = (-s, 1, 1) if s > 0 else (1, 1, 1); kn.location = (s * (GW - .005), .46, 0); kn.rotation_euler = (0, 0, -s * math.radians(88 * AC) * -1); KN.append(kn)
    return KN
def avlu(y0=-13, y1=1.1):
    R = np.random.default_rng(9); T = [tasm(np.array(c) * .92, .55) for c in TAS]; mesh('har2', [(-9, y0, -.018), (9, y0, -.018), (9, 1.2, -.018), (-9, 1.2, -.018)], [(0, 1, 2, 3)], M((.24, .195, .145), .95).gurultu(25, kab=.012), smooth=False); y = y0
    while y < y1:
        g = R.uniform(.26, .40); x = -7.5 - R.uniform(0, .5)
        while x < 7.5: w = R.uniform(.34, .66); blok((x + .012, y + .012, -.12), (x + w - .012, min(y + g, y1) - .012, R.uniform(-.014, .010)), T[R.integers(5)], R.uniform(.014, .026)); x += w
        y += g
    blok((-GW, -.10, -.1), (GW, WD + .1, .055), tasm((.56, .48, .37), .7).gurultu(38, kab=.004).gurultu(9, kab=.010).gurultu(150, kab=.0016).gurultu(420, kab=.0006), .02)   # eşik
    for s in (-1, 1): blok((s * 7.2 - .3, y0, 0), (s * 7.2 + .3, .0, 9.2 if s > 0 else 4.2), tasm(TAS[0]), .02)
yol_x = lambda y: 1.1 * math.sin((y - 1) * .115) * min(1, max(0, (y - 2) / 6))
def yer_z(x, y):
    d = abs(x - yol_x(y)); t = max(0, y - 6); return -.02 + .00105 * t ** 1.9 * (1 if y < 60 else 1) + .05 * fbm(x * .5, y * .5, 1.) * min(1, max(0, y - 1.5) / 3) + min(1, max(0, d - 1.3) / 2.5) * (.16 + .35 * fbm(x * .12, y * .12, 5.) * min(1, t / 8)) - .03 * (d < 1.2)
def evcik(x, y, w, d, h, don, c, R):
    once = set(C.objects); z = yer_z(x, y) - .3; f = lambda a, b, m, p=0.: kutu(a, b, m, p); bd = M(c, .9).gurultu(1.2, (tuple(np.array(c) * .8), tuple(np.minimum(1, np.array(c) * 1.08))), .004); ahs = M((.12, .062, .032), .7); cm = M((.035, .045, .055), .15); kr = M((.40, .15, .075), .75).gurultu(4, ((.27, .092, .048), (.52, .22, .115)))
    f((-w / 2, -d / 2, 0), (w / 2, d / 2, h), bd); rh = d * .30; e = .35
    for s in (-1, 1):
        n = int(w / .20); X = np.linspace(-w / 2 - e, w / 2 + e, n * 6); prf = .035 * np.abs(np.sin(np.arange(n * 6) * math.pi / 6)); V = []
        for a, b in ((s * (d / 2 + e), h - .10), (0, h + rh)): V += [(xx, a, b + p) for xx, p in zip(X, prf)]
        mesh('cati', V, izgara(len(X), 2), kr)
        mesh('kalkan', [(s * w / 2, -d / 2, h), (s * w / 2, d / 2, h), (s * w / 2, 0, h + rh - .05)], [(0, 1, 2)], bd, smooth=False)
    f((-w / 2 - e, -.08, h + rh - .02), (w / 2 + e, .08, h + rh + .07), kr)
    for px in np.linspace(-w / 2 + 1.1, w / 2 - 1.1, 2):
        for zz in ([1.0] if h < 4 else [1.0, 3.6]):
            f((px - .34, -d / 2 - .03, zz + .2), (px + .34, -d / 2 + .02, zz + 1.20), cm); [f((min(px + s * .34, px + s * .64), -d / 2 - .07, zz + .17), (max(px + s * .34, px + s * .64), -d / 2 - .01, zz + 1.23), ahs) for s in (-1, 1)]; f((px - .47, -d / 2 - .07, zz + .10), (px + .47, -d / 2, zz + .19), ahs)
    f((w * .30, -.2 + d * .2, h), (w * .30 + .55, .35 + d * .2, h + rh + .7), bd)
    kn = bpy.data.objects.new('ev', None); C.objects.link(kn)
    for o in [o for o in C.objects if o not in once and o is not kn]: o.parent = kn
    kn.location = (x, y, z); kn.rotation_euler = (0, 0, don)
def agac_me(sd, tip, m, mg):
    R = np.random.default_rng(sd); V, F, K = [], [], []; n = 11000 if tip == 'top' else 4200
    B = [(np.array([*np.clip(R.normal(0, .75, 2), -1.15, 1.15), 2.8 + R.uniform(-.8, 1.0)]), R.uniform(.6, 1.05)) for _ in range(15)] if tip == 'top' else [(np.array([0, 0, .9 + i * .40]), .66 * (1 - i / 16) ** .9 * min(1, .55 + i * .2)) for i in range(13)]
    for _ in range(n):
        c, r = B[R.integers(len(B))]; d = nrm(R.normal(0, 1, 3)); p = c + d * r * R.uniform(.72, 1.03); L = R.uniform(.05, .10); a = nrm(R.normal(0, 1, 3) + d * .6) * L; b = nrm(np.cross(a, R.normal(0, 1, 3))) * L * .55; s = len(V); V += [p - a, p + b, p + a, p - b]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array((.155, .215, .055) if tip == 'top' else (.090, .150, .050)) * R.uniform(.55, 1.45) * (.65 + .55 * (d[2] + 1) / 2)] * 4
    g = 14; s = len(V)
    for zz, rr in ((-.3, .17), (1.4, .11), (2.8, .05)): V += [(rr * math.cos(t), rr * math.sin(t), zz) for t in np.arange(g) / g * 2 * np.pi]; K += [(.13, .085, .055)] * g
    F += [(s + j * g + q, s + j * g + (q + 1) % g, s + (j + 1) * g + (q + 1) % g, s + (j + 1) * g + q) for j in range(2) for q in range(g)]
    me = bpy.data.meshes.new('agac'); me.from_pydata([tuple(map(float, q)) for q in V], [], F); me.materials.append(m.m); a_ = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.column_stack([np.asarray(K, float), np.ones(len(K))]).ravel()); return me
def ot_me(sd, m, renk=(.20, .255, .065), boy=.26):
    R = np.random.default_rng(sd); V, F, K = [], [], []
    for _ in range(110):
        p = np.array([*R.normal(0, .13, 2), -.02]); az = R.uniform(0, 7); d = np.array([math.cos(az), math.sin(az), 0]); e = np.array([-d[1], d[0], 0]) * .0055; h = boy * R.uniform(.4, 1.1); q = p + d * h * .22 + [0, 0, h * .6]; u = p + d * h * .62 + [0, 0, h]; s = len(V); V += [p - e, p + e, q + e * .8, q - e * .8, u]; F += [(s, s + 1, s + 2, s + 3), (s + 3, s + 2, s + 4)]; c = np.array(renk) * R.uniform(.65, 1.4); K += [c * .5, c * .5, c, c, c * 1.35]
    me = bpy.data.meshes.new('ot'); me.from_pydata([tuple(map(float, q)) for q in V], [], F); me.materials.append(m.m); a_ = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.column_stack([np.asarray(K, float), np.ones(len(K))]).ravel()); return me
def cicek_me(sd, m, renk):   # kır çiçeği öbeği
    R = np.random.default_rng(sd + 40); V, F, K = [], [], []
    for _ in range(26):
        p = np.array([*R.normal(0, .16, 2), 0.]); h = R.uniform(.16, .36); e = np.array([.003, 0, 0]); t = p + [R.normal(0, .03), R.normal(0, .03), h]; s = len(V); V += [p - e, p + e, t + e, t - e]; F.append((s, s + 1, s + 2, s + 3)); K += [(.12, .20, .05)] * 4; n0 = nrm(np.array([R.normal(0, .5), -.5 + R.normal(0, .5), 1.])); a = nrm(np.cross(n0, [1, .2, 0])); b = np.cross(n0, a)
        for q in range(7): f = q * 2 * np.pi / 7; d = a * math.cos(f) + b * math.sin(f); y = np.cross(n0, d) * .0095; s = len(V); V += [t, t + d * .014 - y, t + d * .026 + n0 * .004, t + d * .014 + y]; F.append((s, s + 1, s + 2, s + 3)); K += [np.array(renk) * R.uniform(.7, 1.15)] * 4
    me = bpy.data.meshes.new('cicek'); me.from_pydata([tuple(map(float, q)) for q in V], [], F); me.materials.append(m.m); a_ = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.column_stack([np.asarray(K, float), np.ones(len(K))]).ravel()); return me
def kopya(me, x, y, z, r, s): o = bpy.data.objects.new('k', me); C.objects.link(o); o.location = (x, y, z); o.rotation_euler = (0, 0, r); o.scale = (s,) * 3; return o
def saydam(m, k=.35):   # yaprak: ışığı arkadan geçirir
    tr = m.N.new('ShaderNodeBsdfTranslucent'); mx = m.N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = k; at = next(n for n in m.N if n.type == 'ATTRIBUTE'); m.L.new(at.outputs['Color'], tr.inputs[0]); o = m.b.outputs[0].links[0].to_socket; m.L.new(m.b.outputs[0], mx.inputs[1]); m.L.new(tr.outputs[0], mx.inputs[2]); m.L.new(mx.outputs[0], o); return m
def koy():
    R = np.random.default_rng(21); Y = 1.0 + np.linspace(0, 1, 170) ** 1.9 * 150; X = np.sign(np.linspace(-1, 1, 121)) * np.abs(np.linspace(-1, 1, 121)) ** 1.5; V, K = [], []
    for y in Y:
        for t in X: x = yol_x(y) + t * (9 + (y - 1) * .55); d = abs(x - yol_x(y)); k = min(1, max(0, (d + .35 * fbm(x * 1.4, y * 1.4, 2.) - 1.0) / .5)); V.append((x, y, yer_z(x, y))); K.append(np.array((.40, .29, .18)) * (1 - k) * (1 + .3 * fbm(x * 3, y * 3, 0.)) + np.array((.21, .235, .075)) * k * (1 + .5 * fbm(x * .3, y * .3, 7.)))
    boya(mesh('arazi', V, izgara(121, 170), renkli(.95).gurultu(8, kab=.012).gurultu(40, kab=.006)), K); YA = saydam(renkli(.6)); OT = [ot_me(i, YA) for i in range(5)] + [ot_me(7, YA, (.34, .29, .10), .30)]
    for _ in range(5200):
        y = 1.4 + 34 * R.random() ** 1.7; x = yol_x(y) + R.choice((-1, 1)) * (1.0 + (1.0 + y * .24) * R.random() ** 1.2)
        kopya(OT[R.integers(6)], x, y, yer_z(x, y), R.uniform(0, 7), R.uniform(.6, 1.25))
    LV = [cicek_me(i, YA, c) for i, c in enumerate(((.80, .58, .06), (.82, .80, .72), (.80, .58, .06)))]; PP = [ot_me(20 + i, YA, (.17, .23, .06), .34) for i in range(2)]
    for _ in range(260): y = 1.6 + 9 * R.random() ** 1.3; x = yol_x(y) + R.choice((-1, 1)) * R.uniform(1.25, 2.6); kopya(LV[R.integers(3)], x, y, yer_z(x, y) - .03, R.uniform(0, 7), R.uniform(.6, .95))
    TP, SV = [agac_me(i, 'top', YA, None) for i in range(3)], [agac_me(9 + i, 'servi', YA, None) for i in range(2)]
    for x, y, t, s in ((-4.6, 13, 1, 1.35), (5.3, 17, 1, 1.5), (-7.4, 24, 1, 1.8), (14.5, 28, 0, 1.6), (-4.4, 31, 0, 1.45), (10.5, 36, 1, 1.9), (-12, 40, 1, 2.1), (3.6, 45, 0, 1.6), (-9, 50, 0, 1.7), (14, 52, 1, 2.2), (-3, 58, 1, 2.0), (9, 62, 1, 2.2), (-15, 62, 1, 2.3), (-20, 52, 1, 2.3), (20, 58, 1, 2.3)): kopya((TP if t else SV)[R.integers(3 if t else 2)], x, y, yer_z(x, y), R.uniform(0, 7), s)
    for _ in range(90): y = R.uniform(66, 120); x = R.uniform(-.6, .6) * y; kopya(TP[R.integers(3)], x, y, yer_z(x, y), R.uniform(0, 7), R.uniform(1.6, 2.7))
    W = ((.74, .60, .42), (.80, .72, .58), (.66, .46, .30), (.78, .66, .50), (.60, .52, .42))
    for i, (x, y, w, d, h, a) in enumerate(((3.3, 33, 4.4, 4.2, 2.8, -.55), (-3.4, 38, 4.6, 4.4, 4.9, .55), (8.2, 43, 4.8, 4.6, 4.9, -.35), (-9.4, 46, 5.0, 4.6, 2.9, .30), (1.6, 52, 4.8, 4.6, 5.0, .40), (-4.6, 57, 5.2, 4.8, 3.0, -.30), (8.4, 60, 5.2, 4.8, 5.1, -.50), (-11.5, 63, 5.4, 5.0, 5.0, .35), (3.2, 70, 5.4, 5.0, 3.1, -.20), (-2.6, 78, 5.6, 5.0, 5.1, .30), (12.5, 78, 5.6, 5.0, 5.1, -.3), (6.4, 88, 5.8, 5.2, 5.1, .25), (-9.5, 90, 5.8, 5.2, 5.2, .1))): evcik(x, y, w, d, h, a, W[i % 5], R)
    for k, (yy, h0, hh, sd) in enumerate(((150, 27, 9, 3), (210, 38, 16, 9), (290, 52, 26, 14))):
        XX = np.linspace(-150, 150, 200); q = k / 2; c = np.array((.30, .33, .26)) * (1 - q) + np.array((.52, .57, .62)) * q; m = M(tuple(c), 1.); mesh('tepe', [(x, yy, 0) for x in XX] + [(x, yy, h0 + hh * fbm(x * .022, sd, 0.)) for x in XX], izgara(200, 2), m)
def gok(guc=1., gunes=(.85, -.25, .50), sg=6.5):
    w = dunya((1, 1, 1), guc); N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position, e[1].position = .0, .62; e[0].color = (.86, .78, .66, 1); e[1].color = (.20, .36, .62, 1); q = e.new(.18); q.color = (.62, .70, .76, 1)
    n = N.new('ShaderNodeTexNoise'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 5.5); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 9; r2 = N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position, r2.color_ramp.elements[1].position = .50, .78; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.95, .90, .82, 1)
    for a, b in ((tc.outputs['Generated'], sx.inputs[0]), (sx.outputs['Z'], rp.inputs[0]), (tc.outputs['Generated'], mp.inputs[0]), (mp.outputs[0], n.inputs['Vector']), (n.outputs[0], r2.inputs[0]), (r2.outputs[0], mx.inputs[0]), (rp.outputs[0], mx.inputs[6]), (mx.outputs[2], N['Background'].inputs[0])): L.new(a, b)
    isik('SUN', gunes, (0, 0, 0), sg, (1, .83, .62), .02)
if __name__ == '__main__':
    AC = float(sys.argv[2]); ortak.SIS = SISK; duvar(); kapi(AC); avlu(); gok()
    if AC > .05: koy()
    sc.cycles.use_light_tree = True; kamera((0, -9.2, 1.65), (0, 0, 1.65), 30, .02, f=8, odak=9); ciz(sys.argv[1])
