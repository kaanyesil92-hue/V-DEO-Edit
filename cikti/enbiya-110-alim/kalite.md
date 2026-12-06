# Kalite denetimi – enbiya-110-alim (v4 "Yağmurun hikâyesi – SOBE!")

Tarih: 2026-12-06 · Dosya: `cikti/enbiya-110-alim/enbiya-110-alim-9x16.mp4` (1080×1920, 58,4 sn, sessiz taslak + geçici müzik)
Yöntem: Kareler `-ss` ile tam isabetli alındı: 1,5 sn arayla, ilk 0,7 sn'de 0,1 sn arayla, sahne sınırlarında ±0,3 sn ve okuma süresi için 0,25 sn arayla.
Güvenli alan kutusu (x 80–930, y 220–1520) kareye çizilip ölçüldü. Saniyeler bu karelerden.
(Not: `fps=1/1.5` ile alınan ilk karo etiketleri ~0,75 sn erken kayıyordu, kullanılmadı.)

## Otomatik rapor özeti (kontrol.md)
- HATA yok. UYARI 2: geçici müzik (bilinen), âyet 6. sahnede (kasıtlı kavram videosu akışı).
- BİLGİ: seslendirme ve tilavet yok (bilinen eksik, ses-yonetmeni). Ses −18 LUFS (yalnız müzik hedefi −18), tepe −7 dBTP: **TAMAM**.
- freezedetect donma bulmadı.
- Okuma süresi kontrolü yalnız **sahne toplamına** bakıyor. Adım başına süre ölçülmediği için aşağıdaki asıl sorun otomatik rapora düşmemiş.

## Gözle denetim

