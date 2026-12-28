"""Enbiyâ 7 · Bir bilene sor: davulsuz müzik + doğa efektleri + Cem anlatımı, src/score.json zamanlarından. python3 audio/sound.py [CIKTI.wav]"""
import json, sys, subprocess, numpy as np, wave, os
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
def citir():   # kuru yaprak ufalanması: kısa, kuru çıtırtılar
    n = int(1.3 * SR); t = T(n); x = noise(n); y = np.zeros(n)
    for _ in range(34): c = rng.uniform(.02, 1.0) ** 1.4; u = t - c; y += np.where(u > 0, np.exp(-np.clip(u, 0, 9) / rng.uniform(.002, .007)), 0) * rng.uniform(.25, 1)
    return bp(x * y, 1400, 6500) * .55
def adim(g=1.):   # taş üstünde adım: topuk ve taban
    n = int(.3 * SR); t = T(n); y = np.zeros(n)
    for d, a in ((0, 1.), (.085, .5)): u = np.clip(t - d, 0, None); y += (t >= d) * a * (np.sin(2 * np.pi * 118 * u) * np.exp(-u / .022) * .8 + bp(noise(n), 500, 2600) * np.exp(-u / .014) * .9) * np.clip(u / .0015, 0, 1)
    return y * .30 * g
def gicir(l, f0, f1, g=1.):   # ahşap kapı menteşesi: alçak, yumuşak gıcırtı
    n = int(l * SR); t = T(n); f = np.interp(t / l, [0, 1], [f0, f1]) * (1 + .03 * np.sin(2 * np.pi * 5 * t)); p = 2 * np.pi * np.cumsum(f) / SR; v = (.5 + .5 * np.sin(2 * np.pi * np.cumsum(f / 9) / SR)) ** 3
    return bp(sum(np.sin(k * p) / k for k in range(1, 6)) * v + .3 * noise(n) * v, 250, 2300) * zarf(l, .05, .12) * .15 * g
def carp():   # kapının kapanışı: tok, ahşap; sokakta kısa yankı
    n = int(1.4 * SR); t = T(n); x = (np.sin(2 * np.pi * 74 * t) * np.exp(-t / .10) + .7 * np.sin(2 * np.pi * 139 * t) * np.exp(-t / .06) + lp(noise(n), .22) * np.exp(-t / .025) * 1.1 + bp(noise(n), 900, 2600) * np.exp(-t / .012) * .5) * np.clip(t / .0015, 0, 1); y = x.copy()
    for d, a in ((.11, .30), (.23, .17), (.37, .09)): k = int(d * SR); y[k:] += lp(x[:-k], .25) * a * 2
    return y * .75
def motor(l, g=1.):   # durduğu yerde çalışan eski kamyonet: alçak, yumuşak rölanti
    n = int(l * SR); t = T(n); f = 27 * (1 + .012 * np.sin(2 * np.pi * .6 * t) + .008 * np.sin(2 * np.pi * 2.3 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * p + .5 * k) * a for k, a in ((1, .4), (2, 1.), (3, .7), (4, .6), (6, .35), (8, .18))) * (.85 + .15 * np.sin(p / 2)); return (x * .075 + lp(noise(n), .05) * .10) * zarf(l, .4, .5) * g
def role(yuksek):   # sinyal rölesi: kuru, küçük "tik" / "tak"
    n = int(.09 * SR); t = T(n); f = 1900 if yuksek else 1350; return (np.sin(2 * np.pi * f * t) * np.exp(-t / .006) + bp(noise(n), 1200, 5000) * np.exp(-t / .004) * 1.2 + .5 * np.sin(2 * np.pi * 310 * t) * np.exp(-t / .014)) * np.clip(t / .0006, 0, 1) * .34
