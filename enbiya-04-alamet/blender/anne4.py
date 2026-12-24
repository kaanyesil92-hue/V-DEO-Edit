"""Anne sahnesi katmanları: python anne4.py EKRAN.png CIKTI_DIZINI → arka.png (pencere), on.png (masa+telefon), ekran.json (ekranın köşeleri, piksel)"""
import sys, os, json; ORT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ORT)
_s = open(ORT + '/anne.py').read(); D = sys.argv[-1]; os.makedirs(D, exist_ok=True); exec(_s[_s.index('from ortak'):_s.index('ciz(OUT)')])
from bpy_extras.object_utils import world_to_camera_view as wcv
bpy.context.view_layer.update(); k = [R @ Vector((x * w2 / 2, -D_ / 2 - .003, z_)) for x, z_ in ((-1, h2 + .025), (1, h2 + .025), (1, .025), (-1, .025))]; P = [wcv(sc, sc.camera, p) for p in k]; json.dump([[round(p.x * 1080, 2), round((1 - p.y) * 1920, 2)] for p in P], open(f'{D}/ekran.json', 'w'))
L = [o for o in C.objects if o.type == 'MESH']; on = lambda o: min((o.matrix_world @ Vector(c)).y for c in o.bound_box) < 1.7
A = [o for o in L if not on(o)]; B = [o for o in L if on(o)]; print(len(A), len(B)); sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; r = sc.render
for ad, gor in (('arka', A), ('on', B)):
    for o in L: o.visible_camera = o in gor
    if ad == 'arka': r.resolution_x, r.resolution_y = 1300, 2200; sc.camera.data.sensor_width = 36 * 1300 / 1080; _sh = sc.camera.data.shift_y; sc.camera.data.shift_y = _sh * 1080 / 1300
    else: r.resolution_x, r.resolution_y = 1080, 1920; sc.camera.data.sensor_width = 36; sc.camera.data.shift_y = _sh
    ciz(f'{D}/{ad}.png'); print('KARE', ad, flush=True)
