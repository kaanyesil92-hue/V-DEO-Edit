"""Enbiyâ 4 · Fark ettin mi? ses: müzik + efektler, score.json'daki zamanlardan."""
import json, sys, numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, '..', 'src', 'score.json')))
SR = 48000
DUR = S['duration']
N = int(SR * DUR)
rng = np.random.default_rng(23)
mus = np.zeros(N); sfx = np.zeros(N)

def T(n): return np.arange(n) / SR
def at(buf, t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N: buf[i:j] += x[:j - i] * g
def env(n, a=0.005, r=None):
    t = T(n); e = np.clip(t / a, 0, 1)
    if r: e *= np.exp(-t / r)
    return e
def note(m): return 440 * 2 ** ((m - 69) / 12)
def sq(f, t, duty=0.5): return np.where((t * f) % 1 < duty, 1.0, -1.0)
def tri(f, t): return 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
def lp(x, a):  # one-pole lowpass
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y
def noise(n): return rng.standard_normal(n)

# ---------- SFX ----------
def stamp():
    n = int(0.5 * SR); t = T(n)
    return np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t / 0.12) * 1.2 + lp(noise(n), 0.2) * np.exp(-t / 0.03) * 0.8
def rewind():
    n = int(0.65 * SR); t = T(n)
    f = 1800 - 1300 * (t / 0.65)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + noise(n) * 0.15) * np.sin(np.pi * t / 0.65) * (0.6 + 0.4 * sq(14, t))
def coin():
    n = int(0.22 * SR); t = T(n)
    f = np.where(t < 0.07, note(83), note(88))
    return sq(f, t, 0.25) * np.exp(-t / 0.12) * 0.35
def glass():
    n = int(1.0 * SR); t = T(n)
    x = noise(n); x = x - lp(x, 0.3)
    x *= np.exp(-t / 0.08)
    for k in range(14):
        f = 2000 + rng.random() * 5000; d = rng.random() * 0.25
        x += np.where(t > d, np.sin(2 * np.pi * f * (t - d)) * np.exp(-(t - d) / 0.12), 0) * 0.25
    return x * 0.7
def horn(l=0.35):
    n = int(l * SR); t = T(n)
    x = (sq(415, t, 0.4) + sq(523, t, 0.4)) * 0.5
    return lp(x, 0.25) * env(n, 0.01) * np.clip((l - t) / 0.03, 0, 1) * 0.45
def lose():
    n = int(0.45 * SR); t = T(n)
    f = 620 * (0.35 ** (t / 0.45))
    return sq(f, t, 0.5) * np.exp(-t / 0.3) * 0.22
def siren(l):
    n = int(l * SR); t = T(n)
    f = 950 + 330 * np.sin(2 * np.pi * t / 1.4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.28 * np.clip(t / 0.4, 0, 1)
def freeze():
    n = int(1.2 * SR); t = T(n)
    x = lp(noise(n), 0.05) * (t / 1.2) ** 2 * 1.5
    return x + np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.8) * 0.6
def crash():
    n = int(2.5 * SR); t = T(n)
    boom = np.sin(2 * np.pi * (55 - 20 * t) * t) * np.exp(-t / 0.35) * 1.4
    nz = noise(n); body = lp(nz, 0.35) * np.exp(-t / 0.25) * 1.2
    metal = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (0.3 + rng.random() * 0.5)) for f in [310, 487, 733, 1190, 1650]) * 0.18
    deb = np.zeros(n)
    for k in range(10):
        d = 0.15 + rng.random() * 1.2; i = int(d * SR); m = int(0.05 * SR)
        deb[i:i + m] += noise(m) * np.exp(-T(m) / 0.012) * 0.3
    return boom + body + metal + deb
def chime():
    n = int(1.4 * SR); t = T(n)
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(note(84), 1), (note(91), 0.4), (note(96), 0.2)]) * np.exp(-t / 0.5) * 0.18
def bell():
    n = int(2.5 * SR); t = T(n)
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(note(76), 1), (note(83), 0.5), (note(88), 0.3), (note(95), 0.15)]) * np.exp(-t / 0.9) * 0.22

