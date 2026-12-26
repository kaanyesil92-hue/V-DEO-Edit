#!/bin/bash
# film5.sh PYTHON HAM_KLASOR KARE_KLASORU CIKTI.mp4 : v5 = renk + ses + render + kodlama. Önce kareler5.sh. public/v5, KARE_KLASORU'nu göstermeli (sembolik bağ).
P=$1; H=$(realpath -m "$2"); K=$(realpath -m "$3"); O=$(realpath -m "$4"); W=$(mktemp -d); cd "$(dirname "$0")/.."
$P blender/renk.py "$H" "$K" && $P audio/sound5.py || exit 1
npx remotion bundle src/index.ts --out-dir="$W/pk" --log=error && npx remotion render "$W/pk" Ogut5 "$W/ham.mp4" --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i "$W/ham.mp4" -i audio/mix5.wav -map 0:v -map 1:a -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "volume=5dB,alimiter=limit=0.72:attack=2:release=60:level=false" -ar 48000 -movflags +faststart "$O"; rm -rf "$W"; echo FILMBITTI
