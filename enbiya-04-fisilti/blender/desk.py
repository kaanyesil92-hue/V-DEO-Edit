"""Masa planı (4–16. sn): telefon ekranından geri çekiliş → telefon kayar → kitap sayfaları geriye döner → eski sayfa.
bl/bin/python desk.py TEX OUT [kare...]  (kare: 0..STILL; STILL kare 'old' sabit planı)"""
import bpy, sys, math, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
T, O = map(os.path.abspath, sys.argv[1:3]); args = sys.argv[3:]
FPS = 30
# sahne içi saniyeler (0 = video 4,0 sn)
PULL = (0.0, 2.6); SLIDE = (3.9, 4.75); FLIP0 = 6.35; NS = 7; FD = .62; STEP = .245
END = FLIP0 + (NS - 1) * STEP + FD + .1   # son sayfa oturur
if args and args[0] == 'info': print('END', END, 'frames', math.ceil(END * FPS)); sys.exit()
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
c.samples = int(os.environ.get('SPP', 20)); c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 1
c.caustics_reflective = c.caustics_refractive = False
s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y = 1080, 1920; s.render.resolution_percentage = int(os.environ.get('PCT', 75))
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
s.render.fps = FPS; s.render.use_motion_blur = True; s.render.motion_blur_shutter = .5
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))
PW, PH = 1.5, 2.1; CX = PW / 2 + .02   # sağ sayfa merkezi


def mat(name, img=None, colr=(.8, .8, .8, 1), rough=.8, emit=0, spec=.3, back=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = colr; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    out = None
    if img:
        i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{T}/{img}'); out = i.outputs[0]
        if back:   # arka yüz ayrı doku, yatay ayna
            uv = nt.nodes.new('ShaderNodeUVMap'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (1, 0, 0); mp.inputs['Scale'].default_value = (-1, 1, 1)
            j = nt.nodes.new('ShaderNodeTexImage'); j.image = bpy.data.images.load(f'{T}/{back}', check_existing=True)
            nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], j.inputs[0])
            g = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
            nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(out, mx.inputs[6]); nt.links.new(j.outputs[0], mx.inputs[7]); out = mx.outputs[2]
        if emit:
            nt.links.new(out, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit; b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        else: nt.links.new(out, b.inputs['Base Color'])
    return m


def link(name, me): o = bpy.data.objects.new(name, me); s.collection.objects.link(o); return o


def grid(name, f, nu, nv, m):
    """f(u,v)->(x,y,z); uv = (u,v)"""
    vs = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    fs = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); uvl = me.uv_layers.new(name='UVMap')
    for l in me.loops: i = l.vertex_index; uvl.data[l.index].uv = ((i % (nu + 1)) / nu, (i // (nu + 1)) / nv)
    me.materials.append(m); me.shade_smooth(); return link(name, me)


TH = .16   # kitap kalınlığı (yarı)
gut = lambda d: TH * (1 - .8 * math.exp(-abs(d) / .10)) - .015 * abs(d)   # sırta doğru iniş
grid('desk', lambda u, v: ((u - .5) * 9 + CX, (v - .5) * 10, 0), 1, 1, mat('desk', 'desk.jpg', rough=.38, spec=.45))
cover = mat('cover', colr=(.035, .06, .05, 1), rough=.5)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .02)); o = bpy.context.object; o.scale = (2 * PW + .16, PH + .14, .036); o.data.materials.append(cover)
edge = mat('edge', colr=(.80, .72, .56, 1))
for sg in (-1, 1):   # sayfa blokları
    for k in range(9):
        z = .04 + k * (TH - .05) / 9
        grid('blk', lambda u, v, sg=sg, z=z, k=k: (sg * (u * (PW - .012 * (k % 3)) + .003), (v - .5) * (PH - .008 * (k % 2)), min(z, gut(u * PW) - .004)), 24, 1, edge)
