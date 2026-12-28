"""Cem kaydı (vo/vo_all.mp3 + kelime.json) → v00..v21.wav ve kes.json (kelime anları). Kesim, cümle arasındaki en sessiz an."""
import subprocess, os, sys, json, wave, numpy as np
EK = "ek" in sys.argv; V5 = "v5" in sys.argv; V7 = "v7" in sys.argv; V7B = "v7b" in sys.argv; V9 = "v9" in sys.argv; V10 = "v10" in sys.argv; V11 = "v11" in sys.argv; KEL, SES, KES, ILK = ("kelime_v11.json", "vo_v11.mp3", "kes_v11.json", 60) if V11 else ("kelime_v10.json", "vo_v10.mp3", "kes_v10.json", 58) if V10 else ("kelime_v9.json", "vo_v9.mp3", "kes_v9.json", 44) if V9 else ("kelime_ek.json", "vo_ek.mp3", "kes_ek.json", 22) if EK else ("kelime_v5.json", "vo_v5.mp3", "kes_v5.json", 25) if V5 else ("kelime_v7.json", "vo_v7.mp3", "kes_v7.json", 34) if V7 else ("kelime_v7b.json", "vo_v7b.mp3", "kes_v7b.json", 42) if V7B else ("kelime.json", "vo_all.mp3", "kes.json", 0)   # "bol.py ek": v3'ün üç yeni cümlesi → v22..v24; "bol.py v5": senaryo v5'in cümleleri → v25..v33 ("buldu" ayrı); "bol.py v7": senaryo v7 → v34..v41; "v7b": "Yani adresi verdi." → v43 (v42 kullanılmaz); "v9": senaryo v9 → v44..v57; "v10" → v58, v59; "v11" → v60..v72
H = os.path.dirname(os.path.abspath(__file__)) + '/vo/'; SR = 48000; W = json.load(open(H + KEL)); HIZ = 1.05   # film 60 sn'ye sığsın diye; perde değişmez
N = [5, 4, 4, 4, 3, 5, 6, 4, 3, 5, 4, 6, 4, 6, 7, 3, 7, 10, 5, 3, 6, 2] if not (EK or V5 or V7 or V7B or V9 or V10 or V11) else [5, 9, 4, 5, 5, 7, 6, 3, 6, 7, 5, 5, 6] if V11 else [6, 9] if V10 else [3, 4, 7, 4, 5, 7, 3, 8, 4, 7, 8, 5, 2, 4] if V9 else [6, 3] if V7B else [5, 9, 4, 6, 6, 4, 5, 6] if V7 else [4, 9, 5] if EK else [3, 6, 7, 7, 4, 5, 3, 1, 7]; assert sum(N) == len(W), (sum(N), len(W))
C, i = [], 0
for n in N: C.append(W[i:i + n]); i += n
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', H + SES, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16) / 32768
k = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same')); K = [0]
for a, b in zip(C, C[1:]): i, j = int((a[-1][2] - .06) * SR), int((b[0][1] + .05) * SR); K.append(i + int(np.argmin(e[i:j])))
K.append(len(x)); O = []
for n, (c, a, b) in enumerate(zip(C, K, K[1:])):
    if V7B and n == 1: a = int((c[0][1] - .09) * SR)   # kayıtta cümleden önce fazladan ses var, atlanır
    w = np.where(e[a:b] > .010)[0]; i, j = max(a, a + w[0] - int(.03 * SR)), min(b, a + w[-1] + int(.10 * SR)); y = x[i:j].copy(); f = int(.006 * SR); y[:f] *= np.linspace(0, 1, f); f = int(.04 * SR); y[-f:] *= np.linspace(1, 0, f)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={HIZ}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32)
    o = wave.open(f'{H}v{n + ILK:02d}.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
    O.append({'s': round(len(y) / SR, 3), 'k': [round(max(0, q[1] - i / SR) / HIZ, 3) for q in c], 'm': ' '.join(q[0] for q in c)}); print(n, f'{len(y) / SR:.2f}', f'kesim {20 * np.log10(e[a] + 1e-6):.0f}dB', O[-1]['m'])
json.dump(O, open(H + KES, 'w'), ensure_ascii=False, indent=0); print('toplam', round(sum(o['s'] for o in O), 2))
