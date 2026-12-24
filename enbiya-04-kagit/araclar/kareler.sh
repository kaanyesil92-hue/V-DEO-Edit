#!/bin/bash
# kareler.sh SAYFA t1 t2 …  → out/kare/SAYFA.png (NB=1: paketi yeniden kurma)
cd "$(dirname "$0")/.."; K=$PWD/out/kare; N=$1; shift; mkdir -p "$K"
[ -n "$NB" ] || { rm -rf out/paket; npx remotion bundle src/index.ts --out-dir=out/paket --log=error; }
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c 'f=$(python3 -c "print(round({}*30))"); npx remotion still out/paket Kagit "'"$K"'/s_{}.png" --frame=$f --scale=0.35 --log=error'
python3 - "$K" "$N" "$@" <<'P'
import sys
from PIL import Image
K, N, ts = sys.argv[1], sys.argv[2], sys.argv[3:]; ims = [Image.open(f'{K}/s_{t}.png').convert('RGB') for t in ts]; w, h = ims[0].size; c = min(5, len(ims)); o = Image.new('RGB', (w * c, h * -(-len(ims) // c)))
for i, im in enumerate(ims): o.paste(im, (i % c * w, i // c * h))
o.save(f'{K}/{N}.png')
P
