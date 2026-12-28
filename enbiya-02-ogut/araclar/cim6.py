"""cim6.py KARE_KLASORU : kalabalık klibinde sağ çimdeki açıklamasız sarı ışık çizgisini çim rengine çeker (doku kalır, yerinde)"""
import sys, glob, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from concurrent.futures import ThreadPoolExecutor
P = sys.argv[1].rstrip('/'); isaret = P + '.cim'
if os.path.exists(isaret): sys.exit()
KUTU = (690, 1095, 1080, 1700); w, h = KUTU[2]-KUTU[0], KUTU[3]-KUTU[1]
def bl(a, r): return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
def is_(k):
    im = Image.open(k).convert('RGB'); a = np.asarray(im.crop(KUTU)).astype(float); b = bl(a, 5)
    yesil = (b[..., 1] > b[..., 0]*1.12) & (b[..., 1] > b[..., 2]*1.25)   # çim (gömlek, çakıl değil)
    oran = b[..., 0]/(b[..., 1]+1); taban = np.median(oran[yesil]); sari = np.clip((oran-taban-.05)/.10, 0, 1)*yesil
    kenar = np.zeros((h, w)); kenar[10:, :] = 255; sari = bl(sari*255, 4)/255*bl(kenar, 5)/255
    ref = np.median(b[yesil & (oran < taban+.03)], 0)
    y = a * (ref/(b+1)); out = a*(1-sari[..., None]) + y*sari[..., None]; im.paste(Image.fromarray(np.clip(out, 0, 255).astype('uint8')), KUTU[:2]); im.save(k, quality=95)
with ThreadPoolExecutor(4) as e: list(e.map(is_, sorted(glob.glob(P+'/*.jpg'))))
open(isaret, 'w').write('1')
