# Kling kredi defteri

`kling-tasarruf` ajanı hesabını buradan yapar. Her üretimden önce ve sonra bakiye sorulur, fark buraya yazılır.

## Gerçek harcamalar
| Tarih | İş | Model | Çözünürlük | Süre | Önceki bakiye | Sonraki bakiye | Harcanan | kredi/sn | Sonuç |
|---|---|---|---|---|---|---|---|---|---|
| 27.12.2026 | başlangıç bakiyesi | – | – | – | – | 1501 | – | – | – |

Enbiyâ 1 – Durak'ın 30 sn'lik kaynak filmi (4.5) defterden önce yapıldı; kaç kredi harcandığı bilinmiyor.

## Tahminî ücretler (DOĞRULANMADI)
27.12.2026'da web'de arandı; Kling'in resmî kredi tablosu bulunamadı. Aşağıdakiler başka sitelerin yazdığıdır. Kendi ölçümümüz gelince o satır silinir.

| Model | 480p | 720p | 1080p | Not |
|---|---|---|---|---|
| 4.5 Preview | kredisi bilinmiyor | – | kredisi bilinmiyor | 1080p'nin saniyesi 480p'nin yaklaşık 2,5–4 katı (Creaa, ApiPass, Atlas Cloud, Higgsfield; her biri kendi birimiyle) |
| 4.0 | – | 10 kredi/sn | 15 kredi/sn | tek inceleme yazısı |
| 4.0 Flash | – | 6 kredi/sn | yok | aynı yazı |
| 3.0 | – | 6 (sesli 9) kredi/sn | 8 (sesli 12) kredi/sn | aynı yazı; 4K 30 kredi/sn |

- 4.5'te taslak (480p) ve 1080p'ye yükseltme ayrı ayrı ücretlenir; yükseltme tam 1080p ücretidir. Bu yüzden taslak ancak 1080p'yi yinelemekten kurtarıyorsa kazandırır.
- 4.0 ailesinin karışık referans aracında (`omni_ref_video`) yüklenen videonun süresi de ücrete eklenir (Kling'in kendi araç açıklaması).

## Öğrendiklerimiz
- Kling 4.5, durağa gelen otobüsü amca bindikten sonra geri geri götürdü (Enbiyâ 1). Taşıtta yön ve bitiş açıkça yazılır.
- 4.5 Preview'de süre seçilmezse 30 sn, çözünürlük seçilmezse 1080p üretir.
- 3.0 modelinde `prefer_multi_shots` varsayılan olarak açık; tek plan isteniyorsa kapatılır. Resimden videoda oran ayarı yok, resmin kendisi 1080x1920 olmalı.
- Sonuç bağlantıları 24 saat sonra ölür; hemen indirilir.
