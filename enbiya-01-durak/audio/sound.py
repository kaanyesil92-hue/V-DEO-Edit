"""Enbiyâ 1 · Durak: davulsuz müzik + durak/otobüs efektleri + Cem anlatımı, src/score.json zamanlarından. python3 audio/sound.py [CIKTI.wav]"""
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
SC, L, K, AN = S['scenes'], S['L'], S['K'], S['an']; q = lambda k, x, g=1.: at(sfx, max(0, k), x, g); D = S['duration']; B = lambda ad: SC[ad][0]; Z = lambda ad: SC[ad][1]
def dalga(l):   # uzak deniz
    n = int(l * SR); t = T(n); return bp(noise(n), 200, 1100) * (.35 + .65 * np.clip(np.sin(2 * np.pi * t / 5.2 - .8), 0, 1) ** 1.5) * .10 * zarf(l, .8, .8)
def surt(l):   # koltuk ayakları yolda sürtünür
    n = int(l * SR); t = T(n); return bp(noise(n), 260, 900) * (.35 + .65 * np.clip(np.sin(2 * np.pi * 2.1 * t), 0, 1)) * .20 * zarf(l, .1, .15)
def otobus(l, a, b, g0, g1):   # dizel: devir a→b, uzaklık g0→g1
    n = int(l * SR); t = T(n); u = t / l; p = 2 * np.pi * np.cumsum(np.interp(u, [0, 1], [a, b])) / SR
    x = sum(np.sin(k * p + .5 * np.sin(p / 2)) * g for k, g in ((1, .7), (2, 1), (3, .6), (4, .45), (6, .25))) * .10 + bp(noise(n), 200, 1200) * .10 * (.7 + .3 * np.sin(p / 2)); return x * np.interp(u, [0, 1], [g0, g1]) * zarf(l, .15, .25)
def kapi(): n = int(.6 * SR); t = T(n); return bp(noise(n), 1800, 6500) * np.exp(-t / .16) * np.clip(t / .02, 0, 1) * .16   # hava freni / kapı
def adim(): n = int(.16 * SR); t = T(n); return (np.sin(2 * np.pi * 120 * t) * np.exp(-t / .025) + lp(noise(n), .2) * np.exp(-t / .012) * .7) * .30
def cit(): n = int(.25 * SR); t = T(n); return (np.sin(2 * np.pi * 2350 * t) + .6 * np.sin(2 * np.pi * 3720 * t)) * np.exp(-t / .06) * np.clip(t / .001, 0, 1) * .07   # fincan
def sar(l):   # geri sarma: hızlanan bant
    n = int(l * SR); t = T(n); f = 500 + 1500 * (t / l) ** 1.4 + 220 * np.sin(2 * np.pi * 19 * t); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .10 + bp(noise(n), 900, 4200) * .16) * zarf(l, .04, .08)
def bocek(l):   # akşam böcekleri, çok kısık
    n = int(l * SR); t = T(n); return np.sin(2 * np.pi * 4150 * t) * np.clip(np.sin(2 * np.pi * 22 * t), 0, 1) * (np.sin(2 * np.pi * .9 * t) > .2) * .012 * zarf(l, .8, .8)
