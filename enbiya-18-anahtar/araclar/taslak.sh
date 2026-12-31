#!/bin/bash
# taslak.sh CIKTI_DIZINI PYTHON : bütün sahnelerin küçük, sessiz taslak kareleri (saniyede 15 kare). Yarıda kalırsa kaldığı yerden sürer.
O=$(realpath -m "$1"); P=$2; cd "$(dirname "$0")/../blender"; mkdir -p "$O"; export PCT=${PCT:-40} SPP=${SPP:-8}
k() { for s in "$@"; do $P film.py $s "$O" ${ADIM:-2} >> "$O/$s.log" 2>&1 || echo "HATA $s"; echo "BITTI $s"; done; }
k kanca meal birak cilingir & k kapi soru cevap pim & k gecis delil pul demir zor & wait; echo TASLAK_KARELERI_BITTI $(ls "$O"/*.jpg | wc -l)
