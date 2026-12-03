# Kaynak doğrulama – enbiya-03

Denetim: kaynak-denetcisi, 2026-12-03. video.json değiştirilmedi; yalnız rapor.

## Enbiyâ 21/3 (durak işareti ۗ sonrası)
**Arapça** – Tanzil.net Uthmani metni (npm `quran` 0.0.9 paketindeki Tanzil veritabanı, tablo `ar`; 2026-12-03 alındı). QuranEnc Uthmani metniyle (npm `quran-json` 3.1.2) harf iskeleti karşılaştırıldı: harfler aynı, yalnız sükûn/tenvin işaretlerinin kodlaması farklı (iki yazım geleneği). Durak işaretleri QuranEnc metninden.

21/3 (tam):
> لَاهِيَةً قُلُوبُهُمْ وَأَسَرُّوا۟ ٱلنَّجْوَى ٱلَّذِينَ ظَلَمُوا۟ هَلْ هَٰذَآ إِلَّا بَشَرٌ مِّثْلُكُمْ أَفَتَأْتُونَ ٱلسِّحْرَ وَأَنتُمْ تُبْصِرُونَ

Bu videonun kısmı (QuranEnc'te `قُلُوبُهُمۡۗ` durağından sonrası):
> وَأَسَرُّوا۟ ٱلنَّجْوَى ٱلَّذِينَ ظَلَمُوا۟ هَلْ هَٰذَآ إِلَّا بَشَرٌ مِّثْلُكُمْ أَفَتَأْتُونَ ٱلسِّحْرَ وَأَنتُمْ تُبْصِرُونَ

Videodaki `arapca` bölümleri birleştirilince bu metinle **Unicode kanonik olarak eşdeğer** (NFC karşılaştırması eşit;
harfler ve harekeler aynı), ama **bayt bayt aynı değil**: video.json'da şedde ile harekenin sırası değişmiş
(ör. Tanzil `ِّ` = kesre+şedde, video.json şedde+kesre sırası NFC'ye göre) ve `آ` birleşik U+0622 olarak yazılmış
(Tanzil: U+0627 + U+0653). Ekranda aynı çizilir; Arapça ekranda da gösterilmiyor. Enbiyâ 5'te metin Tanzil ile bayt bayt aynı.

**Anlam bölümleri** (Arapça ekranda yok; eşleme tilavet içindir):
1. وَأَسَرُّوا۟ ٱلنَّجْوَى ٱلَّذِينَ ظَلَمُوا۟ → O zulmedenler gizlice şöyle konuştular:
2. هَلْ هَٰذَآ إِلَّا بَشَرٌ مِّثْلُكُمْ → "Bu da ancak sizin gibi bir insan.
3. أَفَتَأْتُونَ ٱلسِّحْرَ وَأَنتُمْ تُبْصِرُونَ → Şimdi siz göz göre göre sihre mi kapılacaksınız?"

Eşleme anlamca doğru; 2/3 sınırı QuranEnc'teki `مِّثۡلُكُمۡۖ` durağıyla (ۖ U+06D6) örtüşüyor.

**Meal** – Açık Kuran › Diyanet İşleri, Kur'an-ı Kerim Türkçe Meali (https://acikkuran.com/21/3, 2026-12-03 indirilen sayfa). Diyanet 2 ve 3'ü tek parça veriyor:
> (2-3) Rab'lerinden kendilerine yeni bir öğüt (bir uyarı) gelmez ki, onlar mutlaka onu alaya alarak, kalpleri de gaflette olarak dinlemesinler. O zulmedenler gizlice şöyle konuştular: "Bu da ancak sizin gibi bir insan. Şimdi siz göz göre göre sihre mi kapılacaksınız?"

Bu videoda 2. cümle, birebir (kısmi; künye "(Enbiyâ, 21/2-3)"):
> O zulmedenler gizlice şöyle konuştular: "Bu da ancak sizin gibi bir insan. Şimdi siz göz göre göre sihre mi kapılacaksınız?"

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet | `ayetNo: 3`, pil "3. ÂYET", künye "(Enbiyâ, 21/2-3)", `kismi: true`; künye render'da görünüyor (taslak MP4, 17,6–19,3 sn) | – |
| TAMAM | Meal | Üç bölüm birleştirilince Diyanet 2. cümlesiyle karakter karakter aynı (düz çift tırnaklar dahil) | – |
| TAMAM | Seslendirme (âyet) | Mealden yalnız iki düz çift tırnak atılmış; başka fark yok (betikle) | – |
| TAMAM | `mealVurgu` | "gizlice", "sizin gibi bir insan", "sihre" birebir parçalar | – |
| UYARI | Arapça kodlama | NFC-eşdeğer, bayt bayt değil (yukarıda) | `arapca` bölümlerini Tanzil ham dizgisinden kopyala – sanat-yonetmeni |
| UYARI | Kaynak alanları | Alınma tarihi yok | "– 2026-12-03 alındı" ekle – sanat-yonetmeni |
| **HATA** | 2. sahne (özet) | "Önceki âyette: … Kalpleri *başka yerdeydi*." – "kalpleri de gaflette olarak" (`لَاهِيَةً قُلُوبُهُمْ`) **21/3'ün kendi başı**, önceki âyet (21/2) değil. Âyet atfı yanlış. İçerik "anlamından" sınırında (tırnaksız, meal gibi sunulmuyor) | Başlığı "Önceki videoda:" yap (önerilen; seslendirmede de) ya da ikinci cümleyi çıkar – senarist + sanat-yonetmeni |
| UYARI | 4. sahne (açıklama) | "Söze cevap yok… **o yüzden** gizlice konuştular." âyette/mealde olmayan bir **sebep** bildiriyor; tefsir bilgisi gibi kesin söyleniyor ve kaynağı gösterilemiyor | Sebebi kaldıran bir ifade: ör. ust "Söze cevap vermek yerine…", ana "*gizlice* konuştular." – senarist |
| TAMAM | 4. sahne alıntılar | **“Sizin gibi bir insan”** mealin birebir parçası ("Bu da ancak sizin gibi bir insan."). "Buna *sihir* dediler." tırnaksız, anlamca doğru ("sihre mi kapılacaksınız" sözüyle ona sihir dediler). Çizimdeki etiketler "Sizin gibi bir insan", "Sihir" aynı | – |
| TAMAM | "zulmedenler" tekrarı | Yalnız âyet sahnesindeki mealde; kanca, özet, açıklama, sonuç ve derslerde yok ("onlar"/özne düşük) | – |
| TAMAM | Kanca / sonuç / dersler | "Cevap bulamayınca… fısıltı başlar." ve "Söze cevap veremeyince… hedef söyleyen olur." genel ders cümlesi olarak sunuluyor; "Söze bak – Kim söylediğine değil.", "Açık sor – Fısıltı yerine." sade, suçlayıcı değil | – |
| TAMAM | Kapanış | "ENBİYÂ SÛRESİ · 3. ÂYET", "Devam edecek: 4. âyet", beş hesap EnbiyAnaliz | – |
| TAMAM | Görsel kurallar | Âyet kartında nokta ışıklar + hilal + tomar; çizimde konuşma balonları, fısıltı noktaları, etiketler. Figür/yıldız/kandil yok (kod ve taslak kareleri) | – |
| TAMAM | Hadis / tefsir | Hadis yok; tefsir nakli yok (açıklamadaki sebep cümlesi için yukarıdaki UYARI) | – |
| BİLGİ | Tilavet | Kayıt yok. Gelince 21/3'ün durak sonrası olduğu doğrulanmalı | ses-yonetmeni |

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. Tilavet kaydı henüz yok; geldiğinde dosya adı/etiketi
ile sûre ve âyet (Enbiyâ 21/…, Hac 22/… ile karışmadığı) ayrıca doğrulanmalı. Ses dinlenemez; yalnız ölçülür.

## Düzeltme listesi
- Zorunlu: 2. sahne özetinde "Önceki âyette:" → "Önceki videoda:" (ekran + seslendirme) ya da "Kalpleri başka yerdeydi." cümlesini çıkar (senarist + sanat-yonetmeni).
- Önerilen: açıklamadaki "o yüzden" sebep atfını kaldır (senarist); Arapça bölümleri Tanzil ham dizgisinden kopyala, kaynak alanlarına tarih ekle (sanat-yonetmeni).

KARAR: DÜZELTME GEREKLİ – 2. sahne özetinde yanlış âyet atfı: "Önceki âyette" → "Önceki videoda" (senarist + sanat-yonetmeni)

## Düzeltmeler uygulandı (2026-12-03, ana oturum)
- Özet başlığı her videoda "Önceki âyette:" → **"Önceki videoda:"** (ekran + seslendirme); Enbiyâ 5'te de aynı.
- Arapça bölümler artık betikle doğrudan Tanzil veritabanından alınıyor; birleşimi Tanzil metniyle **bayt bayt aynı** (2+3 birlikte ve 4 denetlendi).
- `arapcaKaynak` ve `mealKaynak` alanlarına alınma tarihi (2026-12-03) eklendi.
- Enbiyâ 3 açıklama: "Söze cevap yok… o yüzden" → "Söze cevap vermek yerine… *gizlice* konuştular."
- Enbiyâ 4 açıklama: "hiçbir söz kaybolmaz" → "hiçbir söz *gizli kalmaz*."
- Açık kalan (kullanıcı tercihi): Enbiyâ 2 kapanış künyesi "2. ÂYET", âyet pili "2–3" (brifte onaylı).

KARAR (düzeltmeler sonrası): ONAY
