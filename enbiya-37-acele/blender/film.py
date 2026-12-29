"""Hareketli parçalar: python film.py aski|aski2|kapi|gunes|yaklas KLASOR [adım]   (PCT, SPP). Var olan kare atlanır."""
import sys, os
mod, kl = sys.argv[1], sys.argv[2]; adim = int(sys.argv[3]) if len(sys.argv) > 3 else 1
os.environ['KAPI'] = {'aski': '1', 'aski2': '1', 'kapi': '1', 'gunes': '0', 'yaklas': '0'}[mod]; os.environ['LAMBA'] = '.42' if mod == 'kapi' else '0'
sys.argv = ['sahne.py', {'aski': 'pzt', 'aski2': 'sal', 'kapi': 'car', 'gunes': 'per', 'yaklas': 'per'}[mod], '']
from sahne import *
from mathutils import Matrix
os.makedirs(kl, exist_ok=True); sc.render.use_persistent_data = True
def bolge(x0, y0, x1, y1): sc.render.use_border = True; sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x = x0 / 1080, x1 / 1080; sc.render.border_min_y, sc.render.border_max_y = 1 - y1 / 1920, 1 - y0 / 1920
def kare(i):
    y = f'{kl}/{i:03d}.png'
    if os.path.exists(y): return
    ciz(y); print('kare', mod, i, flush=True)
def yumusak(t): t = min(1, max(0, t)); return t * t * t * (t * (6 * t - 15) + 10)
if mod in ('aski', 'aski2'):   # askı salınıp durur; son kare durağan kareyle aynı
    o = s0 = c.askilar[0 if mod == 'aski' else 1]; v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); n = len(v) // 16; u = np.repeat(np.linspace(0, 1, n), 16); w = np.sin(np.pi * u) ** 1.2; q = -1 if mod == 'aski' else 1
    if mod == 'aski': bolge(430, 1130, 680, 1560); N, G = 66, .040
    else: bolge(760, 1080, 1050, 1500); N, G = 54, .022
    for i in range(0, N, adim):
        t = i / 30; a = G * math.exp(-1.9 * t) * math.cos(2 * math.pi * 1.25 * t) * (1 - yumusak((i - N + 14) / 13)); d = v.copy(); d[:, 0] += q * a * w; d[:, 1] -= .5 * a * w; d[:, 2] += .35 * a * w * np.sin(2 * np.pi * u); o.data.vertices.foreach_set('co', d.ravel()); o.data.update(); kare(i)
elif mod == 'kapi':   # kapı dışarıdan içeri kapanır (çantaya değmesin); 0 açık, 27 kapalı
    for i in range(0, 28, adim): t = i / 27; kok.rotation_euler = (0, 0, math.radians(92) * (1 - t ** 1.9 * (1.9 - .9 * t))); kare(i)
elif mod == 'gunes':   # güneş ve pencere açıklığı hedef nokta çevresinde döner: gün geri sarılır
    m = bpy.data.objects.new('m', None); C.objects.link(m); m.location = (.31, -.1, .26); bpy.context.view_layer.update()
    for o in C.objects:
        if (o.type == 'LIGHT' and o.data.type == 'SUN') or o.name.startswith('perde'): o.parent = m; o.matrix_parent_inverse = m.matrix_world.inverted()
    for i in range(0, 20, adim): m.rotation_euler = (0, 0, math.radians(-30 + 105 * i / 19)); kare(i)
elif mod == 'yaklas':   # genel plandan tüye: 0 genel plan, 51 yakın plan
    p = c.kok.matrix_world @ c.tuyler[0].data.vertices[len(c.tuyler[0].data.vertices) // 3].co; A = Vector((0, -2.65, .92)); B = Vector((p.x - .02, p.y - .62, p.z + .10)); qa = k.rotation_euler.to_quaternion(); qb = (p - B).to_track_quat('-Z', 'Y'); k.rotation_mode = 'QUATERNION'
    for i in range(0, 52, adim): e = yumusak(i / 51); k.location = A.lerp(B, e); k.rotation_quaternion = qa.slerp(qb, e); k.data.shift_y = -.216 + (.216 - .06) * e; k.data.dof.focus_distance = 2.40 + ((p - B).length - 2.40) * e; k.data.dof.aperture_fstop = 1.9 + 2.1 * e; kare(i)
