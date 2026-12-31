"""Gömlek kumaşları: surucu.jpg'deki koyu dikdörtgen kol ve yan parçalara taşıyordu (siyah yama); pantolon dışında her yer yeniden kumaş rengine boyanır. python3 doku_yap.py"""
from PIL import Image, ImageFilter; import numpy as np, colorsys
from scipy import ndimage as nd
V = '../../enbiya-07-bilene-sor/blender/insan_veri/'; a = np.asarray(Image.open(V + 'surucu.jpg').convert('RGB')).astype(float); n = np.asarray(Image.open(V + 'surucu_n.jpg').convert('RGB')).astype(float)
from PIL import ImageDraw
pm = Image.new('L', (900, 900)); q = ImageDraw.Draw(pm)   # iki pantolon paçasının sınırı
q.polygon([(98, 26), (325, 3), (399, 135), (380, 230), (359, 300), (358, 534), (149, 534), (139, 420), (127, 330), (113, 255), (94, 195), (49, 145)], 255); q.polygon([(462, 0), (681, 0), (744, 112), (727, 180), (710, 260), (702, 350), (701, 509), (483, 532), (461, 400), (430, 260), (401, 130)], 255)
pan = np.asarray(pm.resize((1024, 1024))) > 127
L = a.mean(-1); koyu = (L < 95) & ~pan; koyu = nd.binary_closing(koyu, iterations=3) & ~pan; cizgi = np.where(koyu, -np.clip(L - 34, 0, 60) * .62, L - nd.uniform_filter(np.where(L > 95, L, 170), 25) * 1.); cizgi = np.clip(cizgi, -45, 14)
gen = nd.binary_dilation(koyu, iterations=2) & ~pan; print('pantolon', pan.mean().round(3), 'düzelen', gen.mean().round(3))
for ad, c, pc in (('mavi', (148, 172, 194), (1, 1, 1)), ('kahve', (124, 100, 78), (.95, .85, .72)), ('yesil', (92, 112, 88), (.80, .80, .82)), ('krem', (196, 184, 160), (1.05, .92, .75)), ('antrasit', (74, 77, 84), (1, 1, 1)), ('kiremit', (150, 74, 52), (.75, .72, .72))):   # antrasit: izleyicinin kendi kolu, kalabalıkta yok; kiremit: çilingir
    o = np.array(c, float) + (.12 if ad == 'antrasit' else 1) * cizgi[..., None] * np.array(c) / 170; k_ = nd.gaussian_filter(pan.astype(float), .8)[..., None]; o = o * (1 - k_) + a * np.array(pc) * k_; o[985:, 850:] = c; Image.fromarray(np.clip(o, 0, 255).astype('uint8')).save(f'doku/{ad}.jpg', quality=92)
