# kullanim: bak.sh klip.mp4 onek
cd "$(dirname "$1")"; set -- "$(basename "$1")" "$2"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $1
ffmpeg -v error -y -i $1 -vf "fps=2.4,scale=300:-1,tile=6x2" -frames:v 1 $2-serit.jpg &
ffmpeg -v error -y -i $1 -vf "crop=iw*0.5:ih*0.3:iw*0.22:ih*0.2,fps=2.4,scale=330:-1,tile=6x2" -frames:v 1 $2-bas.jpg &
ffmpeg -v error -y -ss 2 -i $1 -vf "crop=iw*0.5:ih*0.4:iw*0.2:ih*0.5,fps=12,scale=330:-1,tile=6x2" -frames:v 1 $2-ayak.jpg &
ffmpeg -v info -i $1 -vf "freezedetect=n=0.001:d=0.2,select='gt(scene,0.2)',showinfo" -f null - 2>&1 | grep -E "freeze_|pts_time" 
wait
