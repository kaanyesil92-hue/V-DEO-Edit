"""katmanları üst üste koyup 1080x1920 önizleme üretir: python3 preview.py out.png l1 l2 ..."""
import sys, os
from PIL import Image
from core import OUT, OX, OY, SS, W, H
out = sys.argv[1]; names = sys.argv[2:]
base = None
for n in names:
    im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA')
    base = im if base is None else Image.alpha_composite(base, im)
x0, y0 = int(OX * SS), int(OY * SS)
base = base.crop((x0, y0, x0 + int(W * SS), y0 + int(H * SS))).resize((540, 960), Image.LANCZOS)
base.convert('RGB').save(out)