def cam_motoru(l):   # camı kaldıran küçük motor: sona doğru hafifçe zorlanır
    n = int(l * SR); t = T(n); u = t / l; f = np.interp(u, [0, .06, .8, 1], [90, 172, 166, 140]) * (1 + .01 * np.sin(2 * np.pi * 9 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    return (sum(np.sin(k * p) * a for k, a in ((1, 1.), (2, .55), (3, .4), (5, .2), (7, .1))) * .055 + bp(noise(n), 700, 2600) * .035) * zarf(l, .05, .06)
def cam_kapandi():   # fitile oturan cam: tok, yumuşak
    n = int(.4 * SR); t = T(n); return (np.sin(2 * np.pi * 96 * t) * np.exp(-t / .06) + .5 * np.sin(2 * np.pi * 188 * t) * np.exp(-t / .035) + lp(noise(n), .15) * np.exp(-t / .02) * .9) * np.clip(t / .002, 0, 1) * .6
SC, L, K = S['scenes'], S['L'], S['K']; q = lambda k, x, g=1.: at(sfx, max(0, k), x, g); D = S['duration']; B = lambda ad: SC[ad][0]; Z = lambda ad: SC[ad][1]
# 1. kanca (zamanlar src/BileneSor.tsx ile aynı): yeşil bahçede uçuş, kuruma, yaprak, sağa sola boş arayış
kn = K['kanca']; KB = B('kovan'); KR, KS = kn[10] - .1, kn[13] + .3; AR0, AR1 = kn[14] - .1, kn[17] + .75
q(0, whoosh(), .7); q(0, viz(KS + .1, 213, lambda u: np.interp(u, [0, .12, 1], [1.25, 1., .98])) * zarf(KS + .1, .03, .3), .8); q(0, ruzgar(KS), .45); q(.4, yaprak(), .22); q(1.7, yaprak(), .18)
q(KR, ruzgar(KB - KR + .3), 1.0); q(KR - .15, citir(), .38); q(kn[13] + .50, citir(), .9); q(KS + .15, yaprak(), .45); q(KS + .6, yaprak(), .3)   # çıtırtı "kurumuş" sözünü örtmesin
q(KS - .1, viz(KB - KS + .2, 200, lambda u: 1 + .10 * np.sin(2 * np.pi * np.clip((u * (KB - KS + .2) + KS - .1 - AR0) / (AR1 - AR0), 0, 1)) - .16 * np.clip((u - .6) / .4, 0, 1), 3.) * zarf(KB - KS + .2, .25, .3), .72); q(AR0 + .1, whoosh(), .30); q((AR0 + AR1) / 2 + .1, whoosh(), .30)
# 2. kovan: bizim arı gelir, bekler; kâşif gelir ve dans eder
kv = K['kovan']; TC = L['bulur'][1][0] - .22; DN = kv[10] - .75; kas = kv[5] - .05; q(KB - .15, whoosh(), .7); q(KB - .1, ugultu(TC - KB + .25), 1.0); q(kas, viz(DN - kas + .1, 226, lambda u: np.interp(u, [0, 1], [1.2, .95])) * zarf(DN - kas + .1, .3, .2), .45)
sk = kv[20] - .05; SN = max(1, round(round((sk - DN) * 30) / 84))   # görüntüdeki koşu sayısı
for t in [DN + (sk - DN) * i / SN for i in range(SN)] + [sk, sk + 2.8, sk + 5.6]:
    if t + .3 < TC: q(t, titrek(min(1.6, TC - t)), .95 if t < B('bulur') else .4)
for i in range(6): q(kv[18] + .05 * i, acilis(i), .30)
for i in range(7): q(sk + .1 + i * .22, acilis(i * 2 + 1), .16)
# 3. ok yola dönüşür; arı tek başına uçar, bulur, polenle döner; sonra yol boş kalır, yalnız hafif rüzgâr
q(B('bulur') - .1, whoosh(), .35); G0 = L['bulur'][0][1] + .05; q(TC - .8, viz(1.0, 206, lambda u: np.interp(u, [0, 1], [.8, 1.25])) * zarf(1.0, .3, .1), .8); q(TC - .75, whoosh(), .8); PD = L['bulur'][2][0] - .30; SB = L['bulur'][2][1] + .6; MB = B('meal')
for i in range(5): q(G0 + .1 + i * .11, acilis(i), .24)
for i in range(6): q(TC + .15 + i * .28, acilis(i), .22)
q(TC - .28, whoosh(), 1.3); q(TC, viz(PD - TC + .1, 213, lambda u: np.interp(u, [0, .4, 1], [1.25, 1, .92])) * zarf(PD - TC + .1, .02, .4), .65); q(TC, ruzgar(MB - TC + .6), .5)
q(PD, viz(SB + .3 - PD, 190, lambda u: np.interp(u, [0, .8, 1], [1, 1, 1.22])) * zarf(SB + .3 - PD, .25, .3), .95); [q(PD + .15 + i * .13, acilis(i * 2 + 1), .18) for i in range(5)]
# 4. meal: yalnız hafif bir açılış; söz öne çıkar
YB_ = K['yabiz'][-2]; q(MB - .1, whoosh(), .35)
# 5. yol ayrımı: araç rölantide durur, sinyal rölesi görüntüdeki yanışlarla aynı anda
CB, BB = B('cikmaz'), B('biz'); q(CB - .1, whoosh(), .4); q(CB - .3, ruzgar(BB - CB + .6), .7); q(CB - .3, motor(BB - CB + .5), .8); s0 = K['cikmaz'][0] + .1
for t0 in (0, .68, 1.5, 2.18, 3., 3.68):
    for d, y in ((.03, True), (.55, False)):
        if s0 + t0 + d < BB - .05: q(s0 + t0 + d, role(y), .75)
# 6. araba içi: cam "kapatırız" derken kapanır; dışarının sesi camla birlikte kısılır
C0, C1 = BB + .22 + 1.65, BB + .22 + 4.62; UB = B('soru'); UK, QB = UB + .2, UB + 1.75
def disari(a, b, kap):   # rüzgâr, başak hışırtısı ve kasalara dizilen çiçekler; cam kapanınca boğuklaşır
    n = int((b - a) * SR); x = ruzgar(b - a)[:n] * .9; t = T(n)
    for _ in range(int((b - a) / 1.1)): i = int(rng.uniform(0, max(1, n - 1.0 * SR))); y = yaprak(); m = min(len(y), n - i); x[i:i + m] += y[:m] * .45
    w = np.clip((a + t - kap[0]) / (kap[1] - kap[0]), 0, 1) if kap else np.ones(n); return (x * (1 - w) + lp(x, .035) * .55 * w) * zarf(b - a, .15, .25)
q(BB - .1, disari(BB - .1, UK + .05, (C0, C1)), 1.0); q(BB, motor(UK - BB + .05, .55), .8); q(C0 - .06, tok(), .22); q(C0, cam_motoru(C1 - C0), .70); q(C1 - .02, cam_kapandi(), .75)
# 7. arı tarife uyar; sonra akşam, bilen uzaklaşır: neredeyse sessizlik
q(UK - .06, whoosh(), .6); q(UK, viz(QB - UK + .15, 213) * zarf(QB - UK + .15, .03, .25), .6); q(UK, ruzgar(QB - UK + .3), .4); [q(UK + .15 + i * .08, acilis(i), .24) for i in range(5)]
q(QB - .1, disari(QB - .1, B('logo') + .2, None), 1.0); q(QB, motor(B('logo') - QB, .4), .6); q(B('logo') + .4, bell(), .8)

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
pad(0, KR + .2, [[53, 60, 65, 69], [50, 57, 62, 65]], sec=2.4, g=.11); [pluck(t0, m, .05, 1.0) for t0, m in ((.05, 81), (.45, 84), (.95, 77), (2.3, 81))]
pad(KR - .2, KB + .2, [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 58, 63]], sec=2.4, g=.12); drone(KR, KB, 38, .05); [pluck(t0, m, .05, 1.0) for t0, m in ((KS, 74), (AR0 + .1, 70), ((AR0 + AR1) / 2, 69), (AR1 + .2, 62))]
pad(KB - .3, DN + .2, [[46, 53, 58, 62], [48, 55, 60, 64]], sec=2.2, g=.09); arp(DN, TC - .2, [57, 62, 65, 69, 65, 62], .35, .030); pad(DN - .3, TC + .3, [[53, 57, 60, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], sec=2.8, g=.11)
pad(TC - .1, SB + .8, [[53, 60, 65, 69], [48, 55, 60, 67], [50, 57, 62, 65]], sec=2.4, g=.15); [pluck(TC + d, m, .055, 1.3) for d, m in ((.05, 77), (.45, 81), (.9, 84), (1.9, 89))]; [pluck(PD + d, m, .05, 1.3) for d, m in ((.15, 81), (.6, 86))]
pad(SB + .2, YB_ + .1, [[50, 57, 62]], sec=3.0, g=.07); pluck(YB_ + .05, 74, .055, 1.8); pluck(YB_ + .5, 69, .04, 1.8)   # "Ya biz?": müzik çekilir, tek nota kalır
pad(MB - .2, CB + .2, [[53, 60, 65, 69], [48, 55, 60, 67]], sec=2.6, g=.12); pluck(MB + .1, 77, .045, 1.6)
pad(CB - .1, C1 + .1, [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 58, 63]], sec=2.9, g=.10); [pluck(t0, m, .042, 1.4) for t0, m in ((CB + .2, 69), (s0 + 1.5, 65), (s0 + 3., 62), (BB + .3, 65))]
AC = K['biz'][8] - .3; pad(AC - .1, QB + .3, [[53, 60, 65, 69], [48, 55, 60, 67]], sec=2.4, g=.12); [pluck(AC + d, m, .05, 1.6) for d, m in ((.05, 77), (.5, 81), (1.0, 84))]; [pluck(UK + d, m, .05, 1.5) for d, m in ((.05, 84), (.4, 89))]   # "daha iyi bilen": müzik geri gelir
pad(B('logo') - .15, D, [[53, 60, 65, 69]], sec=3.0, g=.12); pluck(B('logo') + .3, 81, .05, 1.6)
# ---------- ANLATIM ----------
VO = os.path.join(HERE, 'vo'); ses = np.zeros(N); hp = butter(2, 85, 'hp', fs=SR, output='sos')
def tempo(x):   # perdeyi bozmadan hızlandır (plan.py TEMPO)
    if S.get('tempo', 1) == 1: return x
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f"atempo={S['tempo']}", '-f', 'f64le', '-'], input=x.astype('<f8').tobytes(), stdout=subprocess.PIPE, check=True); return np.frombuffer(p.stdout, '<f8').copy()
for v in S['vo']:
    if not os.path.exists(os.path.join(VO, v['f'])): print('EKSİK SES', v['f']); continue
    w = wave.open(os.path.join(VO, v['f'])); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    x = resample_poly(x, SR, r) if r != SR else x; x = tempo(x); x = sosfilt(hp, x); m = np.abs(x) > .02; x *= .13 / (np.sqrt(np.mean(x[m] ** 2)) + 1e-9); at(ses, v['t'], np.tanh(x * 1.3) / 1.3)
