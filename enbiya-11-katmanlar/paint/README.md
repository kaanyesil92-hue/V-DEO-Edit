# Katman ressamı

Gerçekçi sahne katmanları Python ile (numpy + PIL + scipy) boyanır: gürültü tabanlı dokular,
yükseklik haritasıyla ışık (altın saat, güneş solda), aşınmış kenarlar, çatlaklar, lekeler.
Çıktı: `public/layers/*.png` (git'e eklenmez; komutlarla yeniden üretilir, tohumlar sabit).

```
cd paint
python3 gobekli.py          # gb_sky, gb_far, gb_mid, gb_site, gb_hero, gb_front
python3 efes.py             # ef_sky, ef_far, ef_mid (Büyük Tiyatro), ef_main (Celsus + Kuretler Cd.), ef_cols, ef_front
python3 others.py           # tr_main, ca_main, po_vesuv, po_main, mo_main, yn_ground, yn_towers (+src/towers.json), soil_tex, ash_tex, ib_under
python3 preview.py out.png gb_sky gb_far gb_mid gb_site   # katmanları üst üste önizle
```
Toplam süre ~15 dk (4 çekirdek). Remotion tarafı: `src/real.tsx` (paralaks katman, ışık hüzmesi, toz, toprak/kül tanecikleri, turistler).
