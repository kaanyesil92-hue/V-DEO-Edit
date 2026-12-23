"""Halka sahneleri; hepsinde halkanın merkezi ekranda aynı noktada (540,760). python sahne.py AD TEX CIKTI.png  (PCT, SPP)"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
A, T, OUT = sys.argv[-3:]; GECE = A == 'gece'; PCT = int(os.environ.get('PCT', 50)); SPP = int(os.environ.get('SPP', 40)); rng = np.random.default_rng(7)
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

def tahta():
    cam(1.42); world((.5, .55, .62), .35); lamp('AREA', (-2.4, 1.5, 1.1), (0, 0, 0), 62, (1, .82, .6), .7); lamp('AREA', (1.5, -2.5, 3), (0, 0, 0), 14, (.65, .78, 1), 2)
    def board(x0, x1, tex, ox, y0=-1.7, y1=1.3):   # hafif kavisli kenarlı tahta; doku 1200x2400: genişlik 1 birim
        m, b = mat(tex, tex + '_h', rough=.46, bump=.0022); n = 24; xs = np.linspace(x0, x1, n); v = []; uv = []; ys = np.linspace(y0, y1, 90)
        for y in ys:
            for x in xs: e = min(x - x0, x1 - x) / .02; z = -.02 * max(0, 1 - e) ** 2; v.append((x, y, z)); uv.append(((x - ox) + .5, .5 + y / 2))
        f = grid(n, 90); mesh(tex, v, f, m, uv)
        ms, _ = mat(col=(.16, .09, .04), rough=.8); v = []; f = []
        for x in (x0, x1): s = len(v); v += [(x, y0, -.02), (x, y1, -.02), (x, y1, -.15), (x, y0, -.15)]; f.append((s, s + 1, s + 2, s + 3))
        mesh('kenar', v, f, ms, smooth=False)
    board(-.40, .52, 'cam', 0); board(-1.36, -.425, 'mese', -.9); board(.545, 1.5, 'mese', 1.05)
    ml, _ = mat(col=(.78, .53, .28), rough=.55); 
    def curl(x, y, d, R, W, turns, z):   # rende talaşı kıvrımı
        v = []; n = 70
        for i in range(n):
            t = i / (n - 1) * turns * 2 * np.pi; r = R * (.55 + .45 * i / n); X, Z = r * math.cos(t), r * math.sin(t) + R
            for w in (-W, -W / 3, W / 3, W): Y = w + .10 * R * t; v.append((x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), z + Z + .003 * math.sin(5 * t)))
        o = mesh('talas', v, grid(4, n), ml); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .0015
    for a in ((-.50, -.52, .5, .062, .045, 1.7, 0), (-.56, -.80, 1.9, .05, .036, 2.2, 0), (.30, -.93, 2.7, .066, .042, 1.5, 0), (.52, .38, 1.1, .05, .036, 1.9, 0), (.02, -1.04, .2, .05, .04, 2, 0), (-.36, -1.0, 2.4, .07, .045, 1.6, 0), (-.60, .44, .8, .042, .03, 2, 0)): curl(*a)
    v = []; f = []
    for _ in range(500): x, y = rng.uniform(-.75, .75), rng.choice([rng.uniform(-1.3, -.45), rng.uniform(.3, .85)], p=[.75, .25]); L, W = rng.uniform(.002, .010), rng.uniform(.001, .004); d = rng.uniform(0, 7); s = len(v); v += [(x + X * math.cos(d) - Y * math.sin(d), y + X * math.sin(d) + Y * math.cos(d), .003 + .4 * X) for X, Y in ((-L, -W), (L, -W), (L, W), (-L, W))]; f.append((s, s + 1, s + 2, s + 3))
    mesh('toz', v, f, ml, smooth=False)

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

def goz():
    cam(1.78); world((.55, .58, .62), .55); lamp('AREA', (-1.25, 1.7, 3.6), (0, 0, 0), 75, (1, .95, .88), .8); lamp('AREA', (0, -1.5, 4), (0, -.2, 0), 26, (1, .93, .85), 1.5); lamp('AREA', (2.6, -.6, 2.2), (0, 0, .5), 14, (.75, .85, 1), 1.6)
    R = 1.; m, b = mat('goz', rough=.32); b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Scale'].default_value = .05
    q = 260; X, Y = np.meshgrid(np.linspace(-1.25, 1.25, q), np.linspace(-1.0, 1.0, q)); RR = 1.38; r = np.hypot(X, Y); Z = np.sqrt(np.clip(RR ** 2 - r ** 2, 0, None)) - RR; Z -= .05 * np.exp(-(r / .40) ** 4)
    mesh('kure', np.stack([X, Y, Z], -1).reshape(-1, 3), grid(q, q), m, np.stack([.5 + X / 2 * 1.0, .5 + Y / 2], -1).reshape(-1, 2))
    mk = ayna(.045, (1, 1, 1), .03); Z2 = np.sqrt(np.clip(RR ** 2 - r ** 2, 0, None)) - RR + .012 + .11 * np.clip(1 - (r / .56) ** 2, 0, 1) ** 1.3
    k = mesh('kornea', np.stack([X, Y, Z2], -1).reshape(-1, 3), grid(q, q), mk); k.visible_shadow = False
    ms, b = mat(rough=.52, bump=.012, noise=(26, (.50, .27, .15), (.62, .36, .215))); b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Scale'].default_value = .06; b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
    up = lambda x: .50 * np.clip(1 - np.abs((x + .06) / 1.12) ** 2.3, 0, 1) - .10 + .02 * x; lo = lambda x: -.42 * np.clip(1 - np.abs((x - .04) / 1.12) ** 2.1, 0, 1) - .06 + .02 * x
    xs = np.linspace(-1.5, 1.5, 300); S = np.concatenate([np.linspace(0, .06, 10), np.linspace(.07, 2.3, 170)])
    zs = lambda x, y: math.sqrt(max(RR ** 2 - x * x - y * y, .05)) - RR if x * x + y * y < 1.1 else math.sqrt(RR ** 2 - 1.1) - RR - .10 * (x * x + y * y - 1.1)
    mh, _ = mat(col=(.012, .008, .006), rough=.4)
    for g, sg in ((up, 1), (lo, -1)):
        v = []
        for s in S:
            for x in xs:
                y0 = float(g(x)); y = y0 + sg * s; b0 = zs(x * .8, max(-.8, min(.8, y * .8))); lip = .075 * min(1, s / .045) ** .5; fold = -.075 * math.exp(-((s - (.27 if sg > 0 else .33) - .05 * x * x) / .035) ** 2) * (1 if sg > 0 else .35); puff = .10 * (1 - math.exp(-s * 3)) + (.16 * s if sg > 0 else .02 * s)
                z = b0 + lip + fold + puff + .006 * fbm(x * 7, y * 7) + .003 * fbm(x * 30, y * 22) - .012 * (.5 + .5 * math.sin(60 * s + 6 * x)) * math.exp(-s * 5) * .35; v.append((x, y, z))
        mesh('kapak', v, grid(300, len(S)), ms); v = []; f = []
        for _ in range(190 if sg > 0 else 105):      # kirpikler
            x = rng.uniform(-1.0, 1.0); y0 = float(g(x)) + sg * .035; z0 = zs(x * .8, y0 * .8) + .075; L = (rng.uniform(.20, .34) if sg > 0 else rng.uniform(.09, .17)) * (1 - .35 * abs(x)); dx = .55 * x + rng.normal(0, .12); s = len(v); w = .0042
            for i in range(8): u = i / 7; px, py, pz = x + dx * L * u, y0 + sg * L * (.35 * u + .65 * u * u) * .9, z0 + L * (1.0 * u - .45 * u * u); ww = w * (1 - u) + .0006; v += [(px - ww, py, pz), (px + ww, py, pz), (px, py, pz + 2 * ww)]
            for i in range(7):
                for e in range(3): p = s + 3 * i; f.append((p + e, p + (e + 1) % 3, p + 3 + (e + 1) % 3, p + 3 + e))
        mesh('kirpik', v, f, mh)
(kutuk if GECE else globals()[A])(); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