z = lp(np.abs(ses), 1 / (.05 * SR)); kis = np.clip(lp((z > .006).astype(float), 1 / (.12 * SR)), 0, 1)
tq = T(N); sus = np.clip(np.clip((C1 + .1 - tq) / .15, 0, 1) + np.clip((tq - AC + .3) / .5, 0, 1), 0, 1) * np.clip(np.clip((QB + .35 - tq) / .5, 0, 1) + np.clip((tq - B('logo') + .2) / .3, 0, 1), 0, 1)   # cam kapanınca ve son soruda müzik susar
bitis = np.clip((D - tq) / .5, 0, 1)
MG, SG = .050 / np.sqrt(np.mean(mus ** 2)), .62; m = mus * MG * sus * (1 - .50 * kis); e = sfx * SG * (1 - .38 * kis); bed = (m + e) * bitis; mix = np.tanh((bed + ses) * 1.05) / 1.05; mix /= max(1., np.abs(mix).max() / .95); st = np.stack([mix, mix], 1)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav'); w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def db(x): return round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
print('sahne: müzik, efekt, anlatım (dB)')
for k, (a, b) in SC.items(): c = slice(int(a * SR), int(b * SR)); print(f'{k:7}', db(m[c]), db(e[c]), db(ses[c]))
on = kis > .6; print('konuşurken: yatak', db(bed[on]), 'anlatım', db(ses[on]), '| tepe', round(float(np.abs(mix).max()), 2), '| kalp', len(mix) == N)
