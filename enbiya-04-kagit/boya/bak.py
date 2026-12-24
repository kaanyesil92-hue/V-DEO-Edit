"""python bak.py CIKTI.png olcek ad1 ad2 ...  (sırayla üst üste) ; '/' yeni kare"""
import sys, json, os; from PIL import Image
K = os.environ.get('CIK', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'k')); o = float(sys.argv[2]); F = [[]]
for a in sys.argv[3:]:
    if a == '/': F.append([])
    else: F[-1].append(a)
S = Image.new('RGB', (int(1080 * o) * len(F), int(1920 * o)))
for i, L in enumerate(F):
    c = Image.new('RGBA', (1080, 1920), (30, 60, 70, 255))
    for a in L: d = json.load(open(f'{K}/{a}.json')); im = Image.open(f'{K}/{a}.webp').convert('RGBA'); t = Image.new('RGBA', c.size); t.paste(im, (d['x'], d['y'])); c = Image.alpha_composite(c, t)
    S.paste(c.convert('RGB').resize((int(1080 * o), int(1920 * o)), 1), (i * int(1080 * o), 0))
S.save(sys.argv[1])
