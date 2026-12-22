"""O gece (geniş, yandan açı): avlu duvarı, kum zemin, damlar, palmiyeler; yavaş kaydırma. Gölgeler Remotion'da duvar düzlemine oturur (gece.json).
bl/bin/python gece.py TEX OUT [kare...|track]"""
import bpy, sys, math, os, random, json
from mathutils import Vector, noise
from bpy_extras.object_utils import world_to_camera_view
T, O = map(os.path.abspath, sys.argv[1:3]); args = sys.argv[3:]
random.seed(4); NF = 134
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = int(os.environ.get('SPP', 14)); c.use_denoising = True
c.max_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y = 1080, 1920; s.render.resolution_percentage = int(os.environ.get('PCT', 75))
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
def link(n, d): o = bpy.data.objects.new(n, d); s.collection.objects.link(o); return o
def mat(name, colr, rough=.92, scale=2., amt=.35, bump=.3, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .2
    g = nt.nodes.new('ShaderNodeNewGeometry')
    if img:
        i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{T}/{img}'); 
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .45; n.inputs['Detail'].default_value = 6; nt.links.new(g.outputs['Position'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = (.44, .40, .36, 1); r.color_ramp.elements[1].color = (.74, .70, .64, 1)
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(i.outputs[0], mx.inputs[6]); nt.links.new(r.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    else:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; nt.links.new(g.outputs['Position'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
        r.color_ramp.elements[0].color = (*[v * (1 - amt) for v in colr], 1); r.color_ramp.elements[1].color = (*[v * (1 + amt * .5) for v in colr], 1)
        nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
        n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 26; n2.inputs['Detail'].default_value = 7; nt.links.new(g.outputs['Position'], n2.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05; nt.links.new(n2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
# duvar: 24 x 4,7 m, taş dokusuyla kabartmalı
WX0, WX1, WH = -12.0, 14.0, 4.7
bpy.ops.mesh.primitive_grid_add(x_subdivisions=1900, y_subdivisions=360, size=1); w = bpy.context.object; w.scale = (WX1 - WX0, WH, 1); w.location = ((WX0 + WX1) / 2, 0, WH / 2 - .05); w.rotation_euler = (math.pi / 2, 0, 0)
tx = bpy.data.textures.new('h', 'IMAGE'); tx.image = bpy.data.images.load(f'{T}/wide_h.png'); tx.image.colorspace_settings.name = 'Non-Color'
d = w.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.texture_coords = 'UV'; d.strength = .15; d.mid_level = .5
w.data.materials.append(mat('wall', (1, 1, 1), img='wide_c.png')); w.data.shade_smooth()
mud = mat('mud', (.34, .27, .19), scale=1.2); mud2 = mat('mud2', (.27, .21, .15), scale=1.6); dark = mat('dark', (.012, .012, .016)); sand = mat('sand', (.34, .27, .19), scale=.8, amt=.45, bump=.22); clay = mat('clay', (.36, .20, .12), scale=5, amt=.4); wood = mat('wood', (.12, .08, .05), scale=9)
def box(m, x0, y0, z0, x1, y1, z1, bev=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(scale=True)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    o.data.materials.append(m); return o
# duvar üstü taşları
x = WX0
while x < WX1: L = random.uniform(.5, .95); box(mud, x, -.16 + random.uniform(-.03, .03), WH - .09, x + L - .02, .5, WH + .12 + random.uniform(-.03, .05), .05); x += L
box(mud, WX0, .1, 0, WX1, .6, WH - .02, 0)
# arkadaki damlar
for (x0, y0, W_, D_, h) in ((-3, 5, 5, 5, 6.6), (3.2, 8, 5.5, 5, 8.0), (9.6, 6, 5, 5, 6.9), (15.5, 10, 7, 5, 8.8), (24, 14, 8, 6, 9.6), (-9, 8, 5, 5, 7.4), (1, 17, 8, 5, 10.0), (12, 20, 8, 5, 11.0), (34, 22, 10, 6, 11.5)):
    m = random.choice([mud, mud2]); box(m, x0, y0, 0, x0 + W_, y0 + D_, h, .10)
    for a, b, c_, d_ in ((x0, y0, x0 + W_, y0 + .3), (x0, y0, x0 + .3, y0 + D_)): box(m, a, b, h - .05, c_, d_, h + .5, .06)   # dam korkuluğu
    n = int(W_ // 2)
    for k in range(n): xx = x0 + (k + .5) * W_ / n; box(dark, xx - .22, y0 - .01, h - 1.7, xx + .22, y0 + .1, h - 1.0, 0)
    for k in range(0): bpy.ops.mesh.primitive_cylinder_add(radius=.06, depth=.5, location=(x0 + .4 + k * .7, y0 - .1, h - .35), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(wood)
# palmiyeler
lf = mat('leaf', (.05, .08, .045), scale=8)
def palm(x, y, h, sc=1.):
    px, pz = 0, 0; seg = 14
    for k in range(seg): xx = x + .5 * (k / seg) ** 2 * sc; bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.15 * sc, radius2=.19 * sc, depth=h / seg * 1.05, location=(xx, y, h * (k + .5) / seg)); bpy.context.object.data.materials.append(wood)
    v = []; f = []; top = Vector((x + .5 * sc, y, h))
    for i in range(26):
        a = i * 2.399; el = .95 - 1.25 * (i / 26); L = 2.5 * sc * random.uniform(.85, 1.1); d = Vector((math.cos(a), math.sin(a), 0)); prev = None
        pts = []
        for q in range(17): u = q / 16; pts.append(top + d * L * u * math.cos(el) * (1 - .12 * u) + Vector((0, 0, L * (math.sin(el) * u - .85 * u * u))))
        sd = Vector((-d.y, d.x, 0))
        for q in range(1, 17):
            u = q / 16; ll = .62 * sc * math.sin(math.pi * min(1, u * .8 + .2)) ** .7 + .05
            for sg in (-1, 1):
                p = pts[q]; tdir = (pts[q] - pts[q - 1]).normalized(); e = p + sd * sg * ll * .75 + tdir * ll * .55 + Vector((0, 0, -ll * .42)); n = len(v); wd = tdir * .035 * sc
                v += [p - wd, p + wd, e]; f.append((n, n + 1, n + 2))
    me = bpy.data.meshes.new('pl'); me.from_pydata(v, [], f); me.materials.append(lf); link('pl', me)
palm(8.2, 3.2, 8.6, 1.15); palm(5.6, 13, 12.5, 1.5); palm(18, 5, 9.6, 1.3)
# kum zemin + taşlar + küpler
bpy.ops.mesh.primitive_grid_add(x_subdivisions=260, y_subdivisions=120, size=1); g = bpy.context.object; g.scale = (60, 26, 1); g.location = (6, -11.5, 0); bpy.ops.object.transform_apply(scale=True, location=True)
for v in g.data.vertices:
    p = v.co; v.co.z = .13 * noise.noise(Vector((p.x * .7, p.y * .7, 1))) + .05 * noise.noise(Vector((p.x * 2.4, p.y * 2.4, 5))) + .22 * math.exp(-abs(p.y) / .5) * (.5 + .5 * noise.noise(Vector((p.x * .9, 0, 2))))
g.data.materials.append(sand); g.data.shade_smooth()
for k in range(150):
    x = random.uniform(-6, 14); y = -abs(random.gauss(0, 1.8)) - .15; r = random.uniform(.02, .10) * (1.6 if y > -.6 else 1)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, .05)); o = bpy.context.object; o.scale = (1.3, random.uniform(.8, 1.1), .7); o.rotation_euler = (0, 0, random.uniform(0, 6))
    for vv in o.data.vertices: vv.co *= 1 + .25 * noise.noise(vv.co * 9 / (r * 20) + Vector((k, 0, 0)))
    o.data.materials.append(mud2); o.data.shade_smooth()
def jar(x, y, h, m=clay):
    pr = [(0, .0), (.17, .0), (.25, .10), (.36, .35), (.38, .55), (.30, .78), (.17, .90), (.15, .96), (.20, 1.0), (.165, 1.0), (.12, .93), (0, .85)]; n = 40; v = []; f = []
    for (r, z) in pr: v += [(x + r * h * math.cos(a * 2 * math.pi / n), y + r * h * math.sin(a * 2 * math.pi / n), .04 + z * h) for a in range(n)]
    f = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(len(pr) - 1) for a in range(n)]
    me = bpy.data.meshes.new('jar'); me.from_pydata(v, [], f); me.materials.append(m); me.shade_smooth(); o = link('jar', me); b = o.modifiers.new('s', 'SUBSURF'); b.levels = b.render_levels = 1
jar(-1.55, -.75, 1.15); jar(-.75, -1.05, .75, mud2); jar(6.9, -.7, 1.05)
# ay + gökyüzü
m = bpy.data.lights.new('m', 'SUN'); m.color = (.24, .43, 1); m.energy = 4.6; m.angle = .014; mo = link('m', m); mo.rotation_euler = Vector((1, .40, -.50)).to_track_quat('-Z', 'Y').to_euler()
wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; nt = wd.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], rp.inputs[0])
e = rp.color_ramp.elements; e[0].position = .02; e[0].color = (.045, .085, .20, 1); e[1].position = .5; e[1].color = (.005, .011, .038, 1)
vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 95; nt.links.new(tc.outputs['Generated'], vo.inputs['Vector'])
st = nt.nodes.new('ShaderNodeMapRange'); st.inputs[1].default_value = .02; st.inputs[2].default_value = .075; st.inputs[3].default_value = 1; st.inputs[4].default_value = 0; nt.links.new(vo.outputs['Distance'], st.inputs[0])
sc_ = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vo.outputs['Color'], sc_.inputs[0]); pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 5; nt.links.new(sc_.outputs[0], pw.inputs[0])
ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; nt.links.new(st.outputs[0], ml.inputs[0]); nt.links.new(pw.outputs[0], ml.inputs[1])
ad = nt.nodes.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.inputs[7].default_value = (.8, .9, 1, 1); nt.links.new(ml.outputs[0], ad.inputs[0]); nt.links.new(rp.outputs[0], ad.inputs[6]); nt.links.new(ad.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .8
# kamera kaydırması
cam = link('c', bpy.data.cameras.new('c')); s.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(43); cam.data.clip_end = 500
A, B = (Vector((-8.6, -6.4, 1.75)), Vector((2.6, 0, 2.55))), (Vector((-5.4, -9.0, 2.0)), Vector((2.35, 0, 2.65)))
def setcam(f):
    u = min(1, max(0, f / NF)); q = 1 - (1 - u) ** 2.2   # yavaşlayarak durur
    p = A[0].lerp(B[0], q); t = A[1].lerp(B[1], q); cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler(); bpy.context.view_layer.update()
# gölge düzlemi: duvarda x -2.2..7.4, z 0..4.7 (SVG 2042x1000)
SX0, SX1 = -2.4, 7.2
def corners():
    r = []
    for x, z in ((SX0, WH - .05), (SX1, WH - .05), (SX1, .1), (SX0, .1)): v = world_to_camera_view(s, cam, Vector((x, -.02, z))); r.append([round(v.x * 1080, 2), round((1 - v.y) * 1920, 2)])
    return r
if args == ['track'] or not args:
    tr = []
    for f in range(NF + 1): setcam(f); tr.append(corners())
    json.dump(tr, open(f'{O}/gece.json', 'w'))
    if args: sys.exit()
for f in [int(a) for a in args] if args else range(NF + 1):
    p = f'{O}/g_{f:04d}.jpg'
    if os.path.exists(p) and not os.environ.get('FORCE'): continue
    setcam(f); s.render.filepath = p; bpy.ops.render.render(write_still=True)
