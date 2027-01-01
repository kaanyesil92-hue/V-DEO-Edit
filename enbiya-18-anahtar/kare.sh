#!/bin/bash
# kare.sh [VIDEO] : kaynak videoyu public/film/ içine saniyede 96 kareye açar (ağır çekim takılmasın diye). Sahne kesmelerinde bölünür, eksik son kareler tamamlanır. Kesim anları: 3 · 13,04 · ~19,04 sn.
set -e; cd "$(dirname "$0")"; F=${1:-kaynak/anahtar-kling-480p.mp4}; mkdir -p public/film
mi(){ ffmpeg -v error -y -i "$F" -vf "trim=$1:$2,setpts=PTS-STARTPTS,minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" -an -q:v 2 -start_number $3 public/film/k%05d.jpg; }
mi 0 3 0 & mi 3 8 288 & mi 8 13.0417 768 & mi 13.0417 18.9 1252 & mi 18.9 24.05 1815 & wait
python3 - <<'P'
import os,shutil
D='public/film/';h={int(f[1:6]) for f in os.listdir(D)}
for i in range(2304):
    if i not in h:
        j=max(x for x in h if x<i); shutil.copy(f'{D}k{j:05d}.jpg',f'{D}k{i:05d}.jpg')
P
