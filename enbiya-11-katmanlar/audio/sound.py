"""Enbiyâ 11 · Toprağın altındakiler ses: müzik + efektler, score.json'daki zamanlardan."""
import json, sys, numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, '..', 'src', 'score.json')))
SR = 48000
DUR = S['duration']
N = int(SR * DUR)
rng = np.random.default_rng(11)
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

lib = {'crack': crack, 'deep': lambda: deep() * 0.45, 'thud': thud, 'chime': chime, 'whoosh': whoosh, 'rumble': rumble, 'bell': bell, 'shimmer': shimmer,
       'stone': lambda: stone() * 0.6, 'chisel': chisel, 'knock': knock, 'ting': ting, 'turn': turn, 'shutter': shutter}
for e in S['sfx']:
    x = soil(e['len']) if e['k'] == 'soil' else lib[e['k']]()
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
sc = S['scenes']
M = S['music']
tt = np.arange(N) / SR
def motif(t0, notes, step=0.55, g=0.05):
    for i, m in enumerate(notes):
        nn = int(1.4 * SR); tq = T(nn)
        at(mus, t0 + i * step, np.sin(2 * np.pi * note(m) * tq) * np.exp(-tq / 0.5) * g * np.clip(tq / 0.01, 0, 1))
# 1–2 merak + toprak altı: gergin, davulsuz drone + minör pad + yükselen gerilim
a, b = 0.0, M['tenseEnd']; n = int((b - a) * SR); t = T(n)
drone = (np.sin(2 * np.pi * note(38) * t) + 0.5 * np.sin(2 * np.pi * note(45) * t)) * 0.06 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 5))
pulse_ = 0.75 + 0.25 * np.sin(2 * np.pi * t * 1.6) ** 2   # hafif nabız (davul değil, genlik dalgası)
at(mus, a, drone * pulse_ * np.clip(t / 0.3, 0, 1) * np.clip((b - a - t) / 0.6, 0, 1))
pad(0.0, M['tenseEnd'] + 0.4, [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 63], [45, 52, 57, 61]], sec=3.2, g=0.10)
motif(0.3, [74, 77, 81, 79], step=0.45)
# 3 yeni topluluklar: aydınlanan majör pad
pad(sc['yeni'][0] - 0.3, sc['ibret'][0] + 0.6, [[53, 60, 65, 69], [55, 62, 67, 71]], sec=2.6, g=0.10)
motif(sc['yeni'][0] + 2.0, [72, 76, 79, 84], step=0.35, g=0.04)
# 4 ibret: sakin pad; "ama" ile susar, sonra düşündürücü minör
pad(sc['ibret'][0], M['hush'][0] + 0.2, [[57, 60, 64], [53, 57, 60]], sec=2.8, g=0.10)
pad(M['hush'][1], sc['ayet'][0] + 0.8, [[45, 52, 57, 60], [41, 48, 53, 57]], sec=3.0, g=0.10)
# 5 âyet + son: çok yumuşak, yavaş pad
pad(sc['ayet'][0] + 0.2, S['duration'], [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]], sec=5.0, g=0.10)
# tilavet sırasında müzik tamamen susar (0,6 sn önce kısılır, 0,4 sn sonra yavaşça döner)
if 'tilavet' in S:
    tt_ = T(N); a0, a1 = S['tilavet']['t0'], S['tilavet']['t1']
    gate = np.clip((a0 - 0.1 - tt_) / 0.6, 0, 1) + np.clip((tt_ - (a1 + 0.4)) / 1.2, 0, 1)
    mus *= np.clip(gate, 0, 1)
bed = mus + sfx * 0.75

# ---------- VOICE ----------
import subprocess
def load(path, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, '..', path), *af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
SRC = {}
def source(path, tempo=1.0):
    key = (path, tempo)
    if key not in SRC:
        x = load(path, tempo)
        if path != S['voFile']:  # yeni kayıtları eski kaydın ortalama seviyesine eşitle
            ref = source(S['voFile'])
            r = lambda y: np.sqrt(np.mean(y[np.abs(y) > 0.02] ** 2))
            x = x * (r(ref) / r(x))
        SRC[key] = x
    return SRC[key]
voice = np.zeros(N); duck = np.zeros(N)
for c in S['vo']:
    tp = c.get('tempo', 1.0); src = source(c.get('file', S['voFile']), tp)
    i0, i1 = int(c['a'] / tp * SR), min(len(src), int(c['b'] / tp * SR))
    seg = src[i0:i1].copy(); L = len(seg); f = int(0.015 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    if c.get('fx') == 'inner':  # iç ses: kısık, yumuşak, hafif yankı
        dry = lp(seg, 0.35) * 0.8
        tail = int(0.6 * SR); out_ = np.concatenate([dry, np.zeros(tail)]); wet = lp(dry, 0.2)
        for d, g in [(0.083, 0.30), (0.131, 0.22), (0.197, 0.16), (0.271, 0.10), (0.37, 0.06)]:
            k_ = int(d * SR); out_[k_:k_ + len(wet)] += wet * g
        seg = out_; L = len(seg)
    j = int(c['at'] * SR); k = min(N, j + L)
    voice[j:k] += seg[:k - j]; duck[max(0, j - int(0.15 * SR)):min(N, k + int(0.25 * SR))] = 1
# smooth duck envelope
kn = int(0.2 * SR); duck = np.convolve(duck, np.ones(kn) / kn, mode='same')
act = np.abs(voice) > 1e-4
vrms = np.sqrt(np.mean(voice[act] ** 2)); voice *= 0.12 / vrms
brms = np.sqrt(np.mean(bed ** 2)) + 1e-9
bed *= (0.12 * 10 ** (-13 / 20)) / brms          # bed ~13 dB under voice
bed *= 1 - 0.45 * duck                             # extra duck while speaking
mix = voice + bed
mix /= max(1.0, np.abs(mix).max() / 0.95)
st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav')
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print('ok', out)
