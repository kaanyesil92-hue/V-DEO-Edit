#!/bin/bash
# film8.sh PYTHON(scipy) V6_KLASORU CIKTI.mp4 [SES_DB=5; sessiz taslakta 8] : v8. Önce film6.sh'nin kare bölümü çalışmış olmalı (public/v6 dolu).
P=$1; K=$(realpath "$2"); O=$(realpath -m "$3"); DB=${4:-5}; W=$(mktemp -d); cd "$(dirname "$0")/.."
$P araclar/bej7.py "$K" && $P araclar/duvar8.py "$K" && araclar/yavas8.sh "$K" && $P araclar/altin8.py "$K" && python3 plan8.py && $P audio/sound8.py || exit 1
npx remotion bundle src/index.ts --out-dir="$W/pk" --log=error && npx remotion render "$W/pk" Ogut8 "$W/ham.mp4" --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i "$W/ham.mp4" -i audio/mix8.wav -map 0:v -map 1:a -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "volume=${DB}dB,aresample=192000,alimiter=limit=0.70:attack=5:release=80:level=false,aresample=48000" -ar 48000 -movflags +faststart "$O"; rm -rf "$W"; echo FILMBITTI
