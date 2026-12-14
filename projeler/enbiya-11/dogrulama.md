# Kaynak doğrulama – enbiya-11 · "Bu tepe, tepe değil" (Enbiyâ 21/11)

Denetlenen: `projeler/enbiya-11/senaryo.md` (v4), `projeler/enbiya-11/brif.md`, seri bağlamı
`projeler/_enbiya-11-15-senaryo-taslak.md`. `video.json` henüz yok; tilavet kaydı henüz yok.
Denetim tarihi: 2026-12-14.

## Enbiyâ 21/11 (videonun âyeti)
**Arapça** – Tanzil Uthmani metni, yerel kopyadan: npm `quran` 0.0.9 paketindeki Tanzil veritabanı
(`qurandb`, tablo `ar`), 2026-12-14 okundu. tanzil.net bu oturumda denenmedi; api.alquran.cloud ağ
kuralı yüzünden erişilemedi. Çapraz kontrol: QuranEnc Uthmani metni (npm `quran-json` 3.1.2) – betikle
harf harf aynı; yalnız sükûn/tenvin işaretlerinin kodlaması farklı (iki yazım geleneği). Açık Kuran sayfasındaki Arapça yalnız gözle
bakıldı: kelimeler aynı, ama orada imlâ farklı (ör. `ءَاخَرِينَ` yerine `آخَرِينَ`, Türk mushafı yazımında `مِنْ`, `اٰخَر۪ينَ`); bu bir doğrulama sayılmadı.
> وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً وَأَنشَأْنَا بَعْدَهَا قَوْمًا ءَاخَرِينَ

Arapça ekranda gösterilmez (seri kuralı); metin tilavet eşlemesi ve `arapca` alanı için.

**Anlam bölümleri** (iki öbek; birleştirilince meal karakter karakter aynı):
1. وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً → "Biz zulmetmekte olan nice memleketleri kırıp geçirdik"
2. وَأَنشَأْنَا بَعْدَهَا قَوْمًا ءَاخَرِينَ → "ve onlardan sonra başka başka toplumlar meydana getirdik."

**Meal** – Açık Kuran › Diyanet İşleri (https://acikkuran.com/21/11, 2026-12-14 alındı; sayfada 23 mütercim var,
yalnız yazar adı "Diyanet İşleri" olan metin alındı, id 11):
> Biz zulmetmekte olan nice memleketleri kırıp geçirdik ve onlardan sonra başka başka toplumlar meydana getirdik.

`senaryo.md` 2. sahnedeki meal bu metinle **betikle karakter karakter aynı** (taslakta da aynı). `kismi: false`.

`video.json` yazılırken: `arapcaKaynak: "Tanzil – Uthmani (npm quran 0.0.9 yerel veritabanı), 2026-12-14 alındı"`,
`mealKaynak: "Açık Kuran › Diyanet İşleri (acikkuran.com/21/11), 2026-12-14 alındı"`.

## Enbiyâ 21/10 (6. sahnede alıntı)
**Arapça** – aynı kaynak (Tanzil Uthmani, yerel; quran-json ile harfler aynı). Ekranda yok.
> لَقَدْ أَنزَلْنَآ إِلَيْكُمْ كِتَٰبًا فِيهِ ذِكْرُكُمْ أَفَلَا تَعْقِلُونَ

**Meal** – Açık Kuran › Diyanet İşleri (https://acikkuran.com/21/10, 2026-12-14 alındı, id 11):
> Andolsun, size öyle bir kitap indirdik ki sizin bütün şeref ve şanınız ondadır. Hala aklınızı kullanmayacak mısınız?

Ekranda yalnız son cümle: "Hala aklınızı kullanmayacak mısınız?" → mealin **birebir parçası** (kısmî alıntı).

**"Hala" / "Hâlâ" yazımı – çözülemedi:**
- kuran.diyanet.gov.tr bu oturumda **erişilemedi** (ağ kuralı, 403). Diyanet'in resmî sitesindeki yazımı doğrulayamadım; ezberden yazmıyorum.
- Açık Kuran'daki Diyanet metni şapkayı sistemli olarak atıyor (aynı kaynakta: "rüzgarla" 10/22, "ayetlerimizi … inkar" 31/32,
  "helak" 20/128). Yani oradaki "Hala", Diyanet'in kendi yazımı hakkında bir şey söylemiyor. Aynı sayfada Erhan Aktaş mealinde "Hâlâ" var.
