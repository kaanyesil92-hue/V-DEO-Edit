"""klip.mp4 sesi + 15. sn'den sonra kuş seslerinin uzatılması → out/mix.wav (26,5 sn). Kullanım: python3 audio/sound.py"""
import subprocess, numpy as np
SR = 48000; SURE = 26.5
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/klip.mp4', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64); x = x[:int(15 * SR)]
n = int(SURE * SR); y = np.zeros((n, 2)); y[:len(x)] = x
db = lambda d: 10 ** (d / 20)
kus = x[int(12.4 * SR):int(14.9 * SR)]; L = len(kus); F = int(0.6 * SR)
w = np.ones(L); r = np.sin(np.linspace(0, np.pi / 2, F)); w[:F] = r; w[-F:] = r[::-1]
s = int(14.9 * SR); y[s - F:] = 0; tail = x[s - F:s] * r[::-1, None]; y[s - F:s] += tail
p = s - F
while p < n:
    m = min(L, n - p); y[p:p + m] += (kus * w[:, None])[:m]; p += L - F
t = np.arange(n) / SR
g = np.interp(t, [0, .8, 1.3, 2.45, 2.55, 9.8, 9.9, 11.6, 12.4, SURE], [0, 0, -5, -5, 0, 0, 9, 9, 8.5, 8.5])   # ilk çekiş kısılır; "pıt" ve kuşlar duyulsun
y *= db(g)[:, None]; y *= np.interp(t, [0, 25.3, SURE], [1, 1, 0])[:, None]
y *= 0.89 / np.abs(y).max()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', 'out/mix.wav'], input=y.astype(np.float32).tobytes(), check=True)
