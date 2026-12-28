#!/bin/bash
# Kling çekimlerini (24 kare/sn) 30 kare/sn, 1080x1920, 150 karelik dizilere açar (sahne başına ~1-2 dk).
# Araba içi "net" ve "git" çekimlerinde kapı ve el ilk kareden sabitlenir (Kling parmağı düğmeden kaydırıyor).
cd "$(dirname "$0")"
ARA="minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bilat:vsbmc=1"
for n in ${@:-yol cam net git}; do ( [ -f $n.mp4 ] || exit; d=../public/film/kl_$n; mkdir -p $d; rm -f $d/k*.jpg
  case $n in net|git) ffmpeg -v error -y -i $n.mp4 -frames:v 1 -vf "scale=1080:1920:flags=lanczos,crop=1080:596:0:1324" /tmp/kapi_$n.png
    ffmpeg -v error -y -i $n.mp4 -i /tmp/kapi_$n.png -an -filter_complex "[0:v]$ARA,scale=1080:1920:flags=lanczos[a];[a][1:v]overlay=0:1324[v]" -map "[v]" -frames:v 150 -q:v 2 -start_number 0 $d/k%03d.jpg;;
  *) ffmpeg -v error -y -i $n.mp4 -an -vf "$ARA,scale=1080:1920:flags=lanczos" -frames:v 150 -q:v 2 -start_number 0 $d/k%03d.jpg;; esac
  s=$(ls $d | wc -l); while [ $s -lt 150 ]; do cp $d/k$(printf %03d $((s-1))).jpg $d/k$(printf %03d $s).jpg; s=$((s+1)); done
  [ $n = git ] && python3 patika.py $d $d ) & done; wait; echo BITTI
