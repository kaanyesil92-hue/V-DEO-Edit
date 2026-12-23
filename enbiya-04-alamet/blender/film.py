"""Film kareleri. python film.py IS TEX CIKTI_DIZINI  ;  IS: kutuk gece su tepsi kalp ahsap agac filiz  (PCT, SPP, KARE=a,b,c isteğe bağlı)"""
import sys, os
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sahne.py')).read(); IS = sys.argv[-3]
if IS in ('gece',): pass
exec(_s[:_s.index("(kutuk if GECE")]); D = OUT; os.makedirs(D, exist_ok=True); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95; sc.render.use_persistent_data = True
def cek(n):
    p = f'{D}/{n}.jpg'
    if os.path.exists(p) and not os.environ.get('FORCE'): return
    sc.render.filepath = p; bpy.ops.render.render(write_still=True); print('KARE', n, flush=True)
SEC = [int(x) for x in os.environ['KARE'].split(',')] if os.environ.get('KARE') else None
kareler = lambda n: SEC if SEC else range(n)
gunes = lambda: next(o for o in C.objects if o.type == 'LIGHT' and o.data.type == 'SUN')
def yon(o, az, el): a, e = math.radians(az), math.radians(el); o.rotation_euler = (-Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))).to_track_quat('-Z', 'Y').to_euler()
GAZ, GEL = 147.4, 29.8   # sahne.py'deki güneşin yönü
def is_kutuk():
    kutuk(); g = gunes()
    for i, (az, el) in enumerate(((196, 17), (180, 21), (164, 25), (GAZ, GEL), (128, 34), (108, 38))): yon(g, az, el); cek(f'k{i}')
    g.data.energy = 0; cek('k_amb')
def is_gece():
    kutuk(); s = next(o for o in C.objects if o.type == 'LIGHT' and o.data.type == 'SPOT'); s.data.energy = 0; cek('g_amb')
    s.data.energy = 3200; s.data.spot_size = .75; s.data.spot_blend = .3; s.rotation_euler = (Vector((0, 0, 0)) - s.location).to_track_quat('-Z', 'Y').to_euler(); cek('g_ay')
def is_su():
    su(); 
    for n in ('su', 'semsiye'): C.objects[n].hide_render = True
    t = C.objects['tas'].data; v = np.zeros(len(t.vertices) * 3); t.vertices.foreach_get('co', v); np.save(f'{D}/tas_z.npy', v.reshape(710, 420, 3).astype(np.float32)); cek('su_taban')
def is_tepsi():
    tepsi(); N = 54; T0 = 2.4 * 2 * math.pi; sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .55
    P = [o for o in C.objects if o.name in ('mese', 'cam')]; talas = [o for o in C.objects if o.name.startswith('talas')]
    aci = lambda f: -T0 * max(0, 1 - f / 46) ** 2.6
    for o in P:
        o.cycles.use_motion_blur = True; o.cycles.motion_steps = 5
        for f in range(-1, N + 1): o.rotation_euler = (0, 0, aci(f)); o.keyframe_insert('rotation_euler', frame=f)
    for i, o in enumerate(talas):   # yongalar döner tabaktan savrulup tezgâha düşer
        me = o.data; v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); c = v.mean(0); c[2] = 0; v -= c; me.vertices.foreach_set('co', v.ravel()); t0 = 6 + i * 3.3; t1 = t0 + 13
        for f in range(-1, N + 1):
            u = min(1, max(0, (f - t0) / (t1 - t0))); q = 1 - (1 - u) ** 1.6; o.location = (c[0] * (.55 + .45 * q), c[1] * (.55 + .45 * q), .35 + 1.5 * u * (1 - u) - .35 * u ** 3 if u < 1 else 0); o.rotation_euler = ((1 - u) * 4, (1 - u) * 3, (1 - u) * 5); k = 1 if u > 0 else .0001; o.scale = (k, k, k)
            for ch in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(ch, frame=f)
    for f in kareler(N): sc.frame_set(f); cek(f't{f:02d}')
def is_kalp(): kalp(); cek('kalp')
def is_ahsap():
    cam(2.2); world((.85, .88, .92), .8); lamp('AREA', (-3, 3, 3), (0, 0, 0), 150, (1, .90, .74), 1.2); lamp('AREA', (2, -3, 4), (0, 0, 0), 60, (.9, .95, 1), 3); mb, _ = mat('cam', 'cam_h', rough=.6, bump=.004)
    for k in range(-2, 3): x0, x1 = k * .72 - .357, k * .72 + .357; n = 12; xs = np.linspace(x0, x1, n); v = [(x, y, -.012 * max(0, 1 - min(x - x0, x1 - x) / .015) ** 2) for y in (-3, 2) for x in xs]; mesh('t', v, grid(n, 2), mb, [((x - x0) * 1.1 + .1 + .37 * k, .5 + y * .33 + .31 * k) for x, y, _ in v])
    md, _ = mat(col=(.10, .055, .02), rough=1); mesh('alt', [(-3, -4, -.02), (3, -4, -.02), (3, 3, -.02), (-3, 3, -.02)], [(0, 1, 2, 3)], md, smooth=False); cek('ahsap')
