"""Enbiyâ 4 · Halka ses: davulsuz müzik + efektler, score.json zamanlarından. Konuşma yok."""
import json, sys, numpy as np, wave, os
HERE = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(os.path.join(HERE, '..', 'src', 'score.json')))
SR = 48000; N = int(SR * S['duration']); rng = np.random.default_rng(23); mus = np.zeros(N); sfx = np.zeros(N)
def T(n): return np.arange(n) / SR
def at(buf, t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N: buf[i:j] += x[:j - i] * g
def note(m): return 440 * 2 ** ((m - 69) / 12)
from scipy.signal import lfilter
def lp(x, a): return lfilter([a], [1, a - 1], x)
def noise(n): return rng.standard_normal(n)
def whoosh():
    n = int(0.45 * SR); t = T(n)
    return lp(noise(n), 0.08) * np.sin(np.pi * t / 0.45) ** 2 * 0.9
def ting():
    n = int(1.0 * SR); t = T(n)
    return (np.sin(2 * np.pi * note(88) * t) + 0.4 * np.sin(2 * np.pi * note(95) * t)) * np.exp(-t / 0.35) * 0.12
def bell():
    n = int(2.5 * SR); t = T(n)
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(note(76), 1), (note(83), 0.5), (note(88), 0.3), (note(95), 0.15)]) * np.exp(-t / 0.9) * 0.22

