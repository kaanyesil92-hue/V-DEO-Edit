"""Uyuyan şehir: tek ışıklı pencere; aynı noktadan iç içe zum kareleri (z0..z7) + perde salınımı (c0..c3).
bl/bin/python city.py TEX OUT [ad...]"""
import bpy, sys, math, os, random
from mathutils import Vector
T, O = map(os.path.abspath, sys.argv[1:3]); only = sys.argv[3:]
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = int(os.environ.get('SPP', 48)); c.use_denoising = True; c.max_bounces = 5; c.transparent_max_bounces = 6
c.sample_clamp_indirect = 3
s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y = 1080, 1920; s.render.resolution_percentage = int(os.environ.get('PCT', 100))
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
CAM = Vector((0, -70, 16)); WIN = Vector((0.0, 0.0, 12.4)); WW, WHH = 1.5, 1.9


def mat(name, colr, rough=.9, noise=0, metal=0, emit=None, fog=True, scale=3):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*colr, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if noise:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9; tc = nt.nodes.new('ShaderNodeNewGeometry')
        nt.links.new(tc.outputs['Position'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72
        r.color_ramp.elements[0].color = (*[v * (1 - noise) for v in colr], 1); r.color_ramp.elements[1].color = (*[min(1, v * (1 + noise * .6)) for v in colr], 1)
        nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .02
        n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 40; n2.inputs['Detail'].default_value = 5; nt.links.new(tc.outputs['Position'], n2.inputs['Vector'])
        nt.links.new(n2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if fog:   # uzaklık sisi (kamera ışınında)
        out = nt.nodes['Material Output']; cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 80; mr.inputs[2].default_value = 420; mr.inputs[4].default_value = .92
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (.055, .085, .16, 1); e.inputs[1].default_value = .55; mx = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(cd.outputs['View Distance'], mr.inputs[0]); nt.links.new(mr.outputs[0], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    return m


WALLS = [mat(f'w{i}', q, noise=.28, scale=.7) for i, q in enumerate([(.42, .36, .28), (.46, .42, .36), (.36, .30, .25), (.40, .32, .24), (.48, .45, .40)])]
GLASS = mat('glass', (.012, .016, .026), rough=.08); FRAME = mat('frame', (.55, .52, .46), rough=.5); ROOF = mat('roof', (.30, .12, .07), noise=.4, scale=2); SLAB = mat('slab', (.36, .34, .31), noise=.2)
IRON = mat('iron', (.03, .03, .035), rough=.5); GROUND = mat('gr', (.10, .10, .10), noise=.3)
geo = {}   # malzeme -> (köşeler, yüzler)
def box(m, x0, y0, z0, x1, y1, z1):
    v, f = geo.setdefault(m.name, ([], [])); n = len(v)
    v += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f += [tuple(n + i for i in q) for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
def roof(x0, y0, x1, y1, z, h):
    v, f = geo.setdefault('roof', ([], [])); n = len(v); o = .45; ym = (y0 + y1) / 2; i = min(2.2, (x1 - x0) * .3)
    v += [(x0 - o, y0 - o, z), (x1 + o, y0 - o, z), (x1 + o, y1 + o, z), (x0 - o, y1 + o, z), (x0 + i, ym, z + h), (x1 - i, ym, z + h)]
    f += [tuple(n + i for i in q) for q in ((0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (0, 3, 2, 1))]
def building(cx, y, w, d, z0, fl, wm, near=False, hero=False):
    """cephe -y yönünde; pencere girintisi kasalı"""
    fh = 3.1; x0 = cx - w / 2; n = max(2, round(w / 3.0)); step = w / n; ztop = z0 + fl * fh + .6; r = .32 if near else .22
    # duvar: pencere boşlukları arasında şeritler
    ww, wh = (WW, WHH) if near else (1.3, 1.6); sill = 1.0 if near else 1.05
    box(wm, x0, y + r, z0 - 30, x0 + w, y + d, ztop)
    for k in range(fl + 1):
        za = z0 + (k - 1) * fh + sill + wh if k else z0 - 30; zb = z0 + k * fh + sill if k < fl else ztop
        box(wm, x0, y, za, x0 + w, y + r, zb)
    for k in range(fl):
        z = z0 + k * fh + sill; xs = [x0 + step * (i + .5) for i in range(n)]
        ed = [x0] + [q for x in xs for q in (x - ww / 2, x + ww / 2)] + [x0 + w]
        for a in range(0, len(ed), 2): box(wm, ed[a], y, z, ed[a + 1], y + r, z + wh)
        for i, x in enumerate(xs):
            h = hero and abs(x - WIN.x) < .1 and abs(z + wh / 2 - WIN.z) < .3
            if not h: box(GLASS, x - ww / 2, y + r - .04, z, x + ww / 2, y + r + .01, z + wh)
            t = .06
            for q in ((x - ww / 2, z, x - ww / 2 + t, z + wh), (x + ww / 2 - t, z, x + ww / 2, z + wh), (x - ww / 2 + t, z, x + ww / 2 - t, z + t), (x - ww / 2 + t, z + wh - t, x + ww / 2 - t, z + wh), (x - t / 2, z, x + t / 2, z + wh))[:4 if h else 5]:
                box(FRAME, q[0], y + r - .10, q[1], q[2], y + r - .03, q[3])
            box(SLAB, x - ww / 2 - .10, y - .10, z - .09, x + ww / 2 + .10, y + r - .05, z)
            if not near and random.random() < .22 or near and (i + k) % 3 == 0 and not h:   # balkon
                zz = z - sill + .02; box(SLAB, x - 1.35, y - 1.0, zz - .15, x + 1.35, y, zz)
                box(IRON, x - 1.35, y - 1.0, zz + .95, x + 1.35, y - .95, zz + 1.0)
                for b in range(19 if near else 10): xb = x - 1.33 + b * 2.66 / (18 if near else 9); box(IRON, xb - .012, y - .99, zz, xb + .012, y - .966, zz + .95)
    box(SLAB, x0 - .2, y - .2, ztop - .02, x0 + w + .2, y + d + .2, ztop + .12)
    if random.random() < .7 or hero: roof(x0, y, x0 + w, y + d, ztop + .12, 2.1)
    else:
        box(wm, cx - 1, y + d * .4, ztop, cx + 1.2, y + d * .7, ztop + 1.7)
        if random.random() < .7: box(IRON, cx + 2, y + 2, ztop, cx + 2.04, y + 2.04, ztop + 2.4); box(IRON, cx + 1.4, y + 2, ztop + 2.0, cx + 2.6, y + 2.03, ztop + 2.04)

# ana bina: pencere tam WIN merkezinde (3 pencere eni, 5 kat; ışık 4. katta)
FH = 3.1; z0 = WIN.z - WHH / 2 - 1.0 - 3 * FH
building(0, 0, 9, 9, z0, 5, WALLS[0], near=True, hero=True)
hill = lambda x, y: 0 if y < 20 else (y - 20) * .16 + 3.5 * math.sin(x * .02 + 1) * min(1, (y - 20) / 60)
for (x, w, fl, y) in ((-12.2, 9.5, 4, 1.5), (12.4, 10, 5, 3), (-23, 10, 5, 0), (24, 10, 4, 1)): building(x, y, w, 9, z0 + hill(x, y), fl, random.choice(WALLS[1:]), near=False)
for yy, zt in ((-26, 5.2), (-40, 6.6)):   # ön plan çatıları (kamera altında)
    x = -26 + (yy == -40) * 4
    while x < 26:
        w_ = random.uniform(8, 12); building(x + w_ / 2, yy + random.uniform(-1.5, 1.5), w_, 9, zt - 3 * 3.1 + random.uniform(-1.2, .6), 3, random.choice(WALLS)); x += w_ + random.choice([.4, 1.5, 3])
y = 24
while y < 330:
    x = -y * .55 - 30
    while x < y * .55 + 30:
        w = random.uniform(8, 14); building(x + w / 2, y + random.uniform(-3, 3), w, 9, hill(x, y) - 1.5, random.randint(3, 6), random.choice(WALLS)); x += w + random.choice([.0, .5, 3, 5])
    y += 17 + y * .035
byname = {m.name: m for m in bpy.data.materials}
for k, (v, f) in geo.items():
    me = bpy.data.meshes.new(k); me.from_pydata(v, [], f); me.materials.append(byname[k]); s.collection.objects.link(bpy.data.objects.new(k, me))
bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 200, z0 - 1.2)); bpy.context.object.data.materials.append(GROUND)

# ışıklı pencere: oda + iki kanat ince perde
wm = mat('room', (.80, .62, .42), fog=False); r = .32
bx = (-WW / 2 - .8, r, WIN.z - WHH / 2 - .8, WW / 2 + .8, 3.6, WIN.z + WHH / 2 + .5)
hero = bpy.data.objects.get(WALLS[0].name)   # ana duvarın arkasını boşalt: odayı kutu yerine perde hemen arkasında aydınlat
cur = bpy.data.materials.new('cur'); cur.use_nodes = True; nt = cur.node_tree; nt.nodes.clear()
o_ = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); tl = nt.nodes.new('ShaderNodeBsdfDiffuse'); ad = nt.nodes.new('ShaderNodeAddShader')
tl.inputs[0].default_value = (.10, .08, .06, 1)
lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; rp = nt.nodes.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].color = (1.0, .70, .38, 1); rp.color_ramp.elements[1].color = (.50, .22, .07, 1); rp.color_ramp.elements[1].position = .75
nt.links.new(lw.outputs['Facing'], rp.inputs[0]); nt.links.new(rp.outputs[0], em.inputs[0])
# lamba perdenin arkasında: merkezden kenara sönen parlaklık + ince dokuma
g = nt.nodes.new('ShaderNodeNewGeometry'); vd = nt.nodes.new('ShaderNodeVectorMath'); vd.operation = 'DISTANCE'; vd.inputs[1].default_value = (.12, .28, WIN.z + .1)
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 1.35; mr.inputs[3].default_value = 1.25; mr.inputs[4].default_value = .38
nt.links.new(g.outputs['Position'], vd.inputs[0]); nt.links.new(vd.outputs['Value'], mr.inputs[0]); nt.links.new(mr.outputs[0], em.inputs[1])
nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(tl.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o_.inputs[0])
NUC, NVC = 260, 40
def curtain(ph):
    v = []
    for j in range(NVC + 1):
        q = j / NVC   # 0 üst, 1 alt
        for i in range(NUC + 1):
            u = i / NUC; x = (u - .5) * WW
            a = x * 34 + .5 * math.sin(x * 9 + 1) + .55 * q * math.sin(ph + x * 3)
            v.append((x, r - .050 + (.022 + .004 * q) * math.sin(a) + .006 * math.sin(a * .47 + 2) + .006 * q * math.sin(ph + x * 2), WIN.z + WHH / 2 - q * WHH))
    return v
fs = [(j * (NUC + 1) + i, (j + 1) * (NUC + 1) + i, (j + 1) * (NUC + 1) + i + 1, j * (NUC + 1) + i + 1) for j in range(NVC) for i in range(NUC)]
me = bpy.data.meshes.new('curt'); me.from_pydata(curtain(0), [], fs); me.materials.append(cur); me.shade_smooth(); co = bpy.data.objects.new('curt', me); s.collection.objects.link(co)
# pervazda saksı
bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=.085, radius2=.115, depth=.17, location=(.50, -.0, WIN.z - WHH / 2 + .085)); bpy.context.object.data.materials.append(mat('pot', (.42, .16, .08), noise=.3, scale=12, fog=False)); bpy.context.object.data.shade_smooth()
lf = mat('leaf', (.05, .14, .04), rough=.5, fog=False); v = []; f = []
for i in range(46):
    a = random.uniform(0, 6.28); L = random.uniform(.10, .26); el = random.uniform(.5, 1.45); w_ = .022; b0 = Vector((.50, 0, WIN.z - WHH / 2 + .16)); dr = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el) * .7, math.sin(el)))
    sd = dr.cross(Vector((0, 0, 1))).normalized() * w_; n = len(v); mid = b0 + dr * L * .55; tip = b0 + dr * L + Vector((0, 0, -.05 * L / .2))
    v += [b0, mid + sd, tip, mid - sd]; f.append((n, n + 1, n + 2, n + 3))
