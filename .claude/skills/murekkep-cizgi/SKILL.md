---
name: murekkep-cizgi
description: EnbiyAnaliz için mürekkep çizgili, çizgi roman havasında, hızlı planlı ve abartılı (küçük bir dert uzaya kadar büyür) 9:16 çizgi film yapar; görüntü yapay zekâ video modeliyle, yazı ve meal Remotion ile. Kullanıcı bu tarzı, "yorgan videosu gibi" ya da "yunshu tarzı" animasyonu istediğinde kullan.
---

# Mürekkep çizgili abartı animasyonu

Örnek proje: `enbiya-37-filiz/`. Referans, yunshu.ai'nin "yorgan kavgası" videosu: yalnız teknik alınır; karakter, hikâye, çizim ve ad kopyalanmaz.

## Tarzın tarifi
1. **Küçük dert, dev abartı, eve dönüş.** Herkesin bildiği bir an → adım adım büyür (oda, dam, bulut, uzay) → ses kesilir → başladığı yere döner; ters köşe orada. Âyet, dönüşten sonra cevap olarak gelir.
2. **Çizim:** ince mürekkep çizgi, mat suluboya doku, koyu petrol mavisi gece, tek canlı vurgu rengi. Kıyafet ve eşya her planda aynı.
3. **Kurgu:** referansta plan neredeyse her saniye değişir. Bizde anlaşılır kalsın diye her plan en az 2 sn, 15 sn'de en çok altı plan.
4. **Ses:** eşyanın sesi abartılı; doruktan hemen önce sessizlik, sonra küçücük bir ses.

## Kanal kurallarının bu tarzdaki karşılığı
- "Karikatür çizim yok" ve "sert kesme yok" kurallarının istisnası yalnız kullanıcı bu tarzı istediğinde geçerlidir; öbür videolara taşınmaz.
- Referanstaki yüz ve göz yakın çekimleri yapılmaz. Onların yerine el ve eşya yakın çekimi; insan yalnız arkadan, yüzsüz.
- Tek göz, haç, kandil riski istemde açıkça kapatılır: köşeli kap, yandan bakış, düz bulut tabakası, çıtasız cam, düz dam; ay, güneş, lamba, halka yok; dünya yalnız alttaki kavis. Avuç ortasında yuvarlak nesne olmaz.
- Modele yazı yazdırılmaz. Bütün yazı, meal ve logo Remotion ile eklenir; meal acikkuran.com'daki Diyanet metniyle birebir.
- Seslendirme gerekirse Cem; Türkçe konuşma modele söyletilmez (Türkçesi doğrulanmamış).

## Adımlar
1. Senaryoyu yaz: sahne tablosu + tek parça İngilizce istem (`[0-3s]` gibi zaman aralıklarıyla). `zor-begenen` ajanına denetlet, düzelt.
2. Kullanıcının onayını al. Onaysız üretim yok.
3. **Ücret kapısı.** Kullanıcı "ücretli yapma" dedi (26.12.2026). Üretimden hemen önce Creative Claw `estimate_generation` çağır; yalnız `effectiveRequiredCredits: 0` ise üret. Değilse dur, tutarı söyle, açık izin iste. Kendiliğinden kredi harcama, model değiştirme, yeniden üretme.
   - **Ücretsiz hak 26.12.2026'da "Filiz" için kullanıldı** (hesap başına tek video: `video/muse-video-2`, en çok 15 sn, 720p). Yeni klip ücretli. Açılış karesi, düzenleme ve uzatma ücretli.
   - Hak bitince bu tarz ücretsiz üretilemez; Remotion ya da Blender aynı görüntüyü vermez, bunu kullanıcıya söyle.
4. `generate_video` bir kez çağrılır. Cevap kaybolursa yeniden gönderme, `check_job` ile bak. Hesap "Review" ayarındaysa onay düğmesine kullanıcı basar.
5. Klibi projeye indir, saniyede en az 4 kare dök ve bak: göz, haç, yazı, yüz, fazladan parmak, tersine dönen anlam. Kusurlu planı kes ya da kadraj dışına al.
   - Rötuş örneği `enbiya-37-filiz/araclar/temizle.py`; ağzı açık yuvarlak nesne (hortum, sulama kabı ağzı) göze benzer, istemde hiç istenmesin. Klip `cdn.creativeclaw.co`'dan iner (ortamda izinli).
6. Remotion ile yazı, meal, soru, "Devam edecek…" ve logoyu ekle (720p klip 1080x1920'ye büyütülür). Yazılar ≥1,5 sn, meal ≥2 sn kalır; alt %20 ve sağ kenar boş.
7. H.264 + AAC, 30 fps, −14 LUFS. Filmi `zor-begenen` ajanına denetlet, sonra kullanıcıya göster.
