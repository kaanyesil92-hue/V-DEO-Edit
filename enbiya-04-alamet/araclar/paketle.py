"""python3 paketle.py ANA [YEDEK...] : Blender çıktılarını public/v4'e sıkıştırır (jpg / saydam webp). Eksik kare en yakın kareyle doldurulur (önizleme)."""
import sys, os, re, glob, shutil, json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
K = sys.argv[1:]; V = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'v4'); eksik = []
kutuk = [i for i in range(150) if 44 <= i <= 100 or i % 2 == 0 or i == 149]
IS = [('kson', 'ksonb/c149.jpg', 'jpg'), ('kamb', 'kambb/c149.jpg', 'jpg')] + [(f'kutuk/c{i:03d}', f'kutuk/c{i:03d}.jpg', 'jpg') for i in kutuk]
IS += [('sokak/gok', 'sokak/gok.png', 'jpg')] + [(f'sokak/{n}', f'sokak/{n}.png', 'webp') for n in ['zemin', 'adam1', 'islak'] + [f'atki{i:02d}' for i in range(20)] + [f'sem{i:02d}' for i in range(15)] + [f'gaz{i:02d}' for i in range(16)]]
IS += [(f'anne/{n}', f'anne/{n}.png', 'webp') for n in ('arka', 'on')] + [('hekim/arka', 'hekim/arka.png', 'jpg')] + [(f'hekim/{n}', f'hekim/{n}.png', 'webp') for n in ('v0', 'v0.35', 'v0.7', 'v1')] + [(f'toprak/f{i:02d}', f'toprak/f{i:02d}.jpg', 'jpg') for i in range(45)]
IS += [('kok', 'kok/kok.jpg', 'jpg')]
def bul(p):
    for k in K:
        if os.path.exists(f'{k}/{p}'): return f'{k}/{p}', False
    m = re.match(r'(.*?)(\d+)(\.\w+)$', p); en = None
    if m:
        for k in K:
            for q in glob.glob(f'{k}/{glob.escape(m[1])}*{m[3]}'):
                n = re.match(r'(\d+)$', os.path.basename(q)[len(os.path.basename(m[1])):-len(m[3])])
                if n and (en is None or abs(int(n[1]) - int(m[2])) < en[0]): en = (abs(int(n[1]) - int(m[2])), q)
    return (en[1], True) if en else (None, True)
def yap(j):
    ad, p, t = j; s, y = bul(p); o = f'{V}/{ad}.{t}'; os.makedirs(os.path.dirname(o), exist_ok=True)
    if y: eksik.append(ad)
    if not s: return
    if not y and os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(s) and not os.path.exists(o + '.y'): return
    if y: open(o + '.y', 'w').close()
    elif os.path.exists(o + '.y'): os.remove(o + '.y')
    if s.endswith('.jpg') and t == 'jpg': shutil.copy(s, o); return
    im = Image.open(s); im.convert('RGB').save(o, quality=93) if t == 'jpg' else im.save(o, quality=91, method=4, exact=False)
with ThreadPoolExecutor(3) as e: list(e.map(yap, IS))
for k in K:   # kökün ışıklı katmanı: resim + maske = saydam webp
    if os.path.exists(f'{k}/kok/maske.jpg'): im = Image.open(f'{k}/kok/kok.jpg').convert('RGB'); im.putalpha(Image.open(f'{k}/kok/maske.jpg').convert('L')); im.save(V + '/kokisik.webp', quality=91, method=4); break
for k in K:
    if os.path.exists(f'{k}/anne/ekran.json'): shutil.copy(f'{k}/anne/ekran.json', V + '/../../src/v4/ekran.json'); break
shutil.copy(V + '/../al/ahsap.jpg', V + '/ahsap.jpg'); print('eksik/yedek:', len(eksik), eksik[:6])
