# Kalite denetimi – enbiya-110-alim (v4 "Yağmurun hikâyesi – SOBE!") · 2. tur

Tarih: 2026-12-06 · Dosya: `cikti/enbiya-110-alim/enbiya-110-alim-9x16.mp4` (yeniden render 16:28, 58,4 sn, sessiz taslak + geçici müzik)
Kapsam: 1. turdaki S1–S5 ve U1'in düzeltmeleri ile yeni çakışma taraması. Seslendirme ve tilavetin olmaması bilinen eksik; KALDI sebebi sayılmadı.

Yöntem:
- Tüm videodan 1 sn arayla `-ss` ile isabetli kare alındı.
- Kanca 0,1 sn arayla, yazı alanı 0,25 sn arayla (4,6–37,6 ve 44,6–49,6 sn), usta geçişi 0,1 sn arayla (18,3–20,3 sn) incelendi.
- Kritik kareler tam boy alındı, güvenli alan kutusu (x 80–930, y 220–1520) üzerine çizildi.
- Gri üst satırın genişliği piksel olarak ölçüldü.

## Otomatik rapor (`npm run kontrol`, 16:33 – yeni render üzerinde yeniden çalıştırıldı)
- **HATA yok.**
- UYARI 2: geçici müzik (bilinen); âyet 6. sahnede (kasıtlı kavram videosu akışı).
- BİLGİ: seslendirme ve tilavet yok. Ses −18 LUFS (yalnız müzik hedefi −18), gerçek tepe −7 dBTP. 1080×1920, 58,4 sn, 20,8 MB.
- `seslendirme.metin` 2. ve 3. sahnede yeni ekran yazısıyla uyumlu ("…toprak kokusu gelir.", "Çömez ıslaklığı görür, usta geçmişi: …").

## Önceki bulgular