me2 = bpy.data.meshes.new('leaf'); me2.from_pydata(v, [], f); me2.materials.append(lf); s.collection.objects.link(bpy.data.objects.new('leaf', me2))

# pencereden taşan ışık
l = bpy.data.lights.new('gl', 'AREA'); l.shape = 'RECTANGLE'; l.size = WW; l.size_y = WHH; l.color = (1, .60, .28); l.energy = 26; ob = bpy.data.objects.new('gl', l); ob.location = (0, r - .12, WIN.z); ob.rotation_euler = Vector((0, -1, -.1)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(ob); ob.visible_camera = False
# ay
m = bpy.data.lights.new('m', 'SUN'); m.color = (.50, .66, 1); m.energy = .85; m.angle = .012; mo = bpy.data.objects.new('m', m); mo.rotation_euler = Vector((.75, .62, -.62)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(mo)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], rp.inputs[0])
e = rp.color_ramp.elements; e[0].position = 0; e[0].color = (.045, .075, .15, 1); e[1].position = .45; e[1].color = (.006, .011, .032, 1); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0

cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.location = CAM; cam.data.sensor_fit = 'VERTICAL'; cam.data.clip_end = 2000
F0, F1, NZ = math.radians(44), None, 8
D = (WIN - CAM).length; F1 = 2 * math.atan(.74 / D)       # son kare: perde kareyi doldurur (yükseklik 1,48 m, en 0,83 m)
tan0, tan1 = math.tan(F0 / 2), math.tan(F1 / 2)
def shot(name, k, ph=0):
    if only and name not in only: return
    u = k / (NZ - 1); th = math.exp(math.log(tan0) + (math.log(tan1) - math.log(tan0)) * u)
    cam.data.angle = 2 * math.atan(th)
    # pencere geniş planda kadrajın altında; optik eksen hep pencerede (iç içe zum tam örtüşsün), kaydırma shift ile
    cam.rotation_euler = (WIN - CAM).to_track_quat('-Z', 'Y').to_euler(); cam.data.shift_y = SHY * tan0 / th * 0 + 0
    for vv, p in zip(me.vertices, curtain(ph)): vv.co = p
    me.update(); s.render.filepath = f'{O}/{name}.jpg'; bpy.ops.render.render(write_still=True)
