# Fisilti karesinde yandan gorunen yuzleri cit dokusuyla kapatir; girdi: Kling'in ham karesi (1536x2720).
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im=Image.open('kling/fisilti-ham.png').convert('RGB'); a=np.asarray(im).astype(float)/255
def m(polys,blur):
    k=Image.new('L',im.size,0); d=ImageDraw.Draw(k)
    for p in polys: d.polygon([(700+x/2,1060+y/2) for x,y in p],fill=255)
    return np.asarray(k.filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
P=[[(425,235),(455,250),(500,345),(520,440),(590,480),(655,560),(625,592),(560,602),(525,575),(478,478),(470,420),(448,330)],
   [(0,570),(35,575),(75,500),(95,450),(98,520),(70,600),(20,665),(-60,720),(-70,600)],
   [(143,505),(175,560),(205,600),(255,660),(248,695),(200,645),(165,580)]]
k=m(P,2.2)[...,None]
cit=np.roll(a,(480,330),axis=(0,1))   # arkadaki koyu cit: 480 px yukaridan, 330 px soldan
a=a*(1-k)+cit*k*0.95
# aksam: kareyi hafif koyult
a=np.clip(a,0,1)**1.12*np.array([.88,.92,1.0])
Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save('k3-fisilti-golge.png')
