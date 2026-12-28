import numpy as np
from PIL import Image, ImageDraw, ImageFilter
def poly(size,ps,blur,f=lambda x,y:(x,y)):
    k=Image.new('L',size,0); d=ImageDraw.Draw(k)
    for p in ps: d.polygon([f(x,y) for x,y in p],fill=255)
    return np.asarray(k.filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
def yaz(a,ad): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(ad)
# fisildasanlar: mavi -> lacivert, kiremit -> gri
im=Image.open('kling/fisilti-golge.png').convert('RGB'); a=np.asarray(im).astype(float)/255
R,G,B=a[...,0],a[...,1],a[...,2]; L=(a@[.3,.59,.11])[...,None]
f=lambda x,y:(140+x*1250/900,1000+y*1250/900)
M=poly(im.size,[[(285,240),(330,243),(385,285),(431,343),(433,370),(430,400),(431,560),(441,600),(441,648),(385,660),(412,715),(330,770),(195,745),(197,602),(150,604),(132,570),(135,420),(170,320)]],2,f)
K=poly(im.size,[[(222,140),(312,185),(318,246),(290,262),(225,320),(190,350),(175,430),(165,560),(150,592),(170,612),(192,645),(205,660),(120,660),(10,610),(30,420),(65,280),(100,190)]],2,f)
sm=lambda v,lo,hi:np.clip((v-lo)/(hi-lo),0,1)
bul=lambda w:np.asarray(Image.fromarray((w*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[...,None]/255
mavi=bul(M*sm((B-np.maximum(R,G*.92))/(B+.02),.05,.14)*sm(B,.13,.2))
kir=bul(K*sm((R-B)/(R+.02),.08,.17)*sm(R,.08,.13))
a=a*(1-mavi)+L*np.array([.42,.50,.82])*mavi
a=a*(1-kir)+L*np.array([1.25,1.27,1.34])*kir
yaz(a,'k4-fisilti.png')
# cikan uc kisi: yandan gorunen sakal -> sisli cayir
im=Image.open('kling/uc-ham.png').convert('RGB'); u=np.asarray(im).astype(float)/255
for ps,dx in [([[(400,1320),(404,1317),(418,1317),(420,1352),(403,1352),(400,1343)]],-34),
              ([[(1136,1325),(1150,1326),(1152,1348),(1143,1358),(1134,1358)]],34),
              ([[(1221,1330),(1229,1328),(1230,1348),(1222,1345)]],-24)]:
    k=poly(im.size,ps,1.2)[...,None]; u=u*(1-k)+np.roll(u,dx,axis=1)*k
yaz(u,'k4-uc.png')
