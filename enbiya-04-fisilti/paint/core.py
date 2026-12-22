"""Katman ressamı: gürültü dokusu + yükseklik haritasıyla ışıklandırma.
Her katman 1080x1920 karenin etrafında pay bırakan bir 'dünya' tuvaline çizilir:
dünya (-OX..W+OX, -OY..H+OY), piksel = (x+OX)*SS. Remotion'da katman (-OX,-OY) konumuna
(W+2OX)x(H+2OY) boyutunda yerleştirilir."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = int(os.environ.get("PAINT_W", 1080)), int(os.environ.get("PAINT_H", 1920))
OX, OY = 110, 90
SS = float(os.environ.get("PAINT_SS", "2.0"))
CW, CH = int((W + 2 * OX) * SS), int((H + 2 * OY) * SS)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'layers')
os.makedirs(OUT, exist_ok=True)


def P(x, y):
    return ((x + OX) * SS, (y + OY) * SS)


def PP(pts):
    return [P(x, y) for x, y in pts]


def mask():
    return Image.new('L', (CW, CH), 0)


def draw(m):
    return ImageDraw.Draw(m)


def arr(m):
    return np.asarray(m, dtype=np.float32) / 255.0


def gblur(a, r):
    """float gaussian blur (ayrılabilir, numpy)."""
    r = r * SS
    if r < 0.3:
        return a
    if r > 8:  # büyük yarıçap: küçült-bulanıklaştır-büyüt
        f = r / 4.0
        h, w = a.shape
        sm = np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((max(2, int(w / f)), max(2, int(h / f))), Image.BILINEAR), np.float32)
        sm = _gb(sm, 4.0)
        return np.asarray(Image.fromarray(sm, 'F').resize((w, h), Image.BICUBIC), np.float32)
    return _gb(a, r)


def _gb(a, r):
    k = int(r * 3) + 1
    x = np.arange(-k, k + 1, dtype=np.float32)
    g = np.exp(-(x * x) / (2 * r * r)); g /= g.sum()
    pad = np.pad(a, ((0, 0), (k, k)), mode='edge')
    out = np.zeros_like(a)
    for i, w in enumerate(g):
        out += w * pad[:, i:i + a.shape[1]]
    pad = np.pad(out, ((k, k), (0, 0)), mode='edge')
    out2 = np.zeros_like(a)
    for i, w in enumerate(g):
        out2 += w * pad[i:i + a.shape[0], :]
    return out2


_rng_cache = {}


def vnoise(seed, cell, shape=None, sx=1.0, sy=1.0):
    """tek oktav değer gürültüsü, hücre boyu `cell` dünya pikseli."""
    h, w = shape or (CH, CW)
    rng = np.random.default_rng(seed)
    gw = max(2, int(w / (cell * SS * sx)) + 3)
    gh = max(2, int(h / (cell * SS * sy)) + 3)
    g = rng.random((gh, gw)).astype(np.float32)
    im = Image.fromarray(g, mode='F').resize((int(w * 1.0), int(h * 1.0)), Image.BICUBIC, box=(0, 0, gw - 2.2, gh - 2.2))
    return np.asarray(im, dtype=np.float32)


def fbm(seed, cell, octaves=5, sx=1.0, sy=1.0, shape=None):
    tot = None; amp = 1.0; s = 0.0
    for o in range(octaves):
        n = vnoise(seed * 31 + o, max(1.0, cell / (2 ** o)), shape, sx, sy)
        tot = n * amp if tot is None else tot + n * amp
        s += amp; amp *= 0.5
    t = tot / s
    t = (t - t.min()) / (t.max() - t.min() + 1e-6)
    return t


def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo + 1e-6), 0, 1)
    return t * t * (3 - 2 * t)


blur = gblur


def worn(m, seed, amp=0.35, r=2.0, cell=10):
    """kenarı aşınmış maske: bulanık maske + gürültü eşiklemesi."""
    b = gblur(m, r)
    n = fbm(seed, cell, 4) - 0.5
    v = b + n * amp
    return smooth(v, 0.45, 0.55)


SUN = np.array([1.0, 0.80, 0.56], np.float32)
AMB = np.array([0.42, 0.40, 0.50], np.float32)
LIGHT = np.array([-0.80, -0.30, 0.42], np.float32)


def shade(Hm, albedo, k=6.0, sun=SUN, amb=AMB, light=LIGHT, ambk=1.0, sunk=1.0):
    gy, gx = np.gradient(Hm * k * SS)
    n = np.stack([-gx, -gy, np.ones_like(Hm)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    l = light / np.linalg.norm(light)
    d = np.clip((n * l).sum(-1), 0, 1)[..., None]
    return albedo * (amb * ambk + sun * sunk * d * 1.15)


def rgba(rgb, a):
    out = np.concatenate([np.clip(rgb, 0, 1), np.clip(a, 0, 1)[..., None]], -1)
    return Image.fromarray((out * 255).astype(np.uint8), 'RGBA')


def save(im, name):
    p = os.path.join(OUT, name + '.png')
    im.save(p, optimize=False, compress_level=6)
    print('  ->', name, im.size)


def col(c):
    return np.array(c, np.float32) / 255.0


def tint(base, n, amt):
    """renk + gürültü varyasyonu"""
    return base[None, None, :] * (1 + (n[..., None] - 0.5) * amt)


def cracks(dm, seed, n, box, length=(30, 120), width=2):
    """kutu içinde rastgele çatlaklar (dünya koordinatı)."""
    rng = np.random.default_rng(seed)
    x0, y0, x1, y1 = box
    for _ in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        a = rng.uniform(0, math.pi * 2)
        L = rng.uniform(*length); pts = [(x, y)]; s = 0
        while s < L:
            a += rng.normal(0, 0.45); st = rng.uniform(5, 12)
            x += math.cos(a) * st; y += math.sin(a) * st; s += st
            pts.append((x, y))
        dm.line(PP(pts), fill=255, width=max(1, int(width * SS)))


class Canvas:
    """RGB + alfa birikimli tuval; öğeler kendi yükseklikleriyle ışıklanıp üst üste konur."""

    def __init__(self):
        self.rgb = np.zeros((CH, CW, 3), np.float32)
        self.a = np.zeros((CH, CW), np.float32)

    def shadow(self, m, dx, dy, r, k=0.45):
        """öğenin gölgesini mevcut içeriğe düşür (ışık soldan: sağa/aşağı kayar)."""
        s = np.roll(np.roll(m, int(dy * SS), 0), int(dx * SS), 1)
        s = gblur(s, r) * k
        self.rgb *= (1 - s[..., None] * np.array([0.75, 0.8, 0.7], np.float32))

    def put(self, m, rgb):
        self.rgb = self.rgb * (1 - m[..., None]) + rgb * m[..., None]
        self.a = self.a + m * (1 - self.a)

    def image(self):
        # alfa ön-çarpımsız RGB'ye çevir
        a = np.clip(self.a, 1e-4, 1)[..., None]
        return rgba(self.rgb / np.maximum(a, 1e-4) * (self.a[..., None] > 0), self.a)


def poly(points, closed=True):
    m = mask(); draw(m).polygon(PP(points), fill=255); return arr(m)


def ellipse(cx, cy, rx, ry):
    m = mask(); x0, y0 = P(cx - rx, cy - ry); x1, y1 = P(cx + rx, cy + ry)
    draw(m).ellipse([x0, y0, x1, y1], fill=255); return arr(m)


def rect(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


# ortak gürültü alanları (tembel)
_N = {}


def N(name):
    if name not in _N:
        spec = {
            'fine': (11, 3, 3), 'med': (12, 14, 4), 'coarse': (13, 60, 4), 'huge': (14, 220, 3),
            'grain': (15, 1.2, 2), 'vstreak': (16, 8, 3), 'hstreak': (17, 10, 3),
        }[name]
        seed, cell, oc = spec
        sx, sy = (1, 1)
        if name == 'vstreak': sx, sy = 0.25, 6
        if name == 'hstreak': sx, sy = 8, 0.4
        _N[name] = fbm(seed, cell, oc, sx, sy)
    return _N[name]


def limestone(m, seed=0, base=(214, 196, 160), stain=0.25):
    """kireçtaşı albedo: renk dalgası, gözenek, alt kısımda kir."""
    c = N('coarse'); f = N('fine'); md = N('med'); g = N('grain')
    a = tint(col(base), c, 0.22) * (1 + (md[..., None] - 0.5) * 0.18) * (1 + (g[..., None] - 0.5) * 0.12)
    pits = smooth(f, 0.78, 0.86)[..., None]
    a = a * (1 - pits * 0.18)
    lich = smooth(N('huge'), 0.62, 0.8)[..., None] * smooth(md, 0.4, 0.7)[..., None]
    a = a * (1 - lich * stain) + lich * stain * col((150, 140, 110)) * 0.6
    return a


def stone_height(m, bevel=6, rough=0.10, seed=0):
    h = gblur(m, bevel)
    h = h + (N('med') - 0.5) * rough + (N('fine') - 0.5) * rough * 0.5
    return h * m


def crack_mask(seed, n, box, length=(30, 120), width=2):
    m = mask(); cracks(draw(m), seed, n, box, length, width); return arr(m)


from scipy.ndimage import map_coordinates

_TEX = {}


def tex(seed, cell, octs=5, size=1024):
    """döşenebilir olmasa da geniş gürültü dokusu (perspektif örnekleme için)."""
    k = (seed, cell, octs)
    if k not in _TEX:
        _TEX[k] = fbm(seed, cell / SS, octs, shape=(size, size))
    return _TEX[k]


def persp(t, hor, sx=1.0, sv=1.0, x0=540, Y=None, X=None):
    """zemin düzlemi perspektif örneklemesi: ufuk `hor`, aşağı doğru büyür."""
    YYw = np.arange(CH, dtype=np.float32)[:, None] / SS - OY
    XXw = np.arange(CW, dtype=np.float32)[None, :] / SS - OX
    dy = np.maximum(YYw - hor, 2.0)
    depth = 1.0 / dy
    u = (XXw - x0) * depth * 300 * sx + 512
    v = depth * 300000 * sv
    S = t.shape[0]
    return map_coordinates(t, [np.mod(v, S - 1) * np.ones_like(u), np.mod(u, S - 1) * np.ones_like(v)], order=1, mode='wrap').astype(np.float32)