| Madde | Sonuç | Saniye / not |
|---|---|---|
| İlk 1 sn kanca okunur, merak | TAMAM | 0,1 sn'de ağaç, 0,2 sn'de "Önüm," gelir, 0,5 sn'de satır tam ve büyüteç hareketli. 0,0 sn karesi neredeyse boş (3 karelik açılış solması), önemsiz. |
| İlk 3 sn brif ile örtüşme | TAMAM / küçük SORUN | ~1,6 sn'de ayakkabı ucu görünür, ~2,0 sn'de SOBE! damgası iner, 3,0 sn'de "Onu ne ele verdi?" sorusu sorulur ve merak açık kalır. **Ancak** 2,0–4,6 sn arasında opak beyaz büyüteç camı ayakkabı ucunun tam üstüne oturup onu **kapatıyor**. "Ele veren" ipucu, SOBE! anında ekranda görünmüyor (bkz. S3). |
| Okuma süresi (70 yaş testi) | **SORUN** | Bkz. S1. Kısa adımlar 0,5–0,8 sn tam okunur kalıyor. |
| Tek ana odak | SORUN (orta) | 18,5–24,2 sn dedektif odası: iki büyüteç (şapkalı usta + şapkasız çömez), ÖNCE/AN/SONRA hapları, altın yol, şerit, pencere ve SOBE! damgası aynı karede. Bkz. S2. |
| Yazılar güvenli alanda | TAMAM | Tüm yazılar 270–1470 px arasında ve sağ/sol payların içinde. Çizim taşmaları küçük: 19,5 sn ÖNCE hapı x≈932, 22,5 sn SOBE! damgası x≈75, 30,0 sn halka dizisi x≈75–930, film şeridi kasıtlı olarak kenardan taşıyor. Yazı yok, kabul. |
| Çizim yazının üstüne taşıyor mu | Küçük SORUN | 22,5–24 sn: SONRA hapının alt kenarı "Bulutlar yine geliyor:" satırına ~10 px kadar yaklaşıyor. 47,2–47,6 sn: "yorumlara yaz" hapı girerken "Bugün sen hangi" satırının üst kenarına değiyor, 48,0 sn'de yerine oturuyor. Bkz. S4. |
| SOBE! damgaları bir şeyi kapatıyor mu | Küçük SORUN | 2,0–4,6 sn: damga + büyüteç gövde dibini ve ayakkabıyı kapatıyor (S3). 18,8–20 sn: damga sol duvarda, boşta, TAMAM. 22,5–24 sn: damga yalnız şeridin ucunu ve sol kanadın altını örtüyor, TAMAM. 52–54 sn: ders kartlarında sağda, metne değmiyor, TAMAM. |
| İnsan figürü / siluet | TAMAM | Dedektif = şapka + büyüteç. Çömez = şapkasız büyüteç. Ayakkabı ucu tek nesne, beden yok. |
| Yıldız / Davut yıldızı / kandil | TAMAM | Âyet kartındaki (37,6–44,6 sn) gece göğünde yalnız yuvarlak noktalar ve hilal var, köşeli yıldız yok. Tomar var, kandil yok. Logo resmî v2. |
| "iz" / "işaret" ekranda | TAMAM | video.json'da ve çizim etiketlerinde (ÖNCE, AN, SONRA, geçmiş/şimdi/gelecek, yorumlara yaz, ?) geçmiyor. ع ل م harfleri doğru sırada. |
| Arapça / künye | TAMAM | Âyet sahnesinde Arapça kasıtlı olarak gösterilmiyor (`arapcaGoster:false`). Kök harfleri sağdan sola doğru. Künye "(Enbiyâ, 21/110)" ~43,3–44,6 sn arasında görünüyor, üstteki "ENBİYÂ SÛRESİ · 110. ÂYET" hapı sahne boyunca duruyor. |
| Meal = dogrulama.md | TAMAM | "Şüphesiz, Allah sözün açığa vurulanını da bilir, gizlediğinizi de bilir." birebir. |
| Geçişler | TAMAM (not) | 8 sahne sınırının hepsi aynı: 0,2 sn kremaya solma, ~0,1–0,15 sn boş krem, sonra yeni sahne beliriyor (ör. 4,67→4,83 / 4,93→5,2). Sert kesme yok. İsteğe bağlı iyileştirme: doğrudan çapraz geçiş yapılırsa ara boş kare kalkar. |
| Sahne içi geçiş | Küçük SORUN | ~7,3–7,8 sn: manzara kare çerçeveye dönüşürken sağ kenarda dikey sert bir kırpma çizgisi bulutu ve büyüteç halesini kesiyor. |
| Sahne/yazı uyumu | UYARI | 9,5–13,6 sn: yazı "sonra yağmur yağar" iken pano etiketi **AN**, yazı "ardından toprak kokusu" iken pano etiketi **SONRA**. Aynı kelimeler farklı yerlerde kullanıldığı için genç izleyicinin kafası karışabilir. |
| Kapanış | TAMAM | Resmî logo, künye, "Takipte kalın", 5 hesap ve @EnbiyAnaliz (~56,5–58,4 sn okunur). Numara yok. `devamEdecek:null`: tek başına kavram videosu olduğu için kabul (seri bölümü değil). |
| 14 yaş testi | TAMAM | 0,5 sn'de kalın yazı ve hareket var, her 1,5–2 sn'de yeni olay oluyor (SOBE!, pano değişimi, pencere kapanması). |
| Yoruma davet eden tek soru | TAMAM | 47,5–49,6 sn: "Bugün sen hangi hikâyeyi çözdün?" + "yorumlara yaz". |
| Donmuş an | TAMAM | freezedetect boş döndü. Âyet sahnesi az hareketli ama donmuyor. |

### Adım başına okuma süresi (kontrol.ts formülü: kelime/2,4 + 0,6 sn)
Seslendirme yokken adımlar sahnenin %78'ine kelime sayısıyla orantılı dağıtılıyor (`sahneler/Cizim.tsx`, `agirlikliBaslangiclar`). Kalan pay son adıma gidiyor. Her adımın ~0,5 sn'si de solma/belirmeyle geçiyor.

| Sn | Adım | Gerekli | Ayrılan | Tam okunur (ölçülen) |
|---|---|---|---|---|
| ~8,7–9,5 | "Önce / bulutlar toplanır," | 1,85 | ~1,1 | **~0,5 sn** |
| ~9,7–10,5 | "sonra / yağmur yağar," | 1,85 | ~1,1 | **~0,5 sn** |
| ~16,5–17,7 | "Çömez / yalnız ıslaklığı görür." | 2,3 | ~1,4 | **~0,7 sn** |
| ~24,5–26,7 | "Olaylar tesadüf değil, / bir hikâyenin halkaları." | 3,1 | ~2,2 | ~1,5 sn |
| ~27–28,9 | "Âlim, âlem, alâmet: / aynı kökten." | 2,7 | ~1,9 | ~1,2 sn |
| ~32–34 | "Biz hikâyenin / birkaç karesini görürüz." | 2,7 | ~1,9 | ~1,3 sn |
| ~45–47 | "Bize meçhul olan, O'na malûm." | 2,7 | ~1,9 | ~1,4 sn |

