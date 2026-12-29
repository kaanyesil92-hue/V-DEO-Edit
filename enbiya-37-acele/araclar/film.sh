#!/bin/bash
# film.sh CIKTI.mp4 [KARE_KLASORU] : zemin (KARE_KLASORU verilirse yeniden) + yazılar + ses → 1080x1920, 30 fps, yaklaşık -14 LUFS
set -e; O=$(realpath -m "$1"); K=$2; [ -n "$K" ] && K=$(realpath "$K"); cd "$(dirname "$0")/.."; mkdir -p out; PY=${PY:-python3}
if [ -n "$K" ]; then for i in 0 1 2 3; do $PY araclar/zemin.py "$K" $((i*11)) $((i*11+11)) out/zb$i.mp4 & done; wait; printf "file 'zb%d.mp4'\n" 0 1 2 3 > out/zb.txt; ffmpeg -v error -y -f concat -safe 0 -i out/zb.txt -c copy public/zemin.mp4; fi
python3 audio/sound.py; [ -n "$SES" ] || npx remotion render src/index.ts Hic out/g.mp4 --concurrency=4 --crf=14 --muted --log=error  # SES=1: yalnız sesi yenile
I=$(ffmpeg -hide_banner -i out/mix.wav -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2}END{print v}'); G=$(python3 -c "print(round(-14-($I)+${EK:-0.6},2))")
ffmpeg -v error -y -i out/g.mp4 -i out/mix.wav -af "volume=${G}dB,alimiter=limit=0.84:level=false,aresample=48000" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size:stream=width,height,r_frame_rate -of compact "$O"; ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