# ---------- filiz → ağaç → düşen yapraklar → kütük ----------
def yaprak_mat():
    m, b = mat(rough=.5); N = m.node_tree.nodes; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'renk'; m.node_tree.links.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Scale'].default_value = .02; return m
U = np.linspace(0, 1, 11); EW = np.sin(np.pi * U ** .8)
YB = np.stack([np.stack([U - .5, e * .30 * EW, .30 * (U - .5) ** 2 * 1.2 + abs(e) * .10 * EW], -1) for e in (-1, 0, 1)], 1).reshape(-1, 3)
YF = np.array([(i * 3 + e, i * 3 + 3 + e, i * 3 + 4 + e, i * 3 + 1 + e) for i in range(len(U) - 1) for e in (0, 1)]); KN = len(U) * 3
def don(az, el, ro):   # her yaprak için dönüş matrisi (z·y·x)
    ca, sa, ce, se, cr, sr = np.cos(az), np.sin(az), np.cos(el), np.sin(el), np.cos(ro), np.sin(ro); o = np.zeros_like(ca); i = np.ones_like(ca)
    Z = np.array([[ca, -sa, o], [sa, ca, o], [o, o, i]]); Y = np.array([[ce, o, se], [o, i, o], [-se, o, ce]]); X = np.array([[i, o, o], [o, cr, -sr], [o, sr, cr]]); return np.einsum('ijn,jkn,kln->nil', Z, Y, X)
class Yapraklar:
    def __init__(s, n, m, ad): s.n = n; s.o = mesh(ad, np.zeros((n * KN, 3)), (YF[None] + np.arange(n)[:, None, None] * KN).reshape(-1, 4), m); s.a = s.o.data.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT')
    def koy(s, pos, R, L, renk):
        v = np.einsum('nij,kj->nki', R, YB) * L[:, None, None] + pos[:, None]; s.o.data.vertices.foreach_set('co', v.ravel().astype(np.float32)); c = np.ones((s.n, KN, 4), np.float32); c[..., :3] = renk[:, None]; s.a.data.foreach_set('color', c.ravel()); s.o.data.update()
