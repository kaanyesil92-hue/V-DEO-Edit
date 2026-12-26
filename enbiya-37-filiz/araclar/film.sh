#!/bin/bash
# film.sh CIKTI.mp4 : görüntü (sessiz) + ses → 1080x1920, 30 fps, yaklaşık -14 LUFS
set -e; O=$(realpath -m "$1"); cd "$(dirname "$0")/.."; mkdir -p out
python3 audio/sound.py & [ -n "$SES" ] || npx remotion render src/index.ts Filiz out/g.mp4 --concurrency=4 --crf=14 --muted --log=error; wait  # SES=1: görüntüyü yeniden dökme
I=$(ffmpeg -hide_banner -i out/mix.wav -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2}END{print v}')
G=$(python3 -c "print(round(-14-($I)+1.6,2))") # sınırlayıcının aldığı ~1,5 dB geri eklenir
ffmpeg -v error -y -i out/g.mp4 -i out/mix.wav -af "volume=${G}dB,alimiter=limit=0.84:level=false,aresample=48000" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size:stream=width,height,r_frame_rate -of compact "$O"
ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
