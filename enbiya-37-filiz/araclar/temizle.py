"""klip.mp4 → klip-temiz.mp4: (1) sulama kabının ağzındaki koyu delik düz yeşille kapanır (göze benziyordu),
(2) uzay planının kullanılan karesinde (211, 8,75 sn) yanak kenarı saç rengine boyanır. opencv-python-headless ister."""
import subprocess, numpy as np, cv2
W, H, FPS = 720, 1280, 24
o = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', 'public/klip.mp4', '-vf', 'scale=in_color_matrix=bt601', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
y = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '10', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', 'public/klip-temiz.mp4'], stdin=subprocess.PIPE)
m = np.zeros((H, W), np.uint8); cv2.ellipse(m, (528, 727), (8, 12), -18, 0, 360, 255, -1)
a = cv2.GaussianBlur(m, (0, 0), 1.0).astype(np.float32)[..., None] / 255
i = 0
while True:
    b = o.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    i += 1; f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
    if i <= 60 or i > 236:                      # pencere önü planları
        renk = np.median(f[728:738, 494:508].reshape(-1, 3), 0) * 1.12
        d = np.full_like(f, renk)
        f = f * (1 - a) + np.clip(d, 0, 255) * a
    if 211 <= i <= 212:                         # yalnız ensesi görünsün
        k = f[530:592, 345:384]; ten = ((k[..., 2] > k[..., 0] + 25) & (k[..., 2] > 100)).astype(np.uint8)
        # kazak da kırmızı ağırlıklı: mavisi düşük olanlar kazaktır, dokunma
        ten &= (k[..., 0] > 70).astype(np.uint8)
        ten = cv2.dilate(ten, np.ones((5, 5), np.uint8)); ten[(k[..., 0] < 45) & (k[..., 2] > 90)] = 0; t = cv2.GaussianBlur(ten.astype(np.float32), (0, 0), 0.7)[..., None]
        sac = np.array([24, 20, 20], np.float32) + 4 * np.sin(np.arange(39)[None, :, None] * 0.9 + np.arange(62)[:, None, None] * 0.4)
        k[:] = k * (1 - t) + np.clip(sac, 0, 255) * t
    y.stdin.write(f.round().clip(0, 255).astype(np.uint8).tobytes())
y.stdin.close(); y.wait(); print(i, 'kare')
