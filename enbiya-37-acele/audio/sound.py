"""'Hiç.' sesi: hepsi koddan → out/mix.wav. python3 audio/sound.py
Küçük ezgi çocuğun haberidir: her gün daha erken kesilir, son notası ancak filmin sonunda gelir."""
import subprocess, numpy as np
SR = 48000; SURE = 44.0; N = int(SR * SURE); rng = np.random.default_rng(7); kuru = np.zeros((N, 2)); yas = np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
def fil(x, lo=None, hi=None, k=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f))
    if hi: g /= np.sqrt(1 + (f / hi) ** (2 * k))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * k))
    return np.fft.irfft(X * g, len(x))
def koy(t, x, db, pan=0., yanki=.25):
    i = int(t * SR); x = x[:max(0, N - i)] * 10 ** (db / 20); a = (pan + 1) * np.pi / 4; s = np.column_stack([x * np.cos(a), x * np.sin(a)]) * 1.414; kuru[i:i + len(x)] += s; yas[i:i + len(x)] += s * yanki
n1 = lambda x: x / (np.abs(x).max() + 1e-9)
gur = lambda d: rng.standard_normal(int(d * SR))
def piyano(m, d=3.2):
    f = 440 * 2 ** ((m - 69) / 12); t = tt(d); y = sum(a * np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t + k) * np.exp(-t * (1.1 + .75 * k)) for k, a in enumerate((1, .42, .20, .09, .045, .02), 1)); y += .10 * fil(gur(d), 200, 1500) * np.exp(-t * 70); return n1(y * np.minimum(1, t / .006)) * np.minimum(1, (d - t) / .3)
def pit(f=520): t = tt(.12); return n1(np.sin(2 * np.pi * (f * t + 60 * (1 - np.exp(-t * 40)) / 40 * 6)) * np.exp(-t * 45) + .15 * fil(gur(.12), 800, 4000) * np.exp(-t * 160))
def tik(f=1900): t = tt(.05); return n1((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.52 * t)) * np.exp(-t * 170) + .3 * gur(.05) * np.exp(-t * 400))
def geri(d): t = tt(d); return n1(fil(gur(d), 300, 2600) * (t / d) ** 2.2 * np.minimum(1, (d - t) / .02))
def anahtar():
    y = np.zeros(int(.8 * SR))
    for k in range(9):
        i = int((.02 + k * .062 + rng.uniform(-.02, .02)) * SR); t = tt(.22); z = sum(rng.uniform(.3, 1) * np.sin(2 * np.pi * rng.uniform(2600, 7800) * t) * np.exp(-t * rng.uniform(25, 60)) for _ in range(6)); y[i:i + len(t)] += z[:len(y) - i] * rng.uniform(.4, 1)
    return n1(y)
def korna(d=.32):   # servis kornası, dışarıdan ve boğuk
    t = tt(d); y = sum(np.sin(2 * np.pi * f * k * t) / k ** .8 for f in (392, 494) for k in range(1, 7)); return n1(fil(y, 200, 1300) * np.minimum(1, t / .015) * np.minimum(1, (d - t) / .05))
