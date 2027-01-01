"""altin8.py V6_KLASORU : aydınlanan duvarın devamı. Kalabalıkta girişin sağındaki çit -> oyun-altin/, son soruda elin altındaki çit -> soru-altin/ (yalnız yapraklar; insan ve el dışarıda)"""
import sys, os, glob, numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
V = sys.argv[1].rstrip('/')
def isle(x):
    ad, n = x; im = Image.open(f'{V}/{ad}/{n:04d}.jpg').convert('RGB'); a = np.asarray(im).astype(float); b = np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype(float); r, g, m = b[..., 0], b[..., 1], b[..., 2]
    yap = np.clip((g - r * 1.03) / (g * .05 + 1), 0, 1) * np.clip((g - m * 1.18) / (g * .06 + 1), 0, 1); alan = np.zeros(yap.shape)
    if ad == 'oyun': alan[652:1108, 655:] = 1; k = .8; koyu = np.zeros_like(yap) + (b.max(2) < 46); yap = np.maximum(yap, koyu)
    else: alan[:, 440:] = np.clip((np.arange(640)) / 60, 0, 1); k = .55
    al = np.asarray(Image.fromarray((yap * alan * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255 * k
    c = np.clip(a * [2.0, 1.45, .9] + [34, 19, 3], 0, [255, 226, 160]); Image.fromarray((a * (1 - al) + c * al).astype('uint8')).save(f'{V}/{ad}-altin/{n:04d}.jpg', quality=93)
if __name__ == '__main__':
    L = [('oyun', i) for i in range(58, 204)] + [('soru', i) for i in range(20, 79)]
    for ad in ('oyun', 'soru'): os.makedirs(f'{V}/{ad}-altin', exist_ok=True)
    with ProcessPoolExecutor(4) as e: list(e.map(isle, L, chunksize=4))