YILNOTA = [62, 65, 69, 72, 74, 77, 81, 84]; _y = [0]
def pluk():   # her yıl halkası: yumuşak ahşap tını, giderek tizleşir
    m = YILNOTA[min(7, _y[0] // 3)] + (0, 3, 5)[_y[0] % 3] * (0 if _y[0] % 3 == 0 else 1); _y[0] += 1; n = int(.7 * SR); t = T(n)
    return (np.sin(2 * np.pi * note(m) * t) + .35 * np.sin(2 * np.pi * note(m) * 3.93 * t) * np.exp(-t / .03)) * np.exp(-t / .16) * np.clip(t / .002, 0, 1) * .30
def damla():
    n = int(.9 * SR); t = T(n); f = 620 + 900 * (1 - np.exp(-t / .035)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06) * np.clip(t / .003, 0, 1)
    y = x.copy()
    for k in range(1, 6): i = int(k * .095 * SR); y[i:] += x[:-i] * .42 ** k
    return y * .5
def pof():
    n = int(.4 * SR); t = T(n); return lp(noise(n), .10) * np.exp(-((t - .10) / .055) ** 2) * 1.3 + lp(noise(n), .3) * np.exp(-np.abs(t - .17) / .02) * .25
def yonga():
    n = int(.12 * SR); t = T(n); f = rng.uniform(1100, 1900); return (np.sin(2 * np.pi * f * t) * .4 + lp(noise(n), .35) * .5) * np.exp(-t / .014) * .35
def tok():
    n = int(.4 * SR); t = T(n); return (np.sin(2 * np.pi * 233 * t) * np.exp(-t / .07) + .4 * np.sin(2 * np.pi * 611 * t) * np.exp(-t / .03) + lp(noise(n), .2) * np.exp(-t / .008) * .3) * np.clip(t / .002, 0, 1) * .5
def kalp():   # göğüsten duyulan iki vuruş; telefon hoparlöründe de duyulsun diye 110-160 Hz katmanı var
    n = int(.6 * SR); t = T(n); x = np.zeros(n)
    for d, g, f in ((0, 1, 58), (.17, .72, 72)): u = np.clip(t - d, 0, None); x += g * (t >= d) * np.clip(u / .012, 0, 1) * (np.sin(2 * np.pi * f * u) * np.exp(-u / .07) + .7 * np.sin(2 * np.pi * f * 2.1 * u) * np.exp(-u / .045) + lp(noise(n), .03) * np.exp(-u / .03) * .8)
    return x * .62
def yaprak():
    n = int(1.0 * SR); t = T(n); x = noise(n); x = lp(x - lp(x, .12), .55); g = sum(np.exp(-((t - rng.uniform(.1, .85)) / .035) ** 2) * rng.uniform(.3, 1) for _ in range(12)); return x * g * np.sin(np.pi * t) * .22
def yagmur(l):
    n = int(l * SR); t = T(n); x = noise(n); x = lp(x - lp(x, .08), .4) * .16
    for _ in range(int(l * 42)):
        i = int(rng.random() ** .8 * (n - 4000)); m = 3000; q = T(m); x[i:i + m] += np.sin(2 * np.pi * rng.uniform(1300, 3600) * q) * np.exp(-q / .008) * rng.uniform(.03, .16)
    return x * np.clip(t / 1.1, 0, 1) * np.clip((l - t) / .5, 0, 1)
def torna(l):
    n = int(l * SR); t = T(n); v = (1 - t / l) ** 1.3; f = 24 + 62 * v; ph = np.cumsum(f) / SR; return (np.sin(2 * np.pi * ph) * .25 + np.sin(4 * np.pi * ph) * .2 + lp(noise(n), .12) * (.6 + .4 * np.sin(2 * np.pi * ph / 4)) * .8) * v ** .6 * np.clip(t / .15, 0, 1) * .55
def ruzgar(l):
    n = int(l * SR); t = T(n); x = lp(noise(n), .03); return x * (.55 + .45 * np.sin(2 * np.pi * t / 3.1 + 1)) * np.clip(t / 1, 0, 1) * np.clip((l - t) / .9, 0, 1) * .9
lib = dict(pluk=pluk, damla=damla, pof=pof, yonga=yonga, tok=tok, kalp=kalp, yaprak=yaprak, whoosh=whoosh, ting=ting, bell=bell); uz = dict(yagmur=yagmur, torna=torna, ruzgar=ruzgar)
for e in S['sfx']: at(sfx, e['t'], uz[e['k']](e['len']) if 'len' in e else lib[e['k']](), e.get('g', 1.))

# ---------- MÜZİK (davulsuz, yumuşak) ----------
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
def drone(a, b, m=38, g=.07):
    n = int((b - a) * SR); t = T(n)
    at(mus, a, (np.sin(2 * np.pi * note(m) * t) + .4 * np.sin(2 * np.pi * note(m + 7) * t)) * g * (.85 + .15 * np.sin(2 * np.pi * t / 4)) * np.clip(t / .25, 0, 1) * np.clip((b - a - t) / .8, 0, 1))
def arp(a, b, seq, step, g):
    k = 0; t0 = a
    while t0 < b:
        pluck(t0, seq[k % len(seq)], g * min(1, (b - t0) / 1.5 + .2), .7); k += 1; t0 += step
# kanca + halkalar: meraklı, sıcak
pad(0, 10.8, [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], sec=2.7, g=.12); drone(0, 4.2, 38, .05)
for t0, m in ((.2, 81), (.9, 77), (1.6, 74), (2.6, 81), (3.3, 84)): pluck(t0, m, .05, 1.0)
# su: gökyüzü kararır
pad(10.4, 16.8, [[50, 53, 57, 62], [46, 50, 53, 58], [48, 51, 55, 60]], sec=2.2, g=.11); arp(11.0, 13.0, [86, 81, 77, 74], .38, .025)
# tabak: çözülür
pad(16.5, 22.8, [[53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65]], sec=2.1, g=.12)
for t0, m in ((18.2, 77), (18.9, 81), (19.4, 84), (20.6, 81), (21.5, 77)): pluck(t0, m, .05, 1.0)
# kalp: müzik çekilir, atış duyulur
pad(22.4, 29.2, [[50, 57, 62], [46, 53, 58]], sec=3.4, g=.065)
# dört alâmet: birikir
arp(29.1, 31.2, [62, 65, 69, 74, 77, 81], .26, .04); pad(29.0, 34.0, [[46, 53, 58, 62], [53, 60, 65, 69]], sec=2.3, g=.13); pluck(31.3, 89, .06, 1.4)
# gece: yalın, alçak
drone(34.3, 41.2, 38, .06); pad(34.6, 41.4, [[50, 53, 57], [49, 52, 57]], sec=3.2, g=.07)
for t0, m in ((35.2, 74), (36.2, 69), (37.9, 73), (39.4, 74)): pluck(t0, m, .045, 1.2)
# gün: açılır (filiz, ağaç, kütük)
pad(41.0, 47.8, [[53, 60, 65, 69], [48, 55, 60, 67], [46, 53, 58, 65], [53, 57, 60, 65]], sec=1.75, g=.15); arp(42.9, 44.8, [65, 69, 72, 77, 81, 84], .22, .035)
for t0, m in ((41.6, 77), (45.0, 84), (45.7, 81), (46.4, 77)): pluck(t0, m, .055, 1.2)
# meal: sade ve sıcak
pad(47.5, 54.8, [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62]], sec=2.5, g=.13)
# son
pad(54.4, S['duration'], [[48, 55, 60, 64], [53, 57, 60, 65], [53, 60, 65, 69]], sec=2.0, g=.13)
for t0, m in ((55.0, 77), (55.6, 81), (56.3, 84), (57.6, 89)): pluck(t0, m, .055, 1.3)
tq = T(N); hs = np.ones(N)
for q0, q1 in S['music']['sus']: hs *= np.clip(np.clip((q0 - tq) / .25, 0, 1) + np.clip((tq - q1) / .3, 0, 1), 0, 1)
son = np.clip((S['duration'] - tq) / .35, 0, 1); bed = (mus * hs + sfx * 1.15) * son
nz = np.abs(bed) > 1e-5; bed *= .06 / (np.sqrt(np.mean(bed[nz] ** 2)) + 1e-9); bed = np.tanh(bed * 1.1) / 1.1; bed /= max(1., np.abs(bed).max() / .95); st = np.stack([bed, bed], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav'); w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def db(x): return round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
g = .06 / 1; print({k: (db((mus * hs)[int(a * SR):int(b * SR)]), db(sfx[int(a * SR):int(b * SR)] * 1.15), db(bed[int(a * SR):int(b * SR)])) for k, (a, b) in S['scenes'].items()})
