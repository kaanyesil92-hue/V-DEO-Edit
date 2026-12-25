"""python3 kok_yazi.py GIRDI CIKTI (yazi.py çıktısının üstüne) : kök kareye kol uçlarındaki kelimeleri bindirir; ortak l ve m harfleri altın"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920)); f = ImageFont.truetype(os.environ['FONT'] + '/m800.ttf', 74)
for w, x, y in (('alâmet', 205, 1118), ('ilim', 545, 1284), ('âlim', 880, 1118)):
    lay = Image.new('RGBA', im.size); d = ImageDraw.Draw(lay); X = x - f.getlength(w) / 2
    for c in w: d.text((X, y), c, font=f, fill=(255, 198, 92, 255) if c in 'lm' else (250, 244, 228, 255), anchor='ls'); X += f.getlength(c)
    a = lay.getchannel('A'); g = Image.new('RGBA', im.size, (8, 5, 3, 0)); g.putalpha(a.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 1.7)))); im.paste(g, (0, 0), g); im.paste(lay, (0, 0), lay)
im.save(sys.argv[2], quality=94)
