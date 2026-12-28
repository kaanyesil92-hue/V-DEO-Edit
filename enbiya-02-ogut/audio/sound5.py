"""v5 ses: v4 karışımı (sound.py: Cem + müzik + efekt) üstüne bahçe ortamı, stereo: esinti, kuşlar, çakılda adımlar, çite sürünen el. -> audio/mix5.wav   (scipy ister)"""
import json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(H + '/../src/score.json')); SR = 48000; V6 = os.environ.get('V') == '6'; subprocess.run([sys.executable, H + '/sound.py', H + '/taban.wav'], check=True)
w = wave.open(H + '/taban.wav'); taban = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768; os.remove(H + '/taban.wav'); N = len(taban); t = np.arange(N) / SR; rg = np.random.default_rng(41); A = np.zeros((N, 2))
HK, OG, OY, YV, SN = (S['anim'][i][0] for i in (1, 2, 3, 5, 6)); sc = S['scenes']
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def pan(x, p): return np.column_stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)])
def ekle(at, x, p=0., g=1.): i = int(at * SR); j = min(N, i + len(x)); (A.__setitem__(slice(i, j), A[i:j] + pan(x[:j - i], p) * g) if 0 <= i < N else None)
def zarf(P): return np.interp(t, [p[0] for p in P], [p[1] for p in P])
# esinti: iki kulakta ayrı, yavaş dalgalanan
for k in (0, 1): x = bp(rg.standard_normal(N), 180, 900); A[:, k] += x / x.std() * .010 * (1 + .5 * np.sin(2 * np.pi * t / 7.3 + k) + .3 * np.sin(2 * np.pi * t / 3.1 + 2 * k)) * zarf([(0, 1), (sc['sinav'][0] - .3, 1), (sc['sinav'][0] + .3, .25), (sc['kopru'][0] - .2, .25), (sc['kopru'][0] + .4, 1), (sc['ayet'][0], .45), (sc['fisilti'][0], .6), (sc['end'][1], .3)])
# kuşlar: kısa, uzak ıslıklar
def kus(f0, n):
    L = []
    for _ in range(n): d = rg.uniform(.05, .11); u = np.arange(int(d * SR)) / SR; f = f0 * (1 + rg.uniform(-.12, .16) * np.sin(np.pi * u / d) + .10 * u / d); L += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / d) ** 1.5, np.zeros(int(rg.uniform(.03, .09) * SR))]
    x = np.concatenate(L); e = np.zeros(len(x) + SR // 2); e[:len(x)] += x
    for d, g in ((.061, .3), (.113, .2), (.19, .12)): i = int(d * SR); e[i:i + len(x)] += x * g
    return e
for a, b in ((0.3, SN - .6), (sc['kopru'][0] + .3, sc['ayet'][0] - .5)):
    q = a
    while q < b: ekle(q, kus(rg.uniform(2700, 4600), rg.integers(2, 6)), rg.uniform(-.9, .9), rg.uniform(.006, .016)); q += rg.uniform(.7, 1.9)
# çakılda adım
def adim(g): n = int(.16 * SR); u = np.arange(n) / SR; x = rg.standard_normal(n) * (np.exp(-u / .022) + .6 * np.exp(-np.maximum(u - .055, 0) / .03) * (u > .055)) * (rg.random(n) < .25); return bp(x, 900, 7500) * g
q = .05
while not V6 and q < 2.4: ekle(q, adim(1), .05, .16 * (1 - q / 3.2)); q += .285            # koşu, uzaklaşır
if V6: [ekle(.23 + i * .467, adim(1), .1 * (-1) ** i, .17) for i in range(6)]            # koşu: ayak yere değdiği anlar (klipten ölçüldü)
for i in range(8): ekle(OY + .15 + i * .56, adim(1), .05, .07)
for i in range(46): q = OG + i * .155 + rg.uniform(-.04, .04); ekle(q, adim(1), rg.uniform(-.3, .4), .055 * max(0, 1 - i / 60))   # on kişi
# telefon: iki titreşim, kendi zilimiz (ekran göze gelince kesilir); âyetten sonra sessizlikte tek titreşim
TL = S['telefon']; sfx_ = np.zeros((N, 2)); bah = zarf([(0, 1), (OY + 1.9, 1), (OY + 2.4, .22), (TL['in'], .22), (TL['in'] + .5, 1), (N / SR, 1)]); A *= bah[:, None]
def titre(d=.5): u = np.arange(int(d * SR)) / SR; x = sum(np.sin(2 * np.pi * 172 * k * u + k) / k ** .55 for k in range(1, 15)) * (.72 + .28 * np.sin(2 * np.pi * 43 * u)); return (x + .5 * bp(rg.standard_normal(len(u)), 1500, 4000)) * np.clip(u / .015, 0, 1) * np.clip((d - u) / .04, 0, 1) * .045
def koy(at, x, p, g): i = int(at * SR); sfx_[i:i + len(x)] += pan(x, p) * g
for q in TL['bzz']: koy(q, titre(), .35, 1.5)
def zil(n):   # sade üç nota, tahta çubuk tınısı
    x = np.zeros(int(n * SR)); q = 0.
    while q < n - .05:
        for f in (988, 1319, 1175):
            i = int(q * SR); u = np.arange(max(0, min(int(.35 * SR), len(x) - i))) / SR; x[i:i + len(u)] += (np.sin(2 * np.pi * f * u) + .25 * np.sin(2 * np.pi * f * 4 * u) * np.exp(-u / .02)) * np.exp(-u / .10); q += .15
        q += .17
    return x * np.clip((n - np.arange(len(x)) / SR) / .02, 0, 1)
zl = zil(TL['sus'] - TL['zil']); zl *= np.linspace(.55, 1, len(zl)); koy(TL['zil'], zl, .3, .075); koy(TL['bag'], titre(.55), .15, 2.1)
for i in range(0 if V6 else 6): ekle(YV + .3 + i * .42, adim(1), rg.uniform(-.2, .2), .06)
# çite sürünen el: yaprak hışırtısı
def hisir(a, b, g):
    n = int((b - a) * SR); u = np.arange(n) / SR; x = bp(rg.standard_normal(n), 1800, 9000); m = np.interp(u, np.arange(0, b - a + .1, .045), rg.uniform(.15, 1, len(np.arange(0, b - a + .1, .045))) ** 2); return x * m * np.clip(u / .12, 0, 1) * np.clip((b - a - u) / .2, 0, 1) * g
ekle(HK + 1.25, hisir(0, OG - HK - 1.3, 1), .45, .085); ekle(OY + .1, hisir(0, 2.1, 1), .45, .085); c = sc['sinav'][0] + S['sinav']['cevap'] + .35; ekle(c, hisir(0, sc['sinav'][1] - c - .1, 1), .45, .08)
for a, b in [S['music']['silence']]: A *= (1 - .92 * np.clip((t - a + .2) / .2, 0, 1) * np.clip((b - t + .1) / .1, 0, 1))[:, None]   # sınavdaki sessizlik korunur
du = np.zeros(N)
for v in S['vo']: du[int((v['at'] - .1) * SR):int((v['at'] + v['b'] - v['a'] + .15) * SR)] = 1
k = int(.15 * SR); du = np.convolve(du, np.ones(k) / k, 'same'); A *= (1 - .5 * du)[:, None]
A *= 1.5; m = taban + A + sfx_ * (1 - .35 * du)[:, None]; m[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; f = int(.5 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None]; m /= max(1, np.abs(m).max() / .95)
w = wave.open(H + ('/mix6.wav' if V6 else '/mix5.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close(); print('ortam/taban dB', round(20 * np.log10(A.std() / taban.std()), 1))
