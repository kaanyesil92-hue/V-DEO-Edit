"""Enbiyâ 4 · Kâğıt kolaj ses: davulsuz müzik + kâğıt efektleri + anlatım, score.json zamanlarından."""
import json, sys, numpy as np, wave, os
from scipy.signal import butter, sosfilt, resample_poly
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
def ruzgar(l):
    n = int(l * SR); t = T(n); x = lp(noise(n), .03); return x * (.55 + .45 * np.sin(2 * np.pi * t / 3.1 + 1)) * np.clip(t / 1, 0, 1) * np.clip((l - t) / .9, 0, 1) * .9
def kay(l=.5):   # kâğıt masada kayar
    n = int(l * SR); t = T(n); x = noise(n); x = lp(x - lp(x, .10), .45); return x * np.sin(np.pi * np.clip(t / l, 0, 1) ** .7) ** 1.6 * (.7 + .3 * lp(noise(n), .004) * 12) * .42
def yirt(l=.7):   # kâğıt yırtılır: sık çıtırtı
    n = int(l * SR); t = T(n); x = noise(n); x = x - lp(x, .22); g = np.zeros(n)
    for _ in range(int(l * 130)): i = int(rng.uniform(.02, .95) * n); m = min(n - i, 700); g[i:i + m] += np.exp(-T(m) / .0035) * rng.uniform(.2, 1)
    return x * (g * .8 + .12) * np.sin(np.pi * np.clip(t / l, 0, 1)) ** .6 * .42
def pat():   # şerit yapışır
    n = int(.16 * SR); t = T(n); return (lp(noise(n), .22) * np.exp(-t / .016) * .9 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03) * .35) * np.clip(t / .001, 0, 1) * .5
def ac_():   # şemsiye açılır
    n = int(.4 * SR); t = T(n); return lp(noise(n), .09) * np.exp(-((t - .09) / .05) ** 2) * 1.6 + pat_uz(n, .13)
def pat_uz(n, d): y = np.zeros(n); p = pat(); i = int(d * SR); y[i:i + len(p)] = p[:n - i]; return y
SC, L = S['scenes'], S['L']; q = lambda k, x, g=1.: at(sfx, k, x, g)
# sahne kâğıtları ve şeritler
for ad in ('bulut', 'dost', 'hekim', 'alamet', 'asil', 'meal', 'son', 'logo'): q(SC[ad][0] - .12, kay(.6), 1.0)
for y in S['yazi']:
    for s in y['satir']: q(s['t0'] + .16, pat(), .42)
