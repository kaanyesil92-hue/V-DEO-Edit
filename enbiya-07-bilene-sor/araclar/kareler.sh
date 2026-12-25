#!/bin/bash
# kareler.sh CIKTI.jpg ÖLÇEK sn sn ... : verilen saniyelerden denetim levhası (YENI=1 paketi yeniler)
O=$(realpath -m "$1"); K=$2; shift 2; cd "$(dirname "$0")/.."; D=$(mktemp -d); P=out/paket
[ -d $P ] && [ -z "$YENI" ] || npx remotion bundle src/index.ts --out-dir=$P --log=error || exit 1
F=$(python3 -c "import sys;print(' '.join(str(round(float(a)*30)) for a in sys.argv[1:]))" "$@"); printf '%s\n' $F | xargs -P 2 -I{} npx remotion still $P BileneSor $D/{}.png --frame={} --scale=$K --log=error
python3 - "$O" $F <<P
import sys
from PIL import Image
L=[Image.open(f'$D/{f}.png').convert('RGB') for f in sys.argv[2:]];w,h=L[0].size;n=min(6,len(L));o=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,a in enumerate(L):o.paste(a,(i%n*w,i//n*h))
o.save(sys.argv[1],quality=90);print(o.size)
P
rm -rf "$D"
