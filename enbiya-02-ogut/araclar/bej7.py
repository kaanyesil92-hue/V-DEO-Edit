"""bej7.py V6_KLASORU : telefon klibindeki kolu ve yol ayrımındaki adamın gömleğini turkuazdan bej ketene çevirir (tek kişi: öğüdü duyan, dalan, hatırlayan)
-> telefon7/, kare/dalgin7.jpg  (scipy ister)"""
import sys, glob, os, numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
P = sys.argv[1].rstrip('/'); BEJ = np.array([186, 172, 153.])
def cevir(giris, cikis, ust, kutu=None, isik=1.0, esik=.3, koyu=26):
    im = Image.open(giris).convert('RGB'); a = np.asarray(im).astype(float); b = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6))).astype(float)
    r, g, bl = b[..., 0], b[..., 1], b[..., 2]; mx = b.max(2)+1; c = mx-b.min(2)
    # turkuaz: yeşil ve mavi yakın, kırmızı belirgin düşük (yaprakta mavi düşük, gökte mavi baskın)
    m = np.clip((np.minimum(g, bl)-r)/mx/.12-.55, 0, 1) * np.clip((bl/(g+1)-.78)/.08, 0, 1) * np.clip((1.10-bl/(g+1))/.05, 0, 1) * (mx > 22)
    m[:ust] = 0
    # çekirdekten başlayıp gevşek turkuaz ölçütü içinde kumaş boyunca büyüt; bağlantısız yaprak lekeleri dışarıda kalır
    g_ = np.clip((np.minimum(g, bl)-r)/mx/.05-esik, 0, 1) * np.clip((bl/(g+1)-.74)/.06, 0, 1) * np.clip((1.30-bl/(g+1))/.05, 0, 1) * np.clip((mx-koyu)/14, 0, 1); g_[:ust] = 0
    if kutu: x0, y0, x1, y1 = kutu; ic = np.zeros(m.shape, bool); ic[y0:y1, x0:x1] = True; g_ = g_*ic; m = m*ic
    cek = ndimage.binary_opening(m > .6, iterations=6); gev = ndimage.binary_opening(g_ > .5, iterations=3)
    alan = ndimage.binary_propagation(cek & gev, mask=gev); alan = ndimage.binary_fill_holes(ndimage.binary_closing(alan, iterations=4))
    alan = ndimage.binary_dilation(alan, iterations=5); m = np.maximum(g_, ndimage.binary_erosion(alan, iterations=9))*alan
    m = np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
    if m.sum() > 3000:
        # kenarda kalan turkuaz saçak: kırmızıyı eşitle (nötr gri)
        sac = np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(alan, iterations=36 if kutu else 12).astype(float), 2), 0, 1)*np.clip((np.minimum(g, bl)-r)/mx/.05, 0, 1)*(bl/(g+1) > .74)
        a[..., 0] += sac*np.maximum(np.minimum(a[..., 1], a[..., 2])*.97-a[..., 0], 0)
        L = a @ [.25, .6, .15]; med = np.median(L[m > .7]) if (m > .7).any() else 110; o = np.clip(L/med, 0, 2.2)**.85
        y = np.minimum(isik*BEJ*o[..., None], 250); a = a*(1-m[..., None])+y*m[..., None]
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(cikis, quality=95)
if __name__ == '__main__':
    os.makedirs(P+'/telefon7', exist_ok=True); K = sorted(glob.glob(P+'/telefon/*.jpg'))
    with ProcessPoolExecutor(4) as e: list(e.map(cevir, K, [k.replace('/telefon/', '/telefon7/') for k in K], [850]*len(K)))
    cevir(P+'/kare/dalgin.jpg', P+'/kare/dalgin7.jpg', 500, (436, 780, 890, 1452), .86, .05, 62)
