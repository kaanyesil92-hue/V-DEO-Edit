"""Enbiyâ 2-3 · Öğüt ses: müzik + efektler, score.json'daki zamanlardan."""
import json, sys, numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__))
V9 = os.environ.get('V') == '9'
S = json.load(open(os.path.join(HERE, '..', 'src', 'v9' if V9 else '.', 'score.json')))
if os.environ.get('V') == '6':   # v6 kesmeleri
    for e in S['sfx']:
        if e['k'] == 'whoosh' and abs(e['t'] - 22.502) < .01: e['t'] = 22.95
        if e['k'] == 'steps' and e['t'] < 1: e['len'] = 2.5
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

lib = {'whoosh': whoosh, 'shimmer': shimmer, 'leaf': leaf, 'pop': pop, 'snap': snap, 'ting': ting, 'tick': tick, 'bell': bell}
for e in S['sfx']:
    k = e['k']
    x = steps(e['len']) if k == 'steps' else whisper(e['len']) if k == 'whisper' else lib[k]()
    at(sfx, e['t'], x)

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
    nn = int(1.2 * SR); tq = T(nn)
    x = (np.sin(2 * np.pi * note(m) * tq) + 0.35 * np.sin(4 * np.pi * note(m) * tq) * np.exp(-tq / 0.08)) * np.exp(-tq / d) * np.clip(tq / 0.004, 0, 1)
    at(mus, t0, x * g)
if V9:   # v9: merak, telefon koyu, kaybolma tenha, çıkış yolu sıcak, kalabalık hafif, âyet yalın, hatırlatma umutlu, sorudan sonra sessizlik
    c = S['cek']; M = S['music']; s0, s1 = M['silence']
    pad(0.0, c['telefon'] + .5, [[50, 57, 62, 65], [46, 53, 58, 62]], sec=3.0, g=0.10)
    for i, m in enumerate([74, 77, 81]): pluck(0.4 + i * 0.5, m, 0.05, 0.6)
    a, b = c['telefon'] + 1.2, c['dalgin'] + .2; n = int((b - a + .6) * SR); t = T(n)
    at(mus, a, sum(np.sin(2 * np.pi * note(mm) * (1 - 0.03 * t / (b - a)) * t) for mm in (43, 50, 55)) * .05 * np.clip(t / .4, 0, 1) * np.clip((b - a + .6 - t) / .8, 0, 1))
    pad(c['dalgin'] - .3, c['kopru'] + .3, [[45, 52, 57, 60], [41, 48, 53, 57]], sec=2.8, g=0.10)
    pad(c['kopru'], c['oyun'] + .6, [[48, 55, 60, 64, 67], [53, 60, 64, 69], [55, 62, 67, 71]], sec=2.9, g=0.11)
    for i, m in enumerate([72, 76, 79, 84]): pluck(c['kopru'] + .4 + i * .62, m, .04, .7)
    for i, m in enumerate([76, 79, 84, 88]): pluck(c['kopru'] + S['isik'] + .1 + i * .3, m, .045, .9)
    a, b = c['oyun'], c['ayet']; k = 0; t0 = a
    while t0 < b - .2: pluck(t0, [67, 71, 74, 71, 69, 72, 76, 72][k % 8], .04 * min(1, (t0 - a) / .5 + .2, (b - t0) / 1.0)); k += 1; t0 += .375
    pad(a, b + .4, [[55, 62, 67, 71], [53, 60, 65, 69]], sec=2.2, g=0.06)
    pad(c['ayet'] + .2, c['kosu'] + .5, [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]], sec=5.0, g=0.10)
    pad(c['kosu'], c['hatirla'] + .4, [[45, 52, 57, 60], [43, 50, 55, 59]], sec=2.5, g=0.10)
    pad(c['hatirla'], s0 + .3, [[48, 55, 60, 64, 67], [53, 60, 64, 69]], sec=2.9, g=0.11)
    pad(s1, S['duration'], [[57, 60, 64, 69]], sec=2.9, g=0.11)
