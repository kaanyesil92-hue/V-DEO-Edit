#!/bin/bash
# film.sh PROPS_JSON [parça no...] : sessiz dökümü 3 parça hâlinde yapar → out/ham.mp4. Kareler public/film/ içinde hazır olmalı.
set -e; P="$1"; shift; Q="${*:-0 1 2}"; cd "$(dirname "$0")/.."; mkdir -p out; npx remotion bundle src/index.ts --out-dir=out/paket --log=error
N=$(python3 -c "import json;print(round(json.load(open('src/score.json'))['duration']*30))")
for i in $Q; do rm -f out/p$i.mp4; npx remotion render out/paket Anahtar out/p$i.mp4 --props="$P" --frames=$((i*N/3))-$(((i+1)*N/3-1)) --concurrency=4 --crf=16 --muted --log=error; echo "PARCA $i"; done
printf "file 'p%d.mp4'\n" 0 1 2 > out/l.txt; ffmpeg -y -v error -f concat -safe 0 -i out/l.txt -c copy out/ham.mp4; echo "HAM_BITTI $N"
