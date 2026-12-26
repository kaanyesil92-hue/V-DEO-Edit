#!/bin/bash
# kareler5.sh PYTHON HAM_KLASOR : v5'in bütün 3B karelerini çizer (kaldığı yerden sürer; 4 çekirdekte ~3 saat)
P=$1; H=$2; B="$(cd "$(dirname "$0")/../blender" && pwd)"; mkdir -p "$H"
c(){ SPP=$2 $P $B/cek.py $1 "$H/$1" 2>&1 | grep -v "Saved\|WARN\|^Fra\|^$"; }
c ogut 8; c oyun 6; c dalgin 8; c kopru 6; $P $B/golge.py "$H/golge" 2>&1 | grep -i error; c fisilti 6; c sonuc 6; c kanca 6; echo KARELER BITTI
