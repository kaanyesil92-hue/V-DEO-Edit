"""Battaniye: gerçek kumaş benzetimi (kenarlar içeri itilir, kıvrım oluşur). Çıktı: OUT/kumas.npy"""
import bpy, sys, math, numpy as np, time
from mathutils import Vector, noise
O = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.gravity = (0, 0, -9.8)
NX, NY, SX, SY = 150, 210, 5.4, 7.6
v = [((i / NX - .5) * SX, (j / NY - .5) * SY, .22 + .10 * noise.noise(Vector((i * .06, j * .05, 0))) + .03 * noise.noise(Vector((i * .2, j * .2, 5)))) for j in range(NY + 1) for i in range(NX + 1)]
f = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]
me = bpy.data.meshes.new('b'); me.from_pydata(v, [], f); o = bpy.data.objects.new('b', me); s.collection.objects.link(o)
g = o.vertex_groups.new(name='pin'); g.add([j * (NX + 1) + i for j in range(NY + 1) for i in range(NX + 1) if i in (0, NX) or j in (0, NY)], 1, 'REPLACE')
o.shape_key_add(name='a'); k = o.shape_key_add(name='b')
for n, p in enumerate(k.data): x, y, z = v[n]; p.co = (x * .80 + .18 * math.sin(y * 1.3), y * .84 + .15 * math.sin(x * 1.7), .02)
k.value = 0; k.keyframe_insert('value', frame=1); k.value = 1; k.keyframe_insert('value', frame=38)
c = o.modifiers.new('c', 'CLOTH'); q = c.settings; q.quality = 6; q.mass = .35; q.tension_stiffness = q.compression_stiffness = 18; q.shear_stiffness = 8; q.bending_stiffness = 1.6; q.air_damping = 3; q.vertex_group_mass = 'pin'; q.use_dynamic_mesh = False
c.collision_settings.use_self_collision = False; c.collision_settings.distance_min = .012; c.point_cache.frame_end = 62
def coll(o): o.modifiers.new('k', 'COLLISION'); o.collision.thickness_outer = .01; o.collision.cloth_friction = 12
bpy.ops.mesh.primitive_plane_add(size=14); coll(bpy.context.object)
bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; b.scale = (.80, 1.62, .06); b.rotation_euler = (0, 0, math.radians(-5)); coll(b)   # telefon bastırır
for fr, z in ((1, 1.2), (24, .30), (50, .10), (62, .10)): b.location = (0, -.15, z); b.keyframe_insert('location', frame=fr)
t = time.time()
for fr in range(1, 63): s.frame_set(fr)
e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; a = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', a); a = a.reshape(-1, 3)
np.save(f'{O}/kumas.npy', a); print('SIM', round(time.time() - t), 'z', a[:, 2].min(), a[:, 2].max())
