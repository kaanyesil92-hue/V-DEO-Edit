"""python3 araclar/paketle.py FILM_KLASORU : Blender karelerini public/film'e hazırlar (1080x1920 Lanczos + hafif keskinlik; arılar saydam webp, kanat kumlanması yumuşatılır).
Eksik kareler en yakın kareyle doldurulur (önizleme). python3 araclar/paketle.py --video FILM : kareleri depoda saklanacak küçük dosyalara yazar (kareler/). --ac : kareler/ klasöründen public/film'i geri açar."""
import sys, os, glob, re, shutil, subprocess
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
import numpy as np
from scipy.ndimage import gaussian_filter
K = sys.argv[-1]; H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = H + '/public/film'
N = {'kuru_dongu': range(54), 'kuru_dur': range(48), 'mor_giris': range(26), 'mor_dongu': range(60), 'mor_yol': range(60), 'tom_yol': range(60), 'kovan': [*range(84), *range(100, 136), *range(200, 290)]}   # 200-289: v9, bizim arı bekler, kâşif gelir
def kare(j):
    s, o = j; im = Image.open(s).convert('RGB').resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2)); im.save(o, quality=90, subsampling=0)
# v9 katmanları (blender/yakin.py, cikmaz_film.py, araclar/yuru.py): python3 araclar/paketle.py --v9 FILM
SAY = {'kuru/basak': ('basak', 1, 0), 'kuru/uc': ('yakin_uc', 24, 1), 'kuru/kon': ('yakin_kon', 16, 0), 'kuru/kirinti': ('kirinti', 54, 0), 'polen/polen': ('ari_polen', 24, 1), 'kapanir': ('kapanir', 12, 0), 'acilir': ('acilir', 30, 0), 'ok': ('ok', 38, 0)}   # kaynak: (set, kare, kanat yumuşat)
def saydam(j):
    s, o, yum = j; im = Image.open(s).convert('RGBA')
    if yum:
        a = np.asarray(im).astype(np.float32) / 255; A = a[..., 3:]; p = a[..., :3] * A; b = lambda x, r: gaussian_filter(x, (r, r, 0)); q = np.concatenate([p, A], -1); w = np.clip(b((A > .72).astype(np.float32), 1.5) * 1.6, 0, 1); q = q * w + b(q, 2.0) * (1 - w); al = q[..., 3:]; im = Image.fromarray((np.clip(np.concatenate([np.where(al > 1e-3, q[..., :3] / np.maximum(al, 1e-3), 0), al], -1), 0, 1) * 255 + .5).astype(np.uint8))
    im.save(o, quality=93, method=4)
def v9(F):
    I, B = [], []
    for k, (ad, n, yum) in SAY.items():
        os.makedirs(f'{O}/{ad}', exist_ok=True)
        for i in range(n):
            s, o = f'{F}/{k}/a{i:02d}.png', f'{O}/{ad}/a{i:02d}.webp'
            if os.path.exists(s) and not (os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s)): I.append((s, o, yum))
    for ad in ('yuru', 'ileri'):
        os.makedirs(f'{O}/{ad}', exist_ok=True)
        for s in sorted(glob.glob(f'{F}/{ad}/a*.png')):
            o = f'{O}/{ad}/k{os.path.basename(s)[1:4]}.jpg'
            if not (os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s)): B.append((s, o))
    with ProcessPoolExecutor(3) as e: list(e.map(saydam, I)); list(e.map(kare, B, chunksize=4))
    print('v9 yazılan', len(I), len(B))
def ari(j):
    s, o = j; a = np.asarray(Image.open(s).convert('RGBA')).astype(np.float32) / 255; A = a[..., 3:]; p = a[..., :3] * A
    b = lambda x, r: gaussian_filter(x, (r, r, 0))
    q = np.concatenate([p, A], -1); y = b(q, 2.2); g = b((A > .72).astype(np.float32), 1.5); w = np.clip(g * 1.6, 0, 1); q = q * w + y * (1 - w); al = q[..., 3:]; c = np.where(al > 1e-3, q[..., :3] / np.maximum(al, 1e-3), 0)
    Image.fromarray((np.clip(np.concatenate([c, al], -1), 0, 1) * 255 + .5).astype(np.uint8)).resize((1100, 900), Image.LANCZOS).save(o, quality=92, method=4)
if __name__ == '__main__':
    if '--v9' in sys.argv: v9(K); sys.exit()
    if '--video' in sys.argv:
        os.makedirs(H + '/kareler', exist_ok=True)
        for ad, ks in N.items():
            if os.environ.get('YALNIZ') and ad not in os.environ['YALNIZ'].split(','): continue   # YALNIZ=kovan,mor_yol : yalnız bu setler
            open('/tmp/l.txt', 'w').write(''.join(f"file '{K}/{ad}/k{k:03d}.jpg'\nduration 0.0333333\n" for k in ks)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-r', '30', '-f', 'concat', '-safe', '0', '-i', '/tmp/l.txt', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', f'{H}/kareler/{ad}.mp4'], check=True)
        for h in ('kuru', 'mor', 'toz', 'polen'): shutil.copytree(f'{O}/ari_{h}', f'{H}/kareler/ari_{h}', dirs_exist_ok=True)
        sys.exit()
    if '--ac' in sys.argv:   # depodaki kareler/ -> public/film
        for ad, ks in N.items():
            t = f'{O}/{ad}/_'; os.makedirs(t, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{H}/kareler/{ad}.mp4', '-fps_mode', 'passthrough', '-q:v', '2', t + '/%04d.png'], check=True); f = sorted(glob.glob(t + '/*.png')); assert len(f) == len(ks), (ad, len(f), len(ks))
            for p, k in zip(f, ks): kare((p, f'{O}/{ad}/k{k:03d}.jpg'))
            shutil.rmtree(t)
        for h in ('kuru', 'mor', 'toz', 'polen'): shutil.copytree(f'{H}/kareler/ari_{h}', f'{O}/ari_{h}', dirs_exist_ok=True)
        sys.exit()
    I, B, eks = [], [], []
    for ad, ks in N.items():
        os.makedirs(f'{O}/{ad}', exist_ok=True); var = sorted(int(re.search(r'k(\d+)', p)[1]) for p in glob.glob(f'{K}/{ad}/k*.jpg'))
        for k in ks:
            o = f'{O}/{ad}/k{k:03d}.jpg'
            if not var: eks.append(ad); break
            v = min(var, key=lambda q: abs(q - k)); s = f'{K}/{ad}/k{v:03d}.jpg'; yed = v != k; eks += [f'{ad}{k}'] * yed
            if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s) and not os.path.exists(o + '.y') : continue
            if yed: open(o + '.y', 'w').close()
            elif os.path.exists(o + '.y'): os.remove(o + '.y')
            I.append((s, o))
    for h in ('kuru', 'mor', 'toz'):
        os.makedirs(f'{O}/ari_{h}', exist_ok=True)
        for k in range(24):
            s, o = f'{K}/ari_{h}/a{k:02d}.png', f'{O}/ari_{h}/a{k:02d}.webp'
            if os.path.exists(s) and not (os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s)): B.append((s, o))
    with ProcessPoolExecutor(2) as e: list(e.map(kare, I, chunksize=4)); list(e.map(ari, B))
    if os.path.exists(K + '/kovan/yer.json'): shutil.copy(K + '/kovan/yer.json', H + '/src/yer.json')
    print('yazılan', len(I) + len(B), 'eksik/yedek', len(eks), eks[:5])