yum = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def is_agac():
    kutuk(); m = yaprak_mat(); n = 3400; q = np.random.default_rng(11); Y = Yapraklar(n, m, 'tac'); g0 = -.93
    # taç: altın açı dağılımı, iki kat; dallar halinde kümelenir
    i = np.arange(n); rr = np.sqrt((i + .5) / n); th = i * 2.39996 + q.normal(0, .10, n); kum = 1 + .10 * np.sin(7 * th + 4 * rr) * rr; hz = np.sqrt(np.clip(1 - rr ** 2, 0, 1)) * (.75 + .5 * q.random(n)) + .10 * np.sin(5 * th + 9 * rr)
    dog = np.clip(rr * .80 + q.normal(0, .05, n), 0, .92); az = th + q.normal(0, .5, n); el = -.25 + .5 * rr + q.normal(0, .28, n); ro = q.normal(0, .35, n); L = q.uniform(.13, .23, n)
    yes = np.array([.070, .165, .030]) * (1 + .5 * q.normal(0, .5, (n, 1))).clip(.4, 1.9) + np.array([.09, .06, 0]) * q.random((n, 1)); paleti = np.array([(.42, .15, .03), (.55, .30, .05), (.26, .10, .035), (.50, .22, .04)]); son = paleti[q.integers(0, 4, n)] * q.uniform(.7, 1.15, (n, 1))
    govde = [C.objects[k] for k in ('yuz', 'kabuk')]; gsap, _ = mat(col=(.10, .15, .035), rough=.6)
    # yere inecekleri yer: kütüğün dışı
    tr = 1.03 + np.abs(q.normal(0, .75, n)); ta = th + q.normal(0, .35, n); bas = q.uniform(0, .55, n); sure = q.uniform(.38, .45, n); don3 = q.uniform(-5, 5, (3, n))
    F7 = Yapraklar(7, m, 'ilk'); fa = np.array([.3, 3.5, 1.9, 5.0, .9, 4.1, 2.6]); fy = np.array([1, 1, .72, .72, .42, .42, 1.02]); fL = np.array([.25, .25, .22, .22, .16, .16, .12]) * 1.75; fr = np.array([[.15, .34, .05]] * 7) * np.array([1, .9, .8, .85, .7, .7, 1.25])[:, None]
    def ilk(f):   # kare 0: toprak boş ("olmadan önce"); filiz sonra çıkar
        g = float(yum(f / 14)) + 1e-4; h = .22 + .30 * g + .5 * max(0, f - 14) / 20; d = fL * g * .5; F7.koy(np.stack([d * np.cos(fa), d * np.sin(fa), g0 + h * fy + .05], -1), don(fa, np.full(7, -.15 - .5 * (1 - g)) + .05 * math.sin(f * .22), np.zeros(7)), fL * g, fr)
    def tac(g, w):   # g: 0 filiz … 1 tam taç
        R = .17 + .95 * g ** 1.15; o = yum((g * 1.02 - dog) / .10 + 0); rad = R * rr * kum / max(.06, 1); s = o * (.80 + .20 * min(1, g * 2.2)); H = g0 + .10 + 1.65 * g; pos = np.stack([rad * np.cos(th), rad * np.sin(th), H + hz * .55 * g], -1); pos[:, :2] += .02 * g * np.stack([np.sin(w + 3 * th), np.cos(w * .9 + 2 * th)], -1)
        return pos, s
    ne = 420; Z = Yapraklar(ne, m, 'zemin'); er = .98 * np.sqrt(q.random(ne)); et = q.uniform(0, 7, ne); Z.koy(np.stack([er * np.cos(et), er * np.sin(et), g0 + q.uniform(.03, .13, ne)], -1), don(q.uniform(0, 7, ne), q.normal(0, .25, ne), q.normal(0, .3, ne)), q.uniform(.13, .24, ne), paleti[q.integers(0, 4, ne)] * q.uniform(.35, .85, (ne, 1)))   # kütük yokken orman tabanı
    NB, ND = 46, 50
    for f in kareler(NB + ND):
        w = f * .16
        if f < NB:
            ilk(f); F7.o.hide_render = f > 30; g = float(yum((f - 9) / (NB - 13))); pos, s = tac(g, w); 
            for k in govde: k.hide_render = True
            Z.o.hide_render = False
            Y.koy(pos, don(az, el + .05 * np.sin(w + th), ro), L * s, yes)
        else:
            for k in govde: k.hide_render = False
            Z.o.hide_render = F7.o.hide_render = True
            u = (f - NB) / (ND - 1); pos, s = tac(1., w); k = np.clip((u - bas) / sure, 0, 1); kk = yum(k); hed = np.stack([tr * np.cos(ta), tr * np.sin(ta), np.full(n, g0 + .10)], -1); hed[:, 2] += q.random(n) * 0 + .06 * np.sin(9 * ta); p = pos * (1 - kk)[:, None] + hed * kk[:, None]; p[:, 2] = pos[:, 2] * (1 - k ** 1.5) + hed[:, 2] * k ** 1.5; sal = np.sin(np.pi * k)
            p[:, 0] += .16 * sal * np.sin(7 * k + th * 3); renk = yes * (1 - yum(u / .35 + .4 * (1 - rr) - .2))[:, None] + son * yum(u / .35 + .4 * (1 - rr) - .2)[:, None]
            Y.koy(p, don(az + don3[0] * sal, (el * (1 - kk)) + don3[1] * sal * .5, ro * (1 - kk) + don3[2] * sal * .5), L * s * (1 - .15 * kk), renk)
        cek(f'a{f:02d}')
def is_filiz():   # kütüğün yanında yeni filiz (yalnız küçük bir pencere dökülür)
    kutuk(); m = yaprak_mat(); Y = Yapraklar(7, m, 'filiz'); bx, by = .99, -.93; sap, _ = mat(col=(.16, .24, .05), rough=.5); g0 = -.90
    X0, X1, Y0, Y1 = 690, 1080, 900, 1330; r = sc.render; r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x = X0 / 1080, X1 / 1080; r.border_min_y, r.border_max_y = 1 - Y1 / 1920, 1 - Y0 / 1920
    c = bpy.data.curves.new('sap', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .011; sp = c.splines.new('BEZIER'); sp.bezier_points.add(2); o = bpy.data.objects.new('sap', c); C.objects.link(o); c.materials.append(sap); az = np.array([.3, 3.5, 1.9, 5.0, .9, 4.1, 2.6]); yk = np.array([1, 1, .72, .72, .42, .42, 1.02]); L = np.array([.25, .25, .22, .22, .16, .16, .12])
    for f in kareler(34):
        g = float(yum(f / 31)); h = .03 + .62 * g; eg = .10 * g
        for p, u in zip(sp.bezier_points, (0, .5, 1)): p.co = (bx + eg * u * u, by - .05 * g * u, g0 + h * u); p.handle_left_type = p.handle_right_type = 'AUTO'
        o_ = yum((g - (1 - yk) * .2) / .75); d = L * o_ * .5; pos = np.stack([bx + eg * yk ** 2 + d * np.cos(az), by - .05 * g * yk + d * np.sin(az), g0 + h * yk + .02], -1); w = .05 * math.sin(f * .22); ye = np.array([[.17, .36, .05]] * 7) * np.array([1, .9, .8, .85, .7, .7, 1.25])[:, None]
        Y.koy(pos, don(az, np.full(7, -.15 - .9 * (1 - g)) + w, np.zeros(7)), L * o_ + .001, ye); cek(f'f{f:02d}')
globals()['is_' + IS](); print('ISBITTI', IS, flush=True)
