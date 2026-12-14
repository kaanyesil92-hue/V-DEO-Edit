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

KARAR: KALDI
