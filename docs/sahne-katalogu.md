# Sahne kataloğu – `video.json` başvuru kılavuzu

Her video, `projeler/<proje>/video.json` dosyasındaki bir **tarif**tir. Şablon
(`studio/src/Video.tsx`) bu tarifi okur, sahneleri sırayla çizer, aralarına yumuşak
geçiş koyar, sesleri yerleştirir ve müziği otomatik kısar. Şemanın kesin hâli:
`studio/src/sema.ts`.

## Üst düzey alanlar

| Alan | Tür | Açıklama |
|---|---|---|
| `baslik` | metin | Projenin adı (yalnız iç kullanım). |
| `format` | `"9:16"` \| `"4:5"` \| `"1:1"` | Varsayılan `9:16` (Reels/TikTok/Shorts). |
| `muzik` | `{dosya, seviye}` | `assets/` altındaki fon müziği. Seslendirmede kısılır, tilavette susar. |
| `altyazi` | bool | Seslendirmeyi alt şerit altyazı olarak gösterir. Ekranda zaten yazı varsa kapalı tut. |
| `guvenliAlanGoster` | bool | Yalnız önizleme. `npm run kareler` bunu otomatik açar. |
| `filigran` | bool | Varsayılan `true`: altta küçük "EnbiyAnaliz" yazısı (logo yerine geçmez); kapanışta söner. |
| `kapakSn` | sayı | Kapak (thumbnail) karesinin saniyesi; yoksa 1,6. Sayaç/rozet gibi "bölüm numarası" gibi okunabilecek öğelerin görünmediği bir an seç. |
| `sahneler` | dizi | Aşağıdaki sahne türleri. |

## Her sahnede ortak alanlar

| Alan | Açıklama |
|---|---|
| `tur` | Sahne türü (aşağıda). |
| `ad` | Zaman çizelgesinde görünen kısa ad. |
| `saniye` | En az süre. Ses dosyası daha uzunsa sahne kendiliğinden uzar. |
| `seslendirme.metin` | Okunacak metin. **Her zaman yaz** (altyazı + denetim için). Sayıları yazıyla, "Hz." yerine "Hazreti". |
| `seslendirme.dosya` | `assets/` altında ses dosyası (ör. `ses/enbiya-02/03-zincir.mp3`). Gelince süre ve yazı zamanlaması sese uyar. |

**Vurgu:** Ekran metninde `*kelime*` altın renkte belirir ve altı çizilir. Satır kırmak için `\n`.

## Standart akış (kanal tarzı)

`kanca` → [`kanca` + `"ustEtiket": "ÖNCEKİ ÂYETTE"` – seri devamıysa] → `ayet` →
`aciklama` | `zincir` | `etiketler` | `karsilastirma` | `gorsel` → `sonuc` → `dersler` → `kapanis`.
Ayrıntı: `.claude/skills/kuran-ayet-reels/SKILL.md`.

## Sahne türleri

### `kanca` – ilk 3 saniye
```json
{ "tur": "kanca", "saniye": 4, "nesne": "kum-saati",
  "satirlar": ["Her şeyin bir *başı*\nbir de *sonu* varsa…", "arada ne var?"] }
```
- 1–3 satır. İlk satır ≤ 8 kelime, ilk kelime 0,15 sn'de ekranda.
- Video ortasında "yeniden merak" sahnesi olarak da kullanılabilir (ör. "Peki *neden?*").
- `ustEtiket` (isteğe bağlı): küçük altın etiket.

### `ayet` – Arapça + Diyanet meali
```json
{ "tur": "ayet", "saniye": 10, "sureAdi": "Enbiyâ", "ayetNo": 1,
  "arapca": ["اقْتَرَبَ", "لِلنَّاسِ", "حِسَابُهُمْ"],
  "meal": ["İnsanların hesaba çekilmeleri yaklaştı."],
  "kunye": "(Enbiyâ, 21/1)",
  "arapcaKaynak": "Tanzil.net – Uthmani", "mealKaynak": "Diyanet İşleri meali – Açık Kuran",
  "tilavet": "ses/enbiya-01/tilavet.mp3", "kismi": true }
// İki âyet birlikte meallendirilmişse: "ayetEtiketi": "2–3" (pil ve madalyonda numara yerine)
```
- Arapça **anlam bölümlerine** ayrılır; tilavetle sırayla belirir, okunan bölüm altın parlar.
- Meal bölümleri ardından birikir. Meal **kelimesi kelimesine Diyanet** – ezberden yazılmaz.
- Tilavet varsa önce tilavet, sonra meal seslendirmesi çalar. Tilavette müzik **tamamen** susar.
- Kısa âyetler büyük, uzun âyetler küçük yazılır (otomatik).

