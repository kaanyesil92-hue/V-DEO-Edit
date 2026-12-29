"""Yazısız film zemini: durağan kareler + hareketli parçalar → public/zemin.mp4.  python araclar/zemin.py KARE_KLASORU [T0 T1 | levha T,T,.. CIKTI.png]"""
import sys, os, glob, subprocess, numpy as np, cv2
K = sys.argv[1]; W, H, FPS, SURE = 1080, 1920, 30, 44.0
oku = lambda p: cv2.resize(cv2.imread(p), (W, H), interpolation=cv2.INTER_LANCZOS4) if cv2.imread(p).shape[0] != H else cv2.imread(p)
PZT, SAL, CAR, PER, YAK = [oku(f'public/ornek-{g}.png') for g in ('pzt', 'sal', 'car', 'per', 'yakin')]; LAMBA = lambda a: np.clip(a * np.float32([.94, .99, .98]), 0, 255).astype(np.uint8); CARA = LAMBA(oku(f'{K}/kapi0/000.png'))   # lamba ışığının pembesi alınır
D = {m: sorted(glob.glob(f'{K}/{m}/*.png')) for m in ('aski', 'aski2', 'kapi', 'gunes', 'yaklas')}
from functools import lru_cache
@lru_cache(12)
def par(m, i): return LAMBA(oku(D[m][i])) if m == 'kapi' else oku(D[m][i])
f32 = lambda a: a.astype(np.float32)
def s(a, b, t): t = min(1, max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t)
def kar(a, b, o): return a if o <= 0 else b if o >= 1 else cv2.addWeighted(a, 1 - o, b, o, 0)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32); rng = np.random.default_rng(3)
GU = [cv2.resize(rng.normal(size=(24 + 6 * i, 14 + 4 * i)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) for i in range(4)]
YR = np.clip((640 - XX) / 40, 0, 1) * np.clip((960 - YY) / 80, 0, 1) * (3.0 + 4.0 * np.clip((420 - YY) / 200, 0, 1))
def ruzgar(im, T, sol=None):
    """yalnız bahçedeki yapraklar kıpırdar"""
    YM = YR if sol is None else YR * np.clip((XX - sol) / 40, 0, 1)
    dx = YM * (GU[0] * np.sin(1.7 * T) + GU[1] * np.sin(2.6 * T + 1)) + YM * .5 * np.sin(.9 * T); dy = YM * .5 * (GU[2] * np.sin(2.1 * T + 2) + GU[3] * np.sin(1.3 * T)); r = cv2.remap(im[:1000], f32(np.minimum(XX + dx, np.maximum(XX, 640))[:1000]), f32(np.clip(YY + dy, 0, H - 1)[:1000]), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); o = im.copy(); o[:1000] = r; return o
def yama(im, m, i, x, y):
    p = cv2.imread(D[m][i]); h, w = p.shape[:2]; k = np.minimum(np.minimum(np.arange(w), np.arange(w)[::-1])[None], np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]); k = np.clip(k / 24., 0, 1)[..., None].astype(np.float32); o = im.copy(); b = o[y:y + h, x:x + w]; o[y:y + h, x:x + w] = (f32(b) * (1 - k[:b.shape[0], :b.shape[1]]) + f32(p[:b.shape[0], :b.shape[1]]) * k[:b.shape[0], :b.shape[1]]).astype(np.uint8); return o