Seslendirme gelince adımlar sese yayılacak. Yine de kelime/2,4 tahminiyle "Önce bulutlar toplanır," ve "Çömez…" ~1,3 sn alır, bu da 1,85–2,3 sn eşiğinin altında kalır. **Süre ekleyerek çözülmez:** video 58,4 sn ve tilavet daha eklenecek (60 sn sınırı).

## Ses (yalnız ölçüm, dinlenmedi)
- −18 LUFS / tepe −7 dBTP (yalnız müzik, hedef −18): TAMAM.
- Âyet sahnesinde müzik RMS'si 40,5 sn'de −20,3 dB, 43 sn'de −20,0 dB, sıradan sahnede (20 sn) −20,4 dB. Şu an tilavet olmadığı için müzik **kısılmıyor**. Tilavet ve seslendirme eklendikten sonra tilavet ortasında RMS yeniden ölçülmeli (hedef: müzik tamamen sessiz). Bugün KALDI sebebi değil.
- Sesi dinleyemiyorum, yalnız ölçtüm.

## Düzeltilecekler

| # | Saniye | Sorun | Düzeltme | Ajan |
|---|---|---|---|---|
| S1 | 8,7–10,5 · 16,5–17,7 (ayrıca 27–29, 32–34) | Kısa adımlar 0,5–0,7 sn okunur kalıyor, 70 yaş testi geçmiyor. | Yağmur sahnesinde "Önce bulutlar toplanır, / sonra yağmur yağar, / ardından toprak kokusu yükselir." 3 adım yerine 1–2 adım olmalı; pano kendi içinde ÖNCE→AN→SONRA değişsin, yazı sabit kalsın. Dedektifte "Çömez yalnız ıslaklığı görür." ile "Usta geçmişi çözer…" birleşmeli ya da çömez adımı yalnız seslendirmede kalmalı. Toplam süre artmamalı. İsteğe bağlı: `Cizim.tsx` dağıtımına adım başına sabit pay (ör. kelime + 2) ve kontrol.ts'ye adım başına okuma kontrolü eklenmeli. | senarist (adımları azalt) + sanat-yonetmeni (video.json, Cizim.tsx dağıtımı) |
| S2 | 18,5–24,2 | Dedektif odası kalabalık: iki büyüteç, 3 hap, yol, şerit, damga, pencere. Tek ana odak kuralı zorlanıyor. | Çömez büyüteci "Usta" adımında solarak çıkmalı. ÖNCE/AN/SONRA hapları en fazla iki tane olmalı ya da yalnız etkin olan görünmeli. Şerit inceltilmeli veya soldurulmalı. | sanat-yonetmeni |
| S3 | 2,0–4,6 | Opak büyüteç camı ayakkabı ucunu kapatıyor. "Onu ne ele verdi?" sorusunun ipucu SOBE! anında görünmüyor. | Büyüteç camı yarı saydam olmalı ve ayakkabıyı büyütülmüş göstermeli, ya da büyüteç ayakkabının hemen yanına kilitlenmeli. SOBE! damgası gövde dibinden yukarı veya sağa kaydırılmalı. | sanat-yonetmeni |
| S4 | 22,5–24 · 47,2–47,6 | SONRA hapı alt yazıya ~10 px yaklaşıyor. "yorumlara yaz" hapı girerken alt yazının üst kenarına değiyor. | Dedektif çizimini ~30 px yukarı almalı ya da SONRA hapını su birikintisinin üstüne koymalı. "yorumlara yaz" hapı alttan değil üstten/yerinde ölçeklenerek girmeli ya da yazıyla arasına ≥ 24 px boşluk bırakılmalı. | sanat-yonetmeni |
| S5 | ~7,3–7,8 | Manzara çerçeveye dönüşürken sağ kenarda sert dikey kırpma oluşuyor ve bulutla haleyi kesiyor. | Kırpma maskesine yumuşak kenar ya da yuvarlak köşe verilmeli, ya da hale maske içine alınmalı. | sanat-yonetmeni |
| U1 | 9,5–13,6 | Yazıdaki "sonra/ardından" ile pano etiketleri AN/SONRA uyuşmuyor. | Yazı panoya uydurulmalı ("o an yağmur yağar", "sonra toprak kokusu yükselir"). S1 düzeltmesiyle birlikte yapılabilir. | senarist |
| U2 | 37,6–44,6 | Tilavet yok, müzik âyette kısılmıyor (−20 dB RMS). | Tilavet geldikten sonra tilavet ortasında RMS yeniden ölçülmeli. | ses-yonetmeni |

KARAR: KALDI
