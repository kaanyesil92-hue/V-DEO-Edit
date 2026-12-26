"""Enbiyâ 7 · Bir bilene sor: davulsuz müzik + doğa efektleri + Cem anlatımı, src/score.json zamanlarından. python3 audio/sound.py [CIKTI.wav]"""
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

def yaprak():
    n = int(1.0 * SR); t = T(n); x = noise(n); x = lp(x - lp(x, .12), .55); g = sum(np.exp(-((t - rng.uniform(.1, .85)) / .035) ** 2) * rng.uniform(.3, 1) for _ in range(12)); return x * g * np.sin(np.pi * t) * .22
def ruzgar(l):
    n = int(l * SR); t = T(n); x = lp(noise(n), .03); return x * (.55 + .45 * np.sin(2 * np.pi * t / 3.1 + 1)) * np.clip(t / 1, 0, 1) * np.clip((l - t) / .9, 0, 1) * .9
def bip():   # telefon: yumuşak iki nota
    n = int(.5 * SR); t = T(n); x = np.zeros(n)
    for d, m in ((0, 76), (.11, 81)): u = np.clip(t - d, 0, None); x += (t >= d) * np.sin(2 * np.pi * note(m) * u) * np.exp(-u / .10) * np.clip(u / .004, 0, 1)
    return x * .16
def kon():   # kart ahşap masaya konur
    n = int(.3 * SR); t = T(n); return (np.sin(2 * np.pi * 165 * t) * np.exp(-t / .05) + lp(noise(n), .16) * np.exp(-t / .018) * .9) * np.clip(t / .002, 0, 1) * .42
def damla():
    n = int(.9 * SR); t = T(n); f = 620 + 900 * (1 - np.exp(-t / .035)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06) * np.clip(t / .003, 0, 1)
    y = x.copy()
    for k in range(1, 6): i = int(k * .095 * SR); y[i:] += x[:-i] * .42 ** k
    return y * .5
def tok():
    n = int(.4 * SR); t = T(n); return (np.sin(2 * np.pi * 233 * t) * np.exp(-t / .07) + .4 * np.sin(2 * np.pi * 611 * t) * np.exp(-t / .03) + lp(noise(n), .2) * np.exp(-t / .008) * .3) * np.clip(t / .002, 0, 1) * .5

def bp(x, a, b): return sosfilt(butter(2, [a, b], 'bp', fs=SR, output='sos'), x)
def zarf(l, a=.3, b=.4): t = T(int(l * SR)); return np.clip(t / a, 0, 1) * np.clip((l - t) / b, 0, 1)
def viz(l, f0=205, kay=None, tit=5.):   # kanat vızıltısı: yumuşak, telefonda da duyulan üst sesler
    n = int(l * SR); t = T(n); f = f0 * (1 + .035 * np.sin(2 * np.pi * .7 * t) + .012 * np.sin(2 * np.pi * tit * t)) * (kay(t / l) if kay else 1); p = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * p + k) * g for k, g in ((1, .8), (2, 1.), (3, .55), (4, .34), (5, .2), (7, .1))); return x * (.8 + .2 * np.sin(2 * np.pi * 3.1 * t + 1)) * .075
def ugultu(l):   # kovan: onlarca arının uzak uğultusu
    n = int(l * SR); t = T(n); x = np.zeros(n)
    for i in range(14): f = rng.uniform(170, 265); x += np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * rng.uniform(.2, .9) * t + i) + i) * rng.uniform(.4, 1) + .5 * np.sin(4 * np.pi * f * t + i * 2) * rng.uniform(.3, 1)
    return (x * .011 + bp(noise(n), 180, 700) * .05) * zarf(l, .5, .6)
def titrek(l=1.6):   # dans koşusu: karın titreşimi, 10 Hz kesik vızıltı
    n = int(l * SR); t = T(n); return viz(l, 238) * (.5 + .5 * np.sin(2 * np.pi * 10 * t)) ** 2 * zarf(l, .12, .15) * 1.5
