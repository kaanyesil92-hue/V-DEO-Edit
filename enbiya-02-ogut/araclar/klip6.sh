#!/bin/bash
# klip6.sh KLIP CIKTI_KLASORU BASLANGIC SURE HIZ : Kling klibini 30 fps, 1080x1920 karelere çevirir.
# HIZ 1'den küçükse yavaşlatır; ara kareler hareket kestirimiyle üretilir (kare tekrarı titreme yapar).
mkdir -p "$2"; rm -f "$2"/*.jpg
ffmpeg -v error -y -ss $3 -t $4 -i "$1" -an -vf "setpts=(PTS-STARTPTS)/$5,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6:3:3:0,noise=alls=4:allf=t" -q:v 2 -start_number 0 "$2/%04d.jpg"
echo "$2 $(ls "$2" | wc -l)"
