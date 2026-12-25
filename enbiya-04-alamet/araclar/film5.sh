#!/bin/bash
# film5.sh CIKTI.mp4 [KLASOR] : plan + ses + render + kodlama
O=$(realpath -m "${1:-out/film5.mp4}"); W=$(realpath -m "${2:-out}"); cd "$(dirname "$0")/.."; mkdir -p "$W"; python3 plan5.py && python3 audio/sound5.py || exit 1
rm -rf "$W/paket"; npx remotion bundle src/index.ts --out-dir="$W/paket" --log=error && npx remotion render "$W/paket" Alamet "$W/ham.mp4" --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i "$W/ham.mp4" -i audio/mix5.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "volume=3.8dB,alimiter=limit=0.72:attack=2:release=60:level=false" -ar 48000 -movflags +faststart -shortest "$O"; echo FILMBITTI