def acilis(i):   # açan çiçek: küçük cam tını
    m = [74, 77, 81, 86, 89, 93][i % 6]; n = int(1.1 * SR); t = T(n); return (np.sin(2 * np.pi * note(m) * t) + .25 * np.sin(2 * np.pi * note(m) * 2.76 * t) * np.exp(-t / .08)) * np.exp(-t / .30) * np.clip(t / .006, 0, 1) * .10
def araba(l, tepe=.16, dur=False):   # önümüzden geçip uzaklaşan eski araba
    n = int(l * SR); t = T(n); u = t / l; f = np.interp(u, [0, tepe, tepe + .15, 1], [62, 60, 55, 50 if not dur else 34]); p = 2 * np.pi * np.cumsum(f) / SR; mot = sum(np.sin(k * p + .4 * np.sin(p / 2)) * g for k, g in ((1, .6), (2, 1), (3, .7), (4, .5), (6, .35), (8, .2))); tas = bp(noise(n), 250, 1400) * (.6 + .4 * np.sin(2 * np.pi * 13 * t + 2 * np.sin(9 * t)))
    g = np.interp(u, [0, tepe, .45, 1], [.35, 1, .42, .06 if not dur else .22]); return (mot * .11 + tas * .30 * (1 - u if dur else 1)) * g * zarf(l, .06, .15)
def fren(): n = int(.5 * SR); t = T(n); return (bp(noise(n), 1500, 3200) * .10 + np.sin(2 * np.pi * (930 - 90 * t) * t) * .018) * np.exp(-((t - .18) / .13) ** 2)
def su(l):   # çeşme: ince akış ve kabarcık
    n = int(l * SR); x = bp(noise(n), 900, 3800) * .05
    for _ in range(int(l * 16)): i = int(rng.random() * (n - 4000)); q = T(3600); x[i:i + 3600] += np.sin(2 * np.pi * (rng.uniform(500, 1300) + 2400 * q) * q) * np.exp(-q / .018) * rng.uniform(.02, .07)
    return x * zarf(l, .5, .8)
SC, L, K = S['scenes'], S['L'], S['K']; q = lambda k, x, g=1.: at(sfx, max(0, k), x, g); D = S['duration']; B = lambda ad: SC[ad][0]; Z = lambda ad: SC[ad][1]
# 1. kanca ve soru
fr_ = K['kanca'][9]; q(0, viz(fr_ + 1.0, 212, lambda u: np.interp(u, [0, .12, .8, 1], [1.25, 1.0, 1.0, .86])) * zarf(fr_ + 1.0, .04, .5), .95); q(0, whoosh(), .9); q(0, ruzgar(fr_ + 1.5), .9); q(fr_ + .8, viz(B('kovan') - fr_ - .7, 196, lambda u: np.interp(u, [0, .75, 1], [1, 1, 1.35])) * zarf(B('kovan') - fr_ - .7, .4, .25), .34)
q(fr_ + 1.0, ruzgar(3.2), 1.1); [q(K['kanca'][12] + d, yaprak(), .75) for d in (.1, .9, 1.9)]
# 2. kovan
KB = B('kovan'); TC = L['bulur'][1][0] - .22; q(KB - .15, whoosh(), .7); q(KB - .1, ugultu(TC - KB + .25), 1.0); f0 = KB - 5 / 30 + 36 / 30
sk = K['kovan'][11] - .05
for t in (f0, (f0 + sk) / 2, sk, sk + 2.8, sk + 5.6):
    if t + .3 < TC: q(t, titrek(min(1.6, TC - t)), .95 if t < L['bulur'][0][0] else .7)
