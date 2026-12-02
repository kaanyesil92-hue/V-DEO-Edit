import numpy as np, wave, sys
SR=48000; DUR=float(sys.argv[1]) if len(sys.argv)>1 else 62
t=np.arange(int(SR*DUR))/SR
def note(m): return 440*2**((m-69)/12)
# Am - F - C - G, 4s per chord (60 bpm feel)
prog=[[57,60,64],[53,57,60],[48,55,60],[55,59,62]]
pad=np.zeros_like(t)
CH=4.0
for k in range(int(DUR/CH)+1):
    s=k*CH; ch=prog[k%4]
    idx=(t>=s-0.5)&(t<s+CH+1.5)
    tt=t[idx]-s
    env=np.clip((tt+0.5)/1.5,0,1)*np.clip((CH+1.5-tt)/2.0,0,1)
    for m in ch+[ch[0]-12]:
        f=note(m)
        for det in (-0.12,0.12):
            pad[idx]+=env*np.sin(2*np.pi*f*(1+det/100)*tt+det)*0.05*(0.6 if m<50 else 1)
# soft music-box melody (pentatonic A minor), one note per beat-ish, sparse
rng=np.random.default_rng(7)
scale=[69,72,74,76,79,81]
mel=np.zeros_like(t)
beat=1.0; tn=2.0
while tn<DUR-3:
    m=scale[rng.integers(len(scale))]
    idx=(t>=tn)&(t<tn+2.5); tt=t[idx]-tn
    env=np.exp(-tt*2.2)*np.clip(tt/0.005,0,1)
    f=note(m)
    mel[idx]+=env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt)+0.12*np.sin(2*np.pi*3.01*f*tt))*0.05
    tn+=beat*rng.choice([1,1,2,2,3])
# simple reverb via feedback delays
def verb(x):
    y=x.copy()
    for d,g in [(0.031,0.5),(0.047,0.45),(0.071,0.4),(0.113,0.35),(0.173,0.3)]:
        n=int(d*SR); z=np.zeros_like(x)
        for r in range(4): 
            sh=n*(r+1); 
            if sh<len(x): z[sh:]+=x[:-sh]*g**(r+1)
        y+=z*0.35
    return y
mix=pad+verb(mel)*0.8
L=mix; Rr=np.roll(mix,int(0.012*SR))
fade=np.clip(t/2.0,0,1)*np.clip((DUR-t)/3.0,0,1)
st=np.stack([L*fade,Rr*fade],1)
st/=np.abs(st).max()*1.1
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
