# Kaynak doğrulama – enbiya-04

Denetim: kaynak-denetcisi, 2026-12-03. video.json değiştirilmedi; yalnız rapor.

## Enbiyâ 21/4
**Arapça** – Tanzil.net Uthmani metni (npm `quran` 0.0.9 paketindeki Tanzil veritabanı, tablo `ar`; 2026-12-03 alındı). QuranEnc Uthmani metniyle (npm `quran-json` 3.1.2) harf iskeleti karşılaştırıldı: harfler aynı, yalnız sükûn/tenvin işaretlerinin kodlaması farklı (iki yazım geleneği). Durak işaretleri QuranEnc metninden.
> قَالَ رَبِّى يَعْلَمُ ٱلْقَوْلَ فِى ٱلسَّمَآءِ وَٱلْأَرْضِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ

Videodaki `arapca` bölümleri birleştirilince bu metinle **Unicode kanonik olarak eşdeğer** (NFC karşılaştırması eşit;
harfler ve harekeler aynı), ama **bayt bayt aynı değil**: video.json'da şedde ile harekenin sırası değişmiş
(ör. Tanzil `ِّ` = kesre+şedde, video.json şedde+kesre sırası NFC'ye göre) ve `آ` birleşik U+0622 olarak yazılmış
(Tanzil: U+0627 + U+0653). Ekranda aynı çizilir; Arapça ekranda da gösterilmiyor. Enbiyâ 5'te metin Tanzil ile bayt bayt aynı.

**Anlam bölümleri** (Arapça ekranda yok; eşleme tilavet içindir):
1. قَالَ → Peygamber, onlara dedi ki:
2. رَبِّى يَعْلَمُ ٱلْقَوْلَ فِى ٱلسَّمَآءِ وَٱلْأَرْضِ → "Rabbim yerdeki ve gökteki her sözü bilir.
3. وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ → O, hakkıyla işitendir, hakkıyla bilendir."

Eşleme anlamca doğru ("Peygamber" ve "onlara" Diyanet'in açıklayıcı eklemesi, `قَالَ` karşılığında).
2/3 sınırı QuranEnc'teki `وَٱلۡأَرۡضِۖ` durağıyla (ۖ) örtüşüyor.

**Meal** – Açık Kuran › Diyanet İşleri, Kur'an-ı Kerim Türkçe Meali (https://acikkuran.com/21/4, 2026-12-03 indirilen sayfa), birebir (tam âyet):
> Peygamber, onlara dedi ki: "Rabbim yerdeki ve gökteki her sözü bilir. O, hakkıyla işitendir, hakkıyla bilendir."

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet | `ayetNo: 4`, pil "4. ÂYET", künye "(Enbiyâ, 21/4)", `kismi: false`; künye render'da görünüyor (taslak MP4, 17,2–17,9 sn) | – |
| TAMAM | Meal | Üç bölüm birleştirilince Açık Kuran Diyanet metniyle karakter karakter aynı | – |
| TAMAM | Seslendirme (âyet) | Mealden yalnız iki düz çift tırnak atılmış; başka fark yok | – |
| TAMAM | `mealVurgu` | "her sözü bilir", "hakkıyla işitendir", "hakkıyla bilendir" birebir parçalar | – |
| UYARI | Arapça kodlama | NFC-eşdeğer, bayt bayt değil (yukarıda) | `arapca` bölümlerini Tanzil ham dizgisinden kopyala – sanat-yonetmeni |
| UYARI | Kaynak alanları | Alınma tarihi yok | "– 2026-12-03 alındı" ekle – sanat-yonetmeni |
| TAMAM | 2. sahne (özet) | "Önceki âyette: **“Sizin gibi bir insan”** dediler, buna da *sihir* dediler." Tırnaklı kısım 21/3 mealinin birebir parçası; atıf doğru (21/3) | – |
| UYARI | 4. sahne (açıklama) | "…*sakin* bir cevap: Rabbim her sözü *bilir*." – iki nokta sonrası tırnaksız ve **kısaltılmış meal** ("yerdeki ve gökteki" atılmış); alıntı gibi okunabilir. Enbiyâ 5 özetinde aynı kalıp kullanılıyor | İsteğe bağlı: tırnaklı tam cümle “Rabbim yerdeki ve gökteki her sözü bilir.” ya da olduğu gibi bırak (anlamca doğru) – senarist / kullanıcı |
| UYARI | 4. sahne (açıklama) | "Cevap kızgın değil, sakin bir cevap" ve "hiçbir söz kaybolmaz" yorumdur (âyette ton bildirilmiyor; "bilir" → "kaybolmaz" çıkarımı). Ölçülü ve âyetin sözüne dayanıyor; tefsir nakli gibi sunulmuyor | İsterse "hiçbir söz *gizli kalmaz*" (âyete daha yakın) – senarist |
| TAMAM | Kanca / sonuç / dersler | "En gizli fısıltıyı… kim duyar?", "Her söz duyulur.", "Sözüne dikkat et – Gizli de olsa.", "Sakin cevap ver – Kızgınlığa karşı." Sade, korkutucu değil, suçlayıcı değil | – |
| TAMAM | Figür | "Peygamber… dedi ki" yalnız yazıyla; çizimde Peygamber yok (balonlar, gök paneli, tomar) | – |
| TAMAM | Kapanış | "ENBİYÂ SÛRESİ · 4. ÂYET", "Devam edecek: 5. âyet", beş hesap EnbiyAnaliz | – |
| TAMAM | Görsel kurallar | Gök paneli nokta ışık + hilal (kodda "yıldız şekli yok"), balonlar, tomar, boş gri etiketler. Yıldız/kandil/figür yok | – |
| TAMAM | Hadis / tefsir | Yok | – |
| BİLGİ | Tilavet | Kayıt yok. Gelince 21/4 olduğu doğrulanmalı | ses-yonetmeni |

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. Tilavet kaydı henüz yok; geldiğinde dosya adı/etiketi
ile sûre ve âyet (Enbiyâ 21/…, Hac 22/… ile karışmadığı) ayrıca doğrulanmalı. Ses dinlenemez; yalnız ölçülür.

## Düzeltme listesi
(Engelleyici hata yok. Önerilen küçük düzeltmeler: Arapça bölümleri Tanzil ham dizgisinden kopyala ve kaynak
alanlarına tarih ekle – sanat-yonetmeni; açıklamadaki kısaltılmış "Rabbim her sözü bilir." için kullanıcı tercihi.)

KARAR: ONAY

## Düzeltmeler uygulandı (2026-12-03, ana oturum)
- Özet başlığı her videoda "Önceki âyette:" → **"Önceki videoda:"** (ekran + seslendirme); Enbiyâ 5'te de aynı.
- Arapça bölümler artık betikle doğrudan Tanzil veritabanından alınıyor; birleşimi Tanzil metniyle **bayt bayt aynı** (2+3 birlikte ve 4 denetlendi).
- `arapcaKaynak` ve `mealKaynak` alanlarına alınma tarihi (2026-12-03) eklendi.
- Enbiyâ 3 açıklama: "Söze cevap yok… o yüzden" → "Söze cevap vermek yerine… *gizlice* konuştular."
- Enbiyâ 4 açıklama: "hiçbir söz kaybolmaz" → "hiçbir söz *gizli kalmaz*."
- Açık kalan (kullanıcı tercihi): Enbiyâ 2 kapanış künyesi "2. ÂYET", âyet pili "2–3" (brifte onaylı).

KARAR (düzeltmeler sonrası): ONAY