| # | 1. tur | 2. tur sonucu | Kanıt |
|---|---|---|---|
| S1 okuma süresi | 0,5–0,7 sn okunur adımlar (yağmur, çömez); ayrıca 27–29 ve 32–34 sn kısa | **KISMEN** | Yağmur ve dedektif sahneleri düzeldi (tablo aşağıda). **Âlim sahnesine (24,2–31,8 sn) dokunulmamış.** "aynı kökten" satırı şimdi daha da kısa: ~1,0 sn tam okunur (1. turda ~1,2 sn). |
| S2 dedektif kalabalığı | iki büyüteç + 3 hap + yol + şerit + damga | **DÜZELDİ** | 20–21 sn: çömez çekilmiş, tek büyüteç var. 22,5 sn: hapler kalkmış. |
| S3 ayakkabı kapanıyor | opak cam ayakkabının üstündeydi | **DÜZELDİ** | 1,8–4,6 sn: ayakkabı ucu büyütecin solunda görünüyor. SOBE! damgası gövdenin sağ üstünde (~2,2 sn'de iniyor) ve ayakkabıyı örtmüyor. |
| S4 hap–yazı çakışması | SONRA hapı ~10 px; "yorumlara yaz" hapı yazıya değiyor | **DÜZELDİ** | 21,0 sn: SONRA hapı yazıdan uzakta. 47,2–48,2 sn: "yorumlara yaz" hapı ile yazı arasında ~70 px boşluk var, girişte de değmiyor. |
| S5 sağ kenar kırpma | ~7,3–7,8 sn sert dikey çizgi | **DÜZELDİ** | 7,3 / 7,6 / 7,9 sn: bulut ve hale çerçevenin içinde, sert kenar yok. |
| U1 yazı–pano uyumu | "sonra/ardından" ile AN/SONRA çelişiyordu | **DÜZELDİ** | 10–13,6 sn: "Önce bulutlar toplanır, / yağmur yağar, toprak kokusu gelir." Pano ÖNCE→AN→SONRA sırasıyla geziyor. |

### Adım başına okuma süresi (1. turla aynı sütunlar)
- *Gerekli*: kontrol.ts formülü (kelime/2,4 + 0,6).
- *Tam okunur*: kalın satırın tam göründüğü süre.
- *Görünür*: üst satırın belirdiği andan solmaya kadar geçen süre.

| Sn | Adım | Kelime | Gerekli | Tam okunur | Görünür | 1. tur tam | Durum |
|---|---|---|---|---|---|---|---|
| 7,0–9,0 | Kara bulut, yağmurun ayakkabı ucudur. | 5 | 2,7 | ~1,4 | ~2,0 | – | sınırda |
| 9,3–13,6 | Önce bulutlar toplanır, yağmur yağar, toprak kokusu gelir. | 8 | 3,9 | ~3,6 | ~4,2 | 0,5 / 0,5 | **düzeldi** |
| 14,3–16,7 | Şimdi dedektif olalım: yer ıslak, pencere açık. | 7 | 3,5 | ~1,9 | ~2,5 | – | kısa (U3) |
| 17,0–20,5 | Çömez ıslaklığı görür, usta geçmişi: yağmur içeri dolmuş. SOBE! | 9 | 4,4 | ~2,5 | ~3,5 | 0,7 | **düzeldi** (sınırda) |
| 20,8–24,2 | Bulutlar yine geliyor: pencereyi kapat! SOBE! | 6 | 3,1 | ~2,8 | ~3,4 | – | tamam |
| 24,9–26,9 | Olaylar tesadüf değil, bir hikâyenin halkaları. | 6 | 3,1 | **~1,5** | ~2,0 | ~1,5 | **değişmedi – SORUN** |
| 27,2–28,9 | Âlim, âlem, alâmet: aynı kökten. | 5 | 2,7 | **~1,0** | ~1,7 | ~1,2 | **kötüleşti – SORUN** |
| 29,2–31,8 | Anlatılandan anlatılmayanı anladığımız ölçüde âlimiz. | 5 | 2,7 | ~1,9 | ~2,6 | – | sınırda |
| 32,0–34,3 | Biz hikâyenin birkaç karesini görürüz. | 5 | 2,7 | ~1,4 | ~2,3 | ~1,3 | değişmedi (U3) |
| 34,7–37,6 | Allah ise el-Alîm: hepsini hakkıyla bilir. | 7 | 3,5 | ~2,6 | ~2,9 | – | sınırda |
| 44,9–46,9 | Bize meçhul olan, O'na malûm. | 5 | 2,7 | ~1,6 | ~2,0 | ~1,4 | değişmedi (U3) |
| 47,2–49,6 | Bugün sen hangi hikâyeyi çözdün? | 5 | 2,7 | ~2,0 | ~2,4 | – | sınırda |

Âlim sahnesi videonun ana kavram anı (kök bağlantısı). Arka arkaya iki adımı "tam okunur" sürenin yarısına bile ulaşmıyor; "aynı kökten" kalın satırı yalnız ~1 sn duruyor. Seslendirme bunu kurtarmaz: `Cizim.tsx` ağırlığıyla 16 kelimelik, 7,6 sn'lik sahnede 5 kelimelik bir adım ses varken de ~2,2 sn alır. **Süre eklemek çözüm değil:** video 58,4 sn ve tilavet daha eklenecek.

## Yeni tarama

| Madde | Sonuç | Saniye / not |
|---|---|---|
| Kanca (ilk 3 sn) | TAMAM | 0,2 sn'de "Önüm," görünüyor, 0,5 sn'de satır tam. SOBE! ~2,2 sn'de iniyor, "Onu ne ele verdi?" ~2,7 sn'de tam. Merak açık kalıyor. |
| Yazılar güvenli alanda | TAMAM (U4) | Bütün yazılar 270–1470 px arasında. Gri üst satır "Çömez ıslaklığı görür, usta geçmişi:" x **82–927** arasında (18,2 / 19,5 / 20,3 sn ölçüldü): kutunun içinde ama kenarlara 2–3 px kalıyor. |
| Çizim yazının üstüne taşıyor mu | TAMAM | Taşma yok. |
| Tek ana nesne | TAMAM (U5) | Sahnelerin oturmuş hâlinde tek odak var. |
| İnsan figürü / siluet, yıldız / kandil, "iz" / "işaret" | TAMAM | Yeni yazılarda ve çizimlerde de yok. |
| SOBE! damgaları | TAMAM | 2,2–4,6 sn: gövdenin sağ üstünde, ayakkabıyı örtmüyor. 20,1–24,2 sn: yalnız şeridin ucunu örtüyor. 51–54 sn: kartların sağında, metne değmiyor. |
| Geçişler | TAMAM | Sert kesme yok, sahne aralarında yumuşak krem solma var. |
| Kapanış / meal / künye | TAMAM | Değişiklik yok. |

## Düzeltilecek (KALDI sebebi)

| # | Saniye | Sorun | Düzeltme | Ajan |
|---|---|---|---|---|
| S1b | 24,9–28,9 (Âlim sahnesi) | "Olaylar tesadüf değil, bir hikâyenin halkaları." ~1,5 sn, "Âlim, âlem, alâmet: aynı kökten." ~1,0 sn tam okunur. | Âlim sahnesinin ekran adımları 3'ten 2'ye inmeli, toplam süre artmamalı. Öneri: 1. adım ekrandan kalksın (bu fikir dersteki "Tesadüf deme" ile de veriliyor). Kalan iki adım ("Âlim, âlem, alâmet: / aynı kökten." ve "Anlatılandan anlatılmayanı / anladığımız ölçüde âlimiz.") ~3 sn'şer alır. Seslendirme metni de buna göre güncellenmeli. | senarist (adım / kelime) + sanat-yonetmeni (video.json, halkalar çiziminin adım durumları) |

## Kalan uyarılar (engelleyici değil)

| # | Saniye | Not | Öneri | Ajan |
|---|---|---|---|---|
| U3 | 14,3–16,7 · 32,0–34,3 · 44,9–46,9 | Bu adımlar tam okunur süre olarak 1,4–1,9 sn'de kalıyor (gerekli 2,7–3,5). | `Cizim.tsx` dağıtımında her adıma sabit bir pay verilmeli (ör. ağırlık = kelime + 2). Böylece son adıma giden fazla pay kısa adımlara geçer. Ses render'ında yeniden ölçülmeli. | sanat-yonetmeni |
| U4 | 17,0–20,5 | Gri üst satır güvenli alanın kenarına 2–3 px kalıyor. 6 kelimelik gri satır ilk bakışta da ağır okunuyor. | Satır kısaltılmalı ("Çömez ıslaklığı, usta geçmişi görür:") ya da iki satıra bölünmeli. | senarist / sanat-yonetmeni |
| U5 | 18,8–19,1 | Usta birikintiden pencereye geçerken büyüteci SONRA hapının ve solmakta olan çömez camının üstünden geçiyor. 0,1 sn arayla ölçüldü: ~0,3 sn'lik kısa bir geçiş, 19,2 sn'de ayrılıyor. | İsteğe bağlı: çömez ~0,2 sn daha erken solmalı. | sanat-yonetmeni |
| U2 | 37,6–44,6 | Tilavet yok, müzik âyette kısılmıyor (1. tur ölçümü: −20 dB RMS). | Tilavet eklendikten sonra tilavet ortasında RMS ölçülmeli. Hedef: müzik tamamen sessiz. | ses-yonetmeni |

## Ses (yalnız ölçüm, dinlenmedi)
kontrol (16:33): −18 LUFS, gerçek tepe −7 dBTP. Yalnız müzik olduğu için uygun. Seslendirme ve tilavet geldiğinde −14 LUFS, ≤ −1 dBTP ve tilavet ortasında müzik ölçümü yeniden yapılmalı. Sesi dinleyemiyorum, yalnız ölçüyorum.

KARAR: KALDI
