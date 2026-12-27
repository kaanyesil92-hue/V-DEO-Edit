#!/bin/bash
# film.sh GORUNTU.mp4 CIKTI.mp4 : v12 sesini kurar, -14 LUFS'a getirir, görüntüyle birleştirir. PY=scipy kurulu python; VO=bol.py'nin böldüğü Cem kayıtları (varsayılan ../audio/vo).
set -e; H=$(cd "$(dirname "$0")" && pwd); M=$(mktemp -d); ${PY:-python3} "$H/ses.py" $M/mix.wav
J=$(ffmpeg -hide_banner -i $M/mix.wav -af loudnorm=I=-14:TP=-1.3:LRA=9:print_format=json -f null - 2>&1 | python3 -c "import sys,json,re;d=json.loads(re.search(r'\{[^{}]*\}',sys.stdin.read())[0]);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -v error -y -i "$1" -i $M/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.3:LRA=9:$J,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$2"; rm -r $M