Y = lambda v: (v - .5) * PH
grid('R', lambda u, v: (u * PW, Y(v), gut(u * PW)), 40, 1, mat('p0', 'a0.jpg'))
grid('L', lambda u, v: (-(1 - u) * PW, Y(v), gut((1 - u) * PW)), 40, 1, mat('lv', 'oldv.jpg'))

NU = 40
def sheet_pts(q, k):
    """q: 0 solda yatık, 1 sağda yatık"""
    lift = .0016 * (NS - k) * (1 - q) + .0016 * (k + 1) * q
    x = z = 0; pts = []; ds = PW / NU
    for i in range(NU + 1):
        u = i / NU
        a = ease(q * 1.32 - .32 * (1 - u) ** 1.3)            # serbest kenar önde
        ph = math.pi * (1 - a)
        if i: x += math.cos(ph) * ds; z += math.sin(ph) * ds
        f = abs(math.cos(ph)); pts.append((x, z + gut(abs(x)) * f + TH * .3 * (1 - f) + lift))
    return pts


sheets = []
for k in range(NS):
    # ön yüz (sağa yatınca görünen) = recto ; arka = verso
    recto = 'old.jpg' if k == NS - 1 else f'a{min(k + 1, 7)}.jpg'
    verso = f'a{min(k, 7)}.jpg'
    P0 = sheet_pts(0, k)
    o = grid(f'S{k}', lambda u, v, P=P0: (P[round(u * NU)][0], Y(v), P[round(u * NU)][1]), NU, 1, mat(f's{k}', recto, back=verso))
    # normal yönü: sağda yatıkken +z = ön yüz
    o.shape_key_add(name='b'); KN = 24
    for n in range(1, KN + 1):
        kb = o.shape_key_add(name=str(n)); P = sheet_pts(n / KN, k)
        for idx, kv in enumerate(kb.data): kv.co = (P[idx % (NU + 1)][0], Y(idx // (NU + 1)), P[idx % (NU + 1)][1])
    sk = o.data.shape_keys; sk.use_relative = False
    for kb in sk.key_blocks: kb.interpolation = 'KEY_LINEAR'
    fr = [kb.frame for kb in sk.key_blocks]; f0 = (FLIP0 + k * STEP) * FPS
    for n in range(13):
        q = n / 12; sk.eval_time = fr[0] + (fr[-1] - fr[0]) * ease(q); sk.keyframe_insert('eval_time', frame=f0 + q * FD * FPS)
    sheets.append(o)

# telefon
E = bpy.data.objects.new('phone', None); s.collection.objects.link(E); BW, BH = .78, 1.60; SW, SH = .72, 1.54
bpy.ops.mesh.primitive_cube_add(size=1); body = bpy.context.object; body.scale = (BW, BH, .07); bpy.ops.object.transform_apply(scale=True)
vb = body.modifiers.new('v', 'BEVEL'); vb.width = .1; vb.segments = 10; vb.limit_method = 'NONE'; vb.affect = 'EDGES'
# yalnız dikey kenarlar yuvarlak
me = body.data; at = me.attributes.new('bevel_weight_edge', 'FLOAT', 'EDGE')
for e in me.edges:
    a, b_ = (me.vertices[i].co for i in e.vertices); at.data[e.index].value = 1.0 if abs(a.z - b_.z) > .01 else 0.0
vb.limit_method = 'WEIGHT'; b2 = body.modifiers.new('v2', 'BEVEL'); b2.width = .012; b2.segments = 3; b2.limit_method = 'ANGLE'
body.data.materials.append(mat('body', colr=(.02, .02, .025, 1), rough=.25, spec=.6)); body.data.shade_smooth(); body.parent = E
def rr(w, h, r, z):
    v = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for n in range(9): a = math.radians(a0 + n * 90 / 8); v.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    me = bpy.data.meshes.new('scr'); me.from_pydata(v, [], [tuple(range(len(v)))]); uv = me.uv_layers.new(name='UVMap')
    for l in me.loops: p = v[l.vertex_index]; uv.data[l.index].uv = (p[0] / w + .5, p[1] / h + .5)
    return link('screen', me)
scr = rr(SW, SH, .085, .0365); scr.data.materials.append(mat('scr', 'screen.png', emit=2.2, rough=.15)); scr.parent = E
ZP = TH + .05
def key(o, path, t, val):
    setattr(o, path, val); o.keyframe_insert(path, frame=t * FPS)
N1 = 14
for n in range(N1 + 1):
    q = n / N1; e = ease(q); tt = SLIDE[0] + q * (SLIDE[1] - SLIDE[0])
    key(E, 'location', tt, (CX + 2.6 * e, -1.5 * e, ZP + .10 * math.sin(math.pi * min(1, q * 1.3)))); key(E, 'rotation_euler', tt, (0, .10 * math.sin(math.pi * q), -.55 * e))

# kamera
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(30); half = math.tan(math.radians(15))
VW = SW; VH = SW * 16 / 9   # videonun telefondaki yeri (tam ekran genişliği)
VY = .06
D0 = VH / 2 / half
def camkey(t, tgt, dist, tilt):
    y = tgt[1] - math.sin(tilt) * dist; key(cam, 'location', t, (tgt[0], y, tgt[2] + math.cos(tilt) * dist)); key(cam, 'rotation_euler', t, (tilt, 0, 0))
ztop = ZP + .0365
for n in range(41):
    q = n / 40; t = PULL[0] + q * (PULL[1] - PULL[0]); e = ease(ease(q) * .5 + q * .5)
    lg = math.exp(math.log(D0) + (math.log(D0 * 2.05) - math.log(D0)) * e)
    camkey(t, (CX, VY * (1 - e) + .20 * e, ztop), lg, math.radians(9) * e)
camkey(SLIDE[0], (CX, .20, ztop), D0 * 2.10, math.radians(9))
camkey(SLIDE[1] + .4, (CX, .19, TH), D0 * 1.86, math.radians(7))
camkey(FLIP0, (CX - .02, .19, TH), D0 * 1.80, math.radians(7))
camkey(FLIP0 + .9, (CX - .10, .19, TH), D0 * 2.02, math.radians(12))
camkey(END, (CX, .19, TH), D0 * 1.84, math.radians(6))
cam.data.dof.use_dof = False

# ışık: sıcak masa lambası (kadraj dışı) + çok zayıf mavi dolgu
def area(loc, tgt, size, colr, e):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.color = colr; l.energy = e; o = link('a', l); o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return l
lamp = area((-2.6, 2.6, 2.6), (CX, 0, 0), .5, (1, .70, .42), 95)
key(lamp, 'energy', 0, 95); key(lamp, 'energy', SLIDE[0], 95); key(lamp, 'energy', SLIDE[1] + .4, 190)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.12, .16, .30, 1); bg.inputs[1].default_value = .10
fill = area((CX + 2.4, -2.8, 3.4), (CX, -.3, 0), 2.6, (.62, .74, 1), 26)

NF = math.ceil(END * FPS)
def corners(pts):
    r = []
    for p in pts: v = world_to_camera_view(s, cam, Vector(p)); r.append([round(v.x * 1080, 2), round((1 - v.y) * 1920, 2)])
    return r
if not args or args[0] == 'track':
    tr = []
    for f in range(NF + 1):
        s.frame_set(f); M = E.matrix_world
        vid = [M @ Vector((x * VW / 2, y * VH / 2 + VY, .037)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
        pg = [(x, y, TH - .01) for x, y in ((0, PH / 2), (PW, PH / 2), (PW, -PH / 2), (0, -PH / 2))]
        tr.append({'v': corners(vid), 'p': corners(pg)})
    json.dump({'n': NF, 'f': tr}, open(f'{O}/track.json', 'w')); print('track', NF)
    if args: sys.exit()
frames = [int(a) for a in args] if args else range(NF + 1)
if len(args) == 2 and os.environ.get('RANGE'): frames = range(int(args[0]), int(args[1]))
for f in frames:
    p = f'{O}/d_{f:04d}.jpg'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    s.frame_set(f); s.render.filepath = p; bpy.ops.render.render(write_still=True)
