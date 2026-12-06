# Kaynak doğrulama – enbiya-110-alim

Denetim: kaynak-denetcisi, 2026-12-06. video.json değiştirilmedi; yalnız rapor.
Okunan: CLAUDE.md, brif.md, video.json, studio/src/bilesenler/cizimler (yeni çizimler: `yagmur-semsiye`, `once-an-sonra`,
`kok-agaci`, `iz-okuma`, `el-alim`) ve kit.tsx nesneleri. `senaryo.md` yok (proje klasöründe yalnız brif + video.json).
Render/kareler (`cikti/enbiya-110-alim/`) ve tilavet kaydı (`assets/ses/enbiya-110-alim/`) henüz yok.

## Enbiyâ 21/110
**Arapça** – Tanzil.net Uthmani metni (npm `quran` 0.0.9 paketindeki Tanzil veritabanı, tablo `ar`; 2026-12-06 okundu).
Ekranda gösterilmiyor (`arapcaGoster: false`); tilavet eşlemesi içindir.
> إِنَّهُۥ يَعْلَمُ ٱلْجَهْرَ مِنَ ٱلْقَوْلِ وَيَعْلَمُ مَا تَكْتُمُونَ

video.json `arapca` bölümleri boşlukla birleştirilince Tanzil dizgisiyle **bayt bayt aynı** (betikle karşılaştırıldı).

**Anlam bölümleri:**
1. `إِنَّهُۥ يَعْلَمُ ٱلْجَهْرَ مِنَ ٱلْقَوْلِ` → "Şüphesiz, Allah sözün açığa vurulanını da bilir,
2. `وَيَعْلَمُ مَا تَكْتُمُونَ` → gizlediğinizi de bilir."

