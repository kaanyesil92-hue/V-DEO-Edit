"""bos_yol.py KAYNAK_KARELER CIKTI : ilk 13 kaynak kareden uzaktaki teyzeyi siler (yolun temiz hâli 1. ve 17. kareden birleştirilir). opencv gerekir."""
import cv2, numpy as np, os, sys
X0,Y0,X1,Y1=440,500,760,780
I={n:cv2.imread(f'{sys.argv[1]}/{n:04d}.png') for n in range(1,18)}
C={n:I[n][Y0:Y1,X0:X1] for n in I}
# figür kutuları (tam koordinat): 1. ve 15. karedeki yerlerden ara değer
def kutu(n):
    k=(n-1)/14; a=np.array([544,600,606,657.]); b=np.array([577,626,632,711.]); c=np.array([544,622,612,690.]) if n==9 else None
    T={1:(543,601,602,656),3:(541,603,600,663),5:(539,610,601,675),7:(539,612,605,679),9:(545,618,613,688),11:(553,622,622,697),13:(565,627,634,708),15:(578,627,650,711),17:(590,630,665,720)}
    if n in T: return np.array(T[n],float)
    return (np.array(T[n-1],float)+np.array(T[n+1],float))/2
def maske(n,g=5,sag=34):
    m=np.zeros((Y1-Y0,X1-X0),np.uint8); x0,y0,x1,y1=kutu(n); m[int(y0-Y0-g):int(y1-Y0+g+4),int(x0-X0-g):int(x1-X0+g)]=255
    # gölge sağ altta
    m[int(y1-Y0-22):int(y1-Y0+g+6),int(x0-X0+20):int(x1-X0+sag)]=255
    return m
def hiza(a,b):   # a karesini b'ye taşıyan afin
    g=lambda q:cv2.GaussianBlur(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY),(0,0),1.2).astype(np.float32); M=np.eye(2,3,dtype=np.float32); mk=255-cv2.max(maske(a,14),maske(b,14))
    c,M=cv2.findTransformECC(g(C[b]),g(C[a]),M,cv2.MOTION_AFFINE,(3,300,1e-7),mk,5); return c,M
c,M=hiza(17,1); print('uyum',c); h,w=C[1].shape[:2]
W=lambda im,M:cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
s=W(C[17],M); sm=W(maske(17,6),M); m1=maske(1,1,3); m1[:,601-X0+2:]=0
kal=cv2.bitwise_and(m1,sm); print('iki karede de kapalı',(kal>0).sum())
al=cv2.GaussianBlur((m1>0).astype(np.float32),(0,0),2.0)[...,None]; al=np.clip(al*1.6,0,1)
P=(C[1]*(1-al)+s*al).astype(np.uint8)
if (kal>0).any(): P=cv2.inpaint(P,kal,4,cv2.INPAINT_TELEA)
os.makedirs(sys.argv[2], exist_ok=True)
for n in range(1,14):
    c,M=hiza(1,n) if n>1 else (1,np.eye(2,3,dtype=np.float32)); q=W(P,M); a=np.clip(cv2.GaussianBlur((maske(n,4)>0).astype(np.float32),(0,0),2.5)*1.6,0,1)[...,None]
    r=I[n].copy(); r[Y0:Y1,X0:X1]=(C[n]*(1-a)+q*a).astype(np.uint8); cv2.imwrite(f'{sys.argv[2]}/{n:04d}.png',r)