for i in range(6): q(K['kovan'][9] + .05 * i, acilis(i), .30)
for i in range(7): q(K['kovan'][17] + .25 + i * .13, acilis(i * 2 + 1), .26)
# 3. ok yola dönüşür, arı onu izler; mor tarla
G0 = L['bulur'][0][1] - .35; q(G0, viz(TC - G0 + .2, 206, lambda u: np.interp(u, [0, 1], [.8, 1.25])) * zarf(TC - G0 + .2, .3, .1), .8); q(TC - .75, whoosh(), .8)
for i in range(5): q(G0 + .1 + i * .11, acilis(i), .24)
for i in range(6): q(TC + .15 + i * .28, acilis(i), .22)
q(TC - .28, whoosh(), 1.3); q(TC, viz(1.6, 215, lambda u: np.interp(u, [0, 1], [1.25, 1])) * zarf(1.6, .02, .8), 1.0); q(TC + .6, viz(B('dugum') - TC - .6, 206) * zarf(B('dugum') - TC - .6, .6, .5), .42); q(TC, ruzgar(4.0), .55); AC = K['nahl'][6] + .42
for i in range(16): q(AC + .1 + i * .105, acilis(i * 5 % 6 + (i > 8)), .34)
q(AC, yaprak(), .9); q(AC + .7, yaprak(), .7)
DB, DC = B('dugum'), K['dugum'][6] + .32; q(DB - .15, whoosh(), .6); q(DB - .1, ugultu(DC - DB + .2), .9); q(DB + .13, titrek(1.6), .8)   # düğüm: yeniden kovan, ok, tek arı
for i in range(5): q(DB + .2 + i * .09, acilis(i), .24)
q(DC - .3, whoosh(), 1.1); q(DC, viz(B('biz') - DC + .1, 214, lambda u: np.interp(u, [0, .5, 1], [1.2, 1, 1])) * zarf(B('biz') - DC + .1, .03, .3), .9)
# 4. araba içi: iki tur; ikincide yavaşlar, sormadan hızlanır
def kabin(l, hiz):   # içeriden motor: boğuk, hız eğrisine bağlı
    n = int(l * SR); t = T(n); h = np.interp(t, np.linspace(0, l, len(hiz)), hiz); p = 2 * np.pi * np.cumsum(38 + 26 * h) / SR; mot = sum(np.sin(k * p + .4 * np.sin(p / 2)) * g for k, g in ((1, .5), (2, 1), (3, .7), (4, .5), (6, .3))); tas = bp(noise(n), 120, 700) * (.6 + .4 * np.sin(2 * np.pi * 11 * t + 2 * np.sin(7 * t)))
    return (mot * .085 * (.5 + .5 * h) + tas * .24 * h) * zarf(l, .15, .3)
