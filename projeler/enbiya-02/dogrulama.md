# Kaynak doğrulama – enbiya-02

Denetim: kaynak-denetcisi, 2026-12-03. video.json değiştirilmedi; yalnız rapor.

## Enbiyâ 21/2 + 21/3'ün başı (durak işaretine ۗ kadar)
**Arapça** – Tanzil.net Uthmani metni (npm `quran` 0.0.9 paketindeki Tanzil veritabanı, tablo `ar`; 2026-12-03 alındı). QuranEnc Uthmani metniyle (npm `quran-json` 3.1.2) harf iskeleti karşılaştırıldı: harfler aynı, yalnız sükûn/tenvin işaretlerinin kodlaması farklı (iki yazım geleneği). Durak işaretleri QuranEnc metninden.

21/2 (tam):
> مَا يَأْتِيهِم مِّن ذِكْرٍ مِّن رَّبِّهِم مُّحْدَثٍ إِلَّا ٱسْتَمَعُوهُ وَهُمْ يَلْعَبُونَ

21/3'ün başı (QuranEnc'te `قُلُوبُهُمۡۗ` sonrasında durak işareti ۗ U+06D7):
> لَاهِيَةً قُلُوبُهُمْ

Videodaki `arapca` bölümleri birleştirilince bu metinle **Unicode kanonik olarak eşdeğer** (NFC karşılaştırması eşit;
harfler ve harekeler aynı), ama **bayt bayt aynı değil**: video.json'da şedde ile harekenin sırası değişmiş
(ör. Tanzil `ِّ` = kesre+şedde, video.json şedde+kesre sırası NFC'ye göre) ve `آ` birleşik U+0622 olarak yazılmış
(Tanzil: U+0627 + U+0653). Ekranda aynı çizilir; Arapça ekranda da gösterilmiyor. Enbiyâ 5'te metin Tanzil ile bayt bayt aynı.

**Anlam bölümleri** (Arapça ekranda yok – `arapcaGoster: false`; eşleme tilavet içindir):
1. مَا يَأْتِيهِم مِّن ذِكْرٍ مِّن رَّبِّهِم → Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki,
2. مُّحْدَثٍ إِلَّا ٱسْتَمَعُوهُ وَهُمْ يَلْعَبُونَ → onlar mutlaka onu alaya alarak,
3. لَاهِيَةً قُلُوبُهُمْ → kalpleri de gaflette olarak dinlemesinler.

Eşleme anlamca doğru. Not: Türkçe söz dizimi gereği "dinlemesinler" fiili Arapçada 2. bölümdeki
`ٱسْتَمَعُوهُ` karşılığıdır ama 3. bölümün sonunda okunur; Diyanet metni bölünmeden başka türlü dağıtılamaz (BİLGİ).

**Meal** – Açık Kuran › Diyanet İşleri, Kur'an-ı Kerim Türkçe Meali (https://acikkuran.com/21/2, 2026-12-03 indirilen sayfa) (21/3 sayfasında da aynı metin). Diyanet 2 ve 3'ü tek parça veriyor:
> (2-3) Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki, onlar mutlaka onu alaya alarak, kalpleri de gaflette olarak dinlemesinler. O zulmedenler gizlice şöyle konuştular: "Bu da ancak sizin gibi bir insan. Şimdi siz göz göre göre sihre mi kapılacaksınız?"

Bu videoda 1. cümle, birebir (kısmi; "(2-3) " öneki ekranda yok, künye "(Enbiyâ, 21/2-3)" karşılıyor):
> Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki, onlar mutlaka onu alaya alarak, kalpleri de gaflette olarak dinlemesinler.

Bölme noktası: Diyanet'in 1. cümlesi "lâhiyeten kulûbuhum" (kalpleri de gaflette olarak) karşılığını içerir ve
"dinlemesinler." ile biter; 2. cümle "وَأَسَرُّوا۟ ٱلنَّجْوَى" ile başlar. Yani cümle sınırı Arapçadaki ۗ durağıyla örtüşüyor.

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet | `ayetNo: 2`, pil/madalyon "2–3" (`ayetEtiketi`), künye "(Enbiyâ, 21/2-3)"; künye render'da meal bitince görünüyor (cikti/enbiya-02/enbiya-02-9x16.mp4, 17,5–18,9 sn kareleri), `kismi: true` | – |
| TAMAM | Meal | Üç `meal` bölümü birleştirilince Açık Kuran Diyanet metninin 1. cümlesiyle karakter karakter aynı (betikle; kesme işareti `'` ve parantezler dahil) | – |
| TAMAM | Seslendirme (âyet) | Mealle aynı (meal tırnaksız olduğu için fark yok) | – |
| TAMAM | `mealVurgu` | "yeni bir öğüt", "alaya alarak", "gaflette" mealin birebir parçaları; metni değiştirmiyor | – |
| UYARI | Arapça kodlama | NFC-eşdeğer, bayt bayt değil (yukarıda). Harf/hareke hatası yok | `arapca` bölümlerini Tanzil ham dizgisinden (yukarıdaki alıntılardan) kopyala – sanat-yonetmeni |
| UYARI | Kaynak alanları | `arapcaKaynak`/`mealKaynak` alınma tarihini yazmıyor | Sonuna "– 2026-12-03 alındı" ekle – sanat-yonetmeni |
| **HATA** | 2. sahne (özet) | "Önceki âyette:" başlığı altında **“sonra”** tırnak içinde. Bu kelime 21/1 mealinde yok ("…Hâlbuki onlar gaflet içinde yüz çevirmektedirler."); 1b'nin yorumu/motifi. Tırnak + "Önceki âyette" birlikte âyetten alıntı gibi okunuyor (kural: kendi özetin meal gibi görünmez). "Hesap yaklaşıyor" ve "yüz çeviriyor" anlamca doğru | Tırnakları kaldır ve/veya başlığı "Önceki videoda:" yap; ör. ana: "ama insanlar *sonra* deyip\nyüz çeviriyor." (SONRA notu çizimde zaten görünüyor). Seslendirme değişmez – senarist + sanat-yonetmeni |
| TAMAM | 4. sahne (açıklama) | "Yeni bir öğüt geliyor… bildirimler… alay… “Sonra.”" bugüne uyarlanmış anlatım; meal gibi sunulmuyor. “Sonra.” "o tanıdık not" olarak tanıtıldığı için alıntı sanılmaz | – |
| TAMAM | Kanca / sonuç / dersler | "Kulak burada… kalp nerede?", "Kalp başka yerdeyse… söz ulaşmaz.", "Dinlemek mi zor, duymak mı?", "Dinlemek, duymak değildir – Kalbinle dinle.", "Öğüde gülme – Bir daha düşün." Sade, kitabi terim yok, suçlayıcı değil (izleyiciye yumuşak davet) | – |
| TAMAM | Kart | "Mekke · 112 âyet" – Enbiyâ Mekkî, 112 âyet | – |
| UYARI | Kapanış | `kunye` "ENBİYÂ SÛRESİ · 2. ÂYET" iken âyet pili "2–3". Brifte böyle onaylanmış; "Devam edecek: 3. âyet" doğru (3'ün kalanı). Tutarlılık için kullanıcı isterse "2–3. ÂYET" olabilir – yayını durdurmaz | Kullanıcıya sor |
| TAMAM | Kapanış hesapları | Instagram, Facebook, TikTok, X, YouTube – hepsi EnbiyAnaliz; logo görünüyor | – |
| TAMAM | Görsel kurallar | Karelerde (cikti/enbiya-02/kareler.jpg) tomar, ses dalgası, kalp simgesi, bildirim kutuları, "ha ha" balonları, kum saati, SONRA notu; gece kartında nokta ışıklar + hilal. Figür/siluet yok, yıldız şekli yok, kandil yok, "1/3" yok | – |
| TAMAM | Hadis / tefsir | Yok | – |
| BİLGİ | Tilavet | Kayıt yok (assets/ses/enbiya-02 yok). Gelince 21/2 + 21/3 durağa kadar olduğu doğrulanmalı | ses-yonetmeni |

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. Tilavet kaydı henüz yok; geldiğinde dosya adı/etiketi
ile sûre ve âyet (Enbiyâ 21/…, Hac 22/… ile karışmadığı) ayrıca doğrulanmalı. Ses dinlenemez; yalnız ölçülür.

## Düzeltme listesi
- Zorunlu: 2. sahne özetinde “sonra” tırnaklarını kaldır ve/veya "Önceki âyette:" yerine "Önceki videoda:" (senarist + sanat-yonetmeni).
- Önerilen: Arapça bölümleri Tanzil ham dizgisinden kopyala; kaynak alanlarına tarih ekle (sanat-yonetmeni). Kapanış künyesi "2." / "2–3." kullanıcıya sorulsun.

KARAR: DÜZELTME GEREKLİ – 2. sahne özetindeki “sonra” tırnağı / "Önceki âyette" başlığı (senarist + sanat-yonetmeni)

## Düzeltmeler uygulandı (2026-12-03, ana oturum)
- Özet başlığı her videoda "Önceki âyette:" → **"Önceki videoda:"** (ekran + seslendirme); Enbiyâ 5'te de aynı.
- Arapça bölümler artık betikle doğrudan Tanzil veritabanından alınıyor; birleşimi Tanzil metniyle **bayt bayt aynı** (2+3 birlikte ve 4 denetlendi).
- `arapcaKaynak` ve `mealKaynak` alanlarına alınma tarihi (2026-12-03) eklendi.
- Enbiyâ 3 açıklama: "Söze cevap yok… o yüzden" → "Söze cevap vermek yerine… *gizlice* konuştular."
- Enbiyâ 4 açıklama: "hiçbir söz kaybolmaz" → "hiçbir söz *gizli kalmaz*."
- Açık kalan (kullanıcı tercihi): Enbiyâ 2 kapanış künyesi "2. ÂYET", âyet pili "2–3" (brifte onaylı).

KARAR (düzeltmeler sonrası): ONAY
