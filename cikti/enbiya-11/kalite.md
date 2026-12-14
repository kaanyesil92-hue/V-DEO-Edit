# Kalite denetimi – enbiya-11 · "Bu tepe, tepe değil" (Enbiyâ 21/11) · 1. tur

Tarih: 2026-12-14 · Dosya: `cikti/enbiya-11/enbiya-11-9x16.mp4` (render 19:24, **54,3 sn**, sessiz taslak + geçici müzik)
Seslendirme ve tilavet henüz yok, kullanıcı onayı bekleniyor. Bu bilinen bir eksik, KALDI sebebi sayılmadı.
Sesi **dinleyemiyorum**. Ses için aşağıda yazılanlar yalnız ölçüm sonucudur.

Yöntem:
- 1 sn arayla genel tablo: `cikti/enbiya-11/denetim-kareleri.jpg`.
- 0–54 sn arası 0,5 sn arayla kare alındı. Kanca 0,0 / 0,15 / 0,2 / 0,3 / 0,4 / 0,5 / 0,6 / 0,8 / 1,0 … 3,9 sn karelerine tam boy bakıldı. 1,8–2,6 sn arası 0,1 sn arayla incelendi.
- Ders almadılar (30,5–35 sn) ve Sonuç (37,5–42 sn) sahnelerinin yazı alanına 0,25 sn arayla bakıldı. Döngü kapanışı (43,2–44,5 sn) ve iki geçiş (12,7–13,6 / 30,2–31,1 sn) 0,1 sn arayla incelendi.
- Yazı sınırları MP4 karelerinde piksel olarak ölçüldü. Güvenli alan: x 80–930, y 220–1520.
- `cikti/enbiya-11/kareler.jpg` (19:10) ve `kareler-ozel.jpg` (19:11) **eski**: `video.json` 19:18'de değişti. Bu iki dosyada hâlâ "Hala", "Önceki âyet soruyor:" ve terazi ucunda dört köşeli parıltı (✦) görünüyor. Denetimde kullanılmadı, kanıt olarak yalnız MP4 kareleri alındı.

## Otomatik rapor (`npm run kontrol -- enbiya-11`, 19:24 render)
- **HATA yok.**
- UYARI 1: geçici (kodla üretilmiş) fon müziği.
- BİLGİ: 8 sahnenin seslendirmesi ve âyetin tilaveti yok. "Okuma süresi" uyarısı yok.
- Teknik: 1080×1920, H.264 High, yuv420p, 30 fps, AAC, 54,3 sn, 15,8 MB. Hepsi tamam.
- freezedetect (n=0,002, d=0,8, 270 px): **0 donma.**

## İlk 3 saniye (viral kanca kuralı)
| An | Brif | MP4'te | Durum |
|---|---|---|---|
| 0,00 | yeşil tepe, altın çizgi kesmeye başlamış | Yeşil tepe, üstünde bugünün kenti var. Altın çizgi inmeye başlamış. Boş kare, logo ya da giriş yok. | TAMAM |
| 0,15 | kalın yazı + tepe açılır | 0,15 sn'de **henüz yazı yok**. "Bu" 0,2 sn'de bulanık beliriyor, "Bu tepe," 0,3–0,4 sn'de okunuyor, cümle ~0,6 sn'de tamam. Tepe 0,4–0,5 sn'de ikiye açılıyor. | TAMAM (denetim ölçüsü 0,5 sn tutuyor; brifteki 0,15 sn'ye ~0,1–0,2 sn geç) |
| 0,8–2,0 | katmanlar tek tek yanar, sayaç 1-2-3-4, terazi ucu parlar | Sayaç 1,0 sn'de "1", 1,5 sn'de "3", 2,0 sn'de "4". Halka katmanları alttan üste geziyor, 4. katmanda terazi ucunda yuvarlak altın parıltı var (yalnız daire, yıldız yok). | TAMAM |
| ~2,0 | "Altında *dört kent* var." | Eski yazı 1,9–2,0 sn'de soluyor, "Altında" 2,1 sn'de geliyor, cümle 2,5 sn'de tamam. | TAMAM |
| 3,0 | kamera parlayan terazi ucuna dalar | Kamera 3,0–3,9 sn'de 4. katmanın terazisine yakınlaşıyor, sayaç soluyor. Merak açık kalıyor: "O parlayan ne?" | TAMAM (bkz. U2) |

## Adım okuma süreleri (sessiz taslak)
*Görünür*: yazının belirmesinden solmasına kadar. *Tam*: kalın satırın tam okunduğu süre. *Okuma* = kelime/2,4. *Formül* = kelime/2,4 + 0,6.

