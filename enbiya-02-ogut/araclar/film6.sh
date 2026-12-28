#!/bin/bash
# film6.sh PYTHON(numpy+PIL+scipy) KARE_KLASORU CIKTI.mp4 : v6 = Kling klipleri + durağan kareler + ses + render + kodlama.
# public/v6, KARE_KLASORU'nu göstermeli (sembolik bağ); âyet arkası için public/v5/golge de gerekir (kareler5.sh + renk.py).
P=$1; K=$(realpath -m "$2"); O=$(realpath -m "$3"); W=$(mktemp -d); cd "$(dirname "$0")/.."; mkdir -p "$K/kare"
bash araclar/klip6.sh kling/video-kanca-720p.mp4 "$K/kanca" 0 5.04 1.82 &   # Kling koşuyu ağır çekim yaptı; gerçek hızına
bash araclar/klip6.sh kling/video-ogut-720p.mp4 "$K/ogut" 0 5.1 0.975 & bash araclar/klip6.sh kling/video-oyun-720p.mp4 "$K/oyun" 0 6.04 0.88 & bash araclar/telefon6.sh $P kling/deneme-kling-4.0.mp4 "$K/telefon" & wait
$P araclar/cim6.py "$K/oyun"   # sağdaki sarı çizgi
for x in kare2-dalgin:dalgin kare1-kopru:kopru kare4-fisilti:fisilti; do convert kling/${x%:*}.jpg -filter Lanczos -resize 1296x2304^ -gravity center -extent 1296x2304 -quality 92 "$K/kare/${x#*:}.jpg"; done
convert kling/kare4-uc.jpg -filter Lanczos -resize 1536x2731^ -gravity center -extent 1536x2730 -quality 93 "$K/kare/uc.jpg"
# geniş labirent: kalabalık karesinin üst bölümü, göğü biraz uzatılmış
convert kling/kare3-oyun.jpg -crop 648x40+560+0 +repage -blur 0x12 -resize 648x152! "$W/g0.png"; convert kling/kare3-oyun.jpg -crop 648x1000+560+0 +repage "$W/g1.png"
convert "$W/g0.png" "$W/g1.png" -append -filter Lanczos -resize 1296x2304! -unsharp 0x1.4+0.6 -attenuate 0.12 +noise Gaussian -quality 92 "$K/kare/genis.jpg"
V=6 $P audio/sound5.py || exit 1
npx remotion bundle src/index.ts --out-dir="$W/pk" --log=error && npx remotion render "$W/pk" Ogut6 "$W/ham.mp4" --codec=h264 --crf=16 --concurrency=4 --muted --log=error || exit 1
ffmpeg -v error -y -i "$W/ham.mp4" -i audio/mix6.wav -map 0:v -map 1:a -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -af "volume=5dB,alimiter=limit=0.72:attack=2:release=60:level=false" -ar 48000 -movflags +faststart "$O"; rm -rf "$W"; echo FILMBITTI
