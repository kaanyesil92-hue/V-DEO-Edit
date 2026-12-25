"""Uçan arı katmanları (saydam, 24 karelik kusursuz döngü): python ari_kat.py kuru|mor|toz KLASOR
Kamera arının arkasında ve üstünde: sırtı görünür, karın halkaları iç içe halka olmaz."""
from ari import *
import ari as A_
HAL, OUT = sys.argv[1:3]; r = sc.render; r.film_transparent = True; r.resolution_x, r.resolution_y = 1100, 900; sc.cycles.transparent_max_bounces = 64; sc.cycles.max_bounces = 3; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; os.makedirs(OUT, exist_ok=True)
# kanatlar örnek karede gökte kayboluyordu: saydamlık azaltıldı, kenar ışığı eklendi
_km = A_.kanat_mal
def km(al): m = _km(min(1, al * 1.75)); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .86, .62, 1); b.inputs['Emission Strength'].default_value = .16; return m
A_.kanat_mal = km
K = ari('a', True, HAL == 'toz'); EG = 1.02 if HAL != 'kuru' else 1.10
if HAL == 'kuru': dunya((.46, .42, .36), .85); isik('SUN', (2.6, 1.6, 3.2), (0, 0, 0), 4.2, (1, .86, .66), .03); isik('AREA', (-5, -9, 8), (0, 0, 0), 900, (.85, .88, 1), 8)
else: dunya((.62, .50, .50), .95); isik('SUN', (-1.7, 4., 2.7), (0, 0, 0), 8.0, (1, .72, .44), .035); isik('AREA', (5, -9, 8), (0, 0, 0), 1500, (.86, .86, 1), 8); isik('AREA', (-6, 3, 4), (0, 0, 0), 500, (1, .70, .45), 4)
kamera((0, -6., .15), (0, 0, .02), 88, f=60, odak=6.)
e = koy(K, (0, 0, 0), 1, (EG, 0, 0)); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True; r.use_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .14, .86, .10, .93
for k in range(0, 24, int(os.environ.get('ADIM', 1))):
    t = 2 * math.pi * k / 24; e.rotation_euler = (EG + .05 * math.sin(t), .13 * math.sin(t + .6), .10 * math.sin(t)); e.location = (.02 * math.sin(2 * t), 0, .025 * math.sin(2 * t + 1)); sc.frame_set(k + 1)
    r.filepath = f'{OUT}/a{k:02d}.png'; bpy.ops.render.render(write_still=True); print('kare', k, flush=True)
