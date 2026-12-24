"""Kütük kamerası: eğik bakıştan tepeye. python kutuk4.py x TEX CIKTI_DIZINI ; KARE=a,b,c ; N kare. u=1'de sahne.py'nin cam(2.75) kamerasıyla birebir aynı."""
import sys, os
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sahne.py')).read()
exec(_s[:_s.index("(kutuk if GECE")]); D = OUT; os.makedirs(D, exist_ok=True); r = sc.render; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; r.use_persistent_data = True; N = int(os.environ.get('N', 150))
kutuk(); g = next(o for o in C.objects if o.type == 'LIGHT' and o.data.type == 'SUN'); k = sc.camera; TOP = 2.75 * 70 / 36
k.data.dof.use_dof = True
# arkada orman: bulanık gövdeler, uzak yer ve yapraklar, puslu fon
q2 = np.random.default_rng(3); G0 = -.93
def duz(col, g): m, b = mat(col=(0, 0, 0), rough=1); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = g; return m
my, _ = mat(rough=1, bump=.05, noise=(5, (.022, .016, .010), (.085, .062, .035))); ek = [mesh('uzakyer', [(x, y, G0 - .10 + .10 * fbm(x * .8, y * .8)) for y in np.linspace(3.6, 16, 50) for x in np.linspace(-9, 9, 60)], grid(60, 50), my)]
for col in ((.30, .115, .028), (.42, .21, .045), (.17, .075, .03)):
    m, _ = mat(col=col, rough=.6); v = []; f = []
    for _ in range(1500):
        x, y = q2.uniform(-6, 6), 3.7 + 8 * q2.random() ** 1.4; a = q2.uniform(0, 7); L = q2.uniform(.08, .15); n = q2.normal(0, .5, 2); z = G0 + .04 + q2.uniform(0, .10) + .10 * fbm(x * .8, y * .8); s_ = len(v)
        for dx, dy in ((-1, 0), (0, -.6), (1, 0), (0, .6)): X, Y = L * (dx * math.cos(a) - dy * math.sin(a)), L * (dx * math.sin(a) + dy * math.cos(a)); v.append((x + X, y + Y, z + n[0] * X + n[1] * Y))
        f.append((s_, s_ + 1, s_ + 2, s_ + 3))
    ek.append(mesh('uzakyaprak', v, f, m, smooth=False))
for i in range(26):
    y = 5.5 + 9 * (i / 26); x = q2.uniform(-1, 1) * (1.5 + y * .42); R = q2.uniform(.14, .30); pus = min(1, (y - 5) / 9); c0 = np.array([.040, .026, .017]) * (1 - pus) + np.array([.17, .135, .085]) * pus; m, b = mat(col=tuple(c0 * .8), rough=.95); b.inputs['Emission Color'].default_value = (*c0, 1); b.inputs['Emission Strength'].default_value = .55 * pus; a = np.arange(14) / 14 * 2 * np.pi; eg = q2.normal(0, .25)
    ek.append(mesh('govde', [(x + eg * z / 6 + R * (1.25 if z < -.5 else 1 - z * .05) * math.cos(t), y + R * math.sin(t), z) for z in (-1.1, -.4, 3, 7) for t in a], grid(14, 4).tolist() + [(j * 14 + 13, j * 14, j * 14 + 14, j * 14 + 27) for j in range(3)], m))
fon = mesh('fon', [(-14, 16, -2), (14, 16, -2), (14, 16, 10), (-14, 16, 10)], [(0, 1, 2, 3)], duz((.21, .165, .10), .75)); ek.append(fon)
for o in ek: o.visible_shadow = False
s5 = lambda x: (lambda t: t * t * t * (t * (6 * t - 15) + 10))(min(1, max(0, x)))
# kütüğün üstünü örten yapraklar; rüzgârla sağa savrulur
U = np.linspace(0, 1, 13); EW = np.sin(np.pi * U ** .8); YP = []; paleti = [(.42, .15, .03), (.60, .34, .055), (.30, .11, .035), (.52, .22, .04), (.62, .42, .10)]; ym_ = []
for c in paleti:
    m, b = mat(col=c, rough=.45, noise=(7, tuple(np.array(c) * .6), tuple(np.array(c) * 1.2)), bump=.01); b.inputs['Subsurface Weight'].default_value = .1; b.inputs['Subsurface Scale'].default_value = .02; ym_.append(m)
