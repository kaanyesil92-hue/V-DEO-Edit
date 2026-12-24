"""python3 doku4.py TEX TEX4 : kütük dokusunda koyu göbeği dışarının rengine yaklaştırır (göze benzemesin), öbür dokuları kopyalar"""
import sys, shutil, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
A, B = sys.argv[1:]
for f in ('kutuk_h.png', 'yil.npy', 'mese.png', 'mese_h.png'): 
    try: shutil.copy(f'{A}/{f}', f'{B}/{f}')
    except FileNotFoundError: print('yok', f)
im = np.asarray(Image.open(f'{A}/kutuk.png').convert('RGB')).astype(np.float32); h, w = im.shape[:2]; y, x = np.mgrid[:h, :w]; r = np.hypot(x - w / 2, y - h / 2) / (w / 2); b = np.minimum((r * 120).astype(int), 149)
c = np.bincount(b.ravel(), minlength=150); m = np.stack([np.bincount(b.ravel(), im[..., k].ravel(), 150) / np.maximum(c, 1) for k in range(3)], 1); m = gaussian_filter1d(m, 7, axis=0, mode='nearest'); hed = m[75:95].mean(0); k = (hed / m) ** .85; k[75:] = 1; k[60:75] = k[60:75] * np.linspace(1, 0, 15)[:, None] + np.linspace(0, 1, 15)[:, None]
Image.fromarray(np.clip(im * k[b], 0, 255).astype(np.uint8)).save(f'{B}/kutuk.png'); print(m[5], hed)