TZ = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(.8, 2.3), rng.uniform(0, 6.3), rng.uniform(6, 20)) for _ in range(46)]
def toz(im, T, g, renk=(150, 205, 255)):
    """ışıkta uçuşan toz: aydınlık yerde görünür"""
    if g <= 0: return im
    k = np.zeros((H // 2, W // 2), np.float32)
    for x, y, r, f, h in TZ:
        px = (x + 30 * np.sin(.4 * T + f) + h * T) % W / 2; py = (y - .7 * h * T + 18 * np.sin(.6 * T + 2 * f)) % H / 2; cv2.circle(k, (int(px * 16), int(py * 16)), int(r * 8), float(.35 + .3 * np.sin(1.4 * T + f)), -1, cv2.LINE_AA, 4)
    k = cv2.resize(cv2.GaussianBlur(k, (0, 0), .9), (W, H)); l = cv2.GaussianBlur(cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (W // 8, H // 8)), (0, 0), 6); l = cv2.resize(f32(l) / 255, (W, H)); return np.clip(f32(im) + (k * g * np.clip(l * 2.2, .10, 1))[..., None] * np.array(renk, np.float32), 0, 255).astype(np.uint8)
def yakin(im, z, cx=640, cy=1250, dx=0., dy=0.): return im if z == 1 and not dx and not dy else cv2.warpAffine(im, np.float32([[z, 0, cx * (1 - z) + dx], [0, z, cy * (1 - z) + dy]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def ton(im, g, renk=(1., 1., 1.)): return np.clip(f32(im) * (np.array(renk, np.float32) * g), 0, 255).astype(np.uint8)   # BGR
# tüy: dibinden hafif salınır
TB = np.array([663., 1126.]); TU = np.array([432., 733.]); ek = (TU - TB) / np.linalg.norm(TU - TB); BO = np.linalg.norm(TU - TB); UU = (XX - TB[0]) * ek[0] + (YY - TB[1]) * ek[1]; VV = -(XX - TB[0]) * ek[1] + (YY - TB[1]) * ek[0]; TM = np.clip(UU / BO, 0, 1.15) ** 1.5 * np.exp(-(VV / 95) ** 4) * np.exp(-np.clip((UU - BO * 1.02) / 40, 0, None) ** 2)
def tuy(im, T): a = 7 * np.sin(2.1 * T) + 3.5 * np.sin(3.7 * T + 1); return cv2.remap(im, f32(XX + TM * a * -ek[1]), f32(YY + TM * a * ek[0]), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
BUL = cv2.GaussianBlur(YAK, (0, 0), 17)
def gunes(u):
    x = min(max(u, 0), 1) * (len(D['gunes']) - 1); i = int(x); a = par('gunes', i); b = par('gunes', min(i + 1, len(D['gunes']) - 1)); im = kar(a, b, x - i); g = min(1, min(u, 1 - u) / .22 + .0); g = max(0, g); return ton(im, .20 + .80 * g, (1 + .55 * (1 - g), 1 + .12 * (1 - g), 1 - .1 * (1 - g)))
def persembe(T, t0): return toz(PER, T, .95)
def pazartesi(T):
    im = ruzgar(PZT, T); i = int(round((T - 5.35) * 30))
    if 0 <= i < len(D['aski']): im = yama(im, 'aski', i, 430, 1130)
    elif i < 0: im = yama(im, 'aski', 0, 430, 1130)
    return toz(im, T, .8)
def sali(T):
    im = ruzgar(SAL, T); i = int(round((T - 11.35) * 30))
    if i < len(D['aski2']): im = yama(im, 'aski2', max(0, i), 760, 1080)
    g = .30 * np.exp(-((XX - (-500 + 1500 * (T - 14.0) / 1.9)) / 260) ** 2) * (np.clip((650 - XX) / 10, 0, 1) * (YY < 1425) + .45 * (YY >= 1425) * np.clip((900 - XX) / 300, 0, 1)) if 13.8 < T < 16.3 else None   # servis kapının önünden geçer: yumuşak gölge
    if g is not None: im = (f32(im) * (1 - g)[..., None]).astype(np.uint8)
    return toz(im, T, .35, (235, 230, 220))
def carsamba(T):
    if T < 19.2: return ruzgar(CARA, T, 215)
    i = int(round((T - 19.2) * 30)); im = par('kapi', min(i, 27)); im = kar(CARA, im, s(19.2, 19.35, T)) if T < 19.35 else im; im = kar(im, CAR, s(20.35, 20.95, T)); d = T - 20.1
    return yakin(im, 1.0, dx=6 * np.exp(-14 * d) * np.sin(70 * d), dy=4 * np.exp(-14 * d) * np.sin(90 * d + 1)) if 0 <= d < .35 else im
def kare(T):
    if T < 3.4: return yakin(persembe(T, 0), 1 + .030 * T / 3.4)
    if T < 5.4:
        z = 1 + .030 * (1 - s(3.4, 5.2, T)); a = T - 3.4
        im = gunes(.285 + .715 * a / .5) if a < .5 else gunes((a - .5) / .6) if a < 1.1 else gunes((a - 1.1) / .6)
        if a < .12: im = kar(PER, im, a / .12)
        if T > 5.0: im = kar(im, pazartesi(T), s(5.0, 5.4, T))
        return yakin(im, z)
    def gec(t0, a, b, za, sure=.5):   # gün geçişi: kısa kararma
        u = s(t0 - sure / 2, t0 + sure / 2, T); im = kar(a, b, u); return ton(im, 1 - .55 * np.sin(np.pi * u))
    z = lambda t0, t1, k=.030: 1 + k * min(1, max(0, (T - t0) / (t1 - t0)))
    if T < 10.95: return yakin(pazartesi(T), z(5.4, 11.2))
    if T < 11.45: return gec(11.2, yakin(pazartesi(T), z(5.4, 11.2)), sali(T), 1)
    if T < 15.95: return yakin(sali(T), z(11.45, 16.2))
    if T < 16.45: return gec(16.2, yakin(sali(T), z(11.45, 16.2)), carsamba(T), 1)
    if T < 21.7: return yakin(carsamba(T), z(16.45, 22))
    if T < 22.4: return kar(yakin(carsamba(T), z(16.45, 22)), persembe(T, 22), s(21.7, 22.4, T))
    if T < 30.2: return yakin(persembe(T, 22), z(22.4, 30.2, .035))
    if T < 32.2:
        i = (T - 30.2) * 30; z0 = 1 + .035 * (1 - s(30.2, 31.6, T)); im = toz(par('yaklas', min(51, int(round(i)))), T, .8)
        if i < 5: im = kar(persembe(T, 22), im, i / 5)
        im = yakin(im, z0)
        return kar(im, toz(tuy(YAK, T), T, .8), s(31.75, 32.15, T))
    def meal():
        u = s(33.4, 34.0, T); im = kar(tuy(YAK, T), BUL, u) if u < 1 else BUL; return yakin(toz(ton(im, 1 - .62 * u, (1, 1, 1)), T, .7), 1 + .018 * (T - 32.2))
    if T < 37.3: return meal()
    son = yakin(ton(persembe(T, 37), .72, (1.0, .98, 1.0)), 1 + .008 * (T - 37.3)); return kar(meal(), son, s(37.3, 37.9, T)) if T < 37.9 else son
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == 'levha':
        ts = [float(x) for x in sys.argv[3].split(',')]; n = 8; k = [cv2.resize(kare(t), (270, 480), interpolation=cv2.INTER_AREA) for t in ts]; k += [k[0] * 0] * (-len(k) % n); cv2.imwrite(sys.argv[4], np.vstack([np.hstack(k[i:i + n]) for i in range(0, len(k), n)])); sys.exit()
    a, b = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (0, SURE); yol = sys.argv[4] if len(sys.argv) > 4 else 'public/zemin.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'fast', '-crf', '13', '-g', '30', yol], stdin=subprocess.PIPE)
    for i in range(round(a * FPS), round(b * FPS)): p.stdin.write(kare(i / FPS).tobytes())
    p.stdin.close(); p.wait()