q(0, dalga(D - 2), .9); q(0, bocek(B('koltuk')), 1); q(B('far'), bocek(B('geri') - B('far')), 1); q(.35, cit(), .8); q(L['kanca'][1][0] - .15, whoosh(), .55)
q(B('koltuk') - .12, whoosh(), .7); q(B('koltuk') + .1, surt(B('saat') - B('koltuk') - .1), .9); q(B('saat') + .28, tok(), .7); q(B('saat') + .3, adim(), 1.); q(B('saat') + 1.1, adim(), .6)
c1, c2, c3 = AN['c1'], AN['c2'], AN['c3']; q(AN['y0'], ruzgar(AN['y1'] - AN['y0'] + .3), .7); q(AN['y1'] + .22, tok(), .35); q(AN['y1'] + .62, whoosh(), .8); q(AN['y1'] + 1.02, tok(), .5); q(c1 + .3, tok(), .7); q(c1 + .55, tok(), .55)   # halı, tablo
v = L['yerles'][1][0]; q(c1 + .5, otobus(c2 - c1 - .5, 70, 34, .15, .95), .9); q(v + .15, kapi(), .8); [q(v + .75 + i * .32, adim(), .6) for i in range(3)]; q(c2 - .1, otobus(1.9, 40, 74, .8, .02), .8)   # otobüs gelir, amca biner; gidişi yalnız duyulur
[q(c2 + .35 + i * .09, acilis(i * 5 % 6), .5) for i in range(13)]; q(AN['aviz'], tok(), .5); q(AN['aviz'] + .02, bell(), .35); q(c3 + .25, cit(), 1.)
q(B('far') - .2, whoosh(), .4); q(B('far') + .1, otobus(AN['f1'] - B('far') + 1., 66, 32, .10, .9), 1.); q(AN['f1'] + .5, kapi(), .9); q(AN['f1'] + 1.35, cit(), 1.); q(AN['f1'], otobus(Z('kalan') - AN['f1'], 32, 32, .5, .5), .7)
for i in range(4): q(B('kalan') + 1.0 + i * .42, adim(), .6)
q(Z('kalan') - .35, kapi(), .7); q(AN['b1'] - .8, otobus(4.6, 38, 70, .75, .02), .9); q(B('bavul') + .1, whoosh(), .35)
g = B('geri'); q(g - .03, sar(AN['g1'] - g + .03), .45); q(AN['g1'], tok(), .5); q(AN['g1'] + .05, otobus(AN['g2'] - AN['g1'], 34, 34, .8, .6), .8); [q(AN['g1'] + .5 + i * .42, adim(), .6) for i in range(3)]
[q(AN['g2'] + .1 + i * .10, acilis(i * 5 % 6), .5) for i in range(13)]; q(AN['g3'] - .95, bell(), .3); q(AN['g3'] + .6, cit(), .9); q(B('soru'), ruzgar(Z('soru') - B('soru')), .6); q(K['soru'][2] - .05, tok(), .3); q(B('logo') + .35, bell(), .8)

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
G1 = [[53, 60, 65, 69], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]]   # sıcak, hafif
pad(0, B('far') + .2, G1, sec=2.6, g=.10); arp(.1, B('far') - .3, [65, 72, 69, 77, 72, 69, 67, 74], .42, .040)
pad(B('far') - .1, Z('kalan') + .2, [[50, 57, 62, 65], [46, 53, 58, 62]], sec=3.2, g=.12); drone(B('far'), Z('kalan'), 38, .05); [pluck(L['kalan'][0][0] + d, m, .05, 1.4) for d, m in ((.0, 74), (.9, 69), (1.6, 65))]
pad(B('bavul') - .2, Z('dunya') + .1, [[46, 53, 58, 62], [50, 57, 62, 65], [48, 55, 60, 64]], sec=3.0, g=.11); [pluck(B('dunya') + d, m, .045, 1.5) for d, m in ((.1, 69), (1.5, 72), (2.9, 74), (4.3, 77))]
pad(B('meal') - .1, B('geri') + .1, [[53, 60, 65, 69], [50, 57, 62, 65], [53, 60, 65, 72]], sec=2.8, g=.12); pluck(K['meal'][0] - .25, 81, .05, 1.6); pluck(K['meal'][9] + .7, 77, .045, 1.6)
pad(AN['g1'], Z('geri') + .2, [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], sec=2.8, g=.10); arp(AN['g1'] + .2, AN['g3'], [62, 69, 65, 74], .5, .026)
pad(B('soru') - .2, D, [[50, 57, 62, 65], [46, 53, 58, 65], [53, 60, 65, 69]], sec=2.3, g=.13); [pluck(L['soru'][0][1] + d, m, .05, 1.4) for d, m in ((.15, 77), (.6, 81), (1.8, 84), (2.7, 89))]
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