else:
    sc = S['scenes']; M = S['music']
    # kanca + öğüt: merak uyandıran yumuşak pad, tek tük çan notası
    pad(0.0, M['playful'][0] + 0.6, [[50, 57, 62, 65], [46, 53, 58, 62]], sec=3.0, g=0.10)
    for i, m in enumerate([74, 77, 81]): pluck(0.4 + i * 0.5, m, 0.05, 0.6)
    pluck(S['captions'][1]['k'][0], 86, 0.05, 0.9)
    # oyun: davulsuz, hafif "pizzicato" (80 BPM sekizlik), majör
    a, b = M['playful']; beat = 60 / 80 / 2
    seq = [67, 71, 74, 71, 69, 72, 76, 72, 67, 71, 74, 79, 76, 74, 72, 71]
    k = 0; t0 = a
    while t0 < b - 0.2:
        fade = min(1, (t0 - a) / 0.8, (b - t0) / 1.0)
        pluck(t0, seq[k % len(seq)], 0.045 * fade); k += 1; t0 += beat
    pad(a, b + 0.4, [[55, 62, 67, 71], [53, 60, 65, 69], [52, 59, 64, 67], [50, 57, 62, 66]], sec=2.4, g=0.07)
    # yavaş çekim: derin, yarım tonda kayan pad
    a, b = M['slow']; n = int((b - a + 0.6) * SR); t = T(n)
    dr = sum(np.sin(2 * np.pi * note(mm) * (1 - 0.03 * t / (b - a)) * t) for mm in (43, 50, 55)) * 0.05
    at(mus, a, dr * np.clip(t / 0.4, 0, 1) * np.clip((b - a + 0.6 - t) / 0.8, 0, 1))
    # çıkış + sınav: sıcak pad; sessizlik penceresinde tamamen susar
    pad(M['slow'][1] - 0.2, M['silence'][0] + 0.2, [[48, 55, 60, 64], [53, 60, 65, 69], [55, 62, 67, 71]], sec=2.6, g=0.10)
    pad(M['silence'][1], sc['ayet'][0] + 0.8, [[48, 55, 60, 64, 67], [53, 60, 64, 69]], sec=2.4, g=0.10)
    # âyet sonrası: çok yumuşak, yavaş pad; fısıltı: koyu; son: sakin
    pad(sc['ayet'][0] + 0.2, sc['fisilti'][0] + 0.6, [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]], sec=5.0, g=0.10)
    pad(sc['fisilti'][0], sc['end'][0] + 0.5, [[45, 48, 52], [44, 48, 51]], sec=1.4, g=0.09)
    pad(sc['end'][0], S['duration'], [[57, 60, 64, 69], [53, 57, 60, 65]], sec=2.2, g=0.09)
tq = T(N)
gate = np.ones(N)
M = S['music']; s0, s1 = M['silence']
gate *= 1 - np.clip((tq - (s0 - 0.25)) / 0.25, 0, 1) * np.clip(((s1 + 0.1) - tq) / 0.1, 0, 1)
if 'tilavet' in M:   # tilavet sırasında müzik tamamen susar
    a0, a1 = M['tilavet']
    gate *= np.clip((a0 - 0.1 - tq) / 0.6, 0, 1) + np.clip((tq - (a1 + 0.4)) / 1.2, 0, 1)
mus *= np.clip(gate, 0, 1)
bed = mus + sfx * 0.8

# ---------- SES (Cem) ----------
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
BED_DB = float(os.environ.get('BED_DB', '-11'))   # anlatım yokken müzik daha önde; anlatım gelince -13
bed *= (0.12 * 10 ** (BED_DB / 20)) / brms
bed *= 1 - 0.45 * duck
mix = voice + bed
mix /= max(1.0, np.abs(mix).max() / 0.95)
st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav')
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out)
