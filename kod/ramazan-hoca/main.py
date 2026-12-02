import numpy as np, subprocess, sys, json
from scipy import ndimage as ndi
from targets import make
SRC="/root/.claude/uploads/9b6916a1-7e90-545b-9908-21082d0f8b28/2c8e014a-ramazan_hoca.mp4"
W,H,FPS=2160,3840,30
CUTS=[(10.20,10.45),(15.30,15.55),(17.15,17.35),(29.35,29.55),(35.95,36.25),(48.30,48.50)]
FIG=(230,1060,1000,1370); FIG_T=(48.3,55.4)
def remove_figures(fr):
    x0,y0,x1,y1=FIG; c=fr[y0:y1,x0:x1].astype(np.float32)
    R,G,B=c[...,0],c[...,1],c[...,2]
    m=(R>120)&(B>80)&(R-B>35)&(G>95)
    if m.sum()<30: return
    m=ndi.binary_dilation(m,iterations=4)
    out=c.copy()
    for y in np.nonzero(m.any(1))[0]:
        row=m[y]; xs=np.nonzero(row)[0]
        # runs
        br=np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1)
        for r in br:
            a,b=r[0]-1,r[-1]+1
            if a<0 or b>=row.size: continue
            L=c[y,max(a-2,0):a+1].mean(0); Rr=c[y,b:b+3].mean(0)
            t=np.linspace(0,1,b-a+1)[1:-1,None]
            out[y,a+1:b]=L*(1-t)+Rr*t
    # soften seam
    mm=ndi.gaussian_filter(m.astype(np.float32),1.0)[...,None]
    fr[y0:y1,x0:x1]=np.clip(c*(1-mm)+out*mm,0,255).astype(np.uint8)
def main(out, t_start=0, t_end=99, keep_cuts=False):
    T=make(); log=open('track.log','w')
    dec=subprocess.Popen(["ffmpeg","-v","error","-ss",str(t_start),"-i",SRC,"-t",str(t_end-t_start),"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    enc=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-c:v","libx264","-preset","medium","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",out],stdin=subprocess.PIPE)
    i=0; n=0; last={}
    while True:
        b=dec.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        t=t_start+i/FPS; i+=1
        if not keep_cuts and any(a<=t<bb for a,bb in CUTS): continue
        fr=np.frombuffer(b,np.uint8).reshape(H,W,3).copy()
        if FIG_T[0]<=t<=FIG_T[1]: remove_figures(fr)
        sts=[]
        for tg in T:
            if not (tg.t0<=t<=tg.t1): continue
            st=tg.track(fr)
            if st is None: continue
            sts.append((tg,st))
        for tg,st in sts:
            ok=abs(st['s']-1)<0.06
            if ok: tg.last=(t,st['cf'].copy())
            elif getattr(tg,'last',None) and t-tg.last[0]<0.35:
                st['s']=1.0; st['cf']=tg.last[1]; ok=True
            log.write(f"{t:6.2f} {tg.name:7s} a={st['alpha']:.2f} s={st['s']:.3f} cf={st['cf'].round(1).tolist()} {'OK' if ok else 'SKIP'}\n")
            if ok: tg.apply(fr,st)
        enc.stdin.write(fr.tobytes()); n+=1
    enc.stdin.close(); enc.wait(); print('frames',n, n/FPS,'s')
if __name__=='__main__':
    a=sys.argv; main(a[1], float(a[2]) if len(a)>2 else 0, float(a[3]) if len(a)>3 else 99, len(a)>4)