def boom8():
    n = int(0.6 * SR); t = T(n)
    x = np.repeat(noise(n // 40 + 1), 40)[:n]
    return (x * 0.6 + sq(60 - 30 * t, t) * 0.5) * np.exp(-t / 0.18) * 0.7
def gameover():
    out = np.zeros(int(1.0 * SR))
    for k, m in enumerate([72, 67, 64, 60]):
        n = int(0.2 * SR); t = T(n); i = int(k * 0.2 * SR)
        out[i:i + n] += sq(note(m), t, 0.5) * np.exp(-t / 0.25) * 0.22
    return out
def blip():
    n = int(0.12 * SR); t = T(n)
    return sq(note(81), t, 0.5) * np.exp(-t / 0.06) * 0.25
def sign(m=69):
    n = int(0.35 * SR); t = T(n)
    return (np.sin(2 * np.pi * note(m) * t) * 0.5 + np.sin(2 * np.pi * note(m + 7) * t) * 0.25) * np.exp(-t / 0.12) * 0.5 + lp(noise(n), 0.3) * np.exp(-t / 0.01) * 0.3
def warn():
    n = int(0.3 * SR); t = T(n)
    return sq(np.where(t < 0.12, 880, 660), t, 0.5) * np.exp(-t / 0.2) * 0.12
def snap():
    n = int(0.4 * SR); t = T(n)
    clk = noise(n) * np.exp(-t / 0.006) * 0.6
    zap = np.sin(2 * np.pi * np.cumsum(3000 - 2500 * t / 0.4) / SR) * np.exp(-t / 0.1) * 0.12
    return clk + zap
def paper():
    n = int(0.18 * SR); t = T(n)
    x = noise(n); x = x - lp(x, 0.2)
    return x * np.exp(-t / 0.03) * 0.5
def whoosh():
    n = int(0.45 * SR); t = T(n)
    return lp(noise(n), 0.08) * np.sin(np.pi * t / 0.45) ** 2 * 0.9
def thud():
    n = int(0.35 * SR); t = T(n)
    return np.sin(2 * np.pi * (110 - 60 * t) * t) * np.exp(-t / 0.09) * 0.8 + lp(noise(n), 0.15) * np.exp(-t / 0.02) * 0.3
def nocont():
    n = int(0.6 * SR); t = T(n)
    return sq(np.where(t < 0.2, 220, 165), t, 0.5) * np.exp(-t / 0.35) * 0.16
def deep():
    n = int(2.5 * SR); t = T(n)
    return (np.sin(2 * np.pi * 41 * t) + 0.5 * np.sin(2 * np.pi * 82 * t)) * np.exp(-t / 0.9) * 0.6 * np.clip(t / 0.02, 0, 1)
def rumble():
    n = int(1.6 * SR); t = T(n)
    return lp(noise(n), 0.03) * np.sin(np.pi * t / 1.6) * 1.2

def off():  # plate goes dark: soft falling two-tone
    n = int(0.42 * SR); t = T(n)
    f = np.where(t < 0.14, 784, 523)
    return np.sin(2 * np.pi * f * t) * np.exp(-((t % 0.14) / 0.09)) * 0.22 * np.clip((0.42 - t) / 0.05, 0, 1)
def beep():
    n = int(0.16 * SR); t = T(n)
    return np.sin(2 * np.pi * 988 * t) * np.clip(t / 0.005, 0, 1) * np.clip((0.16 - t) / 0.03, 0, 1) * 0.09


def shimmer():
    n = int(1.6 * SR); t = T(n)
    return sum(np.sin(2 * np.pi * note(m) * t + k) * np.exp(-((t - 0.25 * k) ** 2) / 0.05) for k, m in enumerate([86, 90, 93, 98])) * 0.05
def stone():
    n = int(0.7 * SR); t = T(n)
    return np.sin(2 * np.pi * (70 - 25 * t) * t) * np.exp(-t / 0.16) * 0.9 + lp(noise(n), 0.08) * np.exp(-t / 0.12) * 0.5
def chisel():
    n = int(0.12 * SR); t = T(n)
    return (np.sin(2 * np.pi * 2900 * t) * 0.4 + noise(n) * 0.5) * np.exp(-t / 0.012) * 0.35
def soil(l):
    n = int(l * SR); t = T(n)
    return lp(noise(n), 0.04) * np.sin(np.pi * t / l) ** 0.7 * 0.8 + (noise(n) - lp(noise(n), 0.3)) * np.sin(np.pi * t / l) * 0.05
def knock():
    n = int(0.2 * SR); t = T(n)
    return np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.04) * 0.5 + lp(noise(n), 0.3) * np.exp(-t / 0.01) * 0.25
def ting():
    n = int(1.0 * SR); t = T(n)
    return (np.sin(2 * np.pi * note(88) * t) + 0.4 * np.sin(2 * np.pi * note(95) * t)) * np.exp(-t / 0.35) * 0.12
def turn():
    n = int(0.25 * SR); t = T(n)
    return sum(noise(n) * np.exp(-np.maximum(t - d, 0) / 0.006) * (t >= d) for d in (0, 0.07, 0.14)) * 0.25
def shutter():
    n = int(0.16 * SR); t = T(n); x = noise(n) - lp(noise(n), 0.4)
    return (x * np.exp(-t / 0.008) + x * np.exp(-np.maximum(t - 0.07, 0) / 0.01) * (t >= 0.07)) * 0.35

def crack():
    n = int(0.7 * SR); t = T(n); x = np.zeros(n); r = np.random.default_rng(77)
    for d in np.sort(r.uniform(0, 0.32, 9)):
        k = int(d * SR); m = min(n - k, int(0.03 * SR)); tt = T(m); b = noise(m); b = b - lp(b, 0.35)
        x[k:k + m] += b * np.exp(-tt / 0.004) * r.uniform(0.3, 0.7)
    return x * 0.6 + stone() * 0.35


def steps(l):
    n = int(l * SR); x = np.zeros(n); t0 = 0.0
    while t0 < l - 0.1:
        m = int(0.07 * SR); k = int(t0 * SR); b = noise(m); b = b - lp(b, 0.25)
        x[k:k + m] += b * np.exp(-T(m) / 0.018) * (0.25 + 0.1 * rng.random())
        t0 += 0.26 + rng.random() * 0.06
    return x * np.clip(T(n) / 0.3, 0, 1) * np.clip((l - T(n)) / 0.4, 0, 1)
def leaf():
    n = int(0.9 * SR); t = T(n); x = noise(n); x = x - lp(x, 0.15)
    return x * np.sin(np.pi * t / 0.9) ** 2 * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))) * 0.12