### `zincir` – mantık zinciri ("…varsa, … var")
```json
{ "tur": "zincir", "saniye": 22, "adimlar": [
  { "metin": "Başı ve sonu varsa, arada bize verilen *bir süre* var.", "nesne": "kronometre" },
  { "metin": "Hesap varsa…\n*HESABI SORAN* VAR." } ] }
```
- 2–6 adım. Ekranda aynı anda tek cümle + tek nesne. Üstte halka göstergesi (numara yazmadan ilerleme).
- Son adım daha büyük yazılır (doruk noktası).

### `aciklama` – başlık + numaralı adımlar
```json
{ "tur": "aciklama", "baslik": "Enbiyâ Sûresi", "nesne": "kitap",
  "maddeler": ["Kur'an'ın *yirmi birinci* sûresi", "Mekke'de indi"], "numarali": true,
  "not": "Tefsir kaynaklarında nakledildiğine göre…" }
```
- En çok 4 madde, her biri ≤ 9 kelime. Tefsir bilgisi varsa `not` ile kaydını düş.

### `sayac` – yükselen sayı
```json
{ "tur": "sayac", "baslangic": 1, "bitis": 16, "ustYazi": "Bu sûrede adı geçen", "altYazi": "peygamber" }
```

### `alinti` – büyük söz / âyet parçası
```json
{ "tur": "alinti", "metin": "Şüphesiz, benden başka hiçbir ilah yoktur. Öyleyse bana ibadet edin.",
  "kaynak": "(Enbiyâ, 21/25)", "arapca": "(isteğe bağlı)" }
```

### `dersler` – en çok üç ders
```json
{ "tur": "dersler", "baslik": "Bu âyetten dersler",
  "maddeler": [{ "baslik": "Zaman emanettir", "cumle": "Bize verilen süre sınırlı." }] }
```

### `gorsel` – üretilmiş görsel/video
```json
{ "tur": "gorsel", "dosya": "gorsel/enbiya-02/col.webp", "hareket": "yakinlas",
  "baslik": "Çölde bir yol", "altYazi": "…" }
```
- `hareket`: `yakinlas` | `uzaklas` | `sola` | `saga` (yavaş kamera). Alt kısım krem degradeyle yazıya hazırlanır.
- Görsel kuralları: figür yok (peygamber/sahâbe), yıldız deseni yok, kandil yok; nesne ve manzara.
- **Motion Canvas klibi** de bu sahneyle girer: `"dosya": "video/motion/etiket-dongusu.mp4"`.
  Klip kendi yazısını taşıyorsa `baslik`/`altYazi` verme, `saniye`yi klip süresine eşitle
  (bkz. `.claude/skills/motion-canvas/SKILL.md`).

### `etiketler` – aynı nesne, değişen etiket
```json
{ "tur": "etiketler", "merkez": "parsomen", "etiketler": [
  { "ust": "Önce…", "metin": "Karma karışık düşler" },
  { "ust": "Ardından…", "metin": "O bir şair", "not": "Aynı söz…\nher defasında\n*başka bir suçlama*." },
  { "ust": "Sonunda…", "metin": "Bize bir mucize getirsin", "sart": true } ] }
```
- Ortadaki nesne hiç değişmez; altındaki ipte etiket sallanarak asılır, sıradaki gelince eskisi düşer.
- `sart: true` → altın "ŞART" etiketi. `not` → etiket asılıyken altta beliren cümle. 2–5 etiket.
- İlk kullanım: Enbiyâ 5 (etiket değiştirerek reddetmek).

### `karsilastirma` – iki tutum + tek soru
```json
{ "tur": "karsilastirma", "ust": "Önemli bir ayrım",
  "kartlar": [ { "baslik": "Soru sormak", "cumle": "Cevabı bulmak için delil ister.", "olumlu": true },
               { "baslik": "Şart üstüne şart", "cumle": "Kabul etmemek için yeni bir şart öne sürer.", "olumlu": false } ],
  "soru": "Delil mi arıyoruz,\nyoksa *yeni bir şart* mı?" }
```
- Kartlar sırayla gelir (olumlu altın ✔, olumsuz gri ✘); `soru` gelince kartlar çekilir, soru tek başına kalır.

