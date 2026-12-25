"""vo_all.mp3 → v00..v22.wav : cümle sınırları ElevenLabs kelime zamanlarından, kesim yeri aradaki en sessiz an."""
import subprocess, os, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + '/vo/'; SR = 48000
B = [(0, 2.24), (2.453, 3.76), (3.88, 4.88), (5, 6), (6.48, 8.88), (9.307, 11.04), (11.387, 12.56), (12.92, 14), (14.12, 15.28), (15.573, 16.24), (16.68, 18.24), (18.667, 21.68), (22.08, 25.2), (25.413, 27.36), (27.733, 29.84), (30.32, 33.04), (33.52, 34.64), (35.067, 36.64), (37.04, 38.4), (38.68, 41.44), (41.707, 44.32), (44.747, 46.8), (46.92, 48.5)]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', H + 'vo_all.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
k = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')); C = [0]
for (a, b), (c, d) in zip(B, B[1:]): i, j = int((b - .06) * SR), int((c + .06) * SR); C.append(i + int(np.argmin(e[i:j]))); print(f'{C[-1] / SR:.2f}({20 * np.log10(e[C[-1]] + 1e-6):.0f}dB)', end=' ')
HIZ = 1.06   # film 60 sn'ye sığsın diye; perde değişmez
def hiz(y): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={HIZ}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32)
C.append(len(x)); print(); esik = .012
for n, (a, b) in enumerate(zip(C, C[1:])):
    w = np.where(e[a:b] > esik)[0]; i, j = max(a, a + w[0] - int(.03 * SR)), min(b, a + w[-1] + int(.09 * SR)); y = x[i:j].copy(); f = int(.006 * SR); y[:f] *= np.linspace(0, 1, f); f = int(.04 * SR); y[-f:] *= np.linspace(1, 0, f)
    y = hiz(y); o = wave.open(f'{H}v{n:02d}.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close(); print(n, round(len(y) / SR, 2), end=' | ')
print()
