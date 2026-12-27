# Kling kredi defteri

`kling-tasarruf` ajanı hesabını buradan yapar. Her üretimden önce ve sonra bakiye sorulur, fark buraya yazılır.

## Gerçek harcamalar
| Tarih | İş | Model | Çözünürlük | Süre | Önceki bakiye | Sonraki bakiye | Harcanan | kredi/sn | Sonuç |
|---|---|---|---|---|---|---|---|---|---|
| 27.12.2026 | başlangıç bakiyesi | – | – | – | – | 1501 | – | – | – |
| 27.12.2026 | Arı v12, kovan dansı, 1. deneme (`enbiya-07-bilene-sor/KLING-KOVAN.md`) | 3.0, sessiz | 1080p | 6 sn | 1501 | 1453 | 48 | **8** | **BOZULDU:** koşu ve dönüş yok, arı yerinde titriyor; kanatlar kayboluyor, 2,7. sn'den sonra başka arıya dönüşüyor. Kamera, petek ve izleyen arı düzgün |
| 27.12.2026 | Arı v12, kuru tarla (arısız), 1. deneme (`enbiya-07-bilene-sor/KLING-KURU.md`) | 3.0, sessiz | 1080p | 6 sn | 1453 | 1405 | 48 | **8** | **TUTTU, KULLANILMADI:** tarla düzgün akıyor; kullanıcı üretim başladıktan hemen sonra "eski tarla kalsın" dedi |

Enbiyâ 1 – Durak'ın 30 sn'lik kaynak filmi (4.5) defterden önce yapıldı; kaç kredi harcandığı bilinmiyor.

## Tahminî ücretler (DOĞRULANMADI)
27.12.2026'da web'de arandı; Kling'in resmî kredi tablosu bulunamadı. Aşağıdakiler başka sitelerin yazdığıdır. Kendi ölçümümüz gelince o satır silinir.

| Model | 480p | 720p | 1080p | Not |
|---|---|---|---|---|
| 4.5 Preview | kredisi bilinmiyor | – | kredisi bilinmiyor | 1080p'nin saniyesi 480p'nin yaklaşık 2,5–4 katı (Creaa, ApiPass, Atlas Cloud, Higgsfield; her biri kendi birimiyle) |
| 4.0 | – | 10 kredi/sn | 15 kredi/sn | tek inceleme yazısı |
| 4.0 Flash | – | 6 kredi/sn | yok | aynı yazı |
| 3.0 | – | 6 (sesli 9) kredi/sn | **8 kredi/sn, ÖLÇÜLDÜ (sessiz)**; sesli 12 | ölçülen dışındakiler aynı yazıdan; 4K 30 kredi/sn |

- 4.5'te taslak (480p) ve 1080p'ye yükseltme ayrı ayrı ücretlenir; yükseltme tam 1080p ücretidir. Bu yüzden taslak ancak 1080p'yi yinelemekten kurtarıyorsa kazandırır.
- 4.0 ailesinin karışık referans aracında (`omni_ref_video`) yüklenen videonun süresi de ücrete eklenir (Kling'in kendi araç açıklaması).

## Öğrendiklerimiz
- Kling 4.5, durağa gelen otobüsü amca bindikten sonra geri geri götürdü (Enbiyâ 1). Taşıtta yön ve bitiş açıkça yazılır.
- 4.5 Preview'de süre seçilmezse 30 sn, çözünürlük seçilmezse 1080p üretir.
- 3.0, ilk ve son karesi aynı verilen arı dansını yapamadı; model hareket üretmek yerine yerinde kaldı. Özel, sıralı hareket (dans) için resimden video yerine kendi 3B videomuz kullanılmalı ya da hareket örneği olarak verilmeli (`omni_ref_video`).
- Başlayan üretim iptal edilemez, kredisi geri gelmez.
- Sabit hızla ileri süzülen mekân görüntüsünde 3.0 başarılı; ilk kareye sadık kalır, görünüş pek değişmez.
- Arı Kling'e yaptırılmaz: Kling yalnız mekânı üretir, saydam zeminli kendi arımız (`kareler/ari_kuru`, `ari_mor`, `ari_toz`) kurguda üstüne konur.
- 3.0 modelinde `prefer_multi_shots` varsayılan olarak açık; tek plan isteniyorsa kapatılır. Resimden videoda oran ayarı yok, resmin kendisi 1080x1920 olmalı.
- Üretim cevabındaki `creditsConsumed` alanı harcanan krediyi hemen yazar.
- Yükleme `kling.ai`, indirme `v15-kling.klingai.com` adresinden yapılır; ikisinin de ortama izni eklendi (27.12.2026).
- Sonuç bağlantıları 24 saat sonra ölür; hemen indirilir.
