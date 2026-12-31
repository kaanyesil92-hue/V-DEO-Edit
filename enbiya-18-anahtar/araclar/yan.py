"""Deneme karelerini yan yana dizer: python3 yan.py CIKTI.png YUKSEKLIK dosya..."""
import sys; from PIL import Image
o, h, *F = sys.argv[1:]; h = int(h); I = [Image.open(f).convert('RGB') for f in F]; I = [i.resize((round(i.width * h / i.height), h), 3) for i in I]; k = Image.new('RGB', (sum(i.width + 6 for i in I), h)); x = 0
for i in I: k.paste(i, (x, 0)); x += i.width + 6
k.save(o)