### `cizim` – referans tarz: özel çizim + iki katlı yazı
```json
{ "tur": "cizim", "rol": "aciklama", "cizim": "etiket-panosu",
  "adimlar": [ { "ust": "Önce", "ana": "“Karma karışık *düşler*.”" },
               { "ust": "Sonra", "ana": "“Onu *kendisi uydurdu*.”" } ] }
```
- Üstte 760×608 düz SVG çizim, altta iki katlı yazı: gri-yeşil giriş satırı (`ust`, 42 px) +
  kalın ana satır (`ana`, 60 px, `*vurgu*` altın). Her adımda çizim bir sonraki duruma geçer.
- `rol`: `kanca` | `ozet` | `aciklama` | `sonuc` | `paylas` – akış denetimi (`npm run kontrol`) bu role bakar.
- Hazır çizimler (`studio/src/bilesenler/cizimler/index.tsx`): `etiket-yagmuru` (kanca: tomara
  etiketler uçar, ŞART mührü), `buyutec-geri`, `etiket-panosu` (adım başına etiket + mühür),
  `kalkan-dusunce` (soru işareti → düşünce bulutu + kalkan), `ayrim` (soru ✓ / şart üstüne şart ✗ →
  terazi), `kagit-ucak` (paylaş çağrısı), `kum-saati-sonra` (özet: kum saati + SONRA notu),
  `tomar-bildirim` (6 durum: ses dalgası kalbe → bildirimler → "ha ha" → SONRA → dalga söner → araya
  girenler çekilir), `fisilti` (6 durum: "?" balonları → fısıltı → "Sizin gibi bir insan" → "Sihir" →
  tomar değişmez → balonlar yükselir), `gok-balonlar` (6 durum: fısıltı → göğe yükselip ışık olur →
  gökte sakin tomar → hâle → her söz yükselir → boş etiketler). Yeni çizim: `kit.tsx` parçalarıyla
  yaz (Parsomen, Etiket, Muhur, KumSaati, SonraNotu, KonusmaBalonu, Bildirim, Kalp…), `CIZIM_ADLARI`na ekle.
- Hikâye çizimleri (`cizimler/hikaye.tsx`, enbiya-110-alim v4): ortak `HikayeKaresi` (520×440 kare:
  `deniz`, `buhar`, `once`, `an`, `sonra`, `fidan`, `agac`) her sahnede tekrar kullanılır →
  `yagmur-hikayesi` (3 yazı adımı, 5 durum: çalı ardında ayakkabı ucu → dağ ardında kara bulut ucu → 3. adımın içinde ~1,1 sn arayla ÖNCE · AN · SONRA
  kare kare, kamera gezer), `dedektif` (3 yazı adımı, 4 durum: oda; 2. adımda önce çömez = gri büyüteç, +1,4 sn usta; usta = şapkalı büyüteç geçmişi
  tersten çözer, SOBE!; bulutlar gelir, pencere kapanır, SOBE!), `halkalar` (3 durum: halkalı zincir,
  ع ل م madalyonu, kesik uç halkalar açılır, ölçü çemberi tamamlanmaz), `film-seridi` (4 durum: birkaç
  aydınlık kare → bütün şerit aynı anda aydınlanır, geçmiş · şimdi · gelecek; sonuçta 2–3: büyüteç + "yorumlara yaz").
  Kamera yardımcısı (`kamera`) ve yumuşak pencere maskesi (`Pencere`, id çizim başına ayrı) aynı dosyada.
- `cizimAdim` (varsayılan 0): çizimi bu durumdan başlatır, önceki durumlar baştan bitmiş görünür.
  Aynı çizim kanca (0), açıklama (0/1) ve sonuçta (4) kullanılınca hikâye kaldığı yerden sürer;
  önceki âyetin özeti de o videonun çiziminden bir dilimle verilir (seri bağı).
- Süre: seslendirme varsa ona uyar; yoksa adımlar `saniye` içine yazı uzunluğuna göre dağılır.
- İlk kullanım: Enbiyâ 5 (referans videolar: kullanıcının Enbiyâ tanıtım ve Bölüm 1 videoları).

### `ayet` + `kart` – gece sahneli âyet kartı (referans tarz)
```json
{ "tur": "ayet", "kart": { "sahne": "gece", "rozet": "Mekke · 112 âyet" }, "arapca": [...], "meal": [...] }
```
- `kart` verilince âyet şöyle çizilir: künye pili → lacivert gece kartı (nokta yıldızlar, hilal,
  parlayan tomar; yıldız şekli yok) → çerçeve içinde Arapça (okunan bölüm altın) → yuvarlak âyet
  no madalyonu → kalın meal kelime kelime → künye. `kart` yoksa eski düz âyet sahnesi.