sm_, _ = mat(col=(.16, .07, .02), rough=.6)
for i in range(30):
    rr = .86 * math.sqrt((i + .4) / 30); th = i * 2.39996 + .5; x, y = rr * math.cos(th), rr * math.sin(th); L = q2.uniform(.40, .56); W = L * q2.uniform(.30, .38); cu = q2.uniform(.15, .55) * L; v = []; f = []
    for j, u_ in enumerate(U):
        w_ = W * EW[j] * (1 + .10 * (j % 2))
        for e_ in (-1, -.5, 0, .5, 1): v.append(((u_ - .5) * L, e_ * w_, cu * (u_ - .5) ** 2 + abs(e_) * w_ * .30 + .004 * math.sin(9 * u_ + 3 * e_)))
    f = [(j * 5 + k_, j * 5 + 5 + k_, j * 5 + 6 + k_, j * 5 + 1 + k_) for j in range(12) for k_ in range(4)]; o = mesh('ust', v, f, ym_[i % 5]); n_ = 8; st = mesh('sap', [((.5 + .30 * t_) * L * 1.0, .006 * math.cos(a_), cu * .25 + .05 * t_ * L + .006 * math.sin(a_)) for t_ in np.linspace(-.9, 1, n_) for a_ in np.arange(5) * 1.2566], [(p_ * 5 + a_, p_ * 5 + (a_ + 1) % 5, p_ * 5 + 5 + (a_ + 1) % 5, p_ * 5 + 5 + a_) for p_ in range(n_ - 1) for a_ in range(5)], sm_); st.parent = o
    YP.append((o, x, y, .02 + .020 * (i % 4), q2.uniform(0, 6.28), .30 + .10 * (x + .9) / 1.8 + q2.uniform(0, .07), q2.uniform(-1, 1, 5)))
def yapraklar(u):
    for o, x, y, z, a, t0, q_ in YP:
        t = max(0, (u - t0) / .17); on_ = max(0, min(1, (u - .20) / .12)) * (t <= 0); ti = .10 * on_ * math.sin(u * 260 + a * 3)
        o.location = (x + 3.6 * t ** 1.7 + .25 * t * q_[0], y + (.5 * q_[1] + .35) * t ** 1.3, z + .9 * t * (1 + .4 * q_[2]) - .25 * t * t); o.rotation_euler = (q_[3] * .12 + ti + 6 * t * q_[3], -.10 * q_[4] - ti - 5.5 * t * (1 + .4 * q_[4]), a + 3 * t * q_[0]); h_ = t > 1.3; o.hide_render = h_; o.children[0].hide_render = h_
for i in ([int(x) for x in os.environ['KARE'].split(',')] if os.environ.get('KARE') else range(N)):
    p = f'{D}/c{i:03d}.jpg'
    if os.path.exists(p): continue
    u = i / (N - 1); e = math.radians(37 + 53 * s5((u - .22) / .78)); d = 4.75 - .40 * min(1, u / .5) + (TOP - 4.35) * s5((u - .45) / .55); yaw = math.radians(-16 * (1 - s5(u / .95)))
    k.location = (d * math.cos(e) * math.sin(yaw), -d * math.cos(e) * math.cos(yaw), d * math.sin(e)); k.rotation_euler = (math.pi / 2 - e, 0, yaw); k.data.dof.focus_distance = d; k.data.dof.aperture_fstop = .9 + 3 * u
    # güneş sahne.py'deki yönüne süzülür (az 147.4, yük 29.8)
    az, el = math.radians(205 - 57.6 * s5(u * 1.02)), math.radians(15 + 14.8 * s5(u)); g.rotation_euler = (-Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))).to_track_quat('-Z', 'Y').to_euler()
    g.data.energy = 5.2 + 2.6 * (1 - s5(u * 1.02))
    yapraklar(u)
    if os.environ.get('AMB'): g.data.energy = 0
    r.filepath = p; bpy.ops.render.render(write_still=True); print('KARE', i, flush=True)