def pop():
    n = int(0.16 * SR); t = T(n)
    return np.sin(2 * np.pi * (520 + 900 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.04) * 0.35
def tick():
    n = int(0.08 * SR); t = T(n)
    return (np.sin(2 * np.pi * 2400 * t) * 0.5 + noise(n) * 0.3) * np.exp(-t / 0.008) * 0.45
def whisper(l):
    n = int(l * SR); t = T(n); x = noise(n); x = x - lp(x, 0.35); x = lp(x, 0.6)
    g = np.zeros(n)
    for d in (0.05, 0.4, 0.62, 1.0, 1.3, 1.55):
        g += np.exp(-((t - d) ** 2) / 0.012)
    return x * g * 0.1


def scratch(l):
    n = int(l * SR); x = np.zeros(n); t0 = 0.0
    while t0 < l - 0.15:
        m = int(rng.uniform(0.08, 0.22) * SR); k = int(t0 * SR); b = noise(m); b = b - lp(b, 0.5)
        tt = T(m); x[k:k + m] += b * np.sin(np.pi * tt / tt[-1]) * 0.12
        t0 += rng.uniform(0.12, 0.3)
    return x
def page():
    n = int(0.45 * SR); t = T(n); x = noise(n); x = x - lp(x, 0.2)
    return x * np.sin(np.pi * t / 0.45) ** 3 * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 14 * t))) * 0.35
def slide():
    n = int(0.75 * SR); t = T(n)
    return lp(noise(n), 0.12) * np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 1.5 * 0.5
def blip():
    n = int(0.18 * SR); t = T(n)
    return np.sin(2 * np.pi * note(84) * t) * np.exp(-t / 0.06) * 0.2

