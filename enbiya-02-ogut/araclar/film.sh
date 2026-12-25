#!/bin/bash
# film.sh CIKTI.mp4 KLASOR : plan + ses + render + kodlama
O=$(realpath -m "$1"); W=$(realpath -m "$2"); cd "$(dirname "$0")/.."; mkdir -p "$W"; python3 plan.py && python3 audio/sound.py || exit 1
rm -rf "$W/paket"; npx remotion bundle src/index.ts --out-dir="$W/paket" --log=error && npx remotion render "$W/paket" Ogut "$W/ham.mp4" --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i "$W/ham.mp4" -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "volume=${KAZANC:-0}dB,alimiter=limit=0.72:attack=2:release=60:level=false" -ar 48000 -movflags +faststart "$O"; echo FILMBITTI
