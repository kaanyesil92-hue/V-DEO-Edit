"""Ana karelerden yürüyüş karesi kurar: her pikselin dünya konumu, önündeki ve arkasındaki ana karede aranır, görünen renk alınır.
python yuru.py ANAHTAR_KLASORU KONUM_KLASORU yol.json CIKTI_KLASORU [ilk son adım]"""
import sys, os, glob, json
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, spline_filter, gaussian_filter
A, P, YOL, O, *R = sys.argv[1:]; os.makedirs(O, exist_ok=True); yol = json.load(open(YOL)); r = range(*map(int, R)) if R else range(len(yol))
KY = sorted((float(os.path.basename(f)[1:-4]), f) for f in glob.glob(A + '/k*.npy')); YS = [k[0] for k in KY]; F = 30 / 36; KAY = .235; on = {}
ZF = os.path.dirname(A.rstrip('/')) + '/zemin/zemin'; ZEMIN = None   # tepeden çizilmiş zemin (y -3.3..4.1 dünya birimi, dikey dik izdüşüm)
if os.path.exists(ZF + '.npy'): z_ = np.asarray(Image.open(ZF + '.png').convert('RGB'), np.float32); ZEMIN = [spline_filter(z_[..., c], order=3, output=np.float32) for c in range(3)], np.load(ZF + '.npy')
def zemin(q, y):   # yakın zemin noktaları: renk ve ağırlık
    S, K = ZEMIN; h, w = K.shape[:2]; o = h / 7.4; u = q[:, 0] * o + w / 2 - .5; v = (4.1 - q[:, 1]) * o - .5; ic = (u > 1) & (u < w - 2) & (v > 1) & (v < h - 2) & (q[:, 2] < .25); a, b = np.clip(np.round(u), 0, w - 1).astype(int), np.clip(np.round(v), 0, h - 1).astype(int); g = ic & (np.abs(K[b, a] - q).max(-1) < .03)
    return np.stack([map_coordinates(s, [v, u], order=3, prefilter=False, mode='nearest') for s in S], -1), g * np.clip((3.3 - (q[:, 1] - y)) / 1.3, 0, 1)
def key(i):
    if i not in on:
        for j in [j for j in on if abs(j - i) > 1]: del on[j]
        im = np.asarray(Image.open(KY[i][1][:-4] + '.png').convert('RGB'), np.float32); on[i] = ([spline_filter(im[..., c], order=3, output=np.float32) for c in range(3)], np.load(KY[i][1]), im)
    return on[i]
def al(i, q, ad):   # q: dünya noktaları -> renk, görünür mü
    S, K, im = key(i); h, w = K.shape[:2]; D = q[:, 1] - YS[i]; D_ = np.maximum(D, .05); u = (.5 + F * q[:, 0] / D_) * w - .5; v = (.5 * h - (F * (q[:, 2] - 1.55) / D_ + KAY) * w) - .5
    ic = (D > .06) & (u > 0) & (u < w - 1) & (v > 0) & (v < h - 1); uu, vv = np.clip(u, 0, w - 1.001), np.clip(v, 0, h - 1.001); a, b = uu.astype(int), vv.astype(int); m = np.full(len(q), 9., np.float32)
    for da in (0, 1):
        for db in (0, 1): e = np.abs(K[b + db, a + da] - q).max(-1); m = np.fmin(m, e)
    g = ic & (m < .018 + .012 * D_); return np.stack([map_coordinates(s, [vv, uu], order=3, prefilter=False) for s in S], -1), g.astype(np.float32), ic
for k in r:
    p = f'{O}/a{k:03d}.png'
    if os.path.exists(p): continue
    y = yol[k][1]; q = np.load(f'{P}/p{k:03d}.npy'); h, w, _ = q.shape; j = int(np.clip(np.searchsorted(YS, y, 'right') - 1, 0, max(0, len(YS) - 2))); n = min(j + 1, len(YS) - 1); t = float(np.clip((y - YS[j]) / max(1e-6, YS[n] - YS[j]), 0, 1)); d = ~np.isnan(q[..., 0]); Q = q[d]
    ca, ga, ia = al(j, Q, 'arka'); cb, gb, ib = al(n, Q, 'on'); wa, wb = ga * (1 - t) + 1e-4 * ga, gb * t + 1e-4 * gb; s = wa + wb; bos = s < 1e-6; wa[bos] = np.where(ia[bos], 1, 0); wb[bos] = np.where(ia[bos], 0, 1); s = wa + wb
    c_ = (ca * wa[:, None] + cb * wb[:, None]) / s[:, None]
    if ZEMIN: cz, wz = zemin(Q, y); c_ = c_ * (1 - wz[:, None]) + cz * wz[:, None]
    o = np.zeros((h, w, 3), np.float32); o[d] = c_
    if (~d).any():   # gök: ana karedeki gök renginin satır ortalaması
        _, K, im = key(j); g = np.isnan(K[..., 0]); st = np.array([im[i][g[i]].mean(0) if g[i].sum() > 4 else [np.nan] * 3 for i in range(h)]); ii = np.where(~np.isnan(st[:, 0]))[0]; st = np.stack([np.interp(np.arange(h), ii, st[ii, c]) for c in range(3)], -1); o[~d] = np.repeat(st[:, None], w, 1)[~d]
    e = np.zeros((h, w), np.float32); lum = o.mean(-1); de = np.where(d, q[..., 1] - y, 60.); gx = np.maximum(np.abs(np.diff(de, axis=1, append=de[:, -1:])), np.abs(np.diff(de, axis=0, append=de[-1:]))); e = np.clip(gaussian_filter((gx > .25 + .08 * de).astype(np.float32), .8) * 1.6, 0, 1)[..., None]   # yalnız siluet kenarı hafif yumuşar
    b = np.stack([gaussian_filter(o[..., c], .75) for c in range(3)], -1); o = o * (1 - e) + b * e; Image.fromarray(np.clip(o + .5, 0, 255).astype(np.uint8)).save(p, compress_level=1); print('kare', k, 'boş %.4f' % (bos.mean() if len(bos) else 0), flush=True)