def key():   # telefon klavyesi: çok yumuşak dokunuş
    n = int(0.06 * SR); t = T(n)
    return (np.sin(2 * np.pi * (rng.uniform(900, 1250)) * t) * .5 + lp(noise(n), .3) * .8) * np.exp(-t / 0.009) * 0.4
def wind(l):
    n = int(l * SR); t = T(n); x = lp(noise(n), .035)
    return x * (.55 + .45 * np.sin(2 * np.pi * t / 2.7 + 1)) * np.clip(t / .8, 0, 1) * np.clip((l - t) / .06, 0, 1) * .55
def rev():   # geri sarma: yükselen, yumuşak ters nefes
    n = int(0.62 * SR); t = T(n); e = (t / .62) ** 2.2 * np.clip((.62 - t) / .03, 0, 1)
    return (lp(noise(n), .16) * .9 + .10 * np.sin(2 * np.pi * np.cumsum(260 + 520 * t / .62) / SR)) * e * .8
lib = {'key': key, 'rev': rev, 'tick': tick, 'whoosh': whoosh, 'shimmer': shimmer, 'pop': pop, 'ting': ting, 'bell': bell, 'page': page, 'blip': blip, 'slide': slide}
for e in S['sfx']:
    k = e['k']
    x = scratch(e['len']) if k == 'scratch' else whisper(e['len']) if k == 'whisper' else wind(e['len']) if k == 'wind' else lib[k]()
    if e.get('far'):   # uzaktan: tizleri kıs, yankı ekle
        x = lp(x, 1 - .8 * e['far']); y = np.zeros(len(x) + int(.6 * SR)); y[:len(x)] += x
        for q in range(1, 5): i = int(q * .11 * SR); y[i:i + len(x)] += x * .5 ** q
        x = y
    at(sfx, e['t'], x, e.get('g', 1.0))

# ---------- MUSIC (davulsuz, yumuşak) ----------
def pad(t0, t1, chords, sec=4.0, g=0.08):
    n = int((t1 - t0) * SR); t = T(n); x = np.zeros(n)
    for k in range(int((t1 - t0) / sec) + 1):
        ch = chords[k % len(chords)]; s = k * sec
        m = (t >= s - 0.6) & (t < s + sec + 1.2); tt = t[m] - s
        e = np.clip((tt + 0.6) / 1.2, 0, 1) * np.clip((sec + 1.2 - tt) / 1.5, 0, 1)
        for mm in ch:
            for det in (-0.1, 0.1):
                x[m] += e * np.sin(2 * np.pi * note(mm) * (1 + det / 100) * tt) * g / len(ch)
    fe = np.clip(t / 0.8, 0, 1) * np.clip((t1 - t0 - t) / 1.0, 0, 1)
    at(mus, t0, x * fe)
def pluck(t0, m, g=0.06, d=0.35):
    nn = int(1.4 * SR); tq = T(nn)
    x = (np.sin(2 * np.pi * note(m) * tq) + 0.3 * np.sin(4 * np.pi * note(m) * tq) * np.exp(-tq / 0.1)) * np.exp(-tq / d) * np.clip(tq / 0.004, 0, 1)
    at(mus, t0, x * g)
sc = S['scenes']; M = S['music']
def drone(a, b, m=38, g=.07):
    n = int((b - a) * SR); t = T(n)
    at(mus, a, (np.sin(2 * np.pi * note(m) * t) + .4 * np.sin(2 * np.pi * note(m + 7) * t)) * g * (.85 + .15 * np.sin(2 * np.pi * t / 4)) * np.clip(t / .25, 0, 1) * np.clip((b - a - t) / .8, 0, 1))
def arp(a, b, seq, step, g):
    k = 0; t0 = a
    while t0 < b:
        pluck(t0, seq[k % len(seq)], g * min(1, (b - t0) / 1.5 + .2), .7); k += 1; t0 += step