Eşleme anlamca doğru (iki "yeʿlemu" iki "bilir"e denk; bölme noktası vav'dan önce).

**Meal** – Açık Kuran › Diyanet İşleri (https://acikkuran.com/21/110, 2026-12-06 indirilen sayfa):
> "Şüphesiz, Allah sözün açığa vurulanını da bilir, gizlediğinizi de bilir."

İki `meal` bölümü boşlukla birleştirilince bu metinle **karakter karakter aynı** (baştaki ve sondaki düz tırnak `"` dahil).
Tırnaklar mealin parçası: 21/109 Diyanet meali "…de ki: …" ile biter; 110 o sözün devamıdır
(21/109: "Eğer yüz çevirirlerse, de ki: "(Bana emrolunanı, ayırım yapmadan) size eşit olarak bildirdim. Tehdit edildiğiniz şey yakın mı yoksa uzak mı, bilmiyorum."").
Seslendirme metni = meal − baştaki/sondaki tırnak (betikle; başka fark yok). `mealVurgu` ("açığa vurulanını", "gizlediğinizi") mealin birebir parçaları.
Âyet tam; `kismi` gerekmez.

## Kök iddiası (ع ل م) – birincil kaynaktan birebir DOĞRULANAMADI
Ekranda: “Âlim” ile “alâmet” / aynı kökten: *işaret, iz*. · Âlim, / *görünen* işaretten *görünmeyeni* anlayan.
`kok-agaci` çiziminde ayrıca dal etiketleri: alâmet – "işaret · iz", ilim – "bilgi", âlim – "**işareti okuyan**"; ortada Arapça "ع ل م" harfleri.

**Erişim durumu:** İbn Fâris ve Râgıb metinlerini barındıran siteler bu ortamdan açılmadı (DNS/proxy):
islamweb.net, shamela.ws, lib.eshia.ir, arabiclexicon.hawramani.com, modoee.com, archive.org. Yalnız arama motoru
özetleri görülebildi; bunlar sayfaların **ikinci elden özetidir, birebir alıntı değildir**.

**İkincil teyit (birebir değil):**
- İbn Fâris, *Mekâyîsü'l-luga*, ع ل م: "يدل على أثر بالشيء يتميز به عن غيره. من ذلك العلامة" tam-ifade aramasında islamweb'deki
  *Mu'cemu Mekâyîsi'l-luga – Kitâbü'l-ayn – Bâbü'l-ayn ve'l-lâm ve mâ yüselliśühümâ* sayfası (cüz 4) eşleşti; arama özetine göre
  madde "ع-ل-م tek sahih asıldır; bir şeyi başkasından ayıran izi/işareti gösterir; alâmet bundandır" der, "a'leme'l-fâris"
  (savaşta alâmet takan süvari) örneğini verir. Başka bir site cilt/sayfa olarak 3/462 gösteriyor; islamweb cüz 4 diyor –
  **cilt/sayfa doğrulanamadı, raporda verilmiyor.** "العلم نقيض الجهل" cümlesinin aynı maddede geçtiği arama özetinde var, metni görülmedi.
- Râgıb el-İsfahânî, *el-Müfredât*, "ilm": "العِلْمُ: إدراك الشيء بحقيقته" tanımı birden çok ikincil kaynakta aynı. "el-alem: bir şeyin
  kendisiyle bilindiği iz (yol işareti, ordu sancağı; dağa bu yüzden alem denir)" anlamı da ikincil kaynaklarda aktarılıyor – birebir görülmedi.
- **Önemli ayrım (ikincil aktarım):** Râgıb'a göre *bir şeyi izini düşünerek kavramak* **ma'rifet**tir ve ilimden daha dardır; *ilim* ise
  "bir şeyi hakikatiyle idrak"tir. Yani "görünen işaretten görünmeyeni anlamak" Râgıb'da ilmin tanımı değil, ma'rifetin tarifine yakındır.
- Enbiyâ 21/81 (Tanzil): `وَكُنَّا بِكُلِّ شَىْءٍ عَٰلِمِينَ` – Diyanet: "Biz, her şeyi hakkıyla bileniz." "Âlim" kalıbı Kur'an'da Allah için de
  kullanılıyor; Allah'ın bilgisi işaretten çıkarım değildir. Bu yüzden "âlim = işaretten anlayan" **tanım** olarak sunulamaz.

**Değerlendirme:**
- "Âlim ile alâmet aynı kökten (ع ل م)" – morfolojik olarak tartışmasız; TAMAM.
- "kök anlamı: işaret, iz" – İbn Fâris'e ikincil kaynaklarla tutarlı bağlanıyor ama birebir metin görülemedi → yayına girmeden
  birincil metinden teyit edilmeli (kullanıcı ya da ağ izni).
- "Âlim, görünen işaretten görünmeyeni anlayan." – sözlük tanımı gibi okunuyor (çizimdeki "ilim – bilgi" ile aynı biçimde
  "âlim – işareti okuyan" etiketi bunu pekiştiriyor). Bu, kökten çıkan **bir yorum/çağrışım**dır; Râgıb'ın ilim tanımıyla örtüşmez ve
  "âlim" kalıbının Allah için kullanıldığı 21/81 ile çelişir. Yorum olarak işaretlenmeli.

**Önerilen yumuşatma (senarist + sanat-yonetmeni):**
- 3. sahne 1. adım: üst "“Âlim” ile “alâmet”", ana "*aynı kökten* gelir." (kök anlamı ayrı satırda: "Alâmet: *işaret, iz*." –
  "alâmet = işaret" Türkçede de bilinen anlamdır, İbn Fâris teyidine dayanmaz).
- 3. sahne 2. adım: tanım yerine yorum: üst "Bu kök bize şunu düşündürür:", ana "âlim, *işareti* okuyup\nardındakini *anlar*." ya da
  "Âlim, *işaretten* ders çıkarır." Seslendirme aynı biçimde.
- `kok-agaci` dal etiketi: âlim – "işareti okuyan" → "**bilen**" (ilim – "bilgi" ile tutarlı).
- İbn Fâris metni birebir teyit edilene kadar ekranda/yayın metninde "İbn Fâris'e göre" gibi kaynak adı kullanılmamalı.

## Bulgular
| Seviye | Yer | Bulgu | Düzeltme / ajan |
|---|---|---|---|
| TAMAM | Sûre/âyet | `ayetNo: 110`, `sureAdi: "Enbiyâ"`, künye "(Enbiyâ, 21/110)"; kart rozeti "Mekke · 112 âyet" doğru | – |
| TAMAM | Arapça | Tanzil Uthmani ile bayt bayt aynı; ekranda yok (`arapcaGoster: false`) | – |
| TAMAM | Meal | Açık Kuran Diyanet 21/110 ile karakter karakter aynı, tırnaklar dahil; tam âyet | – |
| TAMAM | Seslendirme (âyet) | Meal − tırnaklar; başka fark yok | – |
| TAMAM | Anlam bölümleri | İki bölüm, anlamca doğru eşleşiyor | – |
| TAMAM | Kaynak alanları | `arapcaKaynak` / `mealKaynak` gerçek kaynağı ve tarihi (2026-12-06) yazıyor; doğru | – |
| **HATA** | 3. sahne, 1. adım | "aynı kökten: *işaret, iz*" – kökün temel anlamı birincil kaynaktan birebir doğrulanamadı (yalnız ikincil özetler) | Ya İbn Fâris metni birebir teyit edilir (kullanıcı metni verir / ağ izni) ya da ifade "aynı kökten gelir. Alâmet: işaret, iz." olarak yumuşatılır – senarist + sanat-yonetmeni |
| **HATA** | 3. sahne, 2. adım + `kok-agaci` etiketi | "Âlim, görünen işaretten görünmeyeni anlayan." ve "âlim – işareti okuyan" tanım gibi sunuluyor; bu kökten çıkan bir yorumdur. Râgıb'da ilim "bir şeyi hakikatiyle idrak", izden kavrama ise ma'rifet (ikincil aktarım); 21/81'de "âlimîn" Allah için | Yorum kaydı ekle ("Bu kök bize şunu düşündürür: …"); etiketi "bilen" yap – senarist + sanat-yonetmeni |
| TAMAM | 5. sahne | "Allah ise el-Alîm: her şeyi hakkıyla bilen." – Diyanet 21/4'te `ٱلْعَلِيمُ` = "hakkıyla bilendir", 21/81'de `بِكُلِّ شَىْءٍ عَٰلِمِينَ` = "her şeyi hakkıyla bileniz". Doğru ve ölçülü; meal gibi tırnaklı sunulmuyor. İsim aynı cümlede açıklandığı için kitabi terim sayılmaz | – |
| TAMAM | 5. sahne, "Ama biz işaretten *tahmin* ederiz." | Genel bir gözlem; hadise atıf yok, dini hüküm biçiminde değil (kaynak gerektirmez). Sonraki "Allah ise el-Alîm" karşıtlığı Râgıb'ın ilim/ma'rifet ayrımıyla da uyumlu | – |
| TAMAM | Hadis | Ekranda ve seslendirmede hadis yok (kullanıcı kararı). Arka plan: Buhârî, İstiskâ 29 ("Yağmurun ne zaman yağacağını Allah'tan başkası bilmez" babı), nr. 1039 (Fethu'l-Bârî numarası) – arama sonucuyla teyit (sunnah.com/bukhari:1039), metin birebir görülmedi; videoda olmadığı için yayını etkilemez | Yayın metninde (yayin.md) hadis anılacaksa birebir metin + numara ayrıca doğrulanmalı – yayin-editoru |
| TAMAM | 4. sahne, polis | "Çömez polis izi görür, usta polis olay anını okur." – mecaz, abartı yok. (Not: "çömez" gündelik dilde yerleşik; istenirse "acemi") | – |
| TAMAM | 4. sahne, doktor | "küçük bir işaretten hastalığı sezer" – genel, belirli hastalık iddiası yok; "sezer" ölçülü | – |
| TAMAM | 4. sahne, ağaç | "halkalarıyla yaşını söyler" – ılıman iklim ağaçlarında yıllık halka genel bilgi; çizimde 9 halka → sayaç 9, tutarlı. (Tropik ağaçlarda halka belirsiz olabilir; kısa videoda yeterince doğru) | – |
| UYARI | 8. sahne başlığı | "Bu âyetten dersler" – "İşaretleri oku – Önceden hazırlan." 21/110'dan (açık/gizli sözü Allah'ın bilmesi) çıkmıyor; videonun kavramından çıkıyor | Başlık "Bu videodan dersler" ya da "Dersler" – sanat-yonetmeni |
| UYARI | 7. sahne (sonuç) | "Görünen de görünmeyen de O'nun bilgisinde." âyetteki "söz"ü genişletiyor; meal gibi sunulmadığı ve 21/28 ("önlerindekini de arkalarındakini de bilir") ile uyumlu olduğu için doğru, yalnız âyet alıntısı sanılmamalı (tırnaksız – öyle) | – |
| TAMAM | Kanca / 2. sahne | "Herkes ıslandı… biri ıslanmadı. Neden?" · önce–an–sonra anlatımı; dini iddia yok, sade dil | – |
| TAMAM | Dil | Kitabi terim yok ("tevazu" gündelik Türkçe), korkutucu dil yok, "Hazreti" gerektiren isim yok | – |
| TAMAM | Görsel (koddan) | Nesneler: yağmur bulutu, yağmur, bank, şemsiye, onay rozeti (yuvarlak + tik), ayak izi, büyüteç, steteskop + nabız çizgisi, ağaç kesiti, ışık halkaları, "tahmin" etiketi, Arapça ع ل م harfleri. Figür/siluet yok, yıldız yok, kandil yok. **Kareler henüz üretilmedi; denetim yalnız koddan** | Kareler çıkınca (cikti/enbiya-110-alim/kareler.jpg) görsel kurallar yeniden bakılmalı – kalite-kontrol |
| TAMAM | Kapanış | `kunye` "ENBİYÂ SÛRESİ · 110. ÂYET"; `devamEdecek: null` (bağımsız video, bilerek); hesaplar Instagram, Facebook, TikTok, X, YouTube – hepsi EnbiyAnaliz; "1/3" yok | – |
| BİLGİ | Seri | Önceki âyet özeti yok (bilerek, bağımsız kavram videosu) | – |
| BİLGİ | Tilavet | Kayıt yok. Gelince dosya adı/etiketi/kaynağının **Enbiyâ 21/110** olduğu (Hac 22/… değil) doğrulanmalı; ses dinlenemez, yalnız ölçülür | ses-yonetmeni |
| BİLGİ | senaryo.md | Proje klasöründe yok; denetim video.json ve brif üzerinden yapıldı | senarist (isteğe bağlı) |

## Kullanıcıya not
Arapça metni ve meali yayından önce lütfen siz de kontrol edin. Kök bilgisi (İbn Fâris, *Mekâyîsü'l-luga*, ع ل م) bu ortamdan
birincil kaynakta açılamadı; elinizde basılı/elektronik nüsha varsa maddenin ilk satırlarını paylaşın ya da şu adreslere ağ izni verin:
islamweb.net, shamela.ws, lib.eshia.ir, arabiclexicon.hawramani.com. Tilavet kaydı henüz yok; ses dinlenemez, yalnız ölçülür.

## Düzeltme listesi
- Zorunlu (senarist + sanat-yonetmeni):
  1. 3. sahne 1. adım: "aynı kökten: *işaret, iz*" → "*aynı kökten* gelir." + "Alâmet: *işaret, iz*." (veya İbn Fâris metni birebir teyit edilir).
  2. 3. sahne 2. adım: tanımı yoruma çevir, ör. "Bu kök bize şunu düşündürür: / âlim, *işareti* okuyup ardındakini *anlar*." (seslendirme de).
  3. `kok-agaci` âlim dal etiketi "işareti okuyan" → "bilen".
- Önerilen: 8. sahne başlığı "Bu âyetten dersler" → "Bu videodan dersler" / "Dersler" (sanat-yonetmeni). Kareler üretilince görsel kural denetimi (kalite-kontrol).

KARAR: DÜZELTME GEREKLİ – kök anlamı ("işaret, iz") birincil kaynaktan birebir doğrulanamadı; "âlim = görünen işaretten görünmeyeni anlayan" tanım gibi sunuluyor (senarist + sanat-yonetmeni). Meal, Arapça, el-Alîm cümlesi ve örnekler TAMAM.

## Uygulanan düzeltmeler (yönetmen, 2026-12-06)
1. 3. sahne 1. adım → "“Âlim” ile “alâmet”" / "*aynı kökten*. Alâmet: *işaret*." (kökün temel anlamı iddiası kaldırıldı; "alâmet = işaret" Türkçe sözlük anlamı).
2. 3. sahne 2. adım → "Bu kök şunu düşündürür:" / "âlim, *işareti* okuyup ardındakini *anlar*." (tanım değil, yorum). Seslendirme aynı biçimde.
3. `kok-agaci` âlim dalı etiketi → "bilen".
4. Dersler başlığı → "Dersler".
5. Kareler üretildi ve gözle bakıldı: figür, yıldız, kandil yok. Tilavet doğrulaması ses gelince yapılacak.

KARAR: ONAY – düzeltmeler uygulandı (kök anlamı birincil kaynaktan teyit edilene kadar ekranda yalnız "aynı kökten" + "alâmet: işaret").

## v2 senaryo – yönetmen ön denetimi (2026-12-06)
- Kök cümlesi yine yalnız "“Âlim” ile “alâmet” *aynı kökten* gelir." (denetimde sağlam bulunan kısım); kökün temel anlamı iddiası yok.
- "Görünenden görünmeyeni anladığın ölçüde âlimsin." – kullanıcının kendi tezi; sözlük tanımı gibi değil, sen-diliyle bir düşünce cümlesi olarak duruyor (21/81'de "âlim" kalıbı Allah için de geçer; ekranda "âlim = …" tanımı yok).
- "İşaret geleceği, iz geçmişi haber verir." – kullanıcının ayrımı; dini hüküm değil, gündelik gözlem.
- Örnekler (bulut, sararan yaprak, ağaç halkası, doktor, polis) genel ve abartısız; doktor örneği hastalık adı vermiyor.
- "Allah ise el-Alîm: her şeyi hakkıyla bilen." – önceki denetimde TAMAM (Diyanet 21/4, 21/81).
- Görsel: figür yok (ayakkabılar, yapboz, nesneler); yıldız ve kandil yok; el-Alîm sahnesinde eksik parça yalnız ışık (simge/yazı yok).
KARAR: ONAY (v2) – yeni dini bilgi eklenmedi; meal ve Arapça değişmedi.

## v3 senaryo (Saklambaç) – yönetmen ön denetimi (2026-12-06)
- Kök cümlesi yine yalnız "“Âlim” ile “alâmet” *aynı kökten*." (denetimde sağlam bulunan kısım).
- "Anlatılandan anlatılmayanı anladığımız ölçüde âlimiz." – kullanıcının kendi cümlesi; "biz" diliyle düşünce, sözlük tanımı değil.
- "O'ndan hiçbir şey gizli kalmaz." – 21/110'un anlamına dayanır ("gizlediğinizi de bilir"); meal gibi tırnakla verilmez.
- "Olaylar tesadüf değil, birbirine bağlı." – kullanıcının tezi; dini hüküm cümlesi gibi değil, gözlem/çağrı.
- "İz" ve "işaret" kelimeleri ekranda ve seste yok (kullanıcı isteği).
- Görsel: insan figürü/siluet yok (ağaç arkasında yalnız tek ayakkabı ucu; "?" işareti); yıldız ve kandil yok; SOBE! damgası düz çift çerçeveli dikdörtgen.
KARAR: ONAY (v3) – meal ve Arapça değişmedi; yeni dini bilgi eklenmedi.

## v4 senaryo (Yağmurun hikâyesi) – yönetmen ön denetimi (2026-12-06)
- Kök satırı: "Âlim, âlem, alâmet: hepsi aynı kökten." – **âlem** için kaynak: Açık Kuran kök sözlüğü (acikkuran.com/21/107, "lil-âlemîn" kelimesi, kök علم / Ayn-Lam-Mim; "Türkçe'ye girmiş türevler: ilim, alem, âlem, … malum, talim …", 2026-12-06 alındı). Alâmet: önceki denetim. Ekranda kökün anlamı/açıklaması yok, yalnız "aynı kökten".
- "Bize meçhul olan, O'na malûm." – 21/110 ("gizlediğinizi de bilir") ve 21/4'ün ("O, işitendir, bilendir") anlamına dayanır; meal gibi tırnakla verilmez. "Malûm" aynı kökten (yukarıdaki Açık Kuran listesi).
- Dersler: "Bilgin sınırlı – Allahu a'lem de." – yaygın Türkçe söz ("en doğrusunu Allah bilir"); dini hüküm değil, tevazu çağrısı.
- (Kalite turunda "Olaylar tesadüf değil, bir hikâyenin halkaları." ekrandan çıktı; okuma süresi.) "Anlatılandan anlatılmayanı anladığımız ölçüde âlimiz." – kullanıcının tezi, "biz" diliyle düşünce cümlesi.
- Yağmur zinciri (bulut → yağmur → toprak kokusu) ve dedektif örneği gündelik gözlem; dini bilgi iddiası yok.
- "İz" ve "işaret" kelimeleri ekranda, seste ve çizim yazılarında yok (grep ile denetlendi). Hadis ekranda yok.
- Görsel: insan figürü/siluet yok (dedektif = şapkalı büyüteç; çömez = gri büyüteç; ayakkabı ucu yalnız nesne); yıldız ve kandil yok; madalyon yuvarlak, içinde yalnız ع ل م harfleri.
- Ekrandaki tek âyet 21/110; Arapça (Tanzil) ve meal (Açık Kuran › Diyanet) değişmedi.
KARAR: ONAY (v4)