| Sn | Adım | Kelime | Görünür | Tam | Okuma | Formül | Durum |
|---|---|---|---|---|---|---|---|
| 0,2–2,0 | Bu tepe, tepe değil. | 4 | ~1,8 | ~1,3 | 1,7 | 2,3 | sınırda (kanca ritmi, seslendirmeyle eşlenecek) |
| 2,1–4,2 | Altında dört kent var. | 4 | ~2,1 | ~1,6 | 1,7 | 2,3 | tamam (sınırda) |
| 5,0–13,3 | Meal (iki parça, 15 kelime) | 15 | ~8,3 | ~4,8 (tamamı) | 6,3 | 6,9 | tamam |
| 13,5–15,4 | Bir kent kuruldu… | 3 | ~1,9 | ~1,5 | 1,3 | 1,9 | tamam |
| 15,5–18,2 | haksızlık başladı. | 2 | ~2,7 | ~2,3 | 0,8 | 1,4 | tamam |
| 18,4–23,2 | Ve kırılıp geçti. | 3 | ~4,8 | ~4,4 | 1,3 | 1,9 | tamam (çizim hareketli, uzun değil) |
| 23,4–26,9 | Ardından başka toplumlar geldi: | 4 | ~3,5 | ~3,0 | 1,7 | 2,3 | tamam |
| 27,0–30,6 | başka kent, aynı haksızlık. | 4 | ~3,6 | ~3,2 | 1,7 | 2,3 | tamam |
| **31,0–33,25** | **Yıkıntının üstünde yaşadılar, ama ders almadılar.** | 6 | **~2,25** | **~1,4** | 2,5 | 3,1 | **KISA** (S4) |
| 33,5–37,6 | 10. âyet soruyor: Hâlâ aklınızı kullanmayacak mısınız? | 7 | ~4,1 | ~3,25 | 2,9 | 3,5 | tamam (~0,6 sn fazla) |
| **38,0–40,75** | **Bugün biz de bir katmanın üstündeyiz.** | 6 | **~2,75** | **~1,85** | 2,5 | 3,1 | **kısa** (S4) |
| 41,0–44,1 | Senin katmanında terazi dik mi? | 5 | ~3,1 | ~2,25 | 2,1 | 2,7 | tamam (~0,4 sn fazla) |
| 44,5–50,4 | Dersler (2 madde) | 9 | ~5,9 | 2. madde ~3,4 | 3,8 | 4,4 | tamam (yazı çakışması S1) |
| 50,5–54,3 | Kaçanlara ne dendi? + Devam edecek: 12. âyet | 7 | ~3,8 | ~3,0 | 2,9 | 3,5 | tamam |

## Gözle denetim
| Madde | Sonuç | Saniye / kanıt |
|---|---|---|
| İlk 1 sn: kanca okunuyor, merak uyandırıyor | TAMAM | 0,4 sn'de "Bu tepe,", 0,6 sn'de cümle tamam. Tepenin ikiye açılması iyi bir ters köşe. |
| İlk 3 sn kurgusu brifle örtüşüyor | TAMAM | Yukarıdaki tablo. Tek fark: ilk yazı brifteki 0,15 sn yerine 0,2–0,4 sn'de geliyor. |
| Her karede tek ana odak, taşma/çakışma/yetim kelime yok | **SORUN** | **S1:** 47,0–50,4 sn, "DİK DUR!" damgası 2. kartta "ayakta durur." yazısını örtüyor (ekranda "ayakt… urur." okunuyor), 1. kartta "konuşur."a değiyor. **S2:** 38,0–44,0 sn, bugünün terazisinin kefeleri ve ipleri iki binanın pencerelerinin üstünden geçiyor; kahraman nesne bina çizgileriyle karışıyor. Yetim kelime yok. |
| Yazılar güvenli alanda | TAMAM | En geniş satır "kullanmayacak mısınız?" x 100–910 (35,5 sn). Meal x 139–873. Âyet künye pili y 248'den başlıyor, kapanış künyesi y 281'den. En alttaki yazılar "Devam edecek" y 1460'a, filigran ~y 1470'e kadar iniyor. Sayaç halkasının sağ kenarı ~x 914. BİLGİ: 2. ders kartının altın kenar çubuğu x 74'te başlıyor (sol paya 6 px giriyor, yazı değil). |
| Arapça (harekeler, sağdan sola, kesilme), künye | TAMAM / UYGULANMAZ | Arapça ekranda yok (`arapcaGoster: false`, seri kuralı). Âyet künyesi "(Enbiyâ, 21/11)" 11,5 sn'den itibaren, kapanış künyesi "ENBİYÂ SÛRESİ · 11. ÂYET" doğru. Ayrıntı U4'te: 21/10 alıntısının künyesi yok. |
| Figür / yıldız / kandil yok, palet | TAMAM | İnsan figürü ya da siluet yok. Terazi ucundaki parıltı iç içe dairelerden oluşuyor (`hoyuk.tsx` 559–566), yıldız değil. Gece kartında nokta yıldızlar ve hilal var, şablonun kabul edilmiş hâli. Kandil yok. Renkler krem, koyu yeşil, altın, toprak tonları. |
| Sabit/donmuş kare yok, sert kesme yok | TAMAM (U1 notuyla) | freezedetect 0. Sert kesme yok. Geçişler krem zemine soluyor. U1: aynı höyük dünyası her geçişte ~0,2 sn boş zemine düşüp geri geliyor. |
| Anlatım tutarlılığı | TAMAM (S3 dışında) | Kent kuruluyor (13,5). Terazi eğiliyor: kese ↓ ekmek ↑ (15,5–17). Çatlıyor ve çöküyor (19,5–20), toprak örtüyor, ot bitiyor (20,5–22). Üç kent daha geliyor, sayaç 2-3-4 (23,5–29), hepsi kırılıyor. Dört kırık terazi hizada, altın çizgi ve "?" (34–37,5). Bugünün kentinde terazi eğilip toparlanıyor (40,5–42). Tepe yeniden kapanıyor (43,6–44,0). **S3:** kapanmış tepe yalnız ~0,2–0,3 sn kalıyor. |
| Kapanış: logo, "devam edecek", numara yok | TAMAM | Resmî logo (kitap + büyüteç, "EnbiyAnaliz", geçici rozet değil). 5 platform simgesi ve @EnbiyAnaliz var, "Devam edecek: 12. âyet" var. "1/3" ya da "Bölüm" yok. |
| Ekrandaki meal = `dogrulama.md` | TAMAM | `video.json` meal parçaları birleştirildi ve betikle karşılaştırıldı: karakter karakter aynı. Ekrandaki metin de aynı (7,0 / 12,0 sn). 21/10 parçası "Hâlâ aklınızı kullanmayacak mısınız?" mealin son cümlesiyle aynı, yalnız "Hâlâ/Hala" şapkası açık (U5). |
| İki izleyici: **14 yaş genç** | TAMAM | 0,4 sn'de kalın yazı ve açılan tepe var. Sayaç 1→4 akıyor, 2,1 sn'de ikinci vuruş, 3 sn'de kamera dalıyor. Sonra 2–3 sn'de bir yeni olay oluyor: çöküş, toprak, ot, yeni kent, sayaç. Âyet kartı (4–13 sn) en durgun bölüm ama meal vurgusu ilerliyor. |
| İki izleyici: **70 yaş teyze** | **SORUN** (S4) | Yazılar büyük, kelimeler sade. Ama "Yıkıntının üstünde yaşadılar, ama ders almadılar." ~1,4 sn tam okunuyor (6 kelime), "Bugün biz de bir katmanın üstündeyiz." ~1,85 sn. Kontrolde okuma uyarısı yok, çünkü sahne toplamı yetiyor. Sorun, sürenin adımlar arasında eşit bölünmemesi. "terazi *dik* mi?" ifadesi biraz kapalı ("dengede mi?" daha açık), bkz. U3. |
| Sonda yoruma davet eden tek soru | UYARI (U3) | Yoruma davet eden soru "Senin katmanında terazi dik mi?" (41–44 sn). Kapanışta ikinci bir soru daha var: "Kaçanlara ne dendi?" (merak/devam çağrısı). Böylece sonda iki soru oluyor. |
| Donmuş an ölçümü | TAMAM | 0 donma. |

