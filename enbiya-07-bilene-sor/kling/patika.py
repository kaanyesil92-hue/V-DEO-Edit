"""python3 kling/patika.py KAYNAK HEDEF : "git" çekiminde çiftçinin yanındaki açık renkli patikayı tarla rengine yaklaştırır
(küçük ekranda ikinci siluet ya da hâle gibi okunuyordu). Çiftçiye dokunmaz: patika, zaman içinde sabit kalan açık renkten bulunur."""
import sys, os, glob
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
K, H = sys.argv[1:3]; X, Y, X1, Y1 = 690, 600, 960, 905
D = sorted(glob.glob(K + '/k*.jpg')); lum = lambda a: a @ np.array([.30, .59, .11], np.float32); ss = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
I = [np.asarray(Image.open(p).convert('RGB')).astype(np.float32) for p in D]; C = [G(a[Y:Y1, X:X1], (1.2, 1.2, 0)) for a in I]
E = np.stack(C[::6]); pl = np.where(E[..., 2] / np.maximum(E[..., 0], 1) > .53, lum(E), 0); B = np.sort(pl, 0)[-3]   # patikanın sabit parlaklığı (3. en açık: tek karelik parıltıyı atar)
P = G(ss(B, 138, 152), 1.5); yy, xx = np.mgrid[0:Y1 - Y, 0:X1 - X]; P *= np.clip(xx / 12, 0, 1) * np.clip((X1 - X - xx) / 20, 0, 1) * np.clip(yy / 12, 0, 1); B = np.maximum(B, 1)
os.makedirs(H, exist_ok=True); CARP = np.array([.88, .83, .66], np.float32)
for p, a, c in zip(D, I, C):
    w = (P * G(ss(lum(c) / B, .90, .97), 1.0))[..., None]; r = a.copy(); r[Y:Y1, X:X1] *= 1 - w * (1 - CARP); Image.fromarray(np.clip(r + .5, 0, 255).astype(np.uint8)).save(f'{H}/{os.path.basename(p)}', quality=95, subsampling=0)
