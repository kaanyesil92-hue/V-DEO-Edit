# Kaynak doğrulama – enbiya-11 · "Bu kentte kimse yaşamıyor" (Enbiyâ 21/11) – v5

Denetlenen: `projeler/enbiya-11/senaryo.md` (v5) ve `brif.md` (v5). `video.json` ile `yayin.md` hâlâ v4 (höyük) sürümünde,
aşağıya bakın. Tilavet kaydı yok. Denetim tarihi: 2026-12-14.
v4 (höyük) denetimi git geçmişinde: commit `421ef64`, `projeler/enbiya-11/dogrulama.md`. C videosunun gemi âyetleri
(Ankebût 29/65, Yûnus 10/22–23, Lokmân 31/32, İsrâ 17/67) orada doğrulanmış duruyor.

## Enbiyâ 21/11 (videonun âyeti)
**Arapça.** tanzil.net ve api.alquran.cloud bu oturumda ağ kuralı yüzünden **erişilemedi** (403). Karşılaştırma,
Tanzil'den türetilmiş yerel veritabanıyla yapıldı: npm `quran` 0.0.9 (`data/qurandb`, tablo `ar`; paketin README'si
"based on Quran Text … made available by tanzil.net" diyor), 2026-12-14 okundu. Çapraz kontrol için QuranEnc Uthmani
metni (npm `quran-json` 3.1.2) kullanıldı: betikle bakıldığında harfler aynı, yalnız sükûn ve tenvin işaretlerinin kodlaması farklı.
> وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً وَأَنشَأْنَا بَعْدَهَا قَوْمًا ءَاخَرِينَ

`video.json` içindeki `arapca[0]` bu metinle **bayt bayt aynı** (89 karakter). Ekranda gösterilmiyor (`arapcaGoster: false`, seri kuralı).

**Anlam bölümleri:** iki öbek, birleştirilince meal karakter karakter aynı.
1. وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً → "Biz zulmetmekte olan nice memleketleri kırıp geçirdik"
2. وَأَنشَأْنَا بَعْدَهَا قَوْمًا ءَاخَرِينَ → "ve onlardan sonra başka başka toplumlar meydana getirdik."

