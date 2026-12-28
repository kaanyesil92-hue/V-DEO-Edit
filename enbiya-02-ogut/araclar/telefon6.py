"""telefon6.py KARE_KLASORU HAM_EKRAN.json : telefon klibinde koridor ucundaki küçük kemerli kapıyı izleyip çitle kapatır (yerinde),
ekran köşelerini düzeltip yumuşatır -> src/v6/iz.json 'ekran'"""
import sys, json, glob, os, numpy as np
from PIL import Image, ImageFilter
P, HAM = sys.argv[1:3]; IZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/v6/iz.json')
E = {int(k): np.array(v, float) for k, v in json.load(open(HAM)).items()}
K = sorted(glob.glob(P + '/*.jpg')); oku = lambda k: np.asarray(Image.open(k).convert('RGB')).astype(float)
isaret = P.rstrip('/') + '.kapandi'
if not os.path.exists(isaret):
    x, y = 353, 996; a = oku(K[0]); g = a.mean(2); sab = g[y-42:y+42, x-26:x+26].copy(); rg = np.random.default_rng(2)
    for i, k in enumerate(K):
        a = oku(k); g = a.mean(2)
        if i in E and E[i][:, 0].min() < x + 20 and E[i][:, 1].min() < y + 40: print('kapı telefonun arkasında, kare', i); break
        en = None
        for dy in range(-6, 7):
            for dx in range(-6, 7):
                q = g[y+dy-42:y+dy+42, x+dx-26:x+dx+26]; n = np.corrcoef(q.ravel(), sab.ravel())[0, 1]
                if en is None or n > en[0]: en = (n, dx, dy)
        x += en[1]; y += en[2]; sab = .8 * sab + .2 * g[y-42:y+42, x-26:x+26]
        if i % 20 == 0: print(i, x, y, round(en[0], 2))
        h0, h1, w = y - 36, y + 32, 19; sol, sag = a[h0:h1, x-w-5:x-w].mean(1), a[h0:h1, x+w:x+w+5].mean(1); u = np.linspace(0, 1, 2*w+1)[None, :, None]
        yama = sol[:, None] * (1-u) + sag[:, None] * u; ks = np.ones(5)/5; yama = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 2, 'edge'), ks, 'valid'), 0, yama)
        yama += np.asarray(Image.fromarray((rg.random(yama.shape[:2])*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3))).astype(float)[..., None]*.35 - 44
        m = np.zeros(a.shape[:2]); m[h0+3:h1-3, x-w+3:x+w-2] = 255; m = np.asarray(Image.fromarray(m.astype('uint8')).filter(ImageFilter.GaussianBlur(2.2))).astype(float)[..., None]/255
        full = a.copy(); full[h0:h1, x-w:x+w+1] = yama; Image.fromarray(np.clip(a*(1-m)+full*m, 0, 255).astype('uint8')).save(k, quality=95)
    open(isaret, 'w').write('1')
def boya(k):   # mavi ekranı koyu petrole çevir: örtünün kenarından mavi sızmasın
    a = oku(k); m = ((a[..., 2] > 60) & (a[..., 2] - a[..., 1] > 35) & (a[..., 0] < 75) & (a[..., 1] < 95)); m[:500] = False
    if m.sum() < 500: return
    w = np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1))).astype(float)[..., None]/255; w[(a[..., 0] > 95)] = 0
    Image.fromarray((a*(1-w) + np.array([20, 48, 66.])*w).astype('uint8')).save(k, quality=95)
for k in K[80:]: boya(k)
O = 2.413; ks = sorted(E)
for i in ks:   # altı kadraj dışındaysa boyu oranla uzat
    sa, sg, ug, us = E[i]
    if sa[1] > 1900: gen = max(196, np.hypot(*(ug-us))); d = ((sa-us)/np.hypot(*(sa-us)) + (sg-ug)/np.hypot(*(sg-ug))); d /= np.hypot(*d); E[i] = np.array([us+d*gen*O, ug+d*gen*O, ug, us])
A = np.array([E[i] for i in ks]); B = A.copy()
for j in range(len(ks)): r = 0 if j < 20 else min(3, len(ks)-1-j, j-19); B[j] = A[j-r:j+r+1].mean(0)
c = B.mean(1, keepdims=True); B = c + (B-c) * (1 + 5/np.abs(B-c).mean((1, 2), keepdims=True)*.6)
d = json.load(open(IZ)) if os.path.exists(IZ) else {}; d['ekran'] = {str(i): B[j].round(1).tolist() for j, i in enumerate(ks)}; json.dump(d, open(IZ, 'w'), separators=(',', ':'), ensure_ascii=False)
