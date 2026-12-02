"""Geçici, davulsuz, sakin fon müziği (pad + yumuşak çan arpeji, 80 BPM).
Gerçek müzik gelene kadar yer tutucu. Kullanım:
  python3 scripts/fon-muzik.py ../assets/ses/fon-sakin-gecici.m4a
"""
import subprocess, sys, tempfile, wave
import numpy as np

SR = 44100
BPM = 80
VURUS = 60 / BPM
AKOR_SN = VURUS * 8  # her akor 2 ölçü
# Am – F – C – G (frekanslar, Hz)
NOTA = {"A2": 110.0, "C3": 130.81, "E3": 164.81, "F2": 87.31, "A3": 220.0, "G2": 98.0, "B2": 123.47,
        "D3": 146.83, "G3": 196.0, "C4": 261.63, "E4": 329.63, "A4": 440.0, "F3": 174.61, "B3": 246.94, "D4": 293.66}
AKORLAR = [
    (["A2", "E3", "A3", "C4"], ["A4", "E4", "C4", "E4"]),
    (["F2", "C3", "F3", "A3"], ["A4", "F3", "C4", "F3"]),
    (["C3", "G3", "C4", "E4"], ["E4", "C4", "G3", "C4"]),
    (["G2", "D3", "G3", "B3"], ["D4", "B3", "G3", "B3"]),
]
TUR = 2  # döngü sayısı
n = int(SR * AKOR_SN * len(AKORLAR) * TUR) + SR * 4
out = np.zeros(n)
t_akor = np.arange(int(SR * (AKOR_SN + 3))) / SR

def zarf(t, atak, toplam, birakma):
    e = np.clip(t / atak, 0, 1)
    return e * np.clip((toplam - t) / birakma, 0, 1)

for d in range(TUR):
    for i, (pad, arp) in enumerate(AKORLAR):
        bas = int(SR * AKOR_SN * (d * len(AKORLAR) + i))
        ses = np.zeros_like(t_akor)
        for nota in pad:
            f = NOTA[nota]
            for detune in (-0.12, 0.12):
                ff = f * 2 ** (detune / 12)
                ses += (np.sin(2 * np.pi * ff * t_akor) + 0.25 * np.sin(4 * np.pi * ff * t_akor)) * 0.11
        ses *= zarf(t_akor, 1.8, AKOR_SN + 2.5, 2.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * t_akor))
        out[bas:bas + len(ses)] += ses
        # çan arpeji: her vuruşta bir nota, yumuşak üstel sönüm
        for k in range(8):
            f = NOTA[arp[k % 4]] * 2
            nb = bas + int(SR * VURUS * k)
            tt = np.arange(int(SR * 2.2)) / SR
            can = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 2.2)
            can *= np.clip(tt / 0.01, 0, 1) * 0.07
            out[nb:nb + len(can)] += can[: max(0, min(len(can), n - nb))]

out = out[: int(SR * AKOR_SN * len(AKORLAR) * TUR)]
out /= np.abs(out).max() * 1.1
stereo = np.stack([out, np.roll(out, int(SR * 0.012))], 1)
with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
    yol = f.name
with wave.open(yol, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", yol, "-af",
                "aecho=0.8:0.7:120|260:0.25|0.15,lowpass=f=6000,loudnorm=I=-20:TP=-3:LRA=7",
                "-ar", "48000", "-c:a", "aac", "-b:a", "192k", sys.argv[1]], check=True)
print("yazıldı:", sys.argv[1])
