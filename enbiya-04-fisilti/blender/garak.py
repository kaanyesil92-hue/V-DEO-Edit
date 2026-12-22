"""O gece kaydırması: 0-80 ve çift kareler Blender'dan; yavaşlayan bölümde tek kareler iki komşunun duvar homografisiyle ortaya taşınıp harmanlanmasıyla. python3 garak.py DIR DST"""
import sys, json, os, shutil, numpy as np
from PIL import Image
D, O = sys.argv[1:3]; tr = json.load(open(f'{D}/gece.json')); S = .75
def hom(a, b):
    A = []; B = []
    for (x, y), (u, v) in zip(a, b): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float))
q = lambda i: [[x * S, y * S] for x, y in tr[i]]
def w(k, f):   # k karesini f karesinin bakışına taşı; kenarda dışarı taşmayı kenar pikseliyle doldur
    im = Image.open(f'{D}/g_{k:04d}.jpg').convert('RGB'); P = 24; big = Image.fromarray(np.pad(np.asarray(im), ((P, P), (P, P), (0, 0)), mode='edge'))
    sh = lambda p: [[x + P, y + P] for x, y in p]
    return np.asarray(big.transform(im.size, Image.PERSPECTIVE, hom(q(f), sh(q(k))), Image.BICUBIC), np.float32)
n = 0
for f in range(135):
    s = f'{D}/g_{f:04d}.jpg'; t = f'{O}/g_{f:04d}.jpg'
    if os.path.exists(s): shutil.copyfile(s, t); n += 1
    elif f > 80 and os.path.exists(f'{D}/g_{f - 1:04d}.jpg') and os.path.exists(f'{D}/g_{f + 1:04d}.jpg'):
        Image.fromarray(((w(f - 1, f) + w(f + 1, f)) / 2).clip(0, 255).astype(np.uint8)).save(t, quality=95); n += 1
print('kare', n)
