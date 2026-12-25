"""Enbiyâ 4 · Alâmet v5 ses: davulsuz müzik + doğa efektleri + anlatım, score.json zamanlarından."""
import json, sys, numpy as np, wave, os
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(os.path.join(HERE, '..', 'src', 'v4', 'score.json')))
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
def gumbur(l=2.6):   # uzak gök gürültüsü: yumuşak, alçak
    n = int(l * SR); t = T(n); x = lp(lp(noise(n), .012), .03); g = np.clip(t / .25, 0, 1) * np.exp(-t / .8) * (1 + .5 * np.sin(2 * np.pi * 2.3 * t + 1)); return x * g * 9
def bip():   # telefon: yumuşak iki nota
    n = int(.5 * SR); t = T(n); x = np.zeros(n)
    for d, m in ((0, 76), (.11, 81)): u = np.clip(t - d, 0, None); x += (t >= d) * np.sin(2 * np.pi * note(m) * u) * np.exp(-u / .10) * np.clip(u / .004, 0, 1)
    return x * .16
def kon():   # kart ahşap masaya konur
    n = int(.3 * SR); t = T(n); return (np.sin(2 * np.pi * 165 * t) * np.exp(-t / .05) + lp(noise(n), .16) * np.exp(-t / .018) * .9) * np.clip(t / .002, 0, 1) * .42
def pat(): n = int(.16 * SR); t = T(n); return lp(noise(n), .22) * np.exp(-t / .016) * np.clip(t / .001, 0, 1) * .4
def ac_():   # şemsiye açılır
    n = int(.4 * SR); t = T(n); return lp(noise(n), .09) * np.exp(-((t - .09) / .05) ** 2) * 1.6 + pat_uz(n, .13)
def pat_uz(n, d): y = np.zeros(n); p = pat(); i = int(d * SR); y[i:i + len(p)] = p[:n - i]; return y
SC, L = S['scenes'], S['L']; q = lambda k, x, g=1.: at(sfx, k, x, g)
k1 = L['kanca'][1]; q(.05, yaprak(), .7); q(1.0, yaprak(), .4); q(k1[0] - .55, ruzgar(2.6), .8)
for d, g in ((-.1, 1.2), (.25, 1.3), (.6, 1.1), (1.0, .7)): q(k1[0] + d, yaprak(), g)
y0 = 0
for (t0, a), (t1, b) in zip(S['say'][:-1], S['say'][1:]):   # her tamamlanan yıl bir tını
    for y in range(int(a) + 1, int(b) + 1): q(t0 + (t1 - t0) * (y - a) / max(1e-6, b - a), pluk(), .62)
b0, b1, b2 = L['bulut']; ry = b0[0] + (b0[1] - b0[0]) * .62; q(SC['bulut'][0] - .28, whoosh(), 1.0); q(SC['bulut'][0], ruzgar(3.2), .7); q(b0[0] + .5, gumbur(), .8); q(ry, yagmur(SC['bulut'][1] - ry + .5), .95); q(b1[0] + (b1[1] - b1[0]) * .42, ac_(), 1.0); q(b2[0] - .2, yaprak(), .7)
for i in range(5): q(b2[0] + .5 + i * .27, damla(), .16)
a0, a1, a2 = L['anne']; q(SC['anne'][0] - .1, yagmur(SC['anne'][1] - SC['anne'][0] + .4), .30); q(a0[0] + .24, bip(), 1.0)
for t in S['atis']: q(t, kalp(), 1.0 if t < SC['hekim'][1] else (.30 if t < L['sinir'][0][1] else 0))
g0, g1 = L['kok']; s0 = L['sinir'][0]; KB, SB = SC['kok'][0], SC['sinir'][0]
def topr():   # kamera toprağa iner: yumuşak, alçak hışırtı
    n = int(1.6 * SR); t = T(n); x = noise(n); return (lp(lp(x, .05), .2) * 2.2 + lp(x, .3) * .10 * (rng.random(n) > .5)) * np.sin(np.pi * t / 1.6) ** 1.5 * .8
q(KB - .02, whoosh(), .7)
for t in (KB + .5, KB + .62, KB + .78): q(t, kon(), .8)
q(g0[0] + (g0[1] - g0[0]) * .7, bell(), .7); q(g0[1] + .4, topr(), 1.0)
for i, t in enumerate(S['kelime']): q(t + .02, tok(), .55); _y[0] = 6 + 5 * i; q(t + .08, pluk(), .55)
q(SB, whoosh(), .7)
for t in (SB + .45, SB + .55, SB + .66, SB + .78): q(t, kon(), .9)
for t in (s0[0] + (s0[1] - s0[0]) * .5, s0[0] + (s0[1] - s0[0]) * .76, s0[1] + .02, s0[1] + .34): q(t, pof(), .7)
c2 = L['asil'][2]; f0 = c2[0] + (c2[1] - c2[0]) * .45; q(f0, yaprak(), .7); _y[0] = 6; [q(f0 + .1 + i * .16, pluk(), .26) for i in range(6)]
n0 = L['son'][0]; q(n0[0], ruzgar(2.4), .6); [q(n0[0] + d, yaprak(), .8) for d in (.3, .8, 1.4)]; q(SC['logo'][0] + .5, ting(), .8); q(S['duration'] - .6, yaprak(), .6)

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
pad(A('anne') - .4, Z('anne'), [[53, 57, 60, 65], [50, 53, 57, 62], [46, 53, 58, 62]], sec=1.8, g=.12); pluck(L['anne'][0][1], 77, .05, 1.0); pluck(L['anne'][1][1], 74, .05, 1.2); pluck(L['anne'][2][1], 69, .05, 1.4)
pad(A('hekim') - .3, Z('hekim'), [[50, 57, 62], [46, 53, 58]], sec=2.4, g=.06)
arp(KB + .1, g0[1] + .4, [62, 65, 69, 74, 77, 81], .27, .035); pad(KB - .2, Z('kok') + .2, [[46, 53, 58, 62], [53, 60, 65, 69], [48, 55, 60, 64]], sec=2.4, g=.13); pluck(S['kelime'][2] + .5, 89, .05, 1.4)
pad(SB - .2, s0[0] + (s0[1] - s0[0]) * .6, [[50, 57, 62]], sec=2.4, g=.09); drone(s0[0], s0[1] + .3, 38, .05)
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
tq = T(N); s0, s1_ = L['sinir'][0][1] + .3, A('asil') + .25; sus = np.clip(np.clip((s0 - tq) / .3, 0, 1) + np.clip((tq - s1_) / .4, 0, 1), 0, 1); bitis = np.clip((D - tq) / .12, 0, 1)
MG, SG = .050 / np.sqrt(np.mean(mus ** 2)), .62; m = mus * MG * sus * (1 - .50 * kis); e = sfx * SG * (1 - .38 * kis); bed = (m + e) * bitis; mix = np.tanh((bed + ses) * 1.05) / 1.05; mix /= max(1., np.abs(mix).max() / .95); st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix5.wav'); w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def db(x): return round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
print('sahne: müzik, efekt, anlatım (dB)')
for k, (a, b) in SC.items(): c = slice(int(a * SR), int(b * SR)); print(f'{k:7}', db(m[c]), db(e[c]), db(ses[c]))
on = kis > .6; print('konuşurken: yatak', db(bed[on]), 'anlatım', db(ses[on]), '| tepe', round(float(np.abs(mix).max()), 2), '| kalp', len(mix) == N)
