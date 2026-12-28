#!/bin/bash
# telefon6.sh PYTHON KLIP CIKTI : telefon klibi. Telefon hızla girerken (kare 80-111) ara kare üretilmez, asıl kareler bire bir oynar; kalanı yumuşak eşlenir.
P=$1; K=$2; O=$3; W=$(mktemp -d); A="$(cd "$(dirname "$0")" && pwd)"
bash "$A/klip6.sh" "$K" "$W/ara" 0.35 4.69 1.0 &
mkdir -p "$W/asil"; ffmpeg -v error -y -i "$K" -an -vf "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6:3:3:0,noise=alls=4:allf=t" -q:v 2 -start_number 0 "$W/asil/%04d.jpg" & wait
rm -rf "$O" "$O.kapandi"; mkdir -p "$O"
$P - "$W" "$O" <<'PY'
import sys, os, shutil, numpy as np
from PIL import Image
W, O = sys.argv[1:]; n = len(os.listdir(W+'/ara')); a = lambda i: f'{W}/ara/{min(i, n-1):04d}.jpg'
B, S, SON = 80, 32, 140; k0 = round((.35 + B/30)*24)
for i in range(SON):
    o = f'{O}/{i:04d}.jpg'
    if i < B: shutil.copy(a(i), o)
    elif i < B+S: shutil.copy(f'{W}/asil/{k0+i-B:04d}.jpg', o)
    else:
        j0 = ((k0+S)/24 - .35)*30; j = j0 + (i-B-S)*(n-1-j0)/(SON-1-B-S); q = int(j); u = j-q
        Image.blend(Image.open(a(q)), Image.open(a(q+1)), u).save(o, quality=95)
PY
rm -rf "$W"; $P "$A/ekran6.py" "$O" "$O.json" && $P "$A/telefon6.py" "$O" "$O.json"