- `"arapcaGoster": false` → Arapça ekranda gösterilmez (veri, kaynak ve tilavet eşlemesi için kalır);
  gece kartı büyür, meal büyük puntoyla gelir, okunan bölüm öne çıkar (Enbiyâ 5 v3, kullanıcı isteği).
- `"mealVurgu": ["yalancı düşlerdir", …]` → mealdeki bu ifadeler altın renkle vurgulanır; meal metni değişmez.

### `sonuc` – tek cümle + sonraki âyete köprü
```json
{ "tur": "sonuc", "nesne": "kum-saati", "cumle": "Süre *işliyor*;\nhesap *yaklaşıyor*.",
  "kopru": "Peki insanlar bu habere\nnasıl karşılık veriyor?" }
```
- Standart akışta açıklamadan sonra, derslerden önce. `kopru` italik ve ikincil renkte, altın ayraçla gelir.

### `kapanis` – künye + logo + devam edecek
```json
{ "tur": "kapanis", "kunye": "ENBİYÂ SÛRESİ · 2. ÂYET", "logo": "logo/EnbiyAnaliz-logo-v2.png",
  "devamEdecek": "Devam edecek: 3. âyet", "cagri": "Takipte kalın" }
```
- `kunye` (sûre adı + âyet no) logonun üstünde küçük altın etiket olarak çıkar.
- "1/3", "Bölüm 2" gibi numara **yazılmaz**. Serinin son videosunda `devamEdecek: null`.
- Logo yoksa geçici rozet çizilir ve `npm run kontrol` uyarı verir.
- `logo` verilmezse varsayılan kanal logosu `logo/EnbiyAnaliz-logo-v2.png` kullanılır.
- Referans tarz: `"cagri": "Takipte *kalın*"` + `"hesaplar": [{"platform": "instagram", "ad": "EnbiyAnaliz"}, …]`
  (`instagram` | `facebook` | `tiktok` | `x` | `youtube`). Adların hepsi aynıysa **hesap şeridi**:
  çerçeveli kartta büyük simgeler yan yana yaylanarak gelir, altında tek ad (`@EnbiyAnaliz`, 58 px altın),
  sonra altın vurgu simgeler üzerinde sırayla dolaşır; logo 500 px'e küçülür (2026-12-06, kullanıcı isteği).
  Adlar farklıysa simgeli hesap hapları sırayla belirir.
  Simgeler Simple Icons (CC0), palete uyarlanmış: koyu yeşil yuvarlak, krem simge.
  Kanalın hesapları (hepsi aynı ad): Instagram, Facebook, TikTok, X, YouTube → **EnbiyAnaliz**.
  Eski alanlar `hesap` (tek satır) ve `platformlar` (simgesiz pil) hâlâ çalışır.

## Nesne kütüphanesi (`nesne` alanı)

Kodla çizilir, sakin hareket eder (sabit kare yok):

| Ad | Hareket | Uygun anlam |
|---|---|---|
| `kum-saati` | kum akar | zaman, süre, yaklaşan son |
| `kronometre` | ibre döner | verilen süre, sayılı an |
| `terazi` | sallanır, dengeye oturur | ödül/ceza, adalet, hesap |
| `pusula` | iğne arar, tek yöne kilitlenir | yön, tek mesaj, hidayet |
| `kitap` | sayfa çevrilir, ışık | Kur'an, sûre, ilim |
| `parsomen` | satırlar yavaşça parlar | aynı söz, mesaj, değişmeyen içerik |
| `kagit` | üç kutu çizilir | görev, sorumluluk, istenen şey |
| `madalyon` | parıltı | ödül, değer |
| `tik` | altın ✔ çizilir | yapılan, doğru |
| `carpi` | gri çatlak madalyon ✘ | yapılmayan, kayıp |
| `soru` | soru işareti süzülür | merak, kanca |

Yeni nesne eklemek: `studio/src/bilesenler/Nesneler.tsx` + `sema.ts › NESNELER`.

## Zamanlama kuralları (otomatik)

- Sahneler arası yumuşak geçiş 0,6 sn (bulanık-netleşen çapraz geçiş).
- Seslendirme sahneye girişten 0,45 sn sonra başlar, bitince 0,7 sn nefes payı kalır.
- Ses yoksa yazılar sahnenin ilk ~%55'ine kelime sayısına göre dağıtılır.
- Toplam süre hedefi ≤ 60 sn.
