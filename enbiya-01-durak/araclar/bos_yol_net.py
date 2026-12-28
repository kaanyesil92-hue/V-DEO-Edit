"""bos_yol_net.py BOS_YOL_KARELERI MODEL : boş yol planının net hâli (akici.py'den SONRA; ~2 dk). 5. kare 4 kat netleştirilir (MODEL: PyPI realesrgan-ncnn-py paketindeki models/realesrgan-x4plus, uzantısız; ncnn + opencv gerekir),
kamera yaklaşması ve kaynağın kendi hafif hareketi (akış) bu plakaya uygulanır → public/film/y/. Büyütülen (>1,5 kat) planı düz büyütme: bulanık kalıyor."""
import ncnn,numpy as np,time,sys,os
from PIL import Image
def net(m):
    n=ncnn.Net(); n.opt.num_threads=4; n.opt.use_vulkan_compute=False; n.load_param(m+'.param'); n.load_model(m+'.bin'); return n
def buyut(n,im,s=4,T=192,P=12):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255; H,W=a.shape[:2]; o=np.zeros((H*s,W*s,3),np.float32); b=np.pad(a,((P,P),(P,P),(0,0)),'reflect')
    for y in range(0,H,T):
        for x in range(0,W,T):
            h,w=min(T,H-y),min(T,W-x); t=b[y:y+h+2*P,x:x+w+2*P].transpose(2,0,1).copy(); e=n.create_extractor(); e.input('data',ncnn.Mat(np.ascontiguousarray(t))); r=np.array(e.extract('output')[1]).transpose(1,2,0); o[y*s:(y+h)*s,x*s:(x+w)*s]=r[P*s:(P+h)*s,P*s:(P+w)*s]
    return Image.fromarray((o.clip(0,1)*255+.5).astype(np.uint8))
import cv2, json
BOS, MODEL = sys.argv[1:3]
n=net(MODEL); X,Y=516,420; im=Image.open(BOS + '/0005.png').convert('RGB').crop((X,Y,1080,Y+992)); t=time.time(); r=buyut(n,im)
a=np.asarray(r).astype(np.float32); b=np.asarray(im.resize(r.size,Image.BICUBIC)).astype(np.float32)
g=lambda q:cv2.GaussianBlur(q,(0,0),24); r=(a+g(b)-g(a)).clip(0,255).astype(np.uint8); P=cv2.cvtColor(r,cv2.COLOR_RGB2BGR); print('bitti',r.shape,round(time.time()-t))
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; s=json.load(open(R+'src/score.json')); A=s['akici']; F=sorted(int(f) for f in A if A[f][0]==1); y0,y1=s['an']['y0'],s['an']['y1']; X,Y=516,420
P=cv2.resize(P,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA); k=2.2   # plaka: kaynağın 2,2 katı
g=lambda n:cv2.cvtColor(cv2.imread(f'{BOS}/{n:04d}.png'),cv2.COLOR_BGR2GRAY); D=cv2.DISOpticalFlow_create(2)
def ak(n): f=D.calc(g(5),g(n),None); return cv2.GaussianBlur(f,(0,0),14)
f0,f1=ak(1),ak(12); print('akış (px) en çok',abs(f0).max().round(1),abs(f1).max().round(1))
u,v=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32))
for i in F:
    w=(i/30-y0)/(y1-y0); z=1.98+.14*w; sx=528+u/z; sy=(v-530)/z+700
    q=11*w-4; fl=(f1*(q/7) if q>0 else f0*(-q/4)).astype(np.float32); d=cv2.remap(fl,sx,sy,cv2.INTER_LINEAR)
    o=cv2.remap(P,((sx-d[...,0]-X+.5)*k-.5).astype(np.float32),((sy-d[...,1]-Y+.5)*k-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    cv2.imwrite(R+f'public/film/y/{i:04d}.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,96,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111])
print(len(F),F[0],F[-1])