# kanca + ekran: koyu ama meraklı
drone(0, 9.2); pad(0, 9.2, [[50, 53, 57, 62], [46, 50, 53, 58], [48, 53, 57, 60]], sec=3.2, g=.09)
pluck(.5, 86, .06, .9); pluck(.8, 81, .04, .8); arp(4.4, 7.4, [62, 65, 69, 74], .5, .03); arp(7.8, 9.2, [77, 74, 69, 65, 62], .28, .032)
# o gece: çok alçak
drone(8.8, 13.45, 38, .09); pad(9.0, 13.45, [[50, 53, 57], [49, 52, 57]], sec=2.4, g=.07)
# soru: tam sessizlik. âyet: gün doğumu, açılan sıcak akorlar
pad(16.0, 27.2, [[53, 60, 65, 69], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]], sec=2.9, g=.13)
# kısılan ses → sessizlik → tek tek, yalın notalar
for t0, m in ((28.5, 69), (29.2, 74), (30.2, 77), (31.9, 74), (33.1, 72), (35.0, 69), (35.6, 74)): pluck(t0, m, .055, 1.2)
pad(28.6, 36.9, [[50, 57, 62], [46, 53, 58], [53, 57, 60]], sec=2.8, g=.07)
# şehir + âyet 110
pad(36.4, 43.4, [[53, 60, 65, 69], [48, 55, 60, 64], [46, 53, 58, 62]], sec=2.4, g=.12)
for t0, m in ((37.0, 77), (38.8, 84), (40.4, 81), (41.8, 89)): pluck(t0, m, .05, 1.1)
# geri sarma: merak
drone(43.2, 46.8, 38, .07); arp(43.3, 46.4, [62, 65, 69, 74, 77, 81], .26, .03); pad(43.2, 48.9, [[50, 57, 62], [46, 53, 58, 62]], sec=2.8, g=.075)
# sonuç: ısınan, açılan
pad(48.6, 55.0, [[53, 60, 65, 69], [48, 55, 60, 64], [46, 53, 58, 65]], sec=2.2, g=.125)
for t0, m in ((49.0, 77), (50.3, 81), (51.9, 84), (52.6, 89), (53.7, 86)): pluck(t0, m, .05, 1.2)
pad(54.4, S['duration'], [[53, 57, 60, 65], [50, 53, 57, 62]], sec=1.8, g=.10)
tq = T(N)
gate = np.interp(tq, *zip(*M['vol']))   # "sesini kısarsın": müzik gerçekten kısılır
gate[(tq > 24.3) & (tq < 27.1)] **= 1.6
hs = np.ones(N)
for q0, q1 in M['silence']: hs *= np.clip(np.clip((q0 - tq) / .12, 0, 1) + np.clip((tq - (q1 - .02)) / .05, 0, 1), 0, 1)
gate *= hs; sfx *= hs
if 'tilavet' in M:   # tilavet sırasında müzik tamamen susar
    a0, a1 = M['tilavet']
    gate *= np.clip((a0 - 0.1 - tq) / 0.6, 0, 1) + np.clip((tq - (a1 + 0.4)) / 1.2, 0, 1)
mus *= np.clip(gate, 0, 1)
bed = mus + sfx * 0.8

# ---------- SES (şimdilik yalnız tilavet) ----------
import subprocess
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, '..', path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
voice = np.zeros(N); duck = np.zeros(N)
for c in S['vo']:
    src = load(c['file'])
    seg = src[int(c['a'] * SR):min(len(src), int(c['b'] * SR))].copy(); L = len(seg)
    f = int(0.02 * SR); seg[:f] *= np.linspace(0, 1, f); f = int(0.12 * SR); seg[-f:] *= np.linspace(1, 0, f)
    j = int(c['at'] * SR); k = min(N, j + L)
    voice[j:k] += seg[:k - j]; duck[max(0, j - int(0.15 * SR)):min(N, k + int(0.25 * SR))] = 1
kn = int(0.2 * SR); duck = np.convolve(duck, np.ones(kn) / kn, mode='same')
act = np.abs(voice) > 1e-4
if act.any():
    vrms = np.sqrt(np.mean(voice[act] ** 2)); voice *= 0.12 / vrms
nz = np.abs(bed) > 1e-5
brms = np.sqrt(np.mean(bed[nz] ** 2)) + 1e-9
BED_DB = float(os.environ.get('BED_DB', '-8'))   # anlatım yokken müzik daha önde; anlatım gelince -13
bed *= (0.12 * 10 ** (BED_DB / 20)) / brms
bed *= 1 - 0.45 * duck
mix = voice + bed
mix /= max(1.0, np.abs(mix).max() / 0.95)
st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav')
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out)
