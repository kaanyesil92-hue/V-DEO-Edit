"""Taş duvar: aynı kamera, farklı ışıklar (ay, yalnız ortam, gün doğumu dizisi). bl/bin/python wall.py TEX OUT [ad...]"""
import bpy, sys, math, os
from mathutils import Vector
T, O = map(os.path.abspath, sys.argv[1:3]); only = sys.argv[3:]
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = int(os.environ.get('SPP', 32)); c.use_denoising = True; c.max_bounces = 3
s.render.resolution_x, s.render.resolution_y = 1512, 2688
s.render.resolution_percentage = int(os.environ.get('PCT', 100))
s.view_settings.view_transform = 'AgX'
s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 94
bpy.ops.mesh.primitive_grid_add(x_subdivisions=1000, y_subdivisions=1620, size=1); o = bpy.context.object
o.scale = (13, 21, 1)
tx = bpy.data.textures.new('h', 'IMAGE'); tx.image = bpy.data.images.load(f'{T}/wall_h.png'); tx.image.colorspace_settings.name = 'Non-Color'
d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.texture_coords = 'UV'; d.strength = .42; d.mid_level = .5
m = bpy.data.materials.new('w'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{T}/wall_c.png'); nt.links.new(i.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .92
o.data.materials.append(m); o.data.shade_smooth()
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 19.2; cam.location = (0, 0, 10)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
L = bpy.data.objects.new('L', bpy.data.lights.new('L', 'SUN')); s.collection.objects.link(L)
def shot(name, dirv, colr, e, ang, wc, we):
    if only and name not in only: return
    L.rotation_euler = Vector(dirv).to_track_quat('-Z', 'Y').to_euler(); L.data.color = colr; L.data.energy = e; L.data.angle = ang
    bg.inputs[0].default_value = (*wc, 1); bg.inputs[1].default_value = we
    s.render.filepath = f'{O}/{name}.jpg'; bpy.ops.render.render(write_still=True)
MO = (.40, .60, 1); NI = (.08, .13, .30)
shot('w_moon', (1, -.62, -.95), MO, 3.4, .02, NI, .55)
shot('w_amb', (1, -.62, -.95), MO, 0, .02, NI, .55)
# gün doğumu: güneş sağdan alçaktan yükselir, ısınıp aydınlanır
K = 6
for k in range(K):
    u = k / (K - 1)
    el = .10 + .85 * u
    shot(f'w_sun{k}', (-1, -.12 - .5 * u, -el), (1, .52 + .34 * u, .26 + .46 * u), .35 + 4.0 * u, .03, (.16 + .5 * u, .20 + .46 * u, .32 + .30 * u), .55 + .55 * u)
