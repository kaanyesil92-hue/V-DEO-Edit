#!/bin/bash
# dok.sh CIKTI.mp4 [olcek] : sessiz döküm (taslak 0.66666666666666667 = 720p, son film 1)
set -e; cd "$(dirname "$0")"; mkdir -p out; python3 plan.py > out/plan.txt; npx tsc --noEmit -p .; npx remotion bundle src/index.ts --out-dir=out/paket --log=error
N=$(python3 -c "import json;print(round(json.load(open('src/score.json'))['duration']*30))"); P=()
for i in 0 1; do a=$((i*N/2)); b=$(((i+1)*N/2-1)); npx remotion render out/paket Anahtar out/p$i.mp4 --frames=$a-$b --scale=${2:-0.66666666666666667} --concurrency=2 --crf=${CRF:-20} --muted --log=error & P+=($!); done; for p in ${P[@]}; do wait $p; done
printf "file 'p0.mp4'\nfile 'p1.mp4'\n" > out/l.txt; ffmpeg -v error -y -f concat -safe 0 -i out/l.txt -c copy -an -movflags +faststart "$1"
