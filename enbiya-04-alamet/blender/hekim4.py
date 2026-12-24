"""Hekim katmanları: VUR=.. python hekim4.py CIKTI_DIZINI ad  → ad 'arka' ise önlük, değilse kazak+alet"""
import sys, os; ORT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ORT)
_s = open(ORT + '/hekim.py').read(); D, AD = sys.argv[-2:]; os.makedirs(D, exist_ok=True); exec(_s[_s.index('from ortak'):_s.index('ciz(OUT')])
for o in C.objects:
    if o.type == 'MESH': o.visible_camera = (o.name.split('.')[0] in ('onluk', 'gomlek', 'yaka', 'duvar')) == (AD == 'arka')
r = sc.render; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'
if AD == 'arka': r.resolution_x, r.resolution_y = 1300, 2200; sc.camera.data.sensor_width *= 1300 / 1080; sc.camera.data.shift_y *= 1080 / 1300
ciz(f'{D}/{AD}.png'); print('KARE', AD, flush=True)
