"""Cem kaydı (vo/vo_v2.mp3 + kelime.json) → v00..v23.wav ve kes.json (kelime anları). Kesim, cümle arasındaki en sessiz an."""
import subprocess, os, sys, json, wave, numpy as np
KEL, SES, KES, ILK = "kelime.json", "vo_v2.mp3", "kes.json", 0
H = os.path.dirname(os.path.abspath(__file__)) + '/vo/'; SR = 48000; W = json.load(open(H + KEL)); HIZ = 1.08   # film 60 sn'ye sığsın diye; perde değişmez
N = [4, 2, 6, 7, 6, 6, 5, 5, 4, 5, 2, 3, 5, 5, 4, 6, 5, 4, 6, 4, 4, 3, 4, 8]; assert sum(N) == len(W), (sum(N), len(W))
C, i = [], 0
for n in N: C.append(W[i:i + n]); i += n
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', H + SES, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
k = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')); K = [0]
for a, b in zip(C, C[1:]): i, j = int((a[-1][2] - .06) * SR), int((b[0][1] + .05) * SR); K.append(i + int(np.argmin(e[i:j])))
K.append(len(x)); O = []
for n, (c, a, b) in enumerate(zip(C, K, K[1:])):
    w = np.where(e[a:b] > .010)[0]; i, j = max(a, a + w[0] - int(.03 * SR)), min(b, a + w[-1] + int(.10 * SR)); y = x[i:j].copy(); f = int(.006 * SR); y[:f] *= np.linspace(0, 1, f); f = int(.04 * SR); y[-f:] *= np.linspace(1, 0, f)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={HIZ}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32)
    o = wave.open(f'{H}v{n + ILK:02d}.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
    O.append({'s': round(len(y) / SR, 3), 'k': [round(max(0, q[1] - i / SR) / HIZ, 3) for q in c], 'm': ' '.join(q[0] for q in c)}); print(n, f'{len(y) / SR:.2f}', f'kesim {20 * np.log10(e[a] + 1e-6):.0f}dB', O[-1]['m'])
json.dump(O, open(H + KES, 'w'), ensure_ascii=False, indent=0); print('toplam', round(sum(o['s'] for o in O), 2))