## Ses (ölçüm, dinlenmedi)
- Bütünleşik ses −18,0 LUFS, gerçek tepe −7,0 dBTP, LRA 2,0 LU. Yalnız müzik olduğu için hedef −18: **tamam**. Seslendirme gelince hedef −14 LUFS ±1, tepe ≤ −1 dBTP. Yeniden ölçülmeli.
- RMS (1 sn pencere): 1 sn −18,7 · 8 sn (âyet ortası) −19,1 · 20 sn −20,3 · 35 sn −18,8 · 52 sn −20,1 dB. Âyet sahnesinde müzik çalıyor. Tilavet olmadığı için bu şimdilik beklenen durum. **Tilavet gelince 4,5–11 sn aralığında RMS ölçülmeli. Müzik tamamen susmalı.** Bu şimdi doğrulanamıyor.
- Brifteki kanca sesleri (0,00 rüzgâr, 0,15 toprak kayması, katman "tık"ları, ~2,0 derin vuruş) MP4'te yok, yalnız müzik var. Ses aşamasında beklenen eksik (U7).

## Sorunlar (düzeltilmeden geçmez)
| # | Sahne · sn | Sorun | Düzeltme | Ajan |
|---|---|---|---|---|
| S1 | 8. Dersler · 47,0–50,4 (1. kart 45,8'den) | "DİK DUR!" damgası her karta basılıyor (`Anlatim.tsx` 193, `maddeler.map` içinde). 2. kartta "Kent adaletle ayakta durur." satırının "ta d" harflerini örtüyor, 1. kartta "konuşur." ile çakışıyor. Ayrıca "DİK DUR!" `senaryo.md`'de yok, kaynak denetiminden de geçmedi. | Damga hiçbir yazıyı örtmesin. Seçenekler: kartın sağ üst köşesine, başlık satırının hizasına ve yazının dışına taşı; ya da kartta damga için sağ pay ayır; ya da damgayı yalnız son karta ("Terazini koru") bas. Metin kalacaksa senaryoya eklenip onaylanmalı. Sonra 46–50 sn kareleri yeniden alınacak. | sanat-yonetmeni (yerleşim) · senarist + kaynak-denetcisi ("DİK DUR!" metni) |
| S2 | 7. Sonuç · 38,0–44,0 | Bugünün terazisi binaların arasında. Kefeler ve ipler 2. ve 4. binanın pencere ızgarasının üstüne biniyor, kahraman nesne çizgi kalabalığında kayboluyor. "terazi dik mi?" sorusunun tam o anı. | Terazinin arkasında boşluk olsun: iç binaları dışa kaydır (kefe açıklığı + ~40 px), ya da teraziyi binaların önüne, açık krem bir hale/meydan zemini üstüne al. Kefeler hiçbir pencereyle örtüşmesin. 39 / 41,5 / 42 sn kareleri yeniden alınacak. | sanat-yonetmeni (`hoyuk.tsx` › hoyuk-bugun) |
| S3 | 7. Sonuç → 8. Dersler · 43,6–44,2 | Döngü kapanışı (tepe yeniden kapanır) çok kısa. Tepe 43,6–43,8'de kapanıyor, 43,8–44,0 arasında ortadaki kesik şerit hâlâ görünüyor, 44,1'de geçiş başlıyor. Kapalı, yeşil tepe ~0,2–0,3 sn kalıyor ve döngü (0. saniyedeki tepeye dönüş) fark edilmiyor. | Kapanma ~43,0'te bitsin ve kapalı tepe geçişten önce ≥ 0,8 sn dursun. Kesik şerit tamamen kaybolsun. Sahne uzatılmamalı (bkz. U6). Bunun yerine "terazi dik mi?" adımındaki ~0,4 sn fazlası kullanılabilir. | sanat-yonetmeni |
| S4 | 6. Ders almadılar · 31,0–33,25 · 7. Sonuç · 38,0–40,75 | 1. adımlar kısa: 6 kelime ~1,4 sn ve ~1,85 sn tam okunuyor. Gerekli: okuma 2,5 sn, formül 3,1 sn. Aynı sahnelerin 2. adımlarında ~0,6 sn ve ~0,4 sn fazla var. | Sahneyi uzatmadan adım sınırını kaydır, süreyi kelime sayısına orantılı böl. 1. adım ≥ 3,0 sn görünür, ≥ 2,5 sn tam olsun. Seslendirme gelince adımlar sese göre yeniden dağılacak, o render'da yeniden ölçülecek. | sanat-yonetmeni |

## Uyarılar (geçişi engellemez, kayda geçsin)
- **U1 · geçişler 13,2 / 18,2 / 23,2 / 30,7 / 37,7 / 44,2 sn:** Şablondaki yumuşak geçiş, iki sahneyi aynı anda soldurup ~0,2 sn neredeyse boş krem kare bırakıyor. Bu videoda höyük tek dünya olduğu için aynı çizim bir an "sönüp yanıyor" (en belirgin yerler 18,2'de aynı kent ve 30,7'de aynı dört katlı tepe). Ardışık `cizim` sahnelerinde dip'siz geçiş ya da eşleşen kesme düşünülebilir (şablon düzeyi) → sanat-yonetmeni.
- **U2 · kanca 3,0–4,0 sn:** Kamera dalarken çizim penceresinin yumuşak kenarı üstteki binaları ve sağ kenardaki bina/ağacı kesiyor. Pencere kenarı yakın planda görünür oluyor. Küçük bir cila: yakınlaşmada pencereyi büyüt ya da kesimi binaların dışına al → sanat-yonetmeni.
- **U3 · son 13 sn:** Sonda iki soru var: "terazi dik mi?" (yorum) ve "Kaçanlara ne dendi?" (devam merakı). Tarz kuralı "sonda yoruma davet eden tek, açık bir soru" diyor. Kapanış çağrısı merak/takip cümlesine çevrilebilir (ör. "Kaçanlara ne dendi? 12. âyette"), ya da bu durum seri kancası olarak bilinçli kabul edilir. İsteğe bağlı: "terazi *dik* mi?" yerine "terazi *dengede* mi?" daha açık okunur (senaryo onaylı, karar kullanıcının) → senarist.
- **U4 · 6. sahne, 33,5–37,6 sn:** `dogrulama.md`, `video.json`'dan önce yazılmış. "Önceki âyet soruyor:" yerine "10. âyet soruyor:" gelmiş, önerilen künye `(Enbiyâ, 21/10)` ise yok. Kısmî alıntının künyesi ve "DİK DUR!" metni yeniden denetlenmeli → kaynak-denetcisi (künye eklenecekse senarist + sanat-yonetmeni).
- **U5 · "Hâlâ" (34–37,6 sn):** Açık konu, kullanıcı kararı (kuran.diyanet.gov.tr 21/10). Ekranda şu an "Hâlâ" yazıyor. Karar gelince ekran ve seslendirme metni tutarlı olmalı → kullanıcı → senarist / ses-yonetmeni.
- **U6 · süre riski:** Sessiz taslak 54,3 sn, senaryodaki tahmin 51 sn idi. Tilavet (~7 sn) ve meal seslendirmesiyle âyet sahnesi ~0,45 + 7 + 0,5 + meal + 0,7 ≈ 15 sn'ye çıkar (şu an 9 sn). Diğer sahneler de sese göre uzayabilir. 60 sn sınırı aşılabilir. Ses render'ından sonra süre yeniden ölçülmeli. Gerekirse kelime azaltılmalı, sahne uzatılmamalı → ses-yonetmeni + senarist.
- **U7 · kanca sesleri:** Brifteki rüzgâr / toprak kayması / tık / derin vuruş yok → ses-yonetmeni.
- **U8 · eski önizleme dosyaları:** `cikti/enbiya-11/kareler.jpg` ve `kareler-ozel.jpg` eski render'dan. "Hala" ve ✦ parıltısı görünüyor. Kullanıcıya gösterilmeden önce `npm run kareler -- enbiya-11` ile yenilenmeli → sanat-yonetmeni.
- **U9 · geçici müzik:** Yayından önce gerçek müzik konmalı (kontrol uyarısı) → ses-yonetmeni.

## Özet
Kanca güçlü ve brifle örtüşüyor. Anlatım zinciri tutarlı, meal birebir, figür/yıldız/kandil yok, güvenli alan ve teknik değerler tamam.
Görüntüde dört düzeltme gerekiyor, hepsi sanat-yönetmeninin alanında:
- S1: Dersler'de damga yazıyı örtüyor.
- S2: Bugünün terazisi binalarla çakışıyor.
- S3: Döngü kapanışı çok kısa.
- S4: İki adımın okuma süresi kısa.

S1'deki "DİK DUR!" metni senaryoda yok, ayrıca onay gerekiyor. Düzeltmeden sonra 2. turda 38–50 sn ve 31–34 sn yeniden denetlenecek. Ses eklenince ayrıca şunlar yapılacak: tilavette müziğin sustuğu ölçülecek, −14 LUFS kontrol edilecek, süre ≤ 60 sn olmalı, adım süreleri yeniden ölçülecek.

1. tur sonucu: KALDI

## 2. tur

Tarih: 2026-12-14 · Dosya: `cikti/enbiya-11/enbiya-11-9x16.mp4` (render 19:52, **54,2 sn**, sessiz taslak + geçici müzik).
Seslendirme ve tilavet hâlâ yok, kullanıcı onayı bekleniyor. Bu, KALDI sebebi sayılmadı. Sesi **dinleyemiyorum**, yalnız ölçüyorum.

Yöntem:
- 1 sn arayla genel tablo yenilendi: `denetim-kareleri.jpg`.
- 30–44,6 sn arası 0,25 sn arayla kareler alındı. Döngü kapanışı (42,7–43,4) kare kare incelendi. Terazi eğilmesi (41,3–42,7) 0,2 sn arayla tam çözünürlükte, kefe/bina temas noktaları 6 kat büyütülerek incelendi. Kapanış (50–54,2) 0,25 sn arayla incelendi.
- Adım süreleri, yazı bandındaki (y 1030–1330) koyu piksel sayısının kare kare değişiminden ölçüldü.
- Tüm video kare kare tarandı. Amaç, tam genişlikte tek piksellik çizgileri bulmaktı (S5).
- `node scripts/uret.mjs kareler enbiya-11 --anlar 15.2,38.1,0.8667` çalıştırıldı. Bu komut `cikti/enbiya-11/kareler/` ve `kareler-ozel.jpg` dosyalarının **üzerine yazdı**. Şu an bu dosyalarda yalnız S5'in üç denetim karesi var.

### Otomatik rapor (`npm run kontrol -- enbiya-11`, 19:53)
- **HATA yok.** Tek UYARI: geçici fon müziği. BİLGİ: 8 sahnenin seslendirmesi yok, tilavet yok. "Okuma süresi" uyarısı yok.
- Teknik: 1080×1920, 54,2 sn, 15,5 MB. Ses −18 LUFS (yalnız müzik var, hedef −18), gerçek tepe −7 dBTP. Tamam.
- freezedetect (n=0,002, d=0,8, 270 px): **0 donma.**

### 1. tur sorunlarının durumu
| # | Durum | Kanıt |
|---|---|---|
| S1 · Dersler damgası | **GİDERİLDİ** | 44,4–50,2 sn arasında "DİK DUR!" yok. Kartlarda çakışma ve kesik kelime yok: "Yıkıntı da konuşur.", "Kent adaletle ayakta durur." tam okunuyor (46,0 / 48,0 / 49,5 sn). Başlık hareketli, donma 0. |
| S2 · Bugünün terazisi ve binalar | **KISMEN – SORUN sürüyor** | Kefeler artık pencere ızgarasının üstüne binmiyor. Terazi 39 sn'de rahat okunuyor, bu tarafı düzeldi. Ama kefe ağızlarının uçları iç binaların dış çizgisine **değiyor, hatta çizginin üstüne biniyor**. 39,0 sn (dengede): sol kefenin sol ucu 2. binanın sağ çizgisinin üstünden ~5–7 px geçiyor. Sağ kefenin sağ ucu 4. binanın sol çizgisini ~2 px aşıyor. 41,9 sn (tam eğik): sol kefe yine çizginin üstünde, sağ kefe çizgiye teğet. Bu durum terazi göründüğü sürece (38,9–44,4 sn) ve küçük ölçekte kapalı tepenin üstünde (43,3–44,4) devam ediyor. 1. turda kefe açıklığına ~40 px pay istenmişti. Şu an pay 0 ya da eksi. Kahraman nesne binalara yapışık görünüyor. **Ayrıca düzeltme bir gerileme getirdi:** dış ağaçlar (212/588) tepenin düzlüğünden çıkıp omuzdaki eğimin üstüne gelmiş. 39,0 sn'de iki gövdenin dibi (y 792) ile toprak yüzeyi (y ~828) arasında **~33 px krem boşluk** var, ağaçlar havada duruyor. 1. tur render'ında aynı yerde boşluk ~2–3 px'ti. Dış binaların dış köşeleri de omuzda 10–12 px havada. Aynı kent kancada da var (`hoyuk-bugun`): 0,0 sn'de küçük ölçekte, 3,0–4,0 sn dalışında belirgin biçimde ağaç gövdesi eğimin üstünde asılı. |
| S3 · Döngü kapanışı | **GİDERİLDİ** | Kapanma 42,7 sn'de başlıyor. Uzaklaşma, yeşil örtü ve şeridin kapanması kesintisiz sürüyor. Kesik şerit 43,37 sn'de tamamen kayboluyor. Kapalı tepe 43,37–44,43 arasında **~1,07 sn** görünüyor (≥ 0,8 istenmişti). 44,0 sn karesi 0,0 sn karesiyle aynı tepe biçiminde. Üstte bu kez bugünün kenti ve terazi var, döngü okunuyor. Tepenin sol üstündeki ot öbeği 0,0 sn karesinde de aynı yerde, kasıtlı. |
| S4 · Adım okuma süreleri | **GİDERİLDİ (sınırda)** | Aşağıdaki tablo. İki 1. adım hedefe ulaştı. Payı veren 2. adımlar kısaldı ama formülü karşılıyor. Seslendirme gelince yeniden ölçülecek. |

#### Adım süreleri (kare hassasiyetinde)
*Görünür*: ilk harfin belirmesinden solmanın bitmesine kadar. *Tam*: kalın satırın tam opak olduğu süre. *Okuma* = kelime/2,4. *Formül* = okuma + 0,6.

| Sn | Adım | Kelime | Görünür | Tam | Okuma | Formül | 1. tur | Durum |
|---|---|---|---|---|---|---|---|---|
| 30,53–34,00 | Yıkıntının üstünde yaşadılar, ama ders almadılar. | 6 | 3,47 | 2,53 (31,40–33,93) | 2,5 | 3,1 | 2,25 / 1,4 | **TAMAM** (hedef ≥ 3,0 / ≥ 2,5) |
| ~34,2–37,70 | 10. âyet soruyor: Hâlâ aklınızı kullanmayacak mısınız? | 7 | ~3,5 | 2,53 (35,17–37,70) | 2,9 | 3,5 | 4,1 / 3,25 | sınırda: görünür süre formülü karşılıyor. Tam süre okumadan 0,37 sn kısa, ama ilk 3 kelime ("10. âyet soruyor:") 34,4'ten itibaren okunuyor. Etkin süre ~3,3 sn > 2,9. Kabul (U10). |
| 38,07–41,40 | Bugün biz de bir katmanın üstündeyiz. | 6 | 3,33 | 2,50 (38,85–41,35) | 2,5 | 3,1 | 2,75 / 1,85 | **TAMAM** (hedefe tam eşit) |
| ~41,55–44,47 | Senin katmanında terazi dik mi? | 5 | ~2,9 | 2,07 (42,40–44,47) | 2,1 | 2,7 | 3,1 / 2,25 | sınırda: görünür süre formülü karşılıyor, tam süre okumadan 0,03 sn kısa. Kabul (U10). |

Diğer adımlar: Kırılıp geçti 4,6 sn. Kapanışta "Kaçanlara ne dendi?" 51,0–54,2 arası tam (3,2 sn), "Devam edecek: 12. âyet" 51,25–54,2 (2,95 sn). Hesap pili 52,0'de tamamlanıyor. Tamam.

### Yeni bulgu
**S5 · tek karelik, tam genişlikte ince koyu çizgi.** Video boyunca **en az 30 karede**, ekranı soldan sağa kesen 1 px kalınlığında koyu bir çizgi tek kare (33 ms) boyunca beliriyor. Çizginin grisi ~85/255, zemininki ~190–220. Böylece ekranda kısa bir "çizik" yanıp sönüyor. Tespit eşiği sıkıydı, gerçek sayı daha fazla olabilir.
- Saniye (y px): **kanca 0,87 (1297) · 1,10 (1303) · 1,70 (1328) · 2,03 (1338) · 2,93 (1348) · 3,13 (1425)** · 13,63 (1479) · 14,30 (1510) · 15,20 (1724) · 15,67 (1825) · 16,23 (1825) · 17,87 (1840) · 18,47 (1706) · 18,83 (1622) · 20,07 (1575) · 20,10 (1572) · 23,60 (1622) · 24,13 (1625) · 24,30 (1626) · 24,97 (1630) · 28,97 (1875) · 30,97 (1333) · 32,80 (1336) · 33,20 (1338) · 36,13 (1374) · 38,10 (1703) · 38,13 (1783) · **döngü tutuşu 43,90 (1307) · 44,20 (1308) · 44,40 (1309)**.
- Çizginin y konumu bir sahne içinde kamerayla birlikte yavaşça kayıyor (kancada 1297 → 1425, 5. sahnede 1622 → 1630). Bu yüzden kamera dönüşümüne bağlı bir katmanın kenarı gibi duruyor. Yalnız höyük çizimi olan sahnelerde görülüyor (kanca dahil). Âyet kartı (4–13 sn), Dersler ve Kapanış'ta yok.
- **Bu yeni bir gerileme değil.** 19:24 render'ında (1. tur) aynı çizgi ~18 sn'ye kadar birebir aynı saniyelerde var, sonrasında da benzer yerlerde. 1. turda gözden kaçmıştı.
- Kaynak şablonda, kodlayıcıda değil. `renderStill` (0,5 ölçek) üç kareden birinde, 38,1 sn'de, çizgiyi aynı yerde üretiyor (y 851×2 ≈ 1702). 15,2 ve 0,87 sn'de üretmiyor. Varsayım: ölçek farkı yüzünden alt piksel kenar ya da yuvarlama değişiyor. Bu doğrulanmadı.
- Etki: ilk 3 saniyede 5 kez (kanca sahnesinde 6 kez) ve döngü tutuşunda 3 kez yanıp sönüyor. Telefonda "ekran çizik / bozuk render" izlenimi verir.

### Gözle denetim (2. tur, değişen ve yeniden bakılan maddeler)
| Madde | Sonuç | Saniye / kanıt |
|---|---|---|
| İlk 1 sn / ilk 3 sn kancası | TAMAM (S2 ve S5 notuyla) | 0,0 / 0,5 / 1,0 / 2,0 / 3,0 / 3,5 sn tam boyda yeniden alındı, 1. tur kareleriyle yan yana kondu. Akış aynı: 0,5 sn'de "Bu tepe, tepe değil." beliriyor, tepe açılıyor; 1,0 sn'de sayaç "1"; 2,0 sn'de "4" ve ikinci vuruş geçişi; 3,0 sn'de "Altında dört kent var." ve dalış başlıyor. Değişen tek şey, tepedeki kentin yeni yerleşimi. Dalışta (3–4 sn) sol ağaç eğimin üstünde asılı (S2). Ayrıca 0,87 / 1,10 / 1,70 / 2,03 / 2,93 sn'de S5 çizgisi var. |
| Her karede tek ana odak, taşma, çakışma, yetim kelime | **SORUN** (S2) | Dersler temiz (S1 giderildi). Sonuç'ta kefeler bina çizgilerine biniyor. Yetim kelime ve taşma yok. |
| Güvenli alan | TAMAM | Yeni yerleşimde yazılar aynı bantta. En geniş satır yine "kullanmayacak mısınız?" (35–37,7 sn). Kapanışta künye, logo ve hesaplar yerinde. |
| Arapça / künye | TAMAM / UYGULANMAZ | Değişiklik yok. 1. tur kaydı geçerli (Arapça ekranda yok, künyeler doğru). |
| Figür / yıldız / kandil | TAMAM | Yeni çizimde (sonuç kenti, terazi, ağaçlar) figür, siluet, yıldız ve kandil yok. |
| Sabit/donmuş kare, sert kesme | TAMAM | freezedetect 0. Kapanma ~0,6 sn sürüyor, hızlı ama kesintisiz (42,7–43,33, kare kare bakıldı). Sert kesme yok. |
| Görüntü bütünlüğü | **SORUN** (S5) | Tek karelik ince çizgiler, yukarıdaki liste. |
| Kapanış: logo, "devam edecek", numara | TAMAM | Resmî logo (geçici rozet değil), 5 simge, @EnbiyAnaliz, "Devam edecek: 12. âyet". Numara yok. |
| Meal = `dogrulama.md` | TAMAM | Meal sahnesi değişmedi (4–13 sn karelerinde aynı metin). |
| İki izleyici: 14 yaş genç | TAMAM | Tempo 1. turdaki gibi, 2–3 sn'de bir olay oluyor. Yeni kapanma hareketi (42,7) son sahneye bir vuruş daha ekliyor. |
| İki izleyici: 70 yaş teyze | TAMAM (sınırda) | 1. adımlar artık rahat okunuyor (2,5 sn tam). "terazi dik mi?" sorusu ~2,1 sn tam kalıyor ve tam o sırada tepe kapanıyor, göz ikiye bölünüyor (U10). |
| Sonda tek soru | UYARI (U3 sürüyor) | Değişiklik yok. |
| Donmuş an ölçümü | TAMAM | 0 donma. |

### Ses (ölçüm, dinlenmedi)
−18 LUFS, gerçek tepe −7 dBTP. Yalnız müzik olduğu için hedef −18, tamam. Tilavet olmadığı için "tilavette müzik susuyor" ölçümü yapılamadı. Seslendirme ve tilavet gelince 1. turdaki ölçüm planı geçerli (−14 LUFS ±1, tepe ≤ −1 dBTP, âyet sahnesinde RMS).

### Sorunlar (2. tur – düzeltilmeden geçmez)
| # | Sahne · sn | Sorun | Düzeltme | Ajan |
|---|---|---|---|---|
| S2 (sürüyor) | 7. Sonuç · 38,9–44,4 (aynı kent: kanca 0–4) | (a) Kefe ağızlarının uçları iç binaların dış çizgisine biniyor: 39,0 sn'de solda ~5–7 px, sağda ~2 px. Eğik konumda (41,9) bir kefe üstte, öbürü teğet. (b) **Gerileme:** dış ağaçlar omuz eğiminin üstünde ~33 px havada, dış bina köşeleri 10–12 px havada. Bu 39 sn'de ve kancadaki dalışta (3–4 sn) görülüyor. | Kısıtlar: (1) kefe ile bina arasında her iki yanda, dengede ve tam eğikken, **en az ~30–40 px (ekran) boşluk** olsun; (2) bütün binalar ve ağaçlar tepe düzlüğünün üstüne otursun, hiçbir gövde ya da köşe havada kalmasın. Düzlükte yer kalmadığı için "her şeyi biraz daha dışa it" yolu muhtemelen işe yaramaz. Önce `hoyuk.tsx`'te düzlüğün x aralığını oku. Sonra gerekirse bir binayı kaldır ya da daralt, terazi ölçeğini biraz küçült (s 0,28 → ~0,24–0,25) ya da ağaçları binaların arkasına/içine al. Kontrol: 39,0 / 41,9 / 44,0 ve 3,5 sn karelerini tam boyda al, gövde dibiyle toprak arasındaki boşluğu ve kefe-bina boşluğunu ölç. | sanat-yonetmeni (`studio/src/bilesenler/cizimler/hoyuk.tsx` › hoyuk-bugun) | sanat-yonetmeni (`studio/src/bilesenler/cizimler/hoyuk.tsx`) |
| S5 (yeni bulgu, 1. turda da vardı) | höyük çizimli sahneler · 0,87–44,40 (≥ 30 kare) | Tek karelik, tam genişlikte, 1 px koyu çizgi. Liste yukarıda. Şablon kaynaklı (`renderStill` 38,1'de üretiyor). | Kamera dönüşümü alan `cizim` katmanının ya da tam genişlikteki bir kapsayıcının alt kenarını bul: `Cizim.tsx` kamera/pencere sarmalayıcısı, `hikaye.tsx` maske/pencere kenarı ya da `Zemin`. Şu yollardan biri denenebilir: kenara 1–2 px taşma payı, `transform` değerlerini tam piksele yuvarlamak, kenar çizgisini/gölgesini kaldırmak. Düzelttikten sonra şu kareleri 1080 px tam boyda `renderStill` ile al ve satır taraması yap: 0,87 / 15,20 / 38,10 / 44,20 sn (kare 26 / 456 / 1143 / 1326). Sonra tüm MP4'ü yeniden tara. Hedef 0 kare. | sanat-yonetmeni |

### Uyarılar
- **U1–U9 (1. tur):** hepsi geçerli. U8 güncellemesi: `kareler.jpg` (19:34) 19:52 render'ından eski. `kareler-ozel.jpg` ve `kareler/` klasörü şu an yalnız S5 denetim karelerini içeriyor. Kullanıcıya göstermeden önce `npm run kareler -- enbiya-11` ile yenilenmeli → sanat-yonetmeni.
- **U10 · adım süreleri sınırda (sessiz taslak):** "10. âyet soruyor: Hâlâ…" tam okunma süresi 2,53 sn (okuma 2,9). "Senin katmanında terazi dik mi?" 2,07 sn (okuma 2,1). Bu ikincisi yoruma davet eden soru. Tam okunduğu sırada (42,7–43,3) tepe kapanıyor ve kamera uzaklaşıyor. Seslendirme gelince adımlar sese göre yeniden dağıtılacak. O zaman bu soru hareketten önce en az ~0,5 sn sakin kalsın, ya da kapanma 0,3–0,5 sn geç başlasın (kapalı tepe süresi 1,07 sn, bu pay var) → sanat-yonetmeni.

### Özet (2. tur)
S1, S3 ve S4 giderildi. S2'nin pencere çakışması düzeldi, ama kefeler hâlâ bina çizgilerine biniyor ve 1. turda istenen boşluk yok. Üstelik ağaçlar ve dış bina köşeleri havada kaldı (gerileme, kancayı da etkiliyor). Ayrıca 1. turda gözden kaçan bir render kusuru bulundu (S5): kancada ve döngü tutuşunda da yanıp sönen tek karelik tam genişlik çizgiler. İkisi de sanat-yönetmeninin alanında ve küçük işler. Düzeltmeden sonra 3. turda bakılacaklar: 38,9–44,4 sn ve 3–4 sn kefe/ağaç/bina oturması, tüm videonun çizgi taraması, U10 süreleri.

2. tur sonucu: KALDI

## 3. tur

Tarih: 2026-12-14 · Dosya: `cikti/enbiya-11/enbiya-11-9x16.mp4` (render 20:15, **54,2 sn**, sessiz taslak + geçici müzik). Sesi **dinleyemiyorum**, yalnız ölçüyorum.
Kapsam: yalnız S2, S5 ve yeni bir gerileme olup olmadığı. U1–U10 olduğu gibi geçerli.

### Otomatik
- `npm run kontrol -- enbiya-11` (20:15): HATA yok. Tek UYARI geçici fon müziği.
- freezedetect (n=0,002, d=0,8, 270 px): **0 donma.**
- `denetim-kareleri.jpg` yeni render'dan yeniden üretildi.

### S2 · Bugünün kenti: **GİDERİLDİ**
Yeni yerleşim: ağaç, bina, terazi, bina, ağaç. Kareler tam boy alındı (39,0 / 41,9 / 44,0 / 0,0 / 3,0 / 3,5 sn) ve piksel olarak ölçüldü.

- **Kefe–bina boşluğu:**
  - 39,0 sn (terazi dengede): solda 38 px, sağda 38 px.
  - 41,9 sn: solda 43 px, sağda 42 px.
  - 38,8–44,4 arası 0,28 sn arayla bakıldı. En çok eğildiği an (~42,1 sn) dahil hiçbir karede kefe bina çizgisine yaklaşmıyor. 1. turda istenen ~30–40 px tutuyor.
- **Gövde dibi ile toprak arası:**
  - 39,0 ve 41,9 sn: iki ağacın gövdesi doğrudan toprağa oturuyor (gövde dibinin hemen altında toprak rengi var, krem boşluk 0 px).
  - Kancada 0,0 / 3,0 / 3,5 sn: gövdelerin hemen altında tepe çizgisi ya da toprak var. 3,5 sn'deki dalışta sol ağaç düzlüğün üstünde.
  - 2. turdaki ~33 px boşluk giderildi.
- **Bina tabanları:** 39,0 sn'de dört köşenin hepsinde koyu çizginin bitişi ile toprak arası 2–3 px. Bu kenar yumuşatma payı, binalar havada değil.
- **Kapalı tepe dikişi:** 44,0 sn'de, ortada tam boyda bakıldı. Dikiş çizgisi yok, yeşil yüzey kesintisiz.
- Terazi ölçeği 0,24'e indi ama kahraman nesne hâlâ açıkça okunuyor. Yalnız iki bina kaldığı için sahne daha sade, odak terazide.

### S5 · Tek karelik ince çizgiler: **GİDERİLDİ**
- **Tarama 1:** 1626 karenin tamamı tam çözünürlükte satır satır tarandı. Ölçüt: 1 px satır, komşularından ≥ 40 seviye koyu, genişliğin ≥ %70'i. Sonuç: **0 kare**.
- **Tarama 2:** daha gevşek ölçütle (komşudan ≥ 15 seviye koyu, genişliğin ≥ %50'si) tekrarlandı. Sonuç yine **0 kare**.
- 2. turda çizgi görülen saniyelerin kareleri tam boyda tek tek açıldı: 0,87 / 2,03 / 15,2 / 38,1 / 43,9 / 44,2. Çizgi yok. Toprağın ekran dışına uzatılması görüntüde fark yaratmıyor: höyüğün altı ve çizim penceresinin kenarı 2. turdaki gibi.

### Gerileme kontrolü
- Genel tablo (1 sn arayla) 2. turla yan yana kondu. Sahne sırası, yazılar, kanca akışı, âyet kartı, Dersler ve Kapanış aynı.
- Kanca: 0,5 sn'de kalın yazı ve açılan tepe, 2 sn'de "4" ve ikinci vuruş, 3 sn'de "Altında dört kent var." ve dalış. Değişmemiş.
- Toplam süre 54,2 sn. Donma 0.
- Yeni bir çakışma, taşma, figür, yıldız ya da kandil yok.
- **Gerileme yok.**

### Ses (ölçüm, dinlenmedi)
Değişiklik yok. −18 LUFS, yalnız müzik var, hedef −18. Tilavet ve seslendirme gelince 1. turdaki ölçüm planı geçerli.

### Kalan açık konular (geçişi engellemez)
- **Kullanıcı onayı / ses aşaması:**
  - Seslendirme ve tilavet yok. Gelince: −14 LUFS ±1, tepe ≤ −1 dBTP, âyet sahnesinde müziğin sustuğu RMS ile ölçülecek, süre ≤ 60 sn kalmalı (U6), adım süreleri yeniden ölçülecek (U10).
  - Geçici müzik değiştirilmeli (U9).
  - Kanca sesleri eklenmeli (U7).
- **Senaryo / kaynak:** U3 (sonda iki soru), U4 (21/10 alıntısının künyesi), U5 ("Hâlâ" yazımı).
- **Cila:** U1 (geçişlerde boş krem kare), U2 (dalışta pencere kenarı).
- **Önizleme dosyaları (U8):** `kareler.jpg`, `kareler-ozel.jpg` ve `kareler/` güncel değil. Kullanıcıya gösterilmeden önce `npm run kareler -- enbiya-11` ile yenilenmeli.
- Bu karar **sessiz taslak görüntüsü** için. Ses eklenince yeni render için ses ve süre denetimi ayrıca yapılacak.

KARAR: GEÇTİ
