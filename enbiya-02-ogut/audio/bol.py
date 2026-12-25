"""Cem kaydı (vo/vo_all.mp3) → vo/kes.json: 15 cümlenin temiz başlangıç/bitişi ve kelime zamanları (ElevenLabs)."""
import subprocess, os, json, numpy as np
H = os.path.dirname(os.path.abspath(__file__)) + '/vo/'; SR = 48000
# her cümle: kelime başlangıçları …, son kelimenin bitişi
C = [[0, .16, .72, 1.2, 1.6, 1.72, 2.04, 2.24], [2.64, 3.12, 3.28, 3.48, 4.08], [4.453, 4.96, 5.36, 5.6, 6.16], [6.28, 6.48, 6.72, 7.28], [7.76, 8.08, 8.48],
     [8.853, 9.44, 10, 10.24, 10.4], [10.773, 10.96, 11.36], [11.787, 12.24], [12.533, 12.96, 13.2, 13.52, 13.92], [14.347, 14.56, 15.2], [15.68, 15.84, 16.4, 16.64, 17.04, 17.52],
     [17.893, 18.64, 19.32, 19.6, 19.84, 20.32, 20.56, 20.92, 21.36, 21.76, 22.08, 22.72, 22.88, 23.32, 23.84, 24.24, 24.36, 24.88, 25.2, 26], [26.453, 27.2, 27.76], [28.08, 28.88, 29.12, 29.76, 30.24, 30.6, 30.88], [31.387, 31.6, 32.24]]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', H + 'vo_all.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
k = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')); K = [0]
for a, b in zip(C, C[1:]): i, j = int((a[-1] - .06) * SR), int((b[0] + .06) * SR); K.append(i + int(np.argmin(e[i:j])))
K.append(len(x)); O = []
for c, a, b in zip(C, K, K[1:]):
    w = np.where(e[a:b] > .01)[0]; i, j = max(a, a + w[0] - int(.03 * SR)) / SR, min(b, a + w[-1] + int(.10 * SR)) / SR
    O.append({'a': round(i, 3), 'b': round(j, 3), 'k': [round(max(0, t - i), 3) for t in c[:-1]]}); print(len(O) - 1, round(j - i, 2), f'kesim {20 * np.log10(e[a] + 1e-6):.0f} dB')
json.dump(O, open(H + 'kes.json', 'w'), indent=0)