yt = L['kanca'][1][0] + .12; q(.05, yaprak(), 1.1); q(.5, yaprak(), .8); q(yt - .7, whoosh(), .8); q(yt, yirt(.85), 1.5)
for k in S['yil']: q(k, pluk(), .75)
q(L['halka'][1][0] + .1, pat(), .6); q(L['halka'][2][0] + .1, pat(), .6)
b0, b1, b2 = L['bulut']; ry = b0[0] + (b0[1] - b0[0]) * .62; q(b0[0] - .05, ruzgar(2.6), .55); q(b0[0], kay(.9), .8); q(ry, yagmur(SC['bulut'][1] - ry + .3), .85); q(b1[0] + .42, ac_(), 1.0); q(b1[1] - .2, kay(.3), .8)
d0, d1 = L['dost']; q(d0[0] + .1, tok(), .45); q(d0[1] - .05, tok(), .4); q(d1[0] + (d1[1] - d1[0]) * .36, yirt(.6), 1.4)
h0, h1 = L['hekim']; k = SC['hekim'][0] + .75
while k < SC['hekim'][1] - .3: q(k, kalp(), 1.0); k += .86
q(h1[0] + (h1[1] - h1[0]) * .42, yirt(.5), .9)
a0, a1, a2 = L['alamet']
for f in (0, .3, .55, .78): q(a0[0] - .12 + (a0[1] - a0[0]) * f + .22, pat(), 1.1)
q(a2[0] + (a2[1] - a2[0]) * .6, bell(), .7); s1, s2 = L['sinir']; son = SC['sinir'][1]
for k in (s1[0] + (s1[1] - s1[0]) * .75, s1[1] - .12, s1[1] + .12, son - .95): q(k, kay(.45), .9)
f0 = L['asil'][1][1] + .05; q(f0, yaprak(), 1.0); q(f0 + .4, yaprak(), .8); [q(f0 + .1 + i * .13, pluk(), .28) for i in range(5)]; q(L['asil'][2][0] + (L['asil'][2][1] - L['asil'][2][0]) * .35, pof(), .8)
q(SC['son'][0] + .5, yaprak(), 1.0); q(SC['son'][0] + 2.2, yaprak(), .7); q(SC['logo'][0] + .55, ting(), .8); q(S['duration'] - .55, kay(.5), 1.0)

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
# sahne sahne; süreler score.json'dan
D = S['duration']; A = lambda ad: SC[ad][0]; Z = lambda ad: SC[ad][1]
pad(0, Z('halka'), [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], sec=2.8, g=.12); drone(0, 4.2, 38, .05)
for t0, m in ((.1, 81), (.8, 77), (1.5, 74), (2.4, 81), (4.0, 84)): pluck(t0, m, .05, 1.0)
pad(A('bulut') - .4, Z('bulut'), [[50, 53, 57, 62], [46, 50, 53, 58], [48, 51, 55, 60]], sec=2.4, g=.11)
pad(A('dost') - .4, Z('dost'), [[53, 57, 60, 65], [50, 53, 57, 62]], sec=2.1, g=.11); pluck(L['dost'][0][1], 77, .05, 1.0); pluck(L['dost'][1][1], 73, .05, 1.2)
pad(A('hekim') - .3, Z('hekim'), [[50, 57, 62], [46, 53, 58]], sec=2.4, g=.06)
arp(A('alamet') + .1, L['alamet'][1][1], [62, 65, 69, 74, 77, 81], .27, .04); pad(A('alamet') - .2, L['sinir'][1][0] + .4, [[46, 53, 58, 62], [53, 60, 65, 69]], sec=2.4, g=.13); pluck(L['alamet'][2][1] - .3, 89, .06, 1.4)
drone(L['sinir'][1][0], L['sinir'][1][1] + .1, 38, .05)
# kartlar bitince sessizlik; asıl cümle yalın başlar, filizle açılır
pad(A('asil') + .3, f0 + .4, [[50, 57, 62], [48, 55, 60]], sec=2.2, g=.07)
pad(f0 - .2, Z('asil') + .2, [[53, 60, 65, 69], [48, 55, 60, 67]], sec=1.6, g=.14); pluck(f0 + .5, 77, .05, 1.2); pluck(f0 + 1.1, 84, .05, 1.2)
pad(A('meal') - .2, Z('meal') + .3, [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], sec=2.6, g=.12)
pad(A('son') - .2, D, [[46, 53, 58, 65], [48, 55, 60, 64], [53, 60, 65, 69]], sec=2.6, g=.14)
for t0, m in ((.6, 77), (1.4, 81), (2.8, 84), (4.9, 81), (5.6, 84), (6.3, 89)): pluck(A('son') + t0, m, .055, 1.3)
# ---------- ANLATIM ----------
VO = os.path.join(HERE, 'vo_kilavuz' if S['kilavuz'] else 'vo'); ses = np.zeros(N); hp = butter(2, 85, 'hp', fs=SR, output='sos')
for v in S['vo']:
    w = wave.open(os.path.join(VO, v['f'])); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    x = resample_poly(x, SR, r) if r != SR else x; x = sosfilt(hp, x); m = np.abs(x) > .02; x *= .13 / (np.sqrt(np.mean(x[m] ** 2)) + 1e-9); at(ses, v['t'], np.tanh(x * 1.3) / 1.3)
z = lp(np.abs(ses), 1 / (.05 * SR)); kis = np.clip(lp((z > .006).astype(float), 1 / (.12 * SR)), 0, 1)
tq = T(N); s0, s1_ = L['sinir'][1][1] + .1, A('asil') + .25; sus = np.clip(np.clip((s0 - tq) / .3, 0, 1) + np.clip((tq - s1_) / .4, 0, 1), 0, 1); bitis = np.clip((D - tq) / .12, 0, 1)
MG, SG = .050 / np.sqrt(np.mean(mus ** 2)), .62; m = mus * MG * sus * (1 - .50 * kis); e = sfx * SG * (1 - .38 * kis); bed = (m + e) * bitis; mix = np.tanh((bed + ses) * 1.05) / 1.05; mix /= max(1., np.abs(mix).max() / .95); st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav'); w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def db(x): return round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
print('sahne: müzik, efekt, anlatım (dB)')
for k, (a, b) in SC.items(): c = slice(int(a * SR), int(b * SR)); print(f'{k:7}', db(m[c]), db(e[c]), db(ses[c]))
on = kis > .6; print('konuşurken: yatak', db(bed[on]), 'anlatım', db(ses[on]), '| tepe', round(float(np.abs(mix).max()), 2), '| kalp', len(mix) == N)