SHY = 0
print('ratio', tan0 / tan1)
if only and only[0].startswith('perde'):   # v7: esintide dalgalanan perde döngüsü (28 kare), saksısız
    for n_ in ('leaf',): bpy.data.objects[n_].hide_render = True
    for ob in bpy.data.objects:
        if ob.name.startswith('Cone'): ob.hide_render = True
    def curtain(ph):
        v = []
        for j in range(NVC + 1):
            q = j / NVC
            for i in range(NUC + 1):
                u = i / NUC; x = (u - .5) * WW; g_ = .35 + .65 * q
                a = x * 34 + .5 * math.sin(x * 9 + 1) + 1.15 * g_ * math.sin(ph - x * 5 - q * 1.6) + .35 * math.sin(2 * ph + x * 7)
                v.append((x, r - .055 + (.022 + .009 * g_ * math.sin(ph - x * 4 - q * 2)) * math.sin(a) + .006 * math.sin(a * .47 + 2) + .018 * g_ * math.sin(ph - x * 3.4 - q * 2.2), WIN.z + WHH / 2 - q * WHH))
        return v
    F = [int(q) for q in only[1:]] or range(28); only = []
    for n in F: shot(f'pr/p_{n:02d}', NZ - 1, n * 2 * math.pi / 28)
    sys.exit()
for k in range(NZ): shot(f'z{k}', k)
for n in range(4): shot(f'c{n}', NZ - 1, n * math.pi / 2)
