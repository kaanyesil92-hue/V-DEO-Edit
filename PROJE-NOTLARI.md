# EnbiyAnaliz – Video Atölyesi Proje Notları

Önceki sohbetten devralınan durum ve kurallar.

## Yayın platformları
Instagram (Reels), TikTok, X, Facebook, YouTube (Shorts).
- Ana format 9:16 dikey, 1080x1920 (kaynak 4K ise 2160x3840 de verilebilir), H.264 + AAC, 30 fps.
- Süre 60 sn ve altı hedeflenir (YouTube Shorts ve tüm platformlarda sorunsuz).
- Ses -14 LUFS.
- Güvenli alan: alttaki ~%20 ve sağ kenar platform arayüzüyle (açıklama, beğen/yorum düğmeleri) kapanır;
  önemli yazı ve logo bu alanlara konmaz.

## Kurallar (tüm videolar)
- Format: Instagram Reels, 9:16, 1080p MP4, ~60 sn civarı.
- Mealler: Açık Kuran'daki Diyanet İşleri meali, kelimesi kelimesine. "Anlamından" özet yok.
- Arapça okunurken müzik tamamen susar.
- Sadece Enbiyâ Sûresi'nden âyet; hadis kaynağı sadece Buhârî.
- Peygamber / sahâbe figürü yok; sadece nesne ve yazı.
- Davut yıldızını çağrıştıran şekil yok; madalyonlar yuvarlak, içinde yıldız yok.
- Kandil kullanma (cin lambasını hatırlatıyor).
- Her yaşa uygun, sade, yumuşak ve davet edici dil; kitabi terim yok.
- Ekranda aynı anda tek ana nesne; kalabalık yok. Sert kesme yok, sabit kare yok.
- İlk 3 saniyede merak kancası. Sonda "devam edecek…" + logo (numara yok, "1/3" gibi).
- Ses: -14 LUFS; konuşma sırasında müzik kısılır. Seslendirme ElevenLabs (kanca dosyaları).
- Logo: EnbiyAnaliz-logo-v2.png (yeni logo).
- Hazır kütüphaneler kullanılabilir (kullanıcı izni, 2026-12-03): her şeyi sıfırdan çizmek şart değil.
  Lisans uygun olmalı, kanal kuralları aynen geçerli, renkler palete uyarlanır. Liste ve koşullar:
  `docs/beceriler-ve-eklentiler.md` › Hazır kütüphaneler.

- **Viral kanca (2026-12-06, kullanıcı):** "Verdiğim konunun kurgusunu yaparken ilk üç saniye için o konuda
  bulduğun bir hook ile kurgu yap, video viral olsun ki izlensin – bundan sonraki bütün videolarda."
  → CLAUDE.md, docs/platform-rehberi.md §1 (Viral kanca kuralı), brif şablonu, ajanlar; `npm run kontrol` denetler.

## Videolar
### Bölüm 1 – Hesap yaklaştı (enbiya-bolum-01-sesli.mp4, 64,4 sn) – TAMAM
Zincir 9–14:
9. Başı ve sonu varsa, arada bize verilen bir süre var. (kronometre iki zil arasına iner)
10. Bize bir süre verildiyse, bizden istenen bir şey var. (kâğıt, üç boş kutu)
11. İstenen bir şey varsa, onu ya yaparız… ya yapmayız. (altın ✔, gri ✘, 3. kutu boş parlar)
12. Yapana ödül, yapmayana ceza var. (altın madalyon / çatlak gri madalyon)
13. Ödül ve ceza varsa, bir hesap var.
14. Hesap varsa… HESABI SORAN VAR. ("الله" hattı)
Âyet: اقْتَرَبَ لِلنَّاسِ حِسَابُهُمْ – "İnsanların hesaba çekilmeleri yaklaştı."
Ses: kanca1–4 + kanca5.mp3 (9–12. cümleler).
Not: enbiya-bolum-01-yeni-zincir-taslak.mp4 sessiz eski taslak, karıştırma.

### Besmele 2. bölüm (besmele-2-bolum-logolu.mp4, 48 sn) – TAMAM
Arka plan yıldız deseni silindi, yazı kenarları düzeltildi, sona logo eklendi.