- Türkçede "hâlâ" (henüz, yine) ile "hala" (babanın kız kardeşi) şapkayla ayrılır; kanalın yazım kuralı da şapkalıdır.
- **Öneri:** Ekranda ve seslendirme metninde **"Hâlâ"**. Gerekçe: anlam karışıklığı ve ElevenLabs'in "hala" (akraba) vurgusuyla okuma riski.
  Bu tek harf işareti değişikliği meal kelimelerini değiştirmez, ama karar **kullanıcının**: kuran.diyanet.gov.tr'de 21/10'a bakıp onaylamasını rica ederim.

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet | Âyet Enbiyâ 21/11; künye `(Enbiyâ, 21/11)` doğru biçimde. Kapanış künyesi "ENBİYÂ SÛRESİ · 11. ÂYET" | – |
| TAMAM | Meal 21/11 | Açık Kuran Diyanet İşleri metniyle karakter karakter aynı (betik). `brif.md`'deki "kırıp geçirdik … onlardan sonra başka başka toplumlar meydana getirdik" "…" ile işaretli kısmî alıntı; parçalar birebir | – |
| TAMAM | Arapça 21/10–11 | Tanzil Uthmani (yerel) ile QuranEnc Uthmani betikle harf harf aynı (Açık Kuran Arapçası yalnız gözle, imlâsı farklı) | – |
| UYARI | 6. sahne, 21/10 alıntısı | Âyetten kısmî alıntı ekranda **künyesiz**: yalnız "Önceki âyet soruyor:" var. Taslakta (`_enbiya-11-15-senaryo-taslak.md`, A6) "(21/10)" yazılı, `senaryo.md`'de düşmüş. Kurallarda alıntılanan komşu âyet için açık bir künye maddesi yok, ama meal metni künyesiz kalmasın | senarist → alıntının altına küçük künye `(Enbiyâ, 21/10)`; sanat-yönetmeni `video.json`'da alıntıyı **kısmî** olarak işaretlesin (mealin yalnız son cümlesi) |
| **HATA** (kullanıcı kararı) | 6. sahne, "Hala" yazımı | Diyanet resmî yazımı doğrulanamadı (site erişilemedi); "Hala" anlam ve telaffuz bakımından riskli | kullanıcı kuran.diyanet.gov.tr'de kontrol etsin; öneri "Hâlâ" → senarist (ekran + seslendirme), ses-yönetmeni (telaffuz) |
| UYARI | 6. sahne, muhatap | 21/10 "size … kitap indirdik" diyerek Kur'an'ın muhataplarına sesleniyor, yıkılan kentlere değil. "…ders almadılar." hemen ardından gelen soru, âyet o kentlere soruyormuş gibi okunabilir. Senaryodaki kurgu (altın çizgi en üste, bugünün katına varınca soru belirir) doğru yönde | senarist (isteğe bağlı): soru, kamera **bugünün katına** varınca gelsin ya da çerçeve "Önceki âyet bize soruyor:" olsun; anlam yine korunur |
| TAMAM | "Önceki âyet" | 21/10 ile 21/11 ardışık; "önceki âyet" doğru | – |
| TAMAM | 3. sahne "Bir kent kuruldu… haksızlık başladı." | Âyetin anlatımı: "zulmetmekte olan … memleket". "Haksızlık", "zulüm" kelimesinin sade karşılığı (kitabi terim kuralına uygun) | – |
| UYARI | Terazi motifi (kese ↓, ekmek ↑) | Zulmü ekonomik haksızlığa daraltıyor; âyetteki zulüm daha geniş (21/14'te kendileri "zalim kimseler idik" der). Simge olarak kabul edilebilir; ekranda "sebep yalnız buydu" denmesin | sanat-yönetmeni / yayın-editörü: açıklamada zulmü yalnız terazi/para ile sınırlama |
| TAMAM (not) | 4. sahne "Ve kırılıp geçti." | Âyette fail Allah: "Biz … kırıp geçirdik". Ekranda edilgen/öznesiz; "kırılıp geçmek" Türkçede "toptan yok olmak" anlamında doğru. Meal hemen önce gösterildiği için fail kaybolmuyor. Çatlağın teraziden başlaması "zulüm → yıkım" ilişkisini simgeliyor, âyetle uyumlu | – |
| TAMAM | 5. sahne 1. satır "Ardından başka toplumlar geldi:" | "onlardan sonra başka başka toplumlar meydana getirdik"in anlatımı | – |
| UYARI | 5. sahne 2. satır "*başka* kent, *aynı* haksızlık." ve 6. sahne "Yıkıntının üstünde yaşadılar, / ama *ders* almadılar." | **Kullanıcı çıkarımı** (çıkarım 1), 21/11'in metninde yok: âyet, sonraki toplumların da zulmettiğini ya da aynı yere kurulduğunu söylemez. Ekranda âyete atfedilmiyor (tırnak/künye yok) → anlatım olarak **uygun**. Kur'an'da aynı fikrin dayanağı var (aşağıda "Çıkarımın Kur'an'daki dayanağı"). Böyle kalabilir; ama hiçbir yerde "âyet diyor ki…" diye sunulmasın | yayın-editörü: açıklamada bu cümleleri âyetin meali gibi yazma |
| UYARI | Höyük (kanca, 5–7. sahneler) | Höyük = üst üste kurulmuş yerleşimlerin oluşturduğu tepe: doğru, genel bilgi. "Dört kent" ve katmanların yıkılışı **temsilî**; gerçek höyük katmanlarının âyette anılan helâk edilen toplumlar olduğu iddia edilmemeli. Yer adı yok (iyi) | yayın-editörü: `yayin.md`'de "bu höyükteki kentler helâk edildi" gibi bir iddia yok; "temsilî çizim" anlatımı |
| TAMAM | 7–8. sahneler, sonuç ve dersler | "Senin katmanında terazi dik mi?", "Geçmişi oku / Yıkıntı da konuşur", "Terazini koru / Kent adaletle ayakta durur": âyete atfedilmeyen davet ve öğüt; ton yumuşak, korkutma yok | – |
| TAMAM | 9. sahne, kapanış | "Kaçanlara ne *dendi*?" 21/12–13'e dayanıyor (Açık Kuran Diyanet: 21/12 "…süratle kaçıyorlardı", 21/13 "…denildi"). "Devam edecek: 12. âyet"; "1/3", "Bölüm" yok | – |
| TAMAM | Tefsir / hadis | Tefsir bilgisi yok, hadis yok. Kullanıcı isteği: "kaynaklarda nakledildiğine göre" ifadesi senaryo, brif ve taslakta **yok** (betikle arandı) | – |
| TAMAM | Dil | Sade, kitabi terim yok ("zulüm" yalnız meal içinde; anlatımda "haksızlık"), korkutucu dil yok | – |
| TAMAM | Görsel kurallar (senaryo/taslak tarifleri) | İnsan figürü/siluet/el yok ("insan yok" açıkça yazılı); kandil yok; yıldız şekli yok. Gece kartındaki nokta yıldızlar şablonun kabul edilmiş hâli (yıldız şekli değil) | sanat-yönetmeni: kemer, sütun başı, sur süslemelerinde **yıldız/sekiz köşe motifi kullanma**; kanca sayacı "1-2-3-4" tek rakam olsun, "1/4" biçiminde değil |
| TAMAM | Seslendirme "Hazreti" | Bu videoda peygamber adı geçmiyor; kural uygulanmıyor | – |
| BİLGİ | Tilavet | Kayıt yok (sessiz taslak). Gelince dosya adı/etiketi **21/11** mi (başka sûrenin 11. âyeti değil) kontrol edilecek. Sesi dinleyemem; yalnız etiket ve kaynak doğrulanabilir | ses-yönetmeni |

## Çıkarımın Kur'an'daki dayanağı (ekranda değil – arka plan)
"Yıkıntının üstünde yaşadılar, ama ders almadılar" fikri Kur'an'ın başka âyetlerinde açıkça var. Hepsi Açık Kuran › Diyanet İşleri, 2026-12-14 alındı:
- **İbrâhîm 14/45:** "Kendilerine zulmedenlerin yerlerinde oturdunuz. Onlara ne yaptığımız ise size belli olmuştu. Size misaller de vermiştik."
- **Tâhâ 20/128:** Yurtlarında dolaşıp durdukları, kendilerinden önceki nice nesilleri helak etmiş olmamız, onları doğru yola iletmedi mi? Şüphesiz bunda akıl sahipleri için ibretler vardır.
- **Hac 22/45:** Halkı zulmetmekteyken helak ettiğimiz, böylece duvarları, çökmüş çatılarının üzerine yıkılmış nice memleketler, nice kullanılmaz kuyular, nice muhteşem saraylar vardır!
- **Hac 22/46** (parantez içindeki "Dolaştılar, ama ibret almadılar" mütercimin açıklamasıdır, Arapçada yok): Yeryüzünde gezip dolaşmadılar mı ki, düşünecek kalpleri, işitecek kulakları olsun? (Dolaştılar, ama ibret almadılar). Çünkü gerçekte gözler değil, göğüslerdeki kalpler (kalp gözleri) kör olur.
- **Secde 32/26:** Yurtlarında gezip dolaştıkları nice nesilleri helak etmiş olmamız, onlar için yol gösterici olmadı mı? Şüphesiz bunda ibretler vardır. Hala duymayacaklar mı?

Sonuç: çıkarım Kur'an'ın genel anlatımıyla uyumlu; ama bu âyetler Enbiyâ dışı olduğu için ekranda gösterilmez,
anlatım âyete (21/11) atfedilmez. Kanal kuralı gereği "kaynaklarda nakledildiğine göre" kalıbı da kullanılmaz.

## C videosu için gemi örneği âyetleri (ekranda değil – arka plan doğrulaması)
Taslaktaki not: "aynı örnek Kur'an'da gemi üzerinden geçer (Ankebût 65, Yûnus 22–23, Lokmân 32, İsrâ 67)".
Açık Kuran › Diyanet İşleri, 2026-12-14 alındı (her sayfada yalnız "Diyanet İşleri" mütercimi):

| Âyet | Diyanet İşleri meali (Açık Kuran) | Sonuç |
|---|---|---|
| Ankebût 29/65 | Gemiye bindikleri zaman dini Allah'a has kılarak O'na dua ederler. Onları kurtarıp karaya çıkardığı zaman ise bir de bakarsın ki, Allah'a ortak koşuyorlar. | **Tam uyuyor:** gemi + içtenlikle dua + kurtulunca şirk |
| Yûnus 10/22 | O, sizi karada ve denizde gezdirip dolaştırandır. Öyle ki gemilerle denize açıldığınız ve gemilerinizin içindekilerle birlikte uygun bir rüzgarla seyrettiği, yolcuların da bununla sevindikleri bir sırada ona şiddetli bir fırtına gelip çatar ve her taraftan dalgalar onlara hücum eder de çepeçevre kuşatıldıklarını (batıp boğulacaklarını) anlayınca dini Allah'a has kılarak "Andolsun, eğer bizi bundan kurtarırsan, mutlaka şükredenlerden olacağız" diye Allah'a yalvarırlar. | **Uyuyor:** gemi + fırtına + içtenlikle yalvarma + "şükredenlerden olacağız" sözü (uçak örneğine en yakın âyet) |
| Yûnus 10/23 | Fakat onları kurtarınca, bir de bakarsın ki yeryüzünde haksız yere taşkınlık yapıyorlar. Ey İnsanlar! Sizin taşkınlığınız, sırf kendi aleyhinizedir. (Bununla) sadece dünya hayatının yararını elde edersiniz. Sonunda dönüşünüz bizedir. (Biz de) bütün yaptıklarınızı size haber vereceğiz. | **Uyuyor, ama** kurtulunca olan "haksız yere taşkınlık" (verilen sözü unutmak); kelimesi kelimesine "şirk" değil |
| Lokmân 31/32 | Onları, (denizde) bir dalga gölgelikler gibi kapladığında, dini Allah'a has kılarak O'na yalvarırlar. Allah, onları kurtarıp karaya çıkarınca, onlardan bir kısmı orta yolu tutar. Bizim ayetlerimizi ise ancak son derece kaypak, son derece nankör olanlar inkar eder. | **Kısmen:** deniz/dalga + içtenlikle yalvarma + kurtuluş var; ama "bir kısmı orta yolu tutar" – **herkes unutmaz**. "Denizde" mealde parantez içinde (açıklama) |
| İsrâ 17/67 | Denizde size bir sıkıntı dokunduğunda bütün taptıklarınız (sizi yüzüstü bırakıp) kaybolur, yalnız Allah kalır. Fakat sizi kurtarıp karaya çıkarınca yüz çevirirsiniz. Zaten insan çok nankördür. | **Uyuyor:** denizde sıkıntı (gemi adı geçmez) + yalnız Allah'a yönelme + kurtulunca yüz çevirme |

C için not: Lokmân 31/32 "bir kısmı orta yolu tutar" dediğinden, C'deki "…Rabbimizi yine *unuturuz*." genellemesi
herkesi kapsıyormuş gibi okunmasın; "biz" dili zaten kendini de katan yumuşak bir dil, ama C denetiminde bu ince ayar tekrar bakılmalı.
C'nin finali âyete bağlanmıyor (taslaktaki karar); bu âyetler ekrana konacaksa Enbiyâ dışı olduğu için konmaz – yalnız arka plan.

## Düzeltme listesi
1. **senarist:** 6. sahnedeki 21/10 alıntısının altına künye `(Enbiyâ, 21/10)`. İsteğe bağlı: soru bugünün katında belirsin ya da "Önceki âyet bize soruyor:".
2. **kullanıcı:** kuran.diyanet.gov.tr'de 21/10 yazımı: "Hala" mı "Hâlâ" mı? Öneri "Hâlâ". Karara göre **senarist** ekranı ve seslendirme metnini (`senaryo.md`, ayrıca `brif.md` ve `_enbiya-11-15-senaryo-taslak.md` tutarlı kalsın), **ses-yönetmeni** telaffuzu ("hâlâ") ayarlar.
3. **yayın-editörü** (yayin.md yazılırken): çıkarım cümlelerini âyet meali gibi sunma; höyük çizimi temsilî; zulmü yalnız ekonomik haksızlığa daraltma.
4. **sanat-yönetmeni:** `video.json`'da `arapcaKaynak` / `mealKaynak` alanlarına yukarıdaki gerçek kaynaklar; mimari süslemede yıldız motifi yok.

Yayını durduran yalnız 2. madde (doğrulanamayan yazım). 1. madde önerilir. İkisi düzelince yeniden denetim kısa sürer: yalnız 6. sahne.

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. Özellikle 21/10'daki "Hala/Hâlâ" yazımını
kuran.diyanet.gov.tr'de kontrol etmenizi rica ederim; bu oturumda o siteye erişemedim. Tilavet kaydı henüz yok;
geldiğinde de sesi dinleyemem, yalnız etiketini ve kaynağını doğrulayabilirim.

Düzeltilecek: kullanıcı "Hala/Hâlâ" yazımını kuran.diyanet.gov.tr'den onaylasın (öneri "Hâlâ") → senarist ekran + seslendirme, ses-yönetmeni telaffuz; senarist 6. sahneye künye `(Enbiyâ, 21/10)` eklesin.

KARAR: DÜZELTME GEREKLİ
