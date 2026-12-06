# Kalite denetimi – enbiya-110-alim (v4 "Yağmurun hikâyesi – SOBE!") · 3.–4. tur

Tarih: 2026-12-06 · Dosya: `cikti/enbiya-110-alim/enbiya-110-alim-9x16.mp4` (render 16:43, **57,8 sn**, sessiz taslak + geçici müzik)
Kapsam: 2. turdaki S1b, U3, U4, U5 ve tüm çizim adımlarının okuma süreleri. Seslendirme ve tilavetin olmaması bilinen eksik; KALDI sebebi sayılmadı.

Yöntem:
- Bütün çizim sahnelerinin yazı alanı 0,25 sn arayla `-ss` ile isabetli olarak incelendi.
- 14–31 sn arası 0,5 sn arayla tam kare alındı, güvenli alan kutusu üzerine çizildi.
- 18,0–20,0 sn arası 0,1 sn arayla, yağmur panoları (9,5–13,9 sn) 0,25 sn arayla incelendi.
- 0–13 ve 32–57,75 sn arası 1 sn arayla genel bakış yapıldı.
- Yazı genişliği piksel olarak ölçüldü.

## Otomatik rapor (`npm run kontrol`, yeni render üzerinde yeniden çalıştırıldı)
- **HATA yok.**
- UYARI 2, ikisi de bilinen: geçici müzik; âyet 6. sahnede (kasıtlı kavram videosu akışı).
- Sahne başına okuma süresi uyarısı yok. Ses −18 LUFS / −7 dBTP (yalnız müzik).

## Önceki bulgular

| # | 2. tur | 3. tur sonucu | Kanıt |
|---|---|---|---|
| S1b Âlim sahnesi | "aynı kökten" ~1,0 sn, "Olaylar tesadüf değil…" ~1,5 sn tam okunur | **DÜZELDİ** | 2 adım. "Âlim, âlem, alâmet: hepsi aynı kökten." 24,7–27,8 sn görünür (~3,1 sn), kalın satır ~2,2 sn tam. "Anlatılandan… âlimiz." ~3,25 sn görünür, ~2,75 sn tam. Kök madalyonu 26,0 sn'de adımın içinde beliriyor, yazıyla çakışmıyor. |
| U3 sabit pay | kısa adımlar 1,4–1,9 sn | **KISMEN** (engelleyici değil) | Dedektif 1. adımı ~2,0 sn tam / ~2,9 sn görünür (önce ~1,9 / 2,5). el-Alîm 1. adım ve Sonuç 1. adım ~1,5 sn tam okunur, değişmedi: iki adımlı sahnelerde +2 kelimelik pay neredeyse etkisiz kalıyor. |
| U4 gri üst satır | x 82–927, kenara 2–3 px | **DÜZELDİ** | Üst satır "Çömez ıslaklığı görür," oldu. Yazı bloğu x 98–832, y 1020–1279 aralığında (19,5 / 20,2 sn), kenarlara rahat boşluk var. Ana satır iki satıra bölünmüş, okunuyor. |
| U5 usta/çömez geçişi | ~0,3 sn üst üste binme | **DÜZELDİ** | Çömez 18,5 sn'de solmaya başlıyor, ~19,1 sn'de tamamen yok. Usta, SONRA hapının yanından ~19,0–19,1 sn'de (~0,2 sn) geçiyor. Kısa bir geçiş, kabul. |

## Tüm çizim adımlarının okuma süreleri (57,8 sn render)
- *Görünür*: üst satırın belirdiği andan solmaya kadar geçen süre.
- *Tam*: kalın satırın tam göründüğü süre.
- *Okuma*: kelime/2,4 sn (kontrol.ts temposu, overhead yok).
- *Formül*: kelime/2,4 + 0,6 (kontrol.ts sahne formülü, adıma uygulanmış hâli; çok katı).