**Meal.** Kaynak: Açık Kuran › Diyanet İşleri, "Kur'an-ı Kerim Türkçe Meali" (https://acikkuran.com/21/11, mütercim id 11), 2026-12-14 yeniden alındı.
> Biz zulmetmekte olan nice memleketleri kırıp geçirdik ve onlardan sonra başka başka toplumlar meydana getirdik.

Betikle karşılaştırıldı: `senaryo.md` 2. sahnedeki meal, `video.json` içindeki `meal` (iki satır birleşince) ve
seslendirme metni bu metinle **birebir aynı**. Meal tam âyet: `kismi: false`.

## Arka plan âyetleri (ekranda değil)
Hepsi Açık Kuran › Diyanet İşleri sayfasından, 2026-12-14 tarihinde alındı (her sayfada yalnız "Diyanet İşleri" mütercimi kullanıldı).
| Âyet | Diyanet İşleri meali | Senaryodaki alıntı |
|---|---|---|
| Neml 27/52 | İşte zulümleri yüzünden harabeye dönmüş evleri! Şüphesiz bunda bilen bir kavim için bir ibret vardır. | "İşte zulümleri yüzünden harabeye dönmüş evleri!" mealin **birebir parçası** (betikle kontrol edildi) |
| Kasas 28/58 | Biz nimetler içinde şımaran nice memleket halkını helak etmişizdir. İşte kendilerinden sonra içlerinde pek az oturulmuş yurtları! (O yurtlara) biz varis olduk, biz. | "…İşte kendilerinden sonra içlerinde pek az oturulmuş yurtları!" mealin **birebir parçası** (betikle kontrol edildi) |
| İbrâhîm 14/45 | "Kendilerine zulmedenlerin yerlerinde oturdunuz. Onlara ne yaptığımız ise size belli olmuştu. Size misaller de vermiştik." | senaryoda yok. **Genelleme karşı-örneği** (5. sahneye bakın) |
| Yûnus 10/14 | Sonra, nasıl davranacağınızı görelim diye, onların ardından yeryüzünde sizi onların yerine getirdik. | senaryoda yok. 7. sahnedeki "Sonra gelenler biziz" için **doğrudan dayanak** |
| Hac 22/45 | Halkı zulmetmekteyken helak ettiğimiz, böylece duvarları, çökmüş çatılarının üzerine yıkılmış nice memleketler, nice kullanılmaz kuyular, nice muhteşem saraylar vardır! | harabe görüntüsünün dayanağı |
| Tâhâ 20/128 | Yurtlarında dolaşıp durdukları, kendilerinden önceki nice nesilleri helak etmiş olmamız, onları doğru yola iletmedi mi? Şüphesiz bunda akıl sahipleri için ibretler vardır. | ibret dayanağı |
| Ankebût 29/35 | Andolsun biz, aklını kullanacak bir kavm için o memleketten ibret alınacak apaçık bir delil bıraktık. | "ders olsun diye" (amaç) dayanağı |
| Zâriyât 51/37 | Orada, elem dolu azaptan korkacaklar için bir ibret bıraktık. | "ders olsun diye" (amaç) dayanağı |
| Enbiyâ 21/12 | Onlar azabımızı hissedince, hemen oradan süratle kaçıyorlardı. | kapanıştaki merak sorusunun dayanağı |

Not: 27/52, 29/35 ve 51/37'nin her biri **belirli bir kavmin** yurdundan söz eder. Hangi kavim olduğu bu meal parçalarında
yazmıyor, bu yüzden burada adını vermedim. Bu âyetler "harabe bir ibrettir" fikrini **Kur'an'ın genel anlatımı** olarak
destekler, ama 21/11'in sözü değildir. Bu fikir ekranda 21/11'e atfedilmediği sürece uygundur.

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet, künye | Ekrandaki tek âyet Enbiyâ 21/11. Künye `(Enbiyâ, 21/11)`, kapanış "ENBİYÂ SÛRESİ · 11. ÂYET · Devam edecek: 12. âyet". "1/3" ya da "Bölüm" yok | – |
| TAMAM | Meal 21/11 | Açık Kuran › Diyanet İşleri metniyle senaryo, `video.json` ve seslendirme birebir aynı (betikle kontrol edildi) | – |
| TAMAM | Arapça (`video.json`) | Tanzil kaynaklı yerel veritabanıyla bayt bayt aynı, QuranEnc ile harfleri aynı. tanzil.net'in kendisine bu oturumda erişilemedi | sanat-yönetmeni: `arapcaKaynak` alanına tarih ekle: "Tanzil – Uthmani (npm quran 0.0.9 yerel veritabanı, tanzil.net kaynaklı), 2026-12-14 alındı" |
| TAMAM | Ekranda yalnız Enbiyâ | Neml 27/52 ve Kasas 28/58 yalnız "Kaynak notları"nda duruyor, ekranda ya da seslendirmede yok. İki alıntı Diyanet mealinin birebir parçası | – |
| **HATA** | 5. sahne: "Yerine bir daha kent *kurulmadı*." | Meal gösterildikten hemen sonra ekrana kesin bir hüküm olarak geliyor. "Temsilî kent" kaydı yalnız ekran dışındaki notta var. İzleyici bunu âyetin anlattığı şey sanır. Oysa 21/11 yer bildirmez ("onlardan sonra" zaman bildirir). Kasas 28/58 "**pek az** oturulmuş" der, "hiç" demez. İbrâhîm 14/45 ise "zulmedenlerin **yerlerinde oturdunuz**" diyor. Yani "helak edilen yere bir daha kent kurulmaz" genel bir Kur'an hükmü değil. Bu cümle kullanıcının düzeltmesinden geldiği için kararı kullanıcıya bırakıyorum | **kullanıcı** seçsin, sonra **senarist** uygulasın. Öneriler: (a) "Kent bir daha eski hâline *dönmedi*." (senaryo başlığındaki ifade) · (b) "Işıkları bir daha *yanmadı*." (görselle birebir) · (c) "Evleri boş *kaldı*." (27/52 ve 28/58 ile uyumlu). İkinci satır "Harabesi öylece *kaldı*." kalabilir |
| UYARI | 1. sahne (kanca): "Bu kentte *kimse* yaşamıyor. / Yıkıldığı *günden beri*." | Tek bir çizilmiş harabeyi anlatıyor; yer adı yok, bu yüzden savunulabilir. Ama "günden beri" mutlak bir ifade ve Kasas 28/58'deki "pek az oturulmuş" kaydıyla tam örtüşmüyor | kullanıcı 5. sahneyle birlikte karar versin. Yumuşak seçenek: "Bu kentte artık *kimse* yaşamıyor." + "Yıkıldığından beri *ıssız*." Kanca gücü korunur |
| UYARI | 6. sahne: "Onlardan sonra *başka* toplumlar geldi." + görsel (yeni kent başka tepede) | Metin âyetle uyumlu. Âyette fail Allah'tır ("meydana getirdik"); burada fiil öznesiz kalıyor, ama meal hemen önce gösterildiği için anlam kaybolmuyor. **Görsel âyete yer bilgisi ekliyor**: âyet yeni toplumun nerede kurulduğunu söylemiyor, 14/45 da aynı yerde oturulduğunu bildiriyor. Bunu çizim olarak kabul ediyorum, ama yazıyla ya da seslendirmeyle "başka yerde kuruldu" denmesin. Senaryo başlığındaki "Yeni toplumlar başka yerde gelir." cümlesi genel kural gibi; `yayin.md`'ye taşınmasın | senarist: başlık notunu "bu videoda yeni kent başka tepede çizilir (temsilî)" diye düzelt. sanat-yönetmeni: "harabenin üstünde değil" vurgusunu (ör. ok, karşılaştırma) ekleme, uzakta yanan ışıklar yeterli |
| UYARI | 7. sahne: "Harabe, sonra gelenlere *ders* olsun diye duruyor." | Kur'an'da dayanağı var: 27/52 "bunda … bir ibret vardır", 29/35 ve 51/37 "ibret bıraktık", 22/45, 20/128. Ama "olsun diye" bir **amaç hükmü** veriyor ve 21/11'in sözü değil. Kabul edilebilir; daha yumuşak ve 27/52'ye daha yakın bir söyleyiş önerilir | senarist (isteğe bağlı): "Bu harabede, sonra gelenlere bir *ders* var." |
| TAMAM | 7. sahne: "Sonra gelenler *biziz*. Peki biz *adaletli* miyiz?" | Yûnus 10/14 ile doğrudan uyumlu ("nasıl davranacağınızı görelim diye … sizi onların yerine getirdik"). Davet eden bir soru, korkutma yok | – |
| UYARI | 3. sahne: kese kefeye düşer, terazi eğilir | Zulmü ekonomik haksızlığa daraltıyor; âyetteki zulüm daha geniş bir anlam taşıyor. Simge olarak kabul edilir. Ekranda "haksızlık" geçiyor, bu "zulüm" kelimesinin sade karşılığı ve uygun | yayın-editörü: açıklamada zulmü para ya da terazi ile sınırlama |
| TAMAM | 4. sahne "Ve kent *kırılıp* geçti." · 8. sahne "Haksızlık bir kenti bile *yıkar*." | Âyette fail Allah'tır ("Biz … kırıp geçirdik"). Ekranda fiil edilgen ya da mecazlı kullanılıyor; meal hemen önce gösterildiği için anlam kayması yok. "Haksızlık yıkar" sade bir öğüt cümlesi ve âyete atfedilmiyor | – |
| TAMAM | 9. sahne: "Yıkım gelince ne *yaptılar*?" | 21/12 ("azabımızı hissedince … süratle kaçıyorlardı") ile uyumlu, merak 12. âyete bağlanıyor | senarist (isteğe bağlı): "Yıkımı *sezince* ne yaptılar?" 21/12'deki "hissedince"ye daha yakın |
| TAMAM | Tefsir / hadis | Tefsir bilgisi ve hadis yok. "kaynaklarda nakledildiğine göre" kalıbı ekranda ve seslendirmede yok (kullanıcı isteği). Bu ifade yalnız senaryo notunda "kalıp yok" demek için geçiyor | – |
| TAMAM | Dil | Sade, düz cümleler. Kitabi terim yok ("helak", "zulüm" yalnız ekran dışındaki notlarda ve meal alıntısında geçiyor). Tıklama tuzağı ve korkutucu dil yok. "Hazreti" gerekmiyor (peygamber adı geçmiyor) | – |
| UYARI | Görsel kurallar | Figür yok, yıldız yok, kandil yok (senaryoda yazılı). Riskli noktalar: "pencerelerde ışık" kandil biçiminde çizilmemeli, yalnız pencere parıltısı olmalı. "Pazar tenteleri" insansız olmalı. "Güneş–ay döner": ay hilal ya da daire olsun, gökte yıldız **şekli** olmasın (nokta olabilir). Kemer süslerinde yıldız ya da sekiz köşe motifi olmasın | sanat-yönetmeni |
| **HATA** (kapsam) | `video.json` | Hâlâ **v4 (höyük)**: başlık "Bu tepe, tepe değil", höyük sahneleri, 21/10 alıntısı, kapanışta "Kaçanlara ne *dendi*?". Bu sürümle render alınmamalı. Yalnız `ayet` sahnesi (arapca, meal, kunye, seslendirme, mealKaynak) doğrulandı ve v5'e aynen taşınabilir | sanat-yönetmeni: v5 senaryosundan yeniden yaz |
| UYARI | `yayin.md` | Hâlâ v4: "Bu tepe, tepe değil", höyük, katman ve "kaçanlara ne dendi" geçiyor | yayın-editörü: v5'e göre yeniden yaz. "Helak edilen yere kent kurulmaz" gibi genel bir hüküm yazma |
| UYARI | `brif.md` | Kanca tablosunda tırnak içinde "pek az oturuldu" yazıyor, Diyanet meali "pek az oturulmuş". Ekranda değil | senarist/stratejist: tırnağı mealdeki biçimle düzelt ya da tırnağı kaldır |
| BİLGİ | Tilavet | Kayıt yok. Geldiğinde dosya adı ve etiketinin **Enbiyâ 21/11** olduğu kontrol edilecek (başka sûrenin 11. âyeti olmamalı). Sesi dinleyemem, yalnız etiketi ve kaynağı doğrulayabilirim | ses-yönetmeni |

## Düzeltme listesi
1. **Kullanıcı ve senarist (yayını durduruyor):** 5. sahnedeki "Yerine bir daha kent kurulmadı." cümlesini yumuşatın.
   Öneriler (a) "Kent bir daha eski hâline dönmedi.", (b) "Işıkları bir daha yanmadı.", (c) "Evleri boş kaldı.".
   Kancadaki "Yıkıldığı günden beri" ifadesine de aynı kararla bakın. Ekran ve seslendirme aynı kalsın.
2. **Sanat-yönetmeni (yayını durduruyor):** `video.json` dosyasını v5'e göre yeniden yazın. `ayet` sahnesini aynen taşıyın ve
   `arapcaKaynak` alanına tarih ekleyin. Görselde yeni kentin yerini vurgulamayın; ayrıca kandil, yıldız ve figür olmasın.
3. **Yayın-editörü:** `yayin.md` dosyasını v5'e göre yeniden yazın.
4. İsteğe bağlı: 7. sahneyi "Bu harabede, sonra gelenlere bir ders var.", kapanışı "Yıkımı sezince ne yaptılar?" yapın.
   Senaryo başlık notunu ve brif tırnağını düzeltin.

1. ve 2. madde düzelince yeniden denetim kısa sürer: yalnız 5. sahne ve yeni `video.json`.

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. tanzil.net'e bu oturumda erişemedim; Arapça metin
Tanzil kaynaklı yerel veritabanından doğrulandı. Bilginize: Kur'an, helak edilen yerlere hiç oturulmadığını genel bir kural
olarak söylemiyor. Kasas 28/58 "pek az oturulmuş" diyor, İbrâhîm 14/45 ise "zulmedenlerin yerlerinde oturdunuz" diyor.
Bu yüzden 5. sahnedeki cümle için yukarıdaki yumuşak seçeneklerden birini seçmenizi rica ederim. Tilavet kaydı henüz yok;
geldiğinde de sesi dinleyemem, yalnız etiketini ve kaynağını doğrulayabilirim.

KARAR: DÜZELTME GEREKLİ
