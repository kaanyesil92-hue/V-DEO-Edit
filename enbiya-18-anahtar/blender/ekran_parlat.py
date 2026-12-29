"""Telefon ekranındaki anahtar: gerçeğinden daha doygun ve ışıltılı. python3 ekran_parlat.py"""
from PIL import Image, ImageEnhance, ImageFilter, ImageChops; import numpy as np
im = Image.open('doku/ekran.png').convert('RGB'); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.25)).enhance(1.15); a = np.asarray(im).astype(float); m = (a[..., 0] > 150) & (a[..., 2] < a[..., 0] * .60)
g = Image.fromarray((a * m[..., None]).astype('uint8')).filter(ImageFilter.GaussianBlur(16)); ImageChops.screen(im, ImageEnhance.Brightness(g).enhance(.40)).save('doku/ekran_parlak.png')
