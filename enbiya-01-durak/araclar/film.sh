#!/bin/bash
# film.sh CIKTI.mp4 [parça no...] : (yalnız verilen parçaları yeniden döker, ötekiler out/ içinden) paket → 3 parça döküm (sessiz) → birleştir + ses (-14 LUFS). Önce: ara.sh, plan.py, temel.py
set -e; O=$(realpath -m "$1"); shift; Q="${*:-0 1 2}"; cd "$(dirname "$0")/.."; mkdir -p out; P=out/paket; npx remotion bundle src/index.ts --out-dir=$P --log=error; 
N=$(python3 -c "import json;print(round(json.load(open('src/score.json'))['duration']*30))"); for i in $Q; do rm -f out/p$i.mp4; a=$((i*N/3)); b=$(((i+1)*N/3-1)); npx remotion render $P Durak out/p$i.mp4 --frames=$a-$b --concurrency=4 --crf=14 --muted --log=error; echo "PARCA $i"; done
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\n" > out/l.txt; python3 audio/sound.py out/mix.wav | tail -1
J=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.3:LRA=9:print_format=json -f null - 2>&1 | python3 -c "import sys,json,re;d=json.loads(re.search(r'\{[^{}]*\}',sys.stdin.read())[0]);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -v error -y -f concat -safe 0 -i out/l.txt -i out/mix.wav -af "loudnorm=I=-14:TP=-1.3:LRA=9:$J,aresample=48000" -c:v libx264 -preset slow -crf 17 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size:stream=width,height,r_frame_rate -of compact "$O"; ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; echo FILM_BITTI
