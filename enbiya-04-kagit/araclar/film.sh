#!/bin/bash
# film.sh CIKTI.mp4 : plan + ses + render + kodlama
O=$(realpath -m "${1:-out/film.mp4}"); cd "$(dirname "$0")/.."; mkdir -p out; python3 plan.py && python3 audio/sound.py || exit 1
rm -rf out/paket; npx remotion bundle src/index.ts --out-dir=out/paket --log=error && npx remotion render out/paket Kagit out/ham.mp4 --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i out/ham.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "loudnorm=I=-13.2:TP=-2.0:LRA=11,alimiter=limit=0.70:level=false" -ar 48000 -movflags +faststart -shortest "$O"
