"""Silinen mesaj: karanlık odada, buruşuk battaniyenin üstünde ekranı yanan telefon. bl/bin/python oda.py TEX OUT"""
import bpy, sys, math, os, json
from mathutils import Vector, noise
from bpy_extras.object_utils import world_to_camera_view
T, O = map(os.path.abspath, sys.argv[1:3])
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = int(os.environ.get('SPP', 32)); c.use_denoising = True; c.max_bounces = 4
s.render.resolution_x, s.render.resolution_y = 1296, 2304; s.render.resolution_percentage = int(os.environ.get('PCT', 100))
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95
def link(n, d): o = bpy.data.objects.new(n, d); s.collection.objects.link(o); return o
def mat(name, colr, rough=.8, spec=.3, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*colr, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m
# kumaş: kumas.py benzetiminden
import numpy as np
NX, NY = 150, 210; a_ = np.load(f'{T}/kumas.npy'); dd = np.maximum(np.abs(a_[:, 0]) / .55, np.abs(a_[:, 1] + .15) / .95).clip(1, 1.6); a_[:, 2] = .05 + (a_[:, 2] - .05) * (1 + 1.6 * (dd - 1) / .6); v = [tuple(q) for q in a_.tolist()]
f = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]
me = bpy.data.meshes.new('b'); me.from_pydata(v, [], f); me.shade_smooth()
m = mat('kumas', (.16, .19, .28), .95, .1); nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value = .5; b.inputs['Sheen Roughness'].default_value = .5
g = nt.nodes.new('ShaderNodeNewGeometry'); hs = []
for d in ('X', 'Y'):
    w = nt.nodes.new('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = 55; w.inputs['Distortion'].default_value = .8; w.inputs['Detail'].default_value = 1; nt.links.new(g.outputs['Position'], w.inputs['Vector']); hs.append(w)
a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; nt.links.new(hs[0].outputs[1], a.inputs[0]); nt.links.new(hs[1].outputs[1], a.inputs[1])
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .3; bp.inputs['Distance'].default_value = .012; nt.links.new(a.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
me.materials.append(m); o = link('b', me); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
# telefon (ekran .72 x 1.54)
E = link('phone', None); BW, BH, SW, SH = .78, 1.60, .72, 1.54
def rr(w, h, r, z0, z1, name, m, bev=0):
    P = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for n in range(13): a = math.radians(a0 + n * 90 / 12); P.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    n = len(P)
    if z1 is None: vv = [(x, y, z0) for x, y in P]; ff = [tuple(range(n))]
    else: vv = [(x, y, z0) for x, y in P] + [(x, y, z1) for x, y in P]; ff = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(vv, [], ff); me.materials.append(m); o = link(name, me); o.parent = E
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 4; q.limit_method = 'ANGLE'; me.shade_smooth()
    return o
rr(BW, BH, .11, -.035, .035, 'body', mat('body', (.02, .02, .024), .22, .7), .012); rr(SW, SH, .085, .0362, None, 'scr', mat('scr', (0, 0, 0), .2, .5, ((.62, .76, 1), 1.5)))
E.location = (0, -.15, .10); E.rotation_euler = (math.radians(1.5), 0, math.radians(-5))
# ekranın kumaşa vuran ışığı + pencereden ay şeridi
l = bpy.data.lights.new('sg', 'AREA'); l.shape = 'RECTANGLE'; l.size = .5; l.size_y = 1.2; l.color = (.55, .72, 1); l.energy = 3.4; l.spread = math.pi; o = link('sg', l); o.rotation_euler = (0, 0, 0); o.location = (0, -.15, .42); o.visible_glossy = False
l = bpy.data.lights.new('m', 'SUN'); l.color = (.30, .48, 1); l.energy = 2.3; l.angle = .02; o = link('m', l); o.rotation_euler = Vector((.9, -.55, -.24)).to_track_quat('-Z', 'Y').to_euler()
l = bpy.data.lights.new('w', 'AREA'); l.size = .8; l.color = (1, .62, .34); l.energy = 9; o = link('w', l); o.location = (2.4, 3.0, .7); o.rotation_euler = (Vector((.8, 1.6, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.05, .08, .18, 1); bg.inputs[1].default_value = .15
cam = link('c', bpy.data.cameras.new('c')); s.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(32); tilt = math.radians(17); D = 3.55; tg = Vector((.03, .10, .1))
cam.location = tg + Vector((0, -math.sin(tilt) * D, math.cos(tilt) * D)); cam.rotation_euler = (tilt, 0, 0); bpy.context.view_layer.update()
r = []
for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1)): q = world_to_camera_view(s, cam, E.matrix_world @ Vector((x * SW / 2, y * SH / 2, .037))); r.append([round(q.x * 1080, 2), round((1 - q.y) * 1920, 2)])
json.dump(r, open(f'{O}/oda.json', 'w')); print('QUAD', r)
s.render.filepath = f'{O}/oda.jpg'; bpy.ops.render.render(write_still=True)
