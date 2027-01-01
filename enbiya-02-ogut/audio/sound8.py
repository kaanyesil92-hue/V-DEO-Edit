"""v8 ses: sound.py (V=8: Cem + müzik + efekt) üstüne bahçe ortamı, adımlar, telefon. -> audio/mix8.wav  (scipy ister)"""
import json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(H + '/../src/v8/score.json')); c = S['cek']; SR = 48000
subprocess.run([sys.executable, H + '/sound.py', H + '/taban8.wav'], check=True, env={**os.environ, 'V': '8'})
w = wave.open(H + '/taban8.wav'); taban = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768; os.remove(H + '/taban8.wav')
N = len(taban); t = np.arange(N) / SR; rg = np.random.default_rng(41); A = np.zeros((N, 2)); F = np.zeros((N, 2))
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
pan = lambda x, p: np.column_stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)])
def ekle(at, x, p=0., g=1., B=A):
    i = int(at * SR); j = min(N, i + len(x)); B[i:j] += pan(x[:j - i], p) * g
zarf = lambda P: np.interp(t, [p[0] for p in P], [p[1] for p in P])
dis = zarf([(0, 1), (c['telefon'] + 1.9, 1), (c['telefon'] + 2.5, .4), (c['dalgin'], .3), (c['dalgin'] + .5, .7), (c['kopru'], .8), (c['kopru'] + .4, 1), (c['ayet'] - .3, 1), (c['ayet'] + .3, .4), (c['kosu'], .4), (c['kosu'] + .4, 1), (c['soru'], 1), (c['soru'] + .4, .5), (c['son'], .6), (c['bitis'], .3)])
for k in (0, 1): x = bp(rg.standard_normal(N), 180, 900); A[:, k] += x / x.std() * .010 * (1 + .5 * np.sin(2 * np.pi * t / 7.3 + k) + .3 * np.sin(2 * np.pi * t / 3.1 + 2 * k)) * dis
def kus(f0, n):
    L = []
    for _ in range(n): d = rg.uniform(.05, .11); u = np.arange(int(d * SR)) / SR; f = f0 * (1 + rg.uniform(-.12, .16) * np.sin(np.pi * u / d) + .10 * u / d); L += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / d) ** 1.5, np.zeros(int(rg.uniform(.03, .09) * SR))]
    x = np.concatenate(L); e = np.zeros(len(x) + SR // 2); e[:len(x)] += x
    for d, g in ((.061, .3), (.113, .2), (.19, .12)): i = int(d * SR); e[i:i + len(x)] += x * g
    return e
for a, b in ((.3, c['telefon'] + 1.5), (c['kopru'] + .3, c['ayet'] - .6), (c['kosu'] + .3, c['soru'] - .3)):
    q = a
    while q < b: ekle(q, kus(rg.uniform(2700, 4600), rg.integers(2, 6)), rg.uniform(-.9, .9), rg.uniform(.006, .016)); q += rg.uniform(.7, 1.9)
def adim(): n = int(.16 * SR); u = np.arange(n) / SR; x = rg.standard_normal(n) * (np.exp(-u / .022) + .6 * np.exp(-np.maximum(u - .055, 0) / .03) * (u > .055)) * (rg.random(n) < .25); return bp(x, 900, 7500)
def hisir(n_, g): n = int(n_ * SR); u = np.arange(n) / SR; q = np.arange(0, n_ + .1, .045); return bp(rg.standard_normal(n), 1800, 9000) * np.interp(u, q, rg.uniform(.15, 1, len(q)) ** 2) * np.clip(u / .12, 0, 1) * np.clip((n_ - u) / .2, 0, 1) * g
for z, n in ((0, 6), (c['kosu'], 5)):   # koşu: ayak yere değdiği anlar (klipten ölçüldü)
    for i in range(n): ekle(z + .23 + i * .467, adim(), .1 * (-1) ** i, .17)
for z, n in ((c['ogut'], 6), (c['telefon'], 7), (c['el'], 9), (c['koridor'], 3)):   # yürüyen el
    for i in range(n): ekle(z + .2 + i * .56, adim(), .05, .07)
for i in range(28): ekle(c['oyun'] + i * .15 + rg.uniform(-.04, .04), adim(), rg.uniform(-.3, .4), .05)
ekle(c['ogut'] + .2, hisir(c['telefon'] - c['ogut'] - .2, .085), .45); ekle(c['telefon'], hisir(1.1, .085), .45); ekle(c['el'] + .2, hisir(c['soru'] - c['el'], .085), .45)
def titre(d=.5): u = np.arange(int(d * SR)) / SR; x = sum(np.sin(2 * np.pi * 172 * k * u + k) / k ** .55 for k in range(1, 15)) * (.72 + .28 * np.sin(2 * np.pi * 43 * u)); return (x + .5 * bp(rg.standard_normal(len(u)), 1500, 4000)) * np.clip(u / .015, 0, 1) * np.clip((d - u) / .04, 0, 1) * .045
def zil(n):
    x = np.zeros(int(n * SR)); q = 0.
    while q < n - .05:
        for f in (988, 1319, 1175): i = int(q * SR); u = np.arange(max(0, min(int(.35 * SR), len(x) - i))) / SR; x[i:i + len(u)] += (np.sin(2 * np.pi * f * u) + .25 * np.sin(2 * np.pi * f * 4 * u) * np.exp(-u / .02)) * np.exp(-u / .10); q += .15
        q += .17
    return x * np.clip((n - np.arange(len(x)) / SR) / .02, 0, 1)
for q in (.2, .85): ekle(c['telefon'] + q, titre(), .35, 1.5, F)
z = zil(1.4); ekle(c['telefon'] + 1.45, z * np.linspace(.55, 1, len(z)), .3, .075, F); ekle(S['bzz'], titre(.55), .35, 1.7, F)
a, b = S['music']['silence']; A *= (1 - .7 * np.clip((t - a + .2) / .2, 0, 1) * np.clip((b - t + .1) / .1, 0, 1))[:, None]
du = np.zeros(N)
for v in S['vo']: du[int(max(0, v['at'] - .1) * SR):int((v['at'] + v['b'] - v['a'] + .15) * SR)] = 1
k = int(.15 * SR); du = np.convolve(du, np.ones(k) / k, 'same'); A *= (1.5 * (1 - .5 * du))[:, None]
m = taban + A + F * (1 - .35 * du)[:, None]; m[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; f = int(.5 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None]; m /= max(1, np.abs(m).max() / .95)
w = wave.open(H + '/mix8.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close(); print('mix8', round(N / SR, 2))