| Sn | Adım | Kelime | Görünür | Tam | Okuma | Formül | Durum |
|---|---|---|---|---|---|---|---|
| 0,2–2,0 | Önüm, arkam, sağım, solum… | 4 | ~1,8 | ~1,5 | 1,7 | 2,3 | tamam (kanca ritmi) |
| 2,3–4,6 | SOBE! Onu ne ele verdi? | 5 | ~2,3 | ~1,85 | 2,1 | 2,7 | tamam |
| 5,1–6,9 | Olaylar da saklambaç oynar: | 4 | ~1,8 | ~1,4 | 1,7 | 2,3 | tamam (sınırda) |
| 7,1–9,2 | Kara bulut, yağmurun ayakkabı ucudur. | 5 | ~2,1 | ~1,5 | 2,1 | 2,7 | sınırda |
| 9,6–13,6 | Önce bulutlar toplanır, yağmur yağar, toprak kokusu gelir. | 8 | ~4,0 | ~3,2 | 3,3 | 3,9 | tamam |
| 14,1–17,0 | Şimdi dedektif olalım: yer ıslak, pencere açık. | 7 | ~2,9 | ~2,0 | 2,9 | 3,5 | tamam (sınırda) |
| 17,1–20,5 | Çömez ıslaklığı görür, usta çözer: yağmur içeri dolmuş. SOBE! | 9 | ~3,4 | ~2,5 | 3,75 | 4,35 | **0,35 sn kısa** |
| 20,85–24,0 | Bulutlar yine geliyor: pencereyi kapat! SOBE! | 6 | ~3,2 | ~2,6 | 2,5 | 3,1 | tamam |
| 24,7–27,8 | Âlim, âlem, alâmet: hepsi aynı kökten. | 6 | ~3,1 | ~2,2 | 2,5 | 3,1 | **tamam** (2. turda SORUN) |
| 27,95–31,2 | Anlatılandan anlatılmayanı anladığımız ölçüde âlimiz. | 5 | ~3,25 | ~2,75 | 2,1 | 2,7 | tamam |
| 31,7–33,9 | Biz hikâyenin birkaç karesini görürüz. | 5 | ~2,2 | ~1,5 | 2,1 | 2,7 | sınırda |
| 34,2–37,0 | Allah ise el-Alîm: hepsini hakkıyla bilir. | 7 | ~2,8 | ~2,3 | 2,9 | 3,5 | sınırda |
| 44,5–46,4 | Bize meçhul olan, O'na malûm. | 5 | ~1,9 | ~1,5 | 2,1 | 2,7 | **0,2 sn kısa** |
| 46,75–49,0 | Bugün sen hangi hikâyeyi çözdün? | 5 | ~2,25 | ~2,0 | 2,1 | 2,7 | tamam |

Değerlendirme:
- Görünür süre adıma uygulanan katı formülle karşılaştırılınca **14 adımın 10'u hâlâ altında** (yalnız "Önce bulutlar…", "Bulutlar yine geliyor…" ve Âlim'in iki adımı yetiyor).
- 1. ve 2. turdaki engelleyici adımlar (0,5–1,0 sn tam okunur) kalmadı. En kısa tam okunur süre ~1,4–1,5 sn (4–5 kelime) ve bu adımların görünür süresi ≥ 1,8 sn.
- Tüm adımlar kelime/2,4 temposunu en fazla 0,35 sn farkla karşılıyor.
- Adıma uygulanan katı formülün (+0,6) altında kalan adımlar U3 olarak izleniyor. Seslendirme gelince adımlar sese göre yeniden dağılacağı için ses render'ında tekrar ölçülmeli.

## Yeni SORUN – yağmur panolarının süresi (S6)
0,25 sn arayla ölçüldü (9,5–13,9 sn):

| Pano | Ekranda oturmuş | Not |
|---|---|---|
| ÖNCE | ~10,0–11,1 sn (~1,1 sn) | 9,5–10,0 sn arası manzaradan çerçeveye yakınlaşma |
| AN (yağmur) | ~11,5–12,5 sn (~1,0 sn) | |
| SONRA (toprak) | **~13,0–13,75 sn (~0,75 sn)** | Buhar ancak ~13,5 sn'de soluk olarak başlıyor, ~13,85 sn'de sahne soluyor. **Buhar yalnız ~0,3 sn görünüyor.** |

- Yazı "*toprak kokusu* gelir" diye vurguluyor, ama karşılığı olan görüntü (SONRA panosunda yükselen buhar) neredeyse hiç görünmüyor. Hikâyenin sonucu ekranda kayboluyor.
- 2. turda buhar 13,0 sn'den itibaren görünüyordu. Sabit pay adımı ~0,3 sn geç başlattığı için pano döngüsü sahne sonuna sıkıştı. Bu bir gerilemedir.

Düzeltme (sanat-yonetmeni):
- Pano aralığı ~1,5 sn'den ~1,1 sn'ye inmeli, ya da döngü adım başlangıcına değil sahne sonuna göre zamanlanmalı.
- SONRA panosu buharla birlikte ≥ 1,2 sn oturmuş kalmalı.
- Buhar SONRA panosu gelir gelmez başlamalı.
- Sahne süresi artmamalı.