BB = B('biz'); U0 = BB - .3; UC = K['biz'][4] - .3; ME = B('meal'); q(U0, whoosh(), .7); q(U0, kabin(UC - U0 + .12, [1, 1]), 1.0); q(UC, kabin(ME - UC + .3, [1, .95, .45, .22, .18, .22, .8, 1]), 1.0); q(UC - .16, whoosh(), .6)
for t in (U0 + .28, UC + .03): q(t, tok(), .5)
q(U0 + .5, bip(), .55); q(UC + .9, su(ME - UC - 1.0), .50)
# 5. sorar: araba durur, tarif, altın ok, araba tek başına gider; çiçekçi
q(ME - .1, kon(), .8); SB = B('sorar'); TS, TT, TA = K['sorar'][:3]; TB = K['sorar'][3] - .10; q(SB - .3, araba(TS - SB + .3, .05, True), .7); q(TS - .55, fren(), .7); q(SB - .3, su(TB - SB + .5), .5)
for i in range(6): q(TT - .02 + i * .09, acilis(i), .30)
q(TA - .05, araba(TB - TA + .9, .5), .9); q(TB - .25, whoosh(), .8)
for i in range(6): q(TB + .05 + i * .16, acilis(i), .28)
b_ = B('soru') - .1; q(TB, ruzgar(B('logo') - TB), .5); q(b_, viz(3.4, 214, lambda u: np.interp(u, [0, .3, .8, 1], [1.12, 1, .94, .86])) * zarf(3.4, .2, .9), .75); q(b_ + 2.75, yaprak(), .6); q(B('logo') + .4, bell(), .8)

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
pad(0, B('kovan') + .2, [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 58, 63]], sec=2.8, g=.12); drone(0, 3.4, 38, .05)
for t0, m in ((.05, 81), (.7, 77), (1.35, 74), (fr_ + .3, 72), (fr_ + 1.5, 69), (fr_ + 2.2, 74)): pluck(t0, m, .05, 1.0)
arp(B('kovan') + .9, TC - .2, [57, 62, 65, 69, 65, 62], .35, .030); pad(B('kovan') - .3, TC + .3, [[53, 57, 60, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], sec=2.8, g=.11)
pad(TC - .1, Z('nahl') + .2, [[53, 60, 65, 69], [48, 55, 60, 67], [50, 57, 62, 65], [46, 53, 58, 65]], sec=2.6, g=.15); [pluck(TC + d, m, .055, 1.3) for d, m in ((.05, 77), (.45, 81), (.9, 84), (1.9, 89))]; [pluck(AC + d, m, .05, 1.4) for d, m in ((.2, 81), (.6, 84), (1.0, 86), (1.5, 89))]
pad(B('dugum') - .2, Z('dugum') + .2, [[50, 57, 62, 65], [53, 60, 65, 69]], sec=2.5, g=.13); pluck(DC + .05, 77, .05, 1.3); pluck(DC + .5, 81, .05, 1.3)
arp(BB, UC + .9, [62, 65, 62, 69], .30, .028); pad(BB - .2, Z('biz') + .1, [[46, 53, 58, 62], [48, 55, 60, 64]], sec=2.4, g=.08); pluck(K['biz'][8], 65, .05, 1.4)
pad(B('meal') - .2, Z('meal') + .3, [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62], [53, 60, 65, 69]], sec=2.6, g=.12); pluck(K['meal'][0] - .25, 81, .05, 1.6)
pad(SB - .3, TB + .2, [[50, 57, 62, 65], [48, 55, 60, 64]], sec=2.0, g=.10); pad(TB - .1, D, [[53, 60, 65, 69], [46, 53, 58, 65], [48, 55, 60, 64], [53, 60, 65, 69]], sec=2.4, g=.14)
for t0, m in ((.05, 77), (.45, 81), (.9, 84), (2.4, 81), (3.6, 84), (4.6, 81), (6.4, 84), (7.0, 89)): pluck(TB + t0, m, .055, 1.3)
# ---------- ANLATIM ----------
VO = os.path.join(HERE, 'vo'); ses = np.zeros(N); hp = butter(2, 85, 'hp', fs=SR, output='sos')
for v in S['vo']:
    if not os.path.exists(os.path.join(VO, v['f'])): print('EKSİK SES', v['f']); continue
    w = wave.open(os.path.join(VO, v['f'])); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    x = resample_poly(x, SR, r) if r != SR else x; x = sosfilt(hp, x); m = np.abs(x) > .02; x *= .13 / (np.sqrt(np.mean(x[m] ** 2)) + 1e-9); at(ses, v['t'], np.tanh(x * 1.3) / 1.3)
z = lp(np.abs(ses), 1 / (.05 * SR)); kis = np.clip(lp((z > .006).astype(float), 1 / (.12 * SR)), 0, 1)
tq = T(N); a_, b_2 = L['meal'][0][0] - .75, L['meal'][0][0] - .1; sus = np.clip(np.clip((a_ - tq) / .35, 0, 1) + np.clip((tq - b_2) / .3, 0, 1), .12, 1)   # mealden hemen önce sessizlik
bitis = np.clip((D - tq) / .5, 0, 1)
MG, SG = .050 / np.sqrt(np.mean(mus ** 2)), .62; m = mus * MG * sus * (1 - .50 * kis); e = sfx * SG * (1 - .38 * kis); bed = (m + e) * bitis; mix = np.tanh((bed + ses) * 1.05) / 1.05; mix /= max(1., np.abs(mix).max() / .95); st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav'); w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def db(x): return round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
print('sahne: müzik, efekt, anlatım (dB)')
for k, (a, b) in SC.items(): c = slice(int(a * SR), int(b * SR)); print(f'{k:7}', db(m[c]), db(e[c]), db(ses[c]))
on = kis > .6; print('konuşurken: yatak', db(bed[on]), 'anlatım', db(ses[on]), '| tepe', round(float(np.abs(mix).max()), 2), '| kalp', len(mix) == N)
