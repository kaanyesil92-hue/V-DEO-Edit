# Kısa video rehberi – izlenme, tutma ve platformlar

Bu rehber içerik-stratejisti, senarist ve yayın-editörü ajanlarının ortak bilgi tabanıdır.
EnbiyAnaliz'in tonu her zaman önce gelir: **sakin, sade, yumuşak, davet edici, her yaşa uygun.**
Merak uyandırmak ≠ tıklama tuzağı. Abartı, korkutma, "kimse bilmiyor!" gibi iddialar yok.

## 1. İlk 3 saniye (kanca)

Kaydıran parmak ilk karede karar verir. Kanca hem **ekranda yazıyla** hem **seste** olmalı
(sessiz izleyen çoğunluk için yazı şart).

Kanca kalıpları (EnbiyAnaliz tonuna uygun olanlar):

| Kalıp | Örnek |
|---|---|
| Soru – merak boşluğu | "Tek bir sûrede kaç peygamber anılır?" |
| Şaşırtan gerçek | "Tek bir sûrede, on altı peygamber!" |
| Mantık zinciri başlangıcı | "Her şeyin bir başı ve sonu varsa… arada ne var?" |
| Gündelik bağ | "Saatine en son ne zaman baktın?" |
| Eksik bırakılan cümle | "Bu âyet bir uyarıyla başlıyor…" |
| Seri köprüsü | "Önceki âyette hesap yaklaşmıştı. Peki insanlar ne yapıyor?" |

Kanca kuralları:
- İlk satır ≤ 8 kelime, büyük yazı, ilk kelime 0,15 sn'de ekranda.
- Görsel ile kanca birbirini desteklemeli (kum saati + "zaman").
- Kanca, videonun gerçekten cevapladığı bir soru sormalı (söz verip tutmamak güven kaybettirir).
- Her video için **en az 5 kanca** yazılır, puanlanır (merak, açıklık, ton uyumu, görselleşebilirlik 1–5), en iyi 2'si kullanıcıya sunulur.

## 2. Tutma (retention) yapısı

```
0–3 sn   KANCA     merak boşluğu aç
3–10 sn  BAĞLAM    "neden önemli?" – tek cümle, tek nesne
10–40 sn GELİŞME   zincir / âyet / açıklama – her 5–7 sn'de yeni bir görsel olay (yeniden kanca)
40–55 sn DORUK     âyetin ya da zincirin en güçlü cümlesi, en büyük yazı
55–60 sn KAPANIŞ   tek cümlelik bağlama + "devam edecek…" + logo
```

- **Her 5–7 saniyede bir değişim:** yeni nesne, yeni cümle, vurgu çizgisi, sayaç… Sabit kare yok.
- **Ekranda tek ana nesne.** Kalabalık sahne dikkati dağıtır.
- **Açık döngü:** başta sorulan soru sonda cevaplanır; kapanış cümlesi kancaya göz kırpar ki video tekrar izlensin.
- **Tempo:** sakin (~80 BPM). Satır okunacak kadar ekranda kalır; ekranda ≤ 2,8 kelime/sn seslendirme.
- **Seri:** her bölüm tek âyet; bir sonraki bölüm, öncekinin iki cümlelik özetiyle açılır (tek başına da anlaşılsın).

## 3. Ekran yazısı

- Kısa cümle, büyük harf boyu (başlık ≥ 84 px, gövde ≥ 48 px – 1080 genişlikte).
- Vurgulanacak 1–2 kelime `*yıldız*` ile altın.
- Güvenli alan: üstte 220 px, altta 400 px, sağda 150 px boş (platform arayüzü kapatır).
- Kitabi terim yerine sade karşılık: tevhid → Allah'ın birliği, nübüvvet → peygamberlik, haşir → diriliş.
- Yazım: Sûre, Âyet, Enbiyâ, Hazreti (ekranda "Hz." olabilir, seste "Hazreti").

## 4. Ses

- Seslendirme ElevenLabs (yapay zekâ sesi; kullanıcı kendi sesini kullanmıyor).
- Arapça tilavette müzik **tamamen** susar; konuşmada kısılır (otomatik).
- Son karışım −14 LUFS, gerçek tepe ≤ −1 dBTP (otomatik). Seslendirme yoksa −18 LUFS.
- Fon müziği davulsuz, sakin, kısık.

## 5. Platformlar

| | Instagram Reels | TikTok | YouTube Shorts | Facebook Reels | X |
|---|---|---|---|---|---|
| Format | 9:16 1080×1920 | 9:16 1080×1920 | 9:16 1080×1920 | 9:16 | 9:16 veya 1:1 |
| Hedef süre | 30–60 sn | 30–60 sn | ≤ 60 sn | 30–60 sn | ≤ 60 sn |
| Başlık/açıklama | İlk satır kanca + anahtar kelimeler | Aranan kelimeler açıklamada (TikTok arama motoru gibi çalışır) | Başlık ≤ 60 karakter, anahtar kelime başta | İlk satır kanca | Tek güçlü cümle |
| Hashtag | 3–5 hedefli | 3–5 | 2–3 (#Shorts isteğe bağlı) | 2–3 | 1–2 |
| Kapak | 9:16, ortadaki 1:1 alanda okunur başlık | Kapak metni ekranın ortasında | Kapak seçimi sınırlı – ilk kareler güçlü olmalı | 9:16 | – |

Genel:
- Açıklamada âyet künyesi ve meal kaynağı: "Meal: Diyanet İşleri Başkanlığı".
- Yorum davet eden yumuşak soru ("Sizce arada ne var?") – tartışma kışkırtmayan.
- Seri etiketi sabit: ör. `#EnbiyAnaliz #EnbiyâSûresi`.
- Aynı videoyu tüm platformlara yüklerken filigran/logo başka platformdan kalmamalı (render temiz çıkar).

## 6. Kapak (thumbnail)

`npm run kapak -- <proje> --sn 1.6` ile kancanın en okunur karesi PNG olarak alınır.
Kapakta: en fazla 5 kelime, büyük yazı, tek nesne. Instagram profil ızgarasında ortadaki 3:4 alan görünür;
yazı ortada kalmalı.
