#!/bin/bash
# yavas9.sh V6_KLASORU : telefon7 klibinden iki ağır çekim: yuru/ (önde uzanan yol, yürüyüş) ve cek/ (el duvardan düşer, koridor boş kalır)
V=$1; for p in "yuru 46 32 3" "cek 27 52 2"; do set -- $p; (mkdir -p $V/$1; rm -f $V/$1/*.jpg
ffmpeg -v error -y -framerate 30 -start_number $2 -i $V/telefon7/%04d.jpg -frames:v $(( $3 * $4 )) -vf "trim=end_frame=$3,minterpolate=fps=$(( 30 * $4 )):mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -fps_mode passthrough -q:v 2 -start_number 0 $V/$1/%04d.jpg; echo $1 $(ls $V/$1 | wc -l)) & done; wait
