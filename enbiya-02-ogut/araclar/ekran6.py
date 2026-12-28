"""ekran6.py KARE_KLASORU CIKTI.json : telefonun mavi ekranının dört köşesini her karede bulur"""
import numpy as np,glob,json
from PIL import Image
import sys; P=sys.argv[1]+'/'; E={}
for i,k in enumerate(sorted(glob.glob(P+'*.jpg'))):
    a=np.asarray(Image.open(k).convert('RGB')).astype(int); m=(a[...,2]>85)&(a[...,0]<55)&(a[...,1]<85)&(a[...,2]-a[...,1]>55)
    if m.sum()<9000: continue
    # kenar doğruları: satır/sütun uçlarından en küçük kareler
    r=np.where(m.sum(1)>60)[0]; t,b=r[0],r[-1]; h=b-t; ys=np.arange(t+h//8,b-h//8)
    L=np.array([np.where(m[y])[0][0] for y in ys]); R=np.array([np.where(m[y])[0][-1] for y in ys])
    c=np.where(m.sum(0)>60)[0]; w=c[-1]-c[0]; xs=np.arange(c[0]+w//4,c[-1]-w//4); U=np.array([np.where(m[:,x])[0][0] for x in xs]); D=np.array([np.where(m[:,x])[0][-1] for x in xs])
    def fit(x,y):
        for _ in range(4): p=np.polyfit(x,y,1); e=np.abs(np.polyval(p,x)-y); s=e<=max(2,np.percentile(e,80)); x,y=x[s],y[s]
        return np.polyfit(x,y,1)
    l,rr,u,d=fit(ys,L),fit(ys,R),fit(xs,U),fit(xs,D)   # x=ay+b ; y=ax+b
    def kes(v,hh): y=(hh[0]*v[1]+hh[1])/(1-hh[0]*v[0]); return [round(float(v[0]*y+v[1]),1),round(float(y),1)]
    E[i]=[kes(l,d),kes(rr,d),kes(rr,u),kes(l,u)]
json.dump(E,open(sys.argv[2],'w'))
