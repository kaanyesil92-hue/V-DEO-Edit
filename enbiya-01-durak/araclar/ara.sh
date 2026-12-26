#!/bin/bash
# ara.sh KAYNAK.mp4 : Kling videosunu sahne parçalarına ayırır, 96 kare/sn'ye çoğaltır → out/ara/N.mp4 (yaklaşık 10 dk)
K=$(realpath "$1"); cd "$(dirname "$0")/.."; mkdir -p out/ara; export K
printf '%s\n' "0 24 72" "1 72 144" "2 144 216" "3 240 336" "4 336 408" "5 408 456" "6 456 552" "7 552 636" "8 636 721" | xargs -P 4 -L 1 bash -c 'ffmpeg -v error -y -i "$K" -an -vf "trim=start_frame=$1:end_frame=$2,setpts=PTS-STARTPTS,minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" -threads 1 -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p out/ara/$0.mp4'
