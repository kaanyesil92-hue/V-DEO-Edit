"""python3 ekran.py CIKTI.png DUS : telefon ekranı ("Annem" görüşmesi). DUS 0 = canlı dalga, 1 = titrek ve alçalmış"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT, DUS = sys.argv[1], float(sys.argv[2]); F = os.environ['FONT']; W, H = 790, 1690; f = lambda n, s: ImageFont.truetype(f'{F}/{n}.ttf', s)
y = np.linspace(0, 1, H)[:, None, None]; im = Image.fromarray((np.array([18, 52, 60]) * (1 - y) + np.array([7, 16, 27]) * y).repeat(W, 1).astype(np.uint8)); d = ImageDraw.Draw(im); o = lambda yy, t, fo, c: d.text((W / 2, yy), t, font=fo, fill=c, anchor='mm')
d.rounded_rectangle((W / 2 - 95, 34, W / 2 + 95, 66), 16, fill=(3, 5, 8)); o(235, 'Annem', f('m800', 118), (250, 244, 228)); o(345, '02:14', f('m700', 50), (150, 186, 186))
rng = np.random.default_rng(4); n = 25
for i in range(n):
    u = i / (n - 1); e = .35 + .65 * abs(np.sin(i * 1.27) * np.cos(i * .41 + .6)); a = 200 * e * np.sin(np.pi * (.08 + .84 * u)) ** .6; s = 1 if DUS == 0 else (1 if u < .36 else max(.07, .62 * np.exp(-(u - .36) * 5.2)) * (1 if i % 2 else .45)); h = max(9, a * (1 - DUS + DUS * s)); x = 78 + i * (W - 156) / (n - 1); c = (240, 181, 58) if (DUS == 0 or u < .36) else (108, 170, 205); d.rounded_rectangle((x - 8, 690 - h, x + 8, 690 + h), 8, fill=c)
d.rounded_rectangle((250, 1010, W - 52, 1160), 46, fill=(38, 104, 108)); d.polygon([(W - 110, 1150), (W - 60, 1196), (W - 66, 1120)], fill=(38, 104, 108)); d.text(((250 + W - 52) / 2, 1083), 'İyiyim.', font=f('m800', 74), fill=(250, 244, 228), anchor='mm')
d.rounded_rectangle((W / 2 - 150, 1450, W / 2 + 150, 1556), 40, fill=(176, 52, 44)); o(1502, 'Kapat', f('m700', 46), (255, 240, 230)); im.save(OUT)
