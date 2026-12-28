# Enbiyâ 2-3 · Kling planı (28.12.2026)

Kullanıcı: v5 "hiç gerçekçi değil" → Kling AI; denemeyi gördü, "4.0 ile devam et" dedi.
Metin, meal, Cem'in sesi, zamanlar ve yazılar v5 ile aynı (`src/score.json`); yalnız görüntüler değişir. Yazılar ve baloncuklar Remotion'da eklenir, Kling'e yazı yazdırılmaz.

Bilinen fiyat: Kling Image 4.0 2K kare 2 kredi; Kling 4.0 1080p video saniyesi 15 kredi. 720p fiyatı bilinmiyor. Kalan: ~209 kredi (28.12).

| Film sn | Sahne | Başlangıç karesi | Hareket |
|---|---|---|---|
| 0–5,3 | Koşan adam labirente girer | arkadan, turuncu tişört, çit girişi | kamera arkasından yükselir, labirent açılır |
| 5,3–10,3 (sınavda da) | El çite konur | beyaz kollu sağ el, giriş çiti | el yaprağa konar, yürür |
| 10,3–17 | Kalabalık girer | arkadan sekiz on kişi, çakıl yol | dağılarak girerler |
| 17–22,5 | Telefon | HAZIR: `kling/deneme-kling-4.0.mp4` | – |
| 22,5–23,5 | Dalgın kişi yol ayrımında | arkadan, petrol yeşili gömlek, iki yol | kolu boşta durur |
| 23,5–26 | Üçü çıktı | arkadan üç kişi, taş alan | yürüyüp dururlar |
| 33,5–37,5 | Kuşbakışı, altın yol | v5 karesinden (yol doğru kalmalı) | altın çizgi ve yaklaşma Remotion'da; video kredisi yok |
| 55–57 | Fısıldaşanlar | arkadan dört kişi, akşam | hafif yaklaşma Remotion'da; video kredisi yok |

Her karede: yalnız arkadan ve yüzsüz insan, iç içe daire/haç/yıldız/kandil yok, kemerli kapı yok, yazı ve marka yok, aynı bahçe ve sabah ışığı (`kling/deneme-el.jpg` referans).
Sıra: 7 başlangıç karesi → kullanıcı onayı → bir video 720p (fiyatı öğrenmek için) → kalanlar.

## 1. tur kareler (28.12.2026, 7 × 2 = 14 kredi): `kling/kare1-*.jpg`
- İyi: `ogut` (el, beyaz kol), `kopru` (kuşbakışı; duvarlar v5 ile aynı kaldı).
- Yeniden yapılmalı: `kanca`, `oyun`, `dalgin`, `uc` 3B çizime benziyor; `fisilti` beş kişi çıktı ve yandan sakal/yüz görünüyor.
- Ders: insanlı karelerde Blender karesini referans verme, 3B havasını kopyalıyor. Yalnız `deneme-el.jpg` (bahçe) + metin kullan.

## 2. tur kareler (28.12.2026, 5 × 2 = 10 kredi, kalan 185): `kling/kare2-*.jpg`
Referans yalnız gerçekçi bahçe karesi + tarif: insanlar artık gerçek görünüyor, yöntem doğru.
- Hazır: `kare1-ogut`, `kare1-kopru`, `kare2-dalgin`, `kare2-uc`.
- Küçük düzeltme ister (kareyi Kling'e verip yalnız kusuru sildir): `kare2-oyun` (metal merdiven, havada damlalar), `kare2-kanca` (sırtta leke), `kare2-fisilti` (sağdakinin sakalı/yüzü yandan görünüyor).
- Ders: tarife "step ladder", "damp back" gibi sözler yazma; Kling bunları resme koyuyor.

## 3. tur düzeltmeler (28.12.2026, 3 × 2 = 6 kredi, kalan ~179): `kling/kare3-*.jpg`
Son set: `kare1-ogut`, `kare1-kopru`, `kare3-kanca`, `kare3-oyun`, `kare2-dalgin`, `kare2-uc`, `kare3-fisilti`; hepsi bir arada `kare3-hepsi.jpg`.
`fisilti`de Kling yüzü tam çevirmedi; yandan görünen yerler çit dokusuyla kapatıldı (`araclar/fisilti_yuz_ort.py`, kredisiz).

## Kling uzmanı ajanın önerileri (28.12.2026) ve kararlar
- Kredisiz düzeltildi (`araclar/kare4_duzelt.py`): `kare4-uc` (yandan görünen sakallar), `kare4-fisilti` (mavi ve kiremit gömlek lacivert ve hâki oldu; çıkışı bulanlarla karışmasın).
- Kesmeler: telefon 17,0–21,5; dalgın 21,5–22,95; üçü 22,95–25,95 (üç çan üç kişinin üstüne düşer).
- Koşan adam: kamera yükselmesin, sabit uzaklıkta arkasından gitsin; Kling olmayan labirenti uydurmasın. Karşıdaki çite varmasın.
- Kalabalık: dağılmasınlar, düz yürüsünler (yandan yüz görünür); kamera sabit. En riskli sahne, en son.
- `dalgin` ve `uc` durağan kare + Remotion hareketi olabilir (0 kredi).
- Telefon klibinde ekrandaki yuvarlak kamera deliği ve arama yazısı katmanla örtülür; klip 1080x1916, `cover` ister.
- `kopru` ağaçları hâlâ 3B duruyor; kullanıcıya soruldu.
- Kling'e gönderirken `duration`, `resolution`, `imageCount: 1` hep açık yazılır (varsayılan 10 sn).
- Sıra: kanca (5 sn, 720p, fiyatı öğretir) → ogut → oyun. Üçü de 1080p olursa 240 kredi; elde 179 var.

## Videolar
- `kling/video-kanca-720p.mp4` (28.12.2026): Kling 4.0, 720p, 5 sn = **50 kredi (saniyesi 10)**, kalan ~129. 724x1284, 24 fps. Hep arkadan, adımlar yere basıyor, donma ve kesme yok, çit ve yol sabit. 1080p'ye büyütülünce biraz yumuşak kalır.
- Sıradaki: ogut 5 sn 720p (50) → oyun 6 sn 720p (60); toplam 110, geriye ~19 kalır, tekrar payı yok.
- `kling/video-ogut-720p.mp4` (28.12.2026): Kling 4.0, 720p, 5 sn = 50 kredi, kalan ~79. El hep çitte, beş parmak, yapraklar parmakların arasından geçiyor; donma ve kesme yok. Parmak uçları arada yaprağın arkasında kalıyor (doğal).
- `kling/video-oyun-720p.mp4` (28.12.2026): Kling 4.0, 720p, 6 sn = 60 kredi, kalan ~19. Dokuz kişi, hepsi arkadan, kimse dönmüyor, girişte iki yana ayrılıyorlar.

## Kurgu (v6): `src/v6/Film6.tsx`, `araclar/film6.sh`
- Kling koşuyu ağır çekim yaptı (adım 0,93 sn) → 1,82 kat hızlandırıldı; 0–2,6 koşan adam, 2,6–5,3 geniş labirent (kalabalık karesinin üstü).
- Klipler 24 fps → 30 fps ara kare üretilerek; telefonun hızlı girdiği yerde asıl kareler bire bir (yoksa soluk iz kalıyor).
- Telefon klibindeki kemerli kapı çitle kapatıldı, ekran tamamen bizim katmanımız.