def motor(d): t = tt(d); return n1(fil(gur(d), 45, 260) * (1 + .35 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / d) ** 1.4)
def kapi(): t = tt(.9); y = 1.0 * np.sin(2 * np.pi * (62 * t + 1.6 * (1 - np.exp(-t * 30)))) * np.exp(-t * 14) + .9 * fil(gur(.9), 60, 700) * np.exp(-t * 26) + .5 * fil(gur(.9), 900, 3800) * np.exp(-t * 90); y = n1(y); c = tik(2300) * .4; y[int(.035 * SR):int(.035 * SR) + len(c)] += c; return n1(y)
def pad(ms, d): t = tt(d); return n1(sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * q * t + 3 * m) * (.8 + .2 * np.sin(.7 * t + m)) for m in ms for q in (.9985, 1.0015)) * np.minimum(1, t / 1.6) * np.minimum(1, (d - t) / 1.8))
# oda tonu ve açık kapıdan gelen bahçe
t = np.arange(N) / SR; z = lambda *k: np.interp(t, *zip(*k))
oda = fil(rng.standard_normal(N), 60, 420); oda /= oda.std(); hava = fil(rng.standard_normal(N), 250, 1500); hava /= hava.std()
kuru += (oda * .0060 * z((0, 1), (22, 1), (25, .55), (31, .5), (44, .3)))[:, None]; acik = z((0, 0), (5.1, 0), (5.5, 1), (11, 1), (16.1, 1), (16.4, .8), (19.3, .8), (20.1, 0), (44, 0)); kuru += (hava * .0055 * acik * (1 + .5 * np.sin(1.1 * t)))[:, None]
def cik(f0, f1, d, tr=0.):   # tek ötüş: süzülen saf ses
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .8 + tr * np.sin(2 * np.pi * 38 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** .8
def otus(tur):
    L = {0: [(4200, 3300, .09, 0), (3300, 4600, .11, 0), (4600, 3700, .14, 120)], 1: [(3600, 3500, .07, 0)] * 4, 2: [(2900, 4100, .16, 0), (4100, 3000, .20, 160)], 3: [(5000, 4200, .06, 0), (5100, 4300, .06, 0), (5000, 3900, .10, 90)]}[tur]; y = []
    for q in L: y += [cik(*q), np.zeros(int(.045 * SR))]
    return n1(np.concatenate(y))
x = 5.5
while x < 15.8: koy(x, otus(int(rng.integers(4))), rng.uniform(-33, -26), rng.uniform(-.8, 0), .5); x += rng.uniform(.45, 1.3)
koy(32.1, otus(2), -23, .2, 1.1)   # tüye yaklaşınca uzaktan tek ötüş
# balonlar
for a, f, d, q in ((1.0, 560, -15, .3), (5.6, 600, -16, .3), (9.0, 330, -12, -.4), (11.55, 600, -16, .3), (14.05, 330, -12, -.4), (16.5, 600, -17, .3), (18.45, 330, -12, -.4), (20.3, 470, -20, .3), (22.7, 420, -15, -.4), (27.9, 520, -17, .3), (38.3, 560, -21, .3)): koy(a, pit(f), d, q)
koy(.0, pit(420), -16, -.4)
for i, (a, d) in enumerate(((3.4, .5), (3.9, .6), (4.5, .6))): koy(a, geri(d), -19 + i, -.3 + .3 * i); koy(a + d - .02, tik(1700 - 150 * i), -17)
koy(9.25, anahtar(), -21, -.5); koy(13.62, korna(.16), -21, -.6, .5); koy(13.86, korna(.34), -20, -.6, .5); koy(13.7, motor(2.7), -21, -.5)
koy(19.2, n1(fil(gur(.9), 120, 900) * np.linspace(0, 1, int(.9 * SR)) ** 2), -27, -.4); koy(20.08, kapi(), -5, -.3, .5); koy(20.36, tik(1500), -20, .1)
# yarım kalan ezgi (la si re fa# mi … re)
E = (69, 71, 74, 78, 76)
for t0, n, d, son in ((5.75, 4, -16, 9.0), (11.7, 3, -16, 14.05), (16.6, 2, -16, 18.45), (24.5, 5, -20, 27.9)):
    for k in range(n):
        q = piyano(E[k]); q *= np.interp(np.arange(len(q)) / SR + t0 + .56 * k, (0, son, son + .10), (1, 1, 0)) if son < 20 else 1; koy(t0 + .56 * k, q, d - .4 * k, .15, .5 if son < 20 else .8)   # büyüğün sözü ezgiyi de keser
koy(1.05, piyano(57, 2.6), -20, 0, .8); koy(30.6, piyano(62, 4), -15, 0, .9); koy(30.6, piyano(50, 4), -18, 0, .9)
koy(33.3, pad((50, 57, 62, 66), 5.0), -25, 0, .6); koy(37.5, pad((47, 54, 62, 66), 4.4), -26, 0, .6); koy(41.3, pad((50, 57, 62, 66, 69), 2.7), -24, 0, .6)
for a, m in ((33.7, 74), (34.8, 69), (35.9, 66)): koy(a, piyano(m, 3.5), -19, .1, .8)
for k in range(5): koy(37.9 + .62 * k, piyano(E[k]), -16, .15, .8)
koy(41.95, piyano(74, 2.4), -13, .1, .8); koy(41.95, piyano(62, 2.4), -17, -.1, .8); koy(41.95, piyano(50, 2.4), -18, 0, .8)
# yankı
r = tt(1.9); ir = np.column_stack([fil(rng.standard_normal(len(r)), 180, 3800) * np.exp(-r * 3.4) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(0)); M = N + len(r); out = kuru + .55 * np.column_stack([np.fft.irfft(np.fft.rfft(yas[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] for c in (0, 1)])
out *= z((0, 1), (43.2, 1), (44, 0))[:, None]; out *= .8 / np.abs(out).max()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', 'out/mix.wav'], input=out.astype(np.float32).tobytes(), check=True)