### Enbiyâ tanıtım videosu (enbiya-16-peygamber-sesli.mp4, 58,2 sn) – SESLİ İLK SÜRÜM TAMAM
Seslendirme metni:
> Tek bir sûrede, on altı peygamber! / Kur'an'da bir sûre var. Adı: Peygamberler. /
> Adını biliyor musunuz? / Enbiyâ Sûresi. / Nebî, peygamber demektir. Enbiyâ ise peygamberler. /
> Kur'an'ın yirmi birinci sûresi. Mekke'de indi, yüz on iki âyettir. /
> Ana konuları: Allah'ın birliği, peygamberlik, diriliş ve hesap. /
> Bu sûrede on altı peygamberin adı geçer. İki peygamber de adı söylenmeden anılır:
> Hazreti Îsâ, Meryem'in oğlu olarak; Peygamberimiz ise "sen" diye hitap edilerek. /
> Mûsâ'dan Yahyâ'ya, her birinin hayatı bize bir ders ve örnektir. /
> Hepsinin mesajı tekti: "Şüphesiz, benden başka hiçbir ilah yoktur. Öyleyse bana ibadet edin." /
> Enbiyâ Sûresi'nin derinliklerine inmeye hazır mısınız? Bizi takipte kalın.
Görseller: madalyon uçuşu + 1→16 sayaç, "الأنبياء" sessiz hat, Mushaf + kimlik etiketleri,
16 isimli yol (Mûsâ, Hârûn, İbrâhim, Lût, İshak, Ya'kûb, Nûh, Dâvûd, Süleymân, Eyyûb, İsmâil,
İdrîs, Zülkifl, Yûnus, Zekeriyyâ, Yahyâ) + Hz. Îsâ ve Peygamberimiz madalyonları,
16 pusula iğnesi aynı yöne kilitlenir (Enbiyâ 25), kapanışta logo + "devam edecek…".

