import numpy as np, subprocess
SRC="/root/.claude/uploads/9b6916a1-7e90-545b-9908-21082d0f8b28/2c8e014a-ramazan_hoca.mp4"
W,H=2160,3840
def frames(t0,t1,box=None,fps=30):
    """yield (t, array) for frames in [t0,t1) at native fps; box=(x0,y0,x1,y1) crops"""
    vf=f"crop={box[2]-box[0]}:{box[3]-box[1]}:{box[0]}:{box[1]}" if box else "null"
    w=box[2]-box[0] if box else W; h=box[3]-box[1] if box else H
    p=subprocess.Popen(["ffmpeg","-v","error","-ss",str(t0),"-i",SRC,"-t",str(t1-t0),"-vf",vf,"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    i=0
    while True:
        b=p.stdout.read(w*h*3)
        if len(b)<w*h*3: break
        yield t0+i/fps, np.frombuffer(b,np.uint8).reshape(h,w,3); i+=1
