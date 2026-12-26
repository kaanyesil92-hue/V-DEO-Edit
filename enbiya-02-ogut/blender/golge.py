"""Âyet ve kapanış zemini: krem sıvalı bahçe duvarında yaprak gölgesi (8 sn'lik kusursuz döngü, 120 kare; 15 fps). python golge.py KLASOR [ilk son]"""
import bahce; from bahce import *
CIK = sys.argv[1]; os.makedirs(CIK, exist_ok=True); PUS['en'] = 0; rg = np.random.default_rng(3); m = yaprak_m((.03, .06, .01), (.1, .16, .03)); du = M((.86, .79, .64), .95).gurultu(1.3, ((.80, .72, .56), (.90, .84, .70)), .02, (.25, .75)); du.gurultu(60, None, .003); mesh('duvar', [(-4, 0, -5), (4, 0, -5), (4, 0, 5), (-4, 0, 5)], [(0, 1, 2, 3)], du, smooth=False)
DAL = []
for i, (x, z, a, uz) in enumerate([(-2.1, 2.7, -.45, 2.6), (-2.3, 1.7, -.15, 1.5), (2.2, 2.9, 3.6, 2.0), (1.9, -2.8, 2.6, 1.7), (-2.2, -2.2, .35, 1.4)]):
    eg = lambda q: np.column_stack([q * uz * math.cos(a), np.zeros(len(q)), q * uz * math.sin(a) - .22 * q ** 2]); Ps, Vs, Fs, DD = [], [], [], []; no = 0
    for q in np.arange(.10, 1.0, .17):   # ana dal üstünde almaşık yan dallar, her birinde karşılıklı yapraklar
        k0 = eg(np.array([q]))[0]; yon = a + (.85 if len(Ps) % 2 else -.85) * rg.uniform(.7, 1.1); b_ = uz * .34 * (1.15 - .7 * q); Ps.append((k0, yon, b_))
    Ps.append((eg(np.array([.86]))[0], a - .3, uz * .22))
    for k0, yon, b_ in Ps:
        dy = np.array([math.cos(yon), 0, math.sin(yon)]); DD.append((k0, k0 + dy * b_))
        for z_ in np.arange(.12, 1.02, .105 / b_):
            for y_ in ((-1, 1) if z_ < .93 else (0,)):
                L = rg.uniform(.15, .21); w_ = yon + y_ * rg.uniform(.65, .95); d = np.array([math.cos(w_), rg.normal(0, .25), math.sin(w_)]); s_ = np.array([-math.sin(w_), rg.normal(0, .5), math.cos(w_)]); p0 = k0 + dy * b_ * z_; uc = [(0, 0), (.25, .20), (.55, .235), (.82, .12), (1, 0), (.82, -.12), (.55, -.235), (.25, -.20)]; Vs.append([p0 + d * L * u + s_ * L * v for u, v in uc]); Fs += [(no, no + c, no + c + 1) for c in range(1, 7)]; no += 8
    o = bpy.data.objects.new('dal', hiz_mesh('dal', np.array(Vs), Fs, m, np.full(len(Fs), .5))); C.objects.link(o)
    for p, q in DD: y_ = boru([p, (p + q) / 2, q], [.007, .003], m, 6, 6); y_.parent = o; y_.visible_camera = False
    b = boru(eg(np.linspace(0, 1, 6)), [.018, .004], m, 16, 8); b.parent = o; o.location = (x - .75, -1.7 - .25 * (i % 3), z + .75); o.visible_camera = False; b.visible_camera = False; DAL.append((o, i))
isik('SUN', (-1.0, -2.3, 1.0), (0, 0, 0), 3.0, (1, .86, .66), .035); w = dunya((.95, .90, .80), .62); kamera((0, -5, 0), (0, 0, 0), 50, f=22); ayar(100, 16); sc.render.resolution_x, sc.render.resolution_y = 432, 768; q = [int(x) for x in sys.argv[2:4]] or [0, 120]
for f in range(*q):
    for o, i in DAL: p = 2 * math.pi * f / 120; o.rotation_euler = (.03 * math.sin(p + i), .045 * math.sin(p + i * 1.7) + .018 * math.sin(3 * p + i * 2.3), .05 * math.sin(2 * p + i))
    ciz(os.path.join(CIK, f'{f:04d}.png'))