### 4. tur – S6 yeniden denetimi (render 16:56, 57,8 sn; 9,5–14,25 sn arası 0,25 sn arayla) → **DÜZELDİ**

| Pano | Ekranda oturmuş | Not |
|---|---|---|
| ÖNCE | ~9,75–10,75 sn | Bulutlar toplanıyor (yakınlaşma sırasında da görünüyor) |
| AN | ~11,0–11,9 sn | Yağış ve birikintiler görünüyor |
| SONRA | **~12,25–13,6 sn (~1,35 sn)** | Buhar pano gelir gelmez başlıyor, sahne solana kadar görünüyor. Hedef ≥ 1,2 sn karşılanıyor. |

- Yazı "Önce bulutlar toplanır, / yağmur yağar, toprak kokusu gelir." ~10,25–13,6 sn arasında tam okunur (~3,35 sn).
- Yazı ile pano arasında çakışma yok. Sert kesme yok: 13,75 sn'de solma, 14,0 sn'de dedektif sahnesi geliyor.

## Genel bakış (0–13, 32–57,75 sn)
- Kanca: ayakkabı ucu 3–4 sn'de damganın altında görünüyor.
- "yorumlara yaz" hapı 47 sn'de yazının üstünde, değmiyor.
- Âyet kartı ve künye ~44 sn'de, dersler 50–53 sn, son kare 57,75 sn (logo + @EnbiyAnaliz). Sorun yok.
- `seslendirme.metin` Dedektif ve Âlim sahnelerinde yeni ekran yazısıyla birebir.

## Yeni çakışma taraması (14–31 sn ve değişen adımlar)

| Madde | Sonuç | Not |
|---|---|---|
| Yazılar güvenli alanda | TAMAM | Dedektif ve Âlim sahnelerinde tüm yazılar kutunun içinde. |
| Çizim yazının üstüne taşıyor mu | TAMAM | Dedektif 2. adımın iki satırlık ana yazısı (y 1020–1279) çizimle çakışmıyor. |
| Tek ana nesne | TAMAM | Çömez erken soluyor. 20,0–21,0 sn'de tek büyüteç var, 21,5 sn'den sonra hapler kalkıyor. Âlim sahnesinde madalyon + halka dizisi tek kompozisyon. |
| SOBE! damgaları | TAMAM | 20,5 sn: sol üst duvarda, boşta. 22,5–24 sn: şeridin ucunda, metne ve nesneye değmiyor. |
| Figür / yıldız / kandil / "iz"–"işaret" | TAMAM | Yeni yazılarda ve çizimlerde de yok. |
| Geçişler | TAMAM | 24,2 sn sınırında yumuşak krem solma var (diğer sınırlarla aynı), sert kesme yok. |

## Kalan uyarılar (engelleyici değil)

| # | Saniye | Not | Öneri | Ajan |
|---|---|---|---|---|
| U3 | 17,1–20,5 · 44,5–46,4 (ayrıca 7,1–9,2, 31,7–33,9 sınırda) | Okuma temposuna 0,2–0,35 sn eksik. Adıma uygulanan katı formülün 0,6–1,2 sn altında. | Ses render'ında adım başına yeniden ölçülmeli. İki adımlı sahnelerde (el-Alîm, Sonuç) ilk adım, sabit paydan pek yararlanmıyor. Gerekirse son adıma giden fazla pay (%14) ilk adıma kaydırılmalı. | sanat-yonetmeni |
| U2 | 37,0–44,0 | Tilavet yok, müzik âyette kısılmıyor. | Tilavet eklendikten sonra tilavet ortasında RMS ölçülmeli. Hedef: müzik tamamen sessiz. | ses-yonetmeni |

## Ses (yalnız ölçüm, dinlenmedi)
−18 LUFS, gerçek tepe −7 dBTP. Yalnız müzik olduğu için uygun. Seslendirme, tilavet ve gerçek müzik eklendikten sonra −14 LUFS, ≤ −1 dBTP ve tilavette müziğin sustuğu yeniden ölçülmeli. Sesi dinleyemiyorum, yalnız ölçüyorum.

S6 4. turda düzeldi; engelleyici sorun kalmadı. Bu karar görüntü içindir (sessiz taslak). Ses eklenip yeniden render alındığında `npm run kontrol` ve bu denetim tekrarlanmalı (U2: tilavette müzik susuyor mu; U3: adım başına okuma süresi).

KARAR: GEÇTİ