### Ramazan Hoca videosu (assets/video/ramazan-hoca-irdeleme-taslak.mp4, 61,5 sn) – TASLAK, SES BEKLİYOR
- "SORGULUYORSUN?" → "İRDELİYORSUN?" (Montserrat Black, orijinal hareketle).
- Eski seslendirme + müzik çıkarıldı (tek kanalda karışıktı); yerine sakin fon müziği (-18 LUFS, ses gelince -14'e).
- Peygamberler kartındaki 3 insan figürü silindi (tepe ve ayak izleri kaldı).
- "TEVHİD" → "ALLAH'IN BİRLİĞİ"; SURE/AYET → SÛRE/ÂYET (tüm yazılarda).
- "BİLDİKLERİYLE YETİNEN İNSAN" 1,3 kat büyütüldü.
- Geçişlerdeki boş kareler kısaltıldı (63,0 → 61,5 sn).
- Arka plan desenine kullanıcı isteğiyle dokunulmadı.
- Kod: kod/ramazan-hoca/ (Python + FFmpeg; kaynak video yolu main.py içinde).

### Enbiyâ 5 – Etiket değiştirerek reddetmek (cikti/enbiya-05/enbiya-05-9x16.mp4, 60,0 sn) – REFERANS TARZLA YENİDEN YAPILDI (v2), SES BEKLİYOR
- v2 (2026-12-03): kullanıcının kendi iki videosu referans alındı – her vuruşta özel çizim + iki katlı
  yazı (`cizim`), gece kartlı âyet (`ayet.kart`), filigran, "Takipte kalın" + @EnbiyAnaliz + platformlar.
- Akış: kanca (etiket yağmuru + ŞART mührü) → "Bir insan düşünün" (büyüteç geri çekilir) → âyet →
  değişen etiketler (pano, 5 adım) → "Peki neden?" (kalkan) → ayrım + terazi (sonuç) → 2 ders → kapanış.
- Önceki âyet özeti yok (4. âyet videosunun içeriği elimizde değil; uydurulmadı).
- Paylaş sahnesi (kâğıt uçak) yazıldı ama süre için çıkarıldı; çizim `kagit-ucak` hazır.
- Tilavet gelince âyet sahnesi ~12–15 sn uzar → toplam 60 sn'yi geçer; o zaman "Bir insan düşünün"
  ya da ikinci ders kısaltılmalı (kullanıcıya sorulacak).
- v3 (2026-12-03, kullanıcı isteği): **Arapça ekrandan çıkarıldı** (`arapcaGoster: false`; veri ve kaynak
  kayıtta kalıyor), yalnız meal. Meal **Açık Kuran › Diyanet İşleri** metninden birebir alındı
  (ilk metinden farkı: düz çift tırnak, "uydurdu;" ve "değilse,"). Mealdeki dört anahtar ifade altınla
  vurgulanıyor (`mealVurgu`, metin değişmiyor). Etiket sahnesindeki tırnaklı alıntılar mealin birebir parçaları.
  Bu kararın sonraki videolar için de geçerli olup olmadığı kullanıcıya soruldu.
- v3 animasyon: tomar açılır + satırlar yazılır, mühür vuruşunda halka ve sarsıntı, büyüteç sahnesinde
  kapalı zarf (tomar tekrarını azaltmak için), çizimlerde sürekli yavaş kamera + adım "nefesi", zeminde
  süzülen ışık tozları, eski etiketler kayarak geri çekilir, ayrım sahnesi büyütüldü, âyet kartı yavaş
  yaklaşır, okunan meal bölümü öne çıkar, ders kartları süzülür, kapanış logosu nefes alır.
  Durgun an ölçümü (ffmpeg freezedetect, ≥0,8 sn): 19 → 2.
- Meal kaynağı: Açık Kuran'a erişim için "V-DEO-Edit" bulut ortamı açıldı (acikkuran.com izinli).
  Açık Kuran API anahtar ister; sayfa (acikkuran.com/<sûre>/<âyet>) anahtarsız okunuyor.
- v4 (2026-12-03, kullanıcı isteği "14 yaşında genç de 70 yaşında teyze de izleyecek"): iki izleyici
  testi yapıldı → `projeler/enbiya-05/izleyici-gozu.md`. Kanca kişisel soruya döndü, "Bir insan düşünün"
  sahnesi çıktı, metinler yavaş okuyucuya göre kısaldı, yazılar büyüdü. Test artık kontrol betiğinde,
  tarz becerisinde ve ajanlarda (kalite-kontrol, senarist, içerik-stratejisti) kalıcı.
  v3 metinleri (geri dönmek için):
  - Kanca: "Aynı söze üç farklı etiket… ve bir de şart."
  - Bir insan düşünün: "Bir insan düşünün… Karşısına bir fikir çıkıyor; ama incelemeye bile yanaşmıyor."
  - Etiketler: "Önce: karma karışık yalancı düşlerdir. Sonra: onu kendisi uydurdu. Ardından: o bir şairdir.
    Söz aynı, suçlama hep başka. Ve sonunda bir şart: bize bir mucize getirsin!"
  - Peki neden: "Çünkü bazen insanın amacı gerçeği bulmak değil, kendi düşüncesini korumaktır."
  - Ayrım: "Şunu ayıralım: Soru sormak başka; cevap bulmamak için şart üstüne şart koymak başka.
    Peki biz, delil mi arıyoruz, yoksa yeni bir şart mı?"
  - Dersler: "Etiket, delil değildir – Bir söze isim takmak onu çürütmez." / "Soru, cevap içindir –
    Sorarken cevaba kapıyı açık tut."
- v5 (2026-12-03): tempo v3 hızına döndü (kullanıcı: "hız çok yavaş oldu"), kısa metinler kaldı → 49,8 sn.
  Son soru "Delil mi arıyoruz, bahane mi?" (kullanıcı: "şart sırıtıyor"); terazi etiketi ve mührü BAHANE.
  Okuma ölçüsü 2,4 kelime/sn (kontrol).
- Logo geldi (2026-12-03): `assets/logo/EnbiyAnaliz-logo-v2.png` (kaynak JPG'den yuvarlak kesildi, şeffaf);
  kapanışta varsayılan. Sosyal medya hesapları (hepsi EnbiyAnaliz) simgeli haplarla kapanışta.
- Seslendirme: projeler/enbiya-05/seslendirme.md (v3 metni). Tilavet, logo, gerçek müzik bekleniyor.

### Enbiyâ 2, 3, 4 – Dinliyor ama duymuyor · Gizli fısıltı · Rabbim her sözü bilir (2026-12-03) – GÖRÜNTÜ TAMAM, SES BEKLİYOR
- Seri planı onaylandı (projeler/_seri-plani.md): 2–3 Diyanet'in birleşik mealinde duraktan bölündü
  (2: 1. cümle, pil "2–3. ÂYET"; 3: 2. cümle), ekranda Arapça yok, tilavet sesi olacak.
- Yeni çizimler: kum-saati-sonra, tomar-bildirim, fisilti, gok-balonlar; yeni alanlar `cizimAdim`, `ayetEtiketi`.
- Enbiyâ 5'e 4'ün özeti ("Fısıltılarına cevap geldi: Rabbim her sözü bilir.") ve kancada "Üç etiket daha…".
- Bekleyen: tilavet kayıtları (21/2+3 başı, 3 devamı, 21/4, 21/5), Enbiyâ 1'deki ElevenLabs sesi + onay, gerçek müzik.

### Enbiyâ 11 – "Bu kentte kimse yaşamıyor" (enbiya-11, 2026-12-14) – SENARYO v5, ONAY BEKLİYOR
- **Kullanıcı (v4 render'ından sonra):** "Senaryodan hiçbir şey anlamadım." + "Hepsi üst üste şehirler değil; helak olmuş bir şehirde bir daha şehir kurulamamış." → höyük fikri bırakıldı. Ders: helak = harabe kalır (Neml 27/52, Kasas 28/58 arka plan); mecaz üstüne mecaz kurma, sessiz izleyen de anlamalı, sembolü ekranda bir kez adlandır.
- v5: tek kent, düz anlatım – canlıydı → haksızlık → kırılıp geçti → harabe kaldı → başka toplumlar başka yerde → "Sonra gelenler biziz. Peki biz adaletli miyiz?". Aşağıdaki v4 notları tarihçe.
- 11–15 serisinin 1. videosu (A = 21/11; B = 12–13, C = 14–15). Kanca: genel "höyük" (yer adı yok) – "Bu tepe, *tepe değil*." / "Altında *dört kent* var." Ana nesne: terazi (adalet). Tek höyük dünyası, sahne sahne: kuruldu → kırılıp geçti → başka toplumlar (aynı döngü) → ders almadılar ("10. âyet soruyor: Hâlâ aklınızı kullanmayacak mısınız?") → bugün biz de bir katmanın üstündeyiz → dersler → kapanış ("Kaçanlara ne *dendi*?", Devam edecek: 12. âyet).
- Çizimler `studio/src/bilesenler/cizimler/hoyuk.tsx` (hoyuk-kanca/kuruldu/kirildi/katmanlar/kesit/bugun). Cizim adımına `pay` alanı eklendi (okuma süresine ek kelime ağırlığı). Dersler sahnesine başlık hareketi (donma önleme, tüm videolar).
- 54,2 sn sessiz taslak + geçici müzik; 0 donma; kontrol yalnız geçici müzik uyarısı. Kalite 1. tur KALDI (damga, binalar, döngü kapanışı, kısa adımlar) → düzeltildi.
- Bekleyen: "Hâlâ" yazımı Diyanet sitesinden doğrulanacak (Açık Kuran "Hala" yazıyor), seslendirme onayı (~517 karakter), tilavet 21/11 (60 sn sınırına yaklaşabilir), gerçek müzik, yayin.md.

### Âlim ve el-Alîm (enbiya-110-alim, 2026-12-06) – GÖRÜNTÜ TAMAM, SES BEKLİYOR
- **v4 (son): "Yağmurun hikâyesi – SOBE!"** Kullanıcı: v3'te örnekler birbirinden kopuktu ("ne alaka"). Tek hikâye: kara bulut → yağmur → toprak kokusu, kare kare (`yagmur-hikayesi`); dedektif odası geçmişi tersten çözer, geleceği önceden görür (`dedektif`, iki SOBE!); halkalar + "Âlim, âlem, alâmet: aynı kökten" (`halkalar`); el-Alîm film şeridi – birkaç kare / hepsi (`film-seridi`, sonuçta da). Sonuç "Bize meçhul olan, O'na malûm."; ders "Allahu a'lem de". Âlem kökü: Açık Kuran kök sözlüğü (21/107). Kullanıcı: "kaynaklarda nakledildiğine göre" kalıbını istemiyor. Kalite turu: kısa adımlar birleştirildi (Âlim sahnesi 2 adım; "Olaylar tesadüf değil" satırı ekrandan çıktı, fikir derste duruyor). 57,8 sn. Çizimler `studio/src/bilesenler/cizimler/hikaye.tsx`.
- **v3: "Saklambaç – SOBE!"** Kullanıcı isteğiyle yeniden kurgulandı: "iz/işaret" kelimeleri yok; tek dünya (`saklambac` çizimi); kanca "Önüm, arkam, sağım, solum… SOBE!"; olaylar tesadüf değil, birbirine bağlı (altın ip, şemsiye önceden açılır); el-Alîm: sis aynı anda kalkar; dersler kartlarına SOBE! damgası. 59,6 sn. Aşağıdaki ilk sürüm notları tarihçedir.
- Tek başına kavram videosu, âyet Enbiyâ 21/110 ("…sözün açığa vurulanını da bilir, gizlediğinizi de bilir."). 58,0 sn (tilavetsiz).
- Kanca: "Herkes ıslandı… biri ıslanmadı. Neden?" (yağmur + şemsiye; kullanıcının örneğinden). Akış: önce·an·sonra → kök (ع ل م) → iz okuyanlar (polis, doktor, ağaç halkası) → el-Alîm → âyet → sonuç → dersler → kapanış.
- Kullanıcı isteği: hadis ekranda yok (Buhârî 1039 yalnız arka plan). Kaplumbağa örneği çıkarıldı (tek ana nesne, süre).
- Kaynak denetimi: kökün temel anlamı "işaret, iz" (İbn Fâris) birincil kaynaktan birebir doğrulanamadı → ekranda yalnız "aynı kökten · alâmet: işaret"; "âlim = işareti okuyan" tanım değil yorum olarak verildi.
- Bekleyen: kullanıcının paylaşacağı metin, tilavet 21/110, seslendirme onayı, gerçek müzik. Tilavetle 60 sn aşılabilir.

## Yeni üretim altyapısı (2026-12-02)
- Remotion tabanlı şablon motoru: `studio/`. Her video `projeler/<proje>/video.json` tarifi.
- Ajan ekibi `.claude/agents/` (stratejist, senarist, kaynak denetçisi, sanat yönetmeni,
  ses yönetmeni, kalite kontrol, yayın editörü); üretim hattı `/video-uret`.
- Ayrıntılar ve komutlar: `CLAUDE.md`. Sahne türleri: `docs/sahne-katalogu.md`.
- Örnekler: `projeler/ornek-hesap-yaklasti`, `projeler/ornek-enbiya-tanitim` (sessiz, geçici müzik, geçici rozet).
- Motion Canvas (2026-12-03): `motion/` – vektör animasyon klipleri (çizilerek beliren şekil, akış,
  diyagram). Başsız render `cd motion && npm run render -- <klip> --kareler` → `assets/video/motion/`.
  Beceri: `.claude/skills/motion-canvas/SKILL.md`. Örnek klip: `etiket-dongusu` (Enbiyâ 5, 15,9 sn).

- Tarz (2026-12-03): kullanıcının `kuran-ayet-reels` becerisi repoya işlendi →
  `.claude/skills/kuran-ayet-reels/SKILL.md`. Standart akış: Kanca → [önceki âyet özeti] → Âyet →
  Açıklama → Sonuç → Dersler → Kapanış. Yeni sahne `sonuc`, kapanışta `kunye`. Beceri envanteri:
  `docs/beceriler-ve-eklentiler.md`.

## Eksik (bu repoda henüz yok)
- Logo: `assets/logo/EnbiyAnaliz-logo-v2.png` (kapanış şu an geçici rozet çiziyor).
- Ses kayıtları (kanca*.mp3, 16-peygamber-ses.mp3), tilavet kayıtları → `assets/ses/<proje>/`.
- Gerçek fon müziği (şu an `assets/ses/fon-sakin-gecici.m4a` kodla üretilmiş yer tutucu).
- ElevenLabs kanal sesi seçimi → `projeler/_ses-ayarlari.md` (ses-yonetmeni ilk videoda oluşturur).
- Eski videoların kaynak dosyaları ve önceki sohbetteki render kodu.
