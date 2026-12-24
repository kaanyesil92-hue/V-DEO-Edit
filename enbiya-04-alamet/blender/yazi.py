"""python3 yazi.py GIRDI.png CIKTI.jpg "satır|*vurgulu* satır" [nabiz] : örnek kareye film yazısı bindirir"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = os.environ['FONT']; PF = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'node_modules/@fontsource/playfair-display/files/playfair-display-%s-700-italic.woff'); im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS); B = 55
m = ImageFont.truetype(f'{F}/m800.ttf', B); p1, p2 = [ImageFont.truetype(PF % x, int(B * 1.14)) for x in ('latin', 'latin-ext')]
if len(sys.argv) > 4:   # kalp atışı çizgisi (filmde hareketli)
    l = Image.new('RGBA', im.size); d = ImageDraw.Draw(l); P = []; x = -20; Y = 1160
    while x < 1120: P += [(x, Y), (x + 90, Y), (x + 112, Y - 22), (x + 134, Y), (x + 156, Y + 16), (x + 184, Y - 130), (x + 214, Y + 92), (x + 240, Y - 14), (x + 262, Y)]; x += 340
    d.line(P, fill=(255, 205, 110, 255), width=9, joint='curve'); g = l.filter(ImageFilter.GaussianBlur(16)); im.paste(g, (0, 0), g); im.paste(g, (0, 0), g); im.paste(l, (0, 0), l)
yy = np.arange(1920); a = np.interp(yy, [1120, 1320, 1560, 1920], [0, .62, .62, .40])[:, None, None]; im = Image.fromarray((np.asarray(im) * (1 - a) + np.array([6, 8, 12]) * a).astype(np.uint8))
def parca(s):
    for i, w in enumerate(s.split('*')):
        for ch in w: yield ch, (m if i % 2 == 0 else (p2 if ch in 'ğşİŞĞ' else p1)), i % 2
S = sys.argv[3].split('|')
for j, s in enumerate(S):
    L = [(c, f, e, f.getlength(c)) for c, f, e in parca(s)]; x = 540 - sum(q[3] for q in L) / 2; y = 1420 + (j - (len(S) - 1) / 2) * 92
    lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay)
    for c, f, e, w in L: d.text((x, y), c, font=f, fill=(255, 210, 122, 255) if e else (250, 244, 228, 255), anchor='ls'); x += w
    g = lay.filter(ImageFilter.GaussianBlur(14)); g.putalpha(g.getchannel('A').point(lambda v: v // 2)); im.paste(g, (0, 0), g); im.paste(lay, (0, 0), lay)
im.save(sys.argv[2], quality=93)
