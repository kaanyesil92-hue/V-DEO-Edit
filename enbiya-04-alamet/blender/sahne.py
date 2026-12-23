"""Halka sahneleri; hepsinde halkanın merkezi ekranda aynı noktada (540,760). python sahne.py AD TEX CIKTI.png  (PCT, SPP)"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
A, T, OUT = sys.argv[-3:]; GECE = A in ('gece',); PCT = int(os.environ.get('PCT', 50)); SPP = int(os.environ.get('SPP', 40)); rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
def world(col, s):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = s; return w
def cam(w):   # üstten dik bakış: w = kare genişliği (birim); halka merkezi (0,0) → (540,760)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); C.objects.link(o); sc.camera = o; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 70
    o.location = (0, 0, w * 70 / 36); c.shift_y = -200 / 1920 * 1920 / 1080; return o   # shift, geniş kenar (sensor_fit yatay: genişlik) biriminde
def lamp(k, loc, tgt, e, col, size=1.):
    l = bpy.data.lights.new('l', k); o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); l.energy = e; l.color = col
    if k == 'AREA': l.size = size
    elif k == 'SUN': l.angle = size
    return o
def mat(tex=None, h=None, col=(.5, .5, .5), rough=.6, bump=.02, scale=None, coord='UV', noise=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*col, 1)
    tc = N.new('ShaderNodeTexCoord')
    if tex:
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{T}/{tex}.png'); t.interpolation = 'Cubic'; t.extension = 'MIRROR'; L.new(tc.outputs[coord], t.inputs[0]); L.new(t.outputs[0], b.inputs['Base Color'])
    if h:
        t2 = N.new('ShaderNodeTexImage'); t2.image = bpy.data.images.load(f'{T}/{h}.png'); t2.image.colorspace_settings.name = 'Non-Color'; t2.extension = 'MIRROR'; L.new(tc.outputs[coord], t2.inputs[0]); src = t2.outputs[0]
    if noise:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = noise[0]; n.inputs['Detail'].default_value = 9; L.new(tc.outputs['Object'], n.inputs['Vector']); src = n.outputs['Fac']
        if len(noise) > 1:
            r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .33; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*noise[1], 1); r.color_ramp.elements[1].color = (*noise[2], 1); L.new(src, r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    if h or noise:
        bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = bump; L.new(src, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m, b
def mesh(n, v, f, m, uv=None, smooth=True):
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, p)) for p in f]); o = bpy.data.objects.new(n, me); C.objects.link(o); me.materials.append(m)
    if uv is not None:
        l = me.uv_layers.new(); idx = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', idx); l.data.foreach_set('uv', np.asarray(uv, float)[idx].ravel())
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def grid(nx, ny): i = np.arange(nx * ny).reshape(ny, nx); return np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
wob = lambda t: .030 * np.sin(2 * t + .6) + .018 * np.sin(3 * t + 2) + .010 * np.sin(5 * t + 1) + .006 * np.sin(9 * t)
from mathutils import noise as mn
def ayna(k, tint, rough=.0):   # sabit oranlı yansıma + saydam (dik bakışta gerçek su %2 yansıtır; sinema için artırıldı)
    m = bpy.data.materials.new('ayna'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rough; t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*tint, 1); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = k; o = N.new('ShaderNodeOutputMaterial'); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def fbm(x, y, z=0., o=5): return mn.fractal(Vector((x, y, z)), .9, 2.1, o)

def kutuk():
    cam(2.75); world((.42, .52, .62), .55 if not GECE else .13)
    if GECE:   # ay ışığı bulut aralığından yalnız bir dilimi gösterir
        l = lamp('SPOT', (-1.6, 1.9, 7), (-.30, .30, 0), 3200, (.50, .70, 1)); l.data.spot_size = .15; l.data.spot_blend = .9; l.data.shadow_soft_size = .05
        lamp('SUN', (-5, 3.2, 3.4), (0, 0, 0), .16, (.45, .65, 1), .02)
    else: lamp('SUN', (-5, 3.2, 3.4), (0, 0, 0), 5.2, (1, .80, .56), .02); lamp('AREA', (3, -4, 4), (0, 0, 0), 60, (.6, .75, 1), 4)
    m, b = mat('kutuk', 'kutuk_h', rough=.62, bump=.016); n = 220; nr = 40; a = np.arange(n) / n * 2 * np.pi; sgn = -1  # dokuda y aşağı
    v = [(0, 0, 0)]; uv = [(.5, .5)]; f = []
    for j in range(1, nr + 1):
        r = .955 * j / nr * .965
        for t in a: R = r * (1 + wob(-t) * min(1, r * 1.2)); v.append((R * math.cos(t), R * math.sin(t), .008 * fbm(R * 3 * math.cos(t), R * 3 * math.sin(t)))); uv.append((.5 + R * math.cos(t) / 2, .5 + R * math.sin(t) / 2))
    for k in range(n): f.append((0, 1 + k, 1 + (k + 1) % n)) 
    for j in range(nr - 1):
        for k in range(n): p = 1 + j * n + k; q = 1 + j * n + (k + 1) % n; f.append((p, p + n, q + n, q))
    mesh('yuz', v, f, m, uv)
    mb, _ = mat(rough=.95, bump=.05, noise=(9, (.030, .018, .011), (.17, .11, .07))); v = []; f = []; nh = 60; nb = 700; ab = np.arange(nb) / nb * 2 * np.pi    # kabuk: dikey yarıklı, dışa taşan
    for j in range(nh):
        z = .015 - .95 * j / (nh - 1); flare = .20 * max(0, (-z - .45) / .5) ** 2
        for t in ab:
            rid = abs(math.sin(17 * t + 1.6 * fbm(3 * math.cos(t), 3 * math.sin(t), z * 1.5) + 1)) ** .6; ed = min(1, j / 3)
            R = .885 * (1 + wob(-t)) + ed * (.045 + .055 * rid + .03 * fbm(9 * math.cos(t), 9 * math.sin(t), z * 5)) + flare * (1 + .5 * math.sin(5 * t)); v.append((R * math.cos(t), R * math.sin(t), z + .012 * fbm(12 * math.cos(t), 12 * math.sin(t))))
    for j in range(nh - 1):
        for k in range(nb): p = j * nb + k; q = j * nb + (k + 1) % nb; f.append((p, p + nb, q + nb, q))
    mesh('kabuk', v, f, mb)
    G = -.93; mg, _ = mat(rough=1, bump=.05, noise=(5, (.022, .016, .010), (.085, .062, .035))); q = 150; xs = np.linspace(-4.2, 4.2, q); gz = lambda x, y: G + .10 * fbm(x * 1.1, y * 1.1) + .025 * fbm(x * 6, y * 6)
    mesh('yer', [(x, y, gz(x, y)) for y in xs for x in xs], grid(q, q), mg)
    # yapraklar + çimen + yonga: tek ağlarda toplu
    def leafs(n, col, L0, zoff, tr=.35):
        m, b = mat(col=col, rough=.6); v = []; f = []
        for _ in range(n):
            t, r = rng.uniform(0, 2 * np.pi), rng.uniform(.98, 4.1) if rng.random() < .75 else rng.uniform(.98, 2); x, y = r * math.cos(t), r * math.sin(t); d = rng.uniform(0, 2 * np.pi); L = L0 * rng.uniform(.6, 1.3); W = L * rng.uniform(.26, .4); cu = rng.uniform(-.25, .6) * L; tl = rng.normal(0, .3, 2); z = gz(x, y) + rng.uniform(.01, zoff); s = len(v)
            for i in range(9):
                u = i / 8; w = W * math.sin(math.pi * u ** .8) * (1 + .16 * (i % 2)); 
                for e in (-1, 0, 1): X = (u - .5) * L; Y = e * w; Z = cu * (u - .5) ** 2 * 3 + abs(e) * w * .35 + tl[0] * X + tl[1] * Y; v.append((x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), z + Z))
            for i in range(8):
                for e in (0, 1): p = s + i * 3 + e; f.append((p, p + 3, p + 4, p + 1))
        mesh('yaprak', v, f, m)
    for c, n in (((.30, .115, .028), 620), ((.42, .21, .045), 480), ((.17, .075, .03), 700), ((.10, .055, .03), 560)): leafs(n, c, .21, .10)
    def grass(n, col):
        m, b = mat(col=col, rough=.5); v = []; f = []
        for _ in range(n):
            t = rng.uniform(0, 2 * np.pi); r = 1.0 + abs(rng.normal(0, .8)); x, y = r * math.cos(t), r * math.sin(t)
            if fbm(x * 1.3, y * 1.3, 5) < -.1: continue
            for _ in range(5):
                h = rng.uniform(.15, .42); d = rng.uniform(0, 2 * np.pi); ln = rng.uniform(.1, .5) * h; w = .006; s = len(v); xx, yy = x + rng.normal(0, .035), y + rng.normal(0, .035); z = gz(xx, yy)
                for i in range(5): u = i / 4; ww = w * (1 - u) + .0008; cx, cy = xx + ln * u * u * math.cos(d), yy + ln * u * u * math.sin(d); v += [(cx - ww * math.sin(d), cy + ww * math.cos(d), z + h * u), (cx + ww * math.sin(d), cy - ww * math.cos(d), z + h * u)]
                for i in range(4): p = s + 2 * i; f.append((p, p + 1, p + 3, p + 2))
        mesh('cim', v, f, m)
    grass(1500, (.055, .12, .022)); grass(800, (.10, .15, .03))
    mc_, _ = mat(col=(.62, .43, .23), rough=.8); v = []; f = []
    for _ in range(420):   # testere talaşı ve yongalar
        t, r = rng.uniform(0, 2 * np.pi), 1.05 + abs(rng.normal(0, .35)); x, y = r * math.cos(t), r * math.sin(t); d = rng.uniform(0, 7); L, W = rng.uniform(.012, .06), rng.uniform(.006, .02); z = gz(x, y) + rng.uniform(.03, .10); s = len(v); a1, a2 = rng.normal(0, .4, 2)
        for X, Y in ((-L, -W), (L, -W), (L, W), (-L, W)): v.append((x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), z + a1 * X + a2 * Y))
        f.append((s, s + 1, s + 2, s + 3))
    mesh('yonga', v, f, mc_, smooth=False)

def su():
    cam(2.6); w = world((.5, .56, .64), 1.); N = w.node_tree.nodes; L = w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.2; n.inputs['Detail'].default_value = 8; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = (.10, .125, .165, 1); r.color_ramp.elements[1].color = (.62, .68, .76, 1)
    L.new(tc.outputs['Generated'], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .8; lamp('AREA', (-3, 3, 2.2), (0, 0, 0), 90, (.8, .9, 1), 1.2)
    ms, _ = mat(rough=.75, bump=.03, noise=(14, (.05, .05, .05), (.24, .225, .20))); v = []; f = []; q = 420; xs = np.linspace(-1.7, 1.7, q); ys = np.linspace(-3.4, 2.4, 710); P = rng.uniform(-1, 1, (1500, 2)) * [1.9, 3.1] + [0, -.5]
    keep = []; 
    for p in P:
        if all((p[0] - k[0]) ** 2 + (p[1] - k[1]) ** 2 > .20 ** 2 for k in keep): keep.append(p)
    K = np.array(keep); hs = rng.uniform(-.02, .03, len(K)); X, Y = np.meshgrid(xs, ys); D = np.hypot(X[..., None] - K[:, 0], Y[..., None] - K[:, 1]); o = np.argsort(D, -1)[..., :2]; d1 = np.take_along_axis(D, o, -1); edge = d1[..., 1] - d1[..., 0]
    bowl = np.sqrt((X / 1.12) ** 2 + ((Y + .12) / 1.18) ** 2) + .10 * np.sin(3 * np.arctan2(Y, X) + 1) + .05 * np.sin(5 * np.arctan2(Y, X)); Z = .055 * np.clip(edge / .055, 0, 1) ** .5 + hs[o[..., 0]] + np.clip(bowl - 1, -.5, .5) * .30 - .062
    Z += np.array([.010 * fbm(x * 9, y * 9) for x, y in zip(X.ravel(), Y.ravel())]).reshape(Z.shape); mesh('tas', np.stack([X, Y, Z], -1).reshape(-1, 3), grid(q, 710), ms)
    mw = ayna(.50, (.62, .70, .74)); q = 900; xs = np.linspace(-1.7, 1.7, q); ys = np.linspace(-2.4, 1.6, q); X, Y = np.meshgrid(xs, ys); Z = np.zeros_like(X)
    for cx, cy, R, A_, l in ((0, 0, .60, .0042, .118), (.86, -.10, .18, .0020, .06), (-.66, -.86, .24, .0024, .07), (-.72, .72, .20, .0022, .06), (.62, .78, .15, .0020, .05)): r = np.hypot(X - cx, Y - cy); Z += A_ * np.cos((r - R) / l * 2 * np.pi) * np.exp(-((r - R * .62) / (R * .48)) ** 2) / (1 + r * 1.1)
    Z += .0006 * np.sin(X * 9 + Y * 5) ; mesh('su', np.stack([X, Y, Z], -1).reshape(-1, 3), grid(q, q), mw)
    mu, bu = mat(col=(.95, .55, .06), rough=.55); bu.inputs['Emission Color'].default_value = (.95, .50, .05, 1); bu.inputs['Emission Strength'].default_value = .42; v = [(0, 0, .16)]; f = []; S = 8    # yalnız suda yansıyan sarı şemsiye (kameradan gizli); kırmızı kan lekesine benziyordu, kullanma
    for j in range(1, 13):
        for k in range(96): t = k / 96 * 2 * np.pi; sg = abs(math.sin(S / 2 * t)); r = .62 * j / 12 * (1 - .07 * (1 - sg) * (j / 12)); v.append((r * math.cos(t), r * math.sin(t), .16 - .22 * (j / 12) ** 2 - .02 * sg * (j / 12)))
    for k in range(96): f.append((0, 1 + k, 1 + (k + 1) % 96))
    for j in range(11):
        for k in range(96): p = 1 + j * 96 + k; q_ = 1 + j * 96 + (k + 1) % 96; f.append((p, p + 96, q_ + 96, q_))
    u = mesh('semsiye', v, f, mu); u.location = (.40, -.86, 1.0); u.visible_camera = False; u.visible_shadow = False
    m2, b2 = mat(col=(.95, .90, .78), rough=.55); b2.inputs['Emission Color'].default_value = (.95, .88, .74, 1); b2.inputs['Emission Strength'].default_value = .40; u.data.materials.append(m2)   # iki renkli dilimler; tel çizme: suda kıvrılıp yazıya benziyor
    for p_ in u.data.polygons: c_ = p_.center; p_.material_index = int((math.atan2(c_.y, c_.x) / (2 * np.pi) % 1) * S) % 2

def torna(P, m, n=360, uvs=None, secim=None):   # profil (r,z) döndürülür
    P = np.array(P); nr = len(P); a = np.arange(n + 1) / n * 2 * np.pi; v = [(r * math.cos(t), r * math.sin(t), z) for r, z in P for t in a]
    f = [(j * (n + 1) + k, (j + 1) * (n + 1) + k, (j + 1) * (n + 1) + k + 1, j * (n + 1) + k + 1) for j in range(nr - 1) for k in range(n)]
    return mesh('torna', v, f, m, None if uvs is None else [uvs(x, y) for x, y, _ in v])
def tepsi():   # yarısı meşe yarısı çam, tornada halka halka oyulmuş tabak
    cam(2.6); world((.5, .55, .62), .40); lamp('AREA', (-3.4, 2.4, 1.7), (0, 0, 0), 190, (1, .82, .6), .8); lamp('AREA', (2.5, -3.5, 4), (0, 0, 0), 40, (.65, .78, 1), 2.5)
    pr = [(0, .10)]; R = .97
    for r in np.linspace(.004, R, 420):
        base = .10 + .16 * max(0, (r - .70) / .27) ** 1.6; gr = sum(-.020 * math.exp(-((r - g) / .0085) ** 2) for g in (.14, .28, .42, .56, .70, .80, .90)); pr.append((r, base + gr))
    pr += [(R + .02, .255), (R + .03, .235), (R + .025, .18), (R - .06, .02), (.5, 0)]
    for tex, sg, ox in (('mese', -1, .15), ('cam', 1, .30)):
        m, b = mat(tex, tex + '_h', rough=.36, bump=.0012); b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .25; a = np.linspace(-np.pi / 2, np.pi / 2, 181) + (np.pi if sg < 0 else 0); P = np.array(pr); n = len(a)
        v = [(r * math.cos(t) + sg * .0022, r * math.sin(t), z) for r, z in P for t in a]; uv = [(ox + x * .55, .5 + y * .28) for x, y, _ in v]; mesh(tex, v, grid(n, len(P))[:, ::-1], m, uv)
    mb, _ = mat('mese', 'mese_h', rough=.6, bump=.004)
    for k in range(-3, 4): x0, x1 = k * .62 - .306, k * .62 + .306; v = [(x, y, -.0) for y in (-3.4, 2.2) for x in (x0, x1)]; mesh('tezgah', v, [(0, 1, 3, 2)], mb, [(((x - x0) * .75 + .1 + .13 * k), .5 + y * .33 + .2 * k) for x, y, _ in v], smooth=False)
    md, _ = mat(col=(.012, .007, .004), rough=1); mesh('alt', [(-3, -4, -.02), (3, -4, -.02), (3, 3, -.02), (-3, 3, -.02)], [(0, 1, 2, 3)], md, smooth=False)
    ml, _ = mat(col=(.80, .56, .31), rough=.55); mk, _ = mat(col=(.34, .19, .09), rough=.55)
    def curl(x, y, d, R, W, turns, m):
        v = []; n = 90
        for i in range(n):
            t = i / (n - 1) * turns * 2 * np.pi; r = R * (.45 + .55 * i / n); X, Z = r * math.cos(t), r * math.sin(t) + R
            for w in (-W, -W / 3, W / 3, W): Y = w * (.6 + .4 * math.sin(math.pi * i / n)) + .20 * R * t; v.append((x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), Z + .003 * math.sin(7 * t)))
        o = mesh('talas', v, grid(4, n), m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0016
    for i, a in enumerate(((-1.0, -1.12, .5, .07, .05), (-.55, -1.34, 1.9, .055, .04), (.70, -1.2, 2.7, .08, .05), (1.04, -.95, 1.1, .06, .04), (.15, -1.55, .2, .06, .045), (1.05, 1.05, 2.2, .07, .045), (-1.08, .98, .9, .055, .04), (-.2, -1.95, 2.4, .08, .05), (.85, -1.9, .4, .065, .045))): curl(*a, 2.2, mk if a[0] < -.3 else ml)
    for m in (ml, mk):
        v = []; f = []
        for _ in range(420): x, y = rng.uniform(-1.3, 1.3), rng.uniform(-2.6, 1.5); r = math.hypot(x, y); L, W = rng.uniform(.003, .014), rng.uniform(.001, .005); d = rng.uniform(0, 7); s = len(v); f.append((s, s + 1, s + 2, s + 3)) if r > 1.02 else None; v += [(x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), .006 + .4 * X) for X, Y in ((-L, -W), (L, -W), (L, W), (-L, W))]
        mesh('toz', v, f, m, smooth=False)
def kalp():   # hekimin dinleme aleti: metal halkalar, açık renk zar; beyaz önlük kumaşı
    cam(2.5); w = world((.6, .66, .74), .34); lamp('AREA', (-3.0, 2.3, 1.7), (0, 0, 0), 125, (1, .95, .88), 1.4); lamp('AREA', (3, -2, 3.4), (0, 0, 0), 45, (.7, .82, 1), 2)
    mc_, b = mat(col=(.80, .81, .80), rough=.9); b.inputs['Sheen Weight'].default_value = .3; q = 420; X, Y = np.meshgrid(np.linspace(-1.7, 1.7, q), np.linspace(-3.3, 2.2, 640)); D = X * .8 + Y * .6; Z = np.array([.16 * fbm(x * .55 + 3, y * .55, 1, 3) for x, y in zip(X.ravel(), Y.ravel())]).reshape(X.shape)
    for c, a, wd in ((-1.15, .17, .15), (.95, .13, .12), (1.75, .2, .18), (-2.0, .2, .2), (-1.6, .09, .1)): Z += a * np.exp(-((D - c + .12 * np.sin(1.7 * (X * .6 - Y * .8))) / wd) ** 2)
    r = np.hypot(X, Y); Z = Z * np.clip((r - .45) / .7, 0, 1) - .02 + .0016 * np.sin(X * 260) * np.sin(Y * 260); mesh('onluk', np.stack([X, Y, Z], -1).reshape(-1, 3), grid(q, 640), mc_)
    me, b = mat(col=(.80, .78, .74), rough=.20); b.inputs['Metallic'].default_value = 1; mg, b = mat(col=(.83, .62, .30), rough=.24); b.inputs['Metallic'].default_value = 1
    mz, b = mat(col=(.86, .83, .74), rough=.38); b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .12
    zar = [(0, .150)] + [(x, .150 + .0035 * math.cos(x * 2 * np.pi / .095) * min(1, x / .06)) for x in np.linspace(.004, .50, 240)]; torna(zar, mz)
    t = np.linspace(0, np.pi, 40); torna([(.545 - .045 * math.cos(x), .148 + .040 * math.sin(x)) for x in t], me); torna([(.590, .14)] + [(.625 - .032 * math.cos(x), .142 + .026 * math.sin(x)) for x in t], mg)
    torna([(.657, .142), (.675, .135), (.690, .115), (.690, .05), (.62, .02), (.4, .0)], me)
    mt, b = mat(col=(.012, .085, .062), rough=.33)
    def tube(P, r, m):
        c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 12; c.resolution_u = 24; sp = c.splines.new('BEZIER'); sp.bezier_points.add(len(P) - 1)
        for p, co in zip(sp.bezier_points, P): p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
        o = bpy.data.objects.new('t', c); C.objects.link(o); c.materials.append(m)
    tube([(.60, .28, .09), (.86, .40, .10)], .040, me); tube([(.80, .372, .10), (1.05, .62, .13), (.95, 1.02, .16), (.35, 1.13, .16), (-.45, 1.05, .15), (-1.05, .72, .16), (-1.6, .1, .2)], .062, mt)
(kutuk if GECE else globals()[A])(); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
