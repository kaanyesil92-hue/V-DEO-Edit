"""Sokak sahnesinin katmanları. python sokak4.py CIKTI_DIZINI is1,is2 ; işler: zemin gok adam1 atki semsiye adam2 islak (1080x2720 kadraj; üstteki 800 px gökyüzü)"""
import sys, os, json; ORT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ORT)
_s = open(ORT + '/yagmur.py').read(); _a = _s.index('        boru([(x - .07 * boy, y - .11'); _s = _s[:_a] + '        pass' + _s[_s.index('\n', _a):];   # atkının ucu ayrı katman
 D, ISLER = sys.argv[-2], sys.argv[-1].split(','); os.makedirs(D, exist_ok=True)
exec(_s[_s.index('import ortak'):_s.index('kisi(-.50')]); r = sc.render; r.resolution_y = 2720; sc.camera.data.shift_y = -.32 + 400 / 1080; r.use_persistent_data = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; ON = set(o.name for o in C.objects)
def yeni(): return [o for o in C.objects if o.name not in ON]
G = {}   # katman adı -> nesneler
def kat(ad, fn):
    once = set(o.name for o in C.objects); fn(); G[ad] = [o for o in C.objects if o.name not in once]
def yaka(x, y, col, egik=0.):   # kalkık palto yakası
    m = M(tuple(np.array(col) * .8), .8, Sheen_Weight=.35).gurultu(240, kab=.0016); a = np.linspace(-np.pi * 1.32, np.pi * .32, 60); v = []
    for t in a:
        for h in np.linspace(0, 1, 8): R = 1 + .20 * h ** 2 - .10 * h; v.append((x + .100 * R * math.cos(t), y - egik * .3 + .092 * R * math.sin(t), 1.425 + .085 * h + .012 * math.sin(t * 2 + x)))
    o = mesh('yaka', v, izgara(8, 60), m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .010
MAVI, PAS = (.020, .060, .105), (.30, .070, .030)
def adam1(): kisi(-.50, 0, MAVI, (.42, .13, .035), (.62, .50, .32), [([(-.150, 0, 1.392), (-.215, 0, 1.345), (-.262, -.005, 1.18), (-.285, .02, 1.02), (-.272, .06, .88), (-.262, .085, .80)], R4), ([(.150, 0, 1.392), (.215, 0, 1.345), (.268, .02, 1.20), (.270, .10, 1.10), (.215, .17, 1.18), (.170, .185, 1.26)], R4)])
R4 = [.046, .064, .059, .053, .047, .043]; am_ = M((.62, .50, .32), .85, Sheen_Weight=.4).gurultu(120, kab=.003)
def atki(f):   # 20 karelik kusursuz döngü
    w = 2 * np.pi * f / 20; P = [(-.50 + a, b + .035 * k * math.sin(w - 4 * k), 1.46 + c + .055 * k ** 1.2 * math.sin(w - 5.2 * k)) for a, b, c, k in ((-.06, -.105, 0, 0), (-.18, -.17, -.018, .25), (-.31, -.18, -.030, .5), (-.44, -.15, -.012, .78), (-.55, -.12, .020, 1))]; boru(P, [.036, .041, .044, .046, .046], am_, n=60, basik=.28, kir=.22, kf=2)
def adam2(p, isl=False):
    A0 = [(.130, 0, 1.36), (.200, .0, 1.31), (.250, .02, 1.17), (.248, .09, 1.05), (.180, .18, 1.09), (.110, .22, 1.16)]; A1 = [(.130, 0, 1.36), (.215, .01, 1.375), (.295, .02, 1.42), (.335, .05, 1.56), (.25, .07, 1.70), (.185, .07, 1.77)]; Am = [(.130, 0, 1.36), (.222, .02, 1.34), (.305, .10, 1.28), (.335, .22, 1.36), (.250, .28, 1.48), (.170, .27, 1.55)]
    f = lambda i: tuple((1 - p) ** 2 * np.array(A0[i]) + 2 * p * (1 - p) * (2 * np.array(Am[i]) - .5 * np.array(A0[i]) - .5 * np.array(A1[i])) + p * p * np.array(A1[i])); K = [f(i) for i in range(6)]
    kisi(.60, -.05, tuple(np.array(PAS) * (.42 if isl else 1)), (.075 * (.6 if isl else 1), .085 * (.6 if isl else 1), .10 * (.6 if isl else 1)), None, [([(-a, b, c) for a, b, c in K], R4), (K, R4)], .97, .10 - .05 * (1 - p)); yaka(.60, -.05, tuple(np.array(PAS) * (.42 if isl else 1)), .05)
    if isl:
        for o in C.objects:
            if o.name.startswith('palto'):
                for m in o.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .42
    gz = M((.70, .67, .58) if not isl else (.45, .43, .37), .8); a = np.linspace(-1, 1, 41); b = np.linspace(-1, 1, 21); e = (1 - p) * 1.35; z0 = 1.18 + (1.835 - 1.18) * (1 - (1 - p) ** 1.6); y0 = -.05 + .33 * (1 - p) + .12 * math.sin(math.pi * p); v = []
    for t in b:
        for u in a: h = -.075 * abs(u) ** (1.8) * (.3 + .7 * p) - (.05 * abs(u) ** 3 if isl else 0) + .018 * fbm(u * 2, t * 2, 3) + .075 * t; v.append((.60 + .27 * u, y0 + .19 * t * math.cos(e) - h * math.sin(e), z0 + .19 * t * math.sin(e) + h * math.cos(e)))
    o = mesh('gazete', v, izgara(41, 21), gz); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012
_u = _s[_s.index('# şemsiye'):_s.index('# yağmur')]
def semsiye(ac): g_ = dict(globals()); g_['AC'] = ac; exec(_u, g_)
def cek(ad, dosya, kutu_=None):   # yalnız ad katmanı kameraya görünür; ötekiler ışık ve gölge olarak kalır
    for k, L in G.items():
        for o in L: o.visible_camera = (k == ad)
    for n in ON:
        o = C.objects[n]
        if o.type == 'MESH': o.visible_camera = (ad == 'zemin')
    r.use_border = r.use_crop_to_border = bool(kutu_)
    if kutu_: x0, y0, x1, y1 = kutu_; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / 1080, x1 / 1080, 1 - y1 / 2720, 1 - y0 / 2720
    if not os.path.exists(f'{D}/{dosya}.png'): ciz(f'{D}/{dosya}.png'); print('KARE', dosya, flush=True)
def sil(ad):
    for o in G.pop(ad, []): bpy.data.objects.remove(o)
KUTU = {'adam1': (120, 1220, 500, 2100), 'atki': (0, 1290, 320, 1500), 'semsiye': (60, 1030, 660, 1900), 'adam2': (600, 1160, 1040, 2110)}; json.dump(KUTU, open(f'{D}/kutu.json', 'w'))
yum = lambda x: x * x * (3 - 2 * x)
if 'gok' in ISLER:
    for n in ON:
        if C.objects[n].type == 'MESH': C.objects[n].hide_render = True
    r.film_transparent = False; r.resolution_x = 1620; sc.camera.data.lens *= 1080 / 1620; sc.camera.data.shift_y *= 1080 / 1620; ciz(f'{D}/gok.png'); sys.exit()
kat('adam1', adam1); kat('semsiye', lambda: semsiye(1)); kat('atki', lambda: atki(0)); kat('adam2', lambda: adam2(1))
SEC = [int(x) for x in os.environ['KARE'].split(',')] if os.environ.get('KARE') else None
for i in ISLER:
    if i == 'zemin': cek('zemin', 'zemin')
    if i == 'adam1': cek('adam1', 'adam1', KUTU['adam1'])
    if i == 'atki':
        for f in SEC or range(20): sil('atki'); kat('atki', lambda: atki(f)); cek('atki', f'atki{f:02d}', KUTU['atki'])
    if i == 'semsiye':
        for f in SEC or range(15): t = f / 14; ac = 1 - (1 - t) ** 3 * math.cos(t * 5); sil('semsiye'); kat('semsiye', lambda: semsiye(max(0, ac))); cek('semsiye', f'sem{f:02d}', KUTU['semsiye'])
    if i == 'adam2':
        for f in SEC or range(16): sil('adam2'); kat('adam2', lambda: adam2(yum(f / 15))); cek('adam2', f'gaz{f:02d}', KUTU['adam2'])
    if i == 'islak': sil('adam2'); kat('adam2', lambda: adam2(1, True)); cek('adam2', 'islak', KUTU['adam2'])
