#!/bin/bash
# levha5.sh PAKET CIKTI.png ÖLÇEK sn sn ... : v5 filminden denetim levhası
PK=$1; O=$2; K=$3; shift 3; cd "$(dirname "$0")/.."; D=$(mktemp -d); F=$(python3 -c "import sys;print(' '.join(str(round(float(a)*30)) for a in sys.argv[1:]))" "$@")
printf '%s\n' $F | xargs -P 2 -I{} npx remotion still $PK Ogut5 $D/{}.png --frame={} --scale=$K --log=error; echo $D; ffmpeg -v error -y $(for f in $F; do echo -i $D/$f.png; done) -filter_complex "$(python3 -c "
n=$#;c=min(6,n)
print(''.join(f'[{i}]' for i in range(n))+f'xstack=inputs={n}:fill=black:layout='+'|'.join(('+'.join(['w0']*(i%c)) or '0')+'_'+('+'.join(['h0']*(i//c)) or '0') for i in range(n)))")" -frames:v 1 "$O"; rm -rf "$D"
