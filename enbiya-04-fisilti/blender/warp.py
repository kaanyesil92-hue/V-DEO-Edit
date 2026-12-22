"""Yalnız çok yavaş zum olan aralıklar: tek anahtar kareden sayfa düzlemi homografisiyle ara kare üretir.
python3 warp.py DIR mark|fill"""
import sys, json, os, numpy as np
from PIL import Image
D, mode = sys.argv[1:3]
SEG = [(116, range(80, 116)), (156, range(157, 190))]   # (anahtar kare, üretilecek kareler)
tr = json.load(open(f'{D}/track.json'))['f']; S = .75
def hom(a, b):
    A = []; B = []
    for (x, y), (u, v) in zip(a, b): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float))
for key, fr in SEG:
    if mode == 'fill': im = Image.open(f'{D}/d_{key:04d}.jpg')
    for f in fr:
        p = f'{D}/d_{f:04d}.jpg'
        if mode == 'mark':
            if not os.path.exists(p): open(p, 'w').close()
        elif os.path.getsize(p) == 0 or '--all' in sys.argv:
            q = lambda i: [[x * S, y * S] for x, y in tr[i]['p']]
            im.transform(im.size, Image.PERSPECTIVE, hom(q(f), q(key)), Image.BICUBIC).save(p, quality=95)
