"""Renk ve boyut: ham kareler -> public/v5 (1080x1920 jpg). Hafif ışıma (bloom), ılık ışık/serin gölge, kontrast, keskinleştirme. python renk.py HAM_KLASOR CIKTI_KLASOR [is]"""
import sys, os, glob, numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool
A = dict(golge=dict(poz=1.13, kon=.10, sic=.4, isima=0, kes=0), fisilti=dict(poz=1.25, kon=.12, sic=-.2, isima=.10, kes=70), kopru=dict(poz=1.10, kon=.30, sic=1, isima=.42, kes=80))
def is_(q):
    g, c, ad = q; p = dict(dict(poz=1.10, kon=.30, sic=1., isima=.16, kes=80), **A.get(ad, {})); im = Image.open(g).convert('RGB'); k = im.resize((270, 480), Image.BILINEAR); a = np.asarray(im.resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, p['kes'], 2)) if p['kes'] else im.resize((1080, 1920), Image.BICUBIC), np.float32) / 255
    if p['isima']:
        b = np.asarray(k, np.float32) / 255; m = np.clip((b.max(-1, keepdims=True) - .72) / .28, 0, 1); 
        if ad == 'kopru': m = np.clip((b[..., :1] - b[..., 2:] - .28) / .3, 0, 1) * (b[..., :1] > .75)
        b = Image.fromarray((np.clip(b * m, 0, 1) * 255).astype(np.uint8)); b = sum(np.asarray(b.filter(ImageFilter.GaussianBlur(r)).resize((1080, 1920), Image.BICUBIC), np.float32) / 255 for r in ((2.5, 7) if ad == 'kopru' else (6, 16))) / 2; a = 1 - (1 - a) * (1 - np.clip(b * p['isima'] * (3.2 if ad == 'kopru' else 1), 0, 1))
    if ad == 'kopru':   # altın yol: beyazlamasın, altın sarısı kalsın
        q = np.clip((a[..., :1] - a[..., 2:] - .20) / .14, 0, 1) * np.clip((a[..., :1] - .74) / .10, 0, 1); a = a * (1 - .92 * q) + np.float32([1., .66, .08]) * .92 * q
    a = np.clip(a * p['poz'], 0, 1.2); a = a / (1 + np.maximum(a - .9, 0) * .6); a = np.clip(a, 0, 1); L = a @ np.float32([.3, .59, .11]); s = a * a * (3 - 2 * a); a = a + (s - a) * p['kon']; L = L[..., None]; a = L + (a - L) * (1.10 if ad != 'golge' else 1.05)
    a = a * (1 + p['sic'] * (np.float32([.055, .012, -.065]) * L + np.float32([-.03, .0, .035]) * (1 - L) ** 2)); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(c, quality=91, subsampling=0)
if __name__ == '__main__':
    H, C = sys.argv[1:3]; L = []
    for g in sorted(glob.glob(H + '/*/[0-9]*.png')):
        ad = os.path.basename(os.path.dirname(g)); os.makedirs(f'{C}/{ad}', exist_ok=True); c = f'{C}/{ad}/' + os.path.basename(g)[:-3] + 'jpg'
        if not os.path.exists(c) or os.path.getmtime(c) < os.path.getmtime(g): L.append((g, c, ad))
    with Pool(int((sys.argv[3:] or [4])[0])) as P: P.map(is_, L, 4)
    print('kare', len(L))
